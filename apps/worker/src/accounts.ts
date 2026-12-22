import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";
import { joinAttempts, players, resetLinks, sessions } from "@home-game/db";
import {
  AVATARS,
  CARD_BACKS,
  DEFAULT_PLAYER_SETTINGS,
  FELTS,
  type Me,
  type PlayerSettings,
  ROOMS,
} from "@home-game/protocol";
import { and, eq, gt, isNull, lte, ne, or, sql } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import { admins, type Env } from "./env";
import { checkPassword, hashPassword, newToken, passwordProblem, sha256 } from "./passwords";
import { displayNameOf } from "./players";

export type Db = DrizzleD1Database<Record<string, never>>;

export const SESSION_COOKIE = "hg_session";
export const SESSION_DAYS = 365;
const RESET_HOURS = 48;
const LOCK_AFTER = 10;
const LOCK_MINUTES = 15;

export class AccountError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 401 | 403 | 404 | 409 | 429 = 400,
    /** Signing up looks like an account that's already here: that player's display name. */
    readonly similar?: string,
  ) {
    super(message);
  }
}

export function normalizeUsername(raw: unknown): string {
  if (typeof raw !== "string") throw new AccountError("Pick a username.");
  const name = raw.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{1,19}$/.test(name)) {
    throw new AccountError("Usernames are 2 to 20 letters, numbers, - or _.");
  }
  return name;
}

export type GoogleIdentity = { sub: string; email: string; name: string };

export async function linkGoogle(db: Db, username: string, identity: GoogleIdentity) {
  const conflict = new AccountError(
    "This Google account is already connected to another player.",
    409,
  );
  // The conditional write prevents replacing a link even if another tab just connected.
  try {
    const linked = await db
      .update(players)
      .set({ googleSub: identity.sub, googleEmail: identity.email })
      .where(
        and(
          eq(players.username, username),
          or(isNull(players.googleSub), eq(players.googleSub, identity.sub)),
        ),
      )
      .returning({ username: players.username })
      .get();
    if (!linked)
      throw new AccountError("This player already has a different Google account connected.", 409);
  } catch (error) {
    if (error instanceof AccountError) throw error;
    if (await googleUser(db, identity.sub)) throw conflict;
    throw error;
  }
}

export async function googleUser(db: Db, sub: string) {
  return (
    await db
      .select({ username: players.username })
      .from(players)
      .where(eq(players.googleSub, sub))
      .get()
  )?.username;
}

export async function verifyPasscode(
  db: Db,
  env: Pick<Env, "GROUP_PASSCODE" | "GOOGLE_CLIENT_SECRET">,
  client: string,
  now: number,
  supplied: unknown,
  passcodeProof?: string,
) {
  const expected = env.GROUP_PASSCODE?.trim();
  if (!expected) throw new AccountError("Sign-ups are closed. Ask the host.", 403);
  // Fixed-size comparison. Only Google signup persists the proof, in a signed cookie.
  // Key it with a server secret so the cookie can't be used to guess the passcode offline.
  const proof = (value: string) =>
    createHmac("sha256", env.GOOGLE_CLIENT_SECRET ?? "")
      .update("home-game:signup:")
      .update(value.trim().toLowerCase())
      .digest("hex");
  const wanted = proof(expected);
  const actual = passcodeProof ?? proof(typeof supplied === "string" ? supplied : "");
  await countAttempt(db, client, now, timingSafeEqual(Buffer.from(actual), Buffer.from(wanted)));
  return wanted;
}

async function countAttempt(db: Db, client: string, now: number, correct: boolean) {
  await db.delete(joinAttempts).where(lte(joinAttempts.until, now));
  const failed = correct ? 0 : 1;
  // Check the limit and count failures in one statement even for concurrent requests.
  const allowed = await db
    .insert(joinAttempts)
    .values({ client, until: now + LOCK_MINUTES * 60_000, attempts: failed })
    .onConflictDoUpdate({
      target: joinAttempts.client,
      set: { attempts: sql`${joinAttempts.attempts} + ${failed}` },
      setWhere: sql`${joinAttempts.attempts} < ${LOCK_AFTER}`,
    })
    .returning({ attempts: joinAttempts.attempts })
    .get();
  if (!allowed) throw new AccountError("Too many tries. Wait 15 minutes and try again.", 429);
  if (correct) return;
  throw new AccountError("That group passcode isn't right. Ask the host for the current one.", 403);
}

/**
 * People who couldn't get back in used to sign up again as someone new. If the name, display name
 * or Venmo is one we know ("Connor" and "Connor Damon" count), ask first; `newPlayer` says no.
 */
async function checkNotHere(db: Db, input: Record<string, unknown>, googleName?: string) {
  const text = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : "");
  const name = text(input.name ?? googleName);
  const shown = text(input.displayName);
  const venmo = text(input.venmo).replace(/^@/, "");
  const people = await db
    .select({
      username: players.username,
      name: players.name,
      displayName: players.displayName,
      venmo: players.venmo,
    })
    .from(players);
  const match = people.find((p) => {
    const known = text(p.name);
    return (
      (name && known && (known.startsWith(name) || name.startsWith(known))) ||
      (shown && shown === text(displayNameOf(p))) ||
      (venmo && venmo === text(p.venmo).replace(/^@/, ""))
    );
  });
  if (!match) return;
  const known = displayNameOf(match);
  throw new AccountError(`${known} already plays here. Is that you?`, 409, known);
}

export async function signUp(
  db: Db,
  env: Pick<Env, "ADMINS" | "GROUP_PASSCODE" | "GOOGLE_CLIENT_SECRET">,
  input: Record<string, unknown>,
  now: number,
  client: string,
  google?: GoogleIdentity & { passcodeProof?: string },
): Promise<string> {
  await verifyPasscode(db, env, client, now, input.key, google?.passcodeProof);
  const first = !(await db.select({ u: players.username }).from(players).limit(1).get());
  if (input.newPlayer !== true) await checkNotHere(db, input, google?.name);
  let username: string;
  let passwordHash = "";
  let profile: Partial<typeof players.$inferInsert> = {};
  if (google) {
    if (first) throw new AccountError("Set up the first admin with a username and password.", 403);
    const base =
      google.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 12) || "player";
    do {
      username = `${base}-${crypto.randomUUID().slice(0, 7)}`;
    } while (admins(env).has(username));
    profile = await profileValues(db, username, {
      name: input.name ?? google.name,
      displayName: input.displayName,
      venmo: input.venmo,
      avatar: input.avatar,
    });
    profile.googleSub = google.sub;
    profile.googleEmail = google.email;
  } else {
    username = normalizeUsername(input.username);
    if (input.name !== undefined) {
      const { name, displayName, venmo, avatar } = input;
      profile = await profileValues(db, username, { name, displayName, venmo, avatar });
    }
    if (first && !admins(env).has(username))
      throw new AccountError("The first account must be an admin's (the ADMINS setting).", 403);
    const problem = passwordProblem(input.password);
    if (problem) throw new AccountError(problem);
    passwordHash = await hashPassword(input.password as string);
  }
  const created = await db
    .insert(players)
    .values({
      ...profile,
      username,
      passwordHash,
      settings: JSON.stringify(DEFAULT_PLAYER_SETTINGS),
      createdAt: now,
    })
    .onConflictDoNothing()
    .returning({ username: players.username })
    .get();
  if (!created)
    throw new AccountError(
      google ? "Account already exists. Sign in with Google." : "That username is taken.",
      409,
    );
  return username;
}

export async function signIn(
  db: Db,
  input: { username?: unknown; password?: unknown },
  now: number,
): Promise<string> {
  const username = normalizeUsername(input.username);
  const player = await db.select().from(players).where(eq(players.username, username)).get();
  const wrong = new AccountError("That username and password don't match.", 401);
  if (!player || typeof input.password !== "string") throw wrong;
  if (player.lockedUntil && player.lockedUntil > now) {
    throw new AccountError(
      "Too many tries. Wait 15 minutes, or ask an admin for a reset link.",
      429,
    );
  }
  if (!(await checkPassword(input.password, player.passwordHash))) {
    const failed = player.failedSignIns + 1;
    await db
      .update(players)
      .set({
        failedSignIns: failed >= LOCK_AFTER ? 0 : failed,
        lockedUntil: failed >= LOCK_AFTER ? now + LOCK_MINUTES * 60_000 : player.lockedUntil,
      })
      .where(eq(players.username, username));
    throw wrong;
  }
  if (player.failedSignIns || player.lockedUntil) {
    await db
      .update(players)
      .set({ failedSignIns: 0, lockedUntil: null })
      .where(eq(players.username, username));
  }
  return username;
}

/** Starts a session; returns the cookie's token. */
export async function startSession(db: Db, username: string, now: number): Promise<string> {
  const token = newToken();
  await db.insert(sessions).values({
    tokenHash: await sha256(token),
    username,
    createdAt: now,
    expiresAt: now + SESSION_DAYS * 86_400_000,
  });
  return token;
}

export async function endSession(db: Db, token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, await sha256(token)));
}

/** Renew once per day of use, including existing 90-day sessions. */
export async function renewSession(db: Db, tokenHash: string, now: number) {
  const expiresAt = now + SESSION_DAYS * 86_400_000;
  const row = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    .get();
  if (!row) return null;
  const renew = row.expiresAt <= expiresAt - 86_400_000;
  if (renew) await db.update(sessions).set({ expiresAt }).where(eq(sessions.tokenHash, tokenHash));
  return { username: row.username, renew };
}

/** Who a session token belongs to, or null. */
export async function sessionUserByHash(db: Db, tokenHash: string, now: number) {
  const row = await db
    .select({ username: sessions.username })
    .from(sessions)
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    .get();
  return row?.username ?? null;
}

export async function me(db: Db, env: Pick<Env, "ADMINS">, username: string): Promise<Me> {
  const p = await db.select().from(players).where(eq(players.username, username)).get();
  if (!p) throw new AccountError("No such player.", 404);
  return {
    username: p.username,
    name: p.name,
    displayName: displayNameOf(p),
    venmo: p.venmo,
    avatar: (AVATARS as readonly string[]).includes(p.avatar)
      ? (p.avatar as Me["avatar"])
      : "shark",
    googleConnected: !!p.googleSub,
    hasPassword: !!p.passwordHash,
    admin: admins(env).has(p.username),
    needsProfile: !p.name,
    // Older profiles can still have retired room names.
    settings: cleanSettings(JSON.parse(p.settings)),
  };
}

async function profileValues(
  db: Db,
  username: string,
  input: {
    name?: unknown;
    displayName?: unknown;
    venmo?: unknown;
    avatar?: unknown;
    settings?: unknown;
  },
) {
  const set: Partial<typeof players.$inferInsert> = {};
  if (input.name !== undefined) {
    if (typeof input.name !== "string" || !input.name.trim() || input.name.length > 60) {
      throw new AccountError("Put your real name in, so the group knows who you are.");
    }
    set.name = input.name.trim();
  }
  if (input.displayName !== undefined) {
    const shown = typeof input.displayName === "string" ? input.displayName.trim() : "";
    if (shown.length < 1 || shown.length > 16) {
      throw new AccountError("Display names are 1 to 16 characters.");
    }
    const taken = await db
      .select({ u: players.username })
      .from(players)
      .where(
        and(sql`lower(${players.displayName}) = lower(${shown})`, ne(players.username, username)),
      )
      .get();
    if (taken) throw new AccountError(`Someone's already called ${shown}. Pick another.`, 409);
    set.displayName = shown;
  }
  if (input.venmo !== undefined) {
    if (typeof input.venmo !== "string" || input.venmo.length > 40) {
      throw new AccountError("That Venmo handle doesn't look right.");
    }
    const handle = input.venmo.trim().replace(/^@?/, "");
    if (handle && !/^[A-Za-z0-9_-]{2,40}$/.test(handle)) {
      throw new AccountError("Venmo handles are letters, numbers, - and _.");
    }
    set.venmo = handle ? `@${handle}` : "";
  }
  if (input.avatar !== undefined) {
    if (!(AVATARS as readonly unknown[]).includes(input.avatar)) {
      throw new AccountError("Pick one of the avatars.");
    }
    set.avatar = input.avatar as string;
  }
  if (input.settings !== undefined) set.settings = JSON.stringify(cleanSettings(input.settings));
  return set;
}

export async function updateProfile(
  db: Db,
  username: string,
  input: Parameters<typeof profileValues>[2],
) {
  const set = await profileValues(db, username, input);
  if (Object.keys(set).length)
    await db.update(players).set(set).where(eq(players.username, username));
}

/** Keeps only settings we know, with sane values. */
export function cleanSettings(raw: unknown): PlayerSettings {
  const s = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_PLAYER_SETTINGS;
  const sizes = (v: unknown, fallback: string[]) =>
    Array.isArray(v) && v.length <= 4 && v.every((x) => typeof x === "string" && x.length <= 6)
      ? (v as string[])
      : fallback;
  const pick = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
    list.includes(v as T) ? (v as T) : fallback;
  return {
    preflopSizes: sizes(s.preflopSizes, d.preflopSizes),
    postflopSizes: sizes(s.postflopSizes, d.postflopSizes),
    stepBigBlinds:
      typeof s.stepBigBlinds === "number" && s.stepBigBlinds >= 1 && s.stepBigBlinds <= 50
        ? Math.round(s.stepBigBlinds)
        : d.stepBigBlinds,
    bubbles: typeof s.bubbles === "boolean" ? s.bubbles : d.bubbles,
    reactions: typeof s.reactions === "boolean" ? s.reactions : d.reactions,
    fourColour: typeof s.fourColour === "boolean" ? s.fourColour : d.fourColour,
    cardBack: pick(s.cardBack, CARD_BACKS, d.cardBack),
    felt: pick(s.felt, FELTS, d.felt),
    muted: Array.isArray(s.muted)
      ? (s.muted as unknown[]).filter((m): m is string => typeof m === "string").slice(0, 50)
      : [],
    sound: typeof s.sound === "boolean" ? s.sound : d.sound,
    volume:
      typeof s.volume === "number" && Number.isFinite(s.volume)
        ? Math.min(1, Math.max(0, Math.round(s.volume * 100) / 100))
        : d.volume,
    vibrate: typeof s.vibrate === "boolean" ? s.vibrate : d.vibrate,
    room: pick(s.room, ROOMS, d.room),
  };
}

export async function changePassword(
  db: Db,
  username: string,
  input: { current?: unknown; next?: unknown },
) {
  const p = await db.select().from(players).where(eq(players.username, username)).get();
  if (
    !p ||
    typeof input.current !== "string" ||
    !(await checkPassword(input.current, p.passwordHash))
  ) {
    throw new AccountError("Your current password isn't right.", 401);
  }
  const problem = passwordProblem(input.next);
  if (problem) throw new AccountError(problem);
  await db
    .update(players)
    .set({ passwordHash: await hashPassword(input.next as string) })
    .where(eq(players.username, username));
}

/** An admin makes a one-time link for a player to set a new password. Returns the token. */
export async function makeResetLink(db: Db, username: string, by: string, now: number) {
  const p = await db.select().from(players).where(eq(players.username, username)).get();
  if (!p) throw new AccountError("No such player.", 404);
  const token = newToken();
  await db.insert(resetLinks).values({
    tokenHash: await sha256(token),
    username,
    createdBy: by,
    createdAt: now,
    expiresAt: now + RESET_HOURS * 3_600_000,
  });
  return token;
}

/** Who a reset link is for, if it's still good. */
export async function resetLinkUser(db: Db, token: unknown, now: number) {
  if (typeof token !== "string") return null;
  const row = await db
    .select()
    .from(resetLinks)
    .where(
      and(
        eq(resetLinks.tokenHash, await sha256(token)),
        isNull(resetLinks.usedAt),
        gt(resetLinks.expiresAt, now),
      ),
    )
    .get();
  return row?.username ?? null;
}

/** Uses a reset link: sets the password, signs out every session, unlocks the account. */
export async function useResetLink(db: Db, token: unknown, password: unknown, now: number) {
  const username = await resetLinkUser(db, token, now);
  if (!username) throw new AccountError("That reset link has been used or has expired.", 403);
  const problem = passwordProblem(password);
  if (problem) throw new AccountError(problem);
  await db.batch([
    db
      .update(players)
      .set({
        passwordHash: await hashPassword(password as string),
        failedSignIns: 0,
        lockedUntil: null,
      })
      .where(eq(players.username, username)),
    db
      .update(resetLinks)
      .set({ usedAt: now })
      .where(eq(resetLinks.tokenHash, await sha256(token as string))),
    db.delete(sessions).where(eq(sessions.username, username)),
  ]);
  return username;
}

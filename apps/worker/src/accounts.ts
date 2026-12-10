/**
 * Accounts: sign-up with the invite key, sign-in with a username and password, sessions, the
 * invite key and admins' one-time password reset links. There is no email.
 *
 * Sign-up: an invite link (/join?key=…) carries the key; the player picks a username and password,
 * then sets their real name, Venmo handle and avatar. The very first account needs no key, but
 * its username must be an admin's (ADMINS), so a new deployment can be set up.
 *
 * Sessions: a random token in an HttpOnly, SameSite=Lax cookie (`hg_session`, Secure over HTTPS),
 * 90 days; the database keeps only the token's SHA-256. Ten wrong passwords lock an account for
 * 15 minutes.
 */
import { invite, players, resetLinks, sessions } from "@home-game/db";
import {
  AVATARS,
  CARD_BACKS,
  DEFAULT_PLAYER_SETTINGS,
  FELTS,
  type Me,
  type PlayerSettings,
  ROOMS,
} from "@home-game/protocol";
import { and, count, eq, gt, isNull, ne, sql } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import { admins, type Env } from "./env";
import { checkPassword, hashPassword, newToken, passwordProblem, sha256 } from "./passwords";
import { displayNameOf } from "./players";

export type Db = DrizzleD1Database<Record<string, never>>;

export const SESSION_COOKIE = "hg_session";
export const SESSION_DAYS = 90;
const RESET_HOURS = 48;
const LOCK_AFTER = 10;
const LOCK_MINUTES = 15;

export class AccountError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 401 | 403 | 404 | 409 | 429 = 400,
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

export async function currentKey(db: Db): Promise<string | null> {
  const row = await db.select().from(invite).where(eq(invite.id, 1)).get();
  return row?.key ?? null;
}

/** A new invite key: three short words and a number, easy to read out. */
export function makeKey(): string {
  const words = ["river", "rat", "flop", "nuts", "ace", "fish", "shark", "bluff", "tilt", "chip"];
  const pick = () =>
    words[(crypto.getRandomValues(new Uint32Array(1))[0] as number) % words.length];
  const n = (crypto.getRandomValues(new Uint32Array(1))[0] as number) % 100;
  return `${pick()}-${pick()}-${n}`;
}

export async function setKey(db: Db, key: string, by: string, now: number) {
  const clean = key.trim();
  if (!/^[A-Za-z0-9-]{4,40}$/.test(clean)) {
    throw new AccountError("Keys are 4 to 40 letters, numbers or dashes.");
  }
  await db
    .insert(invite)
    .values({ id: 1, key: clean, changedBy: by, changedAt: now })
    .onConflictDoUpdate({ target: invite.id, set: { key: clean, changedBy: by, changedAt: now } });
  return clean;
}

export async function signUp(
  db: Db,
  env: Pick<Env, "ADMINS">,
  input: { key?: unknown; username?: unknown; password?: unknown },
  now: number,
): Promise<string> {
  const username = normalizeUsername(input.username);
  const problem = passwordProblem(input.password);
  if (problem) throw new AccountError(problem);
  const [{ value: existing } = { value: 0 }] = await db.select({ value: count() }).from(players);
  if (existing === 0) {
    if (!admins(env).has(username)) {
      throw new AccountError("The first account must be an admin's (the ADMINS setting).", 403);
    }
  } else {
    const key = await currentKey(db);
    if (!key || input.key !== key) {
      throw new AccountError("That invite link doesn't work any more. Ask for a new one.", 403);
    }
  }
  const taken = await db.select().from(players).where(eq(players.username, username)).get();
  if (taken) throw new AccountError("That username is taken.", 409);
  await db.insert(players).values({
    username,
    passwordHash: await hashPassword(input.password as string),
    settings: JSON.stringify(DEFAULT_PLAYER_SETTINGS),
    createdAt: now,
  });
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

/** Who a session token belongs to, or null. */
export async function sessionUser(db: Db, token: string | undefined, now: number) {
  if (!token) return null;
  const row = await db
    .select({ username: sessions.username })
    .from(sessions)
    .where(and(eq(sessions.tokenHash, await sha256(token)), gt(sessions.expiresAt, now)))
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
    admin: admins(env).has(p.username),
    needsProfile: !p.name,
    settings: {
      ...DEFAULT_PLAYER_SETTINGS,
      ...(JSON.parse(p.settings) as Partial<PlayerSettings>),
    },
  };
}

export async function updateProfile(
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

/**
 * The Worker's routes. Pages are open (they show the sign-in when you're signed out); everything
 * under /api needs a signed-in player except signing up, signing in and the reset link. Writes
 * must come from this site (the Origin check) as JSON, besides the SameSite session cookie.
 */

import { feedbackNotes, gameResults, games, players } from "@home-game/db";
import { SIDE_GAMES, TableError } from "@home-game/dealer";
import { type BuildInfo, FEEDBACK_LIMIT, type FeedbackNote } from "@home-game/protocol";
import { and, desc, eq, getTableColumns, notExists, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { type Context, Hono } from "hono";
import { deleteCookie, getCookie } from "hono/cookie";
import {
  AccountError,
  changePassword,
  endSession,
  linkGoogle,
  makeResetLink,
  me,
  normalizeUsername,
  renewSession,
  resetLinkUser,
  SESSION_COOKIE,
  signIn,
  signUp,
  startSession,
  updateProfile,
  useResetLink,
  verifyPasscode,
} from "./accounts";
import { arcade } from "./arcade";
import { beacon } from "./beacon";
import { type AppEnv, admins, type Env } from "./env";
import {
  authOptions,
  clearPending,
  googleCallback,
  googleStart,
  pendingGoogle,
  startCookie,
} from "./google";
import { gameReplay, group, home, markCombined, markPayment, pastGame } from "./home";
import { mergePlayers } from "./merge";
import { sha256 } from "./passwords";
import { displayNameOf } from "./players";
import { ArenaError, parseArena } from "./practice-arena";
import { gameId, parseSettings, storedSettings } from "./settings";
import { stack } from "./stack";
import { PLAYER_HEADER, SESSION_HEADER } from "./table-room";
import { training } from "./training";
import { iceServers } from "./voice";

export const app = new Hono<AppEnv>();

const now = () => Date.now();
const json = async (c: { req: { json: () => Promise<unknown> } }) =>
  ((await c.req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;

app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "same-origin");
  // Only this site may frame its pages: the hand replayer opens in a frame over the table.
  c.header("X-Frame-Options", "SAMEORIGIN");
  c.header("Content-Security-Policy", "frame-ancestors 'self'");
});

// Writes only from this site.
app.use("/api/*", async (c, next) => {
  if (c.req.method !== "GET" && c.req.method !== "HEAD") {
    const origin = c.req.header("Origin");
    if (origin && origin !== new URL(c.req.url).origin) {
      return c.json({ error: "Not from this site." }, 403);
    }
    if (!c.req.header("Content-Type")?.includes("application/json")) {
      return c.json({ error: "Send JSON." }, 415);
    }
  }
  await next();
});

app.onError((error, c) => {
  if (error instanceof AccountError)
    return c.json({ error: error.message, similar: error.similar }, error.status);
  if (error instanceof ArenaError) return c.json({ error: error.message }, 400);
  if (error instanceof TableError) return c.json({ error: error.message }, 400);
  console.error("request failed", c.req.method, new URL(c.req.url).pathname);
  return c.json({ error: "Something went wrong." }, 500);
});

// ---------------------------------------------------------------------------------------------
// Open routes
// ---------------------------------------------------------------------------------------------

app.get("/api/build", (c) => {
  const info: BuildInfo = {
    commit: c.env.DEPLOY_COMMIT || null,
    runUrl: c.env.DEPLOY_RUN_URL || null,
    repoUrl: c.env.DEPLOY_REPO_URL || null,
    deployedAt: c.env.DEPLOYED_AT || null,
  };
  return c.json(info);
});

app.get("/auth/google/start", (c) => googleStart(c));
app.get("/auth/google/callback", googleCallback);
app.get("/api/auth/options", authOptions);

const joinClient = (c: Context<AppEnv>) => sha256(c.req.header("CF-Connecting-IP") ?? "local");

app.post("/api/auth/passcode", async (c) => {
  const { key } = await json(c);
  await verifyPasscode(drizzle(c.env.DB), c.env, await joinClient(c), now(), key);
  return c.json({ ok: true });
});

app.post("/api/auth/google/start", async (c) => {
  const { key } = await json(c);
  const passcodeProof = await verifyPasscode(
    drizzle(c.env.DB),
    c.env,
    await joinClient(c),
    now(),
    key,
  );
  if (!(await c.env.DB.prepare("SELECT 1 FROM players LIMIT 1").first()))
    throw new AccountError("Set up the first admin with a username and password.", 403);
  return googleStart(c, passcodeProof);
});

app.post("/api/auth/sign-up", async (c) => {
  const db = drizzle(c.env.DB);
  const body = await json(c);
  const identity = body.google === true ? await pendingGoogle(c) : undefined;
  const username = await signUp(db, c.env, body, now(), await joinClient(c), identity);
  clearPending(c);
  startCookie(c, await startSession(db, username, now()));
  return c.json({ me: await me(db, c.env, username) });
});

app.post("/api/auth/sign-in", async (c) => {
  const db = drizzle(c.env.DB);
  const body = await json(c);
  const identity = body.connectGoogle === true ? await pendingGoogle(c) : undefined;
  const username = await signIn(db, body, now());
  if (identity) await linkGoogle(db, username, identity);
  clearPending(c);
  startCookie(c, await startSession(db, username, now()));
  return c.json({ me: await me(db, c.env, username) });
});

app.post("/api/auth/sign-out", async (c) => {
  const token = getCookie(c, SESSION_COOKIE);
  if (token) await endSession(drizzle(c.env.DB), token);
  clearPending(c);
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
  return c.json({ ok: true });
});

app.get("/api/auth/reset", async (c) => {
  const username = await resetLinkUser(drizzle(c.env.DB), c.req.query("token"), now());
  return c.json({ username });
});

app.post("/api/auth/reset", async (c) => {
  const db = drizzle(c.env.DB);
  const body = await json(c);
  const username = await useResetLink(db, body.token, body.password, now());
  startCookie(c, await startSession(db, username, now()));
  return c.json({ me: await me(db, c.env, username) });
});

// ---------------------------------------------------------------------------------------------
// Signed in
// ---------------------------------------------------------------------------------------------

app.use("/api/*", async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return c.json({ error: "Sign in first." }, 401);
  const hash = await sha256(token);
  const session = await renewSession(drizzle(c.env.DB), hash, now());
  c.set("sessionHash", hash);
  if (!session) return c.json({ error: "Sign in first." }, 401);
  if (session.renew) startCookie(c, token);
  c.set("user", session.username);
  await next();
});

app.route("/api", beacon);
app.route("/api/arcade", arcade);
app.route("/api/training/stack", stack);
app.route("/api/training", training);

function requireAdmin(c: { env: Env; get: (k: "user") => string }) {
  if (!admins(c.env).has(c.get("user"))) throw new AccountError("Admins only.", 403);
}

app.get("/api/me", async (c) => c.json(await me(drizzle(c.env.DB), c.env, c.get("user"))));

app.put("/api/me", async (c) => {
  const db = drizzle(c.env.DB);
  await updateProfile(db, c.get("user"), await json(c));
  return c.json(await me(db, c.env, c.get("user")));
});

app.post("/api/me/password", async (c) => {
  await changePassword(drizzle(c.env.DB), c.get("user"), await json(c));
  return c.json({ ok: true });
});

app.get("/api/home", async (c) => c.json(await home(c.env, c.get("user"), now())));

app.get("/api/group", async (c) => c.json(await group(c.env, c.get("user"), now())));

app.post("/api/feedback", async (c) => {
  const body = await json(c);
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text || text.length > FEEDBACK_LIMIT)
    return c.json({ error: `Write a note of 1 to ${FEEDBACK_LIMIT} characters.` }, 400);
  const game = body.gameId ?? null;
  if (game !== null && (typeof game !== "string" || !game))
    return c.json({ error: "Invalid game." }, 400);

  const db = drizzle(c.env.DB);
  const author = c.get("user");
  const id = crypto.randomUUID();
  const at = now();
  // Count and insert in one statement so simultaneous saves share the same rolling limit.
  const result = await db.run(sql`
    INSERT INTO feedback_notes (id, author, text, game_id, created_at)
    SELECT ${id}, ${author}, ${text}, ${game}, ${at}
    WHERE (${game} IS NULL OR EXISTS (SELECT 1 FROM games WHERE id = ${game}))
      AND (SELECT count(*) FROM feedback_notes
           WHERE author = ${author} AND created_at > ${at - 3_600_000}) < 20
  `);
  if (result.meta.changes) return c.json({ id }, 201);
  if (game && !(await db.select({ id: games.id }).from(games).where(eq(games.id, game)).get()))
    return c.json({ error: "No such game." }, 404);
  return c.json({ error: "You can save 20 notes an hour. Try again later." }, 429);
});

app.get("/api/feedback", async (c) => {
  const rows = await drizzle(c.env.DB)
    .select({
      ...getTableColumns(feedbackNotes),
      player: { username: players.username, name: players.name, displayName: players.displayName },
      gameName: games.name,
      gameSettings: games.settings,
    })
    .from(feedbackNotes)
    .innerJoin(players, eq(players.username, feedbackNotes.author))
    .leftJoin(games, eq(games.id, feedbackNotes.gameId))
    .orderBy(
      sql`${feedbackNotes.doneAt} IS NOT NULL`,
      desc(feedbackNotes.createdAt),
      desc(sql`feedback_notes.rowid`),
    );
  return c.json(
    rows.map(
      ({ player, gameSettings, ...note }): FeedbackNote => ({
        ...note,
        displayName: displayNameOf(player),
        gameSettings: gameSettings === null ? null : storedSettings(gameSettings),
      }),
    ),
  );
});

app.patch("/api/feedback/:id", async (c) => {
  requireAdmin(c);
  const { done } = await json(c);
  if (typeof done !== "boolean") return c.json({ error: "Choose done or open." }, 400);
  const changed = await drizzle(c.env.DB)
    .update(feedbackNotes)
    .set({ doneAt: done ? now() : null, doneBy: done ? c.get("user") : null })
    .where(eq(feedbackNotes.id, c.req.param("id")))
    .returning({ id: feedbackNotes.id })
    .get();
  if (!changed) return c.json({ error: "No such note." }, 404);
  return c.json({ ok: true });
});

app.post("/api/games", async (c) => {
  const body = await json(c);
  // The name is optional: a game without one is known by what it plays.
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  const settings = parseSettings(body.settings);
  // A game played by the round (nit) starts at the table, by a vote: an older browser's setup may
  // still send it.
  settings.sideGames = settings.sideGames.filter((g) => !SIDE_GAMES[g.id]?.roundOver);
  const id = gameId(name, settings);
  const stub = c.env.TABLES.get(c.env.TABLES.idFromName(id));
  try {
    await stub.open({ id, name, host: c.get("user"), settings });
  } catch (error) {
    // The table refused the settings: its message (e.g. "Celestial needs an ante.") crosses the
    // Durable Object boundary as a plain Error.
    return c.json({ error: (error as Error).message }, 400);
  }
  await drizzle(c.env.DB)
    .insert(games)
    .values({
      id,
      name,
      host: c.get("user"),
      status: "live",
      settings: JSON.stringify(settings),
      createdAt: now(),
    });
  return c.json({ id });
});

app.get("/api/games/:id", async (c) => {
  const id = c.req.param("id");
  const row = await drizzle(c.env.DB).select().from(games).where(eq(games.id, id)).get();
  if (!row) return c.json({ error: "No such game." }, 404);
  if (row.status === "live")
    return c.json({ id, name: row.name, settings: storedSettings(row.settings), live: true });
  return c.json(await pastGame(c.env, id, c.get("user")));
});

/** A game's log and the asker's own cards, for the hand replayer. */
app.get("/api/games/:id/replay", async (c) => {
  const data = await gameReplay(c.env, c.req.param("id"), c.get("user"));
  if (!data) return c.json({ error: "No such game." }, 404);
  return c.json(data);
});

/** The table's socket. The player is the session's; the table trusts only this header. */
app.get("/api/games/:id/ws", async (c) => {
  if (c.req.header("Upgrade") !== "websocket")
    return c.json({ error: "Expected a WebSocket." }, 426);
  const origin = c.req.header("Origin");
  if (origin && origin !== new URL(c.req.url).origin)
    return c.json({ error: "Not from this site." }, 403);
  const id = c.req.param("id");
  const row = await drizzle(c.env.DB).select().from(games).where(eq(games.id, id)).get();
  if (!row) return c.json({ error: "No such game." }, 404);
  const headers = new Headers(c.req.raw.headers);
  headers.set(PLAYER_HEADER, c.get("user"));
  headers.set(SESSION_HEADER, c.get("sessionHash"));
  headers.delete("Cookie");
  const upgrade = new Request(c.req.raw.url, { method: "GET", headers });
  return c.env.TABLES.get(c.env.TABLES.idFromName(id)).fetch(upgrade);
});

/** Opens a practice table (a demo, free play or an arena) for the signed-in player only. */
app.post("/api/practice", async (c) => {
  const body = await json(c);
  const setup = body.arena === undefined ? null : parseArena(body.arena);
  const scenario = typeof body.scenario === "string" ? body.scenario : "";
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const id = `practice-${[...bytes].map((b) => letters[b % letters.length]).join("")}`;
  if (setup) {
    await c.env.PRACTICE.get(c.env.PRACTICE.idFromName(id)).openArena({
      id,
      setup,
      owner: c.get("user"),
    });
    return c.json({ id });
  }
  try {
    await c.env.PRACTICE.get(c.env.PRACTICE.idFromName(id)).openPractice({
      id,
      scenario,
      owner: c.get("user"),
    });
  } catch {
    return c.json({ error: "No such demo." }, 400);
  }
  return c.json({ id });
});

app.get("/api/practice/:id/ws", async (c) => {
  if (c.req.header("Upgrade") !== "websocket")
    return c.json({ error: "Expected a WebSocket." }, 426);
  const origin = c.req.header("Origin");
  if (origin && origin !== new URL(c.req.url).origin)
    return c.json({ error: "Not from this site." }, 403);
  const id = c.req.param("id");
  if (!/^practice-[a-z0-9]{8}$/.test(id)) return c.json({ error: "No such practice table." }, 404);
  const headers = new Headers(c.req.raw.headers);
  headers.set(PLAYER_HEADER, c.get("user"));
  headers.set(SESSION_HEADER, c.get("sessionHash"));
  headers.delete("Cookie");
  const upgrade = new Request(c.req.raw.url, { method: "GET", headers });
  return c.env.PRACTICE.get(c.env.PRACTICE.idFromName(id)).fetch(upgrade);
});

const practiceTable = (c: Context<AppEnv>) => {
  const id = c.req.param("id") ?? "";
  if (!/^practice-[a-z0-9]{8}$/.test(id)) return null;
  return c.env.PRACTICE.get(c.env.PRACTICE.idFromName(id));
};
/** The arena's own questions. The table answers only its owner, and null to anyone else. */
const arenaAnswer = async (c: Context<AppEnv>, ask: () => unknown) => {
  try {
    const answer = await ask();
    return answer ? c.json(answer) : c.json({ error: "No such practice table." }, 404);
  } catch (error) {
    // What's wrong with the question crosses the Durable Object boundary as a plain Error.
    return c.json({ error: (error as Error).message }, 400);
  }
};

app.post("/api/practice/:id/guess", async (c) => {
  const { player, type } = await json(c);
  return arenaAnswer(c, () => practiceTable(c)?.guess(c.get("user"), player, type));
});

app.get("/api/practice/:id/reveal", (c) =>
  arenaAnswer(c, async () => {
    const bots = await practiceTable(c)?.reveal(c.get("user"));
    return bots ? { bots } : null;
  }),
);

/** Done with this hand: the bots finish it quickly, and the next one's dealt. */
app.post("/api/practice/:id/skip", (c) =>
  arenaAnswer(c, () => practiceTable(c)?.skip(c.get("user"))),
);

app.get("/api/practice/:id/hands/:n/range", (c) =>
  arenaAnswer(c, () =>
    practiceTable(c)?.handRange(
      c.get("user"),
      Number(c.req.param("n")),
      c.req.query("player") ?? "",
    ),
  ),
);

/** How this browser reaches the others in voice. Fresh relay credentials each time. */
app.get("/api/voice/ice", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json({ iceServers: await iceServers(c.env) });
});

/** Several payments with one person, marked together by their net. */
app.post("/api/payments/combined/:what", async (c) => {
  const what = c.req.param("what");
  if (
    what !== "paid" &&
    what !== "received" &&
    what !== "disputed" &&
    what !== "nudge" &&
    what !== "even"
  ) {
    return c.json({ error: "Not a payment action." }, 404);
  }
  const body = (await c.req.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? [...new Set(body.ids)] : [];
  // Each is bound twice in one statement, and D1 allows 100.
  if (!ids.length || ids.length > 40 || !ids.every((id) => typeof id === "string")) {
    return c.json({ error: "Which payments?" }, 400);
  }
  const problem = await markCombined(c.env, ids as string[], c.get("user"), what, now());
  if (problem) return c.json({ error: problem }, 403);
  return c.json({ ok: true });
});

app.post("/api/payments/:id/:what", async (c) => {
  const what = c.req.param("what");
  if (what !== "paid" && what !== "received" && what !== "disputed" && what !== "nudge") {
    return c.json({ error: "Not a payment action." }, 404);
  }
  const problem = await markPayment(c.env, c.req.param("id"), c.get("user"), what, now());
  if (problem) return c.json({ error: problem }, 403);
  return c.json({ ok: true });
});

// Admins. D1 cascades deletion to each game's records and to account sessions and reset links.
app.delete("/api/admin/games/:id", async (c) => {
  requireAdmin(c);
  const db = drizzle(c.env.DB);
  const id = c.req.param("id");
  const removed = await db
    .delete(games)
    .where(and(eq(games.id, id), eq(games.status, "ended")))
    .returning({ id: games.id })
    .get();
  if (!removed) {
    const game = await db.select({ id: games.id }).from(games).where(eq(games.id, id)).get();
    if (!game) return c.json({ error: "No such game." }, 404);
    return c.json(
      { error: "Only the host can end a live game. Wait for the settle-up first." },
      409,
    );
  }
  return c.json({ ok: true });
});

app.delete("/api/admin/players/:username", async (c) => {
  requireAdmin(c);
  const username = normalizeUsername(c.req.param("username"));
  if (username === c.get("user"))
    return c.json({ error: "You can't delete your own account." }, 403);
  const db = drizzle(c.env.DB);
  // An invite holder could otherwise reclaim the name and inherit admin rights.
  if (admins(c.env).has(username))
    return c.json({ error: "Remove this username from ADMINS before deleting the account." }, 409);
  // A player who already stood up still has a ledger at the live table.
  const live = await db.select({ id: games.id }).from(games).where(eq(games.status, "live"));
  const rooms = live.map(({ id }) => c.env.TABLES.get(c.env.TABLES.idFromName(id)));
  const requestId = crypto.randomUUID();
  let deleted = false;
  try {
    const involved = await Promise.all(
      rooms.map((room) => room.prepareAccountDeletion(username, requestId)),
    );
    if (involved.some(Boolean))
      return c.json(
        {
          error:
            "This player has a buy-in in a live game. Their account is needed for the settle-up.",
        },
        409,
      );
    // Keep usernames attached to their history, even if a table just finished.
    const removed = await db
      .delete(players)
      .where(
        and(
          eq(players.username, username),
          notExists(db.select().from(games).where(eq(games.host, username))),
          notExists(db.select().from(gameResults).where(eq(gameResults.username, username))),
        ),
      )
      .returning({ username: players.username })
      .get();
    if (!removed) {
      const player = await db
        .select({ username: players.username })
        .from(players)
        .where(eq(players.username, username))
        .get();
      if (!player) return c.json({ error: "No such player." }, 404);
      return c.json(
        {
          error:
            "This player hosted or played a game. Keep their account for game history and settle-ups.",
        },
        409,
      );
    }
    deleted = true;
    return c.json({ ok: true });
  } finally {
    await Promise.all(
      rooms.map((room) => room.finishAccountDeletion(username, requestId, deleted)),
    );
  }
});

/** Two accounts, one person: the duplicate's everything moves to the one kept. */
app.post("/api/admin/merge", async (c) => {
  requireAdmin(c);
  const body = await json(c);
  await mergePlayers(
    c.env,
    c.get("user"),
    normalizeUsername(body.keep),
    normalizeUsername(body.duplicate),
  );
  return c.json({ ok: true });
});

app.post("/api/admin/reset-links", async (c) => {
  requireAdmin(c);
  const body = await json(c);
  if (typeof body.username !== "string") throw new AccountError("Whose password?");
  const token = await makeResetLink(drizzle(c.env.DB), body.username, c.get("user"), now());
  return c.json({ path: `/reset?token=${token}` });
});

app.all("/api/*", (c) => c.json({ error: "Not found." }, 404));

// Everything else is the front end.
app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

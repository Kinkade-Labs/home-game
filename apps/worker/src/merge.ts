/**
 * An admin merges two accounts that are one person: everything the duplicate did becomes the kept
 * account's (games, results, payments, chat, their own cards, notes, training, devices still signed
 * in), and the duplicate goes. The one time a finished game's log changes: only whose name is on it
 * (`renamePlayer`), never what happened.
 *
 * Refused when it couldn't be put together, or could hand someone too much: both played in the
 * same game, either is in a live one, the duplicate is an admin, or an admin's account other than
 * your own is the one kept.
 */
import {
  arcadeBattlePlayers,
  arcadeBattles,
  arcadeRuns,
  arcadeSpots,
  feedbackNotes,
  gameChat,
  gameLog,
  gameResults,
  games,
  holeCards,
  payments,
  players,
  pushSubscriptions,
  sessions,
} from "@home-game/db";
import { type LogEvent, renamePlayer } from "@home-game/dealer";
import { and, eq, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { AccountError } from "./accounts";
import { admins, type Env } from "./env";
import { mergeStack } from "./stack";
import { mergeTraining } from "./training";

/** Log rows rewritten per statement: one bound JSON value, well under D1's 2 MB. */
const ROWS = 500;

export async function mergePlayers(env: Env, by: string, keep: string, duplicate: string) {
  if (keep === duplicate) throw new AccountError("Pick two different accounts.");
  if (duplicate === by) throw new AccountError("Keep your own account, and merge into it.", 403);
  if (admins(env).has(duplicate))
    throw new AccountError("Remove the duplicate from ADMINS before merging it.", 409);
  if (admins(env).has(keep) && keep !== by)
    throw new AccountError("Only that admin can merge an account into theirs.", 403);

  const db = drizzle(env.DB);
  const [kept, gone] = await Promise.all(
    [keep, duplicate].map((u) => db.select().from(players).where(eq(players.username, u)).get()),
  );
  if (!kept || !gone) throw new AccountError("No such player.", 404);

  const live = await db
    .select({ id: games.id, host: games.host })
    .from(games)
    .where(eq(games.status, "live"));
  const inLive = new AccountError(
    "One of them is in a live game. Merge them once it's ended.",
    409,
  );
  if (live.some((g) => g.host === duplicate || g.host === keep)) throw inLive;

  // Neither may buy in anywhere while this runs (the same hold deleting an account takes).
  const rooms = live.map(({ id }) => env.TABLES.get(env.TABLES.idFromName(id)));
  const requestId = crypto.randomUUID();
  let merged = false;
  try {
    const involved = await Promise.all(
      rooms.flatMap((room) =>
        [keep, duplicate].map((u) => room.prepareAccountDeletion(u, requestId)),
      ),
    );
    if (involved.some(Boolean)) throw inLive;

    const both = await db
      .select({ gameId: gameResults.gameId })
      .from(gameResults)
      .where(or(eq(gameResults.username, keep), eq(gameResults.username, duplicate)))
      .groupBy(gameResults.gameId)
      .having(sql`count(*) > 1`)
      .get();
    if (both)
      throw new AccountError(
        "Both accounts played in the same game, so they can't be merged. Are they the same person?",
        409,
      );

    const rows = await db
      .select({ gameId: gameLog.gameId, seq: gameLog.seq, event: gameLog.event })
      .from(gameLog)
      .where(sql`instr(${gameLog.event}, ${JSON.stringify(duplicate)}) > 0`);
    const renamed = rows.map((r) => ({
      g: r.gameId,
      s: r.seq,
      e: JSON.stringify(renamePlayer(JSON.parse(r.event) as LogEvent, duplicate, keep)),
    }));
    const logs = [];
    for (let i = 0; i < renamed.length; i += ROWS) {
      logs.push(
        db
          .update(gameLog)
          .set({ event: sql`json_extract(j.value, '$.e')` })
          .from(sql`json_each(${JSON.stringify(renamed.slice(i, i + ROWS))}) AS j`)
          .where(
            sql`game_log.game_id = json_extract(j.value, '$.g')
              AND game_log.seq = json_extract(j.value, '$.s')`,
          ),
      );
    }

    const to = { username: keep };
    // All or nothing: D1 runs a batch as one transaction.
    await db.batch([
      db.update(games).set({ host: keep }).where(eq(games.host, duplicate)),
      db.update(gameResults).set(to).where(eq(gameResults.username, duplicate)),
      db.update(holeCards).set(to).where(eq(holeCards.username, duplicate)),
      db.update(gameChat).set(to).where(eq(gameChat.username, duplicate)),
      db.update(payments).set({ fromUser: keep }).where(eq(payments.fromUser, duplicate)),
      db.update(payments).set({ toUser: keep }).where(eq(payments.toUser, duplicate)),
      db.update(feedbackNotes).set({ author: keep }).where(eq(feedbackNotes.author, duplicate)),
      db.update(feedbackNotes).set({ doneBy: keep }).where(eq(feedbackNotes.doneBy, duplicate)),
      db
        .update(pushSubscriptions)
        .set({ playerId: keep })
        .where(eq(pushSubscriptions.playerId, duplicate)),
      db.update(arcadeRuns).set(to).where(eq(arcadeRuns.username, duplicate)),
      db.update(arcadeBattles).set({ host: keep }).where(eq(arcadeBattles.host, duplicate)),
      // If they somehow fought each other, the kept account's own result stands.
      db
        .update(arcadeBattlePlayers)
        .set(to)
        .where(
          and(
            eq(arcadeBattlePlayers.username, duplicate),
            sql`battle_id NOT IN (SELECT battle_id FROM arcade_battle_players WHERE username = ${keep})`,
          ),
        ),
      // One arcade spot each: the duplicate's moves over unless the kept account has its own.
      db
        .update(arcadeSpots)
        .set({ claimedBy: keep })
        .where(
          and(
            eq(arcadeSpots.claimedBy, duplicate),
            sql`NOT EXISTS (SELECT 1 FROM arcade_spots WHERE claimed_by = ${keep})`,
          ),
        ),
      ...mergeTraining(db, keep, duplicate),
      ...mergeStack(db, keep, duplicate),
      // Whoever's signed in on the duplicate stays signed in, as the account that's kept.
      db.update(sessions).set(to).where(eq(sessions.username, duplicate)),
      ...logs,
      // Its reset links go with it, and its Google is free for the kept account.
      db.delete(players).where(eq(players.username, duplicate)),
      db
        .update(players)
        .set({
          ...(kept.googleSub ? {} : { googleSub: gone.googleSub, googleEmail: gone.googleEmail }),
          venmo: kept.venmo || gone.venmo,
          name: kept.name || gone.name,
        })
        .where(eq(players.username, keep)),
    ]);
    merged = true;
  } finally {
    await Promise.all(
      rooms.flatMap((room) => [
        room.finishAccountDeletion(duplicate, requestId, merged),
        room.finishAccountDeletion(keep, requestId, false),
      ]),
    );
  }
}

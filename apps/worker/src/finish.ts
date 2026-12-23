/**
 * When the host ends a game, the table copies it into the database: the log, the chat, each
 * player's own cards, everyone's result and stats, and the settle-up (the fewest payments).
 * Home's past games, the group, replays and the settle-up read it from there. Safe to run twice:
 * it replaces whatever an earlier attempt wrote.
 */

import { gameChat, gameLog, gameResults, games, holeCards, payments } from "@home-game/db";
import {
  emptyStats,
  fewestPayments,
  type LogEvent,
  nets,
  type PrivateEvent,
  statsOf,
  type TableState,
} from "@home-game/dealer";
import type { ChatMessage } from "@home-game/protocol";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { Env } from "./env";

/** D1 allows 100 bound values in one statement. */
function chunks<T>(rows: T[], columns: number): T[][] {
  const size = Math.max(1, Math.floor(100 / columns));
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

export async function finishGame(
  env: Pick<Env, "DB">,
  game: {
    state: TableState;
    log: { seq: number; at: number; event: LogEvent }[];
    privateRecords: { player: string; hand: number; event: PrivateEvent }[];
    chat: ChatMessage[];
    endedAt: number;
  },
) {
  const db = drizzle(env.DB);
  const id = game.state.id;
  const ledger = game.state.ledger;
  // The timed log, so stats include tank time.
  const stats = statsOf(game.log);
  const balance = nets(ledger);
  const sitAndGo = !!game.state.settings.tournament;
  // Tournament chips aren't money: they'd swamp the lifetime total bet.
  if (sitAndGo) for (const s of Object.values(stats)) s.totalBet = 0;

  const cards = new Map<
    string,
    { gameId: string; hand: number; username: string; events: PrivateEvent[] }
  >();
  for (const r of game.privateRecords) {
    const key = `${r.player}:${r.hand}`;
    const row = cards.get(key) ?? { gameId: id, hand: r.hand, username: r.player, events: [] };
    row.events.push(r.event);
    cards.set(key, row);
  }

  const statements = [
    db.delete(gameLog).where(eq(gameLog.gameId, id)),
    db.delete(gameChat).where(eq(gameChat.gameId, id)),
    db.delete(holeCards).where(eq(holeCards.gameId, id)),
    db.delete(gameResults).where(eq(gameResults.gameId, id)),
    db.delete(payments).where(eq(payments.gameId, id)),
    ...chunks(game.log, 4).map((rows) =>
      db
        .insert(gameLog)
        .values(
          rows.map((e) => ({ gameId: id, seq: e.seq, at: e.at, event: JSON.stringify(e.event) })),
        ),
    ),
    ...chunks(game.chat, 5).map((rows) =>
      db.insert(gameChat).values(
        rows.map((c) => ({
          gameId: id,
          seq: c.seq,
          at: c.at,
          username: c.username,
          text: c.text,
        })),
      ),
    ),
    ...chunks([...cards.values()], 4).map((rows) =>
      db.insert(holeCards).values(rows.map((r) => ({ ...r, events: JSON.stringify(r.events) }))),
    ),
    ...chunks(Object.entries(ledger), 6).map((rows) =>
      db.insert(gameResults).values(
        rows.map(([username, l]) => ({
          gameId: id,
          username,
          boughtIn: l.boughtIn,
          cashedOut: l.cashedOut,
          net: balance[username] ?? 0,
          stats: JSON.stringify(stats[username] ?? emptyStats()),
        })),
      ),
    ),
    ...chunks(fewestPayments(balance), 5).map((rows) =>
      db.insert(payments).values(
        rows.map((p, i) => ({
          id: `${id}-${i}-${p.from}-${p.to}`,
          gameId: id,
          fromUser: p.from,
          toUser: p.to,
          amount: p.amount,
        })),
      ),
    ),
    db
      .update(games)
      .set({
        status: "ended",
        // It may have been handed over during the night.
        host: game.state.host,
        hands: game.state.handNumber,
        endedAt: game.endedAt,
        // The host can change a sit and go before it starts: past games name it as it was played.
        ...(sitAndGo ? { settings: JSON.stringify(game.state.settings) } : {}),
      })
      .where(eq(games.id, id)),
  ];
  // biome-ignore lint/suspicious/noExplicitAny: drizzle's batch wants a non-empty tuple.
  await db.batch(statements as any);
}

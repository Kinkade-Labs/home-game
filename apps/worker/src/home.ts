/**
 * What Home, The group and a past game read: live games (asked of their tables), past games,
 * money and stats (from each finished game's results), and a past game's log and settle-up.
 */

import { arcadeBattles, gameLog, gameResults, games, holeCards, payments } from "@home-game/db";
import {
  addStats,
  emptyStats,
  normalizeSettings,
  type PlayerStats,
  type SettingsInput,
} from "@home-game/dealer";
import {
  type GameReplayData,
  type GroupMember,
  type Home,
  type LiveGame,
  netOwed,
  type PastGame,
  type PastGameDetail,
  type Payment,
} from "@home-game/protocol";
import { and, desc, eq, gt, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { Env } from "./env";
import { publicPlayers } from "./players";
import { storedSettings } from "./settings";

/** A game's stored stats; ones stored before tank time read it as 0. */
function storedStats(json: string): PlayerStats {
  return { ...emptyStats(), ...(JSON.parse(json) as Partial<PlayerStats>) };
}

function monthStart(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
}

export async function liveGames(env: Env): Promise<LiveGame[]> {
  const db = drizzle(env.DB);
  const rows = await db
    .select()
    .from(games)
    .where(eq(games.status, "live"))
    .orderBy(desc(games.createdAt))
    .all();
  const out = await Promise.all(
    rows.map(async (g): Promise<LiveGame | null> => {
      try {
        const live = (await env.TABLES.get(
          env.TABLES.idFromName(g.id),
        ).summary()) as LiveGame | null;
        return live ? { ...live, createdAt: g.createdAt } : null;
      } catch {
        return null;
      }
    }),
  );
  return out.filter((g): g is LiveGame => g !== null && g.status !== "ended");
}

type GameRow = typeof games.$inferSelect;
type PaymentRow = typeof payments.$inferSelect;

function toPayment(p: PaymentRow, game: GameRow | undefined): Payment {
  return {
    id: p.id,
    gameId: p.gameId,
    gameName: game?.name ?? "",
    gameSettings: game ? storedSettings(game.settings) : null,
    gameDate: game?.endedAt ?? game?.createdAt ?? 0,
    from: p.fromUser,
    to: p.toUser,
    amount: p.amount,
    paidAt: p.paidAt,
    disputedAt: p.disputedAt,
    receivedAt: p.receivedAt,
    nudgedAt: p.nudgedAt,
    combinedId: p.combinedId,
  };
}

export function settled(p: Pick<Payment, "paidAt" | "receivedAt">): boolean {
  return p.paidAt !== null || p.receivedAt !== null;
}

async function pastGames(env: Env, limit: number): Promise<PastGame[]> {
  const db = drizzle(env.DB);
  const rows = await db
    .select()
    .from(games)
    .where(eq(games.status, "ended"))
    .orderBy(desc(games.endedAt))
    .limit(limit)
    .all();
  if (!rows.length) return [];
  const ids = rows.map((g) => g.id);
  const results = await db.select().from(gameResults).where(inArray(gameResults.gameId, ids)).all();
  const pays = await db.select().from(payments).where(inArray(payments.gameId, ids)).all();
  return rows.map((g) => {
    const mine = results.filter((r) => r.gameId === g.id);
    const top = [...mine].sort((a, b) => b.net - a.net)[0];
    const gp = pays.filter((p) => p.gameId === g.id);
    // Games stored before the lineup kept `bombPots`: read them as today's settings.
    const settings = normalizeSettings(JSON.parse(g.settings) as SettingsInput);
    return {
      id: g.id,
      name: g.name,
      host: g.host,
      game: settings.game.mode === "fixed" ? settings.game.gameType : "dealers-choice",
      settings,
      createdAt: g.createdAt,
      endedAt: g.endedAt,
      hands: g.hands,
      players: mine.length,
      winner: top && top.net > 0 ? { username: top.username, net: top.net } : null,
      payments: { total: gp.length, settled: gp.filter((p) => settled(p)).length },
    };
  });
}

export async function home(env: Env, me: string, now: number): Promise<Home> {
  const db = drizzle(env.DB);
  const [live, past, results, open, people, battle] = await Promise.all([
    liveGames(env),
    pastGames(env, 30),
    db
      .select({ net: gameResults.net, endedAt: games.endedAt })
      .from(gameResults)
      .innerJoin(games, eq(games.id, gameResults.gameId))
      .where(eq(gameResults.username, me))
      .all(),
    db
      .select()
      .from(payments)
      .where(
        and(or(eq(payments.fromUser, me), eq(payments.toUser, me)), isNull(payments.receivedAt)),
      )
      .all(),
    publicPlayers(env),
    db
      .select({ id: arcadeBattles.id })
      .from(arcadeBattles)
      .where(
        and(
          eq(arcadeBattles.status, "waiting"),
          ne(arcadeBattles.host, me),
          gt(arcadeBattles.createdAt, now - 45 * 60_000),
        ),
      )
      .get(),
  ]);
  const since = monthStart(now);
  const openGames = open.length
    ? await db
        .select()
        .from(games)
        .where(inArray(games.id, [...new Set(open.map((p) => p.gameId))]))
        .all()
    : [];
  const mine = open.map((p) =>
    toPayment(
      p,
      openGames.find((g) => g.id === p.gameId),
    ),
  );
  return {
    live,
    past,
    money: {
      allTime: results.reduce((s, r) => s + r.net, 0),
      thisMonth: results.filter((r) => (r.endedAt ?? 0) >= since).reduce((s, r) => s + r.net, 0),
      open: mine
        // The payer's done once they've said they paid; the receiver still confirms it. Payments
        // squared together have one receiver: whoever the net was owed to.
        .filter(
          (p) =>
            p.paidAt === null ||
            (p.combinedId === null
              ? p.to === me
              : netOwed(
                  mine.filter((q) => q.combinedId === p.combinedId),
                  me,
                ) > 0),
        )
        .sort((a, b) => b.gameDate - a.gameDate),
    },
    players: Object.values(people),
    miniGamesWaiting: !!battle,
  };
}

/** Everyone's stats. What someone's up or down overall goes only to them (`me`), nobody else. */
export async function group(env: Env, me: string, now: number): Promise<GroupMember[]> {
  const db = drizzle(env.DB);
  const people = await publicPlayers(env);
  const rows = await db
    .select({
      username: gameResults.username,
      net: gameResults.net,
      stats: gameResults.stats,
      endedAt: games.endedAt,
    })
    .from(gameResults)
    .innerJoin(games, eq(games.id, gameResults.gameId))
    .all();
  const since = monthStart(now);
  return Object.values(people).map((p) => {
    const mine = rows.filter((r) => r.username === p.username);
    const month = mine.filter((r) => (r.endedAt ?? 0) >= since);
    const sum = (list: typeof mine) =>
      list.reduce<PlayerStats>((s, r) => addStats(s, storedStats(r.stats)), emptyStats());
    return {
      ...p,
      ...(p.username === me
        ? {
            net: mine.reduce((s, r) => s + r.net, 0),
            monthNet: month.reduce((s, r) => s + r.net, 0),
          }
        : {}),
      games: mine.length,
      stats: sum(mine),
      monthGames: month.length,
      monthStats: sum(month),
    };
  });
}

/**
 * A finished game, for the past-game sheet: results, settle-up, the whole public log, and the
 * viewer's own cards (only theirs: the query is fixed to `viewer`).
 */
export async function pastGame(
  env: Env,
  id: string,
  viewer: string,
): Promise<PastGameDetail | null> {
  const db = drizzle(env.DB);
  const game = await db.select().from(games).where(eq(games.id, id)).get();
  if (!game || game.status !== "ended") return null;
  const [summary] = (await pastGames(env, 1000)).filter((g) => g.id === id);
  const [results, pays, log, cards] = await Promise.all([
    db.select().from(gameResults).where(eq(gameResults.gameId, id)).all(),
    db.select().from(payments).where(eq(payments.gameId, id)).all(),
    db.select().from(gameLog).where(eq(gameLog.gameId, id)).orderBy(gameLog.seq).all(),
    db
      .select()
      .from(holeCards)
      .where(and(eq(holeCards.gameId, id), eq(holeCards.username, viewer)))
      .all(),
  ]);
  const people = await publicPlayers(
    env,
    results.map((r) => r.username),
  );
  if (!summary) return null;
  return {
    ...summary,
    results: results
      .map((r) => ({
        username: r.username,
        boughtIn: r.boughtIn,
        cashedOut: r.cashedOut,
        net: r.net,
        stats: storedStats(r.stats),
      }))
      .sort((a, b) => b.net - a.net),
    settleUp: pays.map((p) => toPayment(p, game)),
    log: log.map((e) => ({ seq: e.seq, at: e.at, event: JSON.parse(e.event) })),
    myCards: Object.fromEntries(cards.map((c) => [c.hand, JSON.parse(c.events)])),
    people: Object.values(people),
  };
}

/**
 * A game for the hand replayer: its public log and the viewer's own cards, from the table while
 * it's live, from the database once it's over. Null when there's no such game.
 */
export async function gameReplay(
  env: Env,
  id: string,
  viewer: string,
): Promise<GameReplayData | null> {
  const db = drizzle(env.DB);
  const game = await db.select().from(games).where(eq(games.id, id)).get();
  if (!game) return null;
  let data: Pick<GameReplayData, "log" | "mine"> | null;
  if (game.status === "live") {
    data = (await env.TABLES.get(env.TABLES.idFromName(id)).replayData(viewer)) as Pick<
      GameReplayData,
      "log" | "mine"
    > | null;
  } else {
    const [log, cards] = await Promise.all([
      db.select().from(gameLog).where(eq(gameLog.gameId, id)).orderBy(gameLog.seq).all(),
      db
        .select()
        .from(holeCards)
        .where(and(eq(holeCards.gameId, id), eq(holeCards.username, viewer)))
        .all(),
    ]);
    data = {
      log: log.map((e) => ({ seq: e.seq, at: e.at, event: JSON.parse(e.event) })),
      mine: Object.fromEntries(cards.map((c) => [c.hand, JSON.parse(c.events)])),
    };
  }
  if (!data) return null;
  const usernames = new Set<string>();
  for (const { event } of data.log) if (event.type === "sit") usernames.add(event.player);
  return { id, you: viewer, ...data, players: await publicPlayers(env, [...usernames]) };
}

/** Marks a payment: the payer paid, the receiver got it, or it didn't arrive, or a nudge. */
export async function markPayment(
  env: Env,
  id: string,
  me: string,
  what: "paid" | "received" | "disputed" | "nudge",
  now: number,
): Promise<string | null> {
  const db = drizzle(env.DB);
  const p = await db.select().from(payments).where(eq(payments.id, id)).get();
  if (!p) return "No such payment.";
  // Answering for part of a combined payment would leave the rest of it wrong.
  if (p.combinedId !== null) return "That one was squared with others, in one payment.";
  const single = and(eq(payments.id, id), isNull(payments.combinedId));
  if (what === "paid") {
    if (p.fromUser !== me) return "Only the payer can say they've paid.";
    await db.update(payments).set({ paidAt: now, disputedAt: null }).where(single);
  } else if (what === "received") {
    if (p.toUser !== me) return "Only who it's for can say they got it.";
    await db
      .update(payments)
      .set({ receivedAt: now, paidAt: p.paidAt ?? now })
      .where(single);
  } else if (what === "disputed") {
    if (p.toUser !== me) return "Only who it's for can say it didn't arrive.";
    await db
      .update(payments)
      .set({ paidAt: null, receivedAt: null, disputedAt: now })
      .where(single);
  } else {
    if (p.toUser !== me) return "Only who it's for can nudge.";
    await db.update(payments).set({ nudgedAt: now }).where(single);
  }
  return null;
}

const CHANGED = "These payments have changed. Check the new amount and try again.";

/**
 * Marks several payments between me and one other person at once, by their net: whoever owes it
 * paid, whoever it's owed to got it (or it didn't arrive, or a nudge), or it came to nothing and
 * they're even. Covers exactly `ids`, all or none, so a game that ended since isn't squared unseen.
 */
export async function markCombined(
  env: Env,
  ids: string[],
  me: string,
  what: "paid" | "received" | "disputed" | "nudge" | "even",
  now: number,
): Promise<string | null> {
  const db = drizzle(env.DB);
  const rows = await db.select().from(payments).where(inArray(payments.id, ids)).all();
  if (rows.length !== ids.length) return CHANGED;
  const others = new Set(
    rows.map((p) => (p.fromUser === me ? p.toUser : p.toUser === me ? p.fromUser : null)),
  );
  if (others.size !== 1 || others.has(null)) return "Those payments aren't between you two.";
  const net = netOwed(
    rows.map((p) => ({ from: p.fromUser, to: p.toUser, amount: p.amount })),
    me,
  );
  if (what === "paid" && net >= 0) return "Only the payer can say they've paid.";
  if (what === "even" && net !== 0) return "You aren't even yet.";
  if ((what === "received" || what === "disputed" || what === "nudge") && net <= 0)
    return "Only who it's for can say that.";

  // Still open, or one combined payment waiting for its answer.
  const group = rows[0]?.combinedId ?? null;
  if (rows.some((p) => p.receivedAt !== null || p.combinedId !== group)) return CHANGED;
  if (group === null) {
    if (what === "disputed" || rows.some((p) => p.paidAt !== null)) return CHANGED;
  } else {
    if (what !== "received" && what !== "disputed") return CHANGED;
    const whole = await db.select().from(payments).where(eq(payments.combinedId, group)).all();
    if (whole.length !== rows.length) return CHANGED;
  }

  // Checked again as it's written: if any of them changed in between, none are marked.
  const state =
    group === null
      ? and(isNull(payments.paidAt), isNull(payments.combinedId), isNull(payments.receivedAt))
      : and(eq(payments.combinedId, group), isNull(payments.receivedAt));
  const these = and(inArray(payments.id, ids), state);
  const all = and(these, sql`(SELECT count(*) FROM ${payments} WHERE ${these}) = ${ids.length}`);
  const owedToMe = sql`${payments.toUser} = ${me}`;
  const combinedId = group ?? crypto.randomUUID();
  const set =
    what === "paid"
      ? { paidAt: now, disputedAt: null, combinedId }
      : what === "disputed"
        ? {
            paidAt: null,
            combinedId: null,
            // What I owed them reopens too, but only what they owed me "didn't arrive".
            disputedAt: sql`CASE WHEN ${owedToMe} THEN ${now} ELSE NULL END`,
          }
        : what === "nudge"
          ? { nudgedAt: sql`CASE WHEN ${owedToMe} THEN ${now} ELSE ${payments.nudgedAt} END` }
          : {
              paidAt: sql`coalesce(${payments.paidAt}, ${now})`,
              receivedAt: now,
              disputedAt: null,
              combinedId,
            };
  const marked = await db.update(payments).set(set).where(all).returning({ id: payments.id });
  return marked.length === ids.length ? null : CHANGED;
}

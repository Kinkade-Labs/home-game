/**
 * Everything worked out from a game's log: each player's stats for the game, each hand's result,
 * and the hands split out for replays. The log is public (no hole card in it that wasn't shown),
 * so anyone may run these over any game.
 *
 * - VPIP: of the hands they were dealt (bomb pots and ¡Destino! aside), how often they put money
 *   in during the first betting round by choice: a call, bet or raise, not a blind or a bring-in.
 *   The first betting round is preflop in Hold'em and PLO, 3rd street in stud, before the first
 *   draw in triple draw, and the flop in Celestial (its cards come before any betting).
 * - PFR: how often they bet or raised in that first round (completing stud's bring-in counts).
 * - Aggression: bets and raises per call, over every round.
 * - Total bet: everything they put in the middle (blinds and antes too), less bets handed back.
 * - Hands won: hands where they took chips on the first run (in a run-it-twice hand, the second
 *   run only moves chips; on a double board, either board is the first run). A split counts for
 *   each winner.
 * - Streak (the table's badge): hands won in a row this game. A hand they're dealt and don't win
 *   resets it to 0; hands they sit out don't count either way (as the bounty counts).
 * - Tank time: how long they take to decide, as a total and an average per decision, from the
 *   log's timestamps (`tankTimes` says exactly how). Only from a timed log (`TimedLogEvent`).
 */
import type { HandEvent } from "./events";
import { GAME_TYPES } from "./rules/registry";
import type { LogEvent } from "./table";

export interface PlayerStats {
  hands: number;
  /** Hands counted for VPIP and PFR (bomb pots have no first round to choose in). */
  choiceHands: number;
  vpipHands: number;
  pfrHands: number;
  betsAndRaises: number;
  calls: number;
  totalBet: number;
  handsWon: number;
  /**
   * Tank time: milliseconds spent deciding, over `decisions` timed decisions (how it's measured:
   * `tankTimes`). Stats stored before tank time lack both; read them as 0 (`addStats`).
   */
  tankMs: number;
  decisions: number;
}

export function emptyStats(): PlayerStats {
  return {
    hands: 0,
    choiceHands: 0,
    vpipHands: 0,
    pfrHands: 0,
    betsAndRaises: 0,
    calls: 0,
    totalBet: 0,
    handsWon: 0,
    tankMs: 0,
    decisions: 0,
  };
}

/**
 * VPIP and PFR as whole percentages; aggression to one decimal (null with no calls); tank time's
 * average per decision in whole milliseconds (null with no timed decisions).
 */
export function rates(s: PlayerStats) {
  const pct = (n: number) => (s.choiceHands ? Math.round((100 * n) / s.choiceHands) : 0);
  const decisions = s.decisions ?? 0;
  return {
    vpip: pct(s.vpipHands),
    pfr: pct(s.pfrHands),
    aggression: s.calls ? Math.round((10 * s.betsAndRaises) / s.calls) / 10 : null,
    tankAverageMs: decisions ? Math.round((s.tankMs ?? 0) / decisions) : null,
  };
}

export function addStats(a: PlayerStats, b: PlayerStats): PlayerStats {
  return {
    hands: a.hands + b.hands,
    choiceHands: a.choiceHands + b.choiceHands,
    vpipHands: a.vpipHands + b.vpipHands,
    pfrHands: a.pfrHands + b.pfrHands,
    betsAndRaises: a.betsAndRaises + b.betsAndRaises,
    calls: a.calls + b.calls,
    totalBet: a.totalBet + b.totalBet,
    handsWon: a.handsWon + b.handsWon,
    tankMs: (a.tankMs ?? 0) + (b.tankMs ?? 0),
    decisions: (a.decisions ?? 0) + (b.decisions ?? 0),
  };
}

export interface LoggedHand {
  number: number;
  game: string;
  modifiers: string[];
  events: HandEvent[];
}

/** The log's hands, in order, each with its own events. */
export function handsOf(log: LogEvent[]): LoggedHand[] {
  const hands: LoggedHand[] = [];
  let current: LoggedHand | null = null;
  for (const e of log) {
    if (e.type === "hand-start") {
      current = { number: e.hand, game: e.game, modifiers: e.modifiers, events: [e] };
      hands.push(current);
    } else if (current && isHandEvent(e)) {
      current.events.push(e);
      if (e.type === "hand-end") current = null;
    } else if (!current && (e.type === "show" || e.type === "rabbit")) {
      // A reveal between hands: it belongs to the hand that just ended.
      hands.at(-1)?.events.push(e);
    }
  }
  return hands;
}

const HAND_EVENT_TYPES = new Set<string>([
  "hand-start",
  "post",
  "deal",
  "street",
  "fold",
  "check",
  "call",
  "bet",
  "raise",
  "board",
  "rabbit",
  "draw",
  "face-up",
  "keep",
  "reject",
  "reshuffle",
  "up",
  "lead",
  "out",
  "return",
  "show",
  "muck",
  "award",
  "run-twice-ask",
  "run-twice-answer",
  "runs",
  "no-straddle",
  "hand-end",
]);

export function isHandEvent(e: LogEvent): e is HandEvent {
  return HAND_EVENT_TYPES.has(e.type);
}

export interface HandResult {
  number: number;
  game: string;
  modifiers: string[];
  pot: number;
  /** What each player took from the pots. */
  won: Record<string, number>;
  /** Each player's result on the hand: won minus put in. */
  net: Record<string, number>;
  /** Whether it went to a showdown. */
  showdown: boolean;
}

export function handResult(hand: LoggedHand): HandResult {
  const put: Record<string, number> = {};
  const won: Record<string, number> = {};
  let committed: Record<string, number> = {};
  let rounds = 0;
  let showdown = false;
  for (const e of hand.events) {
    switch (e.type) {
      case "hand-start":
        for (const p of e.players) put[p.player] = 0;
        break;
      case "street":
        rounds += 1;
        if (rounds > 1) committed = {};
        break;
      case "post":
        put[e.player] = (put[e.player] ?? 0) + e.amount;
        if (e.blind !== "ante") committed[e.player] = (committed[e.player] ?? 0) + e.amount;
        break;
      case "call":
        put[e.player] = (put[e.player] ?? 0) + e.amount;
        committed[e.player] = (committed[e.player] ?? 0) + e.amount;
        break;
      case "bet":
      case "raise": {
        const add = e.to - (committed[e.player] ?? 0);
        put[e.player] = (put[e.player] ?? 0) + add;
        committed[e.player] = e.to;
        break;
      }
      case "return":
        put[e.player] = (put[e.player] ?? 0) - e.amount;
        break;
      case "award":
        won[e.player] = (won[e.player] ?? 0) + e.amount;
        if (e.way !== "uncontested") showdown = true;
        break;
    }
  }
  const pot = Object.values(won).reduce((a, b) => a + b, 0);
  const net = Object.fromEntries(Object.keys(put).map((p) => [p, (won[p] ?? 0) - (put[p] ?? 0)]));
  return {
    number: hand.number,
    game: hand.game,
    modifiers: hand.modifiers,
    pot,
    won,
    net,
    showdown,
  };
}

/** A log entry with when the table wrote it (ms since epoch), as the table and D1 keep it. */
export interface TimedLogEvent {
  at: number;
  event: LogEvent;
}

/** The decisions tank time counts: betting and drawing. */
const DECISIONS = new Set<string>([
  "fold",
  "check",
  "call",
  "bet",
  "raise",
  "draw",
  "keep",
  "reject",
]);

/**
 * Tank time, per player: the total milliseconds spent deciding and how many decisions were timed.
 *
 * How it's measured, from the timed log alone: each decision (a fold, check, call, bet, raise,
 * draw, or keeping or rejecting a face-up card) is timed from the hand event just before it in
 * the same hand to the decision's own `at`. That earlier event is what put the turn on them: the
 * previous player's action, the street's cards, or the deal and blinds. The table writes every
 * event a command or the clock produces with one `at`, so this is the time between the turn
 * reaching them and them acting. Table events in between (a reaction, someone sitting down, a
 * rebuy) don't restart it. When the clock acts for them (a `timeout`), the whole wait counts.
 * Straddles, "sit this one out" and run-it-twice answers aren't counted.
 */
export function tankTimes(
  log: TimedLogEvent[],
): Record<string, { tankMs: number; decisions: number }> {
  const out: Record<string, { tankMs: number; decisions: number }> = {};
  let since: number | null = null;
  for (const { at, event } of log) {
    if (!isHandEvent(event)) continue;
    if (event.type === "hand-start") {
      since = at;
      continue;
    }
    if (since === null) continue;
    if (DECISIONS.has(event.type) && "player" in event) {
      out[event.player] ??= { tankMs: 0, decisions: 0 };
      const t = out[event.player] as { tankMs: number; decisions: number };
      t.tankMs += Math.max(0, at - since);
      t.decisions += 1;
    }
    since = event.type === "hand-end" ? null : at;
  }
  return out;
}

function isTimed(e: LogEvent | TimedLogEvent): e is TimedLogEvent {
  return "event" in e && typeof (e as TimedLogEvent).at === "number";
}

/**
 * Each player's stats over a log. Given the timed log (each event with its `at`), tank time too;
 * given the bare events, tank time stays 0.
 */
export function statsOf(log: LogEvent[] | TimedLogEvent[]): Record<string, PlayerStats> {
  const timed = log.length > 0 && isTimed(log[0] as LogEvent | TimedLogEvent);
  const events = timed ? (log as TimedLogEvent[]).map((e) => e.event) : (log as LogEvent[]);
  const stats: Record<string, PlayerStats> = {};
  const of = (p: string) => {
    stats[p] ??= emptyStats();
    return stats[p];
  };
  for (const hand of handsOf(events)) {
    const result = handResult(hand);
    // Bomb pots have no first round to choose in, and ¡Destino! no betting at all.
    const bomb = hand.modifiers.includes("bomb-pot") || GAME_TYPES[hand.game]?.special === true;
    const firstRound = new Set<string>();
    const vpip = new Set<string>();
    const pfr = new Set<string>();
    // The first betting round runs from the first "street" to the next one (a draw, or the next
    // betting round); Hold'em's flop cards also end preflop.
    let streets = 0;
    let inFirstRound = true;
    for (const e of hand.events) {
      if (e.type === "hand-start") {
        for (const p of e.players) {
          of(p.player).hands += 1;
          if (!bomb) firstRound.add(p.player);
        }
      }
      if (e.type === "street") {
        streets += 1;
        if (streets > 1) inFirstRound = false;
      }
      if (e.type === "board" && streets > 0) inFirstRound = false;
      if (e.type === "call") {
        of(e.player).calls += 1;
        if (inFirstRound && !bomb) vpip.add(e.player);
      }
      if (e.type === "bet" || e.type === "raise") {
        of(e.player).betsAndRaises += 1;
        if (inFirstRound && !bomb) {
          vpip.add(e.player);
          pfr.add(e.player);
        }
      }
    }
    for (const p of firstRound) of(p).choiceHands += 1;
    for (const p of vpip) of(p).vpipHands += 1;
    for (const p of pfr) of(p).pfrHands += 1;
    for (const p of firstRunWinners(hand.events)) of(p).handsWon += 1;
    for (const p of Object.keys(result.net)) {
      of(p).totalBet += (result.won[p] ?? 0) - (result.net[p] ?? 0);
    }
  }
  if (timed) {
    for (const [p, t] of Object.entries(tankTimes(log as TimedLogEvent[]))) {
      of(p).tankMs += t.tankMs;
      of(p).decisions += t.decisions;
    }
  }
  return stats;
}

/**
 * Who won a hand: took chips on its first run. In a run-it-twice hand that's board 0's awards
 * (and any pot nobody else could win); otherwise every award, both boards of a double board too.
 */
export function firstRunWinners(events: HandEvent[]): string[] {
  const twice = events.some((e) => e.type === "runs" && e.runs === 2);
  const winners: string[] = [];
  for (const e of events) {
    if (e.type !== "award" || e.amount <= 0) continue;
    if (twice && e.board !== 0) continue;
    if (!winners.includes(e.player)) winners.push(e.player);
  }
  return winners;
}

/** A player's stack as one hand they were dealt began. */
export interface StackPoint {
  hand: number;
  stack: number;
  /** Chips bought since the point before (a rebuy, or sitting back down): not winnings. */
  bought: number;
}

/** A player's stack over a game, hand by hand, from the log. Their first buy-in isn't `bought`. */
export function stackHistory(log: LogEvent[], player: string): StackPoint[] {
  const points: StackPoint[] = [];
  let bought = 0;
  for (const e of log) {
    if (e.type === "rebuy" && e.player === player) bought += e.amount;
    else if (e.type === "sit" && e.player === player) bought += e.buyIn;
    else if (e.type === "hand-start") {
      const seat = e.players.find((p) => p.player === player);
      if (!seat) continue;
      points.push({ hand: e.hand, stack: seat.stack, bought: points.length ? bought : 0 });
      bought = 0;
    }
  }
  return points;
}

// ---------------------------------------------------------------------------------------------
// The table's badges
// ---------------------------------------------------------------------------------------------

/** A player's badges this game: hands won, and hands won in a row. */
export interface GameBadge {
  handsWon: number;
  streak: number;
}

/**
 * The badges, tallied from the log as it grows: the players' badges, and the hand in play's
 * events so far (a hand's result is counted at its hand-end). Plain JSON, so the table keeps it.
 */
export interface BadgeTally {
  players: Record<string, GameBadge>;
  hand: HandEvent[] | null;
}

export function emptyBadges(): BadgeTally {
  return { players: {}, hand: null };
}

/** Adds log events to a tally. Folding a whole log from empty gives the same as `badgesOf`. */
export function tallyBadges(previous: BadgeTally, events: LogEvent[]): BadgeTally {
  const tally: BadgeTally = {
    players: { ...previous.players },
    hand: previous.hand ? [...previous.hand] : null,
  };
  for (const e of events) {
    if (e.type === "hand-start") {
      tally.hand = [e];
      continue;
    }
    if (!tally.hand || !isHandEvent(e)) continue;
    // Only what decides who won: the start, how many runs, and the awards.
    if (e.type === "runs" || e.type === "award") tally.hand.push(e);
    if (e.type !== "hand-end") continue;
    const start = tally.hand[0];
    const dealtIn = start?.type === "hand-start" ? start.players.map((p) => p.player) : [];
    const winners = new Set(firstRunWinners(tally.hand));
    // A lineup hand that doesn't count is a hand won, but leaves every streak where it was.
    const counts = start?.type === "hand-start" && !start.uncounted;
    for (const p of dealtIn) {
      const was = tally.players[p] ?? { handsWon: 0, streak: 0 };
      const won = winners.has(p);
      tally.players[p] = {
        handsWon: was.handsWon + (won ? 1 : 0),
        streak: !counts ? was.streak : won ? was.streak + 1 : 0,
      };
    }
    tally.hand = null;
  }
  return tally;
}

/** Each player's badges over a game's log. */
export function badgesOf(log: LogEvent[]): Record<string, GameBadge> {
  return tallyBadges(emptyBadges(), log).players;
}

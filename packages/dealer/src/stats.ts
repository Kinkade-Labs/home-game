/**
 * Everything worked out from a game's log: each player's stats for the game, each hand's result,
 * and the hands split out for replays. The log is public (no hole card in it that wasn't shown),
 * so anyone may run these over any game.
 *
 * - VPIP: of the hands they were dealt (bomb pots aside), how often they put money in during the
 *   first betting round by choice: a call, bet or raise, not a blind.
 * - PFR: how often they raised in that first round.
 * - Aggression: bets and raises per call, over every round.
 * - Total bet: everything they put in the middle (blinds and antes too), less bets handed back.
 * - Hands won: hands where they took chips on the first run (in a run-it-twice hand, the second
 *   run only moves chips; on a double board, either board is the first run). A split counts for
 *   each winner.
 * - Streak (the table's badge): hands won in a row this game. A hand they're dealt and don't win
 *   resets it to 0; hands they sit out don't count either way (as the bounty counts).
 */
import type { HandEvent } from "./events";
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
  };
}

/** VPIP and PFR as whole percentages; aggression to one decimal (null with no calls). */
export function rates(s: PlayerStats) {
  const pct = (n: number) => (s.choiceHands ? Math.round((100 * n) / s.choiceHands) : 0);
  return {
    vpip: pct(s.vpipHands),
    pfr: pct(s.pfrHands),
    aggression: s.calls ? Math.round((10 * s.betsAndRaises) / s.calls) / 10 : null,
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
    } else if (!current && e.type === "show") {
      // A player showing between hands: it belongs to the hand that just ended.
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
  "draw",
  "face-up",
  "keep",
  "reject",
  "reshuffle",
  "return",
  "show",
  "muck",
  "award",
  "run-twice-ask",
  "run-twice-answer",
  "runs",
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

/** Each player's stats over a log. */
export function statsOf(log: LogEvent[]): Record<string, PlayerStats> {
  const stats: Record<string, PlayerStats> = {};
  const of = (p: string) => {
    stats[p] ??= emptyStats();
    return stats[p];
  };
  for (const hand of handsOf(log)) {
    const result = handResult(hand);
    const bomb = hand.modifiers.includes("bomb-pot");
    const firstRound = new Set<string>();
    const vpip = new Set<string>();
    const pfr = new Set<string>();
    let inFirstRound = true;
    for (const e of hand.events) {
      if (e.type === "hand-start") {
        for (const p of e.players) {
          of(p.player).hands += 1;
          if (!bomb) firstRound.add(p.player);
        }
      }
      if (e.type === "board" || e.type === "draw") inFirstRound = false;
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
    for (const p of dealtIn) {
      const was = tally.players[p] ?? { handsWon: 0, streak: 0 };
      tally.players[p] = winners.has(p)
        ? { handsWon: was.handsWon + 1, streak: was.streak + 1 }
        : { handsWon: was.handsWon, streak: 0 };
    }
    tally.hand = null;
  }
  return tally;
}

/** Each player's badges over a game's log. */
export function badgesOf(log: LogEvent[]): Record<string, GameBadge> {
  return tallyBadges(emptyBadges(), log).players;
}

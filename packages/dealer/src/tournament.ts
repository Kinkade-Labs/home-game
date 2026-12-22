/**
 * The sit and go: a game played as a tournament. Everyone pays the same entry and starts with the
 * same tournament chips; the blinds go up on a clock; nobody rebuys or cashes out chips; and the
 * prize pool is paid by finishing place. The table (table.ts) runs it; the sums are here.
 *
 * Two kinds of amount: the entry and the prizes are money, in cents, and go in the ledger, so the
 * settle-up works as in any game. Stacks, blinds, bets and pots are **tournament chips**, whole
 * numbers worth no fixed money, and never go in the ledger.
 */
import { DEFAULT_SETTINGS, TURN_SECONDS } from "./defaults";
import type { TableSettings } from "./table";

export interface TournamentSettings {
  /** What each player pays to enter, in cents. All of it goes in the prize pool. */
  entry: number;
  /** The tournament chips everyone starts with. */
  startingStack: number;
  /** Minutes at each blind level. */
  levelMinutes: number;
  /**
   * The prize pool's split in whole percentages, first place first, adding up to 100. Null: by
   * how many enter (`standardPayouts`).
   */
  payouts: number[] | null;
}

export const DEFAULT_TOURNAMENT: TournamentSettings = {
  entry: 2_000,
  startingStack: 1_500,
  levelMinutes: 5,
  payouts: null,
};

export const STARTING_STACKS = [1_000, 1_500, 3_000, 5_000] as const;
export const LEVEL_MINUTES = { min: 1, max: 30 } as const;
/** The games a sit and go plays: the ones with blinds and a board. */
export const TOURNAMENT_GAMES = ["nlhe", "plo"] as const;
/** The most places a payout may cover. */
const PLACES_MAX = 9;

/** Each level's big blind; the small blind is half. Past the end it doubles. */
const BIG_BLINDS = [
  20, 30, 50, 100, 150, 200, 300, 400, 600, 800, 1_000, 1_500, 2_000, 3_000, 4_000, 6_000, 8_000,
  10_000,
];

function bigBlindAt(level: number): number {
  const last = BIG_BLINDS.length - 1;
  return level <= last
    ? (BIG_BLINDS[Math.max(0, level)] as number)
    : (BIG_BLINDS[last] as number) * 2 ** Math.min(20, level - last);
}

/** A level's blinds (levels count from 0). */
export function levelBlinds(level: number): { smallBlind: number; bigBlind: number; ante: number } {
  const bigBlind = bigBlindAt(level);
  return { smallBlind: bigBlind / 2, bigBlind, ante: 0 };
}

/** The usual split: winner takes all for two or three, two paid up to six, then three. */
export function standardPayouts(players: number): number[] {
  if (players <= 3) return [100];
  if (players <= 6) return [65, 35];
  return [50, 30, 20];
}

/**
 * Each paid place's prize in cents, first place first, adding up to every entry. With fewer
 * players than paid places, the places nobody can finish in are shared out in proportion. Prizes
 * are whole dollars where they can be, and first place takes what's left over.
 */
export function prizesFor(t: TournamentSettings, players: number): number[] {
  if (players <= 0) return [];
  const pool = t.entry * players;
  const split = (t.payouts ?? standardPayouts(players)).slice(0, players);
  const total = split.reduce((a, b) => a + b, 0);
  const unit = pool % 100 === 0 ? 100 : 1;
  const prizes = split.map((p) => Math.floor((pool * p) / total / unit) * unit);
  prizes[0] = pool - prizes.slice(1).reduce((a, b) => a + b, 0);
  return prizes;
}

/**
 * About how long a sit and go runs, in minutes. They end once the blinds catch up with the chips:
 * usually when all the chips in play come to about 20 big blinds. The range is 35 down to 12.
 */
export function estimateMinutes(
  t: Pick<TournamentSettings, "startingStack" | "levelMinutes">,
  players: number,
): { about: number; from: number; to: number } {
  const chips = t.startingStack * players;
  const until = (bigBlinds: number) => {
    const target = chips / bigBlinds;
    let level = 0;
    while (bigBlindAt(level + 1) <= target) level += 1;
    const [low, high] = [bigBlindAt(level), bigBlindAt(level + 1)];
    const part = target <= low ? 0 : (target - low) / (high - low);
    // Half a level on: the level it ends in is played part way.
    return (level + part + 0.5) * t.levelMinutes;
  };
  const round = (m: number) => (m < 15 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5);
  return { about: round(until(20)), from: round(until(35)), to: round(until(12)) };
}

/** What's wrong with a sit and go's own settings, or null. */
export function tournamentProblem(t: TournamentSettings): string | null {
  const whole = (n: number, min: number, max: number) =>
    Number.isInteger(n) && n >= min && n <= max;
  if (!whole(t.entry, 1, 10_000_000)) return "Check the entry fee.";
  if (!whole(t.startingStack, 200, 100_000)) return "Start with 200 to 100,000 chips.";
  if (!whole(t.levelMinutes, LEVEL_MINUTES.min, LEVEL_MINUTES.max))
    return `Blind levels last ${LEVEL_MINUTES.min} to ${LEVEL_MINUTES.max} minutes.`;
  if (t.payouts !== null) {
    if (!Array.isArray(t.payouts) || t.payouts.length < 1 || t.payouts.length > PLACES_MAX)
      return `Pay 1 to ${PLACES_MAX} places.`;
    if (!t.payouts.every((p) => whole(p, 1, 100))) return "Each paid place takes 1% to 100%.";
    if (t.payouts.reduce((a, b) => a + b, 0) !== 100) return "The payouts must add up to 100%.";
    if (t.payouts.some((p, i) => i > 0 && p > (t.payouts?.[i - 1] ?? 0)))
      return "A place can't pay more than the one above it.";
  }
  return null;
}

/**
 * The whole table's settings for a sit and go: one game, no side games, bomb pots, straddles or
 * running it twice, and everyone sits down with the starting stack.
 */
export function sitAndGoSettings(input: {
  tournament: TournamentSettings;
  gameType?: string;
  seats?: number;
  turnSeconds?: number;
}): TableSettings {
  const t = input.tournament;
  return {
    tournament: { ...t, payouts: t.payouts ? [...t.payouts] : null },
    stakes: levelBlinds(0),
    stakesByGame: {},
    seats: input.seats ?? DEFAULT_SETTINGS.seats,
    buyIn: { min: t.startingStack, max: t.startingStack },
    game: { mode: "fixed", gameType: input.gameType ?? "nlhe" },
    bombPot: { ...DEFAULT_SETTINGS.bombPot },
    repeatingBombPots: [],
    straddles: 0,
    sideGames: [],
    turnSeconds: input.turnSeconds ?? TURN_SECONDS,
    runItTwice: "off",
  };
}

/** Where a player finished. */
export interface Finish {
  player: string;
  /** 1 is the winner. Players out on the same hand with equal stacks share a place. */
  place: number;
  /** What they won, in cents. */
  prize: number;
}

/** A sit and go in play: the blind clock and who's out. Set when the host starts it. */
export interface TournamentState {
  /** The blind level being played, from 0. */
  level: number;
  /** When it ends (ms since epoch). The blinds go up at the first deal after that. */
  levelEndsAt: number;
  /** While the game is paused, what was left of the level (ms); null when the clock runs. */
  pausedLeft: number | null;
  /** How many started. */
  entrants: number;
  /** The prizes, fixed at the start: cents, first place first. */
  prizes: number[];
  /** Everyone who has finished, first out first. */
  finished: Finish[];
}

/** What everyone sees of a sit and go (TableView.tournament). */
export interface TournamentView extends TournamentSettings {
  /** The level, from 1, its blinds and the next one's. */
  level: number;
  blinds: { smallBlind: number; bigBlind: number };
  next: { smallBlind: number; bigBlind: number };
  /** When the blinds go up; null before the start and while paused. */
  levelEndsAt: number | null;
  /** While paused: what's left of the level (ms). */
  pausedLeft: number | null;
  /** How many entered (before the start: how many are sitting down). */
  entrants: number;
  /** How many still have chips. */
  left: number;
  /** The prizes in cents, first place first (before the start: for those sitting down). */
  prizes: number[];
  finished: Finish[];
}

/**
 * The places for players who went out on one hand, given what each started it with: more chips
 * finishes higher, and equal chips share a place and its prizes. `left` still have chips.
 */
export function placesFor(
  out: { player: string; started: number }[],
  left: number,
  prizes: number[],
): Finish[] {
  const sorted = [...out].sort((a, b) => b.started - a.started);
  const finishes: Finish[] = [];
  for (let i = 0; i < sorted.length; ) {
    const tied = sorted.filter((p) => p.started === sorted[i]?.started);
    const place = left + i + 1;
    const pool = tied.reduce((sum, _, k) => sum + (prizes[place - 1 + k] ?? 0), 0);
    const each = Math.floor(pool / tied.length);
    tied.forEach((p, k) => {
      const odd = k < pool - each * tied.length ? 1 : 0;
      finishes.push({ player: p.player, place, prize: each + odd });
    });
    i += tied.length;
  }
  // First out first: the lowest place leads.
  return finishes.reverse();
}

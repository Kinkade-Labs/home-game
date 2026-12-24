/**
 * A side game: money on top of the poker, triggered by what happens in hands (a bounty for three
 * in a row, a 7-2 win). Each is a plug-in. It says which game types it works with and whether
 * players opt in, and the table calls it before and after each hand. Its payouts move chips
 * between stacks the moment they happen, and the table logs them.
 *
 * A side game sees only what the table saw: `HandSummary` is built from public facts (who won,
 * cards that were shown). It never sees a hole card nobody showed. To claim a 7-2, a nit
 * button or a bounty chip after a hand nobody called, show: the table never asks.
 *
 * Adding one is a new plug-in that passes the side-game conformance suite (conformance.ts).
 */
import type { Card } from "../cards";
import type { GameType } from "../rules/types";

/** The public facts of a finished hand. */
export interface HandSummary {
  number: number;
  game: string;
  modifiers: string[];
  button: string;
  /** Who sat in the small blind's seat (the button, heads-up), posted or not. */
  smallBlindSeat: string;
  dealtIn: string[];
  /** Chips each player took from the pots; a player in this record won (part of) the hand. */
  won: Record<string, number>;
  /** Cards shown, by player. */
  shown: Record<string, Card[]>;
  boards: Card[][];
}

/**
 * Chips moving because of a side game. `null` is the side game's own kitty (the small-blind
 * bounty sitting on the button): chips go into it from a player, or out of it to one.
 */
export interface Transfer {
  from: string | null;
  to: string | null;
  amount: number;
}

/** One entry in the game log from a side game: its chips moving and what to say about it. */
export interface SideGamePayout {
  transfers: Transfer[];
  /** For the log and a bubble at the player: "Marcus hit three in a row: $5 from everyone". */
  notes: { player: string | null; text: string }[];
  /**
   * What kind of moment it is, for screens that show it their own way (the nit game's "button"
   * and "settle"). Logged on the `side-game` event; leave it out for a plain payout.
   */
  kind?: string;
  /** When someone takes the kitty: who had paid how much into it. */
  paidIn?: Record<string, number>;
}

export interface SideGameResult<State> extends SideGamePayout {
  state: State;
  /** Further log entries straight after this one, each its own (the nit game's settle-up). */
  more?: SideGamePayout[];
}

export interface SideGameContext<Config, State> {
  config: Config;
  state: State;
  /** Every seated player's stack right now. */
  stacks: Record<string, number>;
}

export interface SideGame<Config, State> {
  id: string;
  name: string;
  /** A short emoji for the strip under the table's title. */
  icon: string;
  optIn: boolean;
  worksWith(gameType: GameType): boolean;
  defaultConfig: Config;
  /** "$5 from everyone for three in a row". */
  describe(config: Config): string;
  initial(config: Config): State;
  /** Before a hand is dealt: the button feeding the small-blind bounty. */
  beforeHand?(
    ctx: SideGameContext<Config, State> & { button: string; dealtIn: string[] },
  ): SideGameResult<State>;
  /** After a hand, once anyone who wants to has shown. */
  afterHand(ctx: SideGameContext<Config, State> & { hand: HandSummary }): SideGameResult<State>;
  /** When the game ends: hands back anything still in the kitty. */
  onGameEnd?(ctx: SideGameContext<Config, State>): SideGameResult<State>;
  /** Chips the side game is holding (its kitty). */
  held(state: State): number;
  /** The live state for the strip, or null for nothing to say: "Marcus 2 in a row". */
  strip(config: Config, state: State, name: (player: string) => string): string | null;
  /** What's wrong with a config the host chose, or null. The table refuses settings with one. */
  checkConfig?(config: Config): string | null;
  /** A win nobody called counts here only if it's shown: the table leaves longer to show it. */
  countsShown?: true;
  /**
   * Passes over a hand that doesn't count (`HandState.uncounted`): one from the lineup, unless the
   * host said it counts. The bounty and the nit game run on the main game.
   */
  skipsUncounted?: true;
  /**
   * Only for a side game played by the round (the nit game): whether its round is over. The table
   * then switches it off until players vote for another; no setting switches one on.
   */
  roundOver?(state: State): boolean;
  /** A count per player to show at their seat (the nit game's buttons). */
  counts?(config: Config, state: State): Record<string, number>;
}

// biome-ignore lint/suspicious/noExplicitAny: a registry holds side games of every shape.
export type AnySideGame = SideGame<any, any>;

/** Pay `amount` from each of `payers` to `to`, never more than a payer has. */
export function everyonePays(
  payers: string[],
  to: string,
  amount: number,
  stacks: Record<string, number>,
): Transfer[] {
  return payers
    .filter((p) => p !== to)
    .map((from) => ({ from, to, amount: Math.min(amount, stacks[from] ?? 0) }))
    .filter((t) => t.amount > 0);
}

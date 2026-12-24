/**
 * A spot: one Hold'em hand, written the way you'd tell it to a friend, up to a decision. It holds
 * no pots, stacks-behind or legal moves: `spot/play.ts` deals it through the real dealer, which
 * works those out and refuses a line that couldn't happen. All money is in dollars here.
 */
import type { Card } from "@home-game/dealer";

/** The buckets we put people in. A bucket leans; it isn't a script (players.ts says how). */
export type PlayerType = "nit" | "reg" | "rec" | "station" | "whale" | "maniac" | "unknown";

/** Something we've noticed about one person, on top of their bucket. */
export type Tendency =
  | "underbluffs-rivers"
  | "overfolds-to-big-bets"
  | "calls-any-size"
  | "stabs-when-checked-to"
  | "slowplays"
  | "raises-only-the-nuts"
  | "barrels-too-much"
  | "gives-up-turns";

/** Seat names, by table size (spot/positions.ts): 9-handed is UTG UTG1 MP LJ HJ CO BTN SB BB. */
export type Position = "UTG" | "UTG1" | "UTG2" | "MP" | "LJ" | "HJ" | "CO" | "BTN" | "SB" | "BB";

export interface SpotPlayer {
  type: PlayerType;
  tendencies?: Tendency[];
  /** What they started the hand with, in dollars. Default: the spot's `stack`. */
  stack?: number;
  /** What we've seen them do, in our words: "Has shown down two rivers, both the nuts." */
  notes?: string;
}

/**
 * What happened on each street. Acts are comma-separated, in order: "HJ raise 10, BB call".
 * Verbs: fold, check, call, bet N, raise N (N = the total they've put in this street, in dollars),
 * allin, straddle (first act only). Preflop, anyone you skip folds (or checks the big blind).
 * After the flop every act must be written. Stop at the decision: the last act is the one before.
 */
export interface SpotLine {
  pre: string;
  flop?: { cards: string; acts: string };
  turn?: { card: string; acts: string };
  river?: { card: string; acts: string };
}

export interface Spot {
  /** Unique across all content: "sizing.jt-top-pair-river". */
  id: string;
  /** Players at the table, 2 to 9. Default 6. */
  players?: number;
  /** Default [1, 2]. */
  blinds?: [number, number];
  /**
   * A bomb pot: everyone at the table antes this many dollars and it starts on the flop, one board.
   * `line.pre` is empty. Without `players` that's all six, so write each of them after the flop.
   */
  bombPot?: number;
  /** Everyone's stack before the hand unless they say otherwise, in dollars. Default 200. */
  stack?: number;
  hero: Position;
  /** "Jd Td". */
  cards: string;
  /** The others worth knowing about. Anyone in the line and not here is "unknown". */
  villains: Partial<Record<Position, SpotPlayer>>;
  line: SpotLine;
}

/** What `vary` may change. Everything unsaid stays as it was; the dealer checks it again. */
export interface SpotChange {
  id: string;
  hero?: Position;
  cards?: string;
  stack?: number;
  players?: number;
  blinds?: [number, number];
  bombPot?: number;
  /** Merged by seat. */
  villains?: Partial<Record<Position, Partial<SpotPlayer>>>;
  /** Replaces whole streets; `null` removes one (and every street after it). */
  line?: {
    pre?: string;
    flop?: SpotLine["flop"] | null;
    turn?: SpotLine["turn"] | null;
    river?: SpotLine["river"] | null;
  };
}

/**
 * Where in the hand to stop: after this many acts of a street. Default: the end of the line. After
 * the act that ends a street, the next card isn't out and it's nobody's turn.
 */
export interface SpotPoint {
  street: "pre" | "flop" | "turn" | "river";
  acts: number;
}

export interface SpotAt {
  spot: Spot;
  at?: SpotPoint;
}

export type { Card };

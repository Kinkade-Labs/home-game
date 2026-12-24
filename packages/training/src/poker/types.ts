/** The shapes the poker math speaks in. Shares, odds and equities are always 0..1, never percents. */
import type { Card } from "@home-game/dealer";

export type { Card };

/** Two hole cards, the higher one first. */
export type Combo = readonly [Card, Card];

/** Cards as a list or as text: ["Ah", "Kd"], "Ah Kd" and "AhKd" are the same. */
export type CardsLike = string | readonly Card[];

export interface WeightedCombo {
  cards: Combo;
  /** 0..1: how often this combo is in the range. Never 0 (it would be left out). */
  weight: number;
}

/** A range: exact combos with how often each is played. Plain data; treat it as read-only. */
export interface WeightedRange {
  readonly combos: readonly WeightedCombo[];
}

/** Anywhere a range is asked for, notation works too: "TT+, AQs+, 76s:0.5". */
export type RangeLike = WeightedRange | string;

/* ---------- Equity ---------- */

export interface EquityInput {
  hand: CardsLike;
  /** One opponent. */
  range?: RangeLike;
  /** Several opponents, one range each. Give this or `range`. */
  ranges?: readonly RangeLike[];
  board?: CardsLike;
  /** Cards known to be gone (folded face up, say). */
  dead?: CardsLike;
  /** Deals when it has to sample. Default 50,000 (about half a point either way). */
  samples?: number;
  /** Same seed, same answer. Default 1. */
  seed?: number;
}

export interface Equity {
  /** How often you win outright. */
  win: number;
  /** How often you split. */
  tie: number;
  /** Your share of the pot: win plus your part of the ties. */
  equity: number;
  /** True when every deal was counted; false when it was sampled. */
  exact: boolean;
  /** Deals looked at. */
  trials: number;
}

export interface RangeOptions {
  dead?: CardsLike;
  /** Boards dealt when it has to sample. Default 1,500. */
  samples?: number;
  seed?: number;
}

export interface RangeEquity extends Equity {
  /** Each combo of the first range that can be held, best first. */
  combos: ComboEquity[];
}

export interface ComboEquity {
  cards: Combo;
  /** "AKs". */
  name: string;
  weight: number;
  equity: number;
}

export interface EquityBuckets {
  /** Best first. */
  combos: ComboEquity[];
  /** The whole range's equity. */
  average: number;
  /** Bands of equity, highest first. `share` is of the range's weight; shares add to 1. */
  buckets: { from: number; to: number; combos: number; share: number }[];
  exact: boolean;
}

/* ---------- Reading a hand ---------- */

/**
 * What YOUR cards make, which isn't always the five-card name: A-Q on Q-7-7 is top pair, not "two
 * pair", and A-K on 7-7-2 is only the board's pair.
 */
export type MadeKind =
  | "straight-flush"
  | "quads"
  | "full-house"
  /** The best flush card not on the board is yours. (`isNuts` is false if the board pairs.) */
  | "nut-flush"
  | "flush"
  | "straight"
  /** A pocket pair that hit. */
  | "top-set"
  | "middle-set"
  | "bottom-set"
  /** One of your cards matching a pair on the board. */
  | "trips"
  /** Both your cards paired, on different ranks. */
  | "two-pair"
  /** A pocket pair above every board card. */
  | "overpair"
  | "top-pair"
  /** A pocket pair under the top card and over the lowest. */
  | "middle-pocket-pair"
  | "second-pair"
  | "third-pair"
  /** One of your cards paired with something lower still. */
  | "low-pair"
  /** A pocket pair under every board card. */
  | "under-pair"
  /** The board's trips, two pair, pair or quads, and you only have a kicker with it. */
  | "board-quads-only"
  | "board-trips-only"
  | "board-two-pair-only"
  | "board-pair-only"
  /** All five on the board and you can't beat them. */
  | "plays-board"
  | "ace-high"
  | "high-card"
  /** No board yet. */
  | "pocket-pair"
  | "unpaired";

/** The five-card category, as a showdown would call it. */
export type Category =
  | "high-card"
  | "pair"
  | "two-pair"
  | "trips"
  | "straight"
  | "flush"
  | "full-house"
  | "quads"
  | "straight-flush";

export interface Made {
  kind: MadeKind;
  category: Category;
  /** Table words: "top pair, ten kicker". */
  label: string;
  /** The rank that matters most, 2..14 (your pair, your set, the top of the straight). */
  rank: number;
  /** Your kicker, when you have one that can matter (one-pair hands, trips, board pairs). */
  kicker?: number;
  /** False once the board's own cards push your kicker out. */
  kickerPlays?: boolean;
  /** Two pair or trips that got worse: a pair of yours no longer counts. */
  counterfeited: boolean;
  /** How many of your two cards are in the best five (0, 1 or 2). */
  holeCardsUsed: 0 | 1 | 2;
}

export type DrawKind =
  | "nut-flush-draw"
  | "flush-draw"
  | "open-ender"
  | "double-gutshot"
  | "gutshot"
  | "backdoor-flush-draw"
  | "backdoor-straight-draw"
  /** Two cards over the board, no pair. */
  | "overcards"
  /** One card over the board, no pair. */
  | "overcard";

export interface Draw {
  kind: DrawKind;
  /** "nut flush draw". */
  label: string;
  /** The next cards that get there. Empty for backdoors, which need two. */
  outs: Card[];
  /** A flush or straight draw using one of your cards or both. */
  holeCardsUsed: 1 | 2;
}

/** Next cards that make your hand better, by what they make. Each card is in one group only. */
export interface OutGroup {
  makes:
    | "straight-flush"
    | "quads"
    | "full-house"
    | "flush"
    | "straight"
    | "set"
    | "trips"
    | "two-pair"
    | "pair";
  cards: Card[];
}

export interface HandReading {
  hole: Combo;
  board: Card[];
  made: Made;
  /** Strongest first. Empty on the river. */
  draws: Draw[];
  /** Next cards that make you a straight, a flush or better, if you don't have one that good yet. */
  outs: Card[];
  /** Everything that improves you, pairs and trips included. */
  outGroups: OutGroup[];
  /** Nothing you can't see beats you right now. */
  isNuts: boolean;
  /** 1 = the nuts, 2 = one stronger hand is possible, and so on. 0 before the flop. */
  nutRank: number;
  /** Holdings (of the 1,081 on the flop) that beat you right now, and that tie you. */
  beatenBy: number;
  tiedWith: number;
  /** The made hand and the real draws in one line: "top pair, ten kicker, with a flush draw". */
  summary: string;
}

/* ---------- Boards ---------- */

export interface BoardTexture {
  board: Card[];
  /** Flops are rainbow, two-tone or monotone. Later boards can be three-, four- or five-flush. */
  suits: "rainbow" | "two-tone" | "monotone" | "three-flush" | "four-flush" | "five-flush";
  paired: "unpaired" | "paired" | "two-pair" | "trips" | "full-house" | "quads";
  /** connected: a straight is already possible. semi: open-enders are. */
  connected: "connected" | "semi-connected" | "disconnected";
  /** 2..14. */
  highCard: number;
  /** How many straights, flushes and draws to them are out there. */
  wetness: number;
  wetnessLabel: "dry" | "medium" | "wet";
  /** How much the next card reshuffles who's ahead. 0 on the river. */
  dynamic: number;
  dynamicLabel: "static" | "in between" | "dynamic";
  /** The two ranks that make a straight now, best first: ["JT", "T6", "65"]. */
  straightsPossible: string[];
  flushPossible: boolean;
  nuts: { label: string; hands: Combo[] };
  /** "wet, dynamic, two-tone and connected". */
  summary: string;
}

export interface CardChange {
  card: Card;
  /** 0..1: how far this card moves the best hands in a normal range. */
  change: number;
  /** "the flush gets there", "pairs the ten", "a king over the board" */
  why: string[];
  /** Only with a hand: where it sits against a normal range before and after, 0..1. */
  hand?: { before: number; after: number; effect: "helps" | "hurts" | "neutral"; label: string };
}

/* ---------- How strong is it? ---------- */

export type StrengthBucket = "stacks" | "thick" | "thin" | "showdown" | "draw" | "air";

export interface Strength {
  bucket: StrengthBucket;
  /** One sentence: what decided it. */
  why: string;
  inputs: {
    /** Against their whole range. */
    equity: number;
    /** Against the best half, 30% and 15% of it: who's left after one, two and three real bets. */
    equityVsTop50: number;
    equityVsTop30: number;
    equityVsTop15: number;
    /** Outs to a straight, a flush or better. */
    outs: number;
    made: MadeKind;
    draws: DrawKind[];
    /** The range it was measured against. */
    vs: "default" | "given";
  };
}

/**
 * The fast hand evaluator: five to seven cards in, one integer out. Higher wins, equal ties.
 *
 * A hand is held as four 13-bit masks, one per suit (bit 0 a deuce, bit 12 an ace), so pairs,
 * trips and quads fall out of a few bit operations and flushes and straights out of small tables.
 * A score is `category << 26 | what counts first << 13 | kickers`, each as a rank mask, so plain
 * number order is poker order. `test/poker/evaluator.test.ts` holds it to the dealer's `bestHigh`.
 */
import { toIds } from "./cards";
import type { CardsLike, Category } from "./types";

const SIZE = 1 << 13;
const COUNT = new Uint8Array(SIZE);
/** The highest card of the best straight in a set of ranks, 5..14, or 0. */
const STRAIGHT = new Uint8Array(SIZE);
const TOP_5 = new Uint16Array(SIZE);
const TOP_3 = new Uint16Array(SIZE);
const TOP_2 = new Uint16Array(SIZE);

function topBits(mask: number, n: number): number {
  let left = mask;
  let out = 0;
  for (let i = 0; i < n && left !== 0; i++) {
    const bit = 1 << (31 - Math.clz32(left));
    out |= bit;
    left ^= bit;
  }
  return out;
}

for (let mask = 0; mask < SIZE; mask++) {
  COUNT[mask] = (COUNT[mask >> 1] as number) + (mask & 1);
  TOP_5[mask] = topBits(mask, 5);
  TOP_3[mask] = topBits(mask, 3);
  TOP_2[mask] = topBits(mask, 2);
  // Shift up one so the ace can also sit under the deuce.
  const line = (mask << 1) | (mask >> 12);
  for (let low = 9; low >= 0; low--) {
    if (((line >> low) & 31) === 31) {
      STRAIGHT[mask] = low + 5;
      break;
    }
  }
}

const HIGH_BITS = 13;
const CATEGORY_BITS = 26;

export const CATEGORIES: readonly Category[] = [
  "high-card",
  "pair",
  "two-pair",
  "trips",
  "straight",
  "flush",
  "full-house",
  "quads",
  "straight-flush",
];

/** The score of the best five in a hand held as four suit masks. */
export function scoreMasks(a: number, b: number, c: number, d: number): number {
  const all = a | b | c | d;
  let flush = 0;
  if ((COUNT[a] as number) >= 5) flush = a;
  else if ((COUNT[b] as number) >= 5) flush = b;
  else if ((COUNT[c] as number) >= 5) flush = c;
  else if ((COUNT[d] as number) >= 5) flush = d;
  if (flush !== 0) {
    const top = STRAIGHT[flush] as number;
    if (top !== 0) return (8 << CATEGORY_BITS) | top;
  }
  const odd = a ^ b ^ c ^ d;
  const quads = a & b & c & d;
  if (quads !== 0) {
    return (7 << CATEGORY_BITS) | (quads << HIGH_BITS) | (1 << (31 - Math.clz32(all & ~quads)));
  }
  const trips = ((a & b) | (c & d)) & odd;
  const pairs = all & ~odd;
  if (trips !== 0) {
    const top = 1 << (31 - Math.clz32(trips));
    const under = pairs | (trips ^ top);
    if (under !== 0) {
      return (6 << CATEGORY_BITS) | (top << HIGH_BITS) | (1 << (31 - Math.clz32(under)));
    }
  }
  if (flush !== 0) return (5 << CATEGORY_BITS) | (TOP_5[flush] as number);
  const straight = STRAIGHT[all] as number;
  if (straight !== 0) return (4 << CATEGORY_BITS) | straight;
  if (trips !== 0) {
    return (3 << CATEGORY_BITS) | (trips << HIGH_BITS) | (TOP_2[all & ~trips] as number);
  }
  if (pairs !== 0) {
    const two = TOP_2[pairs] as number;
    if ((two & (two - 1)) !== 0) {
      return (2 << CATEGORY_BITS) | (two << HIGH_BITS) | (1 << (31 - Math.clz32(all & ~two)));
    }
    return (1 << CATEGORY_BITS) | (two << HIGH_BITS) | (TOP_3[all & ~two] as number);
  }
  return TOP_5[all] as number;
}

/** Suit masks for a list of card ids (cards.ts), written into `out`. */
export function masksOf(ids: readonly number[], out: Int32Array = new Int32Array(4)): Int32Array {
  out.fill(0);
  for (const id of ids) out[id & 3] = (out[id & 3] as number) | (1 << (id >> 2));
  return out;
}

export function scoreIds(ids: readonly number[]): number {
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  for (const id of ids) {
    const bit = 1 << (id >> 2);
    const suit = id & 3;
    if (suit === 0) a |= bit;
    else if (suit === 1) b |= bit;
    else if (suit === 2) c |= bit;
    else d |= bit;
  }
  return scoreMasks(a, b, c, d);
}

/** The score of the best five of five, six or seven cards. Higher wins; equal is a split. */
export function handScore(cards: CardsLike): number {
  const ids = toIds(cards);
  if (ids.length < 5 || ids.length > 7) {
    throw new RangeError(`A score needs 5 to 7 cards, not ${ids.length}`);
  }
  return scoreIds(ids);
}

export function scoreCategory(score: number): Category {
  return CATEGORIES[score >> CATEGORY_BITS] as Category;
}

/** The ranks (2..14, high first) in a score's two parts: what counts first, then the kickers. */
export function scoreRanks(score: number): { first: number[]; kickers: number[] } {
  return {
    first: ranksIn((score >> HIGH_BITS) & (SIZE - 1)),
    kickers: ranksIn(score & (SIZE - 1)),
  };
}

export function ranksIn(mask: number): number[] {
  const out: number[] = [];
  for (let bit = 12; bit >= 0; bit--) if (mask & (1 << bit)) out.push(bit + 2);
  return out;
}

/** The top of the best straight in a set of ranks (bit 0 a deuce), 5..14, or 0 for none. */
export function straightTop(rankMask: number): number {
  return STRAIGHT[rankMask] as number;
}

export function countBits(mask: number): number {
  return COUNT[mask] as number;
}

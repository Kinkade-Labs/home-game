/**
 * Ace-to-five lows, eight or better. Five different ranks, all eight or lower, the ace counting as
 * one; straights and flushes don't count against. Compare the highest card first, then the next.
 *
 * Score: a bit per rank held (bit 1 for the ace up to bit 8 for the eight). For five ranks, a
 * smaller mask is exactly a better low, so the score is `512 - mask`: 16 for 8-7-6-5-4, the worst
 * low, up to 450 for 5-4-3-2-A, the best. 56 lows in all. No low scores 0 and is null to callers.
 */

import type { Card } from "../cards";
import { bestFiveOf, bestOmahaFive, rankCode } from "./high";
import type { HandValue } from "./types";

function lowRank(card: Card): number {
  const rank = rankCode(card);
  return rank === 14 ? 1 : rank;
}

function lowBit(card: Card): number {
  const rank = lowRank(card);
  return rank <= 8 ? 1 << rank : 0;
}

/** The low score of five cards, or 0 when they don't make an eight-or-better low. */
export function scoreLow8(c0: Card, c1: Card, c2: Card, c3: Card, c4: Card): number {
  let mask = 0;
  for (const card of [c0, c1, c2, c3, c4]) {
    const bit = lowBit(card);
    if (bit === 0 || mask & bit) return 0;
    mask |= bit;
  }
  return 512 - mask;
}

function lowLabel(rank: number): string {
  return rank === 1 ? "A" : String(rank);
}

/** The eight-or-better low made by exactly five cards, or null when they make none. */
export function evaluateLow8(cards: readonly Card[]): HandValue | null {
  if (cards.length !== 5) throw new Error(`Need exactly 5 cards, got ${cards.length}`);
  const [c0, c1, c2, c3, c4] = cards as [Card, Card, Card, Card, Card];
  const score = scoreLow8(c0, c1, c2, c3, c4);
  if (score === 0) return null;
  const best = [...cards].sort((a, b) => lowRank(b) - lowRank(a));
  const name = `${lowLabel(lowRank(best[0] as Card))}-${lowLabel(lowRank(best[1] as Card))} low`;
  return { score, name, cards: best };
}

/** The best eight-or-better low from any five of `cards` (n ≥ 5), or null when there is none. */
export function bestLow8(cards: readonly Card[]): HandValue | null {
  const pick = bestFiveOf(cards, scoreLow8);
  return pick ? evaluateLow8(pick) : null;
}

/** Omaha eight-or-better low: exactly two from the hole and three from the board, or null. */
export function omahaLow8(hole: readonly Card[], board: readonly Card[]): HandValue | null {
  const pick = bestOmahaFive(hole, board, scoreLow8);
  return pick ? evaluateLow8(pick) : null;
}

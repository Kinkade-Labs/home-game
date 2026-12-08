/**
 * Deuce-to-seven lowball (Kansas City): the worst high hand wins. Aces are always high, so
 * A-2-3-4-5 is ace-high and not a straight; straights, flushes and pairs all count against you.
 * The best hand is 7-5-4-3-2 offsuit.
 *
 * Score: `9 * 16^5 - high`, where `high` is the high score with the wheel turned off (high.ts), so
 * the score is positive and higher wins. 7,462 scores over all five-card hands.
 */

import type { Card } from "../cards";
import {
  bestFiveOf,
  CATEGORY_STEP,
  digit,
  HIGH_CARD,
  highName,
  ordered,
  rankWord,
  scoreFive,
} from "./high";
import type { HandValue } from "./types";

const CEILING = 9 * CATEGORY_STEP;

/** The 2-7 score of five cards: higher wins. */
export function scoreDeuceSeven(c0: Card, c1: Card, c2: Card, c3: Card, c4: Card): number {
  return CEILING - scoreFive(c0, c1, c2, c3, c4, false);
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** The 2-7 low made by exactly five cards. */
export function evaluateDeuceSeven5(cards: readonly Card[]): HandValue {
  if (cards.length !== 5) throw new Error(`Need exactly 5 cards, got ${cards.length}`);
  const [c0, c1, c2, c3, c4] = cards as [Card, Card, Card, Card, Card];
  const high = scoreFive(c0, c1, c2, c3, c4, false);
  const name =
    Math.floor(high / CATEGORY_STEP) === HIGH_CARD
      ? `${capitalize(rankWord(digit(high, 0)))}-${rankWord(digit(high, 1))} low`
      : highName(high);
  return { score: CEILING - high, name, cards: ordered(c0, c1, c2, c3, c4) };
}

/** The best 2-7 low from any five of `cards` (n ≥ 5); 2-7 draw players hold exactly five. */
export function bestDeuceSeven(cards: readonly Card[]): HandValue {
  return evaluateDeuceSeven5(bestFiveOf(cards, scoreDeuceSeven) as Card[]);
}

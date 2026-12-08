/**
 * High hands. A five-card hand scores `category * 16^5 + tiebreak`, where the tiebreak is the five
 * ranks (2..14, or 1 for the ace in a wheel) as base-16 digits in the order they count: the biggest
 * group first, then by rank. So every distinct strength has its own score and equal strengths tie:
 * 7,462 scores over all 2,598,960 hands.
 */

import { type Card, RANKS, SUITS } from "../cards";
import type { HandValue } from "./types";

export const HIGH_CARD = 0;
export const PAIR = 1;
export const TWO_PAIR = 2;
export const THREE_OF_A_KIND = 3;
export const STRAIGHT = 4;
export const FLUSH = 5;
export const FULL_HOUSE = 6;
export const FOUR_OF_A_KIND = 7;
export const STRAIGHT_FLUSH = 8;

/** 16^5: one category step. A high score's category is `Math.floor(score / CATEGORY_STEP)`. */
export const CATEGORY_STEP = 0x100000;

// Card parsing by character code, so the hot path neither searches strings nor allocates.
const RANK_BY_CODE = new Int8Array(128);
const SUIT_BY_CODE = new Int8Array(128);
for (let i = 0; i < RANKS.length; i++) RANK_BY_CODE[RANKS.charCodeAt(i)] = i + 2;
for (let i = 0; i < SUITS.length; i++) SUIT_BY_CODE[SUITS.charCodeAt(i)] = i + 1;

/** 2..14 for a card, or throws. Fast; for the evaluators. */
export function rankCode(card: Card): number {
  const rank = card.length === 2 ? (RANK_BY_CODE[card.charCodeAt(0)] ?? 0) : 0;
  if (rank === 0 || !SUIT_BY_CODE[card.charCodeAt(1)]) {
    throw new Error(`Not a card: ${card}`);
  }
  return rank;
}

function suitCode(card: Card): number {
  return SUIT_BY_CODE[card.charCodeAt(1)] as number;
}

// Scratch space for `scoreFive`: the ranks of the five cards and their order, best first.
const ranks = new Int32Array(5);
const counts = new Int32Array(5);
/** After `scoreFive`, the indexes (0..4) of its cards, best first. */
export const order = new Int32Array(5);

/**
 * The high score of five cards. When `wheel` is false, A-2-3-4-5 is not a straight (ace-high), as
 * in 2-7 lowball. Leaves the cards' best-first order in `order`.
 */
export function scoreFive(c0: Card, c1: Card, c2: Card, c3: Card, c4: Card, wheel = true): number {
  ranks[0] = rankCode(c0);
  ranks[1] = rankCode(c1);
  ranks[2] = rankCode(c2);
  ranks[3] = rankCode(c3);
  ranks[4] = rankCode(c4);
  const s = suitCode(c0);
  const flush =
    suitCode(c1) === s && suitCode(c2) === s && suitCode(c3) === s && suitCode(c4) === s;

  // How many of each card's rank are in the hand, and a sort key: bigger groups, then higher ranks.
  for (let i = 0; i < 5; i++) {
    const r = ranks[i] as number;
    let n = 0;
    for (let j = 0; j < 5; j++) if (ranks[j] === r) n++;
    counts[i] = n;
  }
  for (let i = 0; i < 5; i++) {
    const key = (counts[i] as number) * 16 + (ranks[i] as number);
    let j = i;
    while (j > 0) {
      const prev = order[j - 1] as number;
      if ((counts[prev] as number) * 16 + (ranks[prev] as number) >= key) break;
      order[j] = prev;
      j--;
    }
    order[j] = i;
  }

  const i0 = order[0] as number;
  const top = counts[i0] as number;
  let r0 = ranks[i0] as number;
  let r1 = ranks[order[1] as number] as number;
  let r2 = ranks[order[2] as number] as number;
  let r3 = ranks[order[3] as number] as number;
  let r4 = ranks[order[4] as number] as number;

  let category: number;
  if (top === 4) category = FOUR_OF_A_KIND;
  else if (top === 3) category = counts[order[3] as number] === 2 ? FULL_HOUSE : THREE_OF_A_KIND;
  else if (top === 2) category = counts[order[2] as number] === 2 ? TWO_PAIR : PAIR;
  else {
    let straight = r0 - r4 === 4;
    if (!straight && wheel && r0 === 14 && r1 === 5) {
      // A-5-4-3-2: the ace plays low and goes last.
      straight = true;
      order[0] = order[1] as number;
      order[1] = order[2] as number;
      order[2] = order[3] as number;
      order[3] = order[4] as number;
      order[4] = i0;
      r0 = 5;
      r1 = 4;
      r2 = 3;
      r3 = 2;
      r4 = 1;
    }
    if (straight) category = flush ? STRAIGHT_FLUSH : STRAIGHT;
    else category = flush ? FLUSH : HIGH_CARD;
  }

  return category * CATEGORY_STEP + ((((r0 * 16 + r1) * 16 + r2) * 16 + r3) * 16 + r4);
}

const SINGULAR = [
  "",
  "ace",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "jack",
  "queen",
  "king",
  "ace",
];
const PLURAL = [
  "",
  "aces",
  "deuces",
  "threes",
  "fours",
  "fives",
  "sixes",
  "sevens",
  "eights",
  "nines",
  "tens",
  "jacks",
  "queens",
  "kings",
  "aces",
];

/** "two".."ace" for 2..14 (and 1). */
export function rankWord(rank: number): string {
  return SINGULAR[rank] as string;
}

function plural(rank: number): string {
  return PLURAL[rank] as string;
}

/** The tiebreak digit at `position` (0 = most significant) of a high score. */
export function digit(score: number, position: number): number {
  return Math.floor(score / 16 ** (4 - position)) % 16;
}

/** Plain-English name of a high score: "Full house, kings full of nines". */
export function highName(score: number): string {
  const category = Math.floor(score / CATEGORY_STEP);
  const first = digit(score, 0);
  switch (category) {
    case HIGH_CARD:
      return `High card, ${rankWord(first)}`;
    case PAIR:
      return `Pair of ${plural(first)}`;
    case TWO_PAIR:
      return `Two pair, ${plural(first)} and ${plural(digit(score, 2))}`;
    case THREE_OF_A_KIND:
      return `Three of a kind, ${plural(first)}`;
    case STRAIGHT:
      return `Straight, ${rankWord(first)} high`;
    case FLUSH:
      return `Flush, ${rankWord(first)} high`;
    case FULL_HOUSE:
      return `Full house, ${plural(first)} full of ${plural(digit(score, 3))}`;
    case FOUR_OF_A_KIND:
      return `Four of a kind, ${plural(first)}`;
    default:
      return first === 14 ? "Royal flush" : `Straight flush, ${rankWord(first)} high`;
  }
}

/** The five cards in `order`, as `scoreFive` left it. */
export function ordered(c0: Card, c1: Card, c2: Card, c3: Card, c4: Card): Card[] {
  const five = [c0, c1, c2, c3, c4];
  return [
    five[order[0] as number] as Card,
    five[order[1] as number] as Card,
    five[order[2] as number] as Card,
    five[order[3] as number] as Card,
    five[order[4] as number] as Card,
  ];
}

function five(cards: readonly Card[]): [Card, Card, Card, Card, Card] {
  if (cards.length !== 5) throw new Error(`Need exactly 5 cards, got ${cards.length}`);
  return cards as unknown as [Card, Card, Card, Card, Card];
}

/** The high hand made by exactly five cards. */
export function evaluateHigh5(cards: readonly Card[]): HandValue {
  const [c0, c1, c2, c3, c4] = five(cards);
  const score = scoreFive(c0, c1, c2, c3, c4);
  return { score, name: highName(score), cards: ordered(c0, c1, c2, c3, c4) };
}

/**
 * Scores every five of `cards` (any n ≥ 5) and returns the five that score highest, or null when
 * no five scores above zero. The first of equal fives wins.
 */
export function bestFiveOf(
  cards: readonly Card[],
  score: (c0: Card, c1: Card, c2: Card, c3: Card, c4: Card) => number,
): Card[] | null {
  const n = cards.length;
  if (n < 5) throw new Error(`Need at least 5 cards, got ${n}`);
  let best = 0;
  let pick: Card[] | null = null;
  for (let a = 0; a < n - 4; a++) {
    for (let b = a + 1; b < n - 3; b++) {
      for (let c = b + 1; c < n - 2; c++) {
        for (let d = c + 1; d < n - 1; d++) {
          for (let e = d + 1; e < n; e++) {
            const c0 = cards[a] as Card;
            const c1 = cards[b] as Card;
            const c2 = cards[c] as Card;
            const c3 = cards[d] as Card;
            const c4 = cards[e] as Card;
            const s = score(c0, c1, c2, c3, c4);
            if (s > best) {
              best = s;
              pick = [c0, c1, c2, c3, c4];
            }
          }
        }
      }
    }
  }
  return pick;
}

/**
 * The five that score highest using exactly two of `hole` and exactly three of `board`, or null
 * when there aren't enough cards or no five scores above zero.
 */
export function bestOmahaFive(
  hole: readonly Card[],
  board: readonly Card[],
  score: (c0: Card, c1: Card, c2: Card, c3: Card, c4: Card) => number,
): Card[] | null {
  if (hole.length < 2 || board.length < 3) return null;
  let best = 0;
  let pick: Card[] | null = null;
  for (let a = 0; a < hole.length - 1; a++) {
    for (let b = a + 1; b < hole.length; b++) {
      for (let c = 0; c < board.length - 2; c++) {
        for (let d = c + 1; d < board.length - 1; d++) {
          for (let e = d + 1; e < board.length; e++) {
            const c0 = hole[a] as Card;
            const c1 = hole[b] as Card;
            const c2 = board[c] as Card;
            const c3 = board[d] as Card;
            const c4 = board[e] as Card;
            const s = score(c0, c1, c2, c3, c4);
            if (s > best) {
              best = s;
              pick = [c0, c1, c2, c3, c4];
            }
          }
        }
      }
    }
  }
  return pick;
}

/** The best high hand from any five of `cards` (n ≥ 5). */
export function bestHigh(cards: readonly Card[]): HandValue {
  return evaluateHigh5(bestFiveOf(cards, scoreFive) as Card[]);
}

/** Omaha high: exactly two from the hole and exactly three from the board. */
export function omahaHigh(hole: readonly Card[], board: readonly Card[]): HandValue | null {
  const pick = bestOmahaFive(hole, board, scoreFive);
  return pick ? evaluateHigh5(pick) : null;
}

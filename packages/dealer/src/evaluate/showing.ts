/**
 * Stud's up cards: who brings it in and who acts first.
 *
 * - The **bring-in** is the lowest up card on 3rd street: deuce lowest, ace highest, and between
 *   equal ranks by suit, clubs lowest, then diamonds, hearts, spades (`bringInOrder`).
 * - From 4th street the **best hand showing** acts first. Up to four up cards make only pairs,
 *   two pair, three or four of a kind, or a high card; straights and flushes don't count until
 *   there are five cards (`showingScore`, higher is better). Equal hands showing tie; the table
 *   breaks the tie by seat (the first from the button's left).
 */
import { type Card, rankOf } from "../cards";
import { CATEGORY_STEP, FOUR_OF_A_KIND, PAIR, rankWord, THREE_OF_A_KIND, TWO_PAIR } from "./high";

/** Suits from lowest to highest, for the bring-in: clubs, diamonds, hearts, spades. */
const SUIT_ORDER = "cdhs";

/** A number for the bring-in, lower brings in: rank first, then suit (clubs lowest). */
export function bringInOrder(card: Card): number {
  return rankOf(card) * 4 + SUIT_ORDER.indexOf(card[1] as string);
}

/** Groups of equal rank, biggest group first, then by rank. */
function groups(cards: readonly Card[]): { rank: number; count: number }[] {
  const counts = new Map<number, number>();
  for (const c of cards) counts.set(rankOf(c), (counts.get(rankOf(c)) ?? 0) + 1);
  return [...counts]
    .map(([rank, count]) => ({ rank, count }))
    .sort((a, b) => b.count - a.count || b.rank - a.rank);
}

/**
 * The score of a hand showing (one to four up cards; any more and only the first four count):
 * a category (high card, pair, two pair, three of a kind, four of a kind, as high.ts numbers
 * them) then the ranks in the order they count. Higher is better; equal hands score the same.
 */
export function showingScore(up: readonly Card[]): number {
  const g = groups(up.slice(0, 4));
  const top = g[0]?.count ?? 0;
  const category =
    top === 4
      ? FOUR_OF_A_KIND
      : top === 3
        ? THREE_OF_A_KIND
        : top === 2
          ? g[1]?.count === 2
            ? TWO_PAIR
            : PAIR
          : 0;
  const ranks = g.flatMap((x) => Array.from({ length: x.count }, () => x.rank));
  let tiebreak = 0;
  for (let i = 0; i < 5; i++) tiebreak = tiebreak * 16 + (ranks[i] ?? 0);
  return category * CATEGORY_STEP + tiebreak;
}

const PLURALS: Record<number, string> = {
  2: "deuces",
  6: "sixes",
};

function plural(rank: number): string {
  return PLURALS[rank] ?? `${rankWord(rank)}s`;
}

/** What a hand showing is, in words: "Pair of queens", "King high". */
export function showingName(up: readonly Card[]): string {
  const g = groups(up.slice(0, 4));
  const [a, b] = g;
  if (!a) return "";
  if (a.count === 4) return `Four ${plural(a.rank)}`;
  if (a.count === 3) return `Three ${plural(a.rank)}`;
  if (a.count === 2 && b?.count === 2) return `Two pair, ${plural(a.rank)} and ${plural(b.rank)}`;
  if (a.count === 2) return `Pair of ${plural(a.rank)}`;
  const word = rankWord(a.rank);
  return `${word.charAt(0).toUpperCase()}${word.slice(1)} high`;
}

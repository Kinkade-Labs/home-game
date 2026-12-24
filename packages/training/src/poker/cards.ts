/**
 * Cards as numbers, for the parts that have to be fast. A card's id is `rank * 4 + suit`, with rank
 * 0 for a deuce to 12 for an ace, and the spade highest of its rank: so sorting ids downward gives
 * the order we write combos in ("AsKh", "8s8c"). Everything public takes and gives "Ah" strings.
 */
import { type Card, cards, RANKS, SUITS } from "@home-game/dealer";
import type { CardsLike, Combo } from "./types";

const CARD_OF_ID: Card[] = [];
const ID_OF_CARD = new Map<Card, number>();
for (const rank of RANKS) {
  for (const suit of [...SUITS].reverse()) {
    ID_OF_CARD.set(rank + suit, CARD_OF_ID.length);
    CARD_OF_ID.push(rank + suit);
  }
}

export function cardId(card: Card): number {
  const id = ID_OF_CARD.get(card);
  if (id === undefined) throw new RangeError(`Not a card: "${card}"`);
  return id;
}

export function cardOf(id: number): Card {
  const card = CARD_OF_ID[id];
  if (card === undefined) throw new RangeError(`Not a card id: ${id}`);
  return card;
}

/** "Ah Kd" or ["Ah", "Kd"] as a list. Throws on anything that isn't a card, and on repeats. */
export function toCards(input: CardsLike): Card[] {
  const list = typeof input === "string" ? cards(input) : [...input];
  const seen = new Set<Card>();
  for (const card of list) {
    cardId(card);
    if (seen.has(card)) throw new RangeError(`${card} is there twice`);
    seen.add(card);
  }
  return list;
}

export function toIds(input: CardsLike): number[] {
  return toCards(input).map(cardId);
}

/** Exactly two cards, higher one first. */
export function toCombo(input: CardsLike): Combo {
  const list = toCards(input);
  if (list.length !== 2) throw new RangeError(`A hand is two cards, not ${list.length}`);
  const [a, b] = list as [Card, Card];
  return cardId(a) > cardId(b) ? [a, b] : [b, a];
}

/** A board: none, or three to five cards. */
export function toBoard(input: CardsLike): Card[] {
  const list = toCards(input);
  if (list.length !== 0 && (list.length < 3 || list.length > 5)) {
    throw new RangeError(`A board is 3, 4 or 5 cards, not ${list.length}`);
  }
  return list;
}

/** Throws if any card appears in more than one of the lists. */
export function noOverlap(...lists: readonly (readonly Card[])[]): void {
  toCards(lists.flat());
}

/** "AhKh": a combo's name, higher card first. */
export function comboKey(input: CardsLike): string {
  return toCombo(input).join("");
}

/** Where a combo sits among the 1,326. */
export function comboIndex(hi: number, lo: number): number {
  return hi > lo ? (hi * (hi - 1)) / 2 + lo : (lo * (lo - 1)) / 2 + hi;
}

/** The ids not in `gone`, low to high. */
export function unseen(gone: Iterable<number>): number[] {
  const out = new Set(gone);
  const left: number[] = [];
  for (let id = 0; id < 52; id++) if (!out.has(id)) left.push(id);
  return left;
}

const SINGULAR = [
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

/** "ten" for 10, "ace" for 14. */
export function rankName(rank: number): string {
  return SINGULAR[rank - 2] as string;
}

/** "tens", "sixes", "deuces". */
export function ranksName(rank: number): string {
  if (rank === 2) return "deuces";
  return rank === 6 ? "sixes" : `${rankName(rank)}s`;
}

/** "T" for 10. */
export function rankChar(rank: number): string {
  return RANKS[rank - 2] as string;
}

/** "a, b and c". */
export function list(items: readonly string[], word = "and"): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}`;
}

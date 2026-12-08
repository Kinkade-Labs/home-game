/**
 * Cards. A card is two characters, rank then suit: "Ah" is the ace of hearts, "Td" the ten of
 * diamonds. Plain strings, so a card serializes as itself in the log, over the wire and in storage.
 */

export const RANKS = "23456789TJQKA";
export const SUITS = "shdc";

export type Card = string;

/** The 52 cards in a fixed order: 2s 2h 2d 2c 3s … Ac. Shuffle it with `shuffle` (shuffle.ts). */
export function freshDeck(): Card[] {
  const deck: Card[] = [];
  for (const rank of RANKS) for (const suit of SUITS) deck.push(rank + suit);
  return deck;
}

/** 2 for a deuce up to 14 for an ace. */
export function rankOf(card: Card): number {
  const index = RANKS.indexOf(card[0] as string);
  if (index < 0) throw new Error(`Not a card: ${card}`);
  return index + 2;
}

export function suitOf(card: Card): string {
  const suit = card[1] as string;
  if (!SUITS.includes(suit)) throw new Error(`Not a card: ${card}`);
  return suit;
}

export function isCard(value: unknown): value is Card {
  return (
    typeof value === "string" &&
    value.length === 2 &&
    RANKS.includes(value[0] as string) &&
    SUITS.includes(value[1] as string)
  );
}

/** Parses "Ah Kd 9c" (or "AhKd9c") into cards, for tests and fixtures. */
export function cards(text: string): Card[] {
  const compact = text.replace(/\s+/g, "");
  const out: Card[] = [];
  for (let i = 0; i < compact.length; i += 2) {
    const card = compact.slice(i, i + 2);
    if (!isCard(card)) throw new Error(`Not a card: ${card}`);
    out.push(card);
  }
  return out;
}

/** Every way to choose k items from a list, in order. */
export function combinations<T>(items: readonly T[], k: number): T[][] {
  const out: T[][] = [];
  const pick: T[] = [];
  const walk = (start: number) => {
    if (pick.length === k) {
      out.push([...pick]);
      return;
    }
    for (let i = start; i <= items.length - (k - pick.length); i++) {
      pick.push(items[i] as T);
      walk(i + 1);
      pick.pop();
    }
  };
  walk(0);
  return out;
}

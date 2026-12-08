import type { Card } from "../cards";

/**
 * What a hand makes one way (high, or an 8-or-better low, or a 2-7 low). Every way scores so that
 * a higher `score` wins: lows are scored upside down. Two equal scores tie and split.
 */
export interface HandValue {
  score: number;
  /** For people: "Flush, ace high", "Two pair, kings and nines", "8-6 low", "Seven-five low". */
  name: string;
  /** The five cards that make it, best first. */
  cards: Card[];
}

/**
 * One way a pot is won. A rules package lists its ways: Hold'em has one (high), Omaha Hi-Lo two
 * (high, and an 8-or-better low), Celestial two (Omaha high, and the best hand from your own five).
 * A pot splits evenly between its ways; a way nobody qualifies for (no low) gives its share to the
 * others.
 */
export interface Way {
  id: string;
  /** Shown on awards: "High", "Low", "Your own five". */
  name: string;
  /** The best this player makes this way, or null when they don't qualify. */
  best(hole: readonly Card[], board: readonly Card[]): HandValue | null;
}

import { DEUCE_SEVEN_LOW } from "../evaluate/ways";
import type { GameType } from "./types";

/**
 * 2-7 triple draw (design session 2026-12-10, 4A): blinds, five cards each, four betting rounds
 * with three draws between them (discard 0 to 5 and get as many; everyone else sees only how
 * many). Fixed limit: the small bet (the big blind) on the first two rounds, the big bet on the
 * last two; a bet and three raises a round. Lowball, deuce to seven: aces are high, straights and
 * flushes count against you, and 7-5-4-3-2 is the best hand.
 *
 * When the deck runs out in a draw, the cards already thrown away are shuffled into a new deck
 * (never the drawing player's own discards from that draw). Eight players at most: eight hands
 * hold 40 cards, so a five-card draw always has at least seven to come from.
 */
export const TRIPLE_DRAW: GameType = {
  id: "27td",
  name: "2-7 triple draw",
  short: "2-7",
  holeCards: 5,
  betting: "fixed-limit",
  forced: "blinds",
  steps: [
    { kind: "bet", street: "Before the first draw", size: "small" },
    { kind: "draw", street: "Draw 1", maxDiscard: 5 },
    { kind: "bet", street: "After draw 1", size: "small" },
    { kind: "draw", street: "Draw 2", maxDiscard: 5 },
    { kind: "bet", street: "After draw 2", size: "big" },
    { kind: "draw", street: "Draw 3", maxDiscard: 5 },
    { kind: "bet", street: "Last round", size: "big" },
  ],
  ways: [DEUCE_SEVEN_LOW],
  maxPlayers: 8,
};

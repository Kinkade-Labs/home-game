/**
 * Paper specs: the variants the group plays, written as rules packages to prove the dealer's
 * interfaces fit them. They live only in the tests and aren't in the game list (rules/registry.ts):
 * only NLHE is playable in the first build, and PLO is next. Each must pass the same conformance
 * suite as a real package (paper.test.ts).
 */

import { DEUCE_SEVEN_LOW, OMAHA_HIGH, OMAHA_LOW8 } from "../../src/evaluate/ways";
import { CELESTIAL } from "../../src/rules/celestial";
import { PLO } from "../../src/rules/plo";
import type { GameType } from "../../src/rules/types";

const FLOP_TURN_RIVER = [
  { kind: "bet", street: "Preflop" },
  { kind: "deal-board", street: "Flop", cards: 3 },
  { kind: "bet", street: "Flop" },
  { kind: "deal-board", street: "Turn", cards: 1 },
  { kind: "bet", street: "Turn" },
  { kind: "deal-board", street: "River", cards: 1 },
  { kind: "bet", street: "River" },
] as const satisfies GameType["steps"];

/** Omaha Hi-Lo (eight or better): half to the best high, half to the best qualifying low. */
export const OMAHA_HI_LO: GameType = {
  id: "plo8",
  name: "Omaha Hi-Lo",
  short: "PLO8",
  holeCards: 4,
  betting: "pot-limit",
  forced: "blinds",
  steps: [...FLOP_TURN_RIVER],
  ways: [OMAHA_HIGH, OMAHA_LOW8],
  maxPlayers: 10,
};

/**
 * 2-7 triple draw: five cards, three draws, fixed limit (small bets for the first two rounds, big
 * bets after), lowest hand wins with aces high and straights and flushes counting against you.
 */
export const DEUCE_SEVEN_TRIPLE_DRAW: GameType = {
  id: "27td",
  name: "2-7 triple draw",
  short: "2-7 TD",
  holeCards: 5,
  betting: "fixed-limit",
  forced: "blinds",
  steps: [
    { kind: "bet", street: "Predraw", size: "small" },
    { kind: "draw", street: "First draw", maxDiscard: 5 },
    { kind: "bet", street: "First draw", size: "small" },
    { kind: "draw", street: "Second draw", maxDiscard: 5 },
    { kind: "bet", street: "Second draw", size: "big" },
    { kind: "draw", street: "Third draw", maxDiscard: 5 },
    { kind: "bet", street: "Third draw", size: "big" },
  ],
  ways: [DEUCE_SEVEN_LOW],
  maxPlayers: 6,
};

// PLO and Celestial started here as paper specs and are now playable (src/rules/).
export { CELESTIAL, PLO };

export const PAPER_SPECS = [PLO, OMAHA_HI_LO, DEUCE_SEVEN_TRIPLE_DRAW, CELESTIAL];

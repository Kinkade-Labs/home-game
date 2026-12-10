/**
 * Paper specs: the variants the group plays, written as rules packages to prove the dealer's
 * interfaces fit them. They live only in the tests and aren't in the game list (rules/registry.ts):
 * only NLHE is playable in the first build, and PLO is next. Each must pass the same conformance
 * suite as a real package (paper.test.ts).
 */

import { OMAHA_HIGH, OMAHA_LOW8 } from "../../src/evaluate/ways";
import { CELESTIAL } from "../../src/rules/celestial";
import { PLO } from "../../src/rules/plo";
import { TRIPLE_DRAW } from "../../src/rules/triple-draw";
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

// PLO, Celestial and 2-7 triple draw started here as paper specs and are now playable (src/rules/).
export { CELESTIAL, PLO };
export const DEUCE_SEVEN_TRIPLE_DRAW = TRIPLE_DRAW;

export const PAPER_SPECS = [PLO, OMAHA_HI_LO, DEUCE_SEVEN_TRIPLE_DRAW, CELESTIAL];

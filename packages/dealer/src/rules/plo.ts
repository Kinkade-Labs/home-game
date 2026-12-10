import { OMAHA_HIGH } from "../evaluate/ways";
import type { GameType } from "./types";

/** Pot-limit Omaha: four hole cards, use exactly two with three from the board. */
export const PLO: GameType = {
  id: "plo",
  name: "Pot-limit Omaha",
  short: "PLO",
  holeCards: 4,
  betting: "pot-limit",
  forced: "blinds",
  steps: [
    { kind: "bet", street: "Preflop" },
    { kind: "deal-board", street: "Flop", cards: 3 },
    { kind: "bet", street: "Flop" },
    { kind: "deal-board", street: "Turn", cards: 1 },
    { kind: "bet", street: "Turn" },
    { kind: "deal-board", street: "River", cards: 1 },
    { kind: "bet", street: "River" },
  ],
  ways: [OMAHA_HIGH],
  maxPlayers: 10,
  straddles: true,
};

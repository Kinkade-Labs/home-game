import { HOLDEM_HIGH } from "../evaluate/ways";
import type { GameType } from "./types";

/** No-limit Texas Hold'em: two hole cards, blinds, flop, turn and river, best five of seven. */
export const NLHE: GameType = {
  id: "nlhe",
  name: "No-limit Hold'em",
  short: "NLHE",
  holeCards: 2,
  betting: "no-limit",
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
  ways: [HOLDEM_HIGH],
  maxPlayers: 10,
  straddles: true,
};

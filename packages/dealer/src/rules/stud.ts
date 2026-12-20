import { HOLDEM_HIGH } from "../evaluate/ways";
import type { GameType } from "./types";

/**
 * Seven-card stud (design session 2026-12-10, 3A): everyone antes; two cards down and one up
 * (3rd street), the lowest up card brings it in (by suit if tied: clubs, diamonds, hearts,
 * spades) and may complete to the smallest bet; then an up card on 4th, 5th and 6th street and a
 * last card down on 7th, a betting round after each. Pot-limit: the group doesn't play limit
 * (Hunter, Dec 20; the design had fixed limit). From 4th street the best hand showing acts first.
 * Best five of seven wins.
 *
 * Seven players at most: seven cards for eight would run past the deck, so with more in, the
 * table sits the extra players out a hand at a time (table.ts, the player on the button first).
 * If the deck still can't give everyone a card (a package with more players), one card goes face
 * up in the middle for everyone (the `deal` step).
 */
export const STUD: GameType = {
  id: "stud",
  name: "Seven-card stud",
  short: "Stud",
  holeCards: 7,
  betting: "pot-limit",
  forced: "antes",
  // An ante of a quarter of the big blind, the small blind brings it in, the big blind is the
  // smallest bet.
  stakesFromBlinds: (table) => ({
    blinds: null,
    ante: Math.max(1, Math.round(table.bigBlind / 4)),
    bringIn: table.smallBlind,
    smallBet: table.bigBlind,
    bigBet: table.bigBlind * 2,
  }),
  steps: [
    { kind: "deal", street: "3rd street", down: 2, up: 1 },
    { kind: "bet", street: "3rd street" },
    { kind: "deal", street: "4th street", down: 0, up: 1 },
    { kind: "bet", street: "4th street" },
    { kind: "deal", street: "5th street", down: 0, up: 1 },
    { kind: "bet", street: "5th street" },
    { kind: "deal", street: "6th street", down: 0, up: 1 },
    { kind: "bet", street: "6th street" },
    { kind: "deal", street: "7th street", down: 1, up: 0 },
    { kind: "bet", street: "7th street" },
  ],
  ways: [HOLDEM_HIGH],
  maxPlayers: 7,
  actsFirst: "stud",
};

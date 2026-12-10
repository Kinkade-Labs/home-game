import { HOLDEM_HIGH } from "../evaluate/ways";
import type { GameType } from "./types";

/**
 * Seven-card stud (design session 2026-12-10, 3A): everyone antes; two cards down and one up
 * (3rd street), the lowest up card brings it in (by suit if tied: clubs, diamonds, hearts,
 * spades) and may complete to the small bet; then an up card on 4th, 5th and 6th street and a
 * last card down on 7th, a betting round after each. Fixed limit: the small bet on 3rd and 4th,
 * the big bet from 5th; a bet and three raises a round. From 4th street the best hand showing
 * acts first. Best five of seven wins.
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
  betting: "fixed-limit",
  forced: "antes",
  steps: [
    { kind: "deal", street: "3rd street", down: 2, up: 1 },
    { kind: "bet", street: "3rd street", size: "small" },
    { kind: "deal", street: "4th street", down: 0, up: 1 },
    { kind: "bet", street: "4th street", size: "small" },
    { kind: "deal", street: "5th street", down: 0, up: 1 },
    { kind: "bet", street: "5th street", size: "big" },
    { kind: "deal", street: "6th street", down: 0, up: 1 },
    { kind: "bet", street: "6th street", size: "big" },
    { kind: "deal", street: "7th street", down: 1, up: 0 },
    { kind: "bet", street: "7th street", size: "big" },
  ],
  ways: [HOLDEM_HIGH],
  maxPlayers: 7,
  actsFirst: "stud",
};

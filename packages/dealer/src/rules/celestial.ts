import { OMAHA_HIGH, OWN_FIVE_HIGH } from "../evaluate/ways";
import type { GameType } from "./types";

/**
 * Celestial (session.md, Notes): everyone antes and gets five cards; the flop comes out at once;
 * bet; draw (discard any number; discard exactly one and its replacement comes face up: keep it or
 * reject it); then straight to the turn, with no betting round after the draw (Hunter, Dec 20);
 * turn, bet; river, bet. The pot splits between the best Omaha hand (two from your hand, three from the
 * board) and the best five-card hand from your hand alone.
 *
 * OPEN CHOICE: what happens after a rejected face-up card isn't decided yet. This spec takes the
 * next card face down, kept ("face-down"); the other written option is "face-up-must-keep". The
 * betting structure isn't written down either: pot-limit here, like the group's other Omaha games.
 */
export const CELESTIAL: GameType = {
  id: "celestial",
  name: "Celestial",
  short: "Celestial",
  holeCards: 5,
  betting: "pot-limit",
  forced: "antes",
  steps: [
    { kind: "deal-board", street: "Flop", cards: 3 },
    { kind: "bet", street: "Flop" },
    {
      kind: "draw",
      street: "Draw",
      maxDiscard: 5,
      faceUpSingle: { afterReject: "face-down" },
    },
    { kind: "deal-board", street: "Turn", cards: 1 },
    { kind: "bet", street: "Turn" },
    { kind: "deal-board", street: "River", cards: 1 },
    { kind: "bet", street: "River" },
  ],
  ways: [OMAHA_HIGH, OWN_FIVE_HIGH],
  maxPlayers: 8,
};

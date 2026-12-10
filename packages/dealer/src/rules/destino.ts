import { bestHigh } from "../evaluate/high";
import type { Way } from "../evaluate/types";
import type { GameType } from "./types";

/** Destino's way: the best five of the cards a player has turned over. */
export const FLIPPED_HIGH: Way = {
  id: "destino",
  name: "¡Destino!",
  best: (flipped) => (flipped.length >= 5 ? bestHigh(flipped) : null),
};

/** The most cards a Destino player is dealt. */
export const DESTINO_MOST_CARDS = 10;

/**
 * ¡Destino! (design session 2026-12-10, 5A): a one-off special hand, lined up by the host with a
 * stake. Everyone seated is offered it and must opt in (a pass by default); those in put the
 * stake in (the hand's ante). No betting. Each is dealt 52 ÷ players cards (at most ten) face
 * down, and everyone turns five over: the best five showing leads (a tie: the first of them from
 * the button's left). Then, going round from the leader's left, anyone not leading with cards left
 * turns them over one at a time (a tap, or the table's short clock) until the best five of what
 * they've turned beats the leader's (a tie keeps the leader; they lead and it carries on from
 * their left) or they run out (they're out). A passed leader has to chase too. When nobody but
 * the leader has cards left, the leader takes the pot.
 *
 * It's a lineup entry of its own (`{ kind: "destino", stake }`), never a main game or a
 * dealer's-choice pick (`special`); side games skip it, and it counts as a hand won.
 */
export const DESTINO: GameType = {
  id: "destino",
  name: "¡Destino!",
  short: "Destino",
  holeCards: DESTINO_MOST_CARDS,
  holeCardsFor: (players) => Math.min(DESTINO_MOST_CARDS, Math.floor(52 / Math.max(1, players))),
  betting: "none",
  forced: "antes",
  steps: [{ kind: "flip", street: "¡Destino!", open: 5 }],
  ways: [FLIPPED_HIGH],
  maxPlayers: 10,
  special: true,
  // The stake is the lineup entry's; this is only the one a new entry starts from: 10 big blinds.
  stakesFromBlinds: (table) => ({
    blinds: null,
    ante: table.bigBlind * 10,
    bringIn: 0,
    smallBet: table.bigBlind,
    bigBet: table.bigBlind * 2,
  }),
};

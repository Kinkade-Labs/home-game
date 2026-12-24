/** Hands used by more than one lesson of Stacks and Big Pots, and the small helper they share. */
import { type Spot, vary } from "../../../spot";

/** Second set in the big blind, against somebody who keeps betting. */
export const nines: Spot = {
  id: "depth.nines-200",
  hero: "BB",
  cards: "9d 9c",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["barrels-too-much"],
      notes: "Bet all three streets twice tonight. Once with a hand.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9h 4s", acts: "BB check, BTN bet 15" },
  },
};
export const nines80 = vary(nines, { id: "depth.nines-80", stack: 80 });
export const nines500 = vary(nines, { id: "depth.nines-500", stack: 500 });
export const nines1200 = vary(nines, { id: "depth.nines-1200", stack: 1200 });

/** Top pair on the turn, against somebody who raises turns. */
export const aceQueen: Spot = {
  id: "depth.aq-200",
  hero: "BTN",
  cards: "Ac Qd",
  villains: {
    BB: {
      type: "reg",
      notes: "Check-raised two turns tonight. One was a set, one was a flush draw that missed.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 8s 3d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "5d", acts: "BB check" },
  },
};
export const aceQueen80 = vary(aceQueen, { id: "depth.aq-80", stack: 80 });
export const aceQueen500 = vary(aceQueen, { id: "depth.aq-500", stack: 500 });
export const aceQueen1200 = vary(aceQueen, { id: "depth.aq-1200", stack: 1200 });

/** A gutshot to the best straight, facing a raise. $2/$5. */
export const gutshot: Spot = {
  id: "depth.gutshot-1000",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ks Ts",
  villains: {
    BB: { type: "rec", notes: "Two raises after the flop tonight. Showed two pair both times." },
  },
  line: {
    pre: "BTN raise 25, BB call",
    flop: { cards: "Jh 9c 2d", acts: "BB check, BTN bet 25, BB raise 85" },
  },
};

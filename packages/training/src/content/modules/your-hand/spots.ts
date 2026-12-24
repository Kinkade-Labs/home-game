/** Hands used by more than one lesson of this module. */
import { type Spot, vary } from "../../../spot";

/** Jacks, early against early: a tight re-raise, then two bets. */
export const jacksEarly: Spot = {
  id: "your-hand.jacks-early",
  players: 9,
  blinds: [2, 5],
  stack: 1000,
  hero: "UTG",
  cards: "Js Jc",
  villains: {
    MP: {
      type: "nit",
      notes: "Four hours, two re-raises before the flop. He showed aces and ace-king.",
    },
  },
  line: {
    pre: "UTG raise 20, MP raise 70, UTG call",
    flop: { cards: "7d 6d 4h", acts: "UTG check, MP bet 50, UTG call" },
    turn: { card: "2c", acts: "UTG check, MP bet 150" },
  },
};

/** Ten-high with two diamonds: the board the six jobs are dealt on. */
export const aceTen: Spot = {
  id: "your-hand.ten-high",
  stack: 300,
  hero: "CO",
  cards: "Ah Ts",
  villains: {
    BB: {
      type: "rec",
      notes: "Called two flop bets tonight, with a middle pair and a flush draw.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Td 8d 3s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "2h", acts: "BB check" },
  },
};

/** Queens on a wet jack-high flop, then the club. */
export const queensRaised: Spot = {
  id: "your-hand.queens-raised",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Qs Qh",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls a lot. You haven't seen a raise from this seat after the flop.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Jc 9c 2s", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "5c", acts: "BB check, BTN bet 40, BB raise 160" },
  },
};

/** The pocket pair that turns up in lesson after lesson with a different job. */
export const eightsOnKing: Spot = {
  id: "your-hand.eights-king-high",
  hero: "BTN",
  cards: "8s 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9c 4d", acts: "BB check" },
  },
};

export const eightsSet = vary(eightsOnKing, {
  id: "your-hand.eights-set",
  line: { flop: { cards: "9d 8h 3h", acts: "BB check" } },
});

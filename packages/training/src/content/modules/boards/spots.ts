/**
 * The spots this module comes back to. `REC_CALLS` is what the big blind has against a button raise
 * in all of them unless a lesson says otherwise: a loose, normal live caller, about 45% of hands.
 * The counts in the lessons ("passed", "has a draw") are worked out from it on every turn card.
 * Folds, calls and what they hold on later streets come from the package's own players
 * (`rangesByStreet` and `policy`), rounded.
 */
import { type Spot, vary } from "../../../spot";

export const REC_CALLS =
  "22-JJ, A2s+, K2s+, Q5s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K8o+, Q8o+, J8o+, T8o+, 98o";

/** Ace-queen on the button. The big blind calls the flop; `at` decides how much of it you see. */
export const aqWet: Spot = {
  id: "boards.aq-wet",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ah Qc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qs Jd 9d", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "5h", acts: "BB check" },
  },
};

const flop = (cards: string) => ({ cards, acts: "BB check, BTN bet 20, BB call" });

export const aqQuiet = vary(aqWet, { id: "boards.aq-quiet", line: { flop: flop("Qs 7h 2c") } });
export const eightsLow = vary(aqWet, {
  id: "boards.eights-low",
  cards: "8s 8h",
  line: { flop: flop("7s 3h 2c") },
});
export const aqTwoHearts = vary(aqWet, {
  id: "boards.aq-two-hearts",
  cards: "Ac Qd",
  line: { flop: flop("As Kh 3h") },
});
export const nutFlush = vary(aqWet, {
  id: "boards.nut-flush",
  cards: "Ah 5h",
  line: { flop: flop("Kh 8h 4h"), turn: { card: "2c", acts: "BB check" } },
});

/** The dry ace, which has a lesson to itself. */
export const aqDryAce: Spot = {
  id: "boards.aq-dry-ace",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ac Qh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Ad 7s 2h", acts: "BB check, BTN bet 40, BB call" },
    turn: { card: "8c", acts: "BB check" },
  },
};

/** The same flop at our stakes, for the drills. */
export const homeDryAce: Spot = {
  id: "boards.jt-dry-ace-home",
  stack: 300,
  hero: "BTN",
  cards: "Js Ts",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ad 7s 2h", acts: "BB check, BTN bet 7, BB call" },
    turn: { card: "9c", acts: "BB check" },
  },
};

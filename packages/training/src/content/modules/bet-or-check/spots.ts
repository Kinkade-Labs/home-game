/**
 * Spots more than one lesson here uses, and the drill tags that go with each kind of pot. The
 * hands we say people have are written out where they're used; they follow bots/preflop-ranges.ts,
 * less the hands each player would have re-raised before the flop.
 */
import type { Spot } from "../../../spot";

/** Top pair over a limper, two callers, one left on the turn. You act first. */
export const kingQueen: Spot = {
  id: "bet-or-check.kq-over-limper",
  blinds: [2, 5],
  stack: 1000,
  hero: "HJ",
  cards: "Kh Qc",
  villains: { UTG: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "UTG call, HJ raise 40, BTN call, SB fold, BB call, UTG fold",
    flop: { cards: "Kc Jh 3s", acts: "BB check, HJ bet 75, BTN call, BB fold" },
    turn: { card: "4c", acts: "" },
  },
};

/** A re-raised pot in position on a flop that missed most of the caller's big cards. */
export const kingTenDiamonds: Spot = {
  id: "bet-or-check.kt-reraised-pot",
  stack: 300,
  hero: "BTN",
  cards: "Kd Td",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Qd 7c 2s", acts: "CO check" },
  },
};

/** First to act on a flop that moves, against someone who bets when you don't. */
export const kingsOutFront: Spot = {
  id: "bet-or-check.kings-out-front",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "Kc Kd",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["stabs-when-checked-to"],
      notes:
        "Checked to four times tonight, bet all four. Two got shown: ace-jack after $45 into $50, and fives after $12 into $45.",
    },
  },
  line: { pre: "CO raise 20, BTN call", flop: { cards: "Js 9s 2c", acts: "" } },
};

/** Ace-seven-deuce, nothing coming. */
export const aceSevenDeuce: Spot = {
  id: "bet-or-check.nines-on-ace-high",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "9c 9h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Ad 7s 2h", acts: "BB check" },
  },
};

/** Ten-eight, all the way to a river that paired the queen. */
export const tenEight: Spot = {
  id: "bet-or-check.ten-eight",
  blinds: [2, 5],
  stack: 950,
  hero: "BTN",
  cards: "Tc 8c",
  villains: {
    BB: {
      type: "station",
      notes:
        "Called $160 on a river with pocket fours tonight and shrugged when they lost. Leads out when a river makes their hand: twice so far.",
    },
  },
  line: {
    pre: "BTN raise 25, BB call",
    flop: { cards: "Qs 6s 5c", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "Th", acts: "BB check, BTN check" },
    river: { card: "Qd", acts: "BB check" },
  },
};

// Tags: where you sit, the kind of pot, how deep. $300 at $1/$2 and $1,000 at $2/$5 are both deep.
const one = { multiway: false } as const;
export const IN = { ...one, position: "in", pot: "single", depth: "deep" } as const;
export const OUT = { ...one, position: "out", pot: "single", depth: "deep" } as const;
export const IN_3BET = { ...one, position: "in", pot: "3bet", depth: "deep" } as const;
export const OUT_3BET = { ...one, position: "out", pot: "3bet", depth: "deep" } as const;
/** $200 at $1/$2: a hundred big blinds. */
export const IN_100 = { ...one, position: "in", pot: "single", depth: "normal" } as const;
export const OUT_100 = { ...one, position: "out", pot: "single", depth: "normal" } as const;

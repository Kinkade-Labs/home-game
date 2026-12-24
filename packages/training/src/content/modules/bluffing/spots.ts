/** Hands this module comes back to. A spot used in one lesson only lives in that lesson's file. */
import type { Spot } from "../../../spot";

/** Jack-ten: a gutshot that missed, and a river nobody wants. */
export const jackTenMissed: Spot = {
  id: "bluffing.jt-missed",
  stack: 300,
  hero: "BTN",
  cards: "Jh Th",
  villains: {
    BB: {
      type: "rec",
      notes: "Bets when he likes his hand. Will pay for one more card with most things.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 8c 3h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5d", acts: "BB check, BTN check" },
    river: { card: "2s", acts: "BB check" },
  },
};

/** Ten-eight of spades: open-ended twice, missed twice, against somebody who plays everything. */
export const tenEightMissed: Spot = {
  id: "bluffing.t8-missed",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ts 8s",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Sees most flops and calls most turns, with pairs and draws alike. Doesn't like paying a big bet on the river with one pair.",
    },
  },
  line: {
    pre: "BTN raise 25, BB call",
    flop: { cards: "9c 7c 2s", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "4d", acts: "BB check, BTN bet 75, BB call" },
    river: { card: "3h", acts: "BB check" },
  },
};

export const queenNineSpades: Spot = {
  id: "bluffing.q9-three-bet",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Qs 9s",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Re-raises kings and aces before the flop. You haven't seen him in a big pot on the river.",
    },
  },
  line: {
    pre: "HJ raise 20, CO raise 60, HJ call",
    flop: { cards: "6s 3h 3d", acts: "HJ check, CO bet 40, HJ call" },
    turn: { card: "7s", acts: "HJ check, CO bet 180, HJ call" },
    river: { card: "Jd", acts: "HJ check" },
  },
};

export const sixFive: Spot = {
  id: "bluffing.65-king-high",
  stack: 300,
  hero: "CO",
  cards: "6h 5h",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls two bets with small pairs, then thinks better of it on the river.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ks 8s 4d", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "Jc", acts: "BB check" },
  },
};

export const sevenSix: Spot = {
  id: "bluffing.76-flush-card",
  stack: 300,
  hero: "BTN",
  cards: "7d 6d",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Plays his big hands fast on wet boards. One pair gets nervous when a flush card comes.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jc 9c 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5c", acts: "BB check, BTN bet 20, BB call" },
    river: { card: "3h", acts: "BB check" },
  },
};

export const queenNineDiamonds: Spot = {
  id: "bluffing.q9-fishy-fred",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Qd 9d",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Fishy Fred. Calls a flop and a turn with any piece. Loses interest on the river when the bet's a proper one.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Jc 6h 3s", acts: "BB check, BTN bet 30, BB call" },
    turn: { card: "Kd", acts: "BB check" },
  },
};

export const kingJack: Spot = {
  id: "bluffing.kj-ten-pairs",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ks Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls a lot. When he raises, he means it.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qd Td 4s", acts: "BB check, BTN bet 20, BB raise 85, BTN call" },
    turn: { card: "Tc", acts: "BB check" },
  },
};

export const aceJack: Spot = {
  id: "bluffing.aj-river",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: {
    SB: {
      type: "rec",
      stack: 625,
      notes: "Thought about the turn for a while. Checked the river in a second.",
    },
  },
  line: {
    pre: "UTG raise 15, CO call, BTN call, SB call, BB call",
    flop: {
      cards: "Ah Jd 4s",
      acts: "SB check, BB check, UTG bet 35, CO fold, BTN call, SB call, BB fold",
    },
    turn: { card: "Ks", acts: "SB check, UTG bet 60, BTN fold, SB raise 125, UTG call" },
    river: { card: "8s", acts: "SB check" },
  },
};

/** Tags most hands here share: heads-up, one raise before the flop, you act last. */
export const LAST_TO_ACT = { position: "in", pot: "single", multiway: false } as const;

/**
 * Ace-eight, middle pair, against somebody betting one pair. It's `think.a8-middle-pair` card for
 * card and dollar for dollar. A fold here; a bluff-raise once you know he lets one pair go.
 */
export const aceEight: Spot = {
  id: "bluffing.a8-middle-pair",
  stack: 300,
  hero: "BB",
  cards: "Ac 8c",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets big hands on every street and checks when he misses. A smaller bet on the river is usually one pair.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "9c 8s 6h", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "Kc", acts: "BB check, HJ check" },
    river: { card: "2d", acts: "BB check, HJ bet 25" },
  },
};

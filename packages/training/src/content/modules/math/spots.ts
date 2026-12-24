/** The hands this module comes back to. */
import { type Spot, vary } from "../../../spot";

/** Ace-queen of hearts, and a rec who shoves the turn. */
export const nutDraw: Spot = {
  id: "math.nut-draw-shove",
  stack: 100,
  hero: "BTN",
  cards: "Ah Qh",
  villains: {
    BB: {
      type: "rec",
      notes: "Shoved a turn an hour ago with top pair. Said he was sick of getting drawn out on.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7c 4h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2s", acts: "BB allin" },
  },
};

/** Nine-eight of hearts on king-seven-deuce: the price, the outs and the later money. */
export const hearts: Spot = {
  id: "math.hearts",
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bets his kings. Has called a river bet with one, and has folded one, tonight.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kh 7h 2c", acts: "HJ bet 15, BTN call" },
    turn: { card: "4s", acts: "HJ bet 35" },
  },
};

/** The same hand, stopped when they bet the flop. */
export const heartsFlop = { street: "flop", acts: 1 } as const;

/** The same draw with the ace on top. */
export const aceFiveHearts = vary(hearts, { id: "math.hearts-a5", cards: "Ah 5h" });

/** Two jacks, re-raised. */
export const jacks: Spot = {
  id: "math.jacks",
  stack: 400,
  hero: "HJ",
  cards: "Jc Js",
  villains: {
    BTN: { type: "nit", notes: "Three hours in. This is the first time he's re-raised anybody." },
  },
  line: { pre: "HJ raise 10, BTN raise 35, SB fold, BB fold" },
};

/** Ace-jack five ways: top two pair, and the small blind raises the turn. */
export const aceJack: Spot = {
  id: "math.aj-five-ways",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: {
    SB: {
      type: "rec",
      stack: 625,
      notes: "Plays any two big cards, suited or not. Hasn't raised a turn all night.",
    },
  },
  line: {
    pre: "UTG raise 15, CO call, BTN call, SB call, BB call",
    flop: {
      cards: "Ah Jd 4s",
      acts: "SB check, BB check, UTG bet 35, CO fold, BTN call, SB call, BB fold",
    },
    turn: { card: "Ks", acts: "SB check, UTG bet 60, BTN fold, SB raise 125" },
  },
};

/** Nine-eight of hearts again. It bet the flop, checked the turn and missed. */
export const missed: Spot = {
  id: "math.missed-hearts",
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets his best kings himself. Peels a flop with any pair, never with just ace-high. Folded eights and then fives to big river bets tonight, and showed them so everyone knew.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kh 7h 2c", acts: "HJ check, BTN bet 11, HJ call" },
    turn: { card: "4s", acts: "HJ check, BTN check" },
    river: { card: "Jc", acts: "HJ check" },
  },
};

/** Ace-king on a dry king-high flop: how much poker is left? */
export const aceKing: Spot = {
  id: "math.ak-dry",
  hero: "BTN",
  cards: "As Ks",
  villains: { BB: { type: "rec", notes: "Calls a lot of flops." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 9c 4h", acts: "BB check" },
  },
};

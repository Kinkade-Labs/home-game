/**
 * The hands this module comes back to. Each is written once, to its last street, and the lessons
 * stop it early with `at`. The ranges the lessons draw from these spots are in ranges.ts.
 */
import { type Spot, vary } from "../../../spot";
import type { DrillTags } from "../../types";

/** Two callers, one flop: a nit in the cutoff and a rec in the big blind. */
export const twoCallers: Spot = {
  id: "ranging.two-callers",
  stack: 300,
  hero: "HJ",
  cards: "Ac Kc",
  villains: {
    CO: { type: "nit", notes: "Re-raised once in three hours. It was kings." },
    BB: { type: "rec", notes: "Showed down aces earlier. She'd just called the raise with them." },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN fold, SB fold, BB call",
    flop: { cards: "9s 6d 2c", acts: "BB check" },
  },
};

/** Ace-ten on a ten-high flop with draws: the rec calls. */
export const tenHigh: Spot = {
  id: "ranging.ten-high",
  stack: 300,
  hero: "BTN",
  cards: "As Ts",
  villains: { BB: { type: "rec", notes: "Raised two pair on the flop an hour ago, fast." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 8h 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check" },
  },
};

/** Ace-queen in a re-raised pot: Q-9-3, the 8 on the turn, the 2 on the river. */
export const queenNine: Spot = {
  id: "ranging.queen-nine",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ac Qc",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Qs 9s 3c", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "8h", acts: "CO check, BTN bet 80, CO call" },
    river: { card: "2s", acts: "CO check" },
  },
};

/** Ace-queen on Q-J-9 with two diamonds. */
export const aceQueen: Spot = {
  id: "ranging.ace-queen",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ah Qc",
  villains: {
    BB: {
      type: "rec",
      notes: "Two pair on a flop full of draws: she couldn't get the raise in fast enough.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qs Jd 9d", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "5h", acts: "BB check" },
  },
};

/** King-ten on a quiet board, and a river bet. */
export const kingTen: Spot = {
  id: "ranging.king-ten",
  stack: 300,
  hero: "BTN",
  cards: "Kh Th",
  villains: { BB: { type: "reg" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 7d 3s", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "6c", acts: "BB check, BTN check" },
    river: { card: "2h", acts: "BB bet 20" },
  },
};

/** The same river, and four times the bet. */
export const kingTenBig = vary(kingTen, {
  id: "ranging.king-ten-big",
  line: { river: { card: "2h", acts: "BB bet 80" } },
});

/** Aces, and somebody who's called twice and checked. */
export const callCall: Spot = {
  id: "ranging.call-call",
  hero: "CO",
  cards: "As Ad",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 8h 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "4s", acts: "BB check, CO bet 35, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};

/** A rec re-raises your ace-queen. */
export const recThreeBet: Spot = {
  id: "ranging.rec-three-bets",
  hero: "HJ",
  cards: "Ad Qd",
  villains: {
    BTN: {
      type: "rec",
      notes: "Fifth re-raise tonight. The three you saw were tens, A-J suited and kings.",
    },
  },
  line: { pre: "HJ raise 10, CO fold, BTN raise 35, SB fold, BB fold" },
};

/** A straight draw that missed, and someone who bet twice and stopped. */
export const leadCheck: Spot = {
  id: "ranging.lead-then-check",
  stack: 300,
  hero: "BTN",
  cards: "Tc 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 4d", acts: "BB bet 12, BTN call" },
    turn: { card: "2c", acts: "BB bet 25, BTN call" },
    river: { card: "6h", acts: "BB check" },
  },
};

/** Top pair, and a turn bet that comes in two sizes. */
export const twoSizes: Spot = {
  id: "ranging.fifteen-dollars",
  stack: 300,
  hero: "BTN",
  cards: "Jh Th",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Four bets you've seen the hand for tonight: $50 into $55 with aces, $60 into $50 with a set. $10 into $45 with sevens, $12 into $50 with a flush draw.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jc 8c 5d", acts: "CO bet 12, BTN call" },
    turn: { card: "3s", acts: "CO bet 15" },
  },
};

/** The ace of spades on a board with three of them. */
export const threeSpades: Spot = {
  id: "ranging.three-spades",
  stack: 300,
  hero: "BTN",
  cards: "As Jh",
  villains: { BB: { type: "reg" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8s 3d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5c", acts: "BB check, BTN check" },
    river: { card: "2s", acts: "BB bet 60" },
  },
};

/** A drill's tags, said briefly. These hands are nearly all deep, one villain, one raise. */
export const tags = (
  level: DrillTags["level"],
  street: NonNullable<DrillTags["street"]>,
  position: NonNullable<DrillTags["position"]>,
  players: NonNullable<DrillTags["players"]>,
  more: Partial<DrillTags> = {},
): DrillTags => ({
  level,
  street,
  position,
  players,
  pot: "single",
  depth: "deep",
  multiway: false,
  ...more,
});

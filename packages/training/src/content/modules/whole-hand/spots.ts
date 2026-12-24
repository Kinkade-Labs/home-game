/** Hands this module deals more than once, and a short way to stop one partway. */
import { type Spot, type SpotAt, type SpotPoint, vary } from "../../../spot";

/** The hand, stopped after this many acts of a street. */
export const stop = (spot: Spot, street: SpotPoint["street"], acts: number): SpotAt => ({
  spot,
  at: { street, acts },
});

/** Ace-jack on a paired jack-high board, re-raised, first to act: the plan and what cancels it. */
export const aceJack: Spot = {
  id: "whole-hand.aj-paired",
  stack: 300,
  hero: "SB",
  cards: "Ac Jh",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Called your re-raise after a short look at the ceiling. Raised a flop with king-jack earlier, “to get rid of the spades”.",
    },
  },
  line: {
    pre: "CO raise 8, SB raise 40, BB fold, CO call",
    flop: { cards: "Js 8s 8d", acts: "SB bet 40, CO call" },
    turn: { card: "3h", acts: "" },
  },
};
export const aceJackAceTurn = vary(aceJack, {
  id: "whole-hand.aj-paired-ace",
  line: { turn: { card: "As", acts: "" } },
});
export const aceJackRaised = vary(aceJack, {
  id: "whole-hand.aj-paired-raised",
  line: { flop: { cards: "Js 8s 8d", acts: "SB bet 40, CO raise 120" }, turn: null },
});

/** Ace-queen against a limper: three streets of value. */
export const aceQueen: Spot = {
  id: "whole-hand.aq-three-streets",
  stack: 300,
  hero: "BTN",
  cards: "Ad Qd",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Limps, then calls the raise. Paid off a river with second pair before the pizza came.",
    },
  },
  line: {
    pre: "HJ call, BTN raise 14, SB fold, BB fold, HJ call",
    flop: { cards: "Qs 9h 4c", acts: "HJ check, BTN bet 20, HJ call" },
    turn: { card: "2h", acts: "HJ check, BTN bet 50, HJ call" },
    river: { card: "7s", acts: "HJ check" },
  },
};
export const aceQueenStation = vary(aceQueen, {
  id: "whole-hand.aq-three-streets-station",
  villains: {
    HJ: {
      type: "station",
      notes: "Called $20 and then $90 with third pair earlier. Same face both times.",
    },
  },
});
export const aceQueenJack = vary(aceQueen, {
  id: "whole-hand.aq-three-streets-jack",
  line: { river: { card: "Jc", acts: "HJ check" } },
});
export const aceQueenRaised = vary(aceQueen, {
  id: "whole-hand.aq-river-raise",
  line: { river: { card: "7s", acts: "HJ check, BTN bet 85, HJ allin" } },
});

/** Eight-seven: a draw that grows, misses, and asks whether to finish. */
export const eightSeven: Spot = {
  id: "whole-hand.87-draw",
  stack: 300,
  hero: "BTN",
  cards: "8s 7s",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Calls most flops. Calls turns with any pair or any straight draw. Folded two rivers tonight and showed: fives, then a missed gutshot.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 9s 6h", acts: "BB check, BTN bet 13, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "3d", acts: "BB check" },
  },
};
export const eightSevenFive = vary(eightSeven, {
  id: "whole-hand.87-draw-five",
  line: { river: { card: "5d", acts: "BB check" } },
});
export const eightSevenNine = vary(eightSeven, {
  id: "whole-hand.87-draw-nine",
  line: { river: { card: "9d", acts: "BB check" } },
});
export const eightSevenHero = vary(eightSeven, {
  id: "whole-hand.87-draw-caller",
  villains: {
    BB: {
      type: "rec",
      notes: "An hour ago they called $90 on a river with third pair. They were right.",
    },
  },
});

/** Tens on queen-jack-nine: check the turn, then the shove. */
export const tens: Spot = {
  id: "whole-hand.tens-shove",
  hero: "BTN",
  cards: "Ts Tc",
  villains: {
    BB: {
      type: "maniac",
      notes:
        "Shoved three rivers tonight after the turn was checked. Called each time: nine-high, a missed straight, a pair of sixes. Raises good hands on the flop.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs Jd 9d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5h", acts: "BB check, BTN check" },
    river: { card: "3d", acts: "BB allin" },
  },
};
export const tensRec = vary(tens, {
  id: "whole-hand.tens-shove-rec",
  villains: { BB: { type: "rec", notes: "Hasn't put a stack in without a big hand yet." } },
});
export const tensSmall = vary(tens, {
  id: "whole-hand.tens-small-bet",
  line: { river: { card: "3d", acts: "BB bet 30" } },
});

/** Two pair, five ways, with queen-ten getting there on the turn. */
export const twoPair: Spot = {
  id: "whole-hand.aj-five-ways",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: { SB: { type: "rec", stack: 625, notes: "First raise after the flop in two hours." } },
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

/** Queen-jack of hearts: a normal bluff, until the person changes mood. */
export const queenJack: Spot = {
  id: "whole-hand.qj-missed-hearts",
  stack: 300,
  hero: "BTN",
  cards: "Qh Jh",
  villains: {
    BB: {
      type: "rec",
      notes: "Chatty, up a little. Folded second pair to a river bet twenty minutes ago.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8c 4h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "3s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "6d", acts: "BB check" },
  },
};
export const queenJackSteaming = vary(queenJack, {
  id: "whole-hand.qj-after-the-loss",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Lost $400 with aces half an hour ago. Has called every bet since, including $90 on a river with third pair.",
    },
  },
});
export const kingTenSteaming = vary(queenJackSteaming, {
  id: "whole-hand.kt-after-the-loss",
  cards: "Ks Ts",
});

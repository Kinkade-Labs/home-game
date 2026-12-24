/** The hands this module keeps coming back to, and the versions with one thing changed. */
import { type PlayerType, type Spot, vary } from "../../../spot";

/** Top pair on a dry board: all four questions, start to finish. */
export const topPair: Spot = {
  id: "think.kj-top-pair",
  hero: "BTN",
  cards: "Ks Js",
  villains: {
    BB: {
      type: "rec",
      notes: "In six of the last ten hands, nearly always by calling. Raised one flop: a set.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 8c 3h", acts: "BB check" },
  },
};
export const topPairNit = vary(topPair, {
  id: "think.kj-top-pair-nit",
  villains: {
    BB: { type: "nit", notes: "Folded for forty minutes, then called you without sighing." },
  },
});
export const topPairRaised = vary(topPair, {
  id: "think.kj-top-pair-raised",
  line: { flop: { cards: "Jd 8c 3h", acts: "BB check, BTN bet 14, BB raise 45" } },
});
export const topPairManiac = vary(topPairRaised, {
  id: "think.kj-raised-maniac",
  villains: {
    BB: {
      type: "maniac",
      notes: "Has raised three flops tonight. Shown so far: a pair of threes, and queen-high.",
    },
  },
});
export const setRaised = vary(topPairRaised, { id: "think.33-raised", cards: "3s 3c" });

/** Two calls and three checks: what's left? */
export const aceTen: Spot = {
  id: "think.at-two-calls",
  hero: "BTN",
  cards: "As Ts",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Calls a raise with most things that look like a hand. Paid off a $60 river and an $80 one tonight, both with second pair.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 8h 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "6c", acts: "BB check" },
  },
};
export const aceTenNit = vary(aceTen, {
  id: "think.at-two-calls-nit",
  villains: { BB: { type: "nit", notes: "This is the third hand they've played since dinner." } },
});
export const aceTenRaised = vary(aceTen, {
  id: "think.at-turn-raise",
  line: { turn: { card: "2d", acts: "BB check, BTN bet 30, BB raise 90" }, river: null },
});
export const aceTenStation = vary(aceTen, {
  id: "think.at-two-calls-station",
  villains: {
    BB: { type: "station", notes: "Called three bets with a pair of fives earlier, and won." },
  },
});

/** Tens on queen-high: the turn bet with no job, against someone seen folding second pair. */
export const tens: Spot = {
  id: "think.tens-turn",
  hero: "BTN",
  cards: "Tc Td",
  villains: {
    BB: {
      type: "reg",
      notes: "Twice tonight: called a flop with middle pair, folded it to the second bet.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 8c 6h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "3d", acts: "BB check" },
  },
};
export const tensRec = vary(tens, {
  id: "think.tens-turn-rec",
  villains: {
    BB: { type: "rec", notes: "Called two bets with bottom pair last orbit. “I had to see it.”" },
  },
});
export const aceQueen = vary(tens, { id: "think.aq-turn", cards: "As Qd" });
export const nineSeven = vary(tens, { id: "think.97-turn", cards: "9s 7s" });

/** The same hand from the turn check on. Same reg, with what you've seen of their rivers. */
export const tensAgain = vary(tens, {
  id: "think.tens-turn-again",
  villains: {
    BB: {
      notes:
        "Folds middle pair to a second bet. Took a $20 stab at three checked rivers tonight: jack-high, a queen, nine-high. Their one big river bet was a straight.",
    },
  },
});
export const tensRiver = vary(tensAgain, {
  id: "think.tens-river",
  line: {
    turn: { card: "3d", acts: "BB check, BTN check" },
    river: { card: "2s", acts: "BB bet 22" },
  },
});
export const tensRiverNit = vary(tensRiver, {
  id: "think.tens-river-nit",
  villains: {
    BB: { type: "nit", notes: "Hasn't bet a river all night without showing the goods." },
  },
});
export const tensRiverBig = vary(tensRiver, {
  id: "think.tens-river-big",
  line: { river: { card: "2s", acts: "BB bet 60" } },
});
export const tensRiverNine = vary(tensRiver, {
  id: "think.tens-river-nine",
  line: { river: { card: "9h", acts: "BB bet 22" } },
});

/** One river bet, six people. */
export const aceKing: Spot = {
  id: "think.ak-river",
  stack: 300,
  hero: "BTN",
  cards: "As Kc",
  villains: { BB: { type: "unknown" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8d 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "2h", acts: "BB bet 70" },
  },
};
const facing = (type: PlayerType, notes: string): Spot =>
  vary(aceKing, { id: `think.ak-river-${type}`, villains: { BB: { type, notes } } });
export const aceKingNit = facing("nit", "Has bet two rivers since Tuesday.");
export const aceKingReg = facing(
  "reg",
  "Likes to check, call twice and then bet the river. Four shown this month: K-T, two pair, K-J, and K-T again.",
);
export const aceKingRec = facing(
  "rec",
  "Bets good hands, and bets them bigger the more they like them.",
);
export const aceKingStation = facing(
  "station",
  "Calls everything. This is the first bet they've made all night.",
);
export const aceKingWhale = facing(
  "whale",
  "Bet the last river with jack-high because it had “felt right”.",
);
export const aceKingManiac = facing(
  "maniac",
  "Three river bets shown tonight: nothing, a pair of fours, a straight.",
);
export const aceKingRecSmall = vary(aceKingRec, {
  id: "think.ak-river-rec-small",
  line: { river: { card: "2h", acts: "BB bet 20" } },
});
export const aceKingManiacSmall = vary(aceKingManiac, {
  id: "think.ak-river-maniac-small",
  line: { river: { card: "2h", acts: "BB bet 20" } },
});

/** Ace-eight, middle pair, and a river bet: the four questions at full speed. */
export const aceEight: Spot = {
  id: "think.a8-middle-pair",
  stack: 300,
  hero: "BB",
  cards: "Ac 8c",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets big hands on every street. Missed four times at showdown tonight, and had checked every one of those rivers. Two $10 river bets: fives, then sixes.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "9c 8s 6h", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "Kc", acts: "BB check, HJ check" },
    river: { card: "2d", acts: "BB check, HJ bet 25" },
  },
};
export const aceEightReg = vary(aceEight, {
  id: "think.a8-reg-bets",
  villains: {
    HJ: {
      type: "reg",
      notes:
        "Bets nearly every river that gets checked to them. Three shown tonight: ace-high, tens, queen-high.",
    },
  },
});
export const aceEightTen = vary(aceEight, {
  id: "think.a8-ten-dollars",
  line: { river: { card: "2d", acts: "BB check, HJ bet 10" } },
});
export const kingNine = vary(aceEight, { id: "think.k9-same-line", cards: "Ks 9s" });

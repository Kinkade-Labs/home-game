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
      notes: "Limped or called in six of the last ten hands. Buys the chips in twenties.",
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

export const setRaised = vary(topPairRaised, { id: "think.33-raised", cards: "3s 3c" });

/** Two calls and three checks: what's left? */
export const aceTen: Spot = {
  id: "think.at-two-calls",
  hero: "BTN",
  cards: "As Ts",
  villains: { BB: { type: "rec", notes: "Calls a raise with most things that look like a hand." } },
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

/** Tens on queen-high: the turn bet with no job, then the river the check created. */
export const tens: Spot = {
  id: "think.tens-turn",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Tc Td",
  villains: {
    BB: {
      type: "rec",
      notes: "Earlier tonight: called a flop, missed, and took a half-pot stab at the river.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qs 8c 6h", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "3d", acts: "BB check" },
  },
};
export const tensStation = vary(tens, {
  id: "think.tens-turn-station",
  villains: {
    BB: { type: "station", notes: "Called $80 on a river with fourth pair. Showed it proudly." },
  },
});
export const aceQueen = vary(tens, { id: "think.aq-turn", cards: "As Qd" });
export const nineSeven = vary(tens, { id: "think.97-turn", cards: "9s 7s" });
export const tensRiver = vary(tens, {
  id: "think.tens-river",
  line: {
    turn: { card: "3d", acts: "BB check, BTN check" },
    river: { card: "2s", acts: "BB bet 45" },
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
  line: { river: { card: "2s", acts: "BB bet 90" } },
});

export const tensRiverNine = vary(tensRiver, {
  id: "think.tens-river-nine",
  line: { river: { card: "9h", acts: "BB bet 45" } },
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

/** Ace-eight, middle pair, against jacks. */
export const aceEight: Spot = {
  id: "think.a8-middle-pair",
  blinds: [2, 5],
  stack: 1300,
  hero: "BB",
  cards: "Ac 8c",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets big hands on every street. Checks rivers when they miss. An hour ago they folded queens to a big raise and showed everyone.",
    },
  },
  line: {
    pre: "HJ raise 20, BB call",
    flop: { cards: "9c 8s 6h", acts: "BB check, HJ bet 20, BB call" },
    turn: { card: "Kc", acts: "BB check, HJ check" },
    river: { card: "2d", acts: "BB check, HJ bet 50" },
  },
};
export const aceEightStation = vary(aceEight, {
  id: "think.a8-station-bets",
  villains: {
    HJ: {
      type: "station",
      notes: "Raised before the flop for the first time tonight. Hasn't folded a pair.",
    },
  },
});
export const aceEightTwenty = vary(aceEight, {
  id: "think.a8-twenty",
  line: { river: { card: "2d", acts: "BB check, HJ bet 20" } },
});
export const aceEightShallower = vary(aceEight, { id: "think.a8-shallower", stack: 800 });

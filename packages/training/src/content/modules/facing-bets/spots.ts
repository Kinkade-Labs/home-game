/** The hands this module keeps coming back to, and the versions with one thing changed. */
import { type Spot, vary } from "../../../spot";

export const nines: Spot = {
  id: "facing-bets.nine-eight-flop",
  stack: 300,
  hero: "BB",
  cards: "9d 8d",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets most flops. Bets bigger when they like their hand.",
    },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Kc 9s 4h", acts: "BB check, BTN bet 10" } },
};
export const ninesBigBet = vary(nines, {
  id: "facing-bets.nine-eight-flop-big",
  line: { flop: { cards: "Kc 9s 4h", acts: "BB check, BTN bet 25" } },
});
export const ninesAceFive = vary(nines, { id: "facing-bets.ace-five-flop", cards: "Ah 5h" });
export const ninesNit = vary(nines, {
  id: "facing-bets.nine-eight-flop-nit",
  villains: {
    BTN: {
      type: "nit",
      notes: "Three hands played in an hour.",
    },
  },
});
export const ninesTurn = vary(nines, {
  id: "facing-bets.nine-eight-turn",
  line: {
    flop: { cards: "Kc 9s 4h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 30" },
  },
});
export const eightSeven: Spot = {
  id: "facing-bets.eight-seven-float",
  stack: 300,
  hero: "BTN",
  cards: "8c 7c",
  villains: {
    CO: {
      type: "reg",
      tendencies: ["gives-up-turns"],
      notes: "Bets nearly every flop after raising, then gives up on a lot of turns.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "9h 5c 2s", acts: "CO bet 12, BTN call" },
    turn: { card: "Qc", acts: "CO check" },
  },
};
export const eightSevenBetAgain = vary(eightSeven, {
  id: "facing-bets.eight-seven-bet-again",
  line: { turn: { card: "Qc", acts: "CO bet 35" } },
});
export const eightSevenBlank = vary(eightSeven, {
  id: "facing-bets.eight-seven-blank",
  line: { turn: { card: "2d", acts: "CO bet 35" } },
});
export const eightSevenTrapper = vary(eightSeven, {
  id: "facing-bets.eight-seven-trapper",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Checked a set twice an hour ago, then check-raised with it.",
    },
  },
});
export const eightSevenBigBlind: Spot = {
  ...eightSeven,
  id: "facing-bets.eight-seven-big-blind",
  hero: "BB",
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9h 5c 2s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Qc", acts: "" },
  },
};
export const threeClubs: Spot = {
  id: "facing-bets.second-pair-three-clubs",
  stack: 300,
  hero: "BTN",
  cards: "Ah 8h",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls a raise from the big blind with anything suited, connected or face-shaped.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jc 8c 6c", acts: "BB bet 10, BTN call" },
    turn: { card: "3d", acts: "BB bet 20, BTN call" },
    river: { card: "2s", acts: "BB bet 40" },
  },
};
export const threeClubsNoFlush = vary(threeClubs, {
  id: "facing-bets.second-pair-no-flush",
  line: { flop: { cards: "Jc 8d 6h", acts: "BB bet 10, BTN call" } },
});
export const threeClubsAce = vary(threeClubs, {
  id: "facing-bets.second-pair-ace-of-clubs",
  cards: "Ac 8h",
});
export const threeClubsTopPair = vary(threeClubs, {
  id: "facing-bets.top-pair-three-clubs",
  cards: "Js Ts",
});
export const aceQueen: Spot = {
  id: "facing-bets.ace-queen-shove",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ah Qc",
  villains: {
    BB: {
      type: "maniac",
      stack: 390,
      notes:
        "Shoves rivers, good hands and bad ones alike. Raises big draws and big hands straight away.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qs Jd 9d", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "5h", acts: "BB check, BTN bet 50, BB call" },
    river: { card: "3d", acts: "BB allin" },
  },
};
export const aceQueenRec = vary(aceQueen, {
  id: "facing-bets.ace-queen-shove-rec",
  villains: { BB: { type: "rec", notes: "Polite, sociable, hasn't shown a river bluff." } },
});
export const aceQueenSmall = vary(aceQueen, {
  id: "facing-bets.ace-queen-bet-60",
  line: { river: { card: "3d", acts: "BB bet 60" } },
});
export const aceQueenTurnChecked = vary(aceQueen, {
  id: "facing-bets.ace-queen-turn-checked",
  line: {
    turn: { card: "5h", acts: "BB check, BTN check" },
    river: { card: "3d", acts: "BB bet 80" },
  },
});
/** Nines, after everyone's shown weakness twice. */
export const ninesStab: Spot = {
  id: "facing-bets.nines-stab",
  hero: "CO",
  cards: "9h 9c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qs 8s 4d", acts: "BB check, CO check" },
    turn: { card: "3h", acts: "BB check, CO check" },
    river: { card: "3c", acts: "BB bet 11" },
  },
};

export const jacks: Spot = {
  id: "facing-bets.jacks-shove",
  players: 9,
  blinds: [2, 5],
  stack: 970,
  hero: "UTG",
  cards: "Js Jc",
  villains: {
    MP: {
      type: "reg",
      notes:
        "Re-raises an early opener with queens or better and ace-king. You haven't seen them shove a river.",
    },
  },
  line: {
    pre: "UTG raise 20, UTG1 fold, MP raise 70, LJ fold, HJ fold, CO fold, BTN fold, SB fold, BB fold, UTG call",
    flop: { cards: "7d 6d 4h", acts: "UTG check, MP bet 50, UTG call" },
    turn: { card: "2c", acts: "UTG check, MP bet 150, UTG call" },
    river: { card: "2s", acts: "UTG check, MP bet 700" },
  },
};
export const jacksSeen = vary(jacks, {
  id: "facing-bets.jacks-shove-seen",
  villains: {
    MP: {
      notes:
        "You've played with them for a year. When this shove gets called, it's ace-king about as often as it's a big pair.",
    },
  },
});
export const jacksNit = vary(jacks, {
  id: "facing-bets.jacks-shove-nit",
  villains: {
    MP: {
      type: "nit",
      notes: "Two hours in. One other re-raise before the flop, and it was kings.",
    },
  },
});
export const jacksSmall = vary(jacksNit, {
  id: "facing-bets.jacks-bet-120",
  line: { river: { card: "2s", acts: "UTG check, MP bet 120" } },
});
export const jacksKing = vary(jacks, {
  id: "facing-bets.jacks-shove-king",
  line: { river: { card: "Kh", acts: "UTG check, MP bet 700" } },
});
export const jacksRed = vary(jacks, { id: "facing-bets.jacks-shove-red", cards: "Jd Jh" });
export const flopRaise: Spot = {
  id: "facing-bets.ace-queen-flop-raise",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ad Qh",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Plays a lot of hands and mostly calls. Lost with a set an hour ago and is still talking about it.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qs Ts 4h", acts: "BB check, BTN bet 25, BB raise 110" },
  },
};
export const flopRaiseSmall = vary(flopRaise, {
  id: "facing-bets.ace-queen-flop-raise-small",
  line: { flop: { cards: "Qs Ts 4h", acts: "BB check, BTN bet 25, BB raise 55" } },
});
export const flopRaiseNit = vary(flopRaise, {
  id: "facing-bets.ace-queen-flop-raise-nit",
  villains: { BB: { type: "nit", notes: "Hasn't raised after the flop since you sat down." } },
});
export const flopRaiseManiac = vary(flopRaise, {
  id: "facing-bets.ace-queen-flop-raise-maniac",
  villains: {
    BB: { type: "maniac", notes: "Raises flops like it's a hobby." },
  },
});
/** The same hand at our game, from somebody who started with $100. */
export const flopJam: Spot = {
  id: "facing-bets.ace-queen-short-jam",
  hero: "BTN",
  cards: "Ad Qh",
  villains: { BB: { type: "rec", stack: 100, notes: "Bought in for $100 an hour ago." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs Ts 4h", acts: "BB check, BTN bet 15, BB allin" },
  },
};
export const lateRaise: Spot = {
  id: "facing-bets.top-two-turn-raise",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: {
    SB: {
      type: "rec",
      stack: 625,
      notes: "Calls along. Hasn't raised after the flop in three hours.",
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
export const lateRaiseBig = vary(lateRaise, {
  id: "facing-bets.top-two-turn-raise-big",
  line: { turn: { card: "Ks", acts: "SB check, UTG bet 60, BTN fold, SB raise 300" } },
});
export const lateRaiseManiac = vary(lateRaise, {
  id: "facing-bets.top-two-turn-raise-maniac",
  villains: {
    SB: { type: "maniac", notes: "Raises when they're bored. They've been bored a lot." },
  },
});
export const lateRaiseFours = vary(lateRaise, {
  id: "facing-bets.fours-turn-raise",
  cards: "4h 4c",
});
/** Checked back the flop, called the turn, raised the river. */
export const waited: Spot = {
  id: "facing-bets.ace-king-river-raise",
  hero: "HJ",
  cards: "Ah Kh",
  villains: {
    BTN: { type: "rec", notes: "Friendly. Bets a flop now and then when it's checked to them." },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kd 8s 5c", acts: "HJ check, BTN check" },
    turn: { card: "2h", acts: "HJ bet 15, BTN call" },
    river: { card: "9s", acts: "HJ bet 35, BTN raise 110" },
  },
};
export const lead: Spot = {
  id: "facing-bets.ace-queen-lead",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ac Qc",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Checks to the raiser. Bet into somebody once tonight, on a river that made their straight.",
    },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Qs 9s 3c", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "8h", acts: "CO check, BTN bet 80, CO call" },
    river: { card: "2s", acts: "CO bet 250" },
  },
};
export const leadChecked = vary(lead, {
  id: "facing-bets.ace-queen-no-lead",
  line: { river: { card: "2s", acts: "CO check" } },
});
export const leadCheckedThrough = vary(lead, {
  id: "facing-bets.ace-queen-lead-checked-through",
  line: {
    flop: { cards: "Qs 9s 3c", acts: "CO check, BTN check" },
    turn: { card: "8h", acts: "CO check, BTN check" },
    river: { card: "2s", acts: "CO bet 90" },
  },
});
export const leadNutFlush = vary(lead, { id: "facing-bets.ace-ten-spades-lead", cards: "As Ts" });
export const tenEight: Spot = {
  id: "facing-bets.ten-eight-thin",
  blinds: [2, 5],
  stack: 1000,
  hero: "BB",
  cards: "Ts 8s",
  villains: {
    CO: {
      type: "rec",
      notes: "Bets big hands big and one pair small.",
    },
  },
  line: {
    pre: "CO raise 20, BB call",
    flop: { cards: "Td 7d 5h", acts: "BB check, CO bet 28, BB call" },
    turn: { card: "2c", acts: "BB check, CO bet 55, BB call" },
    river: { card: "6d", acts: "BB check, CO bet 70" },
  },
};

/** The same person once you've watched them get raised on a few rivers. */
export const tenEightFolder = vary(tenEight, {
  id: "facing-bets.ten-eight-folder",
  villains: {
    CO: {
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Bets big hands big and one pair small. Raised big on the river four times that you've seen. Folded a good pair every time.",
    },
  },
});
export const tenEightBig = vary(tenEightFolder, {
  id: "facing-bets.ten-eight-big-bet",
  line: { river: { card: "6d", acts: "BB check, CO bet 220" } },
});
export const tenEightStation = vary(tenEight, {
  id: "facing-bets.ten-eight-station",
  villains: {
    CO: {
      type: "station",
      notes: "Raised before the flop, which is news in itself. Hasn't folded a pair tonight.",
    },
  },
});
export const kingJackFlush = vary(tenEight, {
  id: "facing-bets.king-jack-flush-raise",
  cards: "Kd Jd",
});

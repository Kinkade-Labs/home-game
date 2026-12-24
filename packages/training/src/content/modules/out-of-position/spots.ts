/**
 * The hands this module keeps coming back to. Most of it is one flop: you raised, one person called
 * behind you, and it's jack-nine-deuce with two spades. Each lesson deals you something new on it.
 */
import { type Spot, type SpotLine, vary } from "../../../spot";

/** What we've seen the button do. The size reads in this module rest on it. */
const BUTTON = {
  type: "rec",
  tendencies: ["stabs-when-checked-to"],
  notes:
    "Bets most flops you check. The two big bets you saw turned over were top pair and a set. The small ones were a pair of fours and a draw.",
} as const;

const PRE = "CO raise 20, BTN call";
const FLOP = "Js 9s 2c";

type Streets = Pick<SpotLine, "turn" | "river">;

/** You raise to $20 at $2/$5, the button calls, and the flop is J♠9♠2♣. */
export function jackNine(id: string, cards: string, acts: string, later: Streets = {}): Spot {
  return {
    id: `out-of-position.${id}`,
    blinds: [2, 5],
    stack: 800,
    hero: "CO",
    cards,
    villains: { BTN: { ...BUTTON, tendencies: [...BUTTON.tendencies] } },
    line: { pre: PRE, flop: { cards: FLOP, acts }, ...later },
  };
}

// --- What the seat costs --------------------------------------------------------------------------

export const kingQueen: Spot = {
  id: "out-of-position.kq",
  blinds: [2, 5],
  stack: 1000,
  hero: "HJ",
  cards: "Kd Qs",
  villains: { BTN: { type: "rec", notes: "Called $60 on a turn last week with third pair." } },
  line: { pre: "HJ raise 20, BTN call", flop: { cards: "Kh 8c 3d", acts: "" } },
};

/** The same hand in the good seat. */
export const kingQueenLast = vary(kingQueen, {
  id: "out-of-position.kq-last",
  hero: "BTN",
  villains: { HJ: { type: "rec", notes: "Called $60 on a turn last week with third pair." } },
  line: { flop: { cards: "Kh 8c 3d", acts: "HJ check" } },
});

export const kingQueenShort = vary(kingQueen, { id: "out-of-position.kq-short", stack: 120 });

export const kingQueenManiac = vary(kingQueen, {
  id: "out-of-position.kq-maniac",
  villains: {
    BTN: { type: "maniac", notes: "Has bet every flop that's been checked to them tonight." },
  },
});

/** You bet, they called, and the turn is an ace. */
export const kingQueenAce = vary(kingQueen, {
  id: "out-of-position.kq-ace",
  line: {
    flop: { cards: "Kh 8c 3d", acts: "HJ bet 30, BTN call" },
    turn: { card: "As", acts: "" },
  },
});

export const ninesThreeWay: Spot = {
  id: "out-of-position.nines-three-way",
  blinds: [2, 5],
  stack: 1000,
  hero: "HJ",
  cards: "9h 9s",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 20, CO call, BTN call",
    flop: { cards: "Kh 8c 3d", acts: "HJ check, CO bet 40, BTN call" },
  },
};

export const kingTenSmallBlind: Spot = {
  id: "out-of-position.kt-small-blind",
  blinds: [2, 5],
  stack: 1000,
  hero: "SB",
  cards: "Kd Th",
  villains: { BTN: { type: "rec" }, BB: { type: "station" } },
  line: { pre: "BTN raise 20" },
};

// --- They stab ------------------------------------------------------------------------------------

export const sevensSmall = jackNine("sevens-small", "7h 7c", "CO check, BTN bet 20");
export const sevensBig = jackNine("sevens-big", "7h 7c", "CO check, BTN bet 35");
export const kingQueenSmall = jackNine("kq-small", "Kd Qd", "CO check, BTN bet 20");
export const kingQueenBig = jackNine("kq-big", "Kd Qd", "CO check, BTN bet 35");
export const sevensReg = vary(sevensSmall, {
  id: "out-of-position.sevens-reg",
  villains: {
    BTN: {
      type: "reg",
      notes:
        "Four flops checked to them, four bets of a bit under half pot. Showed a set and king-high.",
    },
  },
});

/** The same flop with two people behind you. The one in between bets. */
export const kingQueenThreeWay: Spot = {
  id: "out-of-position.kq-three-way",
  blinds: [2, 5],
  stack: 800,
  hero: "HJ",
  cards: "Kd Qd",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 20, CO call, BTN call",
    flop: { cards: FLOP, acts: "HJ check, CO bet 30, BTN fold" },
  },
};

// --- Check-raise ----------------------------------------------------------------------------------

export const queenTen = jackNine("qt", "Qs Ts", "CO check, BTN bet 20");
export const aceJackSmall = jackNine("aj-small", "Ah Jh", "CO check, BTN bet 20");
export const aceJackBig = jackNine("aj-big", "Ah Jh", "CO check, BTN bet 35");
export const nines = jackNine("nines", "9c 9d", "CO check, BTN bet 20");
export const ninesBig = jackNine("nines-big", "9c 9d", "CO check, BTN bet 35");
export const ninesManiac = vary(nines, {
  id: "out-of-position.nines-maniac",
  villains: {
    BTN: {
      type: "maniac",
      notes: "Bets three streets with anything. Folded the one time somebody raised them.",
    },
  },
});
export const ninesStation: Spot = {
  ...jackNine("nines-station", "9c 9d", ""),
  villains: {
    BTN: { type: "station", notes: "An hour in, hasn't bet once. Has called everything." },
  },
};
/** A bet and a call before it gets back to you. */
export const ninesThreeWayWet: Spot = {
  id: "out-of-position.nines-three-way-wet",
  blinds: [2, 5],
  stack: 800,
  hero: "HJ",
  cards: "9c 9d",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 20, CO call, BTN call",
    flop: { cards: FLOP, acts: "HJ check, CO bet 35, BTN call" },
  },
};

// --- After the raise ------------------------------------------------------------------------------

const RAISED = "CO check, BTN bet 20, CO raise 200, BTN call";
const RAISED_160 = "CO check, BTN bet 20, CO raise 160, BTN call";
const turn = (card: string, acts = "") => ({ turn: { card, acts } });

export const ninesTurn = jackNine("nines-turn", "9c 9d", RAISED, turn("3d"));
export const ninesPaired = jackNine("nines-paired", "9c 9d", RAISED, turn("2d"));
export const queenTenTurn = jackNine("qt-turn-200", "Qs Ts", RAISED, turn("3d"));
export const kingQueenTurn = jackNine("kq-turn", "Kd Qd", RAISED, turn("3d"));
export const eightSevenTurn = jackNine("87-turn", "8s 7s", RAISED_160, turn("3d"));
export const flushTurn = jackNine("flush-turn", "Ks Qs", RAISED_160, turn("3s"));
export const queenTenDeepTurn: Spot = {
  ...jackNine("qt-deep-turn", "Qs Ts", RAISED, turn("3d")),
  stack: 1400,
};

// --- Check and call -------------------------------------------------------------------------------

const BIG_CALLED = "CO check, BTN bet 35, CO call";
const SMALL_CALLED = "CO check, BTN bet 20, CO call";

/** The whole hand: walk it with `at`. */
export const aceJack = jackNine("aj-down", "Ah Jh", BIG_CALLED, {
  turn: { card: "3d", acts: "CO check, BTN bet 80, CO call" },
  river: { card: "4h", acts: "CO check, BTN bet 200" },
});
export const nineEight = jackNine(
  "98-turn",
  "9h 8h",
  SMALL_CALLED,
  turn("3d", "CO check, BTN bet 50"),
);
export const aceJackThreeWay: Spot = {
  id: "out-of-position.aj-three-way",
  blinds: [2, 5],
  stack: 800,
  hero: "HJ",
  cards: "Ah Jh",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 20, CO call, BTN call",
    flop: { cards: FLOP, acts: "HJ check, CO check, BTN bet 45" },
  },
};

// --- Bet first ------------------------------------------------------------------------------------

const TWICE = turn("3d", "CO check, BTN bet 80, CO call");
export const flushRiver = jackNine("flush-river", "As Ts", BIG_CALLED, {
  ...TWICE,
  river: { card: "4s", acts: "" },
});
export const tripsTurn = jackNine("trips-turn", "Kh 9h", SMALL_CALLED, turn("9d"));

// --- From the big blind ---------------------------------------------------------------------------

/** $1/$2, $300: the cutoff makes it $10 and you call from the big blind. */
export function blind(id: string, cards: string, line: Omit<SpotLine, "pre">): Spot {
  return {
    id: `out-of-position.${id}`,
    stack: 300,
    hero: "BB",
    cards,
    villains: {
      CO: { type: "rec", notes: "Raises when they like their hand and bets most flops after." },
    },
    line: { pre: "CO raise 10, BB call", ...line },
  };
}

export const sixFive = blind("65", "6h 5h", {
  flop: { cards: "8h 6c 3s", acts: "BB check, CO bet 12" },
});
export const sixFiveDry = blind("65-dry", "6h 5h", {
  flop: { cards: "As Qd 3c", acts: "BB check, CO bet 12" },
});
export const sixFiveChecked = blind("65-checked", "6h 5h", {
  flop: { cards: "8h 6c 3s", acts: "BB check, CO check" },
  turn: { card: "2d", acts: "" },
});
export const sevenFive = blind("75", "7h 5h", {
  flop: { cards: "8h 6c 3s", acts: "BB check, CO bet 12" },
});
export const sixFiveThreeWay: Spot = {
  id: "out-of-position.65-three-way",
  stack: 300,
  hero: "BB",
  cards: "6h 5h",
  villains: {
    CO: { type: "rec", notes: "Raises when they like their hand and bets most flops after." },
    BTN: { type: "rec" },
  },
  line: {
    pre: "CO raise 10, BTN call, BB call",
    flop: { cards: "8h 6c 3s", acts: "BB check, CO bet 20, BTN call" },
  },
};

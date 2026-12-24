/**
 * The hands this module comes back to, and a short way to write drill tags. Each range the lessons
 * quote is written out in the lesson (a `sort` or a `range`), so it can be argued with.
 */
import { type Spot, vary } from "../../../spot";
import type { DrillTags } from "../../types";

/** `tag(2, "turn", "in", "single", "deep", "rec")`: heads-up unless it says otherwise. */
export function tag(
  level: DrillTags["level"],
  street: DrillTags["street"],
  position: DrillTags["position"],
  pot: DrillTags["pot"],
  depth: DrillTags["depth"],
  ...players: NonNullable<DrillTags["players"]>
): DrillTags {
  return { level, street, position, pot, depth, players, multiway: false };
}

/** Top pair on a wet board, blank turn, against a loose rec. The first lesson's hand. */
export const aceQueenWet: Spot = {
  id: "bet-sizing.aq-wet-turn",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ah Qc",
  villains: { BB: { type: "rec", notes: "Plays a lot of hands and hates folding a draw." } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qs Jd 9d", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "5h", acts: "BB check" },
  },
};

export const aceQueenPaired = vary(aceQueenWet, {
  id: "bet-sizing.aq-wet-turn-nine",
  line: { turn: { card: "9c", acts: "BB check" } },
});

export const aceQueenStation = vary(aceQueenWet, {
  id: "bet-sizing.aq-wet-turn-station",
  villains: {
    BB: { type: "station", notes: "Called $120 on a river with third pair tonight. Lost. Smiled." },
  },
});

export const aceQueenTrapper = vary(aceQueenWet, {
  id: "bet-sizing.aq-wet-turn-trapper",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes:
        "Just called with a set on a board like this an hour ago, then raised a small turn bet.",
    },
  },
});

export const aceQueenShorter = vary(aceQueenWet, {
  id: "bet-sizing.aq-wet-turn-500",
  stack: 500,
});

/** The nut flush, and a rec with one pair. What's the most that pair pays? */
export const nutFlush: Spot = {
  id: "bet-sizing.ak-nut-flush",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "As Ks",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Can lay down one pair when the bet gets silly. Showed a queen and folded it to $500 last week.",
    },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Js 7s 6h", acts: "CO check, BTN bet 70, CO call" },
    turn: { card: "4s", acts: "CO check, BTN bet 100, CO call" },
    river: { card: "2c", acts: "CO check" },
  },
};

export const nutFlushMissed = vary(nutFlush, {
  id: "bet-sizing.kq-no-spade",
  cards: "Kc Qc",
});

export const nutFlushReg = vary(nutFlush, {
  id: "bet-sizing.ak-nut-flush-reg",
  villains: {
    CO: {
      type: "reg",
      notes: "Has played with you for a year and talks about your bet sizes. Accurately.",
    },
  },
});

export const nutFlushStation = vary(nutFlush, {
  id: "bet-sizing.ak-nut-flush-station",
  villains: {
    CO: { type: "station", notes: "Called an all in with second pair on Friday. Was right, too." },
  },
});

/** The nuts on a board where everybody hurries. */
export const floppedNuts: Spot = {
  id: "bet-sizing.jt-flopped-nuts",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Jd Td",
  villains: { CO: { type: "rec", notes: "Raises two pair and sets on wet boards straight away." } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Qs 9s 8c", acts: "CO check" },
  },
};

export const floppedNutsStation = vary(floppedNuts, {
  id: "bet-sizing.jt-flopped-nuts-station",
  villains: {
    CO: {
      type: "station",
      notes: "Calls flops with any pair and any draw. Hasn't raised one tonight.",
    },
  },
});

export const middlePairSmall = vary(floppedNuts, {
  id: "bet-sizing.a9-middle-pair",
  cards: "Ad 9h",
});

/** A set and a blank turn: queens and hearts that aren't going anywhere. */
export const setBlankTurn: Spot = {
  id: "bet-sizing.66-blank-turn",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "6s 6c",
  villains: { BB: { type: "rec", notes: "Raises sets and two pair early. Calls with the rest." } },
  line: {
    pre: "BTN raise 25, BB call",
    flop: { cards: "Qh 6h 4d", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

export const setHeartTurn = vary(setBlankTurn, {
  id: "bet-sizing.66-heart-turn",
  line: { turn: { card: "2h", acts: "BB check" } },
});

export const setNit = vary(setBlankTurn, {
  id: "bet-sizing.66-blank-turn-nit",
  villains: {
    BB: { type: "nit", notes: "Folded king-queen face up on a queen-high board to a $140 bet." },
  },
});

export const gutshotBlankTurn = vary(setBlankTurn, {
  id: "bet-sizing.87-blank-turn",
  cards: "8d 7d",
});

/** Recurring spot 4's river, checked to you with nothing. */
export const missedKingTen: Spot = {
  id: "bet-sizing.kt-missed-river",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Kd Td",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets the river the moment a flush gets there for them. Folded top pair to $550 earlier and said so.",
    },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Qs 9s 3c", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "8h", acts: "CO check, BTN bet 80, CO call" },
    river: { card: "2s", acts: "CO check" },
  },
};

export const missedNutFlush = vary(missedKingTen, {
  id: "bet-sizing.a8-flush-river",
  cards: "As 8s",
});

export const missedTrapper = vary(missedKingTen, {
  id: "bet-sizing.kt-missed-river-trapper",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Checked a rivered flush to you last orbit and waited. Very pleased with it.",
    },
  },
});

export const missedStation = vary(missedKingTen, {
  id: "bet-sizing.kt-missed-river-station",
  villains: { CO: { type: "station", notes: "Has not folded a queen since you sat down." } },
});

/** Top pair, top kicker, and a middle that exists. */
export const aceJackRiver: Spot = {
  id: "bet-sizing.aj-quiet-river",
  stack: 300,
  hero: "BTN",
  cards: "Ad Jh",
  villains: {
    BB: { type: "rec", notes: "Pays one more bet with a jack. Folds one to a really big one." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jc 7h 3d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "9s", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

/** Top set in a four-bet pot, against pairs that hate this flop. */
export const acesFourBet: Spot = {
  id: "bet-sizing.aa-four-bet-flop",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Ad Ah",
  villains: {
    BTN: { type: "rec", notes: "Never lets a big pair go before the flop. Hates seeing an ace." },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO raise 250, BTN call",
    flop: { cards: "As 9c 2d", acts: "" },
  },
};

/** Recurring spot 2, after the check-raise. $620 behind. */
export const comboDrawTurn: Spot = {
  id: "bet-sizing.qt-combo-turn",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "Qs Ts",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets when checked to. Calls a raise with a jack, then gets unhappy by the river.",
    },
  },
  line: {
    pre: "CO raise 20, BTN call",
    flop: { cards: "Js 9s 2c", acts: "CO check, BTN bet 20, CO raise 160, BTN call" },
    turn: { card: "3d", acts: "" },
  },
};

export const comboDrawDeep = vary(comboDrawTurn, {
  id: "bet-sizing.qt-combo-turn-1400",
  stack: 1400,
});

export const ninesTurn = vary(comboDrawTurn, {
  id: "bet-sizing.99-set-turn",
  cards: "9c 9d",
});

/** Recurring spot 8: a middling flush, and two groups that pay different prices. */
export const eightSevenHearts: Spot = {
  id: "bet-sizing.87-hearts-river",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "8h 7h",
  villains: {
    CO: {
      type: "rec",
      notes: "Loose: calls a re-raise with any pair and most suited aces. Raises sets on the flop.",
    },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "5h 4c 2h", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "4d", acts: "CO check, BTN bet 95, CO call" },
    river: { card: "6h", acts: "CO check" },
  },
};

export const nutHeartsRiver = vary(eightSevenHearts, {
  id: "bet-sizing.ak-hearts-river",
  cards: "Ah Kh",
});

export const queenJackRiver = vary(eightSevenHearts, {
  id: "bet-sizing.qj-nothing-river",
  cards: "Qs Js",
});

export const eightSevenNit = vary(eightSevenHearts, {
  id: "bet-sizing.87-hearts-river-nit",
  villains: {
    CO: {
      type: "nit",
      notes: "Opens tight, calls a re-raise with big pairs and ace-king, and that's the list.",
    },
  },
});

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
  villains: {
    BB: {
      type: "rec",
      notes:
        "Raises the flop with two pair, sets and straights: three times tonight. Called $140 on a turn last week with a bare flush draw.",
    },
  },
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
  stack: 300,
  hero: "BTN",
  cards: "As Ks",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Paid $80 on a river last week with a jack. Twice since then has let one pair go to $140 or so, once a queen, face up.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 7s 6h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "4s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};

export const nutFlushMissed = vary(nutFlush, {
  id: "bet-sizing.ak-one-spade",
  cards: "As Kd",
});

export const nutFlushReg = vary(nutFlush, {
  id: "bet-sizing.ak-nut-flush-reg",
  villains: {
    BB: {
      type: "reg",
      notes: "Has played with you for a year and talks about your bet sizes. Accurately.",
    },
  },
});

export const nutFlushStation = vary(nutFlush, {
  id: "bet-sizing.ak-nut-flush-station",
  villains: {
    BB: { type: "station", notes: "Called an all in with second pair on Friday. Was right, too." },
  },
});

/** The nuts on a board where everybody hurries. */
export const floppedNuts: Spot = {
  id: "bet-sizing.jt-flopped-nuts",
  stack: 300,
  hero: "BTN",
  cards: "Jd Td",
  villains: {
    CO: {
      type: "rec",
      notes:
        "On wet boards tonight: raised a $20 bet with a set and a $25 one with two pair. Just called $70 with another set.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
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

/** The flop nobody hurries on, with nothing and then with a good ace. */
export const jackTenDryAce: Spot = {
  id: "bet-sizing.jt-dry-ace",
  hero: "BTN",
  cards: "Js Ts",
  villains: {
    BB: { type: "rec", notes: "Calls raises with anything pretty. Never folds an ace." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ad 7s 2h", acts: "BB check" },
  },
};

export const aceQueenDryAce = vary(jackTenDryAce, {
  id: "bet-sizing.aq-dry-ace-button",
  cards: "Ah Qc",
});

/** A set and a blank turn: queens and hearts that aren't going anywhere. */
export const setBlankTurn: Spot = {
  id: "bet-sizing.66-blank-turn",
  stack: 300,
  hero: "BTN",
  cards: "6s 6c",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Raises sets and two pair early. Paid $70 on a turn tonight with queen-nine, and $80 on another with a bare flush draw.",
    },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Qh 6h 4d", acts: "BB check, BTN bet 12, BB call" },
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
    BB: { type: "nit", notes: "Folded king-queen face up on a queen-high board to a $70 bet." },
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
        "Bets the river the moment a flush gets there for them. Has faced two big river bets tonight with top pair and folded both, once to $550.",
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
    BB: {
      type: "rec",
      notes:
        "Pays one more bet with a jack, folds one to a really big one. Raises most big hands on the turn.",
    },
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
  stack: 300,
  hero: "CO",
  cards: "Ad Ah",
  villains: {
    BTN: { type: "rec", notes: "Never lets a big pair go before the flop. Hates seeing an ace." },
  },
  line: {
    pre: "CO raise 10, BTN raise 30, CO raise 90, BTN call",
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
      notes:
        "Bets when checked to. Tonight they've called three flop raises with one pair, then folded it every time to a bet of the pot or more: once on the turn, twice on the river.",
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

/** The same hand on an ordinary night: $200 stacks, and one bet left after the raise. */
export const comboDrawHome = vary(comboDrawTurn, {
  id: "bet-sizing.qt-combo-turn-200",
  blinds: [1, 2],
  stack: 200,
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Js 9s 2c", acts: "CO check, BTN bet 10, CO raise 60, BTN call" },
    turn: { card: "3d", acts: "" },
  },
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
      notes:
        "Loose: calls a re-raise with any pair and most suited aces. Raises sets on the flop. Paid $260 with tens and $250 with eights on ugly rivers last month, and folded jacks to $500.",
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

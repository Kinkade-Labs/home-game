/**
 * Habits a live player would recognise, one test each: what people won't fold, what a big bet does
 * to them, when a big hand hurries, what a short stack pushes. Shares are over the hands they'd
 * have there, as `rangeAfter` says, or over a named group of hands.
 */
import { describe, expect, test } from "bun:test";
import type { Card, LogEvent } from "@home-game/dealer";
import { type Choice, makeProfile, policy, rangeAfter } from "../../src/bots";
import { boardTable, indexOf, PART } from "../../src/bots/board";
import { HandLog } from "../../src/bots/situation";
import { PLAYER_TYPES } from "../../src/players";
import { liveCombos } from "../../src/poker";
import { playSpot, seatId } from "../../src/spot";
import type { PlayerType, Position, SpotLine } from "../../src/spot/types";

interface At {
  hero?: Position;
  /** Whose decision it is. */
  who?: Position;
  line: SpotLine;
  stack?: number;
  theirs?: number;
  players?: number;
}

/** A hand up to somebody's decision: BB against the button at $1/$2 unless it says. */
function facing({ hero = "BTN", who = "BB", line, stack = 200, theirs, players = 6 }: At) {
  const used = JSON.stringify(line);
  const cards = ["2c", "3d", "5s", "6c", "9s"].filter((c) => !used.includes(c)).slice(0, 2);
  const played = playSpot({
    spot: {
      id: "test.habits",
      hero,
      cards: cards.join(" "),
      stack,
      players,
      villains: { [who]: { type: "rec", ...(theirs ? { stack: theirs } : {}) } },
      line,
    },
  });
  const log: LogEvent[] = played.frames.flatMap((f) => f.events);
  const hand = new HandLog();
  for (const event of log) hand.apply(event);
  const player = seatId(who, hero);
  return { situation: hand.situation(player), log, player };
}

const sum = (choices: readonly Choice[], act: Choice["act"]) =>
  choices.reduce((total, c) => total + (c.act === act ? c.p : 0), 0);

/** How often this kind of player does it with these hands, or with everything they have. */
function often(at: At, type: PlayerType, act: Choice["act"], hands?: string, seed = 0): number {
  const { situation, log, player } = facing(at);
  const profile = makeProfile({ type, seed });
  const combos = hands
    ? liveCombos(hands, situation.board)
    : rangeAfter({ profile, player, log }).combos;
  let total = 0;
  let did = 0;
  for (const { cards, weight } of combos) {
    total += weight;
    did += weight * sum(policy(situation, [...cards] as Card[], profile), act);
  }
  return did / total;
}

/** The average bet with these hands, as a share of the pot. */
function size(at: At, type: PlayerType, hands: string): number {
  const { situation: s } = facing(at);
  let total = 0;
  let all = 0;
  for (const { cards, weight } of liveCombos(hands, s.board)) {
    for (const c of policy(s, [...cards] as Card[], makeProfile({ type }))) {
      if (c.act !== "bet" || c.to === undefined) continue;
      total += weight * c.p;
      all += (weight * c.p * c.to) / s.pot;
    }
  }
  return all / total;
}

const PRE = "BTN raise 10, BB call";
const flop = (cards: string, acts: string): SpotLine => ({ pre: PRE, flop: { cards, acts } });
const turn = (cards: string, card: string, acts: string): SpotLine => ({
  ...flop(cards, "BB check, BTN bet 15, BB call"),
  turn: { card, acts },
});
/** Q-8-4-2-6, two bets called, and one more: $119 in the middle. */
const river = (bet: string): At => ({
  stack: 400,
  line: {
    pre: PRE,
    flop: { cards: "Qc 8d 4h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "6c", acts: `BB check, BTN ${bet}` },
  },
});
const ORDINARY: PlayerType[] = ["nit", "reg", "rec", "unknown"];

describe("big hands don't fold to one bet", () => {
  test("a full house or a set calls a turn shove, whoever holds it", () => {
    const full: At = { line: turn("Jc 7d 2h", "7s", "BB check, BTN allin") };
    const set: At = { line: turn("Qc 8d 4h", "2s", "BB check, BTN allin") };
    for (const type of PLAYER_TYPES) {
      for (let seed = 0; seed < 8; seed++) {
        expect(often(full, type, "fold", "22", seed)).toBeLessThan(0.01);
        expect(often(set, type, "fold", "44", seed)).toBeLessThan(0.01);
      }
      expect(often(full, type, "fold", "87s")).toBeLessThan(0.06);
      expect(often(river("allin"), type, "fold", "44")).toBeLessThan(0.06);
    }
  });

  test("any made straight or better stays for any one bet, unless one hand in ten beats it", () => {
    const boards = ["Qc 8d 4h 2s", "9s 8s 5d 5c", "Jh Th 4c Jd", "Ks 7s 2s 3d", "9h 8d 6c Kc"];
    for (const cards of boards) {
      const at: At = {
        line: turn(cards.slice(0, 8), cards.slice(9), "BB check, BTN allin"),
      };
      const { situation } = facing(at);
      const table = boardTable(situation.board);
      for (const { cards: hand } of liveCombos("any", situation.board)) {
        const i = indexOf(hand);
        if ((table.part[i] as number) < PART.straight || (table.beaten[i] as number) > 0.1)
          continue;
        for (const type of PLAYER_TYPES) {
          const fold = sum(policy(situation, [...hand] as Card[], makeProfile({ type })), "fold");
          expect(fold).toBeLessThan(0.12);
        }
      }
    }
  });

  test("a set does fold sometimes when four to a flush is out there", () => {
    const at: At = {
      stack: 300,
      line: {
        pre: PRE,
        flop: { cards: "Kh 8h 3c", acts: "BB check, BTN bet 14, BB call" },
        turn: { card: "2h", acts: "BB check, BTN bet 25, BB call" },
        river: { card: "9h", acts: "BB check, BTN bet 90" },
      },
    };
    expect(often(at, "nit", "fold", "88")).toBeGreaterThan(0.6);
  });
});

describe("a nit is careful, not broken", () => {
  test("top pair stands a normal second bet and gives up to a big third", () => {
    const second: At = { line: turn("Qc 8d 4h", "2s", "BB check, BTN bet 34") };
    expect(often(second, "nit", "fold", "AQ, KQ, QJ")).toBeLessThan(0.25);
    expect(often(river("bet 60"), "nit", "fold", "AQ, KQ")).toBeLessThan(0.45);
    expect(often(river("bet 190"), "nit", "fold", "AQ, KQ")).toBeGreaterThan(0.85);
    // Second pair doesn't stay, and that's still the nit.
    expect(often(second, "nit", "fold", "A8, 98s")).toBeGreaterThan(0.6);
  });

  test("lets most late opens go to a re-raise, but not three in four", () => {
    const at: At = { hero: "BTN", who: "CO", line: { pre: "CO raise 10, BTN raise 30" } };
    const folds = often(at, "nit", "fold");
    expect(folds).toBeGreaterThan(0.48);
    expect(folds).toBeLessThan(0.66);
  });
});

describe("the price", () => {
  test("past the pot, one pair gives up faster than the bet grows", () => {
    const pays = (type: PlayerType, bet: number) =>
      bet * often(river(`bet ${bet}`), type, "call", "AQ, KQ, QJ, QT");
    for (const type of ORDINARY) expect(pays(type, 190)).toBeLessThan(pays(type, 119));
    // Not these two: with a real pair they'd rather see it.
    for (const type of ["station", "whale"] as const)
      expect(pays(type, 190)).toBeGreaterThan(pays(type, 119));
  });

  test("nobody stacks off six hundred blinds with top pair into a $51 pot", () => {
    const at: At = { stack: 1200, line: turn("Qc 8d 4h", "2s", "BB check, BTN allin") };
    for (const type of ORDINARY) expect(often(at, type, "fold", "AQ, KQ")).toBeGreaterThan(0.85);
    for (const type of PLAYER_TYPES) expect(often(at, type, "fold", "88, 44")).toBeLessThan(0.06);
  });

  test("stations and whales pay with pairs, not with nothing", () => {
    for (const type of ["station", "whale"] as const) {
      expect(often(river("bet 119"), type, "call", "KQ, QJ")).toBeGreaterThan(0.9);
      expect(often(river("allin"), type, "fold", "98s, A8")).toBeGreaterThan(0.5);
      expect(often(river("bet 119"), type, "fold", "T9s, 97s")).toBeGreaterThan(0.98);
    }
  });

  test("a hundred dollars is a hundred dollars to a rec, whatever share of the pot it is", () => {
    // Two-thirds of the pot each time.
    const bet = (blinds: number): At => ({
      stack: 100 * blinds,
      line: {
        pre: `BTN raise ${5 * blinds}, BB call`,
        flop: { cards: "Qc 8d 4h", acts: `BB check, BTN bet ${7 * blinds}, BB call` },
        turn: { card: "2s", acts: `BB check, BTN bet ${16 * blinds}` },
      },
    });
    const small = often(bet(2), "rec", "fold", "A8, 98s");
    const big = often(bet(8), "rec", "fold", "A8, 98s");
    expect(big).toBeGreaterThan(small + 0.05);
    expect(often(bet(8), "station", "fold", "A8, 98s")).toBeLessThan(0.2);
  });
});

describe("big hands hurry when the board can move", () => {
  const set = (cards: string, hands: string): [At, string] => [
    { line: flop(cards, "BB check, BTN bet 14") },
    hands,
  ];
  const [still, stillSets] = set("As 7d 2c", "77, 22");
  const [moves, movingSets] = set("Th 8h 4c", "88, 44");

  test("everybody raises sets less on A-7-2 than on T-8-4 with two hearts", () => {
    for (const type of PLAYER_TYPES) {
      const slow = often(still, type, "raise", stillSets);
      const fast = often(moves, type, "raise", movingSets);
      expect(fast).toBeGreaterThan(slow + (type === "maniac" || type === "whale" ? 0.1 : 0.18));
    }
  });
  test("a rec nearly always gets it in on the wet one and waits more often than not on the dry", () => {
    expect(often(moves, "rec", "raise", movingSets)).toBeGreaterThan(0.75);
    expect(often(still, "rec", "raise", stillSets)).toBeLessThan(0.5);
  });
});

describe("the size of a bet", () => {
  const spots: At[] = [
    { hero: "BB", who: "BTN", line: flop("Th 8h 4c", "BB check") },
    { hero: "BB", who: "BTN", line: turn("Th 8h 4c", "2s", "BB check") },
  ];
  /** How much bigger the good ones are. */
  const tell = (type: PlayerType) => {
    const each = spots.map(
      (s) => size(s, type, "88, 44, AA, KK, AT") / size(s, type, "AK, QJ, 99"),
    );
    return each.reduce((a, b) => a + b, 0) / each.length;
  };
  test("leans the way the hand does: a lot for recs, nits and stations, hardly for regs and maniacs", () => {
    for (const type of ["rec", "nit", "station", "unknown"] as const)
      expect(tell(type)).toBeGreaterThan(1.3);
    for (const type of ["reg", "maniac"] as const) {
      expect(tell(type)).toBeGreaterThan(0.9);
      expect(tell(type)).toBeLessThan(1.15);
    }
    expect(tell("whale")).toBeLessThan(tell("station"));
  });
  test("so a rec's big bet is a much better hand than a small one", () => {
    const strong = (bet: number) => {
      const at: At = { hero: "BB", who: "BTN", line: flop("Th 8h 4c", `BB check, BTN bet ${bet}`) };
      const { log, player, situation } = facing({ ...at });
      const table = boardTable(situation.board);
      const { combos } = rangeAfter({ profile: makeProfile({ type: "rec" }), player, log });
      let good = 0;
      let all = 0;
      for (const { cards, weight } of combos) {
        all += weight;
        if ((table.part[indexOf(cards)] as number) >= PART.bigPair) good += weight;
      }
      return good / all;
    };
    expect(strong(21)).toBeGreaterThan(1.8 * strong(7));
  });
});

describe("a short stack", () => {
  const shove = (type: PlayerType, theirs: number) =>
    often(
      {
        hero: "HJ",
        who: "SB",
        theirs,
        line: { pre: "HJ raise 10, CO fold, BTN fold" },
      },
      type,
      "raise",
    );
  test("with $45 pushes what preflop.short-jam says: a nit 5%, a rec 9%, a maniac 1 in 4", () => {
    expect(shove("nit", 45)).toBeGreaterThan(0.035);
    expect(shove("nit", 45)).toBeLessThan(0.065);
    expect(shove("rec", 45)).toBeGreaterThan(0.075);
    expect(shove("rec", 45)).toBeLessThan(0.11);
    expect(shove("maniac", 45)).toBeGreaterThan(0.2);
    expect(shove("rec", 200)).toBeLessThan(0.04);
  });
  test("and it's all of it", () => {
    const { situation } = facing({
      hero: "HJ",
      who: "SB",
      theirs: 45,
      line: { pre: "HJ raise 10, CO fold, BTN fold" },
    });
    for (const type of PLAYER_TYPES) {
      const raises = policy(situation, "8h 8c", makeProfile({ type })).filter(
        (c) => c.act === "raise",
      );
      for (const c of raises) expect(c.to).toBe(4_500);
    }
  });
  test("faces what it has left, not the whole of a bigger stack's shove", () => {
    const at = (bet: string): At => ({
      theirs: 80,
      line: flop("Td 7c 3s", `BB check, BTN ${bet}`),
    });
    for (const type of PLAYER_TYPES) {
      const all = often(at("allin"), type, "fold", "JT, A7, 99, KQ");
      expect(all).toBeCloseTo(often(at("bet 70"), type, "fold", "JT, A7, 99, KQ"), 2);
    }
  });
  test("puts the rest in with a ten when a nit would only have a set", () => {
    // $80 to start: bets $10 on T-6-4, gets raised to $30, and has $42 more.
    const at: At = {
      hero: "BB",
      who: "CO",
      theirs: 80,
      line: {
        pre: "CO raise 8, BTN fold, SB fold, BB call",
        flop: { cards: "Ts 6s 4d", acts: "BB check, CO bet 10, BB raise 30" },
      },
    };
    expect(often(at, "rec", "raise", "KT, QT")).toBeGreaterThan(0.2);
    expect(often(at, "nit", "raise", "KT, QT")).toBeLessThan(0.1);
  });
  test("doesn't let a pair go after the flop", () => {
    const at = (theirs: number): At => ({
      theirs,
      line: flop("Td 7c 3s", "BB check, BTN bet 21"),
    });
    for (const type of PLAYER_TYPES) {
      const pairs = "55, 66, A7, 87s";
      expect(often(at(45), type, "fold", pairs)).toBeLessThan(often(at(200), type, "fold", pairs));
    }
    expect(often(at(45), "rec", "fold", "JT, KT, A7, 88, 99")).toBeLessThan(0.05);
  });
});

describe("draws and hopes", () => {
  const draws = "JhTh, 9h7h, 7h6h, QhTh";
  const next = (card: string, bet: number): At => ({
    line: turn("Kh 8h 3c", card, `BB check, BTN bet ${bet}`),
  });
  test("a paired board makes a flush draw think about a big bet, not a small one", () => {
    expect(often(next("3d", 50), "rec", "fold", draws)).toBeGreaterThan(
      often(next("4s", 50), "rec", "fold", draws) + 0.2,
    );
    expect(often(next("3d", 20), "rec", "fold", draws)).toBeLessThan(0.1);
  });
  test("a rec looks once with ace-high and lets it go", () => {
    const once: At = { line: flop("Td 7c 3s", "BB check, BTN bet 10") };
    const twice: At = { line: turn("Td 7c 3s", "2h", "BB check, BTN bet 28") };
    expect(often(once, "rec", "call", "AK, AQ")).toBeGreaterThan(0.5);
    expect(often(twice, "rec", "fold", "AK, AQ")).toBeGreaterThan(0.75);
    // Two overcards and a backdoor flush draw peel more than two overcards.
    expect(often(once, "rec", "call", "KsQs, QdJd")).toBeGreaterThan(
      often(once, "rec", "call", "KhQh, QhJh") + 0.05,
    );
    expect(often(once, "nit", "call", "KsQs, QdJd")).toBeLessThan(0.05);
  });
});

describe("their own straddle", () => {
  /** The button makes it $15 over a $4 straddle, and it's back on the one who put it out. */
  const mine: At = {
    who: "UTG",
    line: { pre: "UTG straddle, HJ fold, CO fold, BTN raise 15, SB fold, BB fold" },
  };
  test("is defended like a big blind, and by the people who like straddling most of all", () => {
    const blind: At = { line: { pre: "BTN raise 8, SB fold" } };
    for (const type of PLAYER_TYPES) {
      const gap = often(mine, type, "fold") - often(blind, type, "fold");
      expect(Math.abs(gap)).toBeLessThan(0.08);
    }
    const folds = (type: PlayerType) => often(mine, type, "fold");
    expect(folds("nit")).toBeGreaterThan(folds("reg"));
    expect(folds("reg")).toBeGreaterThan(folds("rec"));
    expect(folds("rec")).toBeGreaterThan(folds("station"));
    expect(folds("station")).toBeGreaterThan(folds("whale"));
  });
});

test("heads-up, nobody waits for a full-table hand", () => {
  const opens = (type: PlayerType, players: number) =>
    1 -
    often(
      players === 2
        ? { hero: "BB", who: "BTN", players, line: { pre: "" } }
        : { hero: "BB", who: "UTG", players, line: { pre: "" } },
      type,
      "fold",
    );
  for (const type of PLAYER_TYPES) expect(opens(type, 2)).toBeGreaterThan(opens(type, 6));
  expect(opens("reg", 2)).toBeGreaterThan(0.68);
  expect(opens("nit", 2)).toBeLessThan(opens("reg", 2));
});

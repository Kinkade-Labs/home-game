/**
 * Stats from a hand-built log: three hands of three players, one a bomb pot, with table events
 * and a show between hands mixed in.
 *
 * Hand 1: a (button), b (small blind), c (big blind). a calls, b calls, c checks his option. Flop:
 * b bets 400, c raises to 1,200, a folds, b calls. Turn: b checks, c bets 2,000, b folds.
 * Hand 2, a bomb pot: antes of 500. a bets 1,000, b raises to 3,000, c folds, a calls. b wins.
 * Hand 3: a raises to 600, b folds, c calls. Flop: c checks, a bets 800, c folds. a shows after.
 */
import { describe, expect, test } from "bun:test";
import { cards } from "../src/cards";
import { handResult, handsOf, rates, stackHistory, statsOf } from "../src/stats";
import type { LogEvent } from "../src/table";

const start = (hand: number, modifiers: string[] = []): LogEvent => ({
  type: "hand-start",
  hand,
  game: "nlhe",
  button: "a",
  players: ["b", "c", "a"].map((player) => ({ player, stack: 50_000 })),
  boards: 1,
  modifiers,
});
const deals: LogEvent[] = ["b", "c", "a"].map((player) => ({ type: "deal", player, count: 2 }));
const street = (name: string): LogEvent => ({ type: "street", street: name });
const board = (name: string, text: string): LogEvent => ({
  type: "board",
  board: 0,
  street: name,
  cards: cards(text),
});
const blinds: LogEvent[] = [
  { type: "post", player: "b", blind: "small", amount: 100, allIn: false },
  { type: "post", player: "c", blind: "big", amount: 200, allIn: false },
];
const ante = (player: string): LogEvent => ({
  type: "post",
  player,
  blind: "ante",
  amount: 500,
  allIn: false,
});
const call = (player: string, amount: number): LogEvent => ({
  type: "call",
  player,
  amount,
  allIn: false,
});
const bet = (player: string, to: number): LogEvent => ({ type: "bet", player, to, allIn: false });
const raise = (player: string, to: number): LogEvent => ({
  type: "raise",
  player,
  to,
  allIn: false,
});
const check = (player: string): LogEvent => ({ type: "check", player });
const fold = (player: string): LogEvent => ({ type: "fold", player });
const award = (player: string, amount: number, way = "uncontested"): LogEvent => ({
  type: "award",
  player,
  amount,
  pot: 0,
  board: 0,
  way,
  hand: way === "uncontested" ? null : "Pair of aces",
});
const end = (hand: number): LogEvent => ({ type: "hand-end", hand, stacks: {} });

const HAND_1: LogEvent[] = [
  start(1),
  ...blinds,
  ...deals,
  street("Preflop"),
  call("a", 200),
  call("b", 100),
  check("c"),
  board("Flop", "2c 7d 9h"),
  street("Flop"),
  bet("b", 400),
  raise("c", 1_200),
  fold("a"),
  call("b", 800),
  board("Turn", "Js"),
  street("Turn"),
  check("b"),
  bet("c", 2_000),
  fold("b"),
  { type: "return", player: "c", amount: 2_000 },
  award("c", 3_000),
  end(1),
];

const HAND_2: LogEvent[] = [
  start(2, ["bomb-pot"]),
  ante("a"),
  ante("b"),
  ante("c"),
  ...deals,
  board("Flop", "2c 7d 9h"),
  street("Flop"),
  bet("b", 1_000),
  raise("c", 3_000),
  fold("a"),
  call("b", 2_000),
  board("Turn", "Js"),
  street("Turn"),
  check("b"),
  check("c"),
  board("River", "3s"),
  street("River"),
  check("b"),
  check("c"),
  { type: "show", player: "b", cards: cards("Ah Ad"), hands: [] },
  { type: "muck", player: "c" },
  award("b", 7_500, "hi"),
  end(2),
];

const HAND_3: LogEvent[] = [
  start(3),
  ...blinds,
  ...deals,
  street("Preflop"),
  raise("a", 600),
  fold("b"),
  call("c", 400),
  board("Flop", "2c 7d 9h"),
  street("Flop"),
  check("c"),
  bet("a", 800),
  fold("c"),
  { type: "return", player: "a", amount: 800 },
  award("a", 1_300),
  end(3),
];

const SHOW_AFTER: LogEvent = { type: "show", player: "a", cards: cards("7c 2d"), hands: [] };

const LOG: LogEvent[] = [
  { type: "sit", player: "a", seat: 0, buyIn: 50_000 },
  ...HAND_1,
  ...HAND_2,
  ...HAND_3,
  { type: "reaction", from: "b", to: "a", kind: "rat" },
  SHOW_AFTER,
  { type: "rebuy-request", player: "c", amount: 10_000 },
];

describe("hands from the log", () => {
  test("the log splits into its hands; table events are left out", () => {
    const hands = handsOf(LOG);
    expect(hands.map((h) => [h.number, h.modifiers])).toEqual([
      [1, []],
      [2, ["bomb-pot"]],
      [3, []],
    ]);
    expect(hands[0]?.events).toEqual(HAND_1 as never);
    expect(hands[1]?.events).toEqual(HAND_2 as never);
  });

  test("a show after hand-end belongs to the hand that just ended", () => {
    const hands = handsOf(LOG);
    expect(hands[2]?.events).toEqual([...HAND_3, SHOW_AFTER] as never);
    expect(hands[2]?.events.at(-1)).toEqual(SHOW_AFTER as never);
  });

  test("a hand's result: the pot, what each player won, and each player's net", () => {
    const [one, two, three] = handsOf(LOG).map(handResult);
    expect(one).toEqual({
      number: 1,
      game: "nlhe",
      modifiers: [],
      pot: 3_000,
      won: { c: 3_000 },
      net: { a: -200, b: -1_400, c: 1_600 },
      showdown: false,
    });
    expect(two).toMatchObject({
      pot: 7_500,
      won: { b: 7_500 },
      net: { a: -500, b: 4_000, c: -3_500 },
      showdown: true,
    });
    expect(three).toMatchObject({
      pot: 1_300,
      won: { a: 1_300 },
      net: { a: 700, b: -100, c: -600 },
      showdown: false,
    });
  });
});

describe("player stats", () => {
  const stats = statsOf(LOG);

  test("VPIP counts calls and raises in the first round, not blinds; checking the option isn't VPIP; bomb pots are left out", () => {
    // Hand 1: a and b called (VPIP); c only posted and checked. Hand 3: a raised and c called; b
    // only posted. Hand 2 is a bomb pot: not counted either way.
    expect(stats.a).toMatchObject({ hands: 3, choiceHands: 2, vpipHands: 2 });
    expect(stats.b).toMatchObject({ hands: 3, choiceHands: 2, vpipHands: 1 });
    expect(stats.c).toMatchObject({ hands: 3, choiceHands: 2, vpipHands: 1 });
  });

  test("PFR counts only raises in the first round", () => {
    expect(stats.a?.pfrHands).toBe(1);
    expect(stats.b?.pfrHands).toBe(0);
    expect(stats.c?.pfrHands).toBe(0);
  });

  test("aggression is bets and raises per call, over every round", () => {
    expect(stats.a).toMatchObject({ betsAndRaises: 2, calls: 1 });
    expect(stats.b).toMatchObject({ betsAndRaises: 2, calls: 3 });
    expect(stats.c).toMatchObject({ betsAndRaises: 3, calls: 1 });
    expect(rates(stats.a ?? ({} as never))).toEqual({
      vpip: 100,
      pfr: 50,
      aggression: 2,
      tankAverageMs: null,
    });
    expect(rates(stats.b ?? ({} as never))).toEqual({
      vpip: 50,
      pfr: 0,
      aggression: 0.7,
      tankAverageMs: null,
    });
    expect(rates(stats.c ?? ({} as never))).toEqual({
      vpip: 50,
      pfr: 0,
      aggression: 3,
      tankAverageMs: null,
    });
  });

  test("total bet includes blinds and antes and leaves out bets handed back", () => {
    // a: 200 + 500 + 600 (the 800 bet came back). b: 1,400 + 3,500 + 100. c: 1,400 + 3,500 + 600.
    expect(stats.a?.totalBet).toBe(1_300);
    expect(stats.b?.totalBet).toBe(5_000);
    expect(stats.c?.totalBet).toBe(5_500);
  });

  test("hands won", () => {
    expect([stats.a?.handsWon, stats.b?.handsWon, stats.c?.handsWon]).toEqual([1, 1, 1]);
  });

  test("with no calls, aggression is null", () => {
    const only = statsOf(HAND_3.filter((e) => e.type !== "call"));
    expect(rates(only.a ?? ({} as never)).aggression).toBeNull();
  });
});

test("a stack hand by hand: what was bought since the last one, and only hands dealt", () => {
  const hand = (n: number, stacks: Record<string, number>): LogEvent => ({
    type: "hand-start",
    hand: n,
    game: "nlhe",
    button: "a",
    players: Object.entries(stacks).map(([player, stack]) => ({ player, stack })),
    boards: 1,
    modifiers: [],
  });
  const log: LogEvent[] = [
    { type: "sit", player: "a", seat: 0, buyIn: 20_000 },
    hand(1, { a: 20_000, b: 20_000 }),
    { type: "rebuy", player: "a", amount: 5_000, approvedBy: "a" },
    { type: "rebuy", player: "b", amount: 9_000, approvedBy: "a" },
    hand(2, { a: 21_000, b: 33_000 }),
    hand(3, { b: 33_000 }),
    { type: "stand", player: "a", stack: 21_000 },
    { type: "sit", player: "a", seat: 2, buyIn: 10_000 },
    hand(4, { a: 10_000, b: 33_000 }),
  ];
  expect(stackHistory(log, "a")).toEqual([
    { hand: 1, stack: 20_000, bought: 0 },
    { hand: 2, stack: 21_000, bought: 5_000 },
    { hand: 4, stack: 10_000, bought: 10_000 },
  ]);
  expect(stackHistory(log, "nobody")).toEqual([]);
});

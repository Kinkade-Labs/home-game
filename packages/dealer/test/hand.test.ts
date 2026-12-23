/**
 * The dealer, hand by hand: hand-written scenarios with stacked decks and known answers. Random
 * play is the conformance suite's job; these pin down the rules one at a time.
 */
import { describe, expect, test } from "bun:test";
import { cards } from "../src/cards";
import { DealerError, pots, showCards, split } from "../src/hand";
import { NLHE } from "../src/rules/nlhe";
import type { GameType } from "../src/rules/types";
import { handView } from "../src/view";
import { Play, twoBoards } from "./helpers";

const DEEP = 10_000;

const PLHE: GameType = {
  ...NLHE,
  id: "plhe",
  name: "Pot-limit Hold'em",
  short: "PLHE",
  betting: "pot-limit",
};

const LHE: GameType = {
  ...NLHE,
  id: "lhe",
  name: "Limit Hold'em",
  short: "LHE",
  betting: "fixed-limit",
  steps: [
    { kind: "bet", street: "Preflop", size: "small" },
    { kind: "deal-board", street: "Flop", cards: 3 },
    { kind: "bet", street: "Flop", size: "small" },
    { kind: "deal-board", street: "Turn", cards: 1 },
    { kind: "bet", street: "Turn", size: "big" },
    { kind: "deal-board", street: "River", cards: 1 },
    { kind: "bet", street: "River", size: "big" },
  ],
};

const four = (stacks: number[] = [DEEP, DEEP, DEEP, DEEP]): [string, number][] =>
  ["ann", "bob", "cal", "dee"].map((id, i) => [id, stacks[i] ?? DEEP]);
const three = (stacks: number[] = [DEEP, DEEP, DEEP]): [string, number][] =>
  ["ann", "bob", "cal"].map((id, i) => [id, stacks[i] ?? DEEP]);
const two = (stacks: number[] = [DEEP, DEEP]): [string, number][] =>
  ["ann", "bob"].map((id, i) => [id, stacks[i] ?? DEEP]);

describe("blinds and the order of play", () => {
  test("with 3+ players the seat after the button posts the small blind, the next the big, and the next acts first", () => {
    const hand = new Play({ players: four(), button: "ann" });
    expect(hand.of("post")).toEqual([
      { type: "post", player: "bob", blind: "small", amount: 100, allIn: false },
      { type: "post", player: "cal", blind: "big", amount: 200, allIn: false },
    ]);
    expect(hand.toAct).toBe("dee");
    hand.call("dee");
    hand.call("ann");
    hand.call("bob");
    hand.check("cal");
    // After the flop, the first player left of the button acts first.
    expect(hand.state.street).toBe("Flop");
    expect(hand.toAct).toBe("bob");
  });

  test("the blinds follow the button", () => {
    const hand = new Play({ players: four(), button: "cal" });
    expect(hand.of("post").map((p) => [p.player, p.blind])).toEqual([
      ["dee", "small"],
      ["ann", "big"],
    ]);
    expect(hand.toAct).toBe("bob");
  });

  test("three-handed, the button acts first preflop", () => {
    const hand = new Play({ players: three(), button: "ann" });
    expect(hand.toAct).toBe("ann");
  });

  test("heads-up the button posts the small blind and acts first preflop, last after the flop", () => {
    const hand = new Play({ players: two(), button: "ann" });
    expect(hand.of("post").map((p) => [p.player, p.blind, p.amount])).toEqual([
      ["ann", "small", 100],
      ["bob", "big", 200],
    ]);
    expect(hand.toAct).toBe("ann");
    hand.call("ann");
    expect(hand.toAct).toBe("bob");
    hand.check("bob");
    expect(hand.state.street).toBe("Flop");
    expect(hand.toAct).toBe("bob");
    hand.check("bob");
    expect(hand.toAct).toBe("ann");
    hand.check("ann");
    expect(hand.state.street).toBe("Turn");
    expect(hand.toAct).toBe("bob");
  });

  test("the big blind gets the option when everyone limps", () => {
    const hand = new Play({ players: three(), button: "ann" });
    hand.call("ann");
    hand.call("bob");
    expect(hand.toAct).toBe("cal");
    expect(hand.options).toMatchObject({ canCheck: true, toCall: 0, canRaise: true, minTo: 400 });
    hand.raise("cal", 600);
    expect(hand.state.street).toBe("Preflop");
    expect(hand.toAct).toBe("ann");
  });

  test("the big blind checking the option ends the round", () => {
    const hand = new Play({ players: three(), button: "ann" });
    hand.call("ann");
    hand.call("bob");
    hand.check("cal");
    expect(hand.state.street).toBe("Flop");
    expect(hand.of("board")).toHaveLength(1);
  });
});

describe("bet sizes", () => {
  test("the smallest bet is the big blind", () => {
    const hand = new Play({ players: two(), button: "ann" });
    hand.call("ann");
    hand.check("bob");
    expect(hand.options).toMatchObject({ opening: true, minTo: 200, canCheck: true });
    expect(() => hand.bet("bob", 150)).toThrow(DealerError);
    hand.bet("bob", 200);
    expect(hand.of("bet")).toEqual([{ type: "bet", player: "bob", to: 200, allIn: false }]);
  });

  test("the smallest raise is the size of the last raise (2, raise to 6: next is at least 10)", () => {
    const hand = new Play({
      players: four(),
      button: "ann",
      stakes: { smallBlind: 1, bigBlind: 2, ante: 0 },
    });
    expect(hand.options.minTo).toBe(4);
    hand.raise("dee", 6);
    expect(hand.options.minTo).toBe(10);
    expect(() => hand.raise("ann", 9)).toThrow(DealerError);
    hand.raise("ann", 10);
    expect(hand.options.minTo).toBe(14);
    hand.raise("bob", 20);
    expect(hand.options.minTo).toBe(30);
  });

  test("in no-limit the most is all-in", () => {
    const hand = new Play({ players: three([DEEP, 3_000, DEEP]), button: "ann" });
    hand.call("ann");
    expect(hand.options).toMatchObject({ maxTo: 3_000, allInTo: 3_000 });
    expect(() => hand.raise("bob", 3_001)).toThrow(DealerError);
    hand.raise("bob", 3_000);
    expect(hand.of("raise").at(-1)).toEqual({
      type: "raise",
      player: "bob",
      to: 3_000,
      allIn: true,
    });
  });

  test("an all-in for less than a full raise doesn't reopen raising for players who already acted", () => {
    const hand = new Play({ players: three([DEEP, DEEP, 900]), button: "ann" });
    hand.raise("ann", 600); // a raise of 400
    hand.call("bob");
    hand.raise("cal", 900); // all-in: only 300 more
    expect(hand.toAct).toBe("ann");
    expect(hand.options).toMatchObject({ canRaise: false, toCall: 300 });
    expect(() => hand.raise("ann", 1_300)).toThrow(DealerError);
    hand.call("ann");
    expect(hand.options).toMatchObject({ player: "bob", canRaise: false, toCall: 300 });
    hand.call("bob");
    expect(hand.state.street).toBe("Flop");
  });

  test("an all-in for less than a full raise does reopen raising for players who haven't acted", () => {
    const hand = new Play({ players: four([900, DEEP, DEEP, DEEP]), button: "ann" });
    hand.raise("dee", 600); // a raise of 400
    hand.raise("ann", 900); // all-in, 300 more
    // The blinds haven't acted yet (posting isn't acting): they may raise, by a full raise.
    expect(hand.options).toMatchObject({ player: "bob", canRaise: true, minTo: 1_300 });
    hand.call("bob");
    expect(hand.options).toMatchObject({ player: "cal", canRaise: true, minTo: 1_300 });
    hand.fold("cal");
    // Back to the original raiser: call or fold only.
    expect(hand.options).toMatchObject({ player: "dee", canRaise: false, toCall: 300 });
  });

  test("a full raise after a short all-in reopens raising for everyone", () => {
    const hand = new Play({ players: four([900, DEEP, DEEP, DEEP]), button: "ann" });
    hand.raise("dee", 600);
    hand.raise("ann", 900);
    hand.raise("bob", 1_300);
    hand.fold("cal");
    expect(hand.options).toMatchObject({ player: "dee", canRaise: true, minTo: 1_700 });
  });

  test("pot-limit: with blinds 1/2 the first to act may raise to 7", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      game: PLHE,
      stakes: { smallBlind: 1, bigBlind: 2, ante: 0 },
    });
    expect(hand.options).toMatchObject({ player: "ann", minTo: 4, maxTo: 7 });
    expect(() => hand.raise("ann", 8)).toThrow(DealerError);
    hand.raise("ann", 7);
    // The small blind: call 6 makes the pot 16, then raise 16: to 23.
    expect(hand.options).toMatchObject({ player: "bob", toCall: 6, maxTo: 23 });
    hand.raise("bob", 23);
    // The big blind: call 21 makes the pot 53, then raise 53: to 76.
    expect(hand.options).toMatchObject({ player: "cal", toCall: 21, maxTo: 76 });
  });

  test("pot-limit: facing a pot-sized bet you may raise to four times it", () => {
    const hand = new Play({
      players: two(),
      button: "ann",
      game: PLHE,
      stakes: { smallBlind: 1, bigBlind: 2, ante: 0 },
    });
    hand.call("ann");
    hand.check("bob");
    expect(hand.options).toMatchObject({ player: "bob", opening: true, minTo: 2, maxTo: 4 });
    hand.bet("bob", 4);
    expect(hand.options).toMatchObject({ player: "ann", toCall: 4, maxTo: 16 });
  });

  test("pot-limit: the most is still capped by the stack", () => {
    const hand = new Play({
      players: three([5, DEEP, DEEP]),
      button: "ann",
      game: PLHE,
      stakes: { smallBlind: 1, bigBlind: 2, ante: 0 },
    });
    expect(hand.options).toMatchObject({ maxTo: 5, minTo: 4 });
  });

  test("fixed-limit: bets and raises are the small bet early and the big bet late", () => {
    const hand = new Play({ players: two(), button: "ann", game: LHE });
    expect(hand.options).toMatchObject({ minTo: 400, maxTo: 400 });
    expect(() => hand.raise("ann", 500)).toThrow(DealerError);
    hand.call("ann");
    hand.check("bob");
    expect(hand.options).toMatchObject({ opening: true, minTo: 200, maxTo: 200 });
    hand.bet("bob", 200);
    expect(hand.options).toMatchObject({ minTo: 400, maxTo: 400 });
    hand.call("ann");
    expect(hand.state.street).toBe("Turn");
    expect(hand.options).toMatchObject({ opening: true, minTo: 400, maxTo: 400 });
    hand.bet("bob", 400);
    expect(hand.options).toMatchObject({ minTo: 800, maxTo: 800 });
  });

  test("fixed-limit: betting is capped at four bets (the big blind counts as the first)", () => {
    const hand = new Play({ players: four(), button: "ann", game: LHE });
    hand.raise("dee", 400); // 2 bets
    hand.raise("ann", 600); // 3
    hand.raise("bob", 800); // 4: capped
    expect(hand.options).toMatchObject({ player: "cal", canRaise: false, toCall: 600 });
    expect(() => hand.raise("cal", 1_000)).toThrow(DealerError);
    hand.call("cal");
    expect(hand.options).toMatchObject({ player: "dee", canRaise: false });
  });

  test("fixed-limit: after the flop the cap is a bet and three raises", () => {
    const hand = new Play({ players: two(), button: "ann", game: LHE });
    hand.call("ann");
    hand.check("bob");
    hand.bet("bob", 200);
    hand.raise("ann", 400);
    hand.raise("bob", 600);
    hand.raise("ann", 800);
    expect(hand.options).toMatchObject({ player: "bob", canRaise: false, toCall: 200 });
  });
});

describe("chips back and short stacks", () => {
  test("a bet nobody calls is handed back, and the winner takes the pot without showing", () => {
    const hand = new Play({ players: three(), button: "ann" });
    hand.raise("ann", 600);
    hand.fold("bob");
    const events = hand.fold("cal");
    expect(events.map((e) => e.type)).toEqual(["fold", "return", "award", "hand-end"]);
    expect(hand.of("return")).toEqual([{ type: "return", player: "ann", amount: 400 }]);
    expect(hand.of("award")).toEqual([
      {
        type: "award",
        player: "ann",
        amount: 500,
        pot: 0,
        board: 0,
        way: "uncontested",
        hand: null,
      },
    ]);
    expect(hand.of("show")).toEqual([]);
    expect(hand.of("muck")).toEqual([]);
    expect(hand.stack("ann")).toBe(DEEP + 300);
    expect(hand.state.won).toEqual({ ann: 500 });
    expect(hand.state.phase).toBe("done");
  });

  test("an over-shove is handed back down to what was called", () => {
    const hand = new Play({
      players: two([DEEP, 2_000]),
      button: "ann",
      holes: { ann: "Ah Ad", bob: "Kh Kd" },
      board: "2c 7d 9h 3s Jc",
    });
    hand.raise("ann", DEEP);
    hand.call("bob");
    expect(hand.of("return")).toEqual([{ type: "return", player: "ann", amount: 8_000 }]);
    expect(hand.stack("ann")).toBe(DEEP + 2_000);
    expect(hand.stack("bob")).toBe(0);
  });

  test("a short small blind posts what it has, all-in", () => {
    const hand = new Play({ players: three([DEEP, 60, DEEP]), button: "ann" });
    expect(hand.of("post")[0]).toEqual({
      type: "post",
      player: "bob",
      blind: "small",
      amount: 60,
      allIn: true,
    });
    expect(hand.options).toMatchObject({ player: "ann", toCall: 200, minTo: 400 });
    hand.call("ann");
    expect(hand.toAct).toBe("cal");
    hand.check("cal");
    expect(pots(hand.state)).toEqual([
      { amount: 180, eligible: ["ann", "bob", "cal"] },
      { amount: 280, eligible: ["ann", "cal"] },
    ]);
  });

  test("a short big blind posts what it has, and the others still call the full big blind", () => {
    const hand = new Play({ players: three([DEEP, DEEP, 50]), button: "ann" });
    expect(hand.of("post")[1]).toEqual({
      type: "post",
      player: "cal",
      blind: "big",
      amount: 50,
      allIn: true,
    });
    expect(hand.options).toMatchObject({ player: "ann", toCall: 200, minTo: 400 });
    hand.call("ann");
    expect(hand.options).toMatchObject({ player: "bob", toCall: 100 });
    hand.call("bob");
    expect(hand.state.street).toBe("Flop");
    expect(pots(hand.state)).toEqual([
      { amount: 150, eligible: ["ann", "bob", "cal"] },
      { amount: 300, eligible: ["ann", "bob"] },
    ]);
  });

  test("heads-up, a big blind all-in for less than the small blind needs no action: the hand runs out", () => {
    const hand = new Play({
      players: two([DEEP, 50]),
      button: "ann",
      holes: { ann: "Ah Ad", bob: "Kh Kd" },
      board: "2c 7d 9h 3s Jc",
    });
    expect(hand.state.phase).toBe("done");
    expect(hand.of("return")).toEqual([{ type: "return", player: "ann", amount: 50 }]);
    expect(hand.of("award").map((a) => [a.player, a.amount])).toEqual([["ann", 100]]);
    expect(hand.stack("ann")).toBe(DEEP + 50);
    expect(hand.stack("bob")).toBe(0);
  });

  test("three all-ins make a main pot and two side pots, each to its own winner", () => {
    const hand = new Play({
      players: four([DEEP, 1_000, 3_000, 6_000]),
      button: "ann",
      holes: { ann: "Jh Jd", bob: "Ah Ad", cal: "Kh Kd", dee: "Qh Qd" },
      board: "2c 7d 9h 3s 4c",
    });
    hand.raise("dee", 6_000);
    hand.call("ann");
    hand.call("bob");
    hand.call("cal");
    expect(hand.state.phase).toBe("done");
    expect(pots(hand.state)).toEqual([
      { amount: 4_000, eligible: ["ann", "bob", "cal", "dee"] },
      { amount: 6_000, eligible: ["ann", "cal", "dee"] },
      { amount: 6_000, eligible: ["ann", "dee"] },
    ]);
    expect(hand.of("award").map((a) => [a.player, a.amount, a.pot, a.hand])).toEqual([
      ["bob", 4_000, 0, "Pair of aces"],
      ["cal", 6_000, 1, "Pair of kings"],
      ["dee", 6_000, 2, "Pair of queens"],
    ]);
    expect(hand.state.won).toEqual({ bob: 4_000, cal: 6_000, dee: 6_000 });
    expect([hand.stack("ann"), hand.stack("bob"), hand.stack("cal"), hand.stack("dee")]).toEqual([
      4_000, 4_000, 6_000, 6_000,
    ]);
  });

  test("a folded player's chips stay in the pot", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      holes: { ann: "2c 3d", bob: "Ah Ad", cal: "Kh Kd" },
      board: "4s 7d 9h Js 5c",
    });
    hand.raise("ann", 600);
    hand.call("bob");
    hand.call("cal");
    hand.bet("bob", 1_000);
    hand.fold("cal");
    hand.call("ann");
    expect(pots(hand.state)).toEqual([{ amount: 3_800, eligible: ["ann", "bob"] }]);
    hand.checkDown();
    expect(hand.of("award").map((a) => [a.player, a.amount])).toEqual([["bob", 3_800]]);
  });

  test("a folded player's chips above the all-in go to the side pot of those still in", () => {
    const hand = new Play({ players: three([DEEP, DEEP, 500]), button: "ann" });
    hand.raise("ann", 1_000);
    hand.call("bob");
    hand.call("cal"); // all-in for 500
    hand.bet("bob", 2_000);
    hand.fold("ann");
    expect(pots(hand.state)).toEqual([
      { amount: 1_500, eligible: ["bob", "cal"] },
      { amount: 1_000, eligible: ["bob"] },
    ]);
  });
});

describe("splitting a pot", () => {
  test("a split pot's odd cent goes to the first winner left of the button", () => {
    const hand = new Play({
      players: three([1_000, 1_000, 1_000]),
      button: "ann",
      stakes: { smallBlind: 1, bigBlind: 2, ante: 0 },
      holes: { ann: "2c 3d", bob: "4s 5s", cal: "2d 3c" },
      board: "Ah Kh Qh Jh Th",
    });
    hand.call("ann");
    hand.fold("bob");
    hand.check("cal");
    hand.checkDown();
    // A pot of 5: cal (left of the button) gets 3, ann (the button) 2.
    expect(hand.of("award").map((a) => [a.player, a.amount, a.hand])).toEqual([
      ["cal", 3, "Royal flush"],
      ["ann", 2, "Royal flush"],
    ]);
    expect(hand.state.won).toEqual({ cal: 3, ann: 2 });
  });

  test("split divides as evenly as it can, the odd cents first", () => {
    expect(split(5, 2)).toEqual([3, 2]);
    expect(split(10, 3)).toEqual([4, 3, 3]);
    expect(split(7, 1)).toEqual([7]);
    expect(split(0, 2)).toEqual([0, 0]);
  });
});

describe("showing and mucking", () => {
  const RIVER = "2c 7d 9h 3s Jc";
  /** Checked to the river, then `river` plays it. */
  const toRiver = (holes: Record<string, string>, river: (hand: Play) => void) => {
    const hand = new Play({ players: three(), button: "ann", holes, board: RIVER });
    hand.call("ann");
    hand.call("bob");
    hand.check("cal");
    for (let i = 0; i < 2; i++) for (const p of ["bob", "cal", "ann"]) hand.check(p);
    expect(hand.state.street).toBe("River");
    river(hand);
    return {
      shows: hand.of("show").map((s) => s.player),
      mucks: hand.of("muck").map((s) => s.player),
      hand,
    };
  };

  test("whoever made the last bet shows first, beaten or not; a hand already beaten mucks", () => {
    const { shows, mucks, hand } = toRiver({ ann: "Qh Qd", bob: "Ah Ad", cal: "Kh Kd" }, (h) => {
      h.check("bob");
      h.bet("cal", 400);
      h.call("ann");
      h.call("bob");
    });
    // Cal bet and has to show the kings; Ann's queens are beaten; Bob's aces win.
    expect(shows).toEqual(["cal", "bob"]);
    expect(mucks).toEqual(["ann"]);
    expect(hand.of("show")[0]?.hands).toEqual([{ board: 0, way: "hi", name: "Pair of kings" }]);
  });

  test("a raise takes over as the last bet", () => {
    const { shows, mucks } = toRiver({ ann: "Ah Ad", bob: "Qh Qd", cal: "Kh Kd" }, (h) => {
      h.bet("bob", 400);
      h.fold("cal");
      h.raise("ann", 1_200);
      h.call("bob");
    });
    expect(shows).toEqual(["ann"]);
    expect(mucks).toEqual(["bob"]);
  });

  test("nobody bet the river: first to act shows first, then each hand that beats it", () => {
    const { shows, mucks } = toRiver({ ann: "Ah Ad", bob: "Qh Qd", cal: "Kh Kd" }, (h) => {
      for (const p of ["bob", "cal", "ann"]) h.check(p);
    });
    expect(shows).toEqual(["bob", "cal", "ann"]);
    expect(mucks).toEqual([]);
  });

  test("at showdown the winner shows, with the hand's name, and a loser after them mucks", () => {
    const hand = new Play({
      players: two(),
      button: "bob",
      holes: { ann: "Ah Ad", bob: "Kh Kd" },
      board: RIVER,
    });
    hand.call("bob");
    hand.checkDown();
    expect(hand.of("show")).toEqual([
      {
        type: "show",
        player: "ann",
        cards: cards("Ah Ad"),
        hands: [{ board: 0, way: "hi", name: "Pair of aces" }],
      },
    ]);
    expect(hand.of("muck")).toEqual([{ type: "muck", player: "bob" }]);
    expect(hand.state.shown).toEqual({ ann: cards("Ah Ad") });
    const watcher = handView(hand.state, null, NLHE);
    expect(watcher.seats.map((s) => s.shown)).toEqual([null, cards("Ah Ad")]);
    expect(watcher.you).toBeNull();
    expect(handView(hand.state, "bob", NLHE).you?.cards).toEqual(cards("Kh Kd"));
  });

  test("everyone who wins part of a split shows", () => {
    const hand = new Play({
      players: two(),
      button: "ann",
      holes: { ann: "2c 3d", bob: "2d 3c" },
      board: "Ah Kh Qh Jh Th",
    });
    hand.call("ann");
    hand.checkDown();
    expect(hand.of("show").map((s) => s.player)).toEqual(["bob", "ann"]);
    expect(hand.of("muck")).toEqual([]);
  });

  test("an all-in before the river turns everyone's cards up before the rest of the board", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      holes: { ann: "Ah Ad", bob: "Kh Kd", cal: "2c 3d" },
      board: "4s 7d 9h Js 5c",
    });
    hand.raise("ann", DEEP);
    hand.call("bob");
    expect(hand.state.phase).toBe("bet");
    hand.fold("cal");
    const types = hand.events.map((e) => e.type);
    const firstShow = types.indexOf("show");
    expect(firstShow).toBeGreaterThan(types.lastIndexOf("fold"));
    expect(firstShow).toBeLessThan(types.indexOf("board"));
    expect(hand.state.runout).toBe(true);
    // Both shown in order from the button's left (the folded player isn't), then the winner again
    // with the hand's name at showdown; the loser was shown, so doesn't muck.
    expect(hand.of("show").map((s) => [s.player, s.hands.map((h) => h.name)])).toEqual([
      ["bob", []],
      ["ann", []],
      ["ann", ["Pair of aces"]],
    ]);
    expect(hand.of("muck")).toEqual([]);
    expect(hand.state.shown).toEqual({ ann: cards("Ah Ad"), bob: cards("Kh Kd") });
  });

  test("an all-in on the river goes straight to showdown with no runout", () => {
    const hand = new Play({
      players: two(),
      button: "ann",
      holes: { ann: "Ah Ad", bob: "Kh Kd" },
      board: "2c 7d 9h 3s Jc",
    });
    hand.call("ann");
    hand.check("bob");
    hand.check("bob");
    hand.check("ann");
    hand.check("bob");
    hand.check("ann");
    expect(hand.state.street).toBe("River");
    hand.bet("bob", hand.options.allInTo);
    hand.call("ann");
    expect(hand.state.runout).toBe(false);
    // Bob bet, so Bob shows first.
    expect(hand.of("show").map((s) => s.player)).toEqual(["bob", "ann"]);
    expect(hand.of("muck")).toEqual([]);
  });

  test("a player may show one card, then more; the rest stay private", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      holes: { ann: "7c 2d", bob: "Kh Kd", cal: "Ah Ad" },
    });
    hand.raise("ann", 600);
    hand.fold("bob");
    hand.fold("cal");
    const one = showCards(hand.state, "ann", cards("2d"));
    expect(one.events).toEqual([{ type: "show", player: "ann", cards: cards("2d"), hands: [] }]);
    const seen =
      JSON.stringify(handView(one.state, "bob", NLHE).seats) + JSON.stringify(one.events);
    expect(seen).not.toContain("7c");
    // The same card again changes nothing; the other one completes the hand.
    expect(showCards(one.state, "ann", cards("2d")).events).toEqual([]);
    expect(showCards(one.state, "ann", cards("7c")).state.shown).toEqual({ ann: cards("7c 2d") });
    expect(() => showCards(hand.state, "ann", cards("Ah"))).toThrow("you held");
    expect(() => showCards(hand.state, "ann", [])).toThrow(DealerError);
  });

  test("a player may show their cards after the hand; nobody else's are shown", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      holes: { ann: "7c 2d", bob: "Kh Kd", cal: "Ah Ad" },
    });
    expect(() => showCards(hand.state, "ann")).toThrow(DealerError);
    hand.raise("ann", 600);
    hand.fold("bob");
    hand.fold("cal");
    const out = showCards(hand.state, "ann");
    expect(out.events).toEqual([{ type: "show", player: "ann", cards: cards("7c 2d"), hands: [] }]);
    expect(out.state.shown).toEqual({ ann: cards("7c 2d") });
    const view = handView(out.state, "bob", NLHE);
    expect(view.seats.map((s) => s.shown)).toEqual([cards("7c 2d"), null, null]);
    expect(showCards(out.state, "ann").events).toEqual([]);
    expect(() => showCards(out.state, "zed")).toThrow(DealerError);
  });

  test("a side pot nobody else could win compares nothing", () => {
    const hand = new Play({
      players: three([DEEP, DEEP, 500]),
      button: "ann",
      holes: { ann: "Kh Kd", bob: "Qc Qs", cal: "Ah Ad" },
      board: "2c 7d 9h 3s Jc",
    });
    hand.raise("ann", 1_000);
    hand.call("bob");
    hand.call("cal"); // all-in for 500
    for (const street of ["Flop", "Turn"]) {
      expect(hand.state.street).toBe(street);
      hand.check("bob");
      hand.check("ann");
    }
    hand.bet("bob", 2_000);
    hand.fold("ann"); // ann's chips stay: a side pot only bob can win
    expect(hand.state.runout).toBe(false);
    // cal's aces win the main pot; bob's queens lose it, but bob bet the river, so shows first.
    expect(hand.of("award").map((a) => [a.player, a.amount, a.pot, a.way, a.hand])).toEqual([
      ["cal", 1_500, 0, "hi", "Pair of aces"],
      ["bob", 1_000, 1, "uncontested", null],
    ]);
    expect(hand.of("show").map((s) => s.player)).toEqual(["bob", "cal"]);
    expect(hand.of("muck")).toEqual([]);
    expect(hand.state.won).toEqual({ cal: 1_500, bob: 1_000 });
  });
});

describe("bomb pots", () => {
  test("a bomb pot has antes from everyone and no preflop betting", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      bomb: { ante: 500, doubleBoard: false },
    });
    expect(hand.of("post")).toEqual(
      ["ann", "bob", "cal"].map((player) => ({
        type: "post",
        player,
        blind: "ante",
        amount: 500,
        allIn: false,
      })),
    );
    expect(hand.of("street").map((s) => s.street)).toEqual(["Flop"]);
    expect(hand.state.boards[0]).toHaveLength(3);
    expect(hand.state.plan.modifiers).toEqual(["bomb-pot"]);
    expect(hand.events[0]).toMatchObject({ type: "hand-start", modifiers: ["bomb-pot"] });
    // The flop's first to act is left of the button, with nothing to call.
    expect(hand.options).toMatchObject({
      player: "bob",
      canCheck: true,
      opening: true,
      minTo: 200,
    });
  });

  test("a double-board bomb pot splits each pot between the boards", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      bomb: { ante: 500, doubleBoard: true },
      holes: { ann: "Ah Ad", bob: "Kh Kd", cal: "2c 3d" },
      board: twoBoards("As 4c 8d Jh 2s", "Ks 5c 9d Qh 3h"),
    });
    expect(hand.state.boards).toEqual([cards("As 4c 8d"), cards("Ks 5c 9d")]);
    hand.checkDown();
    expect(hand.state.boards).toEqual([cards("As 4c 8d Jh 2s"), cards("Ks 5c 9d Qh 3h")]);
    expect(hand.of("award").map((a) => [a.player, a.amount, a.board, a.hand])).toEqual([
      ["ann", 750, 0, "Three of a kind, aces"],
      ["bob", 750, 1, "Three of a kind, kings"],
    ]);
    expect(hand.of("show").map((s) => [s.player, s.hands])).toEqual([
      ["bob", [{ board: 1, way: "hi", name: "Three of a kind, kings" }]],
      ["ann", [{ board: 0, way: "hi", name: "Three of a kind, aces" }]],
    ]);
    expect(hand.of("muck")).toEqual([{ type: "muck", player: "cal" }]);
  });

  test("a double-board pot that doesn't split evenly gives the odd cent to the first board", () => {
    const hand = new Play({
      players: three(),
      button: "ann",
      bomb: { ante: 333, doubleBoard: true },
      holes: { ann: "Ah Ad", bob: "Kh Kd", cal: "2c 3d" },
      board: twoBoards("As 4c 8d Jh 2s", "Ks 5c 9d Qh 3h"),
    });
    hand.checkDown();
    expect(hand.of("award").map((a) => [a.player, a.amount])).toEqual([
      ["ann", 500],
      ["bob", 499],
    ]);
  });
});

describe("refused actions", () => {
  test("acting out of turn", () => {
    const hand = new Play({ players: three(), button: "ann" });
    expect(() => hand.call("bob")).toThrow(DealerError);
    expect(() => hand.fold("cal")).toThrow("It isn't your turn.");
    expect(() => hand.check("zed")).toThrow(DealerError);
  });

  test("checking facing a bet", () => {
    const hand = new Play({ players: three(), button: "ann" });
    expect(() => hand.check("ann")).toThrow(DealerError);
  });

  test("calling with nothing to call", () => {
    const hand = new Play({ players: two(), button: "ann" });
    hand.call("ann");
    expect(() => hand.call("bob")).toThrow(DealerError);
  });

  test("raising below the minimum, unless it's all-in", () => {
    const hand = new Play({ players: three([300, DEEP, DEEP]), button: "ann" });
    // ann has 300: all-in to 300 is allowed though a full raise is to 400.
    expect(hand.options).toMatchObject({ minTo: 300, maxTo: 300 });
    hand.raise("ann", 300);
    // That wasn't a full raise, so the next raise is to 300 plus the last full raise (200).
    expect(hand.options).toMatchObject({ player: "bob", minTo: 500 });
    expect(() => hand.raise("bob", 499)).toThrow(DealerError);
    expect(() => hand.raise("bob", 300)).toThrow(DealerError);
    expect(() => hand.raise("bob", 500.5)).toThrow(DealerError);
    hand.raise("bob", 500);
    expect(hand.state.currentBet).toBe(500);
  });

  test("raising when raising is closed, or acting after the hand", () => {
    const hand = new Play({ players: two(), button: "ann" });
    hand.raise("ann", 600);
    hand.fold("bob");
    expect(() => hand.fold("ann")).toThrow("The hand is over.");
  });
});

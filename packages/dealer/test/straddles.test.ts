/**
 * Straddles (Hold'em and PLO): before the cards, the player left of the big blind may straddle
 * twice the big blind, the next may re-straddle twice that, up to the table's limit. Preflop
 * starts after the last straddler, who acts last.
 */
import { describe, expect, test } from "bun:test";
import { STRADDLE_SECONDS } from "../src/defaults";
import { PLO } from "../src/rules/plo";
import { defaultSettings, tableView } from "../src/table";
import { Play, Table } from "./helpers";
import { DEUCE_SEVEN_TRIPLE_DRAW } from "./paper/specs";

const FIVE: [string, number][] = [
  ["a", 10_000],
  ["b", 10_000],
  ["c", 10_000],
  ["d", 10_000],
  ["e", 10_000],
];

describe("straddles in a hand", () => {
  test("left of the big blind first, each twice the last, up to the limit; then the cards", () => {
    const p = new Play({ players: FIVE, straddles: 3 });
    // Blinds posted, no cards yet: d (left of c, the big blind) may straddle 400.
    expect(p.state.phase).toBe("straddle");
    expect(p.events.some((e) => e.type === "deal")).toBe(false);
    expect(p.toAct).toBe("d");
    expect(p.state.players.d?.hole).toEqual([]);
    p.act("d", { type: "straddle" });
    p.act("e", { type: "straddle" });
    // The button is the last who may: a triple straddle of 1,600.
    expect(p.toAct).toBe("a");
    p.act("a", { type: "straddle" });
    expect(p.of("post").map((e) => [e.player, e.blind, e.amount])).toEqual([
      ["b", "small", 100],
      ["c", "big", 200],
      ["d", "straddle", 400],
      ["e", "straddle", 800],
      ["a", "straddle", 1_600],
    ]);
    // Cards now, and preflop starts after the last straddler: with the button straddling, the
    // small blind is first.
    expect(p.state.phase).toBe("bet");
    expect(p.of("deal")).toHaveLength(5);
    expect(p.toAct).toBe("b");
    expect(p.options).toMatchObject({ toCall: 1_500, minTo: 3_200 });
  });

  test("the last straddler acts last preflop, and may raise when it's called round", () => {
    const p = new Play({ players: FIVE, straddles: 1 });
    p.act("d", { type: "straddle" });
    // The limit is one: no more straddles, the cards come, e is first.
    expect(p.of("no-straddle")).toEqual([]);
    expect(p.toAct).toBe("e");
    expect(p.options).toMatchObject({ toCall: 400, minTo: 800 });
    for (const id of ["e", "a", "b", "c"]) p.call(id);
    expect(p.toAct).toBe("d");
    expect(p.options).toMatchObject({ canCheck: true, canRaise: true });
    p.check("d");
    expect(p.state.street).toBe("Flop");
  });

  test("declining ends the straddling; nobody straddled plays as usual", () => {
    const p = new Play({ players: FIVE, straddles: 2 });
    p.act("d", { type: "straddle" });
    p.act("e", { type: "no-straddle" });
    expect(p.of("no-straddle")).toEqual([{ type: "no-straddle", player: "e" }]);
    expect(p.toAct).toBe("e");
    const q = new Play({ players: FIVE, straddles: 2 });
    q.act("d", { type: "no-straddle" });
    expect(q.toAct).toBe("d");
    expect(q.options).toMatchObject({ toCall: 200, minTo: 400 });
  });

  test("only a straddle or not while it's asked", () => {
    const p = new Play({ players: FIVE, straddles: 1 });
    expect(() => p.call("d")).toThrow("Straddle, or don't.");
    expect(() => p.act("e", { type: "straddle" })).toThrow("It isn't your turn.");
  });

  test("not heads-up, not in a bomb pot, not for a short stack, not in a game without them", () => {
    expect(new Play({ players: FIVE.slice(0, 2), straddles: 3 }).state.phase).toBe("bet");
    expect(
      new Play({ players: FIVE, straddles: 3, bomb: { ante: 500, doubleBoard: false } }).state
        .phase,
    ).toBe("bet");
    const short = FIVE.map(([id, s]) => [id, id === "d" ? 400 : s] as [string, number]);
    expect(new Play({ players: short, straddles: 3 }).state.phase).toBe("bet");
    expect(
      new Play({ players: FIVE, straddles: 3, game: DEUCE_SEVEN_TRIPLE_DRAW }).state.phase,
    ).toBe("bet");
  });

  test("three players: only the button may straddle", () => {
    const p = new Play({ players: FIVE.slice(0, 3), straddles: 3 });
    expect(p.toAct).toBe("a");
    p.act("a", { type: "straddle" });
    expect(p.state.phase).toBe("bet");
    expect(p.toAct).toBe("b");
  });

  test("PLO straddles size the pot from the straddle", () => {
    const p = new Play({ players: FIVE, straddles: 1, game: PLO });
    p.act("d", { type: "straddle" });
    // Pot 700 + call 400: raise to 400 + 700 + 400.
    expect(p.options).toMatchObject({ toCall: 400, maxTo: 1_500 });
  });
});

describe("straddles at the table", () => {
  function table(straddles: 0 | 1 | 2 | 3) {
    const t = new Table(defaultSettings({ straddles, seats: 6 }));
    for (const [i, p] of ["hunter", "ann", "bob", "cal"].entries()) t.sit(p, i);
    t.deal();
    return t;
  }

  test("the offer is in the view, timed, and silence is no", () => {
    const t = table(2);
    // Hunter on the button: ann small, bob big, cal may straddle.
    expect(t.toAct).toBe("cal");
    expect(t.state.deadline).toBe(t.now + STRADDLE_SECONDS * 1000);
    const forBob = tableView(t.state, "bob").hand;
    expect(forBob?.straddle).toEqual({
      player: "cal",
      amount: 400,
      deadline: t.now + STRADDLE_SECONDS * 1000,
    });
    expect(forBob?.options).toBeNull();
    expect(tableView(t.state, "cal").hand?.options).toEqual({
      kind: "straddle",
      player: "cal",
      amount: 400,
    });
    t.wake(STRADDLE_SECONDS * 1000);
    expect(t.of("timeout")).toEqual([{ type: "timeout", player: "cal", action: "no straddle" }]);
    expect(t.of("no-straddle")).toEqual([{ type: "no-straddle", player: "cal" }]);
    expect(t.hand.phase).toBe("bet");
    expect(t.toAct).toBe("cal");
  });

  test("a straddle shows in everyone's view, and a re-straddle is offered", () => {
    const t = table(2);
    t.act("cal", { type: "straddle" });
    const view = tableView(t.state, null).hand;
    expect(view?.straddles).toEqual([{ player: "cal", amount: 400 }]);
    expect(view?.straddle).toMatchObject({ player: "hunter", amount: 800 });
  });

  test("off: never offered", () => {
    const t = table(0);
    expect(t.hand.phase).toBe("bet");
    expect(t.toAct).toBe("cal");
  });

  test("someone who goes away while offered isn't waited for", () => {
    const t = table(1);
    expect(t.toAct).toBe("cal");
    t.do({ type: "connected", player: "cal", connected: false });
    expect(t.of("no-straddle")).toEqual([{ type: "no-straddle", player: "cal" }]);
    expect(t.hand.phase).toBe("bet");
  });

  test("the table refuses a straddle limit it doesn't know", () => {
    expect(() => new Table(defaultSettings({ straddles: 4 as 3 }))).toThrow(
      "Straddles: off, single, double or triple.",
    );
  });
});

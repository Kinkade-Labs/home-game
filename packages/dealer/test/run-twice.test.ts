/**
 * Running it twice: offered at an all-in runout when the game says "ask", agreed only when
 * everyone still in says yes in time. Two runs split every pot half each (the odd chip to the
 * first), and only the first run counts for side games, hands won and streaks.
 */
import { describe, expect, test } from "bun:test";
import { cards } from "../src/cards";
import { DealerError, runTwiceTimeout } from "../src/hand";
import { AFTER_SHOWDOWN_MS, RUN_TWICE_SECONDS } from "../src/index";
import { badgesOf, emptyBadges, handsOf, statsOf, tallyBadges } from "../src/stats";
import { defaultSettings, type LogEvent, summarize, tableView } from "../src/table";
import { handView } from "../src/view";
import { dealing, Play, stackedRandom, Table, twoBoards } from "./helpers";

const AA_KK = { ann: "Ah Ad", bob: "Kh Kd" };
/** Ann's aces hold on the first run; Bob hits a set of kings on the second. */
const SPLIT_RUNS = twoBoards("2c 7d 9s Tc 3h", "Ks 4c 8d Jc 5s");

/** Heads-up, all in before the flop: Ann (button, small blind) shoves and Bob calls. */
function allInPreflop(opts: { runItTwice?: boolean; board?: string } = {}) {
  const hand = new Play({
    players: [
      ["ann", 10_000],
      ["bob", 10_000],
    ],
    holes: AA_KK,
    board: opts.board ?? SPLIT_RUNS,
    runItTwice: opts.runItTwice ?? true,
  });
  hand.raise("ann", 10_000);
  hand.call("bob");
  return hand;
}

describe("the question", () => {
  test("at an all-in with cards to come, everyone still in is asked, from the left of the button", () => {
    const hand = allInPreflop();
    expect(hand.state.phase).toBe("run-twice");
    expect(hand.state.toAct).toBeNull();
    expect(hand.state.boards).toEqual([[]]);
    expect(hand.of("run-twice-ask")).toEqual([{ type: "run-twice-ask", players: ["bob", "ann"] }]);
    expect(hand.of("show")).toEqual([]);
    const view = handView(hand.state, null, hand.game, 123);
    expect(view.runTwice).toEqual({ asked: ["bob", "ann"], answers: {}, deadline: 123 });
    expect(view.runs).toBe(1);
  });

  test("a partial vote exposes no cards in views or the public log", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", true);
    for (const viewer of [null, "ann", "bob"]) {
      const view = handView(hand.state, viewer, hand.game, 123);
      expect(view.seats.every((s) => s.shown === null)).toBe(true);
      expect(view.you?.id ?? null).toBe(viewer);
    }
    expect(hand.of("show")).toEqual([]);
  });

  test("it isn't asked when the game doesn't ask", () => {
    const hand = allInPreflop({ runItTwice: false });
    expect(hand.state.phase).toBe("done");
    expect(hand.of("run-twice-ask")).toEqual([]);
    expect(hand.state.boards).toHaveLength(1);
  });

  test("it isn't asked on a double board", () => {
    const hand = new Play({
      players: [
        ["ann", 10_000],
        ["bob", 10_000],
      ],
      bomb: { ante: 500, doubleBoard: true },
      runItTwice: true,
    });
    for (let i = 0; i < 20 && hand.state.phase !== "done"; i++) {
      const opts = hand.options;
      if (opts.canRaise)
        hand.act(opts.player, { type: opts.opening ? "bet" : "raise", to: opts.maxTo });
      else hand.call(opts.player);
    }
    expect(hand.of("run-twice-ask")).toEqual([]);
    expect(hand.state.phase).toBe("done");
  });

  test("it isn't asked when a bet goes uncalled", () => {
    const hand = new Play({
      players: [
        ["ann", 10_000],
        ["bob", 10_000],
      ],
      runItTwice: true,
    });
    hand.raise("ann", 10_000);
    hand.fold("bob");
    expect(hand.state.phase).toBe("done");
    expect(hand.of("run-twice-ask")).toEqual([]);
  });

  test("only someone asked may answer, once, and nobody may act meanwhile", () => {
    const hand = allInPreflop();
    expect(() => hand.runTwice("cal", true)).toThrow(DealerError);
    expect(() => hand.check("ann")).toThrow(DealerError);
    hand.runTwice("bob", true);
    expect(() => hand.runTwice("bob", false)).toThrow("already answered");
    expect(hand.state.runTwice?.answers).toEqual({ bob: true });
  });
});

describe("the decision", () => {
  test("all yes: the board runs twice and the pot splits half per run", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", true);
    const events = hand.runTwice("ann", true);
    expect(events.slice(2, 5).map((e) => e.type)).toEqual(["show", "show", "board"]);
    expect(events.slice(0, 2)).toEqual([
      { type: "run-twice-answer", player: "ann", yes: true },
      { type: "runs", runs: 2, reason: "agreed" },
    ]);
    expect(hand.state.phase).toBe("done");
    expect(hand.state.boards).toEqual([cards("2c 7d 9s Tc 3h"), cards("Ks 4c 8d Jc 5s")]);
    const awards = hand.of("award").map((a) => [a.player, a.amount, a.pot, a.board]);
    expect(awards).toEqual([
      ["ann", 10_000, 0, 0],
      ["bob", 10_000, 0, 1],
    ]);
    expect(hand.stack("ann")).toBe(10_000);
    expect(hand.stack("bob")).toBe(10_000);
    expect(hand.state.firstRunWon).toEqual({ ann: 10_000 });
    expect(handView(hand.state, null, hand.game).runs).toBe(2);
  });

  test("one no: it runs once", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", true);
    const events = hand.runTwice("ann", false);
    expect(events.slice(2, 5).map((e) => e.type)).toEqual(["show", "show", "board"]);
    expect(events.slice(0, 2)).toEqual([
      { type: "run-twice-answer", player: "ann", yes: false },
      { type: "runs", runs: 1, reason: "declined" },
    ]);
    expect(hand.state.boards).toHaveLength(1);
    // One board from the top of the deck (the cards the second run's flop would have had).
    expect(hand.state.boards[0]).toEqual(cards("2c 7d 9s Ks 4c"));
    expect(hand.of("award").map((a) => [a.player, a.amount, a.board])).toEqual([
      ["bob", 20_000, 0],
    ]);
  });

  test("a no from the first asked decides it at once", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", false);
    expect(hand.state.phase).toBe("done");
    expect(hand.state.runs).toBe(1);
  });

  test("silence: when the clock runs out it runs once", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", true);
    const out = runTwiceTimeout(hand.state, hand.game, hand.random);
    expect(out.events.slice(1, 4).map((e) => e.type)).toEqual(["show", "show", "board"]);
    expect(out.events[0]).toEqual({ type: "runs", runs: 1, reason: "time" });
    expect(out.state.phase).toBe("done");
    expect(out.state.boards).toHaveLength(1);
    expect(() => runTwiceTimeout(out.state, hand.game, hand.random)).toThrow(DealerError);
  });

  test("all in on the flop: both runs share the flop, and the log builds both boards", () => {
    const hand = new Play({
      players: [
        ["ann", 10_000],
        ["bob", 10_000],
      ],
      holes: AA_KK,
      // The flop, then the turn for each run, then the river for each.
      board: "2c 7d 9s Tc Ks 3h 5s",
      runItTwice: true,
    });
    hand.call("ann");
    hand.check("bob");
    hand.bet("bob", 9_800);
    hand.call("ann");
    hand.runTwice("bob", true);
    hand.runTwice("ann", true);
    expect(hand.state.boards).toEqual([cards("2c 7d 9s Tc 3h"), cards("2c 7d 9s Ks 5s")]);
    expect(hand.state.sharedBoard).toBe(3);
    // Rebuilding each board from the log's board events gives both runs.
    const built: string[][] = [];
    for (const e of hand.of("board")) built[e.board] = [...(built[e.board] ?? []), ...e.cards];
    expect(built).toEqual(hand.state.boards);
    expect(hand.of("board").map((e) => [e.board, e.street])).toEqual([
      [0, "Flop"],
      [1, "Flop"],
      [0, "Turn"],
      [1, "Turn"],
      [0, "River"],
      [1, "River"],
    ]);
    expect(hand.of("award").map((a) => [a.player, a.amount, a.board])).toEqual([
      ["ann", 10_000, 0],
      ["bob", 10_000, 1],
    ]);
  });

  test("every pot, side pots too, splits half per run", () => {
    const hand = new Play({
      players: [
        ["ann", 2_000],
        ["bob", 5_000],
        ["cal", 5_000],
      ],
      holes: { ann: "Ah Ad", bob: "Kh Kd", cal: "Qh Qd" },
      board: twoBoards("2c 7d 9s Tc 3h", "Qs 4c 8d Jh 5s"),
      runItTwice: true,
    });
    hand.raise("ann", 2_000);
    hand.raise("bob", 5_000);
    hand.call("cal");
    expect(hand.state.runTwice?.asked).toEqual(["bob", "cal", "ann"]);
    hand.runTwice("bob", true);
    hand.runTwice("cal", true);
    hand.runTwice("ann", true);
    expect(hand.of("award").map((a) => [a.player, a.amount, a.pot, a.board])).toEqual([
      ["ann", 3_000, 0, 0],
      ["cal", 3_000, 0, 1],
      ["bob", 3_000, 1, 0],
      ["cal", 3_000, 1, 1],
    ]);
    expect([hand.stack("ann"), hand.stack("bob"), hand.stack("cal")]).toEqual([
      3_000, 3_000, 6_000,
    ]);
    expect(hand.state.firstRunWon).toEqual({ ann: 3_000, bob: 3_000 });
  });

  test("an odd chip goes to the first run", () => {
    // The small blind's 25 is dead money: a 2,025 pot.
    const hand = new Play({
      players: [
        ["ann", 1_000],
        ["bob", 1_000],
        ["cal", 1_000],
      ],
      stakes: { smallBlind: 25, bigBlind: 50, ante: 0 },
      holes: { ann: "Ah Ad", bob: "7c 2h", cal: "Kh Kd" },
      board: SPLIT_RUNS,
      runItTwice: true,
    });
    hand.raise("ann", 1_000);
    hand.fold("bob");
    hand.call("cal");
    hand.runTwice("cal", true);
    hand.runTwice("ann", true);
    expect(hand.of("award").map((a) => [a.player, a.amount, a.board])).toEqual([
      ["ann", 1_013, 0],
      ["cal", 1_012, 1],
    ]);
  });
});

describe("the first run counts", () => {
  test("side games see only the first run's result and board", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", true);
    hand.runTwice("ann", true);
    const summary = summarize(hand.state);
    expect(summary.won).toEqual({ ann: 10_000 });
    expect(summary.boards).toEqual([cards("2c 7d 9s Tc 3h")]);
  });

  test("at the table: the bounty pays for the first run, not the second", () => {
    const random = stackedRandom(dealing(["ann", "bob"], "ann", AA_KK, SPLIT_RUNS));
    const t = new Table(
      defaultSettings({
        runItTwice: "ask",
        sideGames: [{ id: "bounty", config: { streak: 1, amount: 300 } }],
      }),
      { random },
    );
    t.sit("ann", 0);
    t.sit("bob", 1);
    t.deal();
    t.raise("ann", 10_000);
    t.call("bob");
    t.do({ type: "run-twice", player: "bob", yes: true });
    t.do({ type: "run-twice", player: "ann", yes: true });
    const paid = t.deal().filter((e) => e.type === "side-game");
    expect(paid).toEqual([
      expect.objectContaining({
        game: "bounty",
        player: "ann",
        transfers: [{ from: "bob", to: "ann", amount: 300 }],
      }),
    ]);
  });

  test("hands won and streaks count the first run only", () => {
    const hand = allInPreflop();
    hand.runTwice("bob", true);
    hand.runTwice("ann", true);
    const log: LogEvent[] = hand.events;
    expect(badgesOf(log)).toEqual({
      ann: { handsWon: 1, streak: 1 },
      bob: { handsWon: 0, streak: 0 },
    });
    expect(statsOf(log).bob?.handsWon).toBe(0);
    expect(statsOf(log).ann?.handsWon).toBe(1);
    // A replay's hand keeps every run-it-twice event.
    expect(handsOf(log)[0]?.events.map((e) => e.type)).toContain("runs");
  });
});

describe("at the table", () => {
  function heads(runItTwice: "off" | "ask" = "ask", board = SPLIT_RUNS) {
    const random = stackedRandom(dealing(["ann", "bob"], "ann", AA_KK, board));
    const t = new Table(defaultSettings({ runItTwice }), { random });
    t.sit("ann", 0);
    t.sit("bob", 1);
    t.deal();
    t.raise("ann", 10_000);
    t.call("bob");
    return t;
  }

  test("the table waits RUN_TWICE_SECONDS for answers, then runs it once", () => {
    const t = heads();
    expect(t.hand.phase).toBe("run-twice");
    expect(t.state.deadline).toBe(t.now + RUN_TWICE_SECONDS * 1000);
    const view = tableView(t.state, "ann");
    expect(view.hand?.runTwice).toEqual({
      asked: ["bob", "ann"],
      answers: {},
      deadline: t.now + RUN_TWICE_SECONDS * 1000,
    });
    t.now += 4_000;
    t.do({ type: "run-twice", player: "bob", yes: true });
    // An answer doesn't restart the clock.
    expect(t.state.deadline).toBe(t.now - 4_000 + RUN_TWICE_SECONDS * 1000);
    expect(tableView(t.state, null).hand?.runTwice?.answers).toEqual({ bob: true });
    expect(t.wake(1_000)).toEqual([]);
    const events = t.wake(RUN_TWICE_SECONDS * 1000);
    expect(events[0]).toEqual({ type: "runs", runs: 1, reason: "time" });
    expect(t.hand.phase).toBe("done");
    expect(t.hand.boards).toEqual([cards("2c 7d 9s Ks 4c")]);
    expect(t.stack("bob")).toBe(20_000);
  });

  test("everyone agrees: two runs, chips split", () => {
    const t = heads();
    t.do({ type: "run-twice", player: "bob", yes: true });
    t.do({ type: "run-twice", player: "ann", yes: true });
    expect(t.hand.phase).toBe("done");
    expect(t.stack("ann")).toBe(10_000);
    expect(t.stack("bob")).toBe(10_000);
    expect(tableView(t.state, "bob").hand?.boards).toHaveLength(2);
    expect(tableView(t.state, "bob").stats).toEqual({
      ann: { handsWon: 1, streak: 1 },
      bob: { handsWon: 0, streak: 0 },
    });
  });

  test("someone not in the pot can't answer", () => {
    const t = heads();
    expect(() => t.do({ type: "run-twice", player: "cal", yes: true })).toThrow();
  });

  test("a player who stands up while asked says no", () => {
    const t = heads();
    t.do({ type: "stand", player: "bob" });
    expect(t.of("run-twice-answer")).toEqual([
      { type: "run-twice-answer", player: "bob", yes: false },
    ]);
    expect(t.hand.runs).toBe(1);
  });

  test("off: the board just runs", () => {
    const t = heads("off");
    expect(t.hand.phase).toBe("done");
    expect(t.of("run-twice-ask")).toEqual([]);
  });

  test("a bad setting is refused", () => {
    expect(
      () =>
        new Table(defaultSettings({ runItTwice: "always" as "ask" }), { random: stackedRandom() }),
    ).toThrow();
  });
});

describe("badges", () => {
  test("hands won and streaks: a split counts for each winner, a hand dealt and lost resets, sitting out doesn't", () => {
    const start = (hand: number, players: string[]): LogEvent => ({
      type: "hand-start",
      hand,
      game: "nlhe",
      button: players[0] as string,
      players: players.map((player) => ({ player, stack: 1_000 })),
      boards: 1,
      modifiers: [],
    });
    const award = (player: string, board = 0): LogEvent => ({
      type: "award",
      player,
      amount: 100,
      pot: 0,
      board,
      way: "high",
      hand: null,
    });
    const end = (hand: number): LogEvent => ({ type: "hand-end", hand, stacks: {} });
    const log: LogEvent[] = [
      start(1, ["ann", "bob", "cal"]),
      award("ann"),
      end(1),
      start(2, ["ann", "bob", "cal"]),
      award("ann"),
      award("bob"),
      end(2),
      // Bob sits this one out: his streak waits.
      start(3, ["ann", "cal"]),
      award("cal"),
      end(3),
      start(4, ["ann", "bob", "cal"]),
      { type: "runs", runs: 2, reason: "agreed" },
      award("bob", 0),
      award("ann", 1),
      end(4),
    ];
    expect(badgesOf(log)).toEqual({
      ann: { handsWon: 2, streak: 0 },
      bob: { handsWon: 2, streak: 2 },
      cal: { handsWon: 1, streak: 0 },
    });
    // Tallied a few events at a time (as the table does), it comes out the same.
    let tally = emptyBadges();
    for (let i = 0; i < log.length; i += 3) tally = tallyBadges(tally, log.slice(i, i + 3));
    expect(tally.players).toEqual(badgesOf(log));
    expect(tally.hand).toBeNull();
  });

  test("the table's view carries the badges, kept up as hands finish", () => {
    const t = new Table(defaultSettings(), { random: stackedRandom() });
    t.sit("ann", 0);
    t.sit("bob", 1);
    t.deal();
    expect(tableView(t.state, null).stats).toEqual({});
    t.foldTo("ann");
    t.deal();
    t.foldTo("ann");
    expect(tableView(t.state, "bob").stats).toEqual({
      ann: { handsWon: 2, streak: 2 },
      bob: { handsWon: 0, streak: 0 },
    });
    expect(tableView(t.state, "bob").stats).toEqual(badgesOf(t.log));
  });
});

test("the table waits for both runs to play out before the next hand", () => {
  const t = new Table(defaultSettings({ runItTwice: "ask" }));
  for (const [i, p] of ["hunter", "ann"].entries()) t.sit(p, i);
  t.deal();
  t.raise(t.toAct, 10_000);
  t.call(t.toAct);
  const asked = t.hand.runTwice?.asked ?? [];
  for (const player of asked) t.do({ type: "run-twice", player, yes: true });
  expect(t.hand.phase).toBe("done");
  // Three streets twice and two pots, at the pace the table deals them.
  const wait = (t.state.nextDealAt ?? 0) - t.now;
  expect(wait).toBeGreaterThan(AFTER_SHOWDOWN_MS + 10_000);
  expect(wait).toBeLessThanOrEqual(45_000);
});

test("a runout once waits for its streets, longer for a big pot; no runout, no extra", () => {
  const wait = (chips: number, act: (t: Table) => void) => {
    const t = new Table(defaultSettings({ buyIn: { min: chips, max: chips } }));
    for (const [i, p] of ["hunter", "ann"].entries()) t.sit(p, i, chips);
    t.deal();
    act(t);
    expect(t.hand.phase).toBe("done");
    return (t.state.nextDealAt ?? 0) - t.now;
  };
  const shove = (chips: number) => (t: Table) => {
    t.raise(t.toAct, chips);
    t.call(t.toAct);
  };
  expect(wait(4_000, (t) => t.checkDown())).toBe(AFTER_SHOWDOWN_MS);
  const small = wait(2_000, shove(2_000));
  expect(small).toBeGreaterThan(AFTER_SHOWDOWN_MS);
  expect(wait(40_000, shove(40_000))).toBeGreaterThan(small + 3_000);
});

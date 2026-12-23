/**
 * The progressive nit game, played through the table: buttons counted when it starts, one taken
 * per hand won alone (a split gives none; run twice, the first run counts), only by a winner whose
 * cards are shown (the table asks a winner nobody called), and the settle-up when the last one
 * goes: everyone tied for the fewest pays everyone else the difference.
 */
import { describe, expect, test } from "bun:test";
import { practice } from "../src/index";
import { nets } from "../src/settle";
import { NIT, type NitConfig, type NitState, nitSettle } from "../src/side-games/games";
import type { HandSummary } from "../src/side-games/types";
import { defaultSettings, type LogEvent, TableError, tableView } from "../src/table";
import { dealing, stackedRandom, Table, twoBoards } from "./helpers";

const THREE = ["hunter", "ann", "bob"];

function table(
  config: NitConfig = { buttons: null, amount: 200 },
  players = THREE,
  random = stackedRandom(),
) {
  const t = new Table(defaultSettings({ sideGames: [{ id: "nit", config }], runItTwice: "ask" }), {
    random,
  });
  players.forEach((p, i) => {
    t.sit(p, i);
  });
  return t;
}

const nit = (t: Table) => t.state.sideGames.nit as NitState;
const nitEvents = (events: LogEvent[]) =>
  events.filter((e): e is Extract<LogEvent, { type: "side-game" }> => e.type === "side-game");
const view = (t: Table, who: string | null = null) => tableView(t.state, who);

describe("starting", () => {
  test("the buttons are counted at the first deal: the players at the table, plus two", () => {
    const t = table();
    expect(view(t).strip).toEqual([{ id: "nit", icon: "Nit", text: "starts next hand" }]);
    const events = nitEvents(t.deal());
    expect(events).toEqual([
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game on: 5 buttons, $2 each",
        transfers: [],
        kind: "start",
      },
    ]);
    expect(nit(t)).toEqual({ total: 5, taken: {}, players: THREE, over: false });
    expect(view(t).strip).toEqual([{ id: "nit", icon: "Nit", text: "5 left" }]);
  });

  test("a set number of buttons wins over players + 2", () => {
    const t = table({ buttons: 9, amount: 100 });
    t.deal();
    expect(nit(t).total).toBe(9);
  });

  test("the table refuses a nit game without buttons or a worth", () => {
    expect(NIT.checkConfig?.({ buttons: 0, amount: 200 })).toBe(
      "The nit game needs 1 to 100 buttons.",
    );
    expect(NIT.checkConfig?.({ buttons: 2.5, amount: 200 })).toBe(
      "The nit game needs 1 to 100 buttons.",
    );
    expect(NIT.checkConfig?.({ buttons: null, amount: 0 })).toBe("Give a nit button a worth.");
    expect(NIT.checkConfig?.({ buttons: null, amount: 200 })).toBeNull();
    expect(() => table({ buttons: 0, amount: 200 })).toThrow(TableError);
  });
});

describe("taking a button", () => {
  test("a showdown's winner takes one: their cards are already shown", () => {
    const deck = dealing(
      THREE,
      "hunter",
      { hunter: "2c 3d", ann: "Ah Ad", bob: "7h 8s" },
      "Kc 9d 4s 5h Jc",
    );
    const t = table(undefined, THREE, stackedRandom(deck));
    t.deal();
    t.call("hunter");
    t.call("ann");
    t.checkDown();
    expect(t.hand.won).toEqual({ ann: 600 });
    expect(view(t).showAsks).toEqual([]);
    const events = nitEvents(t.deal());
    expect(events).toEqual([
      {
        type: "side-game",
        game: "nit",
        player: "ann",
        text: "took a nit button: 4 left",
        transfers: [],
        kind: "button",
      },
    ]);
    expect(nit(t).taken).toEqual({ ann: 1 });
    expect(view(t).sideCounts).toEqual({ nit: { ann: 1, hunter: 0, bob: 0 } });
    expect(view(t).strip[0]?.text).toBe("4 left");
  });

  test("a winner nobody called is asked to show, and takes it by showing before the next deal", () => {
    const t = table();
    t.deal();
    t.foldTo("ann");
    const ask = [{ game: "nit", player: "ann", text: "Nit's on: show to take the button" }];
    // Everyone sees the ask; it names the winner and carries no card.
    expect(view(t, "ann").showAsks).toEqual(ask);
    expect(view(t, "bob").showAsks).toEqual(ask);
    t.do({ type: "show", player: "ann" });
    expect(view(t, "ann").showAsks).toEqual([]);
    expect(nitEvents(t.deal()).map((e) => [e.player, e.kind])).toEqual([["ann", "button"]]);
    expect(nit(t).taken).toEqual({ ann: 1 });
  });

  test("not shown before the next hand starts: no button, and it stays in play", () => {
    const t = table();
    t.deal();
    t.foldTo("ann");
    expect(view(t).showAsks).toHaveLength(1);
    // Someone else showing doesn't help.
    t.do({ type: "show", player: "bob" });
    expect(view(t).showAsks).toHaveLength(1);
    expect(nitEvents(t.deal())).toEqual([]);
    expect(nit(t).taken).toEqual({});
    expect(view(t).strip[0]?.text).toBe("5 left");
    // The ask has gone with the deal, and showing now is too late.
    expect(view(t).showAsks).toEqual([]);
    expect(() => t.do({ type: "show", player: "ann" })).toThrow("Show your cards between hands.");
  });

  test("a split pot gives no button", () => {
    const chop = dealing(
      THREE,
      "hunter",
      { hunter: "2c 3d", ann: "4c 5d", bob: "6c 8d" },
      "Ah Kh Qh Jh Th",
    );
    const t = table(undefined, THREE, stackedRandom(chop));
    t.deal();
    t.fold("hunter");
    t.call("ann");
    t.checkDown();
    expect(t.hand.won).toEqual({ ann: 200, bob: 200 });
    expect(view(t).showAsks).toEqual([]);
    expect(nitEvents(t.deal())).toEqual([]);
    expect(nit(t).taken).toEqual({});
  });

  test("run twice: the button follows the first run, and a first run split gives none", () => {
    const two = ["ann", "bob"];
    const aaKk = { ann: "Ah Ad", bob: "Kh Kd" };
    const decks = [
      // Ann's aces hold on the first run; Bob makes a set on the second.
      dealing(two, "ann", aaKk, twoBoards("2c 7d 9s Tc 3h", "Ks 4c 8d Jc 5s")),
      // The first run is a royal flush on the board (a chop); Ann's aces win the second.
      dealing(
        two,
        "bob",
        { bob: "Ah Ad", ann: "Kh Kd" },
        twoBoards("Ts Js Qs Ks As", "2c 7d 9s Tc 3h"),
      ),
    ];
    const t = table(undefined, two, stackedRandom(...decks));
    t.deal();
    t.raise("ann", 10_000);
    t.call("bob");
    t.do({ type: "run-twice", player: "bob", yes: true });
    t.do({ type: "run-twice", player: "ann", yes: true });
    expect(t.hand.runs).toBe(2);
    expect(nitEvents(t.deal()).map((e) => [e.player, e.kind])).toEqual([["ann", "button"]]);
    expect(nit(t).taken).toEqual({ ann: 1 });

    t.raise("bob", 10_000);
    t.call("ann");
    t.do({ type: "run-twice", player: "ann", yes: true });
    t.do({ type: "run-twice", player: "bob", yes: true });
    expect(t.hand.runs).toBe(2);
    expect(nitEvents(t.deal())).toEqual([]);
    expect(nit(t).taken).toEqual({ ann: 1 });
  });
});

describe("the end", () => {
  test("the last button ends it: the fewest pay everyone else, logged as its own moment", () => {
    const t = table({ buttons: 3, amount: 200 });
    t.deal();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    t.foldTo("bob");
    t.do({ type: "show", player: "bob" });
    const before = Object.fromEntries(THREE.map((p) => [p, t.stack(p)]));
    const events = nitEvents(t.deal());
    // ann 2, bob 1, hunter 0: hunter alone pays, $4 to ann and $2 to bob.
    expect(events).toEqual([
      {
        type: "side-game",
        game: "nit",
        player: "bob",
        text: "took the last nit button",
        transfers: [],
        kind: "button",
      },
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game over: the fewest pay $2 for each button they're behind",
        transfers: [
          { from: "hunter", to: "ann", amount: 400 },
          { from: "hunter", to: "bob", amount: 200 },
        ],
        kind: "settle",
      },
    ]);
    const dealt = Object.fromEntries(
      (t.of("hand-start").at(-1)?.players ?? []).map((p) => [p.player, p.stack]),
    );
    expect(dealt).toEqual({
      hunter: (before.hunter ?? 0) - 600,
      ann: (before.ann ?? 0) + 400,
      bob: (before.bob ?? 0) + 200,
    });
    // The round's over, so it's off until the table votes for another.
    expect(nit(t)).toBeUndefined();
    expect(t.state.settings.sideGames).toEqual([]);
    expect(view(t).strip).toEqual([]);
    expect(view(t).sideCounts.nit).toBeUndefined();
    // Over: nothing more is taken, and nobody's asked to show for it.
    t.foldTo("ann");
    expect(view(t).showAsks).toEqual([]);
    t.do({ type: "show", player: "ann" });
    const end = nitEvents(t.do({ type: "end", by: "hunter" }));
    expect(end).toEqual([]);
    expect(t.state.status).toBe("ended");
    expect(Object.values(nets(t.state.ledger)).reduce((a, b) => a + b, 0)).toBe(0);
  });

  test("Hunter's example at $2: 4, 3, 1, 1, 1, 0, 0, 0", () => {
    const players = ["p4", "p3", "a1", "b1", "c1", "z0", "y0", "x0"];
    const taken = { p4: 4, p3: 3, a1: 1, b1: 1, c1: 1 };
    const stacks = Object.fromEntries(players.map((p) => [p, 10_000]));
    const out = nitSettle(
      { buttons: 10, amount: 200 },
      { total: 10, taken, players, over: false },
      stacks,
    );
    for (const zero of ["z0", "y0", "x0"]) {
      expect(out.transfers.filter((t) => t.from === zero)).toEqual([
        { from: zero, to: "p4", amount: 800 },
        { from: zero, to: "p3", amount: 600 },
        { from: zero, to: "a1", amount: 200 },
        { from: zero, to: "b1", amount: 200 },
        { from: zero, to: "c1", amount: 200 },
      ]);
    }
    // Nobody else pays anyone.
    expect(new Set(out.transfers.map((t) => t.from))).toEqual(new Set(["z0", "y0", "x0"]));
    expect(out.kind).toBe("settle");
  });

  test("the fewest needn't be 0, and everyone level pays nobody", () => {
    const players = ["a", "b", "c"];
    const stacks = { a: 5_000, b: 5_000, c: 5_000 };
    expect(
      nitSettle(
        { buttons: 5, amount: 100 },
        { total: 5, taken: { a: 3, b: 1, c: 1 }, players, over: false },
        stacks,
      ).transfers,
    ).toEqual([
      { from: "b", to: "a", amount: 200 },
      { from: "c", to: "a", amount: 200 },
    ]);
    const level = nitSettle(
      { buttons: 6, amount: 100 },
      { total: 6, taken: { a: 2, b: 2, c: 2 }, players, over: false },
      stacks,
    );
    expect(level.transfers).toEqual([]);
    expect(level.notes).toEqual([
      { player: null, text: "Nit game over: everyone has the same, so nobody pays" },
    ]);
  });

  test("a payer pays what they have, the most-owed first; anyone who left is out of it", () => {
    const out = nitSettle(
      { buttons: 6, amount: 200 },
      { total: 6, taken: { a: 1, b: 3, gone: 2 }, players: ["a", "b", "c", "gone"], over: false },
      { a: 10_000, b: 10_000, c: 500 },
    );
    expect(out.transfers).toEqual([{ from: "c", to: "b", amount: 500 }]);
  });

  test("a game that ends first ends the nit game unpaid", () => {
    const t = table();
    t.deal();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    t.foldTo("bob");
    const end = nitEvents(t.do({ type: "end", by: "hunter" }));
    expect(end).toEqual([
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game ended with 4 left: nobody pays",
        transfers: [],
        kind: "unfinished",
      },
    ]);
  });

  test("called off mid-round it ends unpaid; voted on again it starts afresh", () => {
    const t = table();
    t.deal();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    // Other settings leave a round alone.
    t.do({ type: "settings", by: "hunter", settings: { ...t.state.settings, sideGames: [] } });
    expect(t.state.settings.sideGames).toHaveLength(1);
    const off = t.do({ type: "side-game-toggle", by: "hunter", id: "nit", enabled: false });
    expect(nitEvents(off)).toEqual([]);
    expect(view(t).sideCounts.nit?.ann).toBe(1);
    t.foldTo("bob");
    expect(nitEvents(t.deal()).map((e) => e.kind)).toEqual(["unfinished"]);
    // Nobody switches it on alone, the host included.
    const sideGames = [{ id: "nit", config: { buttons: null, amount: 200 } }];
    t.do({ type: "settings", by: "hunter", settings: { ...t.state.settings, sideGames } });
    expect(t.state.settings.sideGames).toEqual([]);
    expect(() =>
      t.do({ type: "side-game-toggle", by: "hunter", id: "nit", enabled: true }),
    ).toThrow(TableError);
    t.do({ type: "round-call", player: "bob", id: "nit", config: sideGames[0]?.config });
    t.do({ type: "round-vote", player: "ann", yes: true });
    expect(nit(t)).toBeUndefined();
    t.foldTo("bob");
    t.deal();
    expect(nit(t).taken).toEqual({});
    expect(nit(t).over).toBe(false);
  });
});

describe("practice", () => {
  test("a bot that wins without a showdown shows to take its button", () => {
    const scenario = practice.scenarioById("nit");
    if (!scenario) throw new Error("No nit demo.");
    const t = new Table(scenario.settings, { random: stackedRandom() });
    t.sit("you", 0);
    t.sit("bot:ace", 1);
    t.sit("bot:brick", 2);
    t.deal();
    t.foldTo("bot:ace");
    const move = practice.botCommand(t.state, scenario, { hand: 0, used: {} }, stackedRandom());
    expect(move?.command).toEqual({ type: "show", player: "bot:ace" });
  });
});

test("showing one card takes no button: the table keeps asking for the hand", () => {
  const t = table();
  t.deal();
  t.foldTo("ann");
  const [card] = t.hand.players.ann?.hole ?? [];
  t.do({ type: "show", player: "ann", cards: [card as string as never] });
  expect(view(t).showAsks).toHaveLength(1);
  t.do({ type: "show", player: "ann" });
  expect(view(t).showAsks).toEqual([]);
  t.deal();
  expect(nit(t).taken).toEqual({ ann: 1 });
});

describe("the summary it sees", () => {
  const summary = (o: Partial<HandSummary>): HandSummary => ({
    number: 1,
    game: "nlhe",
    modifiers: [],
    button: "a",
    smallBlindSeat: "b",
    dealtIn: ["a", "b", "c"],
    won: {},
    shown: {},
    boards: [],
    ...o,
  });
  const running: NitState = { total: 4, taken: {}, players: ["a", "b", "c"], over: false };
  const ctx = (hand: HandSummary) => ({
    config: NIT.defaultConfig,
    state: running,
    stacks: { a: 1, b: 1, c: 1 },
    hand,
  });

  test("a pot won by two players (two boards, two ways, side pots) gives none", () => {
    const hand = summary({ won: { a: 300, b: 100 }, shown: { a: ["Ah", "Ad"], b: ["Kh", "Kd"] } });
    expect(NIT.afterHand(ctx(hand)).notes).toEqual([]);
    expect(NIT.asksToShow?.(ctx(hand))).toEqual([]);
  });

  test("someone joining later is in it from their first hand", () => {
    const hand = summary({ dealtIn: ["a", "b", "c", "d"], won: { d: 300 } });
    expect(NIT.afterHand(ctx(hand)).state.players).toEqual(["a", "b", "c", "d"]);
  });
});

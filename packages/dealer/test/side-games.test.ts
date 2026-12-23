/**
 * The side games, played through the table: a bounty for winning in a row, the small-blind button
 * bounty and the 7-2 game. Side games settle when the next hand is dealt (or the game ends), so
 * anyone who wants to can show first.
 */
import { describe, expect, test } from "bun:test";
import { cards } from "../src/cards";
import { nets } from "../src/settle";
import { defaultSettings, type TableSettings, tableView } from "../src/table";
import { dealing, stackedRandom, Table } from "./helpers";

const THREE = ["hunter", "ann", "bob"];

function table(sideGames: TableSettings["sideGames"], players = THREE, random = stackedRandom()) {
  const t = new Table(defaultSettings({ sideGames }), { random });
  players.forEach((p, i) => {
    t.sit(p, i);
  });
  return t;
}

/** Each seated player's stack as the latest hand was dealt. */
const dealtWith = (t: Table) =>
  Object.fromEntries(
    t
      .of("hand-start")
      .at(-1)
      ?.players.map((p) => [p.player, p.stack]) ?? [],
  );

describe("bounty", () => {
  const bounty = [{ id: "bounty", config: { streak: 2, amount: 300 } }];

  test("winning N in a row collects from everyone else in the hand", () => {
    const t = table(bounty);
    t.deal();
    t.foldTo("ann");
    t.deal();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    const before = { ...t.hand.players };
    const events = t.deal();
    const paid = events.filter((e) => e.type === "side-game");
    expect(paid).toEqual([
      {
        type: "side-game",
        game: "bounty",
        player: "ann",
        text: "2 in a row: the bounty",
        transfers: [
          { from: "bob", to: "ann", amount: 300 },
          { from: "hunter", to: "ann", amount: 300 },
        ],
      },
    ]);
    expect(dealtWith(t)).toEqual({
      ann: (before.ann?.stack ?? 0) + 600,
      bob: (before.bob?.stack ?? 0) - 300,
      hunter: (before.hunter?.stack ?? 0) - 300,
    });
    expect(tableView(t.state, null).sideCounts.bounty?.ann).toBe(2);
    expect(t.state.sideGames.bounty).toEqual({ streaks: { ann: 2, bob: 0, hunter: 0 } });
  });

  test("every shown win after that pays again, until they lose a hand", () => {
    const t = table([{ id: "bounty", config: { streak: 3, amount: 500 } }]);
    const hand = (winner: string, show = true) => {
      t.foldTo(winner);
      if (show) t.do({ type: "show", player: winner });
      return t.deal().filter((e) => e.type === "side-game");
    };
    const chips = () => tableView(t.state, null).sideCounts.bounty?.ann;
    t.deal();
    expect([hand("ann"), hand("ann")]).toEqual([[], []]);
    for (const n of [3, 4, 5]) {
      const [paid, ...more] = hand("ann");
      expect(more).toEqual([]);
      expect(paid).toMatchObject({ player: "ann", text: `${n} in a row: the bounty` });
      expect(paid?.transfers.map((x) => [x.from, x.amount]).sort()).toEqual([
        ["bob", 500],
        ["hunter", 500],
      ]);
      expect(chips()).toBe(n);
    }
    expect(tableView(t.state, null).strip[0]?.text).toBe("ann 5 in a row · $5 each, every win");
    // Won but not shown: nobody pays, and they're still on it.
    expect(hand("ann", false)).toEqual([]);
    expect(chips()).toBe(5);
    expect(hand("ann")).toHaveLength(1);
    // Lost one: back to the start, and three more before it pays.
    expect(hand("bob")).toEqual([]);
    expect(chips()).toBe(0);
    expect([hand("ann"), hand("ann")]).toEqual([[], []]);
    expect(hand("ann")).toHaveLength(1);
  });

  test("after the first win, only a win you show counts; not showing leaves you where you were", () => {
    const three = [{ id: "bounty", config: { streak: 3, amount: 300 } }];
    const t = table(three);
    const chips = () => tableView(t.state, null).sideCounts.bounty?.ann;
    const win = (show: boolean) => {
      t.foldTo("ann");
      if (show) t.do({ type: "show", player: "ann" });
      t.deal();
    };
    t.deal();
    win(false);
    // The first is free.
    expect(chips()).toBe(1);
    win(false);
    win(false);
    expect(chips()).toBe(1);
    win(true);
    expect(chips()).toBe(2);
    expect(t.of("side-game")).toEqual([]);
    win(true);
    expect(t.of("side-game").map((e) => [e.player, e.transfers.length])).toEqual([["ann", 2]]);
    expect(chips()).toBe(3);
  });

  test("one card isn't enough to count", () => {
    const t = table(bounty);
    t.deal();
    t.foldTo("ann");
    t.deal();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann", cards: t.hand.players.ann?.hole.slice(0, 1) });
    t.deal();
    expect(t.of("side-game")).toEqual([]);
    expect(tableView(t.state, null).sideCounts.bounty?.ann).toBe(1);
  });

  test("a hand you're dealt and don't win resets your streak", () => {
    const t = table(bounty);
    t.deal();
    t.foldTo("ann");
    t.deal();
    expect(tableView(t.state, null).sideCounts.bounty?.ann).toBe(1);
    expect(tableView(t.state, null).strip).toEqual([
      { id: "bounty", icon: "🎯", text: "ann 1/2 · $3 each" },
    ]);
    t.foldTo("bob");
    t.deal();
    t.foldTo("ann");
    t.deal();
    expect(t.of("side-game")).toEqual([]);
    expect(t.state.sideGames.bounty).toEqual({ streaks: { ann: 1, bob: 0, hunter: 0 } });
  });

  test("a chopped pot counts as a win for everyone who chopped", () => {
    const chop = dealing(
      THREE,
      "hunter",
      { hunter: "2c 3d", ann: "4c 5d", bob: "6c 8d" },
      "Ah Kh Qh Jh Th",
    );
    const t = table(bounty, THREE, stackedRandom(chop));
    t.deal();
    t.fold("hunter");
    t.call("ann");
    t.checkDown();
    expect(t.hand.won).toEqual({ ann: 200, bob: 200 });
    t.deal();
    expect(t.state.sideGames.bounty).toEqual({ streaks: { ann: 1, bob: 1, hunter: 0 } });
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    expect(t.of("side-game").map((e) => [e.player, e.transfers.length])).toEqual([["ann", 2]]);
    expect(t.state.sideGames.bounty).toEqual({ streaks: { ann: 2, bob: 0, hunter: 0 } });
  });
});

describe("small-blind button bounty", () => {
  const sbBounty = [{ id: "sb-bounty", config: { amount: 50 } }];

  test("the button feeds it each hand, a small-blind winner takes it, and the rest goes back at the end", () => {
    const t = table(sbBounty);
    const kitty = () => t.state.sideGames["sb-bounty"];

    // Hand 1: hunter's button adds 50; bob wins from the big blind, so it stays.
    t.deal();
    expect(t.of("side-game")).toEqual([
      {
        type: "side-game",
        game: "sb-bounty",
        player: "hunter",
        text: "added $0.50 to the SB bounty",
        transfers: [{ from: "hunter", to: null, amount: 50 }],
      },
    ]);
    expect(dealtWith(t).hunter).toBe(9_950);
    expect(kitty()).toEqual({ pot: 50, paidIn: { hunter: 50 } });
    t.foldTo("bob");

    // Hand 2: ann's button adds 50; bob wins from the small blind.
    t.deal();
    expect(kitty()).toEqual({ pot: 100, paidIn: { hunter: 50, ann: 50 } });
    expect(tableView(t.state, null).strip).toEqual([
      { id: "sb-bounty", icon: "🔘", text: "SB bounty $1" },
    ]);
    expect(t.hand.order[1]).toBe("bob");
    t.foldTo("bob");

    // Hand 3: bob takes the 100 before his own button adds 50.
    const events = t.deal();
    expect(
      events.filter((e) => e.type === "side-game").map((e) => [e.player, e.transfers]),
    ).toEqual([
      ["bob", [{ from: null, to: "bob", amount: 100 }]],
      ["bob", [{ from: "bob", to: null, amount: 50 }]],
    ]);
    expect(kitty()).toEqual({ pot: 50, paidIn: { bob: 50 } });
    t.foldTo("ann"); // the small blind (hunter) folds: the bounty stays

    // The end: bob's 50 goes back to him.
    const end = t.do({ type: "end", by: "hunter" });
    expect(end.filter((e) => e.type === "side-game")).toEqual([
      {
        type: "side-game",
        game: "sb-bounty",
        player: null,
        text: "SB bounty handed back",
        transfers: [{ from: null, to: "bob", amount: 50 }],
      },
    ]);
    expect(kitty()).toEqual({ pot: 0, paidIn: {} });
    expect(t.of("game-end")[0]?.stacks).toEqual({ hunter: 9_650, ann: 9_950, bob: 10_400 });
    expect(Object.values(nets(t.state.ledger)).reduce((a, b) => a + b, 0)).toBe(0);
  });

  test("a button who can't cover it doesn't add", () => {
    const t = new Table(defaultSettings({ sideGames: sbBounty }));
    t.sit("hunter", 0, 4_000);
    t.sit("ann", 1, 4_000);
    const seat = t.seat("hunter");
    if (seat) seat.stack = 50; // as if he'd lost all but 50
    t.deal();
    expect(t.of("side-game")).toEqual([]);
    expect(t.state.sideGames["sb-bounty"]).toEqual({ pot: 0, paidIn: {} });
  });
});

describe("7-2", () => {
  const sevenDeuce = [{ id: "seven-deuce", config: { amount: 200 } }];
  const two = ["hunter", "ann"];

  test("7-2 pays only a winner who showed it", () => {
    const decks = [
      dealing(two, "hunter", { hunter: "7c 2d", ann: "7h 2s" }),
      dealing(two, "ann", { hunter: "7h 2s", ann: "Kd Qd" }),
      dealing(two, "hunter", { hunter: "7s 2c", ann: "Ah Kc" }, "7d 2h 9c Js 4d"),
    ];
    const t = table(sevenDeuce, two, stackedRandom(...decks));

    // Hand 1: hunter wins with 7-2 but doesn't show it; ann shows her 7-2, but she lost.
    t.deal();
    t.raise("hunter", 400);
    t.fold("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    expect(t.of("side-game")).toEqual([]);

    // Hand 2: hunter wins with 7-2 and shows it between hands.
    t.call("ann");
    t.raise("hunter", 400);
    t.fold("ann");
    expect(t.do({ type: "show", player: "hunter" })).toEqual([
      { type: "show", player: "hunter", cards: cards("7h 2s"), hands: [] },
    ]);
    const before = dealtWith(t);
    t.deal();
    expect(t.of("side-game")).toEqual([
      {
        type: "side-game",
        game: "seven-deuce",
        player: "hunter",
        text: "won with 7-2",
        transfers: [{ from: "ann", to: "hunter", amount: 200 }],
      },
    ]);
    expect(dealtWith(t)).toEqual({
      hunter: (before.hunter ?? 0) + 200 + 200,
      ann: (before.ann ?? 0) - 200 - 200,
    });

    // Hand 3: hunter wins a showdown with 7-2: shown at showdown, so it pays.
    t.call("hunter");
    t.checkDown();
    expect(t.hand.won).toEqual({ hunter: 400 });
    t.do({ type: "end", by: "hunter" });
    expect(t.of("side-game").map((e) => [e.player, e.transfers])).toEqual([
      ["hunter", [{ from: "ann", to: "hunter", amount: 200 }]],
      ["hunter", [{ from: "ann", to: "hunter", amount: 200 }]],
    ]);
  });
});

test("host changes take effect only after the current SB bounty has settled", () => {
  const t = table([{ id: "sb-bounty", config: { amount: 75 } }]);
  t.deal();
  const off = { type: "side-game-toggle", by: "hunter", id: "sb-bounty", enabled: false } as const;
  expect(() => t.do({ ...off, by: "ann" })).toThrow();
  expect(() => t.do({ ...off, id: "invalid", enabled: true })).toThrow();
  t.do(off);
  t.do({ ...off, enabled: true });
  expect(t.state.settings.sideGames[0]?.config).toEqual({ amount: 75 });
  t.do(off);
  t.do({ ...off, id: "bounty", enabled: true });
  expect(tableView(t.state, null).strip.map((g) => g.id)).toEqual(["sb-bounty"]);
  expect(t.state.sideGames["sb-bounty"]).toEqual({ pot: 75, paidIn: { hunter: 75 } });
  t.foldTo("ann");
  const events = t.deal();
  expect(
    events.some(
      (e) =>
        e.type === "side-game" &&
        e.game === "sb-bounty" &&
        e.transfers.some((x) => x.to === "ann" && x.amount === 75),
    ),
  ).toBe(true);
  expect(t.state.sideGames["sb-bounty"]).toBeUndefined();
  expect(t.state.sideGames.bounty).toBeDefined();
  expect(t.state.handSideGames).toBeUndefined();
});

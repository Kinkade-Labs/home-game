/**
 * The table, a game at a time: seating, the button, the clock, rebuys, bomb pots, dealer's choice,
 * the host's powers and the end. Hands are played through commands, as the app will.
 */
import { describe, expect, test } from "bun:test";
import {
  BETWEEN_HANDS_MS,
  FRIENDS,
  IDLE_END_MINUTES,
  PICK_SECONDS,
  TIME_BANK_SECONDS,
} from "../src/defaults";
import { NLHE } from "../src/rules/nlhe";
import type { GameType } from "../src/rules/types";
import { nets } from "../src/settle";
import {
  defaultSettings,
  nextAlarm,
  openTable,
  type SettingsInput,
  startIdleClock,
  TableError,
  tableView,
} from "../src/table";
import { dealing, stackedRandom, Table } from "./helpers";

const PLHE: GameType = {
  ...NLHE,
  id: "plhe",
  name: "Pot-limit Hold'em",
  short: "PLHE",
  betting: "pot-limit",
};
const TYPES = { nlhe: NLHE, plhe: PLHE };

/** A table with these players seated in seats 0, 1, 2…, nothing dealt yet. */
function seated(players: string[], settings: SettingsInput = {}, table?: Table) {
  const t = table ?? new Table(defaultSettings(settings));
  players.forEach((p, i) => {
    t.sit(p, i);
  });
  return t;
}

const handStarts = (t: Table) => t.of("hand-start");

describe("dealing", () => {
  test("a hand is dealt as soon as two players are sitting", () => {
    const t = new Table(defaultSettings());
    t.sit("hunter", 0);
    t.wake();
    expect(t.state.hand).toBeNull();
    expect(t.state.nextDealAt).toBeNull();
    t.sit("ann", 3);
    expect(t.state.nextDealAt).toBe(t.now);
    expect(nextAlarm(t.state)).toBe(t.now);
    t.wake();
    expect(handStarts(t)).toHaveLength(1);
    expect(handStarts(t)[0]).toMatchObject({
      hand: 1,
      game: "nlhe",
      button: "hunter",
      players: [
        { player: "hunter", stack: 10_000 },
        { player: "ann", stack: 10_000 },
      ],
    });
    // Each player is whispered their own two cards, and the clock runs for the first to act.
    expect(t.whispers.map((w) => [w.to, w.event.type])).toEqual([
      ["ann", "hole"],
      ["hunter", "hole"],
    ]);
    expect(t.state.deadline).toBe(t.now + 30_000);
    expect(nextAlarm(t.state)).toBe(t.now + 30_000);
  });

  test("the button moves each hand", () => {
    const t = seated(["hunter", "ann", "bob"]);
    const buttons: (number | null)[] = [];
    for (let i = 0; i < 4; i++) {
      t.deal();
      buttons.push(t.state.buttonSeat);
      t.foldTo(t.toAct);
    }
    expect(buttons).toEqual([0, 1, 2, 0]);
    expect(handStarts(t).map((h) => h.button)).toEqual(["hunter", "ann", "bob", "hunter"]);
  });

  test("the next hand deals after the pause between hands", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.fold("hunter");
    const ended = t.now;
    expect(t.state.nextDealAt).toBe(ended + BETWEEN_HANDS_MS);
    t.wake(BETWEEN_HANDS_MS - 1);
    expect(handStarts(t)).toHaveLength(1);
    t.wake(1);
    expect(handStarts(t)).toHaveLength(2);
  });

  test("a player who sits down mid-hand is dealt in the next hand", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.sit("bob", 5);
    expect(t.state.nextDealAt).toBeNull();
    expect(t.hand.order).toEqual(["hunter", "ann"]);
    t.fold("hunter");
    t.deal();
    expect(t.hand.order).toEqual(["ann", "bob", "hunter"]);
  });

  test("sitting down between hands doesn't cut the pause short", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.fold("hunter");
    const dealAt = t.state.nextDealAt;
    t.wake(1_000);
    t.sit("bob", 5);
    expect(t.state.nextDealAt).toBe(dealAt);
    t.wake(0);
    expect(handStarts(t)).toHaveLength(1);
  });
});

describe("the turn timer", () => {
  test("when time runs out a player who can't check folds, with a timeout in the log", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    expect(t.toAct).toBe("hunter");
    expect(t.wake(29_999)).toEqual([]);
    // First their time bank, then the fold (time-bank.test.ts).
    expect(t.wake(1).map((e) => e.type)).toEqual(["time-bank"]);
    const events = t.wake(TIME_BANK_SECONDS * 1000);
    expect(events[0]).toEqual({ type: "timeout", player: "hunter", action: "fold" });
    expect(events[1]).toEqual({ type: "fold", player: "hunter" });
    expect(t.hand.phase).toBe("done");
  });

  test("when time runs out a player who can check checks", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.call("hunter");
    expect(t.toAct).toBe("ann");
    const events = t.wake(30_000);
    expect(events.slice(0, 2)).toEqual([
      { type: "timeout", player: "ann", action: "check" },
      { type: "check", player: "ann" },
    ]);
    expect(t.hand.street).toBe("Flop");
    expect(t.state.deadline).toBe(t.now + 30_000);
  });

  test("the timer restarts with each action", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.wake(20_000);
    t.call("hunter");
    expect(t.wake(20_000)).toEqual([]);
    expect(t.wake(10_000)[0]).toMatchObject({ type: "timeout", player: "ann" });
  });
});

describe("leaving and losing connection", () => {
  test("a player who stands mid-hand is folded on their turn and stood up after the hand with what they had left", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal(); // hunter on the button, ann small blind, bob big blind
    t.do({ type: "stand", player: "bob" });
    expect(t.seat("bob")?.leaving).toBe(true);
    expect(t.of("stand")).toEqual([]);
    t.call("hunter");
    const events = t.call("ann");
    expect(events).toContainEqual({ type: "fold", player: "bob" });
    expect(t.hand.players.bob?.folded).toBe(true);
    t.checkDown();
    t.deal();
    expect(t.of("stand")).toEqual([{ type: "stand", player: "bob", stack: 9_800 }]);
    expect(t.seat("bob")).toBeNull();
    expect(t.state.ledger.bob).toEqual({ boughtIn: 10_000, cashedOut: 9_800 });
    expect(t.hand.order).toEqual(["ann", "hunter"]);
  });

  test("a player who stands on their turn folds at once", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    const events = t.do({ type: "stand", player: "hunter" });
    expect(events[0]).toEqual({ type: "fold", player: "hunter" });
    expect(t.toAct).toBe("ann");
  });

  test("a player who has folded stands up at once, leaving their bets in the pot", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.call("hunter");
    t.fold("ann");
    const events = t.do({ type: "stand", player: "ann" });
    expect(events).toEqual([{ type: "stand", player: "ann", stack: 9_900 }]);
    expect(t.state.ledger.ann).toEqual({ boughtIn: 10_000, cashedOut: 9_900 });
    t.check("bob");
    expect(t.hand.street).toBe("Flop");
  });

  test("a player who stood up mid-hand can sit back down once the hand is over, with the new buy-in", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.fold("hunter");
    t.do({ type: "stand", player: "hunter" });
    expect(() => t.sit("hunter", 5, 4_000)).toThrow("Sit back down once this hand is over.");
    t.call("ann");
    t.check("bob");
    t.checkDown();
    t.sit("hunter", 5, 4_000);
    expect(t.stack("hunter")).toBe(4_000);
    expect(t.state.ledger.hunter).toEqual({ boughtIn: 14_000, cashedOut: 10_000 });
    t.deal();
    expect(handStarts(t)[1]?.players).toContainEqual({ player: "hunter", stack: 4_000 });
  });

  test("a disconnected player plays on (the timer acts for them) and is sat out after the hand", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.do({ type: "connected", player: "bob", connected: false });
    expect(t.seat("bob")?.away).toBe(true);
    expect(t.hand.players.bob).toBeDefined();
    t.call("hunter");
    t.call("ann");
    t.wake(30_000); // bob's time runs out: he checks his option
    expect(t.hand.street).toBe("Flop");
    t.foldTo("hunter");
    t.deal();
    expect(t.of("sit-out")).toEqual([{ type: "sit-out", player: "bob", reason: "away" }]);
    expect(t.hand.order).toEqual(["ann", "hunter"]);
    // Coming back doesn't sit you in by itself.
    t.do({ type: "connected", player: "bob", connected: true });
    expect(t.seat("bob")).toMatchObject({ away: false, sittingOut: true });
    t.do({ type: "sit-in", player: "bob" });
    t.foldTo("hunter");
    t.deal();
    expect(t.hand.order).toContain("bob");
  });
});

describe("buy-ins and rebuys", () => {
  test("buy-ins must be within the table's limits", () => {
    const t = new Table(defaultSettings());
    expect(() => t.sit("hunter", 0, 3_999)).toThrow(TableError);
    expect(() => t.sit("hunter", 0, 20_001)).toThrow(TableError);
    expect(() => t.sit("hunter", 9)).toThrow("No such seat.");
    t.sit("hunter", 0, 4_000);
    expect(() => t.sit("ann", 0)).toThrow("That seat is taken.");
    expect(() => t.sit("hunter", 1)).toThrow("You're already seated.");
    expect(() => t.do({ type: "rebuy", player: "hunter", amount: 100 })).toThrow(TableError);
    expect(t.state.ledger).toEqual({ hunter: { boughtIn: 4_000, cashedOut: 0 } });
  });

  test("the host's own rebuy is approved at once", () => {
    const t = seated(["hunter"]);
    const events = t.do({ type: "rebuy", player: "hunter", amount: 5_000 });
    expect(events).toEqual([
      { type: "rebuy", player: "hunter", amount: 5_000, approvedBy: "hunter" },
    ]);
    expect(t.stack("hunter")).toBe(15_000);
    expect(t.state.ledger.hunter).toEqual({ boughtIn: 15_000, cashedOut: 0 });
  });

  test("a rebuy goes straight through, once, from the next hand", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    const rebuy = { type: "rebuy", player: "ann", amount: 5_000 } as const;
    expect(t.do(rebuy)).toEqual([{ ...rebuy, approvedBy: "ann" }]);
    expect(t.state.rebuyRequests).toEqual([]);
    // Tapped twice, it isn't bought twice.
    expect(() => t.do(rebuy)).toThrow("already in for the next hand");
    expect(t.state.ledger.ann?.boughtIn).toBe(15_000);
    expect(t.hand.players.ann?.stack).toBeLessThanOrEqual(10_000);
    t.foldTo("bob");
    t.deal();
    const [, second] = handStarts(t);
    expect(second?.players.find((p) => p.player === "ann")?.stack).toBeGreaterThan(14_000);
  });

  test("you can add up to the biggest stack at the table, or the most you can buy in for", () => {
    const t = seated(["hunter", "ann", "bob"]);
    const room = (p: string) => tableView(t.state, p).seats.find((s) => s?.player === p)?.rebuy;
    const add = (amount: number) => t.do({ type: "rebuy", player: "ann", amount });
    // Everyone has $100 and nobody's over the $200 buy-in: that's the ceiling.
    expect(room("ann")).toEqual({ min: 4_000, max: 10_000 });
    expect(() => add(10_001)).toThrow("Rebuy between $40 and $100.");
    // Bob gets well ahead: Ann may match him, in one go.
    (t.state.seats[2] as { stack: number }).stack = 45_000;
    expect(room("ann")).toEqual({ min: 4_000, max: 35_000 });
    expect(() => add(35_001)).toThrow(TableError);
    add(33_000);
    // Nearly there: less than a whole buy-in is fine.
    expect(room("ann")).toEqual({ min: 2_000, max: 2_000 });
    add(2_000);
    expect(t.stack("ann")).toBe(45_000);
    expect(room("ann")).toEqual({ min: 0, max: 0 });
    expect(() => add(4_000)).toThrow("the most you can");
    // Nobody else sees what you may add.
    expect(tableView(t.state, "bob").seats[1]?.rebuy).toBeUndefined();
  });

  test("a stack counts what's in the pot, so nobody tops up past the ceiling mid-hand", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.raise("hunter", 6_000);
    t.call("ann");
    expect(tableView(t.state, "ann").seats[1]?.rebuy?.max).toBe(10_000);
  });

  test("someone sitting down may match the biggest stack too", () => {
    const t = seated(["hunter", "ann"]);
    expect(tableView(t.state, null).buyIn).toEqual({ min: 4_000, max: 20_000 });
    (t.state.seats[1] as { stack: number }).stack = 45_000;
    expect(tableView(t.state, null).buyIn).toEqual({ min: 4_000, max: 45_000 });
    expect(() => t.sit("bob", 2, 45_001)).toThrow(TableError);
    t.sit("bob", 2, 45_000);
    expect(t.stack("bob")).toBe(45_000);
  });

  test("with match the stack off, nothing goes past the most you can buy in for", () => {
    const t = seated(["hunter", "ann"], { matchStack: false });
    (t.state.seats[1] as { stack: number }).stack = 45_000;
    expect(() => t.sit("bob", 2, 20_001)).toThrow(TableError);
    expect(() => t.do({ type: "rebuy", player: "hunter", amount: 10_001 })).toThrow(TableError);
    t.do({ type: "rebuy", player: "hunter", amount: 10_000 });
    expect(tableView(t.state, "ann").seats[1]?.rebuy?.max).toBe(0);
  });

  test("chips never go in during a hand: in it, folded, or not dealt in, they wait for the next", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.sit("cal", 3);
    t.fold("hunter");
    for (const player of ["hunter", "ann", "cal"]) {
      t.do({ type: "rebuy", player, amount: 5_000 });
      // Bought, and beside the stack: nothing in play has changed.
      expect(t.seat(player)).toMatchObject({ stack: 10_000, queuedRebuy: 5_000 });
      expect(t.hand.players[player]?.stack ?? 0).toBeLessThanOrEqual(10_000);
    }
    t.foldTo("bob");
    // Still waiting while the winner may show.
    expect(t.seat("cal")).toMatchObject({ stack: 10_000, queuedRebuy: 5_000 });
    t.deal();
    const next = handStarts(t)[1]?.players;
    expect(next).toContainEqual({ player: "cal", stack: 15_000 });
    expect(t.state.seats.every((s) => !s?.queuedRebuy)).toBe(true);
  });

  test("a game opened before automatic rebuys has them too", () => {
    const t = seated(["hunter", "ann"]);
    delete t.state.settings.autoRebuys;
    t.do({ type: "rebuy", player: "ann", amount: 5_000 });
    expect(t.stack("ann")).toBe(15_000);
  });

  test("turning them on lets anyone already waiting through", () => {
    const t = seated(["hunter", "ann"], { autoRebuys: false });
    t.do({ type: "rebuy", player: "ann", amount: 5_000 });
    expect(t.stack("ann")).toBe(10_000);
    const settings = { ...t.state.settings, autoRebuys: true };
    t.do({ type: "settings", by: "hunter", settings });
    expect(t.stack("ann")).toBe(15_000);
    expect(t.state.rebuyRequests).toEqual([]);
  });

  test("with automatic rebuys off, anyone else's waits for the host to approve it", () => {
    const t = seated(["hunter", "ann", "bob"], { autoRebuys: false });
    const events = t.do({ type: "rebuy", player: "ann", amount: 5_000 });
    expect(events).toEqual([{ type: "rebuy-request", player: "ann", amount: 5_000 }]);
    expect(t.stack("ann")).toBe(10_000);
    expect(tableView(t.state, "hunter").rebuyRequests).toEqual([{ player: "ann", amount: 5_000 }]);
    expect(tableView(t.state, "ann").rebuyRequests).toEqual([{ player: "ann", amount: 5_000 }]);
    expect(tableView(t.state, "bob").rebuyRequests).toEqual([]);
    expect(() => t.do({ type: "approve-rebuy", by: "bob", player: "ann" })).toThrow(
      "Only the host can do that.",
    );
    t.do({ type: "approve-rebuy", by: "hunter", player: "ann" });
    expect(t.stack("ann")).toBe(15_000);
    expect(t.state.ledger.ann).toEqual({ boughtIn: 15_000, cashedOut: 0 });
    expect(t.state.rebuyRequests).toEqual([]);
    expect(() => t.do({ type: "approve-rebuy", by: "hunter", player: "ann" })).toThrow(
      "No rebuy waiting from them.",
    );
  });

  test("a denied rebuy adds nothing", () => {
    const t = seated(["hunter", "ann"], { autoRebuys: false });
    t.do({ type: "rebuy", player: "ann", amount: 5_000 });
    const events = t.do({ type: "deny-rebuy", by: "hunter", player: "ann" });
    expect(events).toEqual([{ type: "rebuy-denied", player: "ann", by: "hunter" }]);
    expect(t.stack("ann")).toBe(10_000);
    expect(t.state.ledger.ann).toEqual({ boughtIn: 10_000, cashedOut: 0 });
    expect(t.state.rebuyRequests).toEqual([]);
  });

  test("a rebuy approved mid-hand for a player in the hand is added at the next deal", () => {
    const t = seated(["hunter", "ann"], { autoRebuys: false });
    t.deal();
    t.do({ type: "rebuy", player: "ann", amount: 5_000 });
    t.do({ type: "approve-rebuy", by: "hunter", player: "ann" });
    expect(tableView(t.state, null).seats[1]).toMatchObject({
      inPot: 200,
      queuedRebuy: 5000,
      stack: 9800,
    });
    expect(t.seat("ann")?.queuedRebuy).toBe(5_000);
    expect(t.hand.players.ann?.stack).toBe(9_800);
    expect(t.state.ledger.ann?.boughtIn).toBe(15_000);
    t.fold("hunter"); // ann wins 100 of hunter's
    expect(t.stack("ann")).toBe(10_100);
    t.deal();
    expect(t.seat("ann")?.queuedRebuy).toBe(0);
    expect(handStarts(t)[1]?.players).toContainEqual({ player: "ann", stack: 15_100 });
  });

  test("a broke player is sat out, and comes back in on a rebuy", () => {
    const decks = [
      dealing(
        ["hunter", "ann", "bob"],
        "hunter",
        { hunter: "Ah Ad", ann: "Kh Kd", bob: "7c 2d" },
        "3c 4d 9h Js Qc",
      ),
    ];
    const t = new Table(defaultSettings(), { random: stackedRandom(...decks) });
    t.sit("hunter", 0, 10_000);
    t.sit("ann", 1, 10_000);
    t.sit("bob", 2, 4_000);
    t.deal();
    t.raise("hunter", 4_000);
    t.fold("ann");
    t.call("bob"); // all-in, and loses
    expect(t.hand.phase).toBe("done");
    expect(t.stack("bob")).toBe(0);
    t.deal();
    expect(t.of("sit-out")).toEqual([{ type: "sit-out", player: "bob", reason: "broke" }]);
    expect(t.hand.order).toEqual(["ann", "hunter"]);
    expect(tableView(t.state, "bob").seats[2]?.canSelfRebuy).toBe(true);
    expect(() => t.do({ type: "rebuy", player: "bob", amount: 1 })).toThrow(TableError);
    const events = t.do({ type: "rebuy", player: "bob", amount: 4_000 });
    expect(t.state.rebuyRequests).toEqual([]);
    expect(tableView(t.state, "bob").seats[2]?.canSelfRebuy).toBe(false);
    expect(t.state.seats[2]?.queuedRebuy).toBe(4000);
    expect(events.map((e) => e.type)).toEqual(["sit-in", "rebuy"]);
    t.foldTo("hunter");
    t.deal();
    expect(t.hand.order).toContain("bob");
    expect(handStarts(t)[2]?.players).toContainEqual({ player: "bob", stack: 4_000 });
  });
});

describe("bomb pots", () => {
  test("a bomb pot comes every N hands", () => {
    const t = seated(["hunter", "ann", "bob"], {
      repeatingBombPots: [{ every: 3, gameType: null, boards: 1, ante: 500 }],
    });
    expect(tableView(t.state, null).lineup.repeating[0]).toMatchObject({ dueHand: 3, playsAt: 3 });
    for (let i = 0; i < 6; i++) {
      t.deal();
      if (t.hand.phase !== "done") t.foldTo(t.toAct);
    }
    expect(handStarts(t).map((h) => h.modifiers)).toEqual([
      [],
      [],
      ["bomb-pot"],
      [],
      [],
      ["bomb-pot"],
    ]);
    const starts = handStarts(t).map((h) => t.log.indexOf(h));
    const third = t.log.slice(starts[2], starts[3]);
    const posts = third.flatMap((e) => (e.type === "post" ? [[e.player, e.blind, e.amount]] : []));
    expect(posts).toEqual([
      ["bob", "ante", 500],
      ["hunter", "ante", 500],
      ["ann", "ante", 500],
    ]);
    expect(third.some((e) => e.type === "street" && e.street === "Preflop")).toBe(false);
  });

  test("the host can call a bomb pot for the next hand", () => {
    const t = seated(["hunter", "ann"]);
    expect(() => t.do({ type: "call-bomb-pot", by: "ann" })).toThrow(TableError);
    t.deal();
    t.do({ type: "call-bomb-pot", by: "hunter" });
    expect(t.hand.plan.modifiers).toEqual([]);
    expect(tableView(t.state, "ann").lineup.next).toMatchObject({
      gameType: "nlhe",
      bomb: { boards: 1, ante: 500 },
      main: false,
    });
    t.fold("hunter");
    t.deal();
    expect(t.hand.plan.modifiers).toEqual(["bomb-pot"]);
    expect(t.state.lineup).toEqual([]);
    t.checkDown();
    t.deal();
    expect(t.hand.plan.modifiers).toEqual([]);
  });
});

describe("dealer's choice", () => {
  const settings = defaultSettings({
    game: { mode: "dealers-choice", gameTypes: ["nlhe", "plhe"] },
  });

  test("the button picks before the first hand and the pick lasts an orbit; then the next hand's button picks", () => {
    const t = seated(["hunter", "ann", "bob"], {}, new Table(settings, { gameTypes: TYPES }));
    t.wake();
    expect(t.of("pick-due")).toEqual([
      { type: "pick-due", player: "hunter", gameTypes: ["nlhe", "plhe"] },
    ]);
    expect(t.state.hand).toBeNull();
    expect(t.state.deadline).toBe(t.now + PICK_SECONDS * 1000);
    expect(() => t.do({ type: "pick-game", player: "ann", game: "plhe" })).toThrow(
      "It isn't your pick.",
    );
    expect(() => t.do({ type: "pick-game", player: "hunter", game: "stud" })).toThrow(TableError);
    t.do({ type: "pick-game", player: "hunter", game: "plhe" });
    expect(t.of("game-pick")).toEqual([
      { type: "game-pick", player: "hunter", game: "plhe", auto: false },
    ]);
    for (let i = 0; i < 4; i++) {
      t.deal();
      t.foldTo(t.toAct);
    }
    expect(handStarts(t).map((h) => [h.game, h.button])).toEqual([
      ["plhe", "hunter"],
      ["plhe", "ann"],
      ["plhe", "bob"],
      ["plhe", "hunter"],
    ]);
    // An orbit is one hand more than the players, so the pick passes to the left.
    t.deal();
    expect(t.of("pick-due").map((p) => p.player)).toEqual(["hunter", "ann"]);
    expect(handStarts(t)).toHaveLength(4);
  });

  test("a picker who runs out of time keeps the last game", () => {
    const t = seated(["hunter", "ann"], {}, new Table(settings, { gameTypes: TYPES }));
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "plhe" });
    for (let i = 0; i < 3; i++) {
      t.deal();
      t.foldTo(t.toAct);
    }
    t.deal();
    expect(t.of("pick-due").at(-1)?.player).toBe("ann");
    t.wake(PICK_SECONDS * 1000);
    expect(t.of("game-pick").at(-1)).toEqual({
      type: "game-pick",
      player: "ann",
      game: "plhe",
      auto: true,
    });
    expect(handStarts(t).at(-1)?.game).toBe("plhe");
  });

  test("a first picker who runs out of time gets the first game on the list", () => {
    const t = seated(["hunter", "ann"], {}, new Table(settings, { gameTypes: TYPES }));
    t.wake();
    t.wake(PICK_SECONDS * 1000);
    expect(t.of("game-pick")).toEqual([
      { type: "game-pick", player: "hunter", game: "nlhe", auto: true },
    ]);
    expect(handStarts(t)[0]?.game).toBe("nlhe");
  });
});

describe("the host", () => {
  test("host-only commands are refused for everyone else", () => {
    const t = seated(["hunter", "ann"]);
    t.do({ type: "rebuy", player: "ann", amount: 5_000 });
    const refused = [
      { type: "approve-rebuy", by: "ann", player: "ann" },
      { type: "deny-rebuy", by: "ann", player: "ann" },
      { type: "settings", by: "ann", settings: defaultSettings() },
      { type: "call-bomb-pot", by: "ann" },
      { type: "end", by: "ann" },
    ] as const;
    for (const command of refused) {
      expect(() => t.do(command)).toThrow("Only the host can do that.");
    }
    expect(t.state.status).toBe("open");
  });

  test("settings changes take effect from the next hand", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    const bigger = defaultSettings({ stakes: { smallBlind: 200, bigBlind: 400, ante: 0 } });
    const events = t.do({ type: "settings", by: "hunter", settings: bigger });
    expect(events).toEqual([{ type: "settings", by: "hunter", settings: bigger }]);
    expect(t.hand.plan.blinds).toEqual({ small: 100, big: 200 });
    t.fold("hunter");
    t.deal();
    expect(t.hand.plan.blinds).toEqual({ small: 200, big: 400 });
    const posts = t.of("post").slice(-2);
    expect(posts.map((p) => p.amount)).toEqual([200, 400]);
  });

  test("bad settings are refused", () => {
    const t = seated(["hunter", "ann"]);
    const bad = defaultSettings({ stakes: { smallBlind: 200, bigBlind: 100, ante: 0 } });
    expect(() => t.do({ type: "settings", by: "hunter", settings: bad })).toThrow(TableError);
    const fewer = defaultSettings({ seats: 1 });
    expect(() => t.do({ type: "settings", by: "hunter", settings: fewer })).toThrow(TableError);
  });

  test("ending mid-hand lets the hand finish, then the game ends with the ledger, which nets to zero", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.do({ type: "rebuy", player: "hunter", amount: 5_000 });
    t.deal();
    t.foldTo("bob");
    t.deal();
    const events = t.do({ type: "end", by: "hunter" });
    expect(events).toEqual([{ type: "ending", by: "hunter" }]);
    expect(t.state.status).toBe("ending");
    expect(() => t.sit("dee", 5)).toThrow(TableError);
    expect(() => t.do({ type: "rebuy", player: "ann", amount: 5_000 })).toThrow(TableError);
    t.checkDown();
    expect(t.state.status).toBe("ending");
    t.deal();
    expect(t.state.status).toBe("ended");
    const end = t.of("game-end");
    expect(end).toHaveLength(1);
    const stacks = end[0]?.stacks ?? {};
    const after = t.hand.players;
    expect(stacks).toEqual({
      hunter: after.hunter?.stack ?? -1,
      ann: after.ann?.stack ?? -1,
      bob: after.bob?.stack ?? -1,
    });
    expect(end[0]?.ledger).toEqual(t.state.ledger);
    expect(t.state.ledger.hunter?.boughtIn).toBe(15_000);
    const net = Object.values(nets(t.state.ledger)).reduce((a, b) => a + b, 0);
    expect(net).toBe(0);
    expect(handStarts(t)).toHaveLength(2);
    expect(t.state.seats.every((s) => s === null)).toBe(true);
    expect(nextAlarm(t.state)).toBeNull();
    expect(() => t.sit("dee", 5)).toThrow("This game is over.");
    expect(t.wake(60_000)).toEqual([]);
  });

  test("ending between hands ends the game at once", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.fold("hunter");
    const events = t.do({ type: "end", by: "hunter" });
    expect(events.map((e) => e.type)).toEqual(["ending", "game-end"]);
    expect(t.state.ledger).toEqual({
      hunter: { boughtIn: 10_000, cashedOut: 9_900 },
      ann: { boughtIn: 10_000, cashedOut: 10_100 },
    });
  });
});

describe("reactions and showing", () => {
  test("reactions are logged and checked", () => {
    const t = seated(["hunter", "ann"]);
    expect(t.do({ type: "react", from: "ann", to: "hunter", kind: "clown" })).toEqual([
      { type: "reaction", from: "ann", to: "hunter", kind: "clown" },
    ]);
    expect(() => t.do({ type: "react", from: "ann", to: "hunter", kind: "poop" as never })).toThrow(
      "No such reaction.",
    );
    expect(() => t.do({ type: "react", from: "ann", to: "ann", kind: "rat" })).toThrow(
      "Aim it at someone else.",
    );
    // The friends come to your own seat too.
    for (const kind of FRIENDS) {
      expect(t.do({ type: "react", from: "ann", to: "ann", kind })).toHaveLength(1);
      expect(t.do({ type: "react", from: "ann", to: "hunter", kind })).toHaveLength(1);
    }
    expect(() => t.do({ type: "react", from: "zed", to: "zed", kind: "jack" })).toThrow();
    expect(() => t.do({ type: "react", from: "ann", to: "zed", kind: "rat" })).toThrow(
      "They aren't at the table.",
    );
  });

  test("cards can be shown only between hands, by someone who was in the hand", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    expect(() => t.do({ type: "show", player: "hunter" })).toThrow(TableError);
    t.fold("hunter");
    t.sit("bob", 4);
    expect(() => t.do({ type: "show", player: "bob" })).toThrow(TableError);
    const events = t.do({ type: "show", player: "hunter" });
    expect(events).toEqual([
      { type: "show", player: "hunter", cards: t.hand.players.hunter?.hole ?? [], hands: [] },
    ]);
    t.deal();
    expect(() => t.do({ type: "show", player: "hunter" })).toThrow(TableError);
  });
});

describe("bomb pots as another game, and ante games", () => {
  test("a Hold'em game's bomb pots can play as double-board PLO", () => {
    const t = seated(
      ["hunter", "ann", "bob"],
      {},
      new Table(
        defaultSettings({
          repeatingBombPots: [{ every: 2, gameType: "plo", boards: 2, ante: 500 }],
        }),
      ),
    );
    t.deal();
    t.foldTo(t.toAct);
    t.deal();
    const starts = t.log.filter((e) => e.type === "hand-start");
    expect(
      starts.map((h) => (h.type === "hand-start" ? [h.game, h.boards, h.modifiers] : [])),
    ).toEqual([
      ["nlhe", 1, []],
      ["plo", 2, ["bomb-pot"]],
    ]);
    expect(t.state.hand?.players.hunter?.hole.length).toBe(4);
  });

  test("an ante game antes the small blind unless the table or the host says otherwise", () => {
    const t = new Table(
      defaultSettings({ seats: 8, game: { mode: "fixed", gameType: "celestial" } }),
    );
    expect(tableView(t.state, null).stakesByGame.celestial?.ante).toBe(100);
    expect(
      () =>
        new Table(
          defaultSettings({
            seats: 8,
            game: { mode: "fixed", gameType: "celestial" },
            stakesByGame: { celestial: { ante: 0 } },
          }),
        ),
    ).toThrow("Celestial needs an ante.");
    expect(
      () =>
        new Table(
          defaultSettings({
            seats: 8,
            game: { mode: "fixed", gameType: "celestial" },
            stakes: { smallBlind: 100, bigBlind: 200, ante: 100 },
          }),
        ),
    ).not.toThrow();
  });
});

describe("between hands and seat status", () => {
  test("rabbit is public once, tied to this deal, and leaves the scored board alone", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    const hunt = { type: "rabbit", hand: 1 } as const;
    expect(() => t.do(hunt)).toThrow(TableError);
    t.fold(t.toAct);
    const cards = t.hand.deck.slice(-5).reverse();
    expect(tableView(t.state, null).hand?.canRabbit).toBe(true);
    expect(t.do(hunt)).toEqual([{ type: "rabbit", boards: [cards] }]);
    expect(tableView(t.state, null).hand?.rabbit).toEqual([cards]);
    expect(t.hand.boards).toEqual([[]]);
    expect(t.do(hunt)).toEqual([]);
    expect(t.of("rabbit")).toHaveLength(1);
    t.deal();
    expect(t.hand.rabbit).toBeUndefined();
    t.fold(t.toAct);
    expect(() => t.do(hunt)).toThrow(TableError);
  });

  test("a double-board bomb pot alternates turns and rivers", () => {
    const t = seated(["hunter", "ann"], {
      game: { mode: "fixed", gameType: "plo", bomb: { boards: 2, ante: 200 } },
    });
    t.deal();
    t.fold(t.toAct);
    const [a, b, c, d] = t.hand.deck.slice(-4).reverse() as [string, string, string, string];
    expect(t.do({ type: "rabbit", hand: 1 })).toEqual([
      {
        type: "rabbit",
        boards: [
          [a, c],
          [b, d],
        ],
      },
    ]);
  });

  test("seat status requires a seat, is public without logging, and clears", () => {
    const t = seated(["hunter", "ann"]);
    const set = { type: "seat-status", player: "ann", status: "🔥" } as const;
    expect(() => t.do({ ...set, player: "watcher" })).toThrow(TableError);
    expect(() => t.do({ ...set, status: "invalid" as never })).toThrow(TableError);
    expect(t.do(set)).toEqual([]);
    t.deal();
    expect(tableView(t.state, null).seats[1]?.status).toBe("🔥");
    expect(t.do({ ...set, status: null })).toEqual([]);
    expect(tableView(t.state, null).seats[1]?.status).toBeUndefined();
  });
});

describe("host pause", () => {
  test("finishes the hand on its clock, closes it once and waits for the host", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    const clock = nextAlarm(t.state);
    expect(() => t.do({ type: "pause", by: "ann" })).toThrow(TableError);
    expect(t.do({ type: "pause", by: "hunter" })).toEqual([{ type: "pause", by: "hunter" }]);
    expect(nextAlarm(t.state)).toBe(clock);
    expect(tableView(t.state, "ann").paused).toBe(true);
    t.foldTo("ann");
    t.wake(BETWEEN_HANDS_MS);
    expect(t.state.handClosed).toBe(true);
    t.do({ type: "sit-out", player: "ann" });
    t.do({ type: "sit-in", player: "ann" });
    // Nothing deals; only the idle end is due.
    expect(nextAlarm(t.state)).toBe(t.state.idleEndsAt ?? null);
    expect(() => t.do({ type: "resume", by: "ann" })).toThrow(TableError);
    expect(t.do({ type: "resume", by: "hunter" })).toEqual([{ type: "resume", by: "hunter" }]);
    t.wake();
    expect(handStarts(t)).toHaveLength(2);
  });

  test("reopens lineup offers, and can end without resuming", () => {
    const t = seated(["hunter", "ann"]);
    t.do({ type: "call-bomb-pot", by: "hunter" });
    t.wake();
    expect(t.state.sitOut).toBeTruthy();
    t.do({ type: "pause", by: "hunter" });
    expect(nextAlarm(t.state)).toBe(t.state.idleEndsAt ?? null);
    t.wake(60000);
    expect(t.state.handNumber).toBe(0);
    t.do({ type: "resume", by: "hunter" });
    t.wake();
    expect(t.state.sitOut).toBeTruthy();
    t.do({ type: "pause", by: "hunter" });
    t.do({ type: "end", by: "hunter" });
    expect(t.state.status).toBe("ended");
  });
});

test("a caller doesn't replace the raiser, and the next street clears the wager", () => {
  const t = seated(["hunter", "ann", "bob"]);
  t.deal();
  t.raise("hunter", 500);
  t.call("ann");
  expect(tableView(t.state, "bob").hand?.wager).toEqual({ player: "hunter", kind: "raise" });
  t.call("bob");
  expect(tableView(t.state, "bob").hand?.wager).toBeUndefined();
});

describe("ending an idle game", () => {
  const IDLE_MS = IDLE_END_MINUTES * 60_000;

  test("a game nobody plays at ends itself", () => {
    const t = new Table(defaultSettings());
    expect(nextAlarm(t.state)).toBe(t.now + IDLE_MS);
    expect(t.wake(IDLE_MS - 1)).toEqual([]);
    expect(t.state.status).toBe("open");
    const events = t.wake(1);
    expect(events.map((e) => e.type)).toEqual(["idle-end", "game-end"]);
    expect(events[0]).toEqual({ type: "idle-end", minutes: IDLE_END_MINUTES });
    expect(t.state.status).toBe("ended");
    expect(nextAlarm(t.state)).toBeNull();
  });

  test("only a dealt hand keeps it going; a paused game is idle too", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    const dealtAt = t.now;
    t.do({ type: "pause", by: "hunter" });
    t.foldTo("hunter");
    t.wake(BETWEEN_HANDS_MS);
    // Sitting down and chat-like comings and goings don't count.
    t.wake(10 * 60_000);
    t.sit("bea", 2);
    expect(nextAlarm(t.state)).toBe(dealtAt + IDLE_MS);
    t.wake(dealtAt + IDLE_MS - 1 - t.now);
    expect(t.state.status).toBe("open");
    const events = t.wake(1);
    expect(events.map((e) => e.type)).toEqual(["idle-end", "game-end"]);
    expect(t.state.status).toBe("ended");
    // Everyone cashes out what they have, as when the host ends it.
    const ledger = Object.values(t.state.ledger);
    const cashed = ledger.reduce((sum, l) => sum + l.cashedOut, 0);
    const bought = ledger.reduce((sum, l) => sum + l.boughtIn, 0);
    expect(cashed).toBe(bought);
  });

  test("a game opened before auto-end starts its clock from its last deal", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    const dealtAt = t.now;
    t.foldTo("hunter");
    t.do({ type: "pause", by: "hunter" });
    t.wake(BETWEEN_HANDS_MS);
    // As stored before auto-end: no clock.
    delete t.state.idleEndsAt;
    t.now = dealtAt + 2 * IDLE_MS;
    startIdleClock(t.state, dealtAt);
    expect(nextAlarm(t.state)).toBe(dealtAt + IDLE_MS);
    expect(t.wake().map((e) => e.type)).toEqual(["idle-end", "game-end"]);
    // Only a clock that's missing: a running one is left alone.
    const u = new Table(defaultSettings());
    const running = u.state.idleEndsAt;
    startIdleClock(u.state, 0);
    expect(u.state.idleEndsAt).toBe(running);
  });

  test("a new hand pushes the end back", () => {
    const t = seated(["hunter", "ann"]);
    t.deal();
    t.foldTo("hunter");
    t.wake(IDLE_MS / 2);
    t.foldTo("ann");
    const lastDeal = t.state.hand?.number;
    expect(t.state.handNumber).toBe(2);
    expect(lastDeal).toBe(2);
    expect(t.state.idleEndsAt).toBe(t.now + IDLE_MS);
  });
});

describe("the host starts the game", () => {
  const waiting = () => {
    const t = new Table(defaultSettings());
    t.state = openTable("t1", "Sunday", "hunter", defaultSettings(), {
      now: t.now,
      waitForStart: true,
    }).state;
    return t;
  };

  test("nothing deals until the host starts it, with two ready", () => {
    const t = waiting();
    t.sit("ann", 0);
    expect(() => t.do({ type: "start", by: "hunter" })).toThrow(TableError);
    t.sit("bob", 1);
    t.sit("cat", 2);
    t.do({ type: "sit-out", player: "cat" });
    t.do({ type: "sit-in", player: "cat" });
    t.do({ type: "call-bomb-pot", by: "hunter" });
    t.wake(60_000);
    expect(t.state.handNumber).toBe(0);
    expect(nextAlarm(t.state)).toBe(t.state.idleEndsAt ?? null);
    expect(tableView(t.state, "ann").started).toBe(false);
    expect(() => t.do({ type: "pause", by: "hunter" })).toThrow(TableError);
    expect(() => t.do({ type: "start", by: "ann" })).toThrow(TableError);
    expect(t.do({ type: "start", by: "hunter" })).toEqual([{ type: "start", by: "hunter" }]);
    // A second tap changes nothing.
    expect(t.do({ type: "start", by: "hunter" })).toEqual([]);
    expect(tableView(t.state, "ann").started).toBe(true);
    t.deal();
    expect(t.state.handNumber).toBe(1);
  });

  test("a game nobody starts ends itself, and the host can end it", () => {
    const t = waiting();
    t.sit("ann", 0);
    t.sit("bob", 1);
    t.wake(IDLE_END_MINUTES * 60_000);
    expect(t.state.status).toBe("ended");
    const u = waiting();
    u.sit("ann", 0);
    u.do({ type: "end", by: "hunter" });
    expect(u.state.status).toBe("ended");
  });
});

/**
 * The lineup: the main game, what the host lines up (games for some hands, orbits, "from now
 * on", bomb pots), repeating bomb pots, dealer's choice picks, "sit this one out", and games
 * stored before the lineup.
 */
import { describe, expect, test } from "bun:test";
import { PICK_SECONDS, SIT_OUT_SECONDS } from "../src/defaults";
import { insertEntry, type LineupEntry, type LineupPlay, lineupEntries } from "../src/lineup";
import { NLHE } from "../src/rules/nlhe";
import type { GameType } from "../src/rules/types";
import {
  defaultSettings,
  normalizeSettings,
  type SettingsInput,
  type TableState,
  tableView,
  upgradeTable,
} from "../src/table";
import { Table } from "./helpers";

function seated(
  players: string[],
  settings: SettingsInput = {},
  gameTypes?: Record<string, GameType>,
) {
  const t = new Table(defaultSettings({ seats: 6, ...settings }), gameTypes ? { gameTypes } : {});
  players.forEach((p, i) => {
    t.sit(p, i);
  });
  return t;
}

const PLO_HANDS = (hands: number): LineupPlay => ({
  kind: "game",
  gameType: "plo",
  length: { kind: "hands", hands },
});
const PLO_ORBIT: LineupPlay = { kind: "game", gameType: "plo", length: { kind: "orbit" } };
const PLO_BOMB: LineupPlay = {
  kind: "bomb-pot",
  bomb: { gameType: "plo", boards: 2, ante: 500 },
};

/** Folds the hand in play to its end. */
function finish(t: Table) {
  if (t.state.hand && t.state.hand.phase !== "done") t.foldTo(t.toAct);
}

const starts = (t: Table) => t.of("hand-start");
const games = (t: Table) => starts(t).map((h) => (h.modifiers.length ? `${h.game} bomb` : h.game));

describe("the lineup", () => {
  test("only the host changes it", () => {
    const t = seated(["hunter", "ann", "bob"]);
    for (const command of [
      { type: "lineup-add", by: "ann", play: PLO_HANDS(2), start: { kind: "next" } },
      { type: "lineup-remove", by: "ann", id: "e1" },
      { type: "lineup-move", by: "ann", id: "e1", to: 0 },
      { type: "main-game", by: "ann", game: { mode: "fixed", gameType: "plo" } },
    ] as const) {
      expect(() => t.do(command)).toThrow("Only the host can do that.");
    }
  });

  test("a few hands of another game play next, then the main game again", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.do({ type: "lineup-add", by: "hunter", play: PLO_HANDS(2), start: { kind: "next" } });
    const view = tableView(t.state, "ann").lineup;
    expect(view.main).toEqual({ mode: "fixed", gameType: "nlhe" });
    expect(view.entries).toMatchObject([{ id: "e1", fromHand: 2, toHand: 3, hands: 2 }]);
    expect(view.next).toEqual({ gameType: "plo", bomb: null, main: false, entryId: "e1" });
    for (let i = 0; i < 3; i++) {
      finish(t);
      t.deal();
    }
    finish(t);
    expect(games(t)).toEqual(["nlhe", "plo", "plo", "nlhe"]);
    expect(t.state.lineup).toEqual([]);
    expect(t.of("lineup-add")[0]).toMatchObject({ by: "hunter", text: "2 hands of PLO" });
  });

  test("'in N hands' waits N main-game hands; 'after' goes after the queue", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.do({ type: "lineup-add", by: "hunter", play: PLO_BOMB, start: { kind: "in", hands: 2 } });
    t.do({ type: "lineup-add", by: "hunter", play: PLO_HANDS(1), start: { kind: "after" } });
    expect(tableView(t.state, null).lineup.entries).toMatchObject([
      { id: "e1", wait: 2, fromHand: 4, toHand: 4 },
      { id: "e2", wait: 0, fromHand: 5, toHand: 5 },
    ]);
    for (let i = 0; i < 5; i++) {
      finish(t);
      t.deal();
    }
    expect(games(t)).toEqual(["nlhe", "nlhe", "nlhe", "plo bomb", "plo", "nlhe"]);
  });

  test("a new entry goes in front of what's queued, or after the entry covering its hand", () => {
    const a: LineupEntry = {
      id: "a",
      play: PLO_ORBIT,
      wait: 0,
      source: { kind: "host" },
      handsLeft: null,
    };
    const b = { ...a, id: "b", play: PLO_BOMB };
    const lineup = insertEntry([], a, { kind: "next" }, 4);
    expect(insertEntry(lineup, b, { kind: "next" }, 4).map((e) => e.id)).toEqual(["b", "a"]);
    // Hand 2 from now is inside the orbit (4 hands): it goes after it.
    const later = insertEntry(lineup, b, { kind: "in", hands: 2 }, 4);
    expect(later.map((e) => [e.id, e.wait])).toEqual([
      ["a", 0],
      ["b", 0],
    ]);
    // Past the end: it waits the difference.
    const far = insertEntry(lineup, b, { kind: "in", hands: 6 }, 4);
    expect(far.map((e) => [e.id, e.wait])).toEqual([
      ["a", 0],
      ["b", 2],
    ]);
    // Something going in front of a waiting entry keeps that one at its hand.
    const c = { ...a, id: "c", play: PLO_HANDS(1) };
    const kept = insertEntry(far, c, { kind: "in", hands: 4 }, 4);
    expect(lineupEntries(kept, 10, 4).map((e) => [e.id, e.fromHand])).toEqual([
      ["a", 10],
      ["c", 14],
      ["b", 16],
    ]);
    // Inside an orbit with something queued behind it: straight after the orbit, never a
    // negative wait (an entry waiting less than nothing never comes round: the table stalls).
    const two = insertEntry(lineup, { ...b, id: "d" }, { kind: "after" }, 4);
    const behind = insertEntry(two, c, { kind: "in", hands: 3 }, 4);
    expect(behind.map((e) => [e.id, e.wait])).toEqual([
      ["a", 0],
      ["c", 0],
      ["d", 0],
    ]);
  });

  test("an orbit is once round with the button, however many sit a hand out", () => {
    const t = seated(["hunter", "ann", "bob", "cal"]);
    t.deal();
    t.do({ type: "lineup-add", by: "hunter", play: PLO_ORBIT, start: { kind: "next" } });
    expect(tableView(t.state, null).lineup.entries[0]).toMatchObject({ hands: 4, toHand: 5 });
    finish(t);
    // Ann, whose button it is, sits the first PLO hand out: the orbit is still four hands.
    t.wake(t.state.nextDealAt ? t.state.nextDealAt - t.now : 0);
    t.do({ type: "sit-this-out", player: "ann", out: true });
    t.wake(SIT_OUT_SECONDS * 1000);
    expect(t.hand.order).not.toContain("ann");
    // The button falls to her right (Hunter), so the blinds are where they'd have been.
    expect(
      t
        .of("post")
        .slice(-2)
        .map((p) => [p.player, p.blind]),
    ).toEqual([
      ["bob", "small"],
      ["cal", "big"],
    ]);
    for (let i = 0; i < 4; i++) {
      finish(t);
      t.deal();
    }
    expect(games(t)).toEqual(["nlhe", "plo", "plo", "plo", "plo", "nlhe"]);
    // The button went round once in the orbit (Ann's turn played from Hunter's seat).
    expect(starts(t).map((h) => h.button)).toEqual([
      "hunter",
      "hunter",
      "bob",
      "cal",
      "hunter",
      "ann",
    ]);
  });

  test("'from now on' makes it the main game", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.do({
      type: "lineup-add",
      by: "hunter",
      play: { kind: "game", gameType: "plo", length: { kind: "from-now-on" } },
      start: { kind: "next" },
    });
    finish(t);
    const events = t.deal();
    expect(events.some((e) => e.type === "sit-out-ask")).toBe(false);
    expect(events).toContainEqual({
      type: "main-game",
      by: null,
      game: { mode: "fixed", gameType: "plo" },
    });
    expect(t.state.settings.game).toEqual({ mode: "fixed", gameType: "plo" });
    expect(t.hand.plan.gameTypeId).toBe("plo");
  });

  test("the host moves and removes entries, and changes the main game", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.do({ type: "lineup-add", by: "hunter", play: PLO_HANDS(1), start: { kind: "after" } });
    t.do({ type: "lineup-add", by: "hunter", play: PLO_BOMB, start: { kind: "after" } });
    t.do({ type: "lineup-move", by: "hunter", id: "e2", to: 0 });
    expect(t.state.lineup.map((e) => e.id)).toEqual(["e2", "e1"]);
    t.do({ type: "lineup-remove", by: "hunter", id: "e2" });
    expect(t.state.lineup.map((e) => e.id)).toEqual(["e1"]);
    expect(() => t.do({ type: "lineup-remove", by: "hunter", id: "e9" })).toThrow("No such entry.");
    t.do({ type: "main-game", by: "hunter", game: { mode: "fixed", gameType: "plo" } });
    expect(t.of("main-game").at(-1)).toEqual({
      type: "main-game",
      by: "hunter",
      game: { mode: "fixed", gameType: "plo" },
    });
    expect(tableView(t.state, null).lineup.main).toEqual({ mode: "fixed", gameType: "plo" });
  });

  test("the main game can be a bomb pot: every hand double-board PLO, no sit-out ask", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.do({
      type: "main-game",
      by: "hunter",
      game: { mode: "fixed", gameType: "plo", bomb: { boards: 2, ante: 500 } },
    });
    t.deal();
    finish(t);
    t.deal();
    expect(games(t)).toEqual(["plo bomb", "plo bomb"]);
    expect(t.of("sit-out-ask")).toEqual([]);
    expect(() =>
      t.do({
        type: "main-game",
        by: "hunter",
        game: { mode: "fixed", gameType: "27td", bomb: { boards: 2, ante: 500 } },
      }),
    ).toThrow("can't be a bomb pot");
  });

  test("it refuses what can't be played", () => {
    const t = seated(["hunter", "ann"], { seats: 9 });
    const add = (play: LineupPlay) =>
      t.do({ type: "lineup-add", by: "hunter", play, start: { kind: "next" } });
    expect(() => add({ kind: "game", gameType: "razz", length: { kind: "orbit" } })).toThrow(
      "No game type razz.",
    );
    expect(() => add({ kind: "game", gameType: "destino", length: { kind: "orbit" } })).toThrow(
      "¡Destino! is a hand of its own: line it up on its own.",
    );
    expect(() => add({ kind: "destino", stake: 0 })).toThrow("¡Destino! needs a stake.");
    expect(() => add(PLO_HANDS(0))).toThrow("Play 1 to 100 hands.");
    expect(() =>
      add({ kind: "bomb-pot", bomb: { gameType: "plo", boards: 3 as 2, ante: 500 } }),
    ).toThrow("One board or two.");
    expect(() => add({ kind: "bomb-pot", bomb: { gameType: "plo", boards: 2, ante: 0 } })).toThrow(
      "A bomb pot needs an ante.",
    );
  });

  test("calling a bomb pot lines up the host's bomb pot for the next hand", () => {
    const t = seated(["hunter", "ann", "bob"], {
      bombPot: { gameType: "plo", boards: 2, ante: 300 },
    });
    t.deal();
    t.do({ type: "call-bomb-pot", by: "hunter" });
    expect(t.state.lineup[0]?.play).toEqual({
      kind: "bomb-pot",
      bomb: { gameType: "plo", boards: 2, ante: 300 },
    });
    finish(t);
    t.deal();
    expect(starts(t).at(-1)).toMatchObject({ game: "plo", boards: 2, modifiers: ["bomb-pot"] });
  });
});

describe("bomb pots for a while", () => {
  const add = (t: Table, play: LineupPlay) =>
    t.do({ type: "lineup-add", by: "hunter", play, start: { kind: "next" } });

  test("a few in a row, then the main game again", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    add(t, { ...PLO_BOMB, length: { kind: "hands", hands: 3 } } as LineupPlay);
    expect(tableView(t.state, null).lineup.entries).toMatchObject([
      { fromHand: 2, toHand: 4, hands: 3 },
    ]);
    expect(t.of("lineup-add")[0]?.text).toBe("3 PLO bomb pots · two boards");
    for (let i = 0; i < 4; i++) {
      finish(t);
      t.deal();
    }
    expect(games(t)).toEqual(["nlhe", "plo bomb", "plo bomb", "plo bomb", "nlhe"]);
  });

  test("from now on they're the main game, and count", () => {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    add(t, { ...PLO_BOMB, length: { kind: "from-now-on" } } as LineupPlay);
    finish(t);
    t.deal();
    finish(t);
    t.deal();
    expect(games(t)).toEqual(["nlhe", "plo bomb", "plo bomb"]);
    expect(t.state.settings.game).toEqual({
      mode: "fixed",
      gameType: "plo",
      bomb: { boards: 2, ante: 500 },
    });
    expect(starts(t).some((h) => h.uncounted)).toBe(false);
  });

  test("a bad length, or a main game that can't be a bomb pot, is refused", () => {
    const t = seated(["hunter", "ann"], { game: { mode: "fixed", gameType: "stud" } });
    const bomb = { gameType: null, boards: 1, ante: 500 } as const;
    expect(() => add(t, { kind: "bomb-pot", bomb, length: { kind: "hands", hands: 0 } })).toThrow(
      "Play 1 to 100 hands.",
    );
    expect(() => add(t, { kind: "bomb-pot", bomb, length: { kind: "from-now-on" } })).toThrow(
      "can't be a bomb pot",
    );
  });
});

describe("whether lineup hands count for the bounty, the nit game and streaks", () => {
  const SIDE = [
    { id: "bounty", config: { streak: 3, amount: 100 } },
    { id: "nit", config: { buttons: 9, amount: 100 } },
  ];
  /** Ann (or whoever) wins and shows, and the next hand is dealt. */
  const wins = (t: Table, player: string) => {
    t.foldTo(player);
    t.do({ type: "show", player });
    t.deal();
  };
  const standing = (t: Table) => {
    const { sideCounts, stats } = tableView(t.state, null);
    return [sideCounts.bounty?.ann, sideCounts.nit?.ann, stats.ann?.streak, stats.ann?.handsWon];
  };

  for (const play of [PLO_BOMB, PLO_HANDS(1)]) {
    test(`${play.kind}: passed over, won or lost, unless it's ticked`, () => {
      const t = seated(["hunter", "ann", "bob"], { sideGames: SIDE });
      t.deal();
      t.do({ type: "lineup-add", by: "hunter", play, start: { kind: "next" } });
      t.do({ type: "lineup-add", by: "hunter", play, start: { kind: "after" } });
      const counted = { ...play, counts: true } as LineupPlay;
      t.do({ type: "lineup-add", by: "hunter", play: counted, start: { kind: "after" } });
      wins(t, "ann");
      expect(standing(t)).toEqual([1, 1, 1, 1]);
      expect(tableView(t.state, null).hand?.uncounted).toBe(true);
      wins(t, "ann"); // won: a hand won, nothing else
      expect(standing(t)).toEqual([1, 1, 1, 2]);
      wins(t, "bob"); // lost: nothing reset
      expect(standing(t)).toEqual([1, 1, 1, 2]);
      expect(tableView(t.state, null).hand?.uncounted).toBeUndefined();
      wins(t, "ann"); // ticked
      expect(standing(t)).toEqual([2, 2, 2, 3]);
      wins(t, "ann"); // the main game: three in a row
      expect(standing(t)).toEqual([3, 3, 3, 4]);
      expect(starts(t).map((h) => h.uncounted ?? false)).toEqual([
        false,
        true,
        true,
        false,
        false,
        false,
      ]);
    });
  }

  test("a repeating bomb pot counts only when it's ticked", () => {
    for (const counts of [undefined, true] as const) {
      const t = seated(["hunter", "ann"], {
        repeatingBombPots: [
          { every: 2, gameType: null, boards: 1, ante: 400, ...(counts ? { counts } : {}) },
        ],
      });
      t.deal();
      finish(t);
      t.deal();
      expect(starts(t)[1]?.modifiers).toEqual(["bomb-pot"]);
      expect(starts(t)[1]?.uncounted).toBe(counts ? undefined : true);
    }
  });

  test("dealer's-choice picks are the main game: they count", () => {
    const t = seated(["hunter", "ann"], {
      game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo"] },
    });
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "plo" });
    t.wake();
    expect(starts(t)[0]?.uncounted).toBeUndefined();
  });
});

describe("repeating bomb pots", () => {
  test("one due mid-orbit waits until the orbit and what's queued behind it are done", () => {
    const t = seated(["hunter", "ann", "bob"], {
      repeatingBombPots: [{ every: 3, gameType: "plo", boards: 2, ante: 500 }],
    });
    t.deal();
    t.do({ type: "lineup-add", by: "hunter", play: PLO_ORBIT, start: { kind: "next" } });
    t.do({
      type: "lineup-add",
      by: "hunter",
      play: { kind: "game", gameType: "celestial", length: { kind: "hands", hands: 1 } },
      start: { kind: "after" },
    });
    expect(tableView(t.state, null).lineup.repeating).toEqual([
      {
        every: 3,
        gameType: "plo",
        boards: 2,
        ante: 500,
        index: 0,
        handsSince: 1,
        dueHand: 3,
        playsAt: 6,
        queued: false,
      },
    ]);
    for (let i = 0; i < 6; i++) {
      finish(t);
      t.deal();
    }
    expect(games(t)).toEqual(["nlhe", "plo", "plo", "plo", "celestial", "plo bomb", "nlhe"]);
    // Fed in when it fell due (dealing hand 3), by nobody.
    expect(t.of("lineup-add").filter((e) => e.by === null)).toHaveLength(1);
    // Counted again from when it played: due at hand 9.
    expect(tableView(t.state, null).lineup.repeating[0]).toMatchObject({
      handsSince: 1,
      dueHand: 9,
    });
  });

  test("with nothing queued it plays every N hands", () => {
    const t = seated(["hunter", "ann"], {
      repeatingBombPots: [{ every: 2, gameType: null, boards: 1, ante: 400 }],
    });
    for (let i = 0; i < 6; i++) {
      t.deal();
      finish(t);
    }
    expect(games(t)).toEqual(["nlhe", "nlhe bomb", "nlhe", "nlhe bomb", "nlhe", "nlhe bomb"]);
  });
});

describe("dealer's choice", () => {
  const choice = (gameTypes: string[]): SettingsInput => ({
    game: { mode: "dealers-choice", gameTypes },
  });
  const DOUBLE = "plo-double-board";

  test("a pick adds an orbit (and one) to the lineup; Hold'em never asks anyone to sit out", () => {
    const t = seated(["hunter", "ann", "bob"], choice(["nlhe", "plo"]));
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "nlhe" });
    expect(t.state.lineup).toMatchObject([
      { play: { gameType: "nlhe" }, source: { kind: "pick", player: "hunter" } },
    ]);
    expect(tableView(t.state, null).lineup.entries[0]).toMatchObject({ hands: 4 });
    t.wake();
    for (let i = 0; i < 3; i++) {
      finish(t);
      t.deal();
    }
    finish(t);
    expect(games(t)).toEqual(["nlhe", "nlhe", "nlhe", "nlhe"]);
    expect(t.of("sit-out-ask")).toEqual([]);
  });

  test("double-board PLO bomb pots can be picked: an orbit of them, asked hand by hand", () => {
    const t = seated(["hunter", "ann", "bob"], {
      ...choice(["nlhe", DOUBLE]),
      bombPot: { gameType: null, boards: 1, ante: 300 },
    });
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: DOUBLE });
    expect(t.of("game-pick")[0]).toMatchObject({ game: DOUBLE, auto: false });
    t.wake();
    // Bob sits out the first hand only.
    t.do({ type: "sit-this-out", player: "bob", out: true });
    t.wake(SIT_OUT_SECONDS * 1000);
    expect(t.hand.order.sort()).toEqual(["ann", "hunter"]);
    expect(t.hand.plan).toMatchObject({ gameTypeId: "plo", ante: 300, boards: 2 });
    expect(starts(t)[0]?.uncounted).toBeFalsy();
    for (let i = 0; i < 3; i++) {
      finish(t);
      t.deal();
      expect(t.hand.order).toHaveLength(3);
    }
    expect(games(t)).toEqual(["plo bomb", "plo bomb", "plo bomb", "plo bomb"]);
    expect(t.of("sit-out-ask")).toHaveLength(4);
    // Nobody picks next: the bomb pots carry on, not ordinary PLO.
    finish(t);
    t.wake(Math.max(0, (t.state.nextDealAt ?? t.now) - t.now));
    expect(t.state.choice.picker).toBe("ann");
    t.wake(PICK_SECONDS * 1000);
    expect(t.of("game-pick").at(-1)).toMatchObject({ player: "ann", game: DOUBLE, auto: true });
  });

  test("another game asks once: sitting out lasts the orbit, then they're back", () => {
    const t = seated(["hunter", "ann", "bob"], choice(["nlhe", "plo"]));
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "plo" });
    t.wake();
    expect(tableView(t.state, "bob").sitOut).toMatchObject({ orbit: true });
    t.do({ type: "sit-this-out", player: "bob", out: true });
    t.wake(SIT_OUT_SECONDS * 1000);
    for (let i = 0; i < 4; i++) {
      expect(t.hand.plan.gameTypeId).toBe("plo");
      expect(t.hand.order.sort()).toEqual(["ann", "hunter"]);
      finish(t);
      if (i < 3) t.deal();
    }
    expect(t.of("sit-out-ask")).toHaveLength(1);
    expect(t.of("sit-this-out").map((e) => [e.player, e.hand])).toEqual([
      ["bob", 1],
      ["bob", 2],
      ["bob", 3],
      ["bob", 4],
    ]);
    t.wake(Math.max(0, (t.state.nextDealAt ?? t.now) - t.now));
    t.do({ type: "pick-game", player: "ann", game: "nlhe" });
    t.wake();
    expect(t.hand.order).toHaveLength(3);
  });

  test("an orbit too many sit out is skipped, and the next player picks", () => {
    const t = seated(["hunter", "ann"], choice(["nlhe", "plo"]));
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "plo" });
    t.wake();
    t.do({ type: "sit-this-out", player: "ann", out: true });
    t.wake(SIT_OUT_SECONDS * 1000);
    t.wake();
    expect(starts(t)).toEqual([]);
    expect(t.state.lineup).toEqual([]);
    expect(t.state.choice.picker).toBe("ann");
  });

  test("the host changes the bomb pot ante mid-game: it starts with the next pick", () => {
    const t = seated(["hunter", "ann"], choice(["nlhe", DOUBLE]));
    const game = t.state.settings.game;
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: DOUBLE });
    t.do({ type: "main-game", by: "hunter", game, bombAnte: 1_000 });
    expect(t.of("main-game").at(-1)).toMatchObject({ by: "hunter", bombAnte: 1_000 });
    for (let i = 0; i < 3; i++) {
      t.deal();
      expect(t.hand.plan.ante).toBe(500);
      finish(t);
    }
    t.deal();
    t.do({ type: "pick-game", player: "ann", game: DOUBLE });
    t.deal();
    expect(t.hand.plan.ante).toBe(1_000);
    expect(() => t.do({ type: "main-game", by: "ann", game, bombAnte: 100 })).toThrow(
      "Only the host can do that.",
    );
    for (const bombAnte of [0, -5, 2.5])
      expect(() => t.do({ type: "main-game", by: "hunter", game, bombAnte })).toThrow(
        "A bomb pot needs an ante.",
      );
    expect(t.state.settings.bombPot.ante).toBe(1_000);
  });

  test("changing only the menu keeps the orbit being played", () => {
    const t = seated(["hunter", "ann"], choice(["nlhe", "plo"]));
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "nlhe" });
    t.wake();
    const game = { mode: "dealers-choice", gameTypes: ["nlhe", "plo", DOUBLE] } as const;
    t.do({ type: "main-game", by: "hunter", game: { ...game, gameTypes: [...game.gameTypes] } });
    expect(t.state.lineup).toHaveLength(1);
    expect(t.state.settings.game).toEqual({ ...game, gameTypes: [...game.gameTypes] });
  });

  test("a bomb pot due during a pick waits for the orbit, then the next pick", () => {
    const t = seated(["hunter", "ann"], {
      game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo"] },
      repeatingBombPots: [{ every: 2, gameType: "nlhe", boards: 1, ante: 400 }],
    });
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "plo" });
    t.deal();
    for (let i = 0; i < 3; i++) {
      finish(t);
      t.deal();
    }
    finish(t);
    expect(games(t)).toEqual(["plo", "plo", "plo", "nlhe bomb"]);
    t.deal();
    expect(t.of("pick-due").map((p) => p.player)).toEqual(["hunter", "ann"]);
  });

  test("changing the main game away from dealer's choice drops the picks", () => {
    const t = seated(["hunter", "ann"], {
      game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo"] },
    });
    t.wake();
    t.do({ type: "pick-game", player: "hunter", game: "plo" });
    t.do({ type: "main-game", by: "hunter", game: { mode: "fixed", gameType: "nlhe" } });
    expect(t.state.lineup).toEqual([]);
    t.wake();
    expect(t.hand.plan.gameTypeId).toBe("nlhe");
  });
});

describe("sit this one out", () => {
  /** Hunter, Ann and Bob; hand 1 played; a PLO bomb pot lined up; the ask open for hand 2. */
  function asked() {
    const t = seated(["hunter", "ann", "bob"]);
    t.deal();
    t.do({ type: "lineup-add", by: "hunter", play: PLO_BOMB, start: { kind: "next" } });
    finish(t);
    const events = t.wake(Math.max(0, (t.state.nextDealAt ?? t.now) - t.now));
    return { t, events };
  }

  test("before a hand that isn't the main game, everyone dealt in is asked, briefly", () => {
    const { t, events } = asked();
    expect(events.filter((e) => e.type === "sit-out-ask")).toEqual([
      {
        type: "sit-out-ask",
        hand: 2,
        players: ["hunter", "ann", "bob"],
        next: { gameType: "plo", bomb: { boards: 2, ante: 500 }, main: false, entryId: "e1" },
        text: "PLO bomb pot · two boards",
      },
    ]);
    expect(t.state.handNumber).toBe(1);
    expect(t.state.deadline).toBe(t.now + SIT_OUT_SECONDS * 1000);
    expect(tableView(t.state, "ann").sitOut).toMatchObject({
      hand: 2,
      asked: ["hunter", "ann", "bob"],
      answers: {},
      deadline: t.now + SIT_OUT_SECONDS * 1000,
    });
    // Nobody answers: everyone's in when the clock runs out.
    t.wake(SIT_OUT_SECONDS * 1000);
    expect(t.hand.order.sort()).toEqual(["ann", "bob", "hunter"]);
    expect(t.state.sitOut).toBeNull();
  });

  test("a player who sits out isn't dealt in, posts nothing, and is back the next hand", () => {
    const { t } = asked();
    t.do({ type: "sit-this-out", player: "bob", out: true });
    expect(t.of("sit-this-out")).toEqual([
      { type: "sit-this-out", player: "bob", hand: 2, out: true },
    ]);
    const stack = t.stack("bob");
    t.wake(SIT_OUT_SECONDS * 1000);
    expect(t.hand.order).not.toContain("bob");
    const posts = t.of("post").filter((p) => p.player === "bob");
    expect(posts).toHaveLength(1); // hand 1's blind only
    finish(t);
    expect(t.stack("bob")).toBe(stack);
    t.deal();
    expect(t.hand.order).toContain("bob");
    expect(t.seat("bob")?.sittingOut).toBe(false);
  });

  test("once everyone has answered it deals at once", () => {
    const { t } = asked();
    t.do({ type: "sit-this-out", player: "hunter", out: false });
    t.do({ type: "sit-this-out", player: "ann", out: true });
    t.do({ type: "sit-this-out", player: "ann", out: false });
    expect(t.state.handNumber).toBe(1);
    t.do({ type: "sit-this-out", player: "bob", out: false });
    expect(t.state.handNumber).toBe(2);
    expect(t.hand.order.sort()).toEqual(["ann", "bob", "hunter"]);
  });

  test("only those asked may answer, and only while asked", () => {
    const { t } = asked();
    expect(() => t.do({ type: "sit-this-out", player: "zed", out: true })).toThrow(
      "You aren't in this hand.",
    );
    t.wake(SIT_OUT_SECONDS * 1000);
    expect(() => t.do({ type: "sit-this-out", player: "ann", out: true })).toThrow(
      "Nobody's being asked to sit out.",
    );
  });

  test("with fewer than two in, that hand of the entry is skipped", () => {
    const { t } = asked();
    t.do({ type: "sit-this-out", player: "ann", out: true });
    t.do({ type: "sit-this-out", player: "bob", out: true });
    t.do({ type: "sit-this-out", player: "hunter", out: false });
    expect(t.of("lineup-skip")).toEqual([{ type: "lineup-skip", id: "e1", hand: 2 }]);
    t.deal();
    expect(starts(t).at(-1)).toMatchObject({ hand: 2, game: "nlhe", modifiers: [] });
  });

  test("the host taking the hand out of the lineup closes the question", () => {
    const { t } = asked();
    t.do({ type: "lineup-remove", by: "hunter", id: "e1" });
    expect(t.state.sitOut).toBeNull();
    t.deal();
    expect(starts(t).at(-1)).toMatchObject({ hand: 2, game: "nlhe" });
  });

  test("the main game never asks", () => {
    const t = seated(["hunter", "ann", "bob"]);
    for (let i = 0; i < 3; i++) {
      t.deal();
      finish(t);
    }
    expect(t.of("sit-out-ask")).toEqual([]);
  });
});

describe("games stored before the lineup", () => {
  test("old settings become a bomb pot to call and a repeating one", () => {
    expect(
      normalizeSettings({ bombPots: { every: 8, ante: 500, doubleBoard: true, gameType: "plo" } }),
    ).toMatchObject({
      bombPot: { gameType: "plo", boards: 2, ante: 500 },
      repeatingBombPots: [{ every: 8, gameType: "plo", boards: 2, ante: 500 }],
      straddles: 0,
      stakesByGame: {},
    });
    expect(
      normalizeSettings({ bombPots: { every: null, ante: 300, doubleBoard: false } }),
    ).toMatchObject({ bombPot: { gameType: null, boards: 1, ante: 300 }, repeatingBombPots: [] });
  });

  test("a stored table carries its called bomb pot, its count and its dealer's-choice orbit over", () => {
    const t = seated(["hunter", "ann", "bob"], {
      game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo"] },
    });
    const legacy = structuredClone(t.state) as unknown as Record<string, unknown>;
    legacy.settings = {
      ...(legacy.settings as object),
      bombPots: { every: 5, ante: 500, doubleBoard: true, gameType: "plo" },
      bombPot: undefined,
      repeatingBombPots: undefined,
      stakesByGame: undefined,
      straddles: undefined,
    };
    delete legacy.lineup;
    delete legacy.nextEntry;
    delete legacy.handsSinceBombs;
    delete legacy.sitOut;
    legacy.handsSinceBomb = 3;
    legacy.bombCalled = true;
    legacy.choice = { game: "plo", handsLeft: 2, picker: null };
    const state = upgradeTable(legacy as unknown as TableState);
    expect(state.lineup.map((e) => [e.play.kind, e.source.kind, e.handsLeft])).toEqual([
      ["bomb-pot", "host", null],
      ["game", "pick", 2],
    ]);
    expect(state.handsSinceBombs).toEqual([3]);
    expect(state.choice).toEqual({ game: "plo", picker: null });
    expect(state.settings.repeatingBombPots).toEqual([
      { gameType: "plo", boards: 2, ante: 500, every: 5 },
    ]);
    expect("bombCalled" in state).toBe(false);
    // And it plays on: the called bomb pot, then the rest of the orbit.
    t.state = state;
    t.wake();
    t.wake(SIT_OUT_SECONDS * 1000);
    for (let i = 0; i < 2; i++) {
      finish(t);
      t.deal();
    }
    finish(t);
    expect(games(t)).toEqual(["plo bomb", "plo", "plo"]);
  });
});

void NLHE;

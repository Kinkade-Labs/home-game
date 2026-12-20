/**
 * Each game type's stakes, worked out from the blinds and overridden by the host; and tank time,
 * worked out from the log's timestamps.
 */
import { describe, expect, test } from "bun:test";
import { CELESTIAL } from "../src/rules/celestial";
import { NLHE } from "../src/rules/nlhe";
import { PLO } from "../src/rules/plo";
import { type GameType, planFor } from "../src/rules/types";
import { gameStakes, stakesFromBlinds } from "../src/stakes";
import { addStats, emptyStats, rates, statsOf, type TimedLogEvent, tankTimes } from "../src/stats";
import type { LogEvent } from "../src/table";
import { defaultSettings, tableView } from "../src/table";
import { Table } from "./helpers";
import { DEUCE_SEVEN_TRIPLE_DRAW } from "./paper/specs";

const ONE_TWO = { smallBlind: 100, bigBlind: 200, ante: 0 };

/** A fixed-limit ante game's shape, for the sums only: antes, a bring-in, fixed limit. */
const STUD_SHAPE: GameType = {
  ...DEUCE_SEVEN_TRIPLE_DRAW,
  id: "stud-limit",
  name: "Seven-card stud",
  short: "Stud",
  forced: "antes",
  betting: "fixed-limit",
};

describe("stakes per game type", () => {
  test("at $1/$2: Hold'em, PLO and Celestial play the blinds", () => {
    for (const g of [NLHE, PLO]) {
      expect(stakesFromBlinds(g, ONE_TWO)).toEqual({
        blinds: { small: 100, big: 200 },
        ante: 0,
        bringIn: 0,
        smallBet: 200,
        bigBet: 400,
      });
    }
    // Celestial antes: the table's ante, or the small blind when there's none.
    expect(stakesFromBlinds(CELESTIAL, ONE_TWO)).toMatchObject({ blinds: null, ante: 100 });
    expect(stakesFromBlinds(CELESTIAL, { ...ONE_TWO, ante: 50 })).toMatchObject({ ante: 50 });
  });

  test("2-7 triple draw plays the blinds with a $2/$4 limit; stud a $0.50 ante, $1 bring-in, $2/$4", () => {
    expect(stakesFromBlinds(DEUCE_SEVEN_TRIPLE_DRAW, ONE_TWO)).toEqual({
      blinds: { small: 100, big: 200 },
      ante: 0,
      bringIn: 0,
      smallBet: 200,
      bigBet: 400,
    });
    expect(stakesFromBlinds(STUD_SHAPE, ONE_TWO)).toEqual({
      blinds: null,
      ante: 50,
      bringIn: 100,
      smallBet: 200,
      bigBet: 400,
    });
    // A game type with its own sums uses them.
    const own: GameType = {
      ...NLHE,
      stakesFromBlinds: (t) => ({
        blinds: { small: t.smallBlind, big: t.bigBlind },
        ante: t.bigBlind,
        bringIn: 0,
        smallBet: t.bigBlind,
        bigBet: t.bigBlind * 2,
      }),
    };
    expect(stakesFromBlinds(own, ONE_TWO).ante).toBe(200);
  });

  test("the host's overrides win, and a hand is planned from them", () => {
    const s = gameStakes(DEUCE_SEVEN_TRIPLE_DRAW, ONE_TWO, { smallBet: 300 });
    expect(s).toMatchObject({ smallBet: 300, bigBet: 600 });
    expect(gameStakes(DEUCE_SEVEN_TRIPLE_DRAW, ONE_TWO, { bigBet: 1_000 })).toMatchObject({
      smallBet: 200,
      bigBet: 1_000,
    });
    const plan = planFor(DEUCE_SEVEN_TRIPLE_DRAW, s);
    expect(plan).toMatchObject({ blinds: { small: 100, big: 200 }, minBet: 300, bigBet: 600 });
    expect(
      planFor(PLO, gameStakes(PLO, ONE_TWO, { blinds: { small: 200, big: 500 } })).blinds,
    ).toEqual({
      small: 200,
      big: 500,
    });
  });

  test("the table plays and shows each game type's stakes", () => {
    const t = new Table(
      defaultSettings({ stakesByGame: { plo: { blinds: { small: 200, big: 400 } } } }),
    );
    const view = tableView(t.state, null);
    expect(view.stakesByGame.nlhe?.blinds).toEqual({ small: 100, big: 200 });
    expect(view.stakesByGame.plo?.blinds).toEqual({ small: 200, big: 400 });
    expect(view.stakesByGame.celestial?.ante).toBe(100);
    t.sit("hunter", 0);
    t.sit("ann", 1);
    t.deal();
    t.do({
      type: "lineup-add",
      by: "hunter",
      play: { kind: "game", gameType: "plo", length: { kind: "hands", hands: 1 } },
      start: { kind: "next" },
    });
    t.fold(t.toAct);
    t.deal();
    expect(t.hand.plan.blinds).toEqual({ small: 200, big: 400 });
    expect(() =>
      t.do({
        type: "settings",
        by: "hunter",
        settings: defaultSettings({ stakesByGame: { plo: { blinds: { small: 500, big: 100 } } } }),
      }),
    ).toThrow("the big blind must be at least the small blind");
  });
});

describe("tank time", () => {
  /** A timed log: [ms, event] pairs. */
  const timed = (entries: [number, LogEvent][]): TimedLogEvent[] =>
    entries.map(([at, event]) => ({ at, event }));

  const log = timed([
    [0, { type: "game-open", host: "a", name: "x", settings: defaultSettings() }],
    [
      1_000,
      {
        type: "hand-start",
        hand: 1,
        game: "nlhe",
        button: "a",
        players: [
          { player: "a", stack: 1_000 },
          { player: "b", stack: 1_000 },
          { player: "c", stack: 1_000 },
        ],
        boards: 1,
        modifiers: [],
      },
    ],
    [1_000, { type: "post", player: "b", blind: "small", amount: 100, allIn: false }],
    [1_000, { type: "post", player: "c", blind: "big", amount: 200, allIn: false }],
    [1_000, { type: "street", street: "Preflop" }],
    // a calls after 4s; a reaction in between doesn't restart b's clock.
    [5_000, { type: "call", player: "a", amount: 200, allIn: false }],
    [7_000, { type: "reaction", from: "c", to: "a", kind: "clown" }],
    [12_000, { type: "raise", player: "b", to: 600, allIn: false }],
    // c runs out of time: the timeout and the fold come together, the whole wait counts.
    [42_000, { type: "timeout", player: "c", action: "fold" }],
    [42_000, { type: "fold", player: "c" }],
    [44_000, { type: "fold", player: "a" }],
    [44_000, { type: "return", player: "b", amount: 400 }],
    [
      44_000,
      { type: "award", player: "b", amount: 600, pot: 0, board: 0, way: "uncontested", hand: null },
    ],
    [44_000, { type: "hand-end", hand: 1, stacks: { a: 800, b: 1_200, c: 800 } }],
    // Between hands, nothing is a decision.
    [50_000, { type: "show", player: "b", cards: [], hands: [] }],
  ]);

  test("each decision runs from the hand event before it to its own time", () => {
    expect(tankTimes(log)).toEqual({
      a: { tankMs: 4_000 + 2_000, decisions: 2 },
      b: { tankMs: 7_000, decisions: 1 },
      c: { tankMs: 30_000, decisions: 1 },
    });
  });

  test("it's in each game's stats, as a total and an average, and adds up for a lifetime", () => {
    const stats = statsOf(log);
    expect(stats.a).toMatchObject({ tankMs: 6_000, decisions: 2 });
    expect(rates(stats.a ?? emptyStats()).tankAverageMs).toBe(3_000);
    // From the bare events there are no times: tank time stays 0.
    expect(statsOf(log.map((e) => e.event)).a).toMatchObject({ tankMs: 0, decisions: 0 });
    // Stats stored before tank time lack it: they add as 0.
    const old = { ...emptyStats() } as Partial<ReturnType<typeof emptyStats>>;
    delete old.tankMs;
    delete old.decisions;
    const total = addStats(stats.a ?? emptyStats(), old as ReturnType<typeof emptyStats>);
    expect(total).toMatchObject({ tankMs: 6_000, decisions: 2 });
  });

  test("a table's log, timed by its clock, gives each player's tank time", () => {
    const t = new Table(defaultSettings());
    const entries: TimedLogEvent[] = [];
    const record = (events: LogEvent[]) => {
      for (const event of events) entries.push({ at: t.now, event });
    };
    record(t.sit("hunter", 0));
    record(t.sit("ann", 1));
    record(t.deal());
    // Hunter (button, small blind) thinks 3 seconds and calls; Ann 8 and checks.
    t.now += 3_000;
    record(t.call("hunter"));
    t.now += 8_000;
    record(t.check("ann"));
    expect(tankTimes(entries)).toEqual({
      hunter: { tankMs: 3_000, decisions: 1 },
      ann: { tankMs: 8_000, decisions: 1 },
    });
  });
});

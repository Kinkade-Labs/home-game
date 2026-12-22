/** The sit and go: entries, the blind clock, sitting out, places, prizes and calling it off. */
import { describe, expect, test } from "bun:test";
import { type Action, options } from "../src/hand";
import { replayHand } from "../src/rewind";
import { NLHE } from "../src/rules/nlhe";
import { fewestPayments, nets } from "../src/settle";
import { seededRandom } from "../src/shuffle";
import { defaultSettings, tableView } from "../src/table";
import {
  DEFAULT_TOURNAMENT,
  estimateMinutes,
  levelBlinds,
  placesFor,
  prizesFor,
  sitAndGoSettings,
  type TournamentSettings,
} from "../src/tournament";
import { dealing, stackedRandom, Table } from "./helpers";

const MIN = 60_000;
const make = (
  players: string[],
  t: Partial<TournamentSettings> = {},
  opts: ConstructorParameters<typeof Table>[1] = {},
) => {
  const table = new Table(
    sitAndGoSettings({ tournament: { ...DEFAULT_TOURNAMENT, ...t }, seats: 9 }),
    opts,
  );
  players.forEach((p, i) => {
    table.sit(p, i);
  });
  return table;
};
const started = (...args: Parameters<typeof make>) => {
  const table = make(...args);
  table.do({ type: "start", by: "hunter" });
  return table;
};
/** All in for whoever acts, until the hand is over. */
const shove = (t: Table) => {
  while (t.state.hand && t.state.hand.phase !== "done" && t.state.hand.toAct) {
    const o = options(t.state.hand, NLHE);
    if (o?.kind !== "bet") throw new Error("Not a bet.");
    const action: Action = o.canRaise
      ? { type: o.opening ? "bet" : "raise", to: o.allInTo }
      : o.canCheck
        ? { type: "check" }
        : { type: "call" };
    t.act(t.state.hand.toAct, action);
  }
};

describe("the sums", () => {
  test("prizes are whole dollars, add up to every entry, and follow the turnout", () => {
    expect(prizesFor(DEFAULT_TOURNAMENT, 2)).toEqual([4_000]);
    expect(prizesFor(DEFAULT_TOURNAMENT, 5)).toEqual([6_500, 3_500]);
    expect(prizesFor(DEFAULT_TOURNAMENT, 9)).toEqual([9_000, 5_400, 3_600]);
    for (let n = 1; n <= 10; n++)
      for (const payouts of [null, [100], [65, 35], [50, 30, 20], [40, 30, 20, 10]])
        for (const entry of [1, 333, 500, 2_000]) {
          const prizes = prizesFor({ ...DEFAULT_TOURNAMENT, entry, payouts }, n);
          expect(prizes.reduce((a, b) => a + b, 0)).toBe(entry * n);
          expect(prizes.length).toBeLessThanOrEqual(n);
          expect(prizes.every((p) => p >= 0)).toBe(true);
        }
  });

  test("the estimate grows with players, chips and level length", () => {
    const at = (players: number, t = {}) =>
      estimateMinutes({ ...DEFAULT_TOURNAMENT, ...t }, players).about;
    expect(at(9)).toBe(45);
    expect(at(9, { levelMinutes: 10 })).toBeGreaterThan(at(9));
    expect(at(9, { startingStack: 5_000 })).toBeGreaterThan(at(9));
    expect(at(2)).toBeLessThan(at(6));
    for (let n = 2; n <= 10; n++) {
      const e = estimateMinutes(DEFAULT_TOURNAMENT, n);
      expect(e.from).toBeLessThanOrEqual(e.about);
      expect(e.about).toBeLessThanOrEqual(e.to);
    }
  });

  test("out on one hand: more chips finishes higher, equal chips share the prizes", () => {
    const out = [
      { player: "a", started: 100 },
      { player: "b", started: 300 },
    ];
    expect(placesFor(out, 1, [50, 30, 20])).toEqual([
      { player: "a", place: 3, prize: 20 },
      { player: "b", place: 2, prize: 30 },
    ]);
    const tied = placesFor(
      out.map((p) => ({ ...p, started: 100 })),
      1,
      [50, 31, 20],
    );
    expect(tied.map((f) => f.place)).toEqual([2, 2]);
    expect(tied.map((f) => f.prize).sort()).toEqual([25, 26]);
  });
});

describe("entering", () => {
  test("everyone pays the entry and gets the same chips, whatever they ask for", () => {
    const t = make(["hunter", "ann"]);
    expect(t.state.seats[1]?.stack).toBe(1_500);
    expect(t.state.ledger.ann).toEqual({ boughtIn: 2_000, cashedOut: 0 });
    expect(t.state.nextDealAt).toBeNull();
  });

  test("before the start you can stand up and your entry goes back", () => {
    const t = make(["hunter", "ann"]);
    t.do({ type: "stand", player: "ann" });
    expect(t.state.ledger.ann).toBeUndefined();
  });

  test("a changed entry fee is never charged to someone who saw the old one", () => {
    const t = make(["hunter"]);
    t.do({ type: "tournament", by: "hunter", changes: { entry: 5_000 } });
    expect(t.state.ledger.hunter?.boughtIn).toBe(5_000);
    expect(() => t.do({ type: "sit", player: "ann", seat: 1, buyIn: 0, entry: 2_000 })).toThrow(
      "changed",
    );
    t.do({ type: "sit", player: "ann", seat: 1, buyIn: 0, entry: 5_000 });
    expect(() => t.do({ type: "tournament", by: "hunter", changes: { entry: 1_000 } })).toThrow(
      "already entered",
    );
  });

  test("once it starts: no entries, rebuys, cashing out or lineup", () => {
    const t = started(["hunter", "ann"]);
    expect(() => t.sit("ben", 4)).toThrow("closed");
    expect(() => t.do({ type: "stand", player: "ann" })).toThrow("Sit out");
    expect(() => t.do({ type: "rebuy", player: "ann", amount: 1_500 })).toThrow("sit and go");
    expect(() => t.do({ type: "call-bomb-pot", by: "hunter" })).toThrow("sit and go");
  });

  test("it plays Hold'em or PLO with nothing on top", () => {
    const s = sitAndGoSettings({ tournament: DEFAULT_TOURNAMENT });
    expect(() => new Table({ ...s, game: { mode: "fixed", gameType: "stud" } })).toThrow("Hold'em");
    expect(() => new Table({ ...s, straddles: 1 })).toThrow("without");
    expect(() => make([], { payouts: [60, 30] })).toThrow("100%");
  });

  test("an ordinary game doesn't become one", () => {
    const t = new Table(defaultSettings());
    expect(tableView(t.state, "hunter").tournament).toBeUndefined();
    expect(() => t.do({ type: "tournament", by: "hunter", changes: {} })).toThrow("isn't");
  });
});

describe("the blind clock", () => {
  test("the blinds go up at the first deal after the level ends", () => {
    const t = started(["hunter", "ann"]);
    t.deal();
    expect(t.of("post").map((e) => e.amount)).toEqual([10, 20]);
    t.now += 5 * MIN;
    t.fold(t.toAct);
    expect(t.of("level")).toHaveLength(0);
    t.deal();
    expect(t.of("level")).toEqual([{ type: "level", level: 2, smallBlind: 15, bigBlind: 30 }]);
    expect(
      t
        .of("post")
        .slice(2)
        .map((e) => e.amount),
    ).toEqual([15, 30]);
    expect(tableView(t.state, null).tournament?.next).toMatchObject(levelBlinds(2));
  });

  test("pausing stops it, and the host can change the level length while it runs", () => {
    const t = started(["hunter", "ann"]);
    t.now += 2 * MIN;
    t.do({ type: "pause", by: "hunter" });
    t.now += 60 * MIN;
    expect(tableView(t.state, null).tournament?.pausedLeft).toBe(3 * MIN);
    t.do({ type: "resume", by: "hunter" });
    expect(t.state.tournament?.levelEndsAt).toBe(t.now + 3 * MIN);
    t.do({ type: "tournament", by: "hunter", changes: { levelMinutes: 8 } });
    expect(t.state.tournament?.levelEndsAt).toBe(t.now + 6 * MIN);
    expect(() =>
      t.do({ type: "tournament", by: "hunter", changes: { startingStack: 3_000 } }),
    ).toThrow("level length");
    expect(() => t.do({ type: "tournament", by: "ann", changes: { levelMinutes: 2 } })).toThrow(
      "host",
    );
  });
});

describe("sitting out", () => {
  test("a player sitting out is still dealt in, and checked or folded", () => {
    const t = started(["hunter", "ann", "ben"]);
    t.do({ type: "sit-out", player: "ann" });
    t.deal();
    expect(t.hand.order).toContain("ann");
    // hunter (the button) folds; ann in the small blind folds by herself; ben wins.
    t.fold("hunter");
    expect(t.hand.phase).toBe("done");
    expect(t.hand.players.ann?.stack).toBe(1_490);
  });

  test("being away sits you out, and coming back sits you in", () => {
    const t = started(["hunter", "ann", "ben"]);
    t.do({ type: "connected", player: "ann", connected: false });
    t.deal();
    expect(t.state.seats[1]?.sittingOut).toBe(true);
    t.do({ type: "connected", player: "ann", connected: true });
    expect(t.state.seats[1]?.sittingOut).toBe(false);
    // One who chose to sit out stays out.
    t.do({ type: "sit-out", player: "ann" });
    t.do({ type: "connected", player: "ann", connected: false });
    t.do({ type: "connected", player: "ann", connected: true });
    expect(t.state.seats[1]?.sittingOut).toBe(true);
  });

  test("with everyone out it waits, and ends itself with every entry back", () => {
    const t = started(["hunter", "ann"]);
    t.do({ type: "sit-out", player: "hunter" });
    t.do({ type: "sit-out", player: "ann" });
    t.wake();
    expect(t.of("hand-start")).toHaveLength(0);
    t.wake(46 * MIN);
    expect(t.of("called-off")).toHaveLength(1);
    expect(nets(t.state.ledger)).toEqual({ hunter: 0, ann: 0 });
  });
});

describe("the end", () => {
  test("the last player standing wins, and the prizes settle up like any game", () => {
    const ids = ["hunter", "ann"];
    const t = started(
      ids,
      {},
      {
        random: stackedRandom(
          dealing(ids, "hunter", { hunter: "Ah Ad", ann: "7c 2d" }, "Kh Qs 9c 4d 3s"),
        ),
      },
    );
    t.deal();
    shove(t);
    expect(t.state.status).toBe("open");
    t.deal();
    expect(t.of("finish")).toEqual([
      { type: "finish", player: "ann", place: 2, prize: 0 },
      { type: "finish", player: "hunter", place: 1, prize: 4_000 },
    ]);
    expect(t.state.status).toBe("ended");
    expect(fewestPayments(nets(t.state.ledger))).toEqual([
      { from: "ann", to: "hunter", amount: 2_000 },
    ]);
  });

  test("the host ending it after the last hand doesn't undo the win", () => {
    const ids = ["hunter", "ann"];
    const t = started(
      ids,
      {},
      {
        random: stackedRandom(
          dealing(ids, "hunter", { hunter: "Ah Ad", ann: "7c 2d" }, "Kh Qs 9c 4d 3s"),
        ),
      },
    );
    t.deal();
    shove(t);
    t.do({ type: "end", by: "hunter" });
    expect(nets(t.state.ledger)).toEqual({ hunter: 2_000, ann: -2_000 });
  });

  test("ended early, everyone gets their entry back", () => {
    const t = started(["hunter", "ann", "ben"]);
    t.deal();
    t.fold(t.toAct);
    t.do({ type: "end", by: "hunter" });
    t.fold(t.toAct);
    t.deal();
    expect(t.of("called-off")).toHaveLength(1);
    expect(Object.values(nets(t.state.ledger))).toEqual([0, 0, 0]);
  });

  test("whole random sit and gos: chips and money are conserved and every place is filled", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const random = seededRandom(seed);
      const pick = (n: number) => random.nextUint32() % n;
      const n = 2 + (seed % 9);
      const ids = ["hunter", ...Array.from({ length: n - 1 }, (_, i) => `p${i}`)];
      const t = new Table(
        sitAndGoSettings({
          tournament: DEFAULT_TOURNAMENT,
          seats: 10,
          gameType: seed % 3 ? "nlhe" : "plo",
        }),
        { random },
      );
      ids.forEach((p, i) => {
        t.sit(p, i);
      });
      t.do({ type: "start", by: "hunter" });
      for (let step = 0; t.state.status !== "ended"; step++) {
        if (step > 20_000) throw new Error(`seed ${seed} never ended`);
        const hand = t.state.hand;
        if (hand && hand.phase !== "done" && hand.toAct) {
          const o = tableView(t.state, hand.toAct).hand?.options;
          if (o?.kind !== "bet") throw new Error("Not a bet.");
          const roll = pick(10);
          const who = hand.toAct;
          if (roll === 0) t.do({ type: "sit-out", player: who });
          else if (roll < 3 && o.canRaise)
            t.act(who, {
              type: o.opening ? "bet" : "raise",
              to: roll === 1 ? o.maxTo : o.minTo,
            });
          else if (o.canCheck) t.check(who);
          else if (roll < 7) t.call(who);
          else t.fold(who);
          t.now += 15_000;
          continue;
        }
        for (const seat of t.state.seats)
          if (seat?.sittingOut && seat.stack > 0) t.do({ type: "sit-in", player: seat.player });
        const chips = t.state.seats.reduce((sum, s) => sum + (s?.stack ?? 0), 0);
        expect(chips).toBe(n * 1_500);
        t.deal();
      }
      const finishes = t.of("finish");
      expect(finishes.map((f) => f.player).sort()).toEqual([...ids].sort());
      expect(finishes.at(-1)?.place).toBe(1);
      const net = Object.values(nets(t.state.ledger)).reduce((a, b) => a + b, 0);
      expect(net).toBe(0);
      // A late hand replays at the blinds it was played at.
      const last = t.of("hand-start").at(-1)?.hand ?? 0;
      const at = t.log.findIndex((e) => e.type === "hand-start" && e.hand === last);
      const level = t.log.slice(0, at).findLast((e) => e.type === "level");
      const frames = replayHand({
        gameId: "t1",
        log: t.log,
        hand: last,
        viewer: null,
        mine: [],
      });
      expect(frames[0]?.view.settings.stakes.bigBlind).toBe(
        level?.type === "level" ? level.bigBlind : 20,
      );
    }
  });
});

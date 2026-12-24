/**
 * The practice table itself, on a stand-in for a Durable Object's storage: what an arena tells its
 * owner, what it keeps to itself, and that the demos still play as they did.
 */
import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import {
  GAME_TYPES,
  type HandState,
  handView,
  type LogEvent,
  practice,
  seededRandom,
  type TableState,
} from "@home-game/dealer";
import type { ArenaRange, ArenaReveal, ArenaSetup, ServerMessage } from "@home-game/protocol";
import type { Env } from "../src/env";
import { testApp } from "./support";

const { PracticeRoom } = await import("../src/practice-room");
const { ArenaError, castArena, parseArena } = await import("../src/practice-arena");

/** The parts of a Durable Object's context the table uses, in memory. */
function objectContext() {
  const db = new Database(":memory:");
  const kept = new Map<string, unknown>();
  const socket = {
    readyState: WebSocket.OPEN as number,
    send: () => {},
    deserializeAttachment: () => null,
  };
  let alarm: number | null = null;
  let ready: Promise<unknown> = Promise.resolve();
  return {
    kept,
    /** The owner's screen, connected or not. */
    socket,
    alarmAt: () => alarm,
    ready: () => ready,
    ctx: {
      blockConcurrencyWhile: (work: () => Promise<unknown>) => {
        ready = work();
        return ready;
      },
      getWebSockets: () => [socket],
      getTags: () => ["hunter"],
      storage: {
        get: async (key: string) => structuredClone(kept.get(key)),
        put: async (key: string, value: unknown) => {
          kept.set(key, structuredClone(value));
        },
        delete: async (key: string) => kept.delete(key),
        getAlarm: async () => alarm,
        setAlarm: async (at: number) => {
          alarm = at;
        },
        deleteAlarm: async () => {
          alarm = null;
        },
        sql: {
          exec: (query: string, ...params: (string | number)[]) => {
            const statement = db.query(query);
            if (!statement.columnNames.length) {
              statement.run(...params);
              return { toArray: () => [], one: () => undefined };
            }
            const rows = statement.all(...params);
            return { toArray: () => rows, one: () => rows[0] };
          },
        },
      },
    },
  };
}

/** Opens a room and lets a test see inside it, as nothing outside the object can. */
async function room(d1 = testApp().d1) {
  const object = objectContext();
  const env = { DB: d1.asD1() } as unknown as Env;
  const build = () => {
    const made = new PracticeRoom(object.ctx as never, env);
    Object.assign(made, { ctx: object.ctx, env });
    return made as unknown as Inside;
  };
  const table = build();
  await object.ready();
  /** The object after it has slept: a new one on the same storage. */
  const wakeUp = async () => {
    const again = build();
    await object.ready();
    return again;
  };
  return { table, object, wakeUp };
}

type Inside = Omit<InstanceType<typeof PracticeRoom>, "alarm"> & {
  table: TableState | null;
  arena: { bots: { player: string; type: string }[] };
  hello(player: string): ServerMessage;
  run(command: unknown): Promise<void>;
  alarm(): Promise<void>;
};

const setup = (over: Partial<ArenaSetup> = {}): Required<ArenaSetup> =>
  parseArena({
    seats: 6,
    stack: 100,
    showTypes: true,
    bots: [
      { type: "nit" },
      { type: "mystery" },
      { type: "station", tendencies: ["calls-any-size"] },
      { type: "maniac" },
      { type: "mystery" },
    ],
    ...over,
  });

/** Plays the table on its own clock, calling or checking for the owner, for so many hands. */
async function play(table: Inside, object: ReturnType<typeof objectContext>, hands: number) {
  const real = Date.now;
  let now = real();
  Date.now = () => now;
  try {
    for (let guard = 0; guard < 20_000; guard++) {
      const state = table.table as TableState;
      const hand = state.hand as HandState | null;
      if (state.handNumber >= hands && hand?.phase === "done") return;
      const seat = state.seats[0];
      if (seat && hand && hand.phase !== "done" && hand.toAct === "hunter") {
        const view = handView(hand, "hunter", GAME_TYPES.nlhe as never);
        const o = view.options;
        const action =
          o?.kind === "straddle"
            ? { type: "no-straddle" }
            : o?.kind === "bet" && o.canCheck
              ? { type: "check" }
              : { type: guard % 3 ? "fold" : "call" };
        await table.run({ type: "act", player: "hunter", action });
        continue;
      }
      if (seat && seat.stack === 0 && seat.queuedRebuy === 0 && hand?.phase === "done") {
        await table.run({ type: "rebuy", player: "hunter", amount: state.settings.buyIn.max });
        continue;
      }
      const at = object.alarmAt();
      if (at === null) throw new Error("Nothing is due.");
      now = Math.max(now, at);
      await table.alarm();
    }
    throw new Error("The table got stuck.");
  } finally {
    Date.now = real;
  }
}

const open = async (over: Partial<ArenaSetup> = {}) => {
  const made = await room();
  await made.table.openArena({ id: "practice-abcdefgh", owner: "hunter", setup: setup(over) });
  return made;
};

const typesIn = (text: string) =>
  ["nit", "reg", "rec", "station", "whale", "maniac", "unknown"].filter((t) =>
    new RegExp(`"${t}"`).test(text),
  );

describe("setting up an arena", () => {
  test("fills in what's left out", () => {
    const s = parseArena({ seats: 2, showTypes: true, bots: [{ type: "reg" }] });
    expect(s).toEqual({
      seats: 2,
      blinds: [1, 2],
      stack: 100,
      matchStacks: false,
      straddle: false,
      showTypes: true,
      bots: [{ type: "reg", tendencies: [], stack: 100 }],
    });
  });

  test("refuses what can't be played, in words", () => {
    const bad: [unknown, string][] = [
      [null, "Set up"],
      [{ seats: 10, bots: [] }, "Seats"],
      [{ seats: 1, bots: [] }, "Seats"],
      [{ seats: 2.5, bots: [] }, "Seats"],
      [{ seats: 3, bots: [{ type: "nit" }] }, "Pick 2 players"],
      [{ seats: 2, bots: [{ type: "wizard" }] }, "player type"],
      [{ seats: 2, bots: [null] }, "player type"],
      [{ seats: 2, bots: [{ type: "nit", tendencies: ["toString"] }] }, "tendencies"],
      [{ seats: 2, blinds: [5, 2], bots: [{ type: "nit" }] }, "big blind"],
      [{ seats: 2, blinds: [Number.NaN, 2], bots: [{ type: "nit" }] }, "Blinds"],
      [{ seats: 2, stack: 5_000, bots: [{ type: "nit" }] }, "Stacks"],
    ];
    for (const [input, says] of bad) {
      expect(() => parseArena(input)).toThrow(ArenaError);
      expect(() => parseArena(input)).toThrow(says);
    }
  });

  test("no two people at a table have the same face", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { bots } = castArena(
        parseArena({ seats: 9, showTypes: true, bots: Array(8).fill({ type: "mystery" }) }),
        seededRandom(seed),
      );
      expect(new Set(bots.map((b) => b.avatar)).size).toBe(8);
    }
  });

  test("a mystery seat can't be given a clue", () => {
    const s = parseArena({
      seats: 2,
      showTypes: true,
      bots: [{ type: "mystery", tendencies: ["slowplays"] }],
    });
    expect(s.bots[0]?.tendencies).toEqual([]);
  });
});

describe("an arena table", () => {
  test("plays hands of Hold'em by itself, and the bots keep themselves in chips", async () => {
    const { table, object } = await open({ straddle: true });
    await play(table, object, 25);
    const state = table.table as TableState;
    expect(state.handNumber).toBeGreaterThanOrEqual(25);
    expect(state.settings.straddles).toBe(1);
    const log = table.replayData("hunter")?.log.map((e) => e.event) as LogEvent[];
    // People who look at their cards fold a lot; the dice bots hardly did.
    const folds = log.filter((e) => e.type === "fold").length;
    expect(folds).toBeGreaterThan(40);
    expect(log.some((e) => e.type === "raise")).toBe(true);
    for (const seat of state.seats)
      if (seat) expect(seat.stack + seat.queuedRebuy).toBeGreaterThanOrEqual(0);
  });

  test("tells you who's who, except the mystery players", async () => {
    const { table } = await open();
    const hello = table.hello("hunter");
    if (hello.t !== "hello") throw new Error("no hello");
    const bots = hello.practice?.arena?.bots ?? [];
    expect(bots.map((b) => b.type)).toEqual(["nit", null, "station", "maniac", null]);
    expect(bots[2]?.tendencies).toEqual(["calls-any-size"]);
    // They're people: nobody is called Nit.
    for (const b of bots) {
      expect(b.name).toMatch(/^[A-Z][a-z]+$/);
      expect(typesIn(`"${b.name.toLowerCase()}"`)).toEqual([]);
      expect(hello.players[b.player]?.displayName).toBe(b.name);
    }
    expect(new Set(bots.map((b) => b.name)).size).toBe(5);
  });

  test("with types off, nothing sent says what anybody is", async () => {
    const { table, object } = await open({ showTypes: false });
    await play(table, object, 6);
    const sent = JSON.stringify([
      table.hello("hunter"),
      table.replayData("hunter"),
      table.summary(),
    ]);
    // The nit game's settings are at every table, under its own id.
    expect(typesIn(sent.replaceAll('"rounds":{"nit":', ""))).toEqual([]);
    expect(sent).not.toContain("calls-any-size");
    expect(sent).not.toContain("seed");
  });

  test("a mystery player says nothing until you guess, and one guess counts", async () => {
    const { table, object, wakeUp } = await open({ showTypes: false });
    await play(table, object, 3);
    const bot = table.arena.bots[1] as { player: string; type: string };
    const refused = () => table.handRange("hunter", 1, bot.player);
    expect(refused).toThrow("Guess");

    expect(await table.guess("someone-else", bot.player, "reg")).toBeNull();
    const wrong = bot.type === "nit" ? "whale" : "nit";
    const answer = (await table.guess("hunter", bot.player, wrong)) as ArenaReveal;
    expect(answer).toMatchObject({
      player: bot.player,
      type: bot.type,
      guess: wrong,
      right: false,
    });
    // Told now, so a second guess changes nothing.
    expect(await table.guess("hunter", bot.player, bot.type)).toMatchObject({
      guess: wrong,
      right: false,
    });
    expect(refused()?.type as string).toBe(bot.type);

    // It's kept: the table remembers after the object has slept.
    const later = await wakeUp();
    const hello = later.hello("hunter");
    if (hello.t !== "hello") throw new Error("no hello");
    const told = hello.practice?.arena?.bots.filter((b) => b.type !== null) ?? [];
    expect(told.map((b) => b.player)).toEqual([bot.player]);
  });

  test("the reveal is for the owner", async () => {
    const { table } = await open();
    expect(await table.reveal("someone-else")).toBeNull();
    const hidden = table.hello("hunter");
    expect(JSON.stringify(hidden)).toContain('"type":null');
    const all = (await table.reveal("hunter")) as ArenaReveal[];
    expect(all).toHaveLength(5);
    expect(all.every((b) => b.type && b.right === null)).toBe(true);
    await expect(table.guess("hunter", "bot:nobody", "reg")).rejects.toThrow("Nobody");
  });

  test("a range is for a finished hand, comes from the log, and leaves out your cards", async () => {
    const { table, object } = await open();
    await play(table, object, 12);
    const player = table.arena.bots[2]?.player as string;
    let seen = 0;
    for (let hand = 1; hand <= 12; hand++) {
      const range = table.handRange("hunter", hand, player) as ArenaRange;
      expect(range).toMatchObject({ hand, player, type: "station" });
      expect(range.streets[0]?.street).toBe("pre");
      for (const s of range.streets) {
        expect(s.combos).toBeGreaterThan(0);
        expect(Object.values(s.cells).every((c) => c > 0 && c <= 1)).toBe(true);
        if (s.board.length) {
          const total = s.holds.reduce((sum, h) => sum + h.share, 0);
          expect(total).toBeCloseTo(1, 1);
          seen++;
        }
      }
      // Rewriting the bot's own cards in the table's memory changes nothing.
      const state = table.table as TableState;
      const p = state.hand?.number === hand ? state.hand.players[player] : undefined;
      if (p) {
        p.hole = ["2c", "2d"];
        expect(table.handRange("hunter", hand, player)).toEqual(range);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(table.handRange("someone-else", 1, player)).toBeNull();
    expect(() => table.handRange("hunter", 999, player)).toThrow("weren't in");
    expect(() => table.handRange("hunter", Number.NaN, player)).toThrow("weren't in");
  });

  test("won't say anything about a hand still being played", async () => {
    const { table, object } = await open();
    const player = table.arena.bots[0]?.player as string;
    const real = Date.now;
    Date.now = () => object.alarmAt() ?? real();
    try {
      while (!table.table?.hand) await table.alarm();
    } finally {
      Date.now = real;
    }
    expect(() => table.handRange("hunter", 1, player)).toThrow("over");
  });

  test("waits for its owner, and sends the whole session when they're back", async () => {
    const { table, object } = await open();
    await play(table, object, 30);
    const log = table.replayData("hunter")?.log ?? [];
    expect(log.length).toBeGreaterThan(400);
    const hello = table.hello("hunter");
    expect(hello.t === "hello" && hello.log.length).toBe(log.length);

    object.socket.readyState = WebSocket.CLOSED;
    const before = structuredClone(table.table);
    const real = Date.now;
    Date.now = () => real() + 3_600_000;
    try {
      for (let i = 0; i < 5; i++) await table.alarm();
      expect(table.table).toEqual(before);
      object.socket.readyState = WebSocket.OPEN;
      await table.run({ type: "connected", player: "hunter", connected: true });
    } finally {
      Date.now = real;
    }
    await play(table, object, 32);
    expect(table.table?.handNumber).toBeGreaterThanOrEqual(32);
  });

  test("skips to the next hand once you're out of this one", async () => {
    const { table, object } = await open();
    const real = Date.now;
    let now = real();
    Date.now = () => now;
    const step = async () => {
      now = Math.max(now, object.alarmAt() ?? now);
      await table.alarm();
    };
    const state = () => table.table as TableState;
    try {
      while (state().hand?.toAct !== "hunter") await step();
      await expect(table.skip("hunter")).rejects.toThrow("still in");
      expect(await table.skip("someone-else")).toBeNull();
      const number = state().hand?.number as number;
      await table.run({ type: "act", player: "hunter", action: { type: "fold" } });
      if (state().hand?.phase !== "done") {
        const from = now;
        await table.skip("hunter");
        while (state().hand?.phase !== "done") await step();
        expect(now - from).toBeLessThan(4_000);
      } else await table.skip("hunter");
      const over = now;
      while (state().hand?.number === number) await step();
      expect(now - over).toBeLessThanOrEqual(3_000);
      // Only the waiting goes: the hand after that takes its time again.
      expect(state().handNumber).toBe(number + 1);
    } finally {
      Date.now = real;
    }
  });

  test("matched stacks keep the bots as deep as you", async () => {
    const { table, object } = await open({ matchStacks: true });
    const seat = (table.table as TableState).seats[0];
    if (seat) seat.stack = 60_000;
    await play(table, object, 6);
    const log = table.replayData("hunter")?.log.map((e) => e.event) as LogEvent[];
    const starts = log.filter((e) => e.type === "hand-start").slice(2);
    expect(starts.length).toBeGreaterThan(2);
    for (const { players } of starts) {
      const mine = players.find((p) => p.player === "hunter")?.stack;
      if (mine === undefined) continue;
      for (const p of players) expect(p.stack).toBeGreaterThanOrEqual(0.84 * mine);
    }
  });
});

describe("the demos", () => {
  test("still open and play by their scripts, with no arena about them", async () => {
    for (const { id } of practice.SCENARIOS) {
      const { table } = await room();
      await table.openPractice({ id: "practice-abcdefgh", scenario: id, owner: "hunter" });
      const hello = table.hello("hunter");
      if (hello.t !== "hello") throw new Error("no hello");
      expect(hello.practice?.scenario).toBe(id);
      expect(hello.practice?.arena).toBeUndefined();
      expect(await table.reveal("hunter")).toBeNull();
    }
  });

  test("free-play Hold'em has players who look at their cards", async () => {
    const { table, object } = await room();
    await table.openPractice({ id: "practice-abcdefgh", scenario: "free-nlhe", owner: "hunter" });
    await play(table, object, 15);
    const log = table.replayData("hunter")?.log.map((e) => e.event) as LogEvent[];
    expect(log.filter((e) => e.type === "fold").length).toBeGreaterThan(20);
  });
});

describe("the routes", () => {
  async function signedIn() {
    const app = testApp();
    const calls: unknown[][] = [];
    const stub = {
      openArena: async (...input: unknown[]) => void calls.push(["openArena", ...input]),
      openPractice: async (...input: unknown[]) => void calls.push(["openPractice", ...input]),
      guess: async (...input: unknown[]) => {
        calls.push(["guess", ...input]);
        return { player: input[1], right: true };
      },
      reveal: async (user: string) => (user === "hunter" ? [{ player: "bot:x" }] : null),
      handRange: async (_user: string, hand: number, player: string) => {
        if (hand !== 3) throw new ArenaError("They weren't in that hand.");
        return { hand, player };
      },
    };
    Object.assign(app.env, { PRACTICE: { idFromName: (n: string) => n, get: () => stub } });
    await app.call("POST", "/api/auth/passcode", { key: "initial" });
    const made = await app.call("POST", "/api/auth/sign-up", {
      key: "initial",
      username: "hunter",
      password: "a long password",
    });
    expect(made.status).toBe(200);
    return { ...app, calls };
  }

  test("open an arena, guess, reveal and read a range", async () => {
    const { call, calls } = await signedIn();
    const opened = await call("POST", "/api/practice", {
      arena: { seats: 2, showTypes: true, bots: [{ type: "mystery" }] },
    });
    expect(opened.status).toBe(200);
    const id = opened.data.id as string;
    expect(id).toMatch(/^practice-[a-z0-9]{8}$/);
    expect(calls[0]).toMatchObject(["openArena", { id, owner: "hunter", setup: { seats: 2 } }]);

    const bad = await call("POST", "/api/practice", { arena: { seats: 40, bots: [] } });
    expect(bad).toMatchObject({ status: 400, data: { error: "Seats: 2 to 9." } });

    const guess = await call("POST", `/api/practice/${id}/guess`, { player: "bot:x", type: "nit" });
    expect(guess.data).toEqual({ player: "bot:x", right: true });
    expect(calls.at(-1)).toEqual(["guess", "hunter", "bot:x", "nit"]);
    expect((await call("GET", `/api/practice/${id}/reveal`)).data).toEqual({
      bots: [{ player: "bot:x" }],
    });
    expect((await call("GET", `/api/practice/${id}/hands/3/range?player=bot%3Ax`)).data).toEqual({
      hand: 3,
      player: "bot:x",
    });
    expect(await call("GET", `/api/practice/${id}/hands/9/range?player=bot%3Ax`)).toMatchObject({
      status: 400,
      data: { error: "They weren't in that hand." },
    });
    expect((await call("GET", "/api/practice/nope/reveal")).status).toBe(404);
  });

  test("demos still open by name", async () => {
    const { call, calls } = await signedIn();
    expect((await call("POST", "/api/practice", { scenario: "chop" })).status).toBe(200);
    expect(calls[0]).toMatchObject(["openPractice", { scenario: "chop", owner: "hunter" }]);
  });

  test("nobody signed out gets anything", async () => {
    const { call } = testApp();
    expect((await call("GET", "/api/practice/practice-abcdefgh/reveal")).status).toBe(401);
  });
});

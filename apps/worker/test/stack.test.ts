import { afterEach, expect, setSystemTime, test } from "bun:test";
import type { Action, TableView } from "@home-game/dealer";
import type {
  StackHandNow,
  StackHome,
  StackMoved,
  StackReview,
  StackRunView,
} from "@home-game/protocol";
import { addDays, dailySetups, dayOf, FIRST_DAY, HANDS, START } from "@home-game/training/stack";
import { POOL } from "@home-game/training/stack/pool";
import { testApp } from "./support";

afterEach(() => setSystemTime());

async function group(names = ["hunter", "marcus", "nate"]) {
  const t = testApp();
  const cookies: Record<string, string> = {};
  for (const username of names)
    cookies[username] = (
      await t.call("POST", "/api/auth/sign-up", {
        username,
        password: "correct horse",
        key: "initial",
      })
    ).set?.split(";")[0] as string;
  t.signOutLocally();
  const as = async <T>(who: string, method: string, path: string, body?: unknown) => {
    const r = await t.call(method, path, body, { Cookie: cookies[who] ?? "" });
    return { status: r.status, data: r.data as T };
  };
  const S = "/api/training/stack";
  const home = async (who: string) => (await as<StackHome>(who, "GET", S)).data;
  const start = async (who: string) => (await as<StackRunView>(who, "POST", `${S}/start`, {})).data;
  const run = (who: string, date: string) => as<StackRunView>(who, "GET", `${S}/run?date=${date}`);
  const act = (
    who: string,
    date: string,
    now: Pick<StackHandNow, "hand" | "moves">,
    action: unknown,
  ) => as<StackMoved>(who, "POST", `${S}/act`, { date, hand: now.hand, moves: now.moves, action });
  const review = (who: string, date: string) =>
    as<StackReview>(who, "GET", `${S}/review?date=${date}`);
  /** Plays on until so many hands are done, a move at a time. */
  const play = async (who: string, date: string, pick = careful, hands = HANDS) => {
    const moved: StackMoved[] = [];
    for (let guard = 0; guard < 200; guard++) {
      const { now, run: at } = (await run(who, date)).data;
      if (!now || at.hand >= hands) return moved;
      const r = await act(who, date, now, pick(now.played.view));
      expect(r.status).toBe(200);
      moved.push(r.data);
    }
    throw new Error("The run never ended.");
  };
  return { ...t, as, home, start, run, act, review, play };
}

const options = (view: TableView) => {
  const o = view.hand?.options;
  if (o?.kind !== "bet") throw new Error("Not their turn.");
  return o;
};
const careful = (view: TableView): Action =>
  options(view).canCheck ? { type: "check" } : { type: "fold" };
const wild = (view: TableView): Action => {
  const o = options(view);
  if (!o.canRaise) return { type: "call" };
  return { type: o.opening ? "bet" : "raise", to: o.allInTo };
};
/** Every card written as a card in what was sent. */
const cardsIn = (value: unknown) =>
  new Set([...JSON.stringify(value).matchAll(/"([2-9TJQKA][shdc])"/g)].map((m) => m[1] as string));

test("everybody gets the same five hands, and one run at them", async () => {
  const t = await group();
  expect((await t.as("nobody", "GET", "/api/training/stack")).status).toBe(401);
  const { date } = await t.home("nate");
  expect(date).toBe(dayOf(Date.now()));
  expect((await t.run("nate", date)).status).toBe(404);
  const first = await t.start("nate");
  expect(first.run).toEqual({ date, hand: 0, stack: START, staked: 0, score: null });
  expect((await t.start("marcus")).now).toEqual(first.now);

  // The same line gets the same answer, whoever's asking.
  const mine = await t.act("nate", date, first.now as StackHandNow, { type: "call" });
  const theirs = await t.act("marcus", date, first.now as StackHandNow, { type: "call" });
  expect(theirs.data).toEqual(mine.data);

  await t.play("nate", date);
  const over = await t.run("nate", date);
  expect(over.data).toMatchObject({ run: { hand: HANDS }, now: null });
  expect(over.data.done).toHaveLength(HANDS);
  const score = over.data.run.score;
  // Starting again is only coming back to it, and nothing more can be played.
  expect((await t.start("nate")).run.score).toBe(score);
  expect((await t.act("nate", date, { hand: 0, moves: 0 }, { type: "check" })).status).toBe(409);
  expect((await t.act("nate", date, { hand: 5, moves: 0 }, { type: "check" })).status).toBe(409);
  expect(
    t.d1.db.query("SELECT count(*) AS n FROM stack_hands WHERE username='nate'").get(),
  ).toEqual({
    n: HANDS,
  });
});

test("a run picks up where it was, and a move only counts once", async () => {
  const t = await group();
  const { date } = await t.home("nate");
  const { now } = await t.start("nate");
  const at = now as StackHandNow;
  const both = await Promise.all([1, 2].map(() => t.act("nate", date, at, { type: "call" })));
  expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
  const sent = both.find((r) => r.status === 200)?.data as StackMoved;
  const back = (await t.run("nate", date)).data;
  if (sent.over) expect(back.done).toEqual([sent.over.done]);
  else expect(back.now).toEqual(sent.now);
  // Out of turn, out of order, or not a move at all.
  expect((await t.act("nate", date, at, { type: "call" })).status).toBe(409);
  const here = back.now as StackHandNow;
  for (const bad of [null, {}, { type: "bet" }, { type: "bet", to: 1.5 }, { type: "straddle" }])
    expect((await t.act("nate", date, here, bad)).status).toBe(400);
  expect((await t.act("nate", date, here, { type: "raise", to: 99_999_999 })).status).toBe(400);
  expect((await t.act("nate", "2026-02-31", here, { type: "check" })).status).toBe(400);
  expect((await t.run("nate", date)).data.now).toEqual(back.now);
});

test("the stack carries, and going broke isn't the end", async () => {
  const t = await group();
  const { date } = await t.home("nate");
  await t.start("nate");
  await t.play("nate", date, wild);
  const { run, done } = (await t.run("nate", date)).data;
  let stack = START;
  let staked = 0;
  for (const h of done) {
    expect(h.staked).toBe(Math.max(0, 200 - stack));
    expect(h.start).toBe(stack + h.staked);
    stack = h.end;
    staked += h.staked;
  }
  expect(run).toMatchObject({ stack, staked, score: Math.max(0, stack - staked) });
});

test("nobody else's cards leave until the hand is over, nor the coach until the day is", async () => {
  const t = await group();
  const { date } = await t.home("nate");
  await t.start("nate");
  const pick = (view: TableView): Action =>
    options(view).canCheck ? { type: "check" } : { type: "call" };
  const moves = await t.play("nate", date, pick, HANDS - 1);
  for (const m of moves) {
    const { view, frames, board, heroCards } = m.now.played;
    const shown = (view.hand?.seats ?? []).flatMap((s) => s.shown ?? []);
    const open = new Set([...board, ...heroCards, ...shown]);
    for (const c of cardsIn({ ...m, over: null })) expect(open.has(c)).toBe(true);
    expect(frames.every((f) => f.view.hand?.phase !== undefined || !f.view.hand)).toBe(true);
    if (!m.over) expect(JSON.stringify(m)).not.toContain('"holds"');
    // Not even the name of the setup, which says what it's about.
    for (const { id, title } of POOL) {
      expect(JSON.stringify(m)).not.toContain(id);
      expect(JSON.stringify(m)).not.toContain(title);
    }
  }
  expect(moves.filter((m) => m.over)).toHaveLength(HANDS - 1);
  expect((await t.review("nate", date)).status).toBe(403);
  expect((await t.review("marcus", date)).status).toBe(403);
  expect((await t.review("nate", addDays(date, 1))).status).toBe(400);
  await t.play("nate", date, pick);
  const review = (await t.review("nate", date)).data;
  expect(review.hands).toHaveLength(HANDS);
  expect(review.hands.every((h) => h.actions?.length && h.coach.plan)).toBe(true);
  expect((await t.review("marcus", date)).status).toBe(403);
});

test("you see how it went for the others once you've finished", async () => {
  const t = await group();
  const { date } = await t.home("nate");
  for (const who of ["nate", "marcus"]) await t.start(who);
  await t.play("nate", date, wild);
  await t.play("marcus", date, careful, 2);
  const shut = await t.home("marcus");
  expect(shut.finished.map((p) => p.username)).toEqual(["nate"]);
  expect(shut.week).toEqual([]);
  expect(JSON.stringify(shut)).not.toContain('score":[');
  await t.play("marcus", date);
  const open = await t.home("marcus");
  expect(open.week.map((p) => p.username).sort()).toEqual(["marcus", "nate"]);
  expect(open.days).toEqual([{ date, score: open.run?.score as number }]);
  const { board } = (await t.review("marcus", date)).data;
  expect(board).toHaveLength(2);
  expect(board[0]?.score).toBeGreaterThanOrEqual(board[1]?.score as number);
  expect(board.every((r) => r.stacks.length === HANDS && r.lines.every((l) => l.length))).toBe(
    true,
  );
});

test("midnight doesn't take a run away, and the day after opens the hands", async () => {
  const t = await group();
  setSystemTime(new Date("2027-01-10T04:50:00Z")); // 11:50 pm on the 9th in New York
  const { date } = await t.home("nate");
  expect(date).toBe("2027-01-09");
  await t.start("nate");
  await t.play("nate", date, careful, 2);
  await t.start("marcus");
  await t.play("marcus", date);
  setSystemTime(new Date("2027-01-10T05:10:00Z"));
  const after = await t.home("nate");
  expect(after).toMatchObject({ date: "2027-01-10", run: null, open: { date, hand: 2 } });
  // Marcus's score is still a secret from somebody who can still play that day.
  expect(after.week).toEqual([]);
  expect((await t.review("nate", date)).status).toBe(403);
  await t.play("nate", date);
  expect((await t.home("nate")).open).toBeNull();
  expect((await t.review("nate", date)).status).toBe(200);
  // Hunter never sat down: it's a past day, so it's open to look at but not to play.
  const late = await t.review("hunter", date);
  expect(late.data).toMatchObject({ run: null, done: [] });
  expect(late.data.hands.every((h) => h.actions === null)).toBe(true);
  expect((await t.run("hunter", date)).status).toBe(404);

  await t.start("nate");
  setSystemTime(new Date("2027-01-12T06:00:00Z"));
  expect((await t.run("nate", "2027-01-10")).status).toBe(409);
  expect((await t.act("nate", "2027-01-10", { hand: 0, moves: 0 }, { type: "check" })).status).toBe(
    409,
  );
});

test("a merged account brings its days, and a deleted one takes them away", async () => {
  const t = await group(["hunter", "marcus", "nate", "nate2"]);
  setSystemTime(new Date("2027-01-10T18:00:00Z"));
  const first = (await t.home("nate2")).date;
  await t.start("nate2");
  await t.play("nate2", first);
  setSystemTime(new Date("2027-01-11T18:00:00Z"));
  const second = (await t.home("nate")).date;
  for (const [who, how] of [
    ["nate", careful],
    ["nate2", wild],
    ["marcus", careful],
  ] as const) {
    await t.start(who);
    await t.play(who, second, how);
  }
  const own = (await t.home("nate")).run?.score;
  const merged = await t.as("hunter", "POST", "/api/admin/merge", {
    keep: "nate",
    duplicate: "nate2",
  });
  expect(merged.status).toBe(200);
  const home = await t.home("nate");
  expect(home.days.map((d) => d.date)).toEqual([first, second]);
  expect(home.run?.score).toBe(own as number);
  const rows = (table: string) =>
    t.d1.db.query(`SELECT username, date FROM ${table} ORDER BY username, date`).all();
  expect(rows("stack_runs")).toEqual([
    { username: "marcus", date: second },
    { username: "nate", date: first },
    { username: "nate", date: second },
  ]);
  expect(rows("stack_hands")).toHaveLength(3 * HANDS);

  expect((await t.as("hunter", "DELETE", "/api/admin/players/marcus", {})).status).toBe(200);
  expect(rows("stack_runs")).toHaveLength(2);
  expect(rows("stack_hands")).toHaveLength(2 * HANDS);
});

test("a day keeps its hands even if the pool behind it changes", async () => {
  const t = await group();
  const { date } = await t.home("nate");
  await t.start("nate");
  const before = (await t.run("nate", date)).data.now;
  t.d1.db.exec(
    `UPDATE stack_days SET hands = json_set(hands, '$[1].id', 'a-setup-that-was-taken-out')`,
  );
  expect((await t.run("nate", date)).data.now).toEqual(before);
  await t.play("nate", date);
  // A hand whose setup changed under it starts again instead of getting stuck.
  await t.start("marcus");
  t.d1.db.exec(
    `UPDATE stack_runs SET actions = '[{"type":"call"},{"type":"bet","to":1}]', moves = 2 WHERE username = 'marcus'`,
  );
  expect((await t.run("marcus", date)).data.now).toMatchObject({ hand: 0, moves: 0 });
  expect((await t.act("marcus", date, { hand: 0, moves: 0 }, { type: "call" })).status).toBe(200);
});

test("a straddled hand is dealt, played and reviewed like any other", async () => {
  // The first day with one in it, whatever order the pool is in by now.
  const day = Array.from({ length: 40 }, (_, d) => addDays(FIRST_DAY, d)).find((d) =>
    dailySetups(d, POOL).some((h) => h.id.startsWith("straddle-")),
  ) as string;
  const nth = dailySetups(day, POOL).findIndex((h) => h.id.startsWith("straddle-"));
  setSystemTime(new Date(`${day}T17:00:00Z`));
  const t = await group();
  await t.start("nate");
  await t.play("nate", day, careful, nth);
  const at = (await t.run("nate", day)).data.now as StackHandNow;
  const [, big = 0] = at.played.spot.blinds ?? [];
  const posted = at.played.view.hand?.straddles ?? [];
  expect(posted[0]?.amount).toBe(2 * big * 100);
  expect(at.played.history[0]?.lines[0]).toMatch(/straddles? to \$/);
  await t.play("nate", day);
  const review = (await t.review("nate", day)).data;
  expect(review.hands[nth]?.deal.spot.line.pre).toContain("straddle");
  expect(review.done).toHaveLength(HANDS);
});

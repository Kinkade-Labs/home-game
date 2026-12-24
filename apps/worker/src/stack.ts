/**
 * The daily Stack Builder's server side: the day's five hands, everybody's one run at them, and
 * the group's board.
 *
 * The hands are played here, because the villains' cards are here: a browser sends a move and gets
 * back the table as its player may see it (`playDeal`, whose views are the dealer's `tableView`).
 * A villain's cards leave when the hand is over, and the setup with its coaching once the player
 * has finished the day, or when the day itself is past. A hand is its deal and the moves made, so
 * only the moves are stored; playing them again gives the same hand on any device.
 */
import { stackDays, stackHands, stackRuns } from "@home-game/db";
import type { Action } from "@home-game/dealer";
import type {
  StackHandDone,
  StackHandNow,
  StackHome,
  StackMoved,
  StackPerson,
  StackResult,
  StackReview,
  StackRunSummary,
  StackRunView,
  StackWeek,
} from "@home-game/protocol";
import {
  addDays,
  coachFor,
  type DaySetup,
  type Deal,
  dailySetups,
  dayOf,
  dealSetup,
  diceKey,
  HANDS,
  isDay,
  playDeal,
  runDeal,
  START,
  StackMoveError,
  type StackPlayed,
  type StackSetup,
  scoreOf,
  seatedWith,
} from "@home-game/training/stack";
import { POOL, setupById } from "@home-game/training/stack/pool";
import { and, asc, eq, gte, isNotNull, sql } from "drizzle-orm";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import { type Context, Hono } from "hono";
import type { AppEnv } from "./env";
import { publicPlayers } from "./players";

/** The calendar and the group's board go back this far. */
const CALENDAR_DAYS = 35;
const WEEK = 7;
/** Nobody needs more moves than this in a hand of Hold'em. */
const MOST_MOVES = 40;

export const stack = new Hono<AppEnv>();

type Run = typeof stackRuns.$inferSelect;
type Hand = typeof stackHands.$inferSelect;

const cents = (dollars: number) => Math.round(dollars * 100);
const dollars = (cents: number) => cents / 100;

/** The day's five. Written down the first time, so everybody gets the same whatever changes later. */
async function daySetups(db: DrizzleD1Database, date: string): Promise<DaySetup[]> {
  const read = async () =>
    (await db.select().from(stackDays).where(eq(stackDays.date, date)).get())?.hands;
  let hands = await read();
  if (!hands) {
    const past = (await db.select().from(stackDays)).map((d) => ({
      date: d.date,
      hands: JSON.parse(d.hands) as DaySetup[],
    }));
    await db
      .insert(stackDays)
      .values({ date, hands: JSON.stringify(dailySetups(date, POOL, past)) })
      .onConflictDoNothing();
    hands = (await read()) as string;
  }
  return JSON.parse(hands) as DaySetup[];
}

/** A setup by name; if it has since been taken out of the pool, always the same one instead. */
function setupOf({ id }: DaySetup): StackSetup {
  const known = setupById(id);
  if (known) return known;
  const n = [...id].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return POOL[n % POOL.length] as StackSetup;
}

const summaryOf = (r: Run): StackRunSummary => ({
  date: r.date,
  hand: r.hand,
  stack: dollars(r.stack),
  staked: dollars(r.staked),
  score: r.score === null ? null : dollars(r.score),
});

const doneOf = (h: Hand): StackHandDone => ({
  hand: h.hand,
  start: dollars(h.startStack),
  staked: dollars(h.staked),
  end: dollars(h.endStack),
  line: JSON.parse(h.line) as string[],
});

const runOf = (db: DrizzleD1Database, username: string, date: string) =>
  db
    .select()
    .from(stackRuns)
    .where(and(eq(stackRuns.username, username), eq(stackRuns.date, date)))
    .get();

const handsOf = (db: DrizzleD1Database, username: string, date: string) =>
  db
    .select()
    .from(stackHands)
    .where(and(eq(stackHands.username, username), eq(stackHands.date, date)))
    .orderBy(asc(stackHands.hand));

/** A run can be carried on until the end of the day after: nobody loses one to midnight. */
const canPlay = (date: string, today: string) => date === today || date === addDays(today, -1);

interface Sitting {
  deal: Deal;
  dice: string;
  /** Dollars added before the hand because they were broke. */
  staked: number;
  start: number;
}

async function sit(db: DrizzleD1Database, run: Run): Promise<Sitting> {
  const day = (await daySetups(db, run.date))[run.hand] as DaySetup;
  const { stack: start, staked } = seatedWith(dollars(run.stack));
  return {
    deal: dealSetup(setupOf(day), start, day.reuse),
    dice: diceKey(run.date, run.hand),
    staked,
    start,
  };
}

/** The hand they're in, as they may see it. */
async function nowOf(db: DrizzleD1Database, run: Run): Promise<StackHandNow | null> {
  if (run.hand >= HANDS) return null;
  const { deal, dice, staked } = await sit(db, run);
  const actions = JSON.parse(run.actions) as Action[];
  let played: StackPlayed;
  try {
    played = playDeal({ deal, dice, actions });
    if (played.over) throw new StackMoveError("It should have been finished.");
  } catch (error) {
    if (!(error instanceof StackMoveError)) throw error;
    // The setup changed under a hand in progress: that hand starts again.
    await db
      .update(stackRuns)
      .set({ actions: "[]", moves: 0 })
      .where(and(eq(stackRuns.username, run.username), eq(stackRuns.date, run.date)));
    return { hand: run.hand, staked, moves: 0, played: playDeal({ deal, dice, actions: [] }) };
  }
  return { hand: run.hand, staked, moves: actions.length, played };
}

async function runView(db: DrizzleD1Database, run: Run): Promise<StackRunView> {
  const [done, now] = await Promise.all([handsOf(db, run.username, run.date), nowOf(db, run)]);
  return { run: summaryOf(run), done: done.map(doneOf), now };
}

const body = async (c: Context<AppEnv>) =>
  ((await c.req.json().catch(() => null)) ?? {}) as Record<string, unknown>;

/** Everybody who has finished a day since `from`, with how. */
async function finishedSince(db: DrizzleD1Database, from: string): Promise<Run[]> {
  return db
    .select()
    .from(stackRuns)
    .where(and(gte(stackRuns.date, from), isNotNull(stackRuns.finishedAt)))
    .orderBy(asc(stackRuns.finishedAt));
}

stack.get("/", async (c) => {
  const db = drizzle(c.env.DB);
  const me = c.get("user");
  const date = dayOf(Date.now());
  const yesterday = addDays(date, -1);
  const [finished, run, before, days, people] = await Promise.all([
    finishedSince(db, addDays(date, -(WEEK - 1))),
    runOf(db, me, date),
    runOf(db, me, yesterday),
    db
      .select({ date: stackRuns.date, score: stackRuns.score })
      .from(stackRuns)
      .where(
        and(
          eq(stackRuns.username, me),
          isNotNull(stackRuns.score),
          gte(stackRuns.date, addDays(date, -(CALENDAR_DAYS - 1))),
        ),
      )
      .orderBy(asc(stackRuns.date)),
    publicPlayers(c.env),
  ]);
  const person = (username: string): StackPerson | null => {
    const p = people[username];
    return p ? { username, displayName: p.displayName, avatar: p.avatar } : null;
  };
  const open = before && !before.finishedAt ? before : null;
  // A day's scores stay shut while it can still be played by whoever's asking.
  const hidden = new Set([...(run?.finishedAt ? [] : [date]), ...(open ? [yesterday] : [])]);
  const week = Array.from({ length: WEEK }, (_, i) => addDays(date, i - WEEK + 1));
  const rows = new Map<string, (number | null)[]>();
  for (const r of finished) {
    if (hidden.has(r.date) || r.score === null) continue;
    const scores = rows.get(r.username) ?? week.map(() => null);
    scores[week.indexOf(r.date)] = dollars(r.score);
    rows.set(r.username, scores);
  }
  const home: StackHome = {
    date,
    run: run ? summaryOf(run) : null,
    open: open ? summaryOf(open) : null,
    finished: finished.filter((r) => r.date === date).flatMap((r) => person(r.username) ?? []),
    week: [...rows]
      .flatMap(([username, scores]): StackWeek[] => {
        const who = person(username);
        const played = scores.filter((s) => s !== null);
        const average = played.reduce((a, b) => a + b, 0) / played.length;
        return who ? [{ ...who, scores, average: Math.round(average) }] : [];
      })
      .sort((a, b) => b.average - a.average),
    days: days.map((d) => ({ date: d.date, score: dollars(d.score ?? 0) })),
  };
  return c.json(home);
});

/** Sits down for today. Doing it again is just coming back. */
stack.post("/start", async (c) => {
  const db = drizzle(c.env.DB);
  const username = c.get("user");
  const now = Date.now();
  const date = dayOf(now);
  await daySetups(db, date);
  await db
    .insert(stackRuns)
    .values({ username, date, stack: cents(START), startedAt: now, updatedAt: now })
    .onConflictDoNothing();
  return c.json(await runView(db, (await runOf(db, username, date)) as Run));
});

stack.get("/run", async (c) => {
  const date = c.req.query("date");
  if (!isDay(date)) return c.json({ error: "Which day?" }, 400);
  const db = drizzle(c.env.DB);
  const run = await runOf(db, c.get("user"), date);
  if (!run) return c.json({ error: "You haven't sat down that day." }, 404);
  if (!run.finishedAt && !canPlay(date, dayOf(Date.now())))
    return c.json({ error: "That day is over." }, 409);
  return c.json(await runView(db, run));
});

/** A move the dealer could know what to do with; whether it's legal is the dealer's to say. */
function parseAction(value: unknown): Action | null {
  const { type, to } = (value ?? {}) as Record<string, unknown>;
  if (type === "fold" || type === "check" || type === "call") return { type };
  if ((type === "bet" || type === "raise") && Number.isSafeInteger(to)) {
    return { type, to: to as number };
  }
  return null;
}

stack.post("/act", async (c) => {
  const sent = await body(c);
  const action = parseAction(sent.action);
  const { date, hand, moves } = sent;
  if (!isDay(date)) return c.json({ error: "Which day?" }, 400);
  if (!action) return c.json({ error: "Fold, check, call, bet or raise." }, 400);
  const db = drizzle(c.env.DB);
  const username = c.get("user");
  const now = Date.now();
  const run = await runOf(db, username, date);
  if (!run) return c.json({ error: "Sit down first." }, 404);
  if (run.finishedAt) return c.json({ error: "You've played that day." }, 409);
  if (!canPlay(date, dayOf(now))) return c.json({ error: "That day is over." }, 409);
  const movedOn = () => c.json({ error: "That hand has moved on." }, 409);
  if (run.hand !== hand || run.moves !== moves || run.moves >= MOST_MOVES) return movedOn();

  const { deal, dice, staked, start } = await sit(db, run);
  const actions = [...(JSON.parse(run.actions) as Action[]), action];
  let played: StackPlayed;
  let said: string[];
  try {
    const out = runDeal({ deal, dice, actions });
    played = out.played;
    said = out.decisions.map((d) => d.text);
  } catch (error) {
    if (error instanceof StackMoveError) return c.json({ error: error.message }, 400);
    throw error;
  }
  const here = and(
    eq(stackRuns.username, username),
    eq(stackRuns.date, date),
    eq(stackRuns.hand, run.hand),
    eq(stackRuns.moves, run.moves),
  );
  const at: StackHandNow = { hand: run.hand, staked, moves: actions.length, played };

  if (!played.over) {
    const saved = await db
      .update(stackRuns)
      .set({ actions: JSON.stringify(actions), moves: actions.length, updatedAt: now })
      .where(here)
      .returning();
    if (!saved[0]) return movedOn();
    return c.json({ run: summaryOf(saved[0]), now: at, over: null } satisfies StackMoved);
  }

  const last = run.hand === HANDS - 1;
  const total = run.staked + cents(staked);
  const row: Hand = {
    username,
    date,
    hand: run.hand,
    startStack: cents(start),
    staked: cents(staked),
    endStack: cents(played.over.stack),
    actions: JSON.stringify(actions),
    line: JSON.stringify(said),
    at: now,
  };
  const next = {
    hand: run.hand + 1,
    actions: "[]",
    moves: 0,
    stack: row.endStack,
    staked: total,
    updatedAt: now,
    ...(last ? { finishedAt: now, score: scoreOf(row.endStack, total) } : {}),
  };
  try {
    // All or nothing. The same hand can only be finished once, so a second copy stops here.
    await db.batch([db.insert(stackHands).values(row), db.update(stackRuns).set(next).where(here)]);
  } catch {
    return movedOn();
  }
  return c.json({
    run: summaryOf({ ...run, ...next }),
    now: at,
    over: { done: doneOf(row), holds: deal.holds },
  } satisfies StackMoved);
});

/** A day face up: the hands, the coach, what you did and what everybody else did. */
stack.get("/review", async (c) => {
  const date = c.req.query("date");
  const today = dayOf(Date.now());
  if (!isDay(date) || date > today) return c.json({ error: "Which day?" }, 400);
  const db = drizzle(c.env.DB);
  const username = c.get("user");
  const run = await runOf(db, username, date);
  // Finished, or too late to play. Anything else would show the cards to somebody still playing.
  const shut = run ? !run.finishedAt && canPlay(date, today) : date === today;
  if (shut) return c.json({ error: "Play it first." }, 403);

  const known = await db.select().from(stackDays).where(eq(stackDays.date, date)).get();
  if (!known) return c.json({ error: "Nobody played that day." }, 404);
  const day = JSON.parse(known.hands) as DaySetup[];
  const [all, finished, people] = await Promise.all([
    db.select().from(stackHands).where(eq(stackHands.date, date)).orderBy(asc(stackHands.hand)),
    db
      .select()
      .from(stackRuns)
      .where(and(eq(stackRuns.date, date), isNotNull(stackRuns.finishedAt))),
    publicPlayers(c.env),
  ]);
  const mine = all.filter((h) => h.username === username);
  const review: StackReview = {
    run: run ? summaryOf(run) : null,
    done: mine.map(doneOf),
    hands: day.map((d, hand) => {
      const setup = setupOf(d);
      const own = mine.find((h) => h.hand === hand);
      const deal = dealSetup(setup, own ? dollars(own.startStack) : START, d.reuse);
      return {
        hand,
        title: setup.title,
        tests: setup.tests,
        deal,
        coach: coachFor(setup, deal),
        dice: diceKey(date, hand),
        actions: own ? (JSON.parse(own.actions) as Action[]) : null,
      };
    }),
    board: finished
      .flatMap((r): StackResult[] => {
        const p = people[r.username];
        if (!p) return [];
        const hands = all.filter((h) => h.username === r.username);
        return [
          {
            username: r.username,
            displayName: p.displayName,
            avatar: p.avatar,
            score: dollars(r.score ?? 0),
            staked: dollars(r.staked),
            stacks: hands.map((h) => dollars(h.endStack)),
            lines: hands.map((h) => JSON.parse(h.line) as string[]),
          },
        ];
      })
      // The same score: whoever needed less help.
      .sort((a, b) => b.score - a.score || a.staked - b.staked),
  };
  return c.json(review);
});

/**
 * The statements that give a duplicate account's days to the one that's kept, before the duplicate
 * is deleted (merge.ts). One run a day each: where both played a day, the kept account's stands.
 */
export function mergeStack(db: DrizzleD1Database, keep: string, duplicate: string) {
  const free = sql`date NOT IN (SELECT date FROM stack_runs WHERE username = ${keep})`;
  return [
    // The hands first: once the runs have moved, every day looks taken.
    db
      .update(stackHands)
      .set({ username: keep })
      .where(and(eq(stackHands.username, duplicate), free)),
    db
      .update(stackRuns)
      .set({ username: keep })
      .where(and(eq(stackRuns.username, duplicate), free)),
  ] as const;
}

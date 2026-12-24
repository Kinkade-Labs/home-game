/**
 * Training's little server side: where each player is in the lessons, how their answers have gone,
 * and when each comes back. The curriculum is in the browser, which marks the answers, so ids are
 * checked for their shape only and scores are taken on trust. A player sees their own; the one thing
 * the rest of the group sees is that somebody finished a module, never how it went.
 */

import { trainingBatches, trainingDays, trainingItems, trainingLessons } from "@home-game/db";
import {
  TRAINING_ANSWERS_LIMIT,
  type TrainingAnswer,
  type TrainingAnswered,
  type TrainingHome,
  type TrainingItems,
  type TrainingLesson,
  type TrainingReview,
} from "@home-game/protocol";
import {
  comesBack,
  DAY,
  type ItemProgress,
  RIGHT,
  schedule,
  strengths,
} from "@home-game/training/drills";
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  gte,
  inArray,
  lt,
  lte,
  sql,
} from "drizzle-orm";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import type { AppEnv } from "./env";
import { publicPlayers } from "./players";

/** The practice record and the group's news go back this far. */
const RECENT_DAYS = 28;
const MOST_NEWS = 20;
const MOST_CONCEPTS = 8;
const MOST_STEPS = 200;
const MOST_REVIEW = 100;
/** Without a time from the browser, what an answer takes; and the most one can have taken. */
const SECONDS_EACH = 30;
const MOST_SECONDS_EACH = 300;

/** "bet-sizing.elastic", or a module's own "bet-sizing" for its checkpoint. */
const LESSON = /^(?=.{1,80}$)[a-z0-9-]+(\.[a-z0-9-]+)?$/;
const ITEM = /^[a-z0-9][a-z0-9._:/-]{0,119}$/i;
const CONCEPT = /^[a-z0-9][a-z0-9-]{0,59}$/;
const BATCH = /^[a-z0-9-]{8,64}$/i;

export const training = new Hono<AppEnv>();

const body = async (c: { req: { json: () => Promise<unknown> } }) =>
  ((await c.req.json().catch(() => null)) ?? {}) as Record<string, unknown>;

const matches = (value: unknown, shape: RegExp): value is string =>
  typeof value === "string" && shape.test(value);

const dateOf = (at: number) => new Date(at).toISOString().slice(0, 10);

/** A player's own date: today somewhere in the world, or up to a week ago (sent once back online). */
function isDate(value: unknown, now: number): value is string {
  if (!matches(value, /^\d{4}-\d{2}-\d{2}$/)) return false;
  const at = Date.parse(value);
  return (
    !Number.isNaN(at) &&
    dateOf(at) === value &&
    value >= dateOf(now - 7 * DAY) &&
    value <= dateOf(now + DAY)
  );
}

const { username: _lessonOwner, ...lessonColumns } = getTableColumns(trainingLessons);
const {
  username: _itemOwner,
  concepts: _concepts,
  ...itemColumns
} = getTableColumns(trainingItems);

async function dueCount(db: DrizzleD1Database, me: string, now: number): Promise<number> {
  const row = await db
    .select({ due: count() })
    .from(trainingItems)
    .where(and(eq(trainingItems.username, me), lte(trainingItems.dueAt, now)))
    .get();
  return row?.due ?? 0;
}

training.get("/", async (c) => {
  const db = drizzle(c.env.DB);
  const me = c.get("user");
  const now = Date.now();
  const [lessons, items, days, finished, people] = await Promise.all([
    db
      .select(lessonColumns)
      .from(trainingLessons)
      .where(eq(trainingLessons.username, me))
      .orderBy(desc(trainingLessons.updatedAt)),
    db
      .select({
        concepts: trainingItems.concepts,
        score: trainingItems.score,
        seen: trainingItems.seen,
        at: trainingItems.lastAt,
        dueAt: trainingItems.dueAt,
      })
      .from(trainingItems)
      .where(eq(trainingItems.username, me)),
    db
      .select()
      .from(trainingDays)
      .where(
        and(
          eq(trainingDays.username, me),
          gte(trainingDays.date, dateOf(now - (RECENT_DAYS - 1) * DAY)),
        ),
      )
      .orderBy(asc(trainingDays.date)),
    db
      .select({
        username: trainingLessons.username,
        module: trainingLessons.lesson,
        at: sql<number>`${trainingLessons.doneAt}`,
      })
      .from(trainingLessons)
      .where(
        and(
          gte(trainingLessons.doneAt, now - RECENT_DAYS * DAY),
          // Modules only: a lesson's id has a dot.
          sql`instr(${trainingLessons.lesson}, '.') = 0`,
        ),
      )
      .orderBy(desc(trainingLessons.doneAt))
      .limit(MOST_NEWS),
    publicPlayers(c.env),
  ]);
  const home: TrainingHome = {
    lessons,
    concepts: strengths(items.map((i) => ({ ...i, concepts: JSON.parse(i.concepts) }))),
    due: items.filter((i) => i.dueAt !== null && i.dueAt <= now).length,
    days: days.map(({ date, answers, seconds }) => ({
      date,
      answers,
      minutes: seconds && Math.max(1, Math.round(seconds / 60)),
    })),
    group: finished.flatMap((f) => {
      const p = people[f.username];
      return p ? [{ ...f, displayName: p.displayName, avatar: p.avatar }] : [];
    }),
  };
  return c.json(home);
});

training.post("/step", async (c) => {
  const { lesson, step, done = false, date } = await body(c);
  const now = Date.now();
  if (!matches(lesson, LESSON)) return c.json({ error: "Which lesson?" }, 400);
  if (typeof step !== "number" || !Number.isInteger(step) || step < 0 || step > MOST_STEPS)
    return c.json({ error: "Which step?" }, 400);
  if (typeof done !== "boolean") return c.json({ error: "Finished, or not?" }, 400);
  if (date !== undefined && !isDate(date, now)) return c.json({ error: "Which day?" }, 400);
  const db = drizzle(c.env.DB);
  const username = c.get("user");
  const [rows] = await db.batch([
    db
      .insert(trainingLessons)
      .values({ username, lesson, step, doneAt: done ? now : null, updatedAt: now })
      .onConflictDoUpdate({
        target: [trainingLessons.username, trainingLessons.lesson],
        set: {
          step: sql`max(step, excluded.step)`,
          doneAt: sql`coalesce(done_at, excluded.done_at)`,
          updatedAt: now,
        },
      })
      .returning(lessonColumns),
    ...(date === undefined
      ? []
      : [db.insert(trainingDays).values({ username, date }).onConflictDoNothing()]),
  ]);
  return c.json(rows[0] satisfies TrainingLesson | undefined);
});

function parseAnswers(value: unknown): TrainingAnswer[] | null {
  if (!Array.isArray(value) || !value.length || value.length > TRAINING_ANSWERS_LIMIT) return null;
  const answers: TrainingAnswer[] = [];
  for (const raw of value) {
    const { item, kind, concepts, score } = (raw ?? {}) as Record<string, unknown>;
    if (!matches(item, ITEM)) return null;
    if (kind !== "lesson" && kind !== "drill" && kind !== "daily") return null;
    if (!Array.isArray(concepts) || !concepts.length || concepts.length > MOST_CONCEPTS)
      return null;
    if (!concepts.every((x) => matches(x, CONCEPT))) return null;
    if (typeof score !== "number" || !(score >= 0 && score <= 1)) return null;
    answers.push({ item, kind, concepts: [...new Set(concepts)], score });
  }
  return answers;
}

training.post("/answers", async (c) => {
  const sent = await body(c);
  const { id, date, seconds } = sent;
  const now = Date.now();
  const answers = parseAnswers(sent.answers);
  if (!answers) return c.json({ error: "Those answers don't add up." }, 400);
  if (!matches(id, BATCH)) return c.json({ error: "Those answers need an id." }, 400);
  if (!isDate(date, now)) return c.json({ error: "Which day?" }, 400);
  if (seconds !== undefined && (typeof seconds !== "number" || !(seconds >= 0)))
    return c.json({ error: "How long did it take?" }, 400);

  const db = drizzle(c.env.DB);
  const username = c.get("user");
  const names = JSON.stringify([...new Set(answers.map((a) => a.item))]);
  const answered = async (): Promise<ItemProgress[]> =>
    db
      .select(itemColumns)
      .from(trainingItems)
      .where(
        and(
          eq(trainingItems.username, username),
          // One bound value, however many items.
          inArray(trainingItems.item, sql`(SELECT value FROM json_each(${names}))`),
        ),
      );
  const counted = () =>
    db
      .select({ id: trainingBatches.id })
      .from(trainingBatches)
      .where(and(eq(trainingBatches.username, username), eq(trainingBatches.id, id)))
      .get();

  if (!(await counted())) {
    const before = new Map((await answered()).map((p) => [p.item, p]));
    const rows = new Map<string, Omit<ItemProgress, "lastAt"> & { concepts: string[] }>();
    for (const { item, kind, concepts, score } of answers) {
      const row = rows.get(item);
      const { box, dueAt } = comesBack(kind, item)
        ? schedule(row ?? before.get(item), score, now)
        : { box: 0, dueAt: null };
      rows.set(item, {
        item,
        kind,
        concepts,
        score,
        box,
        dueAt,
        // Just this batch's: added to what's there.
        seen: (row?.seen ?? 0) + 1,
        right: (row?.right ?? 0) + (score >= RIGHT ? 1 : 0),
      });
    }
    const took = Math.round(
      Math.min(seconds ?? answers.length * SECONDS_EACH, answers.length * MOST_SECONDS_EACH),
    );
    try {
      // All or nothing, and the batch's id goes in first: a second copy arriving meanwhile stops there.
      await db.batch([
        db.insert(trainingBatches).values({ username, id, at: now }),
        db
          .insert(trainingItems)
          // One bound value again. In the order of the table's columns; WHERE for SQLite's parser.
          .select(sql`
            SELECT ${username}, value ->> 'item', value ->> 'kind', value -> 'concepts',
              value ->> 'score', value ->> 'seen', value ->> 'right', value ->> 'box',
              value ->> 'dueAt', ${now}
            FROM json_each(${JSON.stringify([...rows.values()])}) WHERE true`)
          .onConflictDoUpdate({
            target: [trainingItems.username, trainingItems.item],
            set: {
              kind: sql`excluded.kind`,
              concepts: sql`excluded.concepts`,
              score: sql`excluded.score`,
              seen: sql`seen + excluded.seen`,
              right: sql`"right" + excluded."right"`,
              box: sql`excluded.box`,
              dueAt: sql`excluded.due_at`,
              lastAt: sql`excluded.last_at`,
            },
          }),
        db
          .insert(trainingDays)
          .values({ username, date, answers: answers.length, seconds: took })
          .onConflictDoUpdate({
            target: [trainingDays.username, trainingDays.date],
            set: {
              answers: sql`answers + excluded.answers`,
              seconds: sql`seconds + excluded.seconds`,
            },
          }),
        db
          .delete(trainingBatches)
          .where(
            and(eq(trainingBatches.username, username), lt(trainingBatches.at, now - 7 * DAY)),
          ),
      ]);
    } catch (error) {
      if (!(await counted())) throw error;
    }
  }
  const [items, due] = await Promise.all([answered(), dueCount(db, username, now)]);
  return c.json({ items, due } satisfies TrainingAnswered);
});

training.get("/items", async (c) => {
  const items = await drizzle(c.env.DB)
    .select(itemColumns)
    .from(trainingItems)
    .where(eq(trainingItems.username, c.get("user")));
  return c.json({ items } satisfies TrainingItems);
});

training.get("/review", async (c) => {
  const asked = Number(c.req.query("limit") ?? 20);
  if (!Number.isInteger(asked) || asked < 1) return c.json({ error: "How many?" }, 400);
  const db = drizzle(c.env.DB);
  const me = c.get("user");
  const now = Date.now();
  const [rows, due] = await Promise.all([
    // The same order as the drills' `dueItems`.
    db
      .select({ item: trainingItems.item })
      .from(trainingItems)
      .where(and(eq(trainingItems.username, me), lte(trainingItems.dueAt, now)))
      .orderBy(asc(trainingItems.score), asc(trainingItems.dueAt))
      .limit(Math.min(asked, MOST_REVIEW)),
    dueCount(db, me, now),
  ]);
  return c.json({ items: rows.map((r) => r.item), due } satisfies TrainingReview);
});

/**
 * The statements that give a duplicate account's training to the one that's kept, before the
 * duplicate is deleted (merge.ts). Where both have been, whichever got further stands, and the
 * answers and days add up: it was one person doing all of it.
 */
export function mergeTraining(db: DrizzleD1Database, keep: string, duplicate: string) {
  // Which of the two is further on with an item: its box, then whichever they answered last.
  const further = (column: string) => {
    const name = sql.raw(column);
    return sql`CASE WHEN (excluded.box, excluded.last_at) > (box, last_at)
      THEN excluded.${name} ELSE ${name} END`;
  };
  return [
    db
      .insert(trainingLessons)
      .select(sql`
        SELECT ${keep}, lesson, step, done_at, updated_at
        FROM training_lessons WHERE username = ${duplicate}`)
      .onConflictDoUpdate({
        target: [trainingLessons.username, trainingLessons.lesson],
        set: {
          step: sql`max(step, excluded.step)`,
          doneAt: sql`min(coalesce(done_at, excluded.done_at), coalesce(excluded.done_at, done_at))`,
          updatedAt: sql`max(updated_at, excluded.updated_at)`,
        },
      }),
    db
      .insert(trainingItems)
      .select(sql`
        SELECT ${keep}, item, kind, concepts, score, seen, "right", box, due_at, last_at
        FROM training_items WHERE username = ${duplicate}`)
      .onConflictDoUpdate({
        target: [trainingItems.username, trainingItems.item],
        set: {
          kind: further("kind"),
          concepts: further("concepts"),
          score: further("score"),
          seen: sql`seen + excluded.seen`,
          right: sql`"right" + excluded."right"`,
          box: further("box"),
          dueAt: further("due_at"),
          lastAt: further("last_at"),
        },
      }),
    db
      .insert(trainingDays)
      .select(sql`
        SELECT ${keep}, date, answers, seconds FROM training_days WHERE username = ${duplicate}`)
      .onConflictDoUpdate({
        target: [trainingDays.username, trainingDays.date],
        set: {
          answers: sql`answers + excluded.answers`,
          seconds: sql`seconds + excluded.seconds`,
        },
      }),
  ] as const;
}

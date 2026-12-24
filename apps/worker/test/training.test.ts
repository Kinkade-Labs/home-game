import { expect, setSystemTime, test } from "bun:test";
import type {
  TrainingAnswer,
  TrainingAnswered,
  TrainingHome,
  TrainingItems,
  TrainingReview,
} from "@home-game/protocol";
import { testApp } from "./support";

const DAY = 86_400_000;
const today = (days = 0) => new Date(Date.now() + days * DAY).toISOString().slice(0, 10);

async function group() {
  const t = testApp();
  const cookies: Record<string, string> = {};
  for (const username of ["hunter", "marcus", "nate"])
    cookies[username] = (
      await t.call("POST", "/api/auth/sign-up", {
        username,
        password: "correct horse",
        key: "initial",
      })
    ).set?.split(";")[0] as string;
  t.signOutLocally();
  const as = async <T = Record<string, unknown>>(
    who: string,
    method: string,
    path: string,
    body?: unknown,
  ) => {
    const r = await t.call(method, `/api/training${path}`, body, { Cookie: cookies[who] ?? "" });
    return { status: r.status, data: r.data as T };
  };
  const home = async (who: string) => (await as<TrainingHome>(who, "GET", "")).data;
  const answer = (who: string, answers: Partial<TrainingAnswer>[], more: object = {}) =>
    as<TrainingAnswered>(who, "POST", "/answers", {
      id: crypto.randomUUID(),
      date: today(),
      answers: answers.map((a) => ({
        item: "sizing.one",
        kind: "drill",
        concepts: ["polar"],
        score: 1,
        ...a,
      })),
      ...more,
    });
  const all = (query: string) => t.d1.db.query(query).all();
  return { ...t, as, home, answer, all, cookie: (who: string) => cookies[who] ?? "" };
}

test("a lesson keeps the furthest step, and stays done", async () => {
  const t = await group();
  for (const [method, path] of [
    ["GET", ""],
    ["GET", "/items"],
    ["GET", "/review"],
    ["POST", "/step"],
    ["POST", "/answers"],
  ] as const)
    expect((await t.as("nobody", method, path, method === "POST" ? {} : undefined)).status).toBe(
      401,
    );
  const step = (body: object) => t.as("nate", "POST", "/step", { lesson: "math.price", ...body });
  expect((await step({ step: 4 })).data).toMatchObject({ step: 4, doneAt: null });
  expect((await step({ step: 1 })).data).toMatchObject({ step: 4 });
  const done = (await step({ step: 8, done: true, date: today() })).data;
  expect(done).toMatchObject({ lesson: "math.price", step: 8, doneAt: expect.any(Number) });
  expect(done).not.toHaveProperty("username");
  expect((await step({ step: 0 })).data).toMatchObject({ step: 8, doneAt: done.doneAt });
  expect(await t.home("nate")).toMatchObject({
    lessons: [{ lesson: "math.price", step: 8 }],
    days: [{ date: today(), answers: 0, minutes: 0 }],
  });
  for (const bad of [
    { step: -1 },
    { step: 1.5 },
    { step: 9999 },
    { step: "2" },
    { step: 1, lesson: "Math Price" },
    { step: 1, lesson: "a.b.c" },
    { step: 1, lesson: "x".repeat(81) },
    { step: 1, done: "yes" },
    { step: 1, date: "2026-02-31" },
    { step: 1, date: today(3) },
  ])
    expect((await step(bad)).status).toBe(400);
});

test("answers are counted once, and each item comes back when it should", async () => {
  const t = await group();
  try {
    const start = Date.now();
    const id = crypto.randomUUID();
    const send = () =>
      t.answer(
        "nate",
        [
          { item: "a", score: 0, concepts: ["polar", "price"] },
          { item: "b" },
          { item: "c", kind: "daily" },
        ],
        { id, seconds: 200 },
      );
    const first = await send();
    expect(first.status).toBe(200);
    expect(first.data.due).toBe(0);
    // Sent again after a lost reply: the same answer, counted once.
    expect((await send()).data).toEqual(first.data);
    // Two copies at once.
    const twice = crypto.randomUUID();
    const copies = await Promise.all(
      [1, 2].map(() => t.answer("nate", [{ item: "d" }], { id: twice, seconds: 40 })),
    );
    expect(copies.map((r) => [r.status, r.data.items[0]?.seen])).toEqual([
      [200, 1],
      [200, 1],
    ]);
    expect((await t.home("nate")).days).toEqual([{ date: today(), answers: 4, minutes: 4 }]);

    const items = async () =>
      new Map(
        (await t.as<TrainingItems>("nate", "GET", "/items")).data.items.map((i) => [i.item, i]),
      );
    expect((await items()).get("a")).toMatchObject({ box: 0, score: 0, seen: 1, right: 0 });
    expect((await items()).get("b")).toMatchObject({ box: 1, seen: 1, right: 1 });
    expect((await items()).get("c")?.dueAt).toBeNull();

    // Tomorrow: the miss first, and never the daily hand.
    setSystemTime(start + DAY);
    const review = async (query = "") =>
      (await t.as<TrainingReview>("nate", "GET", `/review${query}`)).data;
    expect(await review()).toEqual({ items: ["a", "b", "d"], due: 3 });
    expect(await review("?limit=1")).toEqual({ items: ["a"], due: 3 });
    expect((await t.home("nate")).due).toBe(3);
    // A drill goes by its lesson too. Math makes up its questions, so it never comes back.
    const drill = "out-of-position.three-bet-pots/kings-re-raised";
    await t.answer("marcus", [
      { item: drill, score: 0 },
      { item: "math:pot-odds", score: 0 },
    ]);
    setSystemTime(start + 3 * DAY);
    const theirs = (await t.as<TrainingReview>("marcus", "GET", "/review")).data;
    expect(theirs).toEqual({ items: [drill], due: 1 });
    setSystemTime(start + DAY);
    const about = ["polar", "price"];
    const second = await t.answer("nate", [
      { item: "b" },
      { item: "a", concepts: about },
      { item: "a", concepts: about, score: 0 },
    ]);
    expect(second.data.due).toBe(1);
    expect((await items()).get("b")).toMatchObject({ box: 2, seen: 2, right: 2 });
    // Right, then wrong, in the one batch: the last one stands and both count.
    expect((await items()).get("a")).toMatchObject({ box: 0, seen: 3, right: 1, score: 0 });

    const { concepts } = await t.home("nate");
    expect(concepts.map((c) => [c.concept, c.seen])).toEqual([
      ["price", 3],
      ["polar", 7],
    ]);
    // Ids of batches are kept a week.
    setSystemTime(start + 9 * DAY);
    await t.answer("nate", [{}]);
    expect(t.all("SELECT * FROM training_batches WHERE username = 'nate'")).toHaveLength(1);
  } finally {
    setSystemTime();
  }
});

test("a batch that doesn't add up is refused whole", async () => {
  const t = await group();
  for (const bad of [
    { score: 1.1 },
    { score: -0.1 },
    { score: "1" },
    { item: "" },
    { item: "no spaces" },
    { item: "x".repeat(121) },
    { kind: "exam" },
    { concepts: [] },
    { concepts: ["Polar"] },
    { concepts: "polar" },
    { concepts: Array.from({ length: 9 }, (_, n) => `c${n}`) },
  ])
    expect(
      (await t.answer("nate", [{ item: "fine" }, bad as Partial<TrainingAnswer>])).status,
    ).toBe(400);
  const many = (n: number) => Array.from({ length: n }, (_, i) => ({ item: `i${i}` }));
  expect((await t.answer("nate", many(51))).status).toBe(400);
  expect((await t.answer("nate", [])).status).toBe(400);
  for (const more of [
    { id: undefined },
    { id: "x" },
    { date: undefined },
    { date: today(-9) },
    { date: today(3) },
    { seconds: -1 },
    { answers: [null] },
  ])
    expect((await t.answer("nate", [{}], more)).status).toBe(400);
  expect((await t.as("nate", "GET", "/review?limit=0")).status).toBe(400);
  expect((await t.as("nate", "POST", "/answers", "nope")).status).toBe(400);
  expect(t.all("SELECT * FROM training_items")).toEqual([]);
  expect(t.all("SELECT * FROM training_days")).toEqual([]);
  // The most there can be goes through; a time nobody could have taken is cut down.
  expect((await t.answer("nate", many(50), { seconds: 1e9 })).data.items).toHaveLength(50);
  expect((await t.home("nate")).days).toEqual([{ date: today(), answers: 50, minutes: 250 }]);
});

test("the group sees who finished a module, and nothing else of anyone's", async () => {
  const t = await group();
  await t.answer("nate", [{ item: "secret-miss", score: 0, concepts: ["folding"] }]);
  await t.as("nate", "POST", "/step", { lesson: "math.price", step: 5, done: true });
  await t.as("nate", "POST", "/step", { lesson: "ranges", step: 2 });
  expect((await t.home("marcus")).group).toEqual([]);
  await t.as("nate", "POST", "/step", { lesson: "math", step: 9, done: true });
  const seen = await t.home("marcus");
  expect(seen).toEqual({
    lessons: [],
    concepts: [],
    due: 0,
    days: [],
    group: [
      {
        username: "nate",
        displayName: "nate",
        avatar: expect.any(String),
        module: "math",
        at: expect.any(Number),
      },
    ],
  });
  for (const path of ["/items", "/review"])
    expect((await t.as<TrainingItems>("marcus", "GET", path)).data.items).toEqual([]);
  // Old news drops off.
  t.d1.db.exec(`UPDATE training_lessons SET done_at = ${Date.now() - 29 * DAY}`);
  expect((await t.home("marcus")).group).toEqual([]);
});

test("merging adds two accounts' training together; deleting an account removes it", async () => {
  const t = await group();
  const step = (who: string, lesson: string, n: number, done = false) =>
    t.as(who, "POST", "/step", { lesson, step: n, done });
  await step("marcus", "a.one", 5);
  await step("nate", "a.one", 2, true);
  await step("marcus", "a.two", 1);
  await step("nate", "a.two", 3);
  await step("nate", "a.three", 1);
  const both = ["further", "behind", "only"];
  await t.answer("marcus", [{ item: "further", score: 0 }, { item: "behind" }], { seconds: 60 });
  await t.answer(
    "nate",
    both.map((item) => ({ item, score: item === "behind" ? 0 : 1 })),
    {
      seconds: 120,
    },
  );
  const merged = await t.call(
    "POST",
    "/api/admin/merge",
    { keep: "marcus", duplicate: "nate" },
    { Cookie: t.cookie("hunter") },
  );
  expect(merged.data).toEqual({ ok: true });
  const home = await t.home("marcus");
  expect(home.lessons.map((l) => [l.lesson, l.step, l.doneAt !== null]).sort()).toEqual([
    ["a.one", 5, true],
    ["a.three", 1, false],
    ["a.two", 3, false],
  ]);
  expect(home.days).toEqual([{ date: today(), answers: 5, minutes: 3 }]);
  expect(
    t.all('SELECT username, item, score, seen, "right", box FROM training_items ORDER BY item'),
  ).toEqual([
    { username: "marcus", item: "behind", score: 1, seen: 2, right: 1, box: 1 },
    { username: "marcus", item: "further", score: 1, seen: 2, right: 1, box: 1 },
    { username: "marcus", item: "only", score: 1, seen: 1, right: 1, box: 1 },
  ]);

  const gone = await t.call(
    "DELETE",
    "/api/admin/players/marcus",
    {},
    {
      Cookie: t.cookie("hunter"),
    },
  );
  expect(gone.status).toBe(200);
  for (const table of ["lessons", "items", "days", "batches"])
    expect(t.all(`SELECT * FROM training_${table}`)).toEqual([]);
});

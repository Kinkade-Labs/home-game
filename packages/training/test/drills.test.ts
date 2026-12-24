import { expect, test } from "bun:test";
import type { DrillItem, DrillTags, Question } from "../src/content/types";
import {
  conceptsOf,
  DAY,
  dueItems,
  filtersFrom,
  fits,
  type ItemProgress,
  interleave,
  pickSession,
  schedule,
  strength,
  strengths,
  WAITS,
  weakness,
} from "../src/drills";

const NOW = Date.UTC(2026, 11, 24, 20);

const question = (concepts: string[]): Question => ({
  id: "q",
  kind: "number",
  think: "read",
  concepts,
  prompt: "How many?",
  explain: "Count them.",
  answer: 1,
  within: 0,
  unit: "",
});

function drill(
  id: string,
  concepts: string[],
  tags: Partial<DrillTags> = {},
  spot = id,
): DrillItem {
  return {
    id,
    questions: [question(concepts)],
    table: { spot: { id: spot, hero: "BTN", cards: "Ah Kh", villains: {}, line: { pre: "" } } },
    tags: { level: 1, ...tags },
  };
}

const done = (item: string, over: Partial<ItemProgress> = {}): ItemProgress => ({
  item,
  kind: "drill",
  score: 1,
  seen: 1,
  right: 1,
  box: 1,
  dueAt: NOW + DAY,
  lastAt: NOW - DAY,
  ...over,
});

const ids = (items: DrillItem[]) => items.map((i) => i.id);

test("right waits 1, 3, 7, 16 then 35 days; a miss is back tomorrow", () => {
  let now = NOW;
  let at: ReturnType<typeof schedule> | undefined;
  const waits: number[] = [];
  for (let n = 0; n < 7; n++) {
    at = schedule(at, 1, now);
    waits.push(Math.ceil((at.dueAt - now) / DAY));
    now = at.dueAt;
  }
  expect(waits).toEqual([1, 3, 7, 16, 35, 35, 35]);
  expect(at?.box).toBe(WAITS.length - 1);
  const missed = schedule(at, 0, now);
  expect(missed.box).toBe(0);
  // Answered at 8 tonight, it's there by 8 tomorrow; but not tonight.
  expect(missed.dueAt).toBeGreaterThan(now + 12 * 3_600_000);
  expect(missed.dueAt).toBeLessThanOrEqual(now + DAY);
  // A "fine" answer waits the same again.
  expect(schedule({ box: 3, dueAt: now }, 0.5, now)).toEqual(
    schedule({ box: 2, dueAt: now }, 1, now),
  );
});

test("getting it right again before it's due changes nothing; missing it does", () => {
  const item = { box: 3, dueAt: NOW + 5 * DAY };
  expect(schedule(item, 1, NOW)).toEqual(item);
  expect(schedule(item, 0.5, NOW)).toEqual(item);
  expect(schedule(item, 0.2, NOW).box).toBe(0);
});

test("due items come worst first, then oldest", () => {
  const progress = [
    done("fine-new", { score: 0.5, dueAt: NOW - 1 }),
    done("later"),
    done("daily", { kind: "daily", dueAt: null }),
    done("fine-old", { score: 0.5, dueAt: NOW - DAY }),
    done("missed", { score: 0, dueAt: NOW }),
  ];
  expect(dueItems(progress, NOW).map((p) => p.item)).toEqual(["missed", "fine-old", "fine-new"]);
});

test("strength leans on recent answers, and isn't sure of itself early", () => {
  expect(strength([])).toEqual({ seen: 0, score: 0, lastAt: 0 });
  const better = strength([
    { score: 0, at: NOW - 28 * DAY },
    { score: 1, at: NOW, seen: 3 },
  ]);
  expect(better).toEqual({ seen: 4, score: 0.8, lastAt: NOW });
  // The same answers a month on are the same strength.
  expect(
    strength([
      { score: 0, at: NOW - 56 * DAY },
      { score: 1, at: NOW - 28 * DAY },
    ]).score,
  ).toBeCloseTo(0.8);
  expect(weakness({ score: 1, seen: 1 })).toBeGreaterThan(weakness({ score: 1, seen: 10 }));
  expect(weakness({ score: 0, seen: 1 })).toBeLessThan(weakness({ score: 0, seen: 10 }));
  expect(
    strengths([
      { concepts: ["price", "polar"], score: 1, at: NOW },
      { concepts: ["polar", "polar"], score: 0, at: NOW },
    ]).map((c) => [c.concept, c.seen, c.score]),
  ).toEqual([
    ["polar", 2, 0.5],
    ["price", 1, 1],
  ]);
});

test("filters: any of one heading, all of the headings", () => {
  const items = [
    drill("a", ["polar"], { players: ["nit", "reg"], street: "river", depth: "deep" }),
    drill("b", ["price"], { players: ["station"], street: "river", multiway: true, level: 2 }),
    drill("c", ["price", "polar"], { street: "flop", position: "out", pot: "3bet", level: 3 }),
  ];
  const kept = (filters: Parameters<typeof fits>[1]) =>
    ids(items.filter((i) => fits(i, filters))).join("");
  expect(kept({})).toBe("abc");
  expect(kept({ players: [], concepts: [] })).toBe("abc");
  expect(kept({ players: ["nit", "station"] })).toBe("ab");
  expect(kept({ players: ["nit", "station"], concepts: ["price"] })).toBe("b");
  expect(kept({ concepts: ["polar"] })).toBe("ac");
  expect(kept({ street: ["river"], depth: ["deep"] })).toBe("a");
  expect(kept({ position: ["out"], pot: ["3bet"], level: [3] })).toBe("c");
  expect(kept({ multiway: true })).toBe("b");
  expect(kept({ multiway: false })).toBe("ac");

  const options = filtersFrom(items);
  expect(options.concepts).toEqual([
    { value: "polar", count: 2 },
    { value: "price", count: 2 },
  ]);
  expect(options.players.map((o) => o.value)).toEqual(["nit", "reg", "station"]);
  expect(options.street).toEqual([
    { value: "flop", count: 1 },
    { value: "river", count: 2 },
  ]);
  expect(options.level.map((o) => o.value)).toEqual([1, 2, 3]);
  expect(options.multiway).toEqual([
    { value: false, count: 2 },
    { value: true, count: 1 },
  ]);
  expect(filtersFrom([]).depth).toEqual([]);
});

test("a what-if's questions count towards what a drill is about", () => {
  const table = { spot: drill("x", []).table?.spot as NonNullable<DrillItem["table"]>["spot"] };
  const item: DrillItem = {
    ...drill("x", ["polar"]),
    whatIf: {
      id: "w",
      title: "",
      lesson: "",
      start: { table, question: question(["price"]) },
      twists: [
        {
          id: "t",
          changes: "cards",
          say: "",
          from: "start",
          table,
          question: question(["depth", "polar"]),
          shift: "",
        },
      ],
    },
  };
  expect(conceptsOf(item)).toEqual(["polar", "price", "depth"]);
});

test("a session keeps room for reviews, weak spots and something new", () => {
  const make = (kind: string, n: number, level: 1 | 2 = 1) =>
    Array.from({ length: n }, (_, i) => drill(`${kind}-${i}`, [kind], { level }));
  const items = [
    ...make("due", 20),
    ...make("weak", 20),
    ...make("new", 20),
    ...make("hard", 5, 2),
  ];
  const progress = [
    ...ids(items.slice(0, 20)).map((id, n) => done(id, { dueAt: NOW - n * DAY })),
    done("weak-0", { score: 0, box: 0 }),
  ];
  const request = { items, progress, size: 10, seed: 7, now: NOW };
  const picked = ids(pickSession(request));
  const count = (kind: string) => picked.filter((id) => id.startsWith(kind)).length;
  expect(new Set(picked).size).toBe(10);
  // Only easy new ones while there are any.
  expect([count("due"), count("weak"), count("new"), count("hard")]).toEqual([6, 3, 1, 0]);
  // The oldest reviews, and not the weak one that was only just missed.
  expect(picked).toContain("due-19");
  expect(picked).not.toContain("due-0");
  expect(picked).not.toContain("weak-0");
  expect(ids(pickSession(request))).toEqual(picked);
  expect(ids(pickSession({ ...request, seed: 8 }))).not.toEqual(picked);

  // With nothing else, reviews fill it; with nothing at all left, ones they've done before.
  expect(pickSession({ ...request, filters: { concepts: ["due"] } })).toHaveLength(10);
  const only = {
    ...request,
    items: items.slice(0, 3),
    progress: ids(items.slice(0, 3)).map((id) => done(id)),
  };
  expect(pickSession(only)).toHaveLength(3);
  expect(pickSession({ ...request, filters: { concepts: ["nothing"] } })).toEqual([]);
  expect(pickSession({ ...request, items: [] })).toEqual([]);
  // What the server says is weak counts, even from things that aren't in the list.
  const told = pickSession({
    ...request,
    progress: [],
    concepts: [{ concept: "hard", seen: 9, score: 0, lastAt: NOW }],
  });
  expect(ids(told).filter((id) => id.startsWith("hard"))).toHaveLength(5);
});

test("in order: no hand or idea twice running, early streets first, rivers last", () => {
  const concepts = ["polar", "price", "depth"];
  const streets = ["pre", "flop", "turn", "river"] as const;
  const items = streets.flatMap((street) =>
    concepts.flatMap((c) => [0, 1].map((n) => drill(`${street}-${c}-${n}`, [c], { street }))),
  );
  for (let seed = 0; seed < 50; seed++) {
    const out = pickSession({ items, progress: [], size: 24, seed, now: NOW });
    expect(out).toHaveLength(24);
    for (const [n, item] of out.entries())
      if (n) expect(conceptsOf(item)).not.toEqual(conceptsOf(out[n - 1] as DrillItem));
    const rivers = out.map((i) => i.tags.street === "river");
    expect(rivers.indexOf(true)).toBe(18);
  }

  // One hand's questions stay in street order, with other things between.
  const hand = [
    drill("h-turn", ["a"], { street: "turn" }, "hand"),
    drill("h-river", ["b"], { street: "river" }, "hand"),
    drill("h-flop", ["c"], { street: "flop" }, "hand"),
    drill("x", ["d"], { street: "turn" }),
    drill("y", ["e"], { street: "river" }),
  ];
  const order = ids(interleave(hand));
  expect(order).toEqual(["h-flop", "x", "h-turn", "y", "h-river"]);

  // Mostly one idea: spread out as far as it goes, and nothing lost.
  const lopsided = [1, 2, 3].map((n) => drill(`p${n}`, ["polar"]));
  const mixed = interleave([...lopsided, drill("q1", ["price"]), drill("q2", ["depth"])]);
  expect(mixed.map((i) => conceptsOf(i)[0] === "polar")).toEqual([true, false, true, false, true]);
});

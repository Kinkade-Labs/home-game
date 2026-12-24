/** The drills hub: what's due, sessions by filter, the endless math, and a catalogue with nothing in it. */
import type { DrillItem, Module } from "@home-game/training";
import type { ItemProgress } from "@home-game/training/drills";
import { DRILL_KINDS, generateDrill } from "@home-game/training/poker";
import { configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, vi } from "vitest";
import { ContentProvider } from "../content";
import { ASKS, content, topPair } from "../fixture";
import { GlossaryProvider } from "../glossary";
import { ProgressProvider } from "../progress";
import { browser, worker } from "../testing";
import { catalogOf, filtersIn, filtersTo, lookAgain, tagsOf } from "./catalog";
import DrillsPage from "./index";
import { A_DAY, leftToday } from "./items";
import { setIn, slipOf } from "./math-run";

vi.mock("../../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
vi.setConfig({ testTimeout: 60_000 });
configure({ asyncUtilTimeout: 15_000 });

const got = (item: string, dueAt: number): ItemProgress => ({
  item,
  kind: "drill",
  score: 0,
  seen: 1,
  right: 0,
  box: 0,
  dueAt,
  lastAt: 1,
});
let items: ItemProgress[] = [];
beforeEach(() => {
  browser();
  items = [];
  localStorage.clear();
  vi.stubGlobal("fetch", async () => ({ ok: true, json: async () => ({ items }) }));
});

const drill = (id: string, tags: DrillItem["tags"], concept = "value"): DrillItem => ({
  id,
  table: { spot: topPair },
  questions: [{ ...ASKS.act, id: `${id}-q`, concepts: [concept] }],
  tags,
});
const [base] = content.modules as [Module];
const modules: Module[] = [
  {
    ...base,
    checkpoint: [
      drill("nit-turn", { level: 1, players: ["nit"], street: "turn" }, "range"),
      drill("nit-flop", { level: 1, players: ["nit"], street: "flop" }),
      drill("station-flop", { level: 1, players: ["station"], street: "flop", multiway: true }),
    ],
  },
];

let at = "";
const Where = () => {
  const { pathname, search } = useLocation();
  at = pathname + search;
  return null;
};
function open(path: string, mods = modules) {
  const w = worker();
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <Where />
      <ContentProvider content={{ ...content, modules: mods }}>
        <ProgressProvider who="ann" api={w.api}>
          <GlossaryProvider>
            <Routes>
              <Route path="/training/drills/*" element={<DrillsPage />} />
              <Route path="*" element={null} />
            </Routes>
          </GlossaryProvider>
        </ProgressProvider>
      </ContentProvider>
    </MemoryRouter>,
  );
  return { user, ...w };
}
const button = (name: string | RegExp) => screen.getByRole("button", { name });

it("the catalogue: drills, checkpoints and lessons' what-ifs; lesson questions only for review", () => {
  const c = catalogOf(modules);
  const ids = c.pool.map((i) => i.id);
  expect(ids).toEqual(
    expect.arrayContaining([
      "value.who-pays/d1",
      "value.next/d1",
      "value.who-pays.wi",
      "value/nit-turn",
    ]),
  );
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).not.toContain("value.who-pays.choice");
  expect(c.byId.get("value.who-pays.choice")?.questions[0]?.id).toBe("choice");
  expect(c.whatIfs[0]?.item.questions).toEqual([]);
  const due = lookAgain(
    c,
    [
      got("value/nit-turn", 5),
      got("value.who-pays.first", 5),
      got("gone", 5),
      got("math:outs", 5),
      got("value/nit-flop", 99),
    ],
    [],
    10,
    20,
  );
  expect(due.map((i) => i.id).sort()).toEqual(["value.who-pays.first", "value/nit-turn"]);
});

it("out of hundreds come back, picks a day's worth: misses first, spread over ideas and hands", () => {
  const idea = (i: number) => ["value", "range", "outs", "price"][i % 4] as string;
  const many = Array.from({ length: 257 }, (_, i) => {
    const d = drill(`d${i}`, { level: 1 }, idea(i));
    return { ...d, table: { spot: { ...topPair, id: `s${i}` } } };
  });
  const c = catalogOf([{ ...base, lessons: [], checkpoint: many }]);
  const back = many.map((d, i) => ({ ...got(`value/${d.id}`, 5), score: i < 40 ? 0 : 1 }));
  const picked = lookAgain(c, back, [], 10, A_DAY);
  expect(picked).toHaveLength(20);
  const missed = new Set(back.slice(0, 40).map((b) => b.item));
  expect(picked.every((d) => missed.has(d.id))).toBe(true);
  for (const x of ["value", "range", "outs", "price"])
    expect(picked.filter((d) => d.questions[0]?.concepts[0] === x)).toHaveLength(5);
});

it("what's been gone over today comes off the day's worth; new hands and math don't", () => {
  const now = new Date(2026, 11, 24, 20).getTime();
  const at = (seen: number, lastAt: number, dueAt: number | null = now + 1) => ({
    ...got("value/x", 0),
    seen,
    lastAt,
    dueAt,
  });
  expect(leftToday([], now)).toBe(20);
  const today = now - 3_600_000;
  const old = now - 30 * 3_600_000;
  expect(leftToday([at(2, today), at(1, today), at(5, old), at(9, today, null)], now)).toBe(19);
  expect(leftToday(Array(30).fill(at(2, today)), now)).toBe(0);
});

it("the bank's drills are in the pool, under ids of their own", () => {
  const c = catalogOf(modules, [
    {
      id: "bank-multiway",
      title: "Crowds",
      drills: [drill("nit-turn", { level: 2, multiway: true })],
    },
  ]);
  expect(c.byId.get("bank.multiway/nit-turn")?.tags.multiway).toBe(true);
  expect(c.pool.map((i) => i.id)).toContain("value/nit-turn");
});

it("reads a spot's tags off its line", () => {
  expect(tagsOf({ spot: topPair })).toMatchObject({
    street: "flop",
    players: ["station"],
    position: "in",
    pot: "single",
    multiway: false,
    depth: "normal",
  });
  const three = {
    ...topPair,
    line: {
      pre: "HJ raise 10, BTN call, BB call",
      flop: { cards: "Kh 9h 4c", acts: "BB check" },
    },
  };
  expect(tagsOf({ spot: three })).toMatchObject({ multiway: true, position: "middle" });
});

it("filters survive the address bar", () => {
  const f = {
    players: ["nit" as const],
    street: ["turn" as const, "river" as const],
    multiway: false,
  };
  expect(filtersIn(filtersTo(f))).toEqual(f);
});

it("puts what's due first, and goes over exactly those", async () => {
  items = [got("value/nit-turn", 1), got("math:pot-odds", 1)];
  const { user, answers } = open("/training/drills");
  expect(await screen.findByText("1 hand worth another look")).toBeVisible();
  expect(screen.queryByText(/pot odds/)).toBeNull();
  await user.click(screen.getByRole("link", { name: "Go over it" }));
  expect(await screen.findByText("Worth another look")).toBeVisible();
  await user.click(await screen.findByRole("button", { name: /Bet \$20/ }));
  await user.click(button("How did I do?"));
  expect(answers.map((a) => a.item)).toEqual(["value/nit-turn"]);
});

it("narrows a session: counts follow the other choices, and what can't fit can't be picked", async () => {
  const { user } = open("/training/drills");
  expect(await screen.findByRole("button", { name: "10 hands" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await user.click(button(/^Nit/));
  expect(button(/^Three or more/)).toBeDisabled();
  await user.click(button(/^Turn/));
  expect(screen.getByText(/Nit, turn: 1 hand/)).toBeVisible();
  await user.click(button("5 hands"));
  await user.click(button("Deal 1 hand"));
  expect(at).toMatch(/^\/training\/drills\/run\?players=nit&street=turn&n=5&seed=\d+$/);
  expect(await screen.findByText("Nit, turn")).toBeVisible();
});

it("runs a what-if on its own", async () => {
  const { user } = open("/training/drills");
  const [first] = await screen.findAllByRole("link", { name: /K.Q on K.9.4/ });
  await user.click(first as HTMLElement);
  expect(await screen.findByRole("region", { name: /What if/ })).toBeVisible();
});

it("nothing written yet: says so, and the math still works", async () => {
  open("/training/drills", []);
  expect(await screen.findByText(/hands are still being written/)).toBeVisible();
  expect(button(/^Start/)).toBeEnabled();
});

it("math: one tap answers, it's worked out, kept, and next is ready", async () => {
  const { user, answers } = open("/training/drills/math?k=whos-ahead&l=1");
  const question = () => screen.getByRole("region", { name: "Question" });
  await waitFor(() => question());
  await user.click(button("You"));
  expect(await screen.findByText("How it works out")).toBeVisible();
  expect(answers[0]).toMatchObject({ item: "math:whos-ahead", kind: "drill" });
  const first = question().textContent;
  await user.click(button("Next"));
  await waitFor(() => expect(question().textContent).not.toBe(first));
  await user.click(button("Them"));
  await user.click(button("That'll do"));
  expect(screen.getByText("By kind")).toBeVisible();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/of 2/);
});

it("math: passing shows it, breaks the streak and isn't kept", async () => {
  const { user, answers } = open("/training/drills/math?k=outs&l=2");
  await user.click(await screen.findByRole("button", { name: "Show me instead" }));
  expect(screen.getByRole("heading", { name: /^It's/ })).toBeVisible();
  expect(answers).toEqual([]);
});

it("math: every kind has a question it can ask, and a slip is named when that's what you did", () => {
  for (const { kind } of DRILL_KINDS)
    for (let seed = 0; seed < 12; seed++) {
      const { question } = generateDrill(kind, { seed, level: ((seed % 3) + 1) as 1 | 2 | 3 });
      expect(["choice", "number"]).toContain(question.kind);
    }
  const d = Array.from({ length: 50 }, (_, seed) =>
    generateDrill("pot-odds", { seed, style: "number" }),
  ).find((x) => x.traps.length);
  const trap = d?.traps[0];
  if (!d || !trap) throw new Error("no traps");
  expect(slipOf(d, { kind: "number", value: Number(trap.value) })).toBe(trap.mistake);
  expect(slipOf(d, { kind: "number", value: Number(d.answer) })).toBeNull();
  expect(setIn(new URLSearchParams("k=outs.nonsense&l=9"))).toEqual({
    kinds: ["outs"],
    level: 1,
    timer: false,
  });
});

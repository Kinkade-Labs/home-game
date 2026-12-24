/** Every bet slider in the curriculum: one grade per dollar amount, and no band you can't land in. */
import { expect, test } from "bun:test";
import { load, placesIn } from "../scripts/load";
import { stopOf } from "../src/content/check";
import type { Question, SpotAt } from "../src/content/types";
import { playSpot, type SizeStep, type Spot, sizeSteps, sizeToAmount } from "../src/spot";

type Size = Extract<Question, { kind: "size" }>;

/** What has to be true of any slider. */
function holds(path: string, question: Size, table: SpotAt) {
  const played = playSpot(table);
  const steps = sizeSteps(played, question);
  const amounts = steps.map((s) => s.amount);
  // Each stop is another bet, bigger than the last, and one the table would take.
  expect([path, amounts]).toEqual([path, [...new Set(amounts)].sort((a, b) => a - b)]);
  const opts = played.view.hand?.options;
  if (opts?.kind !== "bet") throw new Error(`${path}: nobody to bet`);
  expect(steps[0]?.amount).toBeGreaterThanOrEqual(opts.minTo / 100);
  expect(steps.at(-1)?.amount).toBeLessThanOrEqual(opts.maxTo / 100);
  // Bands in order, none skipped.
  const bands = steps.map((s) => s.band);
  expect([path, bands]).toEqual([path, [...bands].sort((a, b) => a - b)]);
  expect([path, [...new Set(bands)]]).toEqual([path, question.bands.map((_, i) => i)]);
  // Any share that shows an amount on the slider means that amount's one stop, so one grade.
  const byAmount = new Map<number, SizeStep>(steps.map((s) => [s.amount, s]));
  for (let i = 0; i <= 100; i++) {
    const share = question.from + ((question.to - question.from) * i) / 100;
    const amount = sizeToAmount(played, share);
    if (amount <= (steps.at(-1)?.amount ?? 0))
      expect([path, byAmount.has(amount)]).toEqual([path, true]);
  }
}

test("every slider in the content", async () => {
  const { modules } = await load();
  let seen = 0;
  for (const place of modules.flatMap(placesIn))
    for (const question of place.questions) {
      if (question.kind !== "size" || !place.table) continue;
      holds(`${place.path} ${question.id}`, question, stopOf(question, place.table) as SpotAt);
      seen++;
    }
  expect(seen).toBeGreaterThan(25);
});

const spot: Spot = {
  id: "test.slider",
  hero: "HJ",
  cards: "Kd Jd",
  stack: 300,
  villains: { BB: { type: "station" } },
  line: { pre: "HJ raise 10, BB call", flop: { cards: "Kh 9h 4c", acts: "BB check" } },
};
const slider = (from: number, ...upTo: number[]): Size => ({
  id: "size",
  think: "choose",
  concepts: ["range"],
  prompt: "How much?",
  explain: "That.",
  kind: "size",
  from,
  to: upTo.at(-1) ?? 1,
  bands: upTo.map((edge, i) => ({ upTo: edge, verdict: i ? "wrong" : "best", why: "So." })),
});

test("dollars under $20, fives after, and an edge belongs to the band it ends", () => {
  const steps = sizeSteps(playSpot({ spot }), slider(0.75, 0.95, 1.5));
  // $21 in the middle: 0.95 of it is $20.
  expect(steps.map((s) => [s.amount, s.band])).toEqual([
    [16, 0],
    [17, 0],
    [18, 0],
    [19, 0],
    [20, 0],
    [25, 1],
    [30, 1],
  ]);
});

test("the slider stops at what they can call", () => {
  const short = { ...spot, id: "test.slider-short", villains: { BB: { type: "rec", stack: 33 } } };
  const steps = sizeSteps(playSpot({ spot: short as Spot }), slider(0.5, 1, 3));
  expect(steps.at(-1)?.amount).toBe(23);
});

import type { Question } from "@home-game/training";
import { ASKS } from "./fixture";
import { answerWords, bandOf, bestWords, checkRange, type Given, markOf, unitText } from "./marks";

const mark = (q: Question, g: Given) => {
  const { verdict, score } = markOf(q, g);
  return [verdict, Number(score.toFixed(2))];
};

const size = (share: number): Given => ({ kind: "size", share, band: bandOf(ASKS.size, share) });

it("marks one of several by its verdict", () => {
  expect(mark(ASKS.choice, { kind: "choice", option: "a" })).toEqual(["best", 1]);
  expect(mark(ASKS.choice, { kind: "choice", option: "c" })).toEqual(["fine", 0.5]);
  expect(mark(ASKS.act, { kind: "act", option: "check" })).toEqual(["wrong", 0]);
});

it("gives part marks for a pick, and takes them off for wrong ones", () => {
  expect(mark(ASKS.pick, { kind: "pick", options: ["kj", "t9"] })).toEqual(["best", 1]);
  expect(mark(ASKS.pick, { kind: "pick", options: ["kj"] })).toEqual(["fine", 0.5]);
  expect(mark(ASKS.pick, { kind: "pick", options: ["kj", "aj"] })).toEqual(["wrong", 0]);
});

it("finds the band a size falls in, the edge included", () => {
  expect(mark(ASKS.size, size(0.6))).toEqual(["fine", 0.5]);
  expect(mark(ASKS.size, size(0.61))).toEqual(["best", 1]);
  expect(mark(ASKS.size, size(2))).toEqual(["wrong", 0]);
});

it("takes a number close enough, and says when it was only close", () => {
  expect(mark(ASKS.number, { kind: "number", value: 35 })).toEqual(["best", 1]);
  expect(mark(ASKS.number, { kind: "number", value: 37 })).toEqual(["fine", 0.5]);
  expect(mark(ASKS.number, { kind: "number", value: 50 })).toEqual(["wrong", 0]);
});

it("lets an item sit in any of its buckets", () => {
  const at = { kj: "pays", qj: "folds", nines: "folds" };
  expect(mark(ASKS.sort, { kind: "sort", at })).toEqual(["best", 1]);
  expect(mark(ASKS.sort, { kind: "sort", at: { ...at, qj: "pays" } })).toEqual(["fine", 0.67]);
});

it("a wide guess is close only near its slack", () => {
  const equity = { ...ASKS.number, answer: 48.2, within: 10 };
  expect(mark(equity, { kind: "number", value: 39 })).toEqual(["best", 1]);
  expect(mark(equity, { kind: "number", value: 33 })).toEqual(["fine", 0.5]);
  expect(mark(equity, { kind: "number", value: 25 })).toEqual(["wrong", 0]);
});

it("checks a painted range by its combos: needed, missed and what shouldn't be there", () => {
  const cells = ["AA", "KK", "22", "AKs"];
  expect(checkRange(ASKS.range, cells)).toEqual({
    hit: ["AA", "KK"],
    missed: ["QQ"],
    extra: ["22"],
    needed: 3,
  });
  // 12 of 18 combos, less the 6 that shouldn't be in; the ace-king is free.
  expect(mark(ASKS.range, { kind: "range", cells })).toEqual(["wrong", 0.33]);
  expect(mark(ASKS.range, { kind: "range", cells: ["AA", "KK", "QQ"] })).toEqual(["best", 1]);
});

it("says answers in a few words", () => {
  const labels = { half: "Bet $11, half pot", big: "Bet $21, pot" };
  expect(answerWords(ASKS.act, { kind: "act", option: "half" }, labels)).toBe("Bet $11, half pot");
  expect(bestWords(ASKS.act, labels)).toBe("Bet $21, pot");
  expect(bestWords(ASKS.number)).toBe("33%");
  expect(unitText(2.5, ":1")).toBe("2.5 to 1");
  expect(unitText(1200, "$")).toBe("$1,200");
});

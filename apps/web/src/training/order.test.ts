/** The order answers are offered in: never a clue, never a surprise at the table. */
import type { Question } from "@home-game/training";
import { ASKS } from "./fixture";
import { arranged } from "./order";

const ids = (q: Question) => ("options" in q ? q.options.map((o) => o.id) : []);

it("a choice comes back the same within a go, and evenly spread over many", () => {
  expect(ids(arranged(ASKS.choice, "go1"))).toEqual(ids(arranged(ASKS.choice, "go1")));
  const first = [0, 0, 0];
  for (let i = 0; i < 3000; i++) {
    const at = ids(arranged(ASKS.choice, `go${i}`)).indexOf("a");
    first[at] = (first[at] ?? 0) + 1;
  }
  for (const n of first) expect(Math.abs(n - 1000)).toBeLessThan(120);
});

it("a move keeps the table's order: fold, check, call, then small to big, all in last", () => {
  const why = { verdict: "wrong" as const, why: "" };
  const q: Question = {
    ...ASKS.act,
    options: [
      { id: "shove", act: "allin", ...why },
      { id: "big", act: "raise", size: 1, ...why },
      { id: "call", act: "call", ...why },
      { id: "small", act: "raise", to: 40, ...why },
      { id: "fold", act: "fold", ...why },
    ],
  };
  expect(ids(arranged(q, "x", { big: 80, small: 40, shove: 190 }))).toEqual([
    "fold",
    "call",
    "small",
    "big",
    "shove",
  ]);
});

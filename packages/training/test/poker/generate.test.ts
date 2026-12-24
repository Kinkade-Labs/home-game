import { describe, expect, test } from "bun:test";
import { GLOSSARY } from "../../src/content/glossary";
import {
  countCombos,
  DRILL_KINDS,
  type DrillKind,
  equity,
  generateDrill,
  generateDrills,
  type MathDrill,
  outsAgainst,
} from "../../src/poker/index";

const LEVELS = [1, 2, 3] as const;
const EACH = 60;
const all = new Map<string, MathDrill[]>();
for (const { kind } of DRILL_KINDS) {
  for (const level of LEVELS) {
    all.set(
      `${kind} ${level}`,
      Array.from({ length: EACH }, (_, seed) => generateDrill(kind, { seed, level })),
    );
  }
}
const drillsOf = (kind: DrillKind) => LEVELS.flatMap((level) => all.get(`${kind} ${level}`) ?? []);
const words = new Set(GLOSSARY.map(({ id }) => id));

describe.each([...all.entries()])("%s", (_, drills) => {
  test("is a fair question, every time", () => {
    for (const { question, traps, answer } of drills) {
      const text = JSON.stringify(question);
      expect(text).not.toMatch(
        /NaN|Infinity|undefined|null|\$-|\ba (?!one)[aeio]|\ban? (a|an|the) /,
      );
      expect(question.prompt.length).toBeGreaterThan(15);
      expect(question.explain.length).toBeGreaterThan(15);
      for (const concept of question.concepts) expect(words).toContain(concept);
      for (const { mistake } of traps) expect(mistake.length).toBeGreaterThan(3);
      if (question.kind === "choice") {
        const labels = question.options.map(({ label }) => label);
        expect(new Set(labels).size).toBe(labels.length);
        expect(labels.length).toBeGreaterThanOrEqual(2);
        expect(question.options.filter(({ verdict }) => verdict === "best")).toHaveLength(1);
        expect(new Set(question.options.map(({ id }) => id)).size).toBe(labels.length);
        for (const { why } of question.options) expect(why.length).toBeGreaterThan(3);
      } else if (question.kind === "number") {
        expect(question.answer).toBe(answer as number);
        // None of the traps would be marked right.
        for (const { value } of traps) {
          expect(Math.abs((value as number) - question.answer)).toBeGreaterThan(question.within);
        }
      } else throw new Error(`Unexpected ${question.kind}`);
    }
  });

  test("is different from one seed to the next", () => {
    const prompts = new Set(
      drills.map(({ question, show }) => JSON.stringify([{ ...question, id: "" }, show])),
    );
    expect(prompts.size).toBeGreaterThan(EACH * 0.35);
  });
});

test("the same seed is the same drill, and another isn't", () => {
  for (const { kind } of DRILL_KINDS) {
    expect(generateDrill(kind, { seed: 9, level: 2 })).toEqual(
      generateDrill(kind, { seed: 9, level: 2 }),
    );
    expect(generateDrill(kind, { seed: 9 })).not.toEqual(generateDrill(kind, { seed: 10 }));
  }
});

test("style is respected where the answer is a number", () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    expect(generateDrill("pot-odds", { seed, style: "number" }).question.kind).toBe("number");
    const choice = generateDrill("pot-odds", { seed, style: "choice" }).question;
    expect(choice.kind === "choice" && choice.options.length).toBe(4);
  }
});

test("a mixed run takes turns", () => {
  const run = generateDrills({ count: 40, seed: 3 });
  expect(run).toHaveLength(40);
  for (let i = 1; i < run.length; i++) expect(run[i]?.kind).not.toBe(run[i - 1]?.kind);
  const kinds = generateDrills({ count: 6, seed: 3, kinds: ["spr", "outs"] }).map(
    ({ kind }) => kind,
  );
  expect(new Set(kinds)).toEqual(new Set(["spr", "outs"]));
  expect(generateDrills({ count: 5, seed: 3 })).toEqual(generateDrills({ count: 5, seed: 3 }));
});

describe("answers, worked out again from what's shown", () => {
  test("outs", () => {
    for (const { show, answer, question } of drillsOf("outs")) {
      const { wins } = outsAgainst(show?.hand ?? "", show?.villain ?? "", show?.board ?? "");
      expect(answer).toBe(wins.length);
      // The parts named in the explanation add up to the answer.
      const said = /Your outs: (.*?)\. That's/.exec(question.explain)?.[1] as string;
      const sum = [...said.matchAll(/\d+/g)].reduce((total, [n]) => total + Number(n), 0);
      expect(sum).toBe(wins.length);
    }
  });

  test("combos", () => {
    for (const { show, answer } of drillsOf("count-combos")) {
      const dead = [...(show?.hand ?? []), ...(show?.board ?? [])];
      expect(countCombos(show?.range ?? "", dead)).toBe(answer as number);
    }
  });

  test("equity", () => {
    for (const { show, answer } of drillsOf("equity-guess")) {
      const result = equity({
        hand: show?.hand ?? "",
        range: show?.range ?? "",
        board: show?.board ?? "",
      });
      expect(Math.abs(100 * result.equity - (answer as number))).toBeLessThan(0.06);
    }
  });

  test("pot odds, from the sum in the explanation", () => {
    for (const { answer, question } of drillsOf("pot-odds")) {
      const [, call, total] = /(\d+) \/ (\d+) = /.exec(question.explain) as unknown as string[];
      expect(Math.abs((100 * Number(call)) / Number(total) - (answer as number))).toBeLessThan(
        0.06,
      );
    }
  });

  test("the last bet of a geometric plan is all-in", () => {
    for (const { question } of drillsOf("geometric-sizing")) {
      const behind = Number(/\$(\d+) behind/.exec(question.prompt)?.[1]);
      const bets = [...question.explain.matchAll(/: \$(\d+) into/g)].map(([, bet]) => Number(bet));
      const total = bets.reduce((a, b) => a + b, 0);
      expect(Math.abs(total - behind)).toBeLessThanOrEqual(2);
    }
  });
});

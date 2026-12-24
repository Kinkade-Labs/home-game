import { describe, expect, test } from "bun:test";
import {
  allDrills,
  allLessons,
  type Block,
  EXAMPLE,
  GLOSSARY,
  type Lesson,
  lessonById,
  MODULES,
  type Module,
  nextLesson,
  type Question,
  type Step,
  term,
} from "../src/content";
import { checkContent, type Problem } from "../src/content/check";
import { evaluate, sumsTo } from "../src/content/sum";
import type { Spot } from "../src/spot";

const errors = (problems: Problem[]) => problems.filter((p) => p.severity === "error");

test("the curriculum holds: every spot deals, every number adds up", () => {
  expect(errors(checkContent(MODULES, GLOSSARY))).toEqual([]);
});

test("the example holds, with nothing left to look at", () => {
  expect(checkContent([EXAMPLE], GLOSSARY)).toEqual([]);
});

test("the example uses every block, every question and every tone", () => {
  const lesson = EXAMPLE.lessons[0] as Lesson;
  const blocks = lesson.steps.flatMap((s) => s.blocks);
  expect([...new Set(blocks.map((b) => b.kind))].sort()).toEqual([
    "callout",
    "compare",
    "math",
    "question",
    "range",
    "spectrum",
    "text",
    "thinking",
    "tool",
    "what-if",
  ]);
  const asked = blocks.flatMap((b) => (b.kind === "question" ? [b.question.kind] : []));
  expect([...new Set(asked)].sort()).toEqual([
    "act",
    "choice",
    "number",
    "pick",
    "range",
    "say",
    "size",
    "sort",
  ]);
  expect(blocks.flatMap((b) => (b.kind === "callout" ? [b.tone] : [])).sort()).toEqual([
    "key",
    "table",
    "trap",
  ]);
  expect(blocks.flatMap((b) => (b.kind === "what-if" ? b.whatIf.twists : []))).toHaveLength(3);
});

describe("the glossary", () => {
  test("has about a hundred terms, each with an example at the table", () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(110);
    expect(GLOSSARY.filter((e) => !e.example)).toEqual([]);
    expect(new Set(GLOSSARY.map((e) => e.term.toLowerCase())).size).toBe(GLOSSARY.length);
  });
  test("has every kind of player", () => {
    for (const id of ["nit", "reg", "rec", "station", "whale", "maniac"])
      expect(term(id)).not.toBeNull();
    expect(term("nope")).toBeNull();
  });
});

describe("finding lessons", () => {
  const lesson = (id: string): Lesson => ({
    ...(EXAMPLE.lessons[0] as Lesson),
    id,
  });
  const modules: Module[] = [
    { ...EXAMPLE, id: "a", lessons: [lesson("a.one"), lesson("a.two")] },
    { ...EXAMPLE, id: "b", lessons: [lesson("b.one")] },
  ];
  test("in order, across modules", () => {
    expect(allLessons(modules).map((l) => l.lesson.id)).toEqual(["a.one", "a.two", "b.one"]);
    expect(nextLesson("a.one", modules)?.lesson.id).toBe("a.two");
    expect(nextLesson("a.two", modules)?.module.id).toBe("b");
    expect(nextLesson("b.one", modules)).toBeNull();
    expect(nextLesson("nope", modules)).toBeNull();
    expect(lessonById("b.one", modules)?.module.id).toBe("b");
  });
  test("drills come with where they're from; a checkpoint's have no lesson", () => {
    const drills = allDrills([EXAMPLE]);
    expect(drills.map((d) => [d.lesson?.id ?? null, d.drill.id])).toEqual([
      ["example.who-pays", "aj-whale"],
      ["example.who-pays", "ak-nit"],
      [null, "aj-turn"],
    ]);
  });
});

describe("sums", () => {
  test("reads arithmetic the way it's written", () => {
    expect(evaluate("112 / (335 + 112)")).toBeCloseTo(0.25056, 4);
    expect(evaluate("2 + 3 * 4")).toBe(14);
    expect(evaluate("10 - 4 - 3")).toBe(3);
    expect(evaluate("$1,200 × 50%")).toBe(600);
    expect(evaluate("-(2 + 3) ÷ 5")).toBe(-1);
    expect(evaluate("(1 + 2 * 0.5) ^ 3")).toBe(8);
  });
  test("runs nothing and guesses nothing", () => {
    for (const bad of ["", "2 +", "(2", "2 2", "process.exit(1)", "1 / 0", "2 ** 3"]) {
      expect(() => evaluate(bad)).toThrow();
    }
  });
  test("is as precise as the answer is written", () => {
    expect(sumsTo("17 / 55", 31, "%").ok).toBe(true);
    expect(sumsTo("17 / 55", 30.9, "%").ok).toBe(true);
    expect(sumsTo("17 / 55", 30, "%").ok).toBe(false);
    expect(sumsTo("9 * 4", 36, "%").ok).toBe(true);
    expect(sumsTo("190 / 21", 9, ":1").ok).toBe(true);
    expect(sumsTo("190 / 21", 9.5, ":1").ok).toBe(false);
  });
});

describe("what the checker catches", () => {
  const spot: Spot = {
    id: "example.kq",
    hero: "HJ",
    cards: "Ks Qs",
    villains: { BB: { type: "station" } },
    line: { pre: "HJ raise 10, BB call", flop: { cards: "Kh 9h 4c", acts: "BB check" } },
  };
  const base = {
    id: "q",
    think: "choose" as const,
    concepts: ["range"],
    prompt: "Well?",
    explain: "So.",
  };
  const best = { verdict: "best" as const, why: "Yes." };
  const wrong = { verdict: "wrong" as const, why: "No." };

  /** One lesson with one step, and what's wrong with it. */
  function problems(
    step: Partial<Step>,
    lesson: Partial<Lesson> = {},
    module: Partial<Module> = {},
  ) {
    return checkContent(
      [
        {
          ...EXAMPLE,
          checkpoint: [],
          lessons: [
            {
              id: "example.one",
              title: "One",
              asks: "What?",
              summary: "This.",
              teaches: ["range"],
              steps: [{ id: "s", blocks: [{ kind: "text", text: "Hi." }], ...step }],
              takeaways: ["One.", "Two."],
              drills: [],
              ...lesson,
            },
          ],
          ...module,
        },
      ],
      GLOSSARY,
    ).filter((p) => p.message !== "has no checkpoint");
  }
  const text = (t: string) => problems({ blocks: [{ kind: "text", text: t }] });
  const block = (b: Block, table = true) =>
    problems({ blocks: [b], ...(table ? { table: { spot } } : {}) });
  const ask = (q: Question, table = true) => block({ kind: "question", question: q }, table);
  const said = (found: Problem[], severity: Problem["severity"], message: string) =>
    expect(
      found
        .filter((p) => p.severity === severity)
        .map((p) => p.message)
        .join("\n"),
    ).toContain(message);

  test("a clean lesson is clean", () => {
    expect(problems({})).toEqual([]);
  });

  test("words", () => {
    said(text("It's {bogus}."), "error", '"bogus" isn\'t in the glossary');
    said(text("You have [Zx]."), "error", "isn't cards");
    said(text("You have [Ah Ah]."), "error", "a card twice");
    said(text("It's {range."), "error", "never closed");
    said(text("As seen in the video."), "error", "this repository is public");
    // Spelled backwards: the names stay out of the repository here, too.
    for (const name of ["esroh yrgnuh", "nosnah", "soetam"]) {
      const said = [...name].reverse().join("").toUpperCase();
      expect(errors(text(`As ${said} says.`))[0]?.message).toContain("a coach's name");
    }
    said(text("He always folds."), "warn", "counterexample");
    said(text(Array(95).fill("word").join(" ")), "warn", "95-word paragraph");
    said(text("Your fold equity is low."), "warn", 'uses "fold equity" before a lesson teaches it');
    expect(text("Your {fold-equity} is low. More fold equity.")).toEqual([]);
    expect(text("His range is wide.")).toEqual([]);
    const [first] = text("It's {bogus}.");
    expect(first?.path).toBe("example.one step 1 text");
  });

  test("ids, order and references", () => {
    said(problems({ id: "Bad Id" }), "error", "lower-case words joined by dashes");
    said(problems({}, { id: "other.one" }), "error", '"example.something"');
    said(problems({}, { needs: ["example.nope"] }), "error", "doesn't exist");
    said(problems({}, { needs: ["example.one"] }), "error", "comes later");
    said(problems({}, {}, { needs: ["nope"] }), "error", 'needs the module "nope"');
    said(problems({}, { teaches: ["nope"] }), "error", "isn't in the glossary");
    said(checkContent([EXAMPLE, EXAMPLE], GLOSSARY), "error", "two modules have this id");
    const [entry] = GLOSSARY;
    if (!entry) throw new Error("No glossary");
    said(checkContent([], [entry, entry]), "error", "twice");
    said(checkContent([], [{ ...entry, lesson: "a.b" }]), "error", "doesn't exist");
  });

  test("spots", () => {
    const table = (s: Spot) => problems({ table: { spot: s } });
    said(table({ ...spot, cards: "Kh Qs" }), "error", "Kh is on the flop and in your hand");
    said(
      table({ ...spot, line: { pre: "HJ raise 10, BB check" } }),
      "error",
      "BB can't check: facing $10",
    );
    said(
      problems(
        {},
        {
          steps: [
            { id: "a", table: { spot }, blocks: [{ kind: "text", text: "Hi." }] },
            {
              id: "b",
              table: { spot: { ...spot, stack: 300 } },
              blocks: [{ kind: "text", text: "Hi." }],
            },
          ],
        },
      ),
      "error",
      "is a different spot in example.one step 1",
    );
    said(table({ ...spot, id: "kq" }), "error", 'should look like "bet-sizing.jt-top-pair"');
  });

  test("moves", () => {
    const act = (options: Extract<Question, { kind: "act" }>["options"]): Question => ({
      ...base,
      kind: "act",
      options,
    });
    const check = { id: "check", act: "check" as const, ...wrong };
    const bet = { id: "bet", act: "bet" as const, size: 0.5, ...best };
    expect(ask(act([check, bet]))).toEqual([]);
    said(ask(act([check, bet]), false), "error", "has no table");
    said(
      ask(act([check, { id: "call", act: "call", ...best }])),
      "error",
      "there's nothing to call",
    );
    said(ask(act([check, { id: "raise", act: "raise", size: 1, ...best }])), "error", "use bet");
    said(ask(act([check, { id: "bet", act: "bet", ...best }])), "error", "needs a size");
    said(ask(act([check, { ...bet, size: 40 }])), "error", "use allin");
    said(
      ask(act([check, bet, { ...bet, id: "again", size: 0.51, ...wrong }])),
      "error",
      "the same as option bet",
    );
    said(ask(act([check, { ...bet, ...wrong }])), "error", "no option is best");
    const theirs = problems({
      table: { spot, at: { street: "flop", acts: 0 } },
      blocks: [{ kind: "question", question: act([check, bet]) }],
    });
    said(theirs, "error", "it's BB's turn, not yours");
    const size: Question = {
      ...base,
      id: "size",
      kind: "size",
      from: 0.25,
      to: 1.5,
      bands: [
        { upTo: 0.6, ...wrong },
        { upTo: 1.5, ...best },
      ],
    };
    expect(ask(size)).toEqual([]);
    said(ask({ ...size, to: 2 }), "error", "the slider goes to 2");
    said(ask({ ...size, bands: [...size.bands].reverse() }), "error", "not past");
    const both = problems({
      table: { spot },
      blocks: [act([check, bet]), size].map((question) => ({ kind: "question", question })),
    });
    said(both, "warn", '0.5 of the pot is "best" in q and "wrong" in size');
  });

  test("sorting counts live combos only, each once", () => {
    const sort = (items: Extract<Question, { kind: "sort" }>["items"]): Question => ({
      ...base,
      kind: "sort",
      buckets: [
        { id: "beats", label: "Beats you" },
        { id: "pays", label: "Pays you" },
      ],
      items,
    });
    const sets = { id: "sets", label: "Sets", hands: "99, 44", in: "beats" };
    const kings = { id: "kings", label: "Kings", hands: "KJ, KT", in: "pays" };
    expect(ask(sort([sets, kings]))).toEqual([]);
    said(
      ask(sort([sets, kings, { ...kings, id: "more", hands: "KT, K8s" }])),
      "error",
      "shares 8 combos with item kings",
    );
    said(ask(sort([sets, { ...kings, hands: "KhKs" }])), "error", "no combos");
    said(ask(sort([sets, { ...kings, hands: "K1" }])), "error", "K1");
    said(ask(sort([sets, { ...kings, in: "maybe" }])), "error", "isn't a bucket");
  });

  test("ranges, shares and sums", () => {
    said(ask({ ...base, kind: "range", must: "TT+", not: "JJ" }), "error", "share 6 combos");
    said(ask({ ...base, kind: "range", must: "", not: "JJ" }), "error", "nothing to paint");
    said(
      block({
        kind: "spectrum",
        title: "Shape",
        rows: [
          {
            label: "Him",
            parts: [
              { label: "A", share: 60, tone: "value" },
              { label: "B", share: 30, tone: "air" },
            ],
          },
        ],
      }),
      "error",
      "adds to 90, not 100",
    );
    const sum = (line: { say: string; sum?: string; is?: number; unit?: "%" }) =>
      block({ kind: "math", title: "Price", lines: [line] });
    expect(sum({ say: "So", sum: "17 / 55", is: 31, unit: "%" })).toEqual([]);
    said(
      sum({ say: "So", sum: "17 / 55", is: 25, unit: "%" }),
      "error",
      "comes to 30.909, not 25%",
    );
    said(sum({ say: "So", sum: "17 / 55" }), "error", "add is");
    said(
      block({ kind: "tool", tool: "odds", title: "Odds", preset: { pot: 21 } }),
      "error",
      "needs bet",
    );
    said(
      block({ kind: "compare", head: ["a", "b"], rows: [["1"]] }),
      "error",
      "1 cells under 2 headings",
    );
  });

  test("questions that answer themselves", () => {
    const choice = (prompt: string): Question => ({
      ...base,
      kind: "choice",
      prompt,
      options: [
        { id: "a", label: "His capped hands pay", ...best },
        { id: "b", label: "He folds", ...wrong },
      ],
    });
    said(
      ask(choice("He's capped here. What now?")),
      "warn",
      '"capped" is only in the right answer',
    );
    said(ask(choice("What now, since he can't fold?")), "warn", "explains itself");
    said(
      ask({
        ...base,
        kind: "number",
        prompt: "It's 25%, so what is it?",
        answer: 25,
        within: 1,
        unit: "%",
      }),
      "warn",
      "has the answer",
    );
    said(
      ask({
        ...choice("What now?"),
        options: [
          { id: "a", label: "Yes", ...wrong },
          { id: "b", label: "No", ...wrong },
        ],
      } as Question),
      "error",
      "no option is best",
    );
  });

  test("what-ifs that change more than they say", () => {
    const question: Question = {
      ...base,
      kind: "act",
      options: [
        { id: "check", act: "check", ...wrong },
        { id: "bet", act: "bet", size: 0.5, ...best },
      ],
    };
    const whatIf = (to: Spot): Block => ({
      kind: "what-if",
      whatIf: {
        id: "w",
        title: "One thing",
        start: { table: { spot }, question },
        twists: [
          {
            id: "t",
            changes: "cards",
            from: "start",
            say: "New cards.",
            table: { spot: to },
            question: { ...question, id: "q2" },
            shift: "This.",
          },
        ],
        lesson: "That.",
      },
    });
    expect(block(whatIf({ ...spot, id: "example.76", cards: "7s 6s" }))).toEqual([]);
    said(
      block(whatIf({ ...spot, id: "example.76", cards: "7s 6s", stack: 400 })),
      "error",
      "also changes stacks",
    );
  });

  test("drill tags that aren't what the spot is", () => {
    const drill = (tags: Module["checkpoint"][number]["tags"]) =>
      problems(
        {},
        {
          drills: [
            {
              id: "d",
              table: { spot },
              questions: [{ ...base, kind: "say", model: "This.", points: ["That."] }],
              tags,
            },
          ],
        },
      );
    expect(
      drill({
        level: 1,
        street: "flop",
        players: ["station"],
        position: "in",
        pot: "single",
        multiway: false,
        depth: "normal",
      }),
    ).toEqual([]);
    said(drill({ level: 1, street: "turn" }), "error", 'tagged street "turn"');
    said(drill({ level: 1, players: ["nit"] }), "error", "nobody in the spot is one");
    said(drill({ level: 1, position: "out" }), "error", "tagged position");
    said(drill({ level: 1, pot: "3bet" }), "error", 'the spot is "single"');
    said(drill({ level: 1, depth: "deep" }), "warn", "100 big blinds (normal)");
  });
});

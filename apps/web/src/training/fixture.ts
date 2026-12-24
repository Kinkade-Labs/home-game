/** A small curriculum for the tests: every question kind, a sum, and a what-if. Real spots. */
import type { DrillItem, Lesson, Module, Question, Spot } from "@home-game/training";
import type { Content } from "./content";

export const topPair: Spot = {
  id: "t.top-pair",
  hero: "HJ",
  cards: "Ks Qs",
  villains: { BB: { type: "station", notes: "Never folds." } },
  line: { pre: "HJ raise 10, BB call", flop: { cards: "Kh 9h 4c", acts: "BB check" } },
};

const base = { think: "choose" as const, concepts: ["value"], explain: "The full reasoning." };

export const ASKS = {
  choice: {
    ...base,
    id: "choice",
    kind: "choice",
    prompt: "Why bet?",
    hint: "Who calls?",
    options: [
      { id: "a", label: "Worse hands call", verdict: "best", why: "Because they do." },
      { id: "b", label: "Better hands fold", verdict: "wrong", why: "They don't." },
      { id: "c", label: "It feels right", verdict: "fine", why: "Fine, but say why." },
    ],
  },
  pick: {
    ...base,
    id: "pick",
    kind: "pick",
    prompt: "Who pays?",
    options: [
      { id: "kj", label: "King-jack", right: true, why: "Top pair pays." },
      { id: "aj", label: "Ace-jack", right: false, why: "Nothing yet." },
      { id: "t9", label: "Ten-nine", right: true },
    ],
  },
  act: {
    ...base,
    id: "act",
    kind: "act",
    prompt: "Your move.",
    options: [
      { id: "check", act: "check", verdict: "wrong", why: "He won't bet for you." },
      { id: "half", act: "bet", size: 0.5, verdict: "fine", why: "He'd pay more." },
      { id: "big", act: "bet", size: 1, verdict: "best", why: "He calls anyway." },
    ],
  },
  size: {
    ...base,
    id: "size",
    kind: "size",
    prompt: "How much?",
    from: 0.25,
    to: 2,
    bands: [
      { upTo: 0.6, verdict: "fine", why: "Too cheap." },
      { upTo: 1.1, verdict: "best", why: "The most he pays." },
      { upTo: 2, verdict: "wrong", why: "Now he notices." },
    ],
  },
  number: {
    ...base,
    id: "number",
    kind: "number",
    prompt: "What does he need?",
    answer: 33,
    within: 2,
    unit: "%",
  },
  sort: {
    ...base,
    id: "sort",
    kind: "sort",
    prompt: "Put them where they go.",
    buckets: [
      { id: "pays", label: "Pays" },
      { id: "folds", label: "Folds" },
    ],
    items: [
      { id: "kj", label: "King-jack", hands: "KJ", in: "pays" },
      { id: "qj", label: "Queen-jack", hands: "QJ", in: "folds", why: "Only a gutshot." },
      { id: "nines", label: "Nines", in: ["pays", "folds"] },
    ],
  },
  range: {
    ...base,
    id: "range",
    kind: "range",
    prompt: "Paint the big pairs.",
    must: "QQ+",
    not: "22-55",
  },
  say: {
    ...base,
    id: "say",
    kind: "say",
    prompt: "Say your plan.",
    model: "Bet, bet, check a heart.",
    points: ["You named a size", "You named the bad cards"],
  },
} satisfies Record<string, Question>;

const nit: Spot = { ...topPair, id: "t.nit", villains: { BB: { type: "nit" } } };
const small: Spot = { ...nit, id: "t.nit-76", cards: "7s 6s" };
const again = (id: string): Question => ({ ...ASKS.act, id, prompt: `And now? (${id})` });

export const lesson: Lesson = {
  id: "value.who-pays",
  title: "Who pays?",
  asks: "Which worse hands call?",
  summary: "Name them, then charge them.",
  teaches: ["value"],
  steps: [
    {
      id: "one",
      title: "Top pair",
      table: { spot: topPair },
      blocks: [
        { kind: "text", text: "You have [Ks Qs] and a {value|value bet}." },
        { kind: "question", question: ASKS.choice },
        { kind: "text", text: "Said after the question." },
      ],
    },
    {
      id: "two",
      title: "The sum",
      blocks: [
        {
          kind: "math",
          title: "The price",
          lines: [
            { say: "He calls", sum: "10 + 10", is: 20, unit: "$" },
            { say: "He needs", sum: "10 / 30", is: 33, unit: "%" },
          ],
        },
        { kind: "text", text: "Said after the sum." },
      ],
    },
    {
      id: "three",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "wi",
            title: "K-Q on K-9-4",
            start: { table: { spot: topPair }, question: again("first") },
            twists: [
              {
                id: "tw1",
                changes: "player",
                say: "Now it's a nit.",
                from: "last",
                table: { spot: nit },
                question: again("second"),
                shift: "Fewer hands pay.",
              },
              {
                id: "tw2",
                changes: "cards",
                say: "Now you have seven-six.",
                from: "last",
                table: { spot: small },
                question: again("third"),
                shift: "Now nothing pays.",
              },
            ],
            lesson: "The price follows the person.",
          },
        },
      ],
    },
  ],
  takeaways: ["Name the hands first."],
  drills: [
    {
      id: "value.who-pays.d1",
      table: { spot: topPair },
      questions: [ASKS.act],
      tags: { level: 1 },
    },
    {
      id: "value.who-pays.d2",
      questions: [ASKS.choice, ASKS.number],
      tags: { level: 1 },
    },
  ] satisfies DrillItem[],
};

const module: Module = {
  id: "value",
  title: "Value",
  promise: "Get paid.",
  intro: "",
  needs: [],
  lessons: [lesson, { ...lesson, id: "value.next", title: "The next one" }],
  checkpoint: [],
};

export const content: Content = {
  modules: [module],
  glossary: [{ id: "value", term: "value", short: "A bet that worse hands call." }],
};

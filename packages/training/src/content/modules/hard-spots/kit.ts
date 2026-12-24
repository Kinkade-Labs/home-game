/** Short ways to write this module's blocks, questions and tags. Plain data comes out. */
import type { PlayerType, SpotAt, SpotPoint } from "../../../spot/types";
import type {
  Block,
  ConceptId,
  DrillItem,
  DrillTags,
  Question,
  Step,
  Text,
  Think,
  Twist,
  WhatIf,
} from "../../types";

type ActOption = Extract<Question, { kind: "act" }>["options"][number];
type ChoiceOption = Extract<Question, { kind: "choice" }>["options"][number];
type PickOption = Extract<Question, { kind: "pick" }>["options"][number];
type SortItem = Extract<Question, { kind: "sort" }>["items"][number];
type NumberUnit = Extract<Question, { kind: "number" }>["unit"];
type Verdict = ActOption["verdict"];

/** What every question has: which of the four it serves, its concepts, and where it's asked. */
export interface About {
  think: Think;
  on: ConceptId[];
  at?: SpotPoint;
  hint?: Text;
}
const base = (id: string, { think, on, at, hint }: About, prompt: Text, explain: Text) => ({
  id,
  think,
  concepts: on,
  prompt,
  explain,
  ...(at ? { at } : {}),
  ...(hint ? { hint } : {}),
});

const option =
  (verdict: Verdict) =>
  (id: string, label: Text, why: Text): ChoiceOption => ({ id, label, verdict, why });
export const best = option("best");
export const fine = option("fine");
export const wrong = option("wrong");

/** A move. `size` is a share of the pot, or `{ to }` for an exact total before the flop. */
export const move = (
  id: string,
  act: ActOption["act"],
  verdict: Verdict,
  why: Text,
  size?: number | { to: number },
): ActOption => ({
  id,
  act,
  verdict,
  why,
  ...(typeof size === "number" ? { size } : (size ?? {})),
});

export const yes = (id: string, label: Text, why?: Text): PickOption =>
  why === undefined ? { id, label, right: true } : { id, label, right: true, why };
export const no = (id: string, label: Text, why: Text): PickOption => ({
  id,
  label,
  right: false,
  why,
});
/** A group to sort: its hands are counted when it has some. */
export const item = (
  id: string,
  label: Text,
  home: string | string[],
  hands?: string,
  why?: Text,
): SortItem => ({ id, label, in: home, ...(hands ? { hands } : {}), ...(why ? { why } : {}) });

export const act = (
  id: string,
  about: About,
  prompt: Text,
  options: ActOption[],
  explain: Text,
): Question => ({ ...base(id, about, prompt, explain), kind: "act", options });
export const choice = (
  id: string,
  about: About,
  prompt: Text,
  options: ChoiceOption[],
  explain: Text,
): Question => ({ ...base(id, about, prompt, explain), kind: "choice", options });
export const pick = (
  id: string,
  about: About,
  prompt: Text,
  options: PickOption[],
  explain: Text,
): Question => ({ ...base(id, about, prompt, explain), kind: "pick", options });
export const number = (
  id: string,
  about: About,
  prompt: Text,
  [answer, within, unit]: [number, number, NumberUnit],
  explain: Text,
): Question => ({ ...base(id, about, prompt, explain), kind: "number", answer, within, unit });
export const sort = (
  id: string,
  about: About,
  prompt: Text,
  buckets: Record<string, string>,
  items: SortItem[],
  explain: Text,
): Question => ({
  ...base(id, about, prompt, explain),
  kind: "sort",
  buckets: Object.entries(buckets).map(([key, label]) => ({ id: key, label })),
  items,
});
export const say = (
  id: string,
  about: About,
  prompt: Text,
  points: Text[],
  model: Text,
  explain: Text,
): Question => ({ ...base(id, about, prompt, explain), kind: "say", points, model });

export const text = (words: Text): Block => ({ kind: "text", text: words });
export const ask = (question: Question): Block => ({ kind: "question", question });
const callout =
  (tone: "key" | "trap" | "table") =>
  (title: string, words: Text): Block => ({ kind: "callout", tone, title, text: words });
export const key = callout("key");
export const trap = callout("trap");
export const atTheTable = callout("table");
export const compare = (head: string[], rows: string[][], note?: Text): Block => ({
  kind: "compare",
  head,
  rows,
  ...(note ? { note } : {}),
});
type MathLine = Extract<Block, { kind: "math" }>["lines"][number];
/** Sums, a line at a time: [what it is, the sum, what it comes to, the unit]. */
export const sums = (
  title: string,
  ...lines: [Text, string, number, MathLine["unit"]?][]
): Block => ({
  kind: "math",
  title,
  lines: lines.map(([words, sum, is, unit]) => ({ say: words, sum, is, unit: unit ?? "" })),
});
export const thinking = (...lines: [Think, Text][]): Block => ({
  kind: "thinking",
  lines: lines.map(([think, words]) => ({ think, text: words })),
});

export const step = (
  id: string,
  title: string,
  table: SpotAt | undefined,
  ...blocks: Block[]
): Step => (table ? { id, title, table, blocks } : { id, title, blocks });

export const whatIf = (
  id: string,
  title: string,
  start: WhatIf["start"],
  twists: Twist[],
  lesson: Text,
): WhatIf => ({ id, title, start, twists, lesson });
/** One change from the start of the run, unless it says `from: "last"`. */
export const twist = (
  id: string,
  changes: Twist["changes"],
  words: Text,
  table: SpotAt,
  question: Question,
  shift: Text,
  more: Partial<Pick<Twist, "from" | "next">> = {},
): Twist => ({ id, changes, say: words, from: "start", table, question, shift, ...more });
export const steps = (what: WhatIf): Step => ({
  id: "what-if",
  title: what.title,
  blocks: [{ kind: "what-if", whatIf: what }],
});

export const drill = (
  id: string,
  table: SpotAt | undefined,
  tags: DrillTags,
  ...questions: Question[]
): DrillItem => (table ? { id, table, tags, questions } : { id, tags, questions });
export const whatIfDrill = (id: string, tags: DrillTags, run: WhatIf): DrillItem => ({
  id,
  questions: [],
  whatIf: run,
  tags,
});

/** Tags for the usual pot here: one raise, two people. Say so when it isn't. */
export const tags = (
  level: 1 | 2 | 3,
  street: "pre" | "flop" | "turn" | "river",
  position: "in" | "out" | "middle",
  player: PlayerType,
  more: Partial<DrillTags> = {},
): DrillTags => ({
  level,
  street,
  position,
  players: [player],
  pot: "single",
  multiway: false,
  ...more,
});

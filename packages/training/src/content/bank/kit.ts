/**
 * Short ways to write the bank's hands, questions, runs and tags. Plain data comes out. A hand is
 * written once, by name, at the top of its file; its spot id is `bank.` and that name.
 */
import type { PlayerType, Spot, SpotAt, SpotChange, SpotPoint } from "../../spot";
import { vary } from "../../spot";
import type { ConceptId, DrillItem, DrillTags, Question, Text, Think, Twist } from "../types";

type Of<K extends Question["kind"]> = Extract<Question, { kind: K }>;
type ActOption = Of<"act">["options"][number];
type ChoiceOption = Of<"choice">["options"][number];
type PickOption = Of<"pick">["options"][number];
type SortItem = Of<"sort">["items"][number];
type Verdict = ActOption["verdict"];

/** The hands a file is about, by name. */
export function hands<K extends string>(all: Record<K, Omit<Spot, "id">>): Record<K, Spot> {
  const out = {} as Record<K, Spot>;
  for (const name of Object.keys(all) as K[]) out[name] = { id: `bank.${name}`, ...all[name] };
  return out;
}

/** A hand from above with something changed. */
export const change = (from: Spot, name: string, what: Omit<SpotChange, "id">): Spot =>
  vary(from, { id: `bank.${name}`, ...what });

export const pre = (acts: number): SpotPoint => ({ street: "pre", acts });
export const flop = (acts: number): SpotPoint => ({ street: "flop", acts });
export const turn = (acts: number): SpotPoint => ({ street: "turn", acts });
export const river = (acts: number): SpotPoint => ({ street: "river", acts });

/** What every question has: which of the four it serves, its concepts, and where it's asked. */
type About = [think: Think, on: ConceptId[], at?: SpotPoint, hint?: Text];
const base = (id: string, [think, concepts, at, hint]: About, prompt: Text, explain: Text) => ({
  id,
  think,
  concepts,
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

/** A move. `size` is a share of the pot; `{ to }` is an exact total, for before the flop. */
const move =
  (act: ActOption["act"]) =>
  (verdict: Verdict, why: Text, size?: number | { to: number }, id: string = act): ActOption => ({
    id,
    act,
    verdict,
    why,
    ...(typeof size === "number" ? { size } : (size ?? {})),
  });
export const fold = move("fold");
export const check = move("check");
export const call = move("call");
export const bet = move("bet");
export const raise = move("raise");
export const shove = move("allin");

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
  held?: string,
  why?: Text,
): SortItem => ({ id, label, in: home, ...(held ? { hands: held } : {}), ...(why ? { why } : {}) });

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
/** The slider: [a bet up to this share of the pot, how good it is, why], in order. */
export const size = (
  id: string,
  about: About,
  prompt: Text,
  from: number,
  bands: [upTo: number, verdict: Verdict, why: Text][],
  explain: Text,
): Question => ({
  ...base(id, about, prompt, explain),
  kind: "size",
  from,
  to: bands.at(-1)?.[0] ?? from,
  bands: bands.map(([upTo, verdict, why]) => ({ upTo, verdict, why })),
});
export const number = (
  id: string,
  about: About,
  prompt: Text,
  [answer, within, unit]: [number, number, Of<"number">["unit"]],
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
/** Paint a range: what has to be in it, and what mustn't. */
export const paint = (
  id: string,
  about: About,
  prompt: Text,
  { must, not, dead }: { must: string; not: string; dead?: string },
  explain: Text,
): Question => ({
  ...base(id, about, prompt, explain),
  kind: "range",
  must,
  not,
  ...(dead ? { dead } : {}),
});
export const say = (
  id: string,
  about: About,
  prompt: Text,
  points: Text[],
  model: Text,
  explain: Text,
): Question => ({ ...base(id, about, prompt, explain), kind: "say", points, model });

/** Level, street, seat, pot, depth and who's in it. Two or more against you unless it says. */
export const tags = (
  level: 1 | 2 | 3,
  street: NonNullable<DrillTags["street"]>,
  position: NonNullable<DrillTags["position"]>,
  pot: NonNullable<DrillTags["pot"]>,
  depth: NonNullable<DrillTags["depth"]>,
  players: PlayerType[],
  multiway = true,
): DrillTags => ({ level, street, position, pot, depth, players, multiway });

export const drill = (
  id: string,
  spot: Spot | undefined,
  about: DrillTags,
  ...questions: Question[]
): DrillItem =>
  spot ? { id, table: { spot }, tags: about, questions } : { id, tags: about, questions };

const tableOf = (spot: Spot, at?: SpotPoint): SpotAt => (at ? { spot, at } : { spot });

/** A what-if: the hand, the question on it, then what changes. */
export const run = (
  id: string,
  about: DrillTags,
  title: string,
  [spot, question, at]: [Spot, Question, SpotPoint?],
  twists: Twist[],
  lesson: Text,
): DrillItem => ({
  id,
  questions: [],
  whatIf: { id: "run", title, start: { table: tableOf(spot, at), question }, twists, lesson },
  tags: about,
});
/** One thing changed from where the run started; `from: "last"` for the one before. */
export const twist = (
  id: string,
  changes: Twist["changes"],
  words: Text,
  [spot, question, at]: [Spot, Question, SpotPoint?],
  shift: Text,
  from: Twist["from"] = "start",
): Twist => ({ id, changes, say: words, from, table: tableOf(spot, at), question, shift });
/** The same hand, a street later. */
export const later = (
  id: string,
  words: Text,
  [spot, question, at]: [Spot, Question, SpotPoint?],
  shift: Text,
): Twist => ({ ...twist(id, "action", words, [spot, question, at], shift, "last"), next: true });

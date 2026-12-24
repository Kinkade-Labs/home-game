/**
 * Answers and their marks. Pure: what was answered for each kind of question, how it scores, and
 * how to say it in a few words (for the what-if's run, and "before you said…").
 */
import type { Question, Verdict } from "@home-game/training";
import { countCombos, HAND_NAMES, rangeCells } from "./kit/poker";
import { money, type SizeStep, sizeWords } from "./kit/spot";

/** What someone answered. Plain data, so a half-finished lesson can be kept. */
export type Given =
  | { kind: "choice" | "act"; option: string }
  | { kind: "pick"; options: string[] }
  /** `band` is the one it was in; `amount` the dollars it said, when there was a table to size against. */
  | { kind: "size"; share: number; band: number; amount?: number }
  | { kind: "number"; value: number }
  | { kind: "sort"; at: Record<string, string> }
  | { kind: "range"; cells: string[] }
  /** `hits`: the points they say they made. */
  | { kind: "say"; text: string; hits: number[] };

export interface Mark {
  verdict: Verdict;
  /** 0 to 1: best 1, fine 0.5, wrong 0, or part marks for the kinds that have parts. */
  score: number;
}

const POINTS: Record<Verdict, number> = { best: 1, fine: 0.5, wrong: 0 };
const flat = (verdict: Verdict): Mark => ({ verdict, score: POINTS[verdict] });
/** Part marks: nearly everything is best, more than half is fine. */
const parts = (score: number): Mark => {
  const s = Math.max(0, Math.min(1, score));
  return { verdict: s >= 0.9 ? "best" : s >= 0.5 ? "fine" : "wrong", score: s };
};

type Of<K extends Question["kind"]> = Extract<Question, { kind: K }>;

/** The band a bare share is in, for a question with no table to turn it into dollars. */
export function bandOf(question: Of<"size">, share: number): number {
  const i = question.bands.findIndex((b) => share <= b.upTo + 1e-9);
  return i < 0 ? question.bands.length - 1 : i;
}

/** A band as the bets in it: "$20 to $35", or "$45" when there's only one. */
export function bandText(question: Of<"size">, band: number, steps?: SizeStep[]): string {
  const mine = steps?.filter((s) => s.band === band) ?? [];
  const [first, last] = [mine[0], mine.at(-1)];
  if (first && last)
    return first === last ? money(first.amount) : `${money(first.amount)} to ${money(last.amount)}`;
  const from = question.bands[band - 1]?.upTo ?? question.from;
  return `${Math.round(from * 100)}% to ${Math.round((question.bands[band]?.upTo ?? question.to) * 100)}% of the pot`;
}

/** The buckets an item belongs in: one, or any of several. */
export const homes = (item: Of<"sort">["items"][number]): string[] =>
  Array.isArray(item.in) ? item.in : [item.in];

export interface RangeCheck {
  /** Needed, and painted. */
  hit: string[];
  missed: string[];
  /** Painted, and it shouldn't be. */
  extra: string[];
  needed: number;
}

const live = (notation: string) =>
  notation.trim()
    ? Object.entries(rangeCells(notation)).flatMap(([name, weight]) => (weight > 0 ? [name] : []))
    : [];
const order = (names: Iterable<string>) => {
  const set = new Set(names);
  return HAND_NAMES.filter((n) => set.has(n));
};
export const cellCombos = (name: string) => (name.length === 2 ? 6 : name.endsWith("s") ? 4 : 12);
const combos = (names: string[]) => names.reduce((sum, n) => sum + cellCombos(n), 0);

export function checkRange(question: Of<"range">, cells: string[]): RangeCheck {
  const painted = new Set(cells);
  const must = live(question.must);
  const not = new Set(live(question.not));
  return {
    hit: order(must.filter((n) => painted.has(n))),
    missed: order(must.filter((n) => !painted.has(n))),
    extra: order(cells.filter((n) => not.has(n))),
    needed: must.length,
  };
}

export function markOf(question: Question, given: Given): Mark {
  switch (question.kind) {
    case "choice":
    case "act": {
      const id = given.kind === "choice" || given.kind === "act" ? given.option : "";
      const options: { id: string; verdict: Verdict }[] = question.options;
      return flat(options.find((o) => o.id === id)?.verdict ?? "wrong");
    }
    case "pick": {
      const chosen = new Set(given.kind === "pick" ? given.options : []);
      const right = question.options.filter((o) => o.right).length;
      const hit = question.options.filter((o) => o.right && chosen.has(o.id)).length;
      const wrong = question.options.filter((o) => !o.right && chosen.has(o.id)).length;
      return parts(right ? (hit - wrong) / right : wrong ? 0 : 1);
    }
    case "size":
      return flat(
        (given.kind === "size" ? question.bands[given.band]?.verdict : undefined) ?? "wrong",
      );
    case "number": {
      const off = Math.abs((given.kind === "number" ? given.value : Infinity) - question.answer);
      const within = Math.max(question.within, 1e-9);
      if (off <= within + 1e-9) return flat("best");
      // Twice as far out again is close: the method was right and the sum slipped.
      // A wide guess (an equity, a share) already has its slack: 25 for 48 isn't close.
      const slack = question.unit === "%" ? Math.min(within * 1.5, 6) : within * 1.5;
      return flat(question.within > 0 && off <= within + slack ? "fine" : "wrong");
    }
    case "sort": {
      const at = given.kind === "sort" ? given.at : {};
      const right = question.items.filter((i) => homes(i).includes(at[i.id] ?? "")).length;
      return parts(right / Math.max(1, question.items.length));
    }
    case "range": {
      const c = checkRange(question, given.kind === "range" ? given.cells : []);
      const needed = combos([...c.hit, ...c.missed]);
      return parts(needed ? (combos(c.hit) - combos(c.extra)) / needed : c.extra.length ? 0 : 1);
    }
    case "say":
      return parts(
        (given.kind === "say" ? given.hits.length : 0) / Math.max(1, question.points.length),
      );
  }
}

/** The verdict in words. A colour and a mark go with it, but the words carry it. */
export function verdictWords(question: Question, mark: Mark): string {
  const { verdict } = mark;
  switch (question.kind) {
    case "choice":
    case "act":
    case "size":
      return verdict === "best" ? "Best" : verdict === "fine" ? "Fine, but…" : "Not here";
    case "number":
      return verdict === "best" ? "That's it" : verdict === "fine" ? "Close" : "Not quite";
    case "say":
      return verdict === "best"
        ? "You had it"
        : verdict === "fine"
          ? "Most of the way"
          : "Worth another look";
    default:
      return verdict === "best"
        ? mark.score >= 0.999
          ? "All of it"
          : "Nearly all of it"
        : verdict === "fine"
          ? "Partly"
          : "Not yet";
  }
}

export function unitText(value: number, unit: Of<"number">["unit"]): string {
  const n = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  switch (unit) {
    case "%":
      return `${n}%`;
    case "$":
      return money(value);
    case ":1":
      return `${n} to 1`;
    case "":
      return n;
    default:
      return `${n} ${unit}`;
  }
}

/** What they answered, in a few words. `amounts`: the buttons' own labels for an `act`. */
export function answerWords(
  question: Question,
  given: Given,
  amounts: Record<string, string> = {},
): string {
  if (question.kind === "choice" && given.kind === "choice")
    return question.options.find((o) => o.id === given.option)?.label ?? "";
  if (question.kind === "act" && given.kind === "act") {
    const o = question.options.find((x) => x.id === given.option);
    return amounts[given.option] ?? (o ? o.act : "");
  }
  if (question.kind === "pick" && given.kind === "pick") {
    const picked = question.options.filter((o) => given.options.includes(o.id)).map((o) => o.label);
    // Whole sentences with a comma between them run together.
    return picked.join(picked.some((l) => /[?.,!”]/.test(l)) ? " · " : ", ");
  }
  if (given.kind === "size")
    return given.amount === undefined
      ? sizeWords(given.share)
      : `${money(given.amount)}, ${sizeWords(given.share)}`;
  if (question.kind === "number" && given.kind === "number")
    return unitText(given.value, question.unit);
  if (question.kind === "sort") {
    const at = given.kind === "sort" ? given.at : {};
    const right = question.items.filter((i) => homes(i).includes(at[i.id] ?? "")).length;
    return `${right} of ${question.items.length} placed right`;
  }
  if (given.kind === "range")
    return `${countCells(given.cells, question.kind === "range" ? question.dead : "")} combos`;
  if (question.kind === "say" && given.kind === "say")
    return `${given.hits.length} of ${question.points.length} points`;
  return "";
}

/** The best answer, in a few words. */
export function bestWords(
  question: Question,
  amounts: Record<string, string> = {},
  steps?: SizeStep[],
): string {
  switch (question.kind) {
    case "choice":
      return question.options.find((o) => o.verdict === "best")?.label ?? "";
    case "act": {
      const o = question.options.find((x) => x.verdict === "best");
      return o ? (amounts[o.id] ?? o.act) : "";
    }
    case "pick":
      return question.options
        .filter((o) => o.right)
        .map((o) => o.label)
        .join(", ");
    case "size": {
      const i = question.bands.findIndex((b) => b.verdict === "best");
      return i < 0 ? "" : bandText(question, i, steps);
    }
    case "number":
      return unitText(question.answer, question.unit);
    default:
      return "";
  }
}

/** `dead`: cards nobody can have, taken out of the count. */
export const countCells = (cells: string[], dead = "") =>
  cells.length ? Math.round(countCombos(cells.join(", "), dead)) : 0;

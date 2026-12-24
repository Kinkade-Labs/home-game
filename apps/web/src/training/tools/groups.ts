/**
 * A range on a board, sorted the way you'd say it out loud: straights and better, sets, two pair,
 * top pair, smaller pairs, draws, ace high, nothing. Sorting every combo is the worker's job
 * (jobs.ts); adding up a painted range from it is cheap enough to do on every stroke.
 */
import type { RangeLayer } from "@home-game/training";
import type { WeightedRange } from "@home-game/training/poker";
import { cellCombos } from "../marks";

export type Tone = RangeLayer["tone"];
export type GroupId = "big" | "set" | "two" | "top" | "pair" | "draw" | "ace" | "none";

export interface Group {
  id: GroupId;
  label: string;
  /** In a sentence: "small pairs". */
  words: string;
  tone: Tone;
}

/** Strongest first. */
export const GROUPS: readonly Group[] = [
  { id: "big", label: "Straights and better", words: "straights or better", tone: "value" },
  { id: "set", label: "Sets and trips", words: "sets and trips", tone: "value" },
  { id: "two", label: "Two pair", words: "two pair", tone: "value" },
  { id: "top", label: "Top pair and overpairs", words: "top pair or an overpair", tone: "medium" },
  { id: "pair", label: "Smaller pairs", words: "smaller pairs", tone: "accent" },
  { id: "draw", label: "Draws", words: "draws", tone: "draw" },
  { id: "ace", label: "Ace high", words: "ace high", tone: "air" },
  { id: "none", label: "Nothing", words: "nothing at all", tone: "air" },
];

/** What one combo is on the board. `draws` is there for a pair with a draw too. */
export interface Sorted {
  group: GroupId;
  draws?: "flush" | "open" | "gut";
}
/** By combo, higher card first: "AhKh". */
export type BoardMap = Record<string, Sorted>;

export interface Part extends Group {
  /** Combos, the unlikely ones counting for less. */
  combos: number;
  /** 0 to 1 of the range. */
  share: number;
  /** "9 flush draws, 12 open-ended". */
  more?: string;
}

const nameOf = ([a, b]: readonly [string, string]) => {
  const [x, y] = [a[0] as string, b[0] as string];
  return x === y ? x + y : `${x}${y}${a[1] === b[1] ? "s" : "o"}`;
};

export interface Laid {
  combos: number;
  /** Of all 1,326. */
  percent: number;
  parts: Part[];
  /** By hand ("AKs"): what most of it is, and how much of it is there, 0 to 1. */
  cells: Map<string, { by: Map<GroupId, number>; most: GroupId | null; weight: number }>;
}

const DRAW_WORDS = { flush: "flush draws", open: "open-ended", gut: "gutshots" } as const;

/** Lays a range out: how many combos, what they are on the board, and each hand of the grid. */
export function layOut(range: WeightedRange, map: BoardMap | null, dead: readonly string[]): Laid {
  const gone = new Set(dead);
  const sums = new Map<GroupId, number>();
  const draws = new Map<GroupId, Map<keyof typeof DRAW_WORDS, number>>();
  const cells: Laid["cells"] = new Map();
  let combos = 0;
  for (const { cards, weight } of range.combos) {
    if (gone.has(cards[0]) || gone.has(cards[1])) continue;
    combos += weight;
    const name = nameOf(cards);
    let cell = cells.get(name);
    if (!cell) {
      cell = { by: new Map(), most: null, weight: 0 };
      cells.set(name, cell);
    }
    cell.weight += weight / cellCombos(name);
    const is = map?.[cards.join("")];
    if (!is) continue;
    sums.set(is.group, (sums.get(is.group) ?? 0) + weight);
    cell.by.set(is.group, (cell.by.get(is.group) ?? 0) + weight / cellCombos(name));
    if (is.draws) {
      const d = draws.get(is.group) ?? new Map();
      d.set(is.draws, (d.get(is.draws) ?? 0) + weight);
      draws.set(is.group, d);
    }
  }
  for (const cell of cells.values()) {
    let best = 0;
    for (const [group, weight] of cell.by) if (weight > best) [best, cell.most] = [weight, group];
  }
  const parts = GROUPS.flatMap((g): Part[] => {
    const n = sums.get(g.id) ?? 0;
    // A trace of something is the reader being careful, not a part of the range.
    if (n < 0.05 || n / combos < 0.004) return [];
    return [{ ...g, combos: n, share: n / combos, more: drawWords(g.id, draws.get(g.id)) }];
  });
  return { combos, percent: combos / 1326, parts, cells };
}

function drawWords(group: GroupId, draws?: Map<keyof typeof DRAW_WORDS, number>) {
  if (!draws) return undefined;
  const of = (k: keyof typeof DRAW_WORDS) => Math.round(draws.get(k) ?? 0);
  if (group === "draw") {
    const list = (["flush", "open", "gut"] as const).flatMap((k) =>
      of(k) ? [`${of(k)} ${DRAW_WORDS[k]}`] : [],
    );
    return list.length ? list.join(", ") : undefined;
  }
  const also = of("flush") + of("open") + of("gut");
  return also ? `${also} with a draw too` : undefined;
}

export const shareOf = (laid: Laid, ...ids: GroupId[]) =>
  laid.parts.reduce((sum, p) => sum + (ids.includes(p.id) ? p.share : 0), 0);

export const comboText = (n: number) =>
  n > 0 && n < 0.95 ? "under 1" : n < 10 ? String(Number(n.toFixed(1))) : String(Math.round(n));

/** "137 combos", "1 combo". */
export const combosText = (n: number) => {
  const t = comboText(n);
  return `${t} ${t === "1" || t === "under 1" ? "combo" : "combos"}`;
};

/** One sentence: what this range mostly is on this board. */
export function sayLaid(who: string, laid: Laid): string {
  const { parts, combos } = laid;
  const n = combosText(combos);
  if (!parts.length) {
    const pct = laid.percent * 100;
    return `${who} **${n}**, ${pct < 10 ? Number(pct.toFixed(1)) : Math.round(pct)}% of all hands.`;
  }
  const strong = shareOf(laid, "big", "set", "two", "top");
  const [most] = [...parts].sort((a, b) => b.share - a.share);
  const pct = (s: number) => `${Math.round(s * 100)}%`;
  const lead = `${who} **${n}**. `;
  if (!most) return lead;
  if (["big", "set", "two", "top"].includes(most.id))
    return strong > 0.985
      ? `${lead}**All of them** are top pair or better.`
      : `${lead}**${pct(strong)}** of them are top pair or better.`;
  if (strong >= most.share)
    return `${lead}**${pct(strong)}** of them are top pair or better. The rest is mostly ${most.words}, **${pct(most.share)}**.`;
  return `${lead}The biggest part is ${most.words}, **${pct(most.share)}**. Top pair or better is **${pct(strong)}**.`;
}

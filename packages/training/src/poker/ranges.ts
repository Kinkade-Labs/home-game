/**
 * Ranges in the notation people write: "TT+, A5s-A2s, KQo, T9s-76s, 76s:0.5, AhKh". Tokens are
 * separated by commas or spaces and later ones win, so "TT+, TT:0.5" is jacks and up plus half
 * the tens. A weight is how often the hand is there, 0 to 1.
 */
import { RANKS } from "@home-game/dealer";
import { cardId, cardOf, comboIndex, toCombo, toIds } from "./cards";
import type { CardsLike, RangeLike, WeightedCombo, WeightedRange } from "./types";

const HIGH_FIRST = [...RANKS].reverse();

/** The 169 hands in grid order, row by row: suited above the diagonal, offsuit below. */
export const HAND_NAMES: readonly string[] = HIGH_FIRST.flatMap((row, r) =>
  HIGH_FIRST.map((col, c) => {
    if (r === c) return row + col;
    return r < c ? `${row}${col}s` : `${col}${row}o`;
  }),
);

type Kind = "pair" | "s" | "o" | "both";
/** Ranks as 0 (deuce) to 12 (ace). */
interface Shape {
  hi: number;
  lo: number;
  kind: Kind;
}

const TOTAL = 1326;
const CARDS_OF_INDEX: [number, number][] = [];
for (let hi = 1; hi < 52; hi++) for (let lo = 0; lo < hi; lo++) CARDS_OF_INDEX.push([hi, lo]);

const CELL_COMBOS = new Map<string, number[]>();
for (const name of HAND_NAMES) CELL_COMBOS.set(name, []);
for (let index = 0; index < TOTAL; index++) {
  const [hi, lo] = CARDS_OF_INDEX[index] as [number, number];
  (CELL_COMBOS.get(nameOf(hi, lo)) as number[]).push(index);
}

function nameOf(hi: number, lo: number): string {
  const a = RANKS[hi >> 2] as string;
  const b = RANKS[lo >> 2] as string;
  if (a === b) return a + b;
  return a + b + ((hi & 3) === (lo & 3) ? "s" : "o");
}

/** "AKs", "AKo" or "77" for two cards. */
export function handName(cards: CardsLike): string {
  const [a, b] = toCombo(cards);
  return nameOf(cardId(a), cardId(b));
}

function bad(token: string, why: string): never {
  throw new RangeError(`Can't read "${token}" in the range: ${why}`);
}

function shapeOf(text: string, token: string): Shape {
  const match = /^([2-9TJQKA])([2-9TJQKA])([so]?)$/.exec(text);
  if (!match) return bad(token, "a hand looks like TT, AKs, AKo, AK or AhKh");
  const hi = RANKS.indexOf(match[1] as string);
  const lo = RANKS.indexOf(match[2] as string);
  const suffix = match[3] as "" | "s" | "o";
  if (hi === lo) {
    if (suffix) return bad(token, "a pair is never suited or offsuit");
    return { hi, lo, kind: "pair" };
  }
  if (hi < lo) return bad(token, "write the higher card first");
  return { hi, lo, kind: suffix || "both" };
}

function between(a: number, b: number): number[] {
  const [from, to] = a < b ? [a, b] : [b, a];
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function shapesOf(body: string, token: string): Shape[] {
  if (body.endsWith("+")) {
    const base = shapeOf(body.slice(0, -1), token);
    if (base.kind === "pair")
      return between(base.hi, 12).map((r) => ({ hi: r, lo: r, kind: "pair" }));
    if (base.lo === base.hi - 1 && base.hi !== 12) {
      const name = body.slice(0, -1);
      return bad(
        token,
        `"+" raises the kicker and it can't go higher; write ${name}, or a run like T9s-76s`,
      );
    }
    return between(base.lo, base.hi - 1).map((lo) => ({ ...base, lo }));
  }
  if (!body.includes("-")) return [shapeOf(body, token)];
  const ends = body.split("-");
  if (ends.length !== 2) return bad(token, "a run has two ends, like A5s-A2s");
  const a = shapeOf(ends[0] as string, token);
  const b = shapeOf(ends[1] as string, token);
  if (a.kind !== b.kind)
    return bad(token, "both ends of a run must be the same: pairs, suited or offsuit");
  if (a.kind === "pair") return between(a.hi, b.hi).map((r) => ({ hi: r, lo: r, kind: "pair" }));
  if (a.hi === b.hi) return between(a.lo, b.lo).map((lo) => ({ ...a, lo }));
  if (a.hi - a.lo === b.hi - b.lo) {
    return between(a.hi, b.hi).map((hi) => ({ hi, lo: hi - (a.hi - a.lo), kind: a.kind }));
  }
  return bad(token, "a run keeps the first card (A5s-A2s) or the gap (T9s-76s)");
}

function cellsOf(shape: Shape): string[] {
  const name = `${RANKS[shape.hi]}${RANKS[shape.lo]}`;
  if (shape.kind === "pair") return [name];
  return shape.kind === "both" ? [`${name}s`, `${name}o`] : [name + shape.kind];
}

function fromWeights(weights: Float64Array): WeightedRange {
  const combos: WeightedCombo[] = [];
  for (let index = TOTAL - 1; index >= 0; index--) {
    const weight = weights[index] as number;
    if (weight <= 0) continue;
    const [hi, lo] = CARDS_OF_INDEX[index] as [number, number];
    combos.push({ cards: [cardOf(hi), cardOf(lo)], weight });
  }
  return { combos };
}

function weightsOf(range: RangeLike): Float64Array {
  const weights = new Float64Array(TOTAL);
  for (const { cards, weight } of toRange(range).combos) {
    weights[comboIndex(cardId(cards[0]), cardId(cards[1]))] = weight;
  }
  return weights;
}

function checkWeight(weight: number, token: string): number {
  if (!(weight >= 0 && weight <= 1)) return bad(token, "a weight is between 0 and 1");
  return weight;
}

const parsed = new Map<string, WeightedRange>();
const KEEP = 400;

/**
 * Reads range notation. Throws a `RangeError` naming the token it couldn't read. "any" is every
 * hand, and "" is an empty range.
 */
export function parseRange(notation: string): WeightedRange {
  const known = parsed.get(notation);
  if (known) return known;
  const weights = new Float64Array(TOTAL);
  const tidy = notation.replace(/\s*([-:])\s*/g, "$1").trim();
  for (const token of tidy.split(/[\s,]+/)) {
    if (token === "") continue;
    const [body, weightText, extra] = token.split(":") as [string, string?, string?];
    if (extra !== undefined || weightText === "") bad(token, "a weight looks like 76s:0.5");
    const weight = checkWeight(weightText === undefined ? 1 : Number(weightText), token);
    if (body === "any") {
      weights.fill(weight);
    } else if (/^([2-9TJQKA][shdc]){2}$/.test(body)) {
      const a = cardId(body.slice(0, 2));
      const b = cardId(body.slice(2));
      if (a === b) bad(token, "the same card twice");
      weights[comboIndex(a, b)] = weight;
    } else {
      for (const shape of shapesOf(body, token)) {
        for (const cell of cellsOf(shape)) {
          for (const index of CELL_COMBOS.get(cell) as number[]) weights[index] = weight;
        }
      }
    }
  }
  const range = fromWeights(weights);
  if (parsed.size >= KEEP) parsed.delete(parsed.keys().next().value as string);
  parsed.set(notation, range);
  return range;
}

export function toRange(range: RangeLike): WeightedRange {
  return typeof range === "string" ? parseRange(range) : range;
}

/** All 169 hands and how much of each is in the range, 0..1. One suit of AKs is 0.25. */
export function rangeCells(range: RangeLike): Record<string, number> {
  const weights = weightsOf(range);
  const cells: Record<string, number> = {};
  for (const name of HAND_NAMES) {
    const indexes = CELL_COMBOS.get(name) as number[];
    let sum = 0;
    for (const index of indexes) sum += weights[index] as number;
    cells[name] = sum / indexes.length;
  }
  return cells;
}

/** The other way: hands you leave out are 0. */
export function rangeFromCells(cells: Readonly<Record<string, number>>): WeightedRange {
  const weights = new Float64Array(TOTAL);
  for (const [name, weight] of Object.entries(cells)) {
    const indexes = CELL_COMBOS.get(name);
    if (!indexes) return bad(name, "not one of the 169 hands");
    checkWeight(weight, name);
    for (const index of indexes) weights[index] = weight;
  }
  return fromWeights(weights);
}

/** A run of ranks, high to low: "TT+", "99-66", "ATs+", "A5s-A2s", "K9s". */
function runs(present: (rank: number) => boolean, top: number): [number, number][] {
  const out: [number, number][] = [];
  for (let rank = top; rank >= 0; rank--) {
    if (!present(rank)) continue;
    let low = rank;
    while (low > 0 && present(low - 1)) low--;
    out.push([rank, low]);
    rank = low;
  }
  return out;
}

/** The tidiest notation for a set of whole cells. */
function writeCells(cells: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const r = (rank: number) => RANKS[rank] as string;
  for (const [high, low] of runs((x) => cells.has(r(x) + r(x)), 12)) {
    if (high === low) out.push(r(high) + r(high));
    else if (high === 12) out.push(`${r(low)}${r(low)}+`);
    else out.push(`${r(high)}${r(high)}-${r(low)}${r(low)}`);
  }

  const written: Record<"s" | "o", { hi: number; high: number; low: number }[]> = { s: [], o: [] };
  for (const kind of ["s", "o"] as const) {
    for (let hi = 12; hi > 0; hi--) {
      for (const [high, low] of runs((x) => cells.has(r(hi) + r(x) + kind), hi - 1)) {
        written[kind].push({ hi, high, low });
      }
    }
  }
  const text = (hi: number, high: number, low: number, suffix: string) => {
    if (high === low) return r(hi) + r(low) + suffix;
    if (high === hi - 1) return `${r(hi)}${r(low)}${suffix}+`;
    return `${r(hi)}${r(high)}${suffix}-${r(hi)}${r(low)}${suffix}`;
  };
  // The same run suited and offsuit is written once: "AT+", "AK".
  const same = (a: (typeof written.s)[number]) => (b: (typeof written.s)[number]) =>
    a.hi === b.hi && a.high === b.high && a.low === b.low;
  const both = written.s.filter((run) => written.o.some(same(run)));
  for (const run of both) out.push(text(run.hi, run.high, run.low, ""));
  for (const kind of ["s", "o"] as const) {
    let left = written[kind].filter((run) => !both.some(same(run)));
    // Lone hands down a diagonal read better as one run: "T9s-76s".
    for (const run of [...left]) {
      if (run.high !== run.low || !left.includes(run)) continue;
      const chain = [run];
      for (;;) {
        const last = chain.at(-1) as typeof run;
        const next = left.find(
          (x) => x.high === x.low && x.hi === last.hi - 1 && x.low === last.low - 1,
        );
        if (!next) break;
        chain.push(next);
      }
      if (chain.length < 3) continue;
      const end = chain.at(-1) as typeof run;
      out.push(`${text(run.hi, run.low, run.low, kind)}-${text(end.hi, end.low, end.low, kind)}`);
      left = left.filter((x) => !chain.includes(x));
    }
    for (const run of left) out.push(text(run.hi, run.high, run.low, kind));
  }
  return out;
}

/** Tidy notation for a range: runs where there are runs, exact combos only where they're needed. */
export function rangeNotation(range: RangeLike): string {
  const weights = weightsOf(range);
  const round = (weight: number) => Number(weight.toFixed(4));
  const cells = new Map<number, Set<string>>();
  const singles = new Map<number, string[]>();
  for (const name of HAND_NAMES) {
    const indexes = CELL_COMBOS.get(name) as number[];
    const values = indexes.map((index) => round(weights[index] as number));
    const first = values[0] as number;
    if (values.every((value) => value === first)) {
      if (first > 0) cells.set(first, (cells.get(first) ?? new Set()).add(name));
      continue;
    }
    for (let i = indexes.length - 1; i >= 0; i--) {
      const value = values[i] as number;
      if (value === 0) continue;
      const [hi, lo] = CARDS_OF_INDEX[indexes[i] as number] as [number, number];
      const names = singles.get(value) ?? [];
      names.push(cardOf(hi) + cardOf(lo));
      singles.set(value, names);
    }
  }
  const levels = [...new Set([...cells.keys(), ...singles.keys()])].sort((a, b) => b - a);
  return levels
    .flatMap((weight) =>
      [...writeCells(cells.get(weight) ?? new Set()), ...(singles.get(weight) ?? [])].map(
        (token) => (weight === 1 ? token : `${token}:${weight}`),
      ),
    )
    .join(", ");
}

/** The combos still possible once `dead` cards (yours, the board) are out of the deck. */
export function liveCombos(range: RangeLike, dead: CardsLike = []): WeightedCombo[] {
  const gone = new Set(toIds(dead).map(cardOf));
  return toRange(range).combos.filter(
    ({ cards, weight }) => weight > 0 && !gone.has(cards[0]) && !gone.has(cards[1]),
  );
}

/** How many combos are live, half-weights counting half. */
export function countCombos(range: RangeLike, dead: CardsLike = []): number {
  let sum = 0;
  for (const { weight } of liveCombos(range, dead)) sum += weight;
  // Sums of weights like 0.1 drift; nobody means the thirteenth decimal.
  return Number(sum.toFixed(6));
}

/** The share of all 1,326 starting combos, 0..1. */
export function rangePercent(range: RangeLike): number {
  return countCombos(range) / TOTAL;
}

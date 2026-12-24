/**
 * The slow sums, for the worker (worker.ts): sorting every hand on a board, equity against a whole
 * range, following a player through a hand, and dealing math reps. Plain functions of plain data,
 * so a test (or a browser without workers) runs them as they are.
 */

import type { Card, LogEvent } from "@home-game/dealer";
import type { PlayerType } from "@home-game/training";
import { makeProfile, rangesByStreet } from "@home-game/training/bots";
import {
  type DrillKind,
  type DrillLevel,
  equity,
  generateDrill,
  liveCombos,
  type RangeLike,
  rangeVsRange,
  readHand,
  type WeightedCombo,
  type WeightedRange,
} from "@home-game/training/poker";
import type { BoardMap, GroupId, Sorted } from "./groups";
import { layOut } from "./groups";
import { type Line, logOf, type Told } from "./line";

// ---- every hand on a board ----

const MADE: Partial<Record<string, GroupId>> = {
  "straight-flush": "big",
  quads: "big",
  "full-house": "big",
  "nut-flush": "big",
  flush: "big",
  straight: "big",
  "top-set": "set",
  "middle-set": "set",
  "bottom-set": "set",
  trips: "set",
  "two-pair": "two",
  overpair: "top",
  "top-pair": "top",
  "middle-pocket-pair": "pair",
  "second-pair": "pair",
  "third-pair": "pair",
  "low-pair": "pair",
  "under-pair": "pair",
};

const maps = new Map<string, BoardMap>();

export function sortBoard(board: readonly Card[]): BoardMap {
  const key = [...board].sort().join("");
  const known = maps.get(key);
  if (known) return known;
  const map: BoardMap = {};
  for (const { cards } of liveCombos("any", board)) {
    const { made, draws } = readHand(cards, board);
    const has = (...kinds: string[]) => draws.some((d) => kinds.includes(d.kind));
    const draw: Sorted["draws"] = has("nut-flush-draw", "flush-draw")
      ? "flush"
      : has("open-ender", "double-gutshot")
        ? "open"
        : has("gutshot")
          ? "gut"
          : undefined;
    const group =
      MADE[made.kind] ??
      (draw ? "draw" : made.kind !== "plays-board" && cards[0].startsWith("A") ? "ace" : "none");
    map[cards.join("")] = draw && group !== "big" ? { group, draws: draw } : { group };
  }
  if (maps.size > 40) maps.delete(maps.keys().next().value as string);
  maps.set(key, map);
  return map;
}

// ---- your hand against a range ----

export interface EquityAnswer {
  win: number;
  tie: number;
  equity: number;
  exact: boolean;
  /** By hand: your share of the pot against it, and how much of it they have. */
  cells: Record<string, { equity: number; weight: number }>;
  /** Their combos by how you do against them. */
  ahead: number;
  even: number;
  behind: number;
  combos: number;
  /** Their range by what it is on the board: yours is your equity against that part. */
  parts: { id: GroupId; combos: number; yours: number }[];
}

export function equityAgainst(
  hand: readonly Card[],
  range: RangeLike,
  board: readonly Card[],
): EquityAnswer {
  const all = equity({ hand, range, board });
  const each = rangeVsRange(range, hand.join(""), board);
  const map = board.length ? sortBoard(board) : null;
  const cells: EquityAnswer["cells"] = {};
  const sums = new Map<GroupId, { combos: number; yours: number }>();
  const counts = { ahead: 0, even: 0, behind: 0 };
  let combos = 0;
  for (const { cards, name, weight, equity: theirs } of each.combos) {
    const yours = 1 - theirs;
    combos += weight;
    counts[yours >= 0.6 ? "ahead" : yours > 0.4 ? "even" : "behind"] += weight;
    const cell = cells[name] ?? { equity: 0, weight: 0 };
    cells[name] = {
      equity: (cell.equity * cell.weight + yours * weight) / (cell.weight + weight),
      weight: cell.weight + weight,
    };
    const group = map?.[cards.join("")]?.group;
    if (!group) continue;
    const part = sums.get(group) ?? { combos: 0, yours: 0 };
    sums.set(group, { combos: part.combos + weight, yours: part.yours + yours * weight });
  }
  return {
    win: all.win,
    tie: all.tie,
    equity: all.equity,
    exact: all.exact,
    cells,
    combos,
    ...counts,
    parts: [...sums].map(([id, p]) => ({ id, combos: p.combos, yours: p.yours / p.combos })),
  };
}

// ---- following a player through a hand ----

export interface LineStep extends Told {
  board: Card[];
  range: WeightedRange;
  combos: number;
}

/** Which one of them: any seed is "a nit"; this one is the nit these pages talk about. */
const SEED = 7;

export function followLine(type: PlayerType, line: Line): LineStep[] {
  const profile = makeProfile({ type, seed: SEED });
  let before: Map<string, number> | null = null;
  return logOf(line).map(({ log, board, ...told }) => {
    const { range } = rangesByStreet({
      profile,
      player: "them",
      log: log as LogEvent[],
      dead: line.hand,
    }).at(-1) as { range: WeightedRange };
    // Each street comes back with its likeliest hand at 1. Nobody has more of a hand after doing
    // something than before it, so it's brought down until that's true: then the counts add up.
    const was = before;
    let scale = 1;
    if (was)
      for (const { cards, weight } of range.combos) {
        const had = was.get(cards.join("")) ?? 0;
        if (weight > 0.03 && had > 0) scale = Math.min(scale, had / weight);
      }
    const combos: WeightedCombo[] = range.combos.map(({ cards, weight }) => ({
      cards,
      weight: weight * scale,
    }));
    before = new Map(combos.map((c) => [c.cards.join(""), c.weight]));
    return {
      ...told,
      board,
      range: { combos },
      combos: combos.reduce((sum, c) => sum + c.weight, 0),
    };
  });
}

export interface Other {
  type: PlayerType;
  combos: number;
  parts: { id: GroupId; share: number }[];
}

/** The same line by each kind of player, as far as it goes. */
export function everybody(line: Line, types: readonly PlayerType[]): Other[] {
  return types.map((type) => {
    const last = followLine(type, line).at(-1) as LineStep;
    const laid = layOut(last.range, last.board.length ? sortBoard(last.board) : null, []);
    return {
      type,
      combos: laid.combos,
      parts: laid.parts.map(({ id, share }) => ({ id, share })),
    };
  });
}

export const JOBS = {
  sort: sortBoard,
  equity: equityAgainst,
  follow: followLine,
  everybody,
  drill: (kind: DrillKind, level: DrillLevel, seed: number) => generateDrill(kind, { level, seed }),
};
export type Jobs = typeof JOBS;
export type JobName = keyof Jobs;

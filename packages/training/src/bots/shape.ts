/** A range summed up for a screen: the grid, how many hands it is, and what they are on the board. */
import type { Card } from "@home-game/dealer";
import { handName, rangeCells } from "../poker/ranges";
import type { WeightedRange } from "../poker/types";
import { boardTable, indexOf, PART } from "./board";

/** What a hand is on a board, in the grid's colours: ahead, in the middle, drawing, or nothing. */
export type HoldKind = "value" | "medium" | "draw" | "air";

export interface RangeShape {
  /** How many combos, unlikely ones counting for less. */
  combos: number;
  /** "AKs" to how much of it is there, 0..1. Hands that aren't there are left out. */
  cells: Record<string, number>;
  /** What they make on the board, strongest first; shares add up to 1. Empty before the flop. */
  holds: { label: string; share: number; kind: HoldKind }[];
  /** What most of each cell's combos are on the board. Empty before the flop. */
  kinds: Record<string, HoldKind>;
}

const LABELS: [part: number, label: string, kind: HoldKind][] = [
  [PART.fullHouse, "full house or better", "value"],
  [PART.flush, "flush", "value"],
  [PART.straight, "straight", "value"],
  [PART.trips, "set or trips", "value"],
  [PART.twoPair, "two pair", "value"],
  [PART.bigPair, "overpair or top pair, good kicker", "value"],
  [PART.topPair, "top pair, weaker kicker", "medium"],
  [PART.middlePair, "middle pair", "medium"],
  [PART.weakPair, "small pair", "medium"],
];
const REST: [label: string, kind: HoldKind][] = [
  ["a draw", "draw"],
  ["ace-high", "air"],
  ["nothing yet", "air"],
  ["nothing", "air"],
];
const KIND = new Map<string, HoldKind>([
  ...LABELS.map(([, label, kind]) => [label, kind] as const),
  ...REST,
]);

export function rangeShape(range: WeightedRange, board: readonly Card[]): RangeShape {
  const cells: Record<string, number> = {};
  for (const [name, share] of Object.entries(rangeCells(range))) {
    if (share >= 0.005) cells[name] = Number(share.toFixed(3));
  }
  let combos = 0;
  for (const c of range.combos) combos += c.weight;
  if (!board.length || combos === 0)
    return { combos: Math.round(combos), cells, holds: [], kinds: {} };

  const table = boardTable(board);
  const river = board.length === 5;
  const weights = new Map<string, number>();
  const byCell = new Map<string, Partial<Record<HoldKind, number>>>();
  for (const { cards, weight } of range.combos) {
    const i = indexOf(cards);
    const part = table.part[i] as number;
    const draws = (table.flushDraw[i] as number) > 0 || (table.straightOuts[i] as number) >= 2;
    const label =
      LABELS.find(([p]) => p === part)?.[1] ??
      (draws ? "a draw" : part === PART.aceHigh ? "ace-high" : river ? "nothing" : "nothing yet");
    weights.set(label, (weights.get(label) ?? 0) + weight);
    const name = handName(cards);
    const kind = KIND.get(label) as HoldKind;
    const cell = byCell.get(name) ?? {};
    cell[kind] = (cell[kind] ?? 0) + weight;
    byCell.set(name, cell);
  }
  const order = [...LABELS.map(([, label]) => label), ...REST.map(([label]) => label)];
  const kinds: Record<string, HoldKind> = {};
  for (const [name, cell] of byCell) {
    if (!(name in cells)) continue;
    const most = Object.entries(cell).sort((x, y) => y[1] - x[1])[0];
    if (most) kinds[name] = most[0] as HoldKind;
  }
  return {
    combos: Math.round(combos),
    cells,
    holds: order
      .filter((label) => weights.has(label))
      .map((label) => ({
        label,
        share: Number(((weights.get(label) as number) / combos).toFixed(3)),
        kind: KIND.get(label) as HoldKind,
      })),
    kinds,
  };
}

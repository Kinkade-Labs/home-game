/** A range summed up for a screen: the grid, how many hands it is, and what they are on the board. */
import type { Card } from "@home-game/dealer";
import { rangeCells } from "../poker/ranges";
import type { WeightedRange } from "../poker/types";
import { boardTable, indexOf, PART } from "./board";

export interface RangeShape {
  /** How many combos, unlikely ones counting for less. */
  combos: number;
  /** "AKs" to how much of it is there, 0..1. Hands that aren't there are left out. */
  cells: Record<string, number>;
  /** What they make on the board, strongest first; shares add up to 1. Empty before the flop. */
  holds: { label: string; share: number }[];
}

const LABELS: [part: number, label: string][] = [
  [PART.fullHouse, "full house or better"],
  [PART.flush, "flush"],
  [PART.straight, "straight"],
  [PART.trips, "set or trips"],
  [PART.twoPair, "two pair"],
  [PART.bigPair, "overpair or top pair, good kicker"],
  [PART.topPair, "top pair, weaker kicker"],
  [PART.middlePair, "middle pair"],
  [PART.weakPair, "small pair"],
];

export function rangeShape(range: WeightedRange, board: readonly Card[]): RangeShape {
  const cells: Record<string, number> = {};
  for (const [name, share] of Object.entries(rangeCells(range))) {
    if (share >= 0.005) cells[name] = Number(share.toFixed(3));
  }
  let combos = 0;
  for (const c of range.combos) combos += c.weight;
  if (!board.length || combos === 0) return { combos: Math.round(combos), cells, holds: [] };

  const table = boardTable(board);
  const river = board.length === 5;
  const weights = new Map<string, number>();
  for (const { cards, weight } of range.combos) {
    const i = indexOf(cards);
    const part = table.part[i] as number;
    const draws = (table.flushDraw[i] as number) > 0 || (table.straightOuts[i] as number) >= 2;
    const label =
      LABELS.find(([p]) => p === part)?.[1] ??
      (draws ? "a draw" : part === PART.aceHigh ? "ace-high" : river ? "nothing" : "nothing yet");
    weights.set(label, (weights.get(label) ?? 0) + weight);
  }
  const order = [
    ...LABELS.map(([, label]) => label),
    "a draw",
    "ace-high",
    "nothing yet",
    "nothing",
  ];
  return {
    combos: Math.round(combos),
    cells,
    holds: order
      .filter((label) => weights.has(label))
      .map((label) => ({
        label,
        share: Number(((weights.get(label) as number) / combos).toFixed(3)),
      })),
  };
}

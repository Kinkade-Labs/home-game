/**
 * When an answered item comes back: five boxes, each waiting longer than the last. Right moves it up
 * a box, a miss sends it back to tomorrow, and an answer in between keeps it where it is.
 */
import type { ItemProgress } from "./types";

export const DAY = 86_400_000;
/** Days until it's back, by box. Box 0 is a miss. */
export const WAITS = [1, 1, 3, 7, 16, 35] as const;
/** At least this much is right; under `MISS` is a miss. A "fine" answer (0.5) is neither. */
export const RIGHT = 0.75;
export const MISS = 0.5;
/** Ready this much early, so somebody who drills a bit earlier today than yesterday finds it waiting. */
const EARLY = 8 * 3_600_000;

/**
 * Whether an item is asked again. The daily hands are played once, and quick math ("math:outs") makes
 * up a new question each time, so there's nothing in particular to go over.
 */
export const comesBack = (kind: ItemProgress["kind"], item: string) =>
  kind !== "daily" && !item.startsWith("math:");

type Before = Pick<ItemProgress, "box" | "dueAt">;

/**
 * The item's box and when it's due, after scoring `score` (0 to 1) now. Getting it right again before
 * it was due proves little, so that leaves it where it was; a miss always counts.
 */
export function schedule(
  item: Before | undefined,
  score: number,
  now: number,
): { box: number; dueAt: number } {
  const back = (box: number) => ({ box, dueAt: now + (WAITS[box] as number) * DAY - EARLY });
  if (score < MISS) return back(0);
  if (!item) return back(1);
  if (item.dueAt !== null && item.dueAt > now) return { box: item.box, dueAt: item.dueAt };
  if (score < RIGHT) return back(item.box);
  return back(Math.min(item.box + 1, WAITS.length - 1));
}

/** Ready to come back, worst and then oldest first. */
export function dueItems<T extends Pick<ItemProgress, "score" | "dueAt">>(
  progress: T[],
  now: number,
): T[] {
  return progress
    .filter((p) => p.dueAt !== null && p.dueAt <= now)
    .sort((a, b) => a.score - b.score || (a.dueAt as number) - (b.dueAt as number));
}

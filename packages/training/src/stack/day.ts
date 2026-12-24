/** The group's day, and the numbers the game runs on. */

/** The Stack Builder's day starts at midnight here, for everybody. */
export const DAY_ZONE = "America/New_York";
export const HANDS = 5;
/** Everybody's stack on the first hand, in dollars. */
export const START = 1000;
/**
 * Bust, or nearly: you're staked back up to this for the next hand, and the stake comes off the
 * score. In dollars.
 */
export const STAKE = 200;
/** Day one of the rotation. Changing it changes every day that hasn't been dealt yet. */
export const FIRST_DAY = "2026-12-24";

const DAY_MS = 86_400_000;
const format = new Intl.DateTimeFormat("en-CA", {
  timeZone: DAY_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The group's date at a moment: "2026-12-24". */
export function dayOf(at: number): string {
  const parts = Object.fromEntries(format.formatToParts(at).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const at = Date.parse(value);
  return !Number.isNaN(at) && new Date(at).toISOString().slice(0, 10) === value;
}

/** Dates are plain calendar days here, so this can't trip on a clock change. */
export const addDays = (date: string, days: number): string =>
  new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** What a player sits down with for a hand, given what the last one left them. */
export function seatedWith(stack: number): { stack: number; staked: number } {
  return stack < STAKE ? { stack: STAKE, staked: STAKE - stack } : { stack, staked: 0 };
}

/** The score: what's left once everything they were staked is paid back. */
export const scoreOf = (stack: number, staked: number): number => Math.max(0, stack - staked);

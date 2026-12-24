/** What the daily pages load, and the small wording they share. Money here is in dollars. */
import type { StackHome, StackReview } from "@home-game/protocol";
import { get } from "../../api";
import { type Loaded, useLoad } from "../../home/data";
import { money } from "../kit/spot";

export const API = "/api/training/stack";
export const PAGE = "/training/daily";

export const useToday = (): Loaded<StackHome> => useLoad<StackHome>(API);
export const useReview = (date: string): Loaded<StackReview> =>
  useLoad<StackReview>(`${API}/review?date=${date}`);
export const loadToday = () => get<StackHome>(API);

/** "+$340", "−$60", "Even". */
export function upDown(dollars: number): string {
  if (Math.abs(dollars) < 0.005) return "Even";
  return `${dollars > 0 ? "+" : "−"}${money(Math.abs(dollars))}`;
}
export const toneOf = (dollars: number) => (dollars > 0 ? "up" : dollars < 0 ? "down" : undefined);

/** Dates are plain days: read them as UTC so no browser's clock moves them. */
const said = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
export const longDay = (date: string) =>
  said(date, { weekday: "long", month: "long", day: "numeric" });
export const shortDay = (date: string) => said(date, { weekday: "short", day: "numeric" });
export const weekday = (date: string) => said(date, { weekday: "narrow" });
export const dayNumber = (date: string) => Number(date.slice(8));

/** "Dev", "Dev and Sam", "Dev, Sam and 3 more". */
export function names(list: { displayName: string }[], most = 3): string {
  const all = list.map((p) => p.displayName);
  const some =
    all.length > most ? [...all.slice(0, most - 1), `${all.length - most + 1} more`] : all;
  return some.length < 2 ? (some[0] ?? "") : `${some.slice(0, -1).join(", ")} and ${some.at(-1)}`;
}

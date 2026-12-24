/** Small wording the arena's screens share. */
import { signed } from "../../money";

/** How a session's going, in dollars as at any table: "+$51.50", "even". */
export const upOrDown = (cents: number): string => (cents ? signed(cents) : "even");

/** "+12 bb", "−4.5 bb", "even". In big blinds. */
export function bb(n: number): string {
  const r = Math.abs(n) >= 10 ? Math.round(n) : Math.round(n * 2) / 2;
  if (r === 0) return "even";
  return `${r > 0 ? "+" : "−"}${Math.abs(r)} bb`;
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "a nit", "an unknown". */
export const aType = (name: string) =>
  `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name.toLowerCase()}`;

/** A hand's label where "with" or "you have" comes before it: "a five-high straight". */
export function holding(label: string): string {
  if (label.startsWith("playing the board")) return "nothing but the board";
  return /^(flush|second-nut|full house|overpair|under-pair|\w+-high|\w+-nut)/.test(label)
    ? `${/^(overpair|under-pair|eight|ace)/.test(label) ? "an" : "a"} ${label}`
    : label;
}

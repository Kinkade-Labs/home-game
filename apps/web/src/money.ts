/** Amounts are cents everywhere; these write them for people. */

/** $1,240, or $3.50 when there are cents. */
export function dollars(cents: number): string {
  const abs = Math.abs(cents);
  const text = (abs / 100).toLocaleString("en-US", {
    minimumFractionDigits: abs % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${cents < 0 ? "−" : ""}$${text}`;
}

/** +$610 / −$60 / $0, with a true minus sign. */
export function signed(cents: number): string {
  if (cents === 0) return "$0";
  return `${cents > 0 ? "+" : "−"}${dollars(Math.abs(cents))}`;
}

/**
 * What the table on show plays for: dollars, or a sit and go's chips. One game is on show at a
 * time (the table, a replay or a past game's hands), and whichever page draws it says which before
 * anything in it writes an amount. Entries, prizes and the settle-up are always `dollars`.
 */
let inChips = false;
export function playFor(what: "dollars" | "chips"): void {
  inChips = what === "chips";
}
export const playingForChips = () => inChips;

/** "1,500". */
export function chipText(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/** An amount at the table: "$45", or "1,500" in a sit and go. */
export function tableAmount(n: number): string {
  return inChips ? chipText(n) : dollars(n);
}

/** `signed`, for an amount at the table. */
export function signedAmount(n: number): string {
  if (!inChips) return signed(n);
  return n === 0 ? "0" : `${n > 0 ? "+" : "−"}${chipText(Math.abs(n))}`;
}

/** "up" / "down" / "" for colouring a net. */
export function tone(cents: number): "up" | "down" | "" {
  return cents > 0 ? "up" : cents < 0 ? "down" : "";
}

/** Dollars typed by a person ("2", "0.50", "$1,200") to cents, or null. */
export function toCents(text: string): number | null {
  const clean = text.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

/** "$1/$2" stakes; "50/100" at a table playing for chips. */
export function stakes(
  s: { smallBlind: number; bigBlind: number },
  write: (n: number) => string = dollars,
): string {
  return `${write(s.smallBlind)}/${write(s.bigBlind)}`;
}

/** "Dec 4" */
export function shortDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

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

/** "$1/$2" stakes. */
export function stakes(s: { smallBlind: number; bigBlind: number }): string {
  return `${dollars(s.smallBlind)}/${dollars(s.bigBlind)}`;
}

/** "Dec 4" */
export function shortDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

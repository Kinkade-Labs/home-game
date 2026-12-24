/** Amounts and bet sizes in the words people use at a table. */

/** "$10", "$2.50", "$1,200", "−$119". */
export function money(dollars: number): string {
  if (dollars < 0) return `−${money(-dollars)}`;
  const cents = Math.round(dollars * 100);
  const whole = cents % 100 === 0;
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

const SIZES: [number, string][] = [
  [0.25, "quarter pot"],
  [1 / 3, "a third of the pot"],
  [0.5, "half pot"],
  [2 / 3, "two-thirds pot"],
  [0.75, "three-quarters pot"],
  [1, "pot"],
  [1.5, "one and a half times pot"],
  [2, "twice the pot"],
  [3, "three times the pot"],
];

/** A share of the pot in words: "half pot", "40% pot", "1.3x pot". */
export function sizeWords(share: number): string {
  const near = SIZES.find(([size]) => Math.abs(share - size) <= size * 0.045);
  if (near) return near[1];
  if (share >= 1.05) return `${Number(share.toFixed(1))}x pot`;
  return `${Math.round(share * 100)}% pot`;
}

/** "Ah" to "A♥", for text output. */
export function prettyCards(cards: readonly string[]): string {
  const suit: Record<string, string> = { s: "♠", h: "♥", d: "♦", c: "♣" };
  return cards.map((c) => `${c[0]}${suit[c[1] as string] ?? c[1]}`).join(" ");
}

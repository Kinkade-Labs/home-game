/** One thing a player might do, and how often they do it. */
export type Why =
  // before the flop
  | "open"
  | "limp"
  | "iso"
  | "peek"
  | "three-bet"
  | "three-bet-light"
  | "trap-raise"
  | "flat"
  | "jam"
  | "no-hand"
  | "price-wrong"
  | "free-look"
  // after it
  | "value"
  | "thin-value"
  | "protect"
  | "semi-bluff"
  | "bluff"
  | "stab"
  | "lead"
  | "slowplay"
  | "medium"
  | "check-to-raiser"
  | "give-up"
  | "made-call"
  | "curious"
  | "draw-call"
  | "raise-value"
  | "raise-draw"
  | "raise-bluff"
  | "beaten"
  | "too-dear"
  | "nothing";

export interface Choice {
  act: "fold" | "check" | "call" | "bet" | "raise";
  /** Chance of it, 0..1. A decision's choices add up to 1. */
  p: number;
  /** For a bet or raise: their total this round, in cents. */
  to?: number;
  why: Why;
}

/** 0..1, crossing a half at `at`. `soft` is how gradual it is. */
export function ease(x: number, at: number, soft: number): number {
  return 1 / (1 + Math.exp((at - x) / soft));
}

export const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

/**
 * The amount a person would say: whole dollars when it's small, fives, tens and quarters as it
 * grows. In cents.
 */
export function chips(amount: number, bb: number): number {
  const step =
    amount >= 200_000
      ? 10_000
      : amount >= 50_000
        ? 2_500
        : amount >= 15_000
          ? 1_000
          : amount >= 2_500
            ? 500
            : bb >= 100
              ? 100
              : Math.max(1, Math.round(bb / 2));
  return Math.round(amount / step) * step;
}

/** Adds bet or raise choices, moving each into what's allowed and jamming when it's nearly all-in. */
export function addSizes(
  out: Choice[],
  act: "bet" | "raise",
  p: number,
  sizes: readonly { to: number; weight: number }[],
  limits: { minTo: number; maxTo: number; cap: number; bb: number; jamAt: number },
  why: Why,
): void {
  if (p <= 0) return;
  let total = 0;
  for (const s of sizes) total += s.weight;
  const { minTo, maxTo, bb, jamAt } = limits;
  // Nobody can call more than the biggest stack against you, so nobody bothers betting more.
  const top = clamp(limits.cap, Math.min(minTo, maxTo), maxTo);
  for (const s of sizes) {
    const weight = (p * s.weight) / total;
    if (weight < 1e-8) continue;
    let to = s.to >= top * jamAt ? top : clamp(chips(s.to, bb), minTo, top);
    if (to < minTo) to = Math.min(minTo, maxTo);
    const same = out.find((c) => c.act === act && c.to === to && c.why === why);
    if (same) same.p += weight;
    else out.push({ act, to, p: weight, why });
  }
}

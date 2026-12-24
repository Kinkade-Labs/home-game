/**
 * The bet control's logic, as 2G's script does it: one amount, one button that names itself.
 * Pure, so it's tested on its own (bet.test.ts); the bet bar (bet-control.tsx) only draws it.
 *
 * Every amount is in cents and is a "to" total for this betting round, as the dealer's `Options`
 * gives them: `call` is what you'd have in front of you after calling, `min` the smallest raise to,
 * `max` the most (your all-in, or the pot limit).
 */
import type { Action, Options } from "@home-game/dealer";
import { playingForChips, tableAmount } from "../money";

type BetOptions = Extract<Options, { kind: "bet" }>;

export interface Spot {
  /** In front of you this round already. */
  committed: number;
  /** Chips it takes to call (0: you can check). */
  toCall: number;
  /** Your total after calling: at or below it, the button calls (or checks). */
  call: number;
  /** The smallest raise to; the slider and − go from the call straight to it. */
  min: number;
  /** The most you can raise to. */
  max: number;
  allInTo: number;
  canRaise: boolean;
  /** Nobody has bet this round: the action is a bet, not a raise. */
  opening: boolean;
  /** Amounts round to this (the small blind), except the call, the min and the max. */
  unit: number;
  /** Pot-limit (PLO, Celestial): the max is the pot, and "Pot" is exactly it. */
  potLimit: boolean;
}

export function spotFrom(
  options: BetOptions,
  committed: number,
  smallBlind: number,
  potLimit = false,
): Spot {
  const call = Math.min(committed + options.toCall, options.allInTo);
  const canRaise = options.canRaise && options.maxTo > call;
  return {
    committed,
    toCall: options.toCall,
    call,
    min: canRaise ? Math.max(options.minTo, call) : call,
    max: canRaise ? options.maxTo : call,
    allInTo: options.allInTo,
    canRaise,
    opening: options.opening,
    unit: Math.max(1, smallBlind),
    potLimit,
  };
}

/**
 * Sets the amount: at or below the call it's the call; between the call and the min raise there's
 * nothing to bet, so it goes to whichever is nearer; above, it rounds to the unit and stops at the max.
 */
export function clampAmount(spot: Spot, value: number): number {
  if (!spot.canRaise) return spot.call;
  const v = Math.round(value);
  if (v <= spot.call) return spot.call;
  if (v < spot.min) return v < (spot.call + spot.min) / 2 ? spot.call : spot.min;
  if (v >= spot.max) return spot.max;
  const rounded = Math.round(v / spot.unit) * spot.unit;
  return Math.min(spot.max, Math.max(spot.min, rounded));
}

/** − and +: by your step; below the min raise − goes back to the call. */
export function stepAmount(spot: Spot, amount: number, direction: 1 | -1, step: number): number {
  if (direction > 0) return clampAmount(spot, amount <= spot.call ? spot.min : amount + step);
  return clampAmount(spot, amount <= spot.min ? spot.call : Math.max(spot.min, amount - step));
}

export interface ButtonFace {
  verb: string;
  /** "$45", or "" for Check. */
  amount: string;
  /** The key that does it on desktop: C for check / call, R for a bet or raise. */
  key: "C" | "R";
  action: Action;
}

/** What the one button says, and what it sends, for an amount. */
export function buttonFor(spot: Spot, amount: number): ButtonFace {
  const v = clampAmount(spot, amount);
  if (v <= spot.call) {
    if (spot.toCall === 0)
      return { verb: "Check", amount: "", key: "C", action: { type: "check" } };
    // Calling puts everything in.
    if (spot.call >= spot.allInTo) {
      return {
        verb: "All in",
        amount: tableAmount(spot.toCall),
        key: "C",
        action: { type: "call" },
      };
    }
    return { verb: "Call", amount: tableAmount(spot.toCall), key: "C", action: { type: "call" } };
  }
  const type = spot.opening ? "bet" : "raise";
  if (v >= spot.allInTo) {
    return { verb: "All in", amount: tableAmount(spot.allInTo), key: "R", action: { type, to: v } };
  }
  return {
    verb: spot.opening ? "Bet" : "Raise to",
    amount: tableAmount(v),
    key: "R",
    action: { type, to: v },
  };
}

/** A quick size from the player's settings, with its amount. */
export interface QuickSize {
  id: string;
  label: string;
  amount: number;
}

const FRACTIONS: Record<string, string> = {
  "1/4": "¼",
  "1/3": "⅓",
  "1/2": "½",
  "2/3": "⅔",
  "3/4": "¾",
};

/** "2.5x" → "2.5×", "1/2" → "½ pot", "pot" → "Pot", "1.5" → "1.5× pot". */
export function sizeLabel(size: string, preflop: boolean): string {
  if (size === "pot") return "Pot";
  if (preflop) return `${size.replace(/x$/, "")}×`;
  const f = FRACTIONS[size];
  if (f) return `${f} pot`;
  return `${size.replace(/x$/, "")}× pot`;
}

/** The fraction of the pot a postflop size means ("2/3" → 0.667), or null. */
function potFraction(size: string): number | null {
  if (size === "pot") return 1;
  const m = size.match(/^(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?x?$/);
  if (!m) return null;
  const n = Number(m[1]);
  const d = m[2] ? Number(m[2]) : 1;
  return d > 0 ? n / d : null;
}

/**
 * The big blind the preflop sizes count from: with a straddle out, the largest straddle (it's
 * the effective big blind: 2.5× a $4 straddle is $10, not the minimum raise).
 */
export function effectiveBigBlind(bigBlind: number, straddles: { amount: number }[]): number {
  return Math.max(bigBlind, ...straddles.map((s) => s.amount));
}

/**
 * The quick sizes: Min, then the player's own (multiples of the big blind before the flop,
 * fractions of the pot after; "pot" either way), each clamped to what you may bet. Sizes that come
 * to the same amount are one, under the first one's name.
 *
 * A pot-sized raise is the call plus the whole pot after calling: to = call + (pot + toCall),
 * `potTotal` being everything in the middle, this round's bets included.
 */
export function quickSizes(
  spot: Spot,
  sizes: string[],
  ctx: { preflop: boolean; bigBlind: number; potTotal: number },
): QuickSize[] {
  if (!spot.canRaise) return [];
  const out: QuickSize[] = [{ id: "min", label: "Min", amount: spot.min }];
  const potAfterCall = ctx.potTotal + spot.toCall;
  for (const size of sizes) {
    let raw: number | null = null;
    // Pot-limit: a pot-sized raise is the most you may raise to, exactly the dealer's max.
    if (size === "pot") raw = spot.potLimit ? spot.max : spot.call + potAfterCall;
    else if (ctx.preflop) {
      const m = size.match(/^(\d+(?:\.\d+)?)x?$/);
      if (m) raw = Number(m[1]) * ctx.bigBlind;
    } else {
      const f = potFraction(size);
      if (f !== null) raw = spot.call + f * potAfterCall;
    }
    if (raw === null) continue;
    const amount = raw <= spot.min ? spot.min : clampAmount(spot, raw);
    // Facing a raise, 2.5× and 3× can both be the min: one button for one amount.
    if (out.some((q) => q.amount === amount)) continue;
    out.push({ id: size, label: sizeLabel(size, ctx.preflop), amount });
  }
  return out;
}

/** The slider's fill, 0–100: how far the amount is from the call to the max. */
export function sliderPercent(spot: Spot, amount: number): number {
  if (spot.max <= spot.call) return 0;
  return ((amount - spot.call) / (spot.max - spot.call)) * 100;
}

/**
 * The amount is always a field (1C): tap it and it clears (the old amount stays as the
 * placeholder, and comes back if you leave it empty); every keystroke moves the button, the slider
 * and the quick sizes; a note in the turn row says what's off. Leaving the field settles it.
 */

/** What may be typed: whole dollars, or dollars and cents at stakes with cents. */
export function cleanTyped(text: string, cents: boolean): string {
  if (playingForChips())
    return text
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "")
      .slice(0, 7);
  if (!cents)
    return text
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "")
      .slice(0, 5);
  const [whole = "", ...rest] = text.replace(/[^\d.]/g, "").split(".");
  const w = whole.replace(/^0+(?=\d)/, "").slice(0, 5);
  return rest.length ? `${w}.${rest.join("").slice(0, 2)}` : w;
}

/** Typed dollars as cents, or typed chips as they are (0 for nothing). */
export function typedCents(text: string): number {
  const v = Number.parseFloat(text);
  return Number.isFinite(v) && v > 0 ? Math.round(v * (playingForChips() ? 1 : 100)) : 0;
}

export interface Typing {
  /** The amount the button names while you type. */
  shown: number;
  /** Where the slider sits. */
  slider: number;
  /** For the turn row: "min raise $90", "that’s all in, $262", or nothing. */
  note: string;
  err: boolean;
}

/**
 * As you type: below the min raise the button offers the min raise (and the note says so); at or
 * past the most it's the most (all in, or the pot); at or below the call it's the call. An empty
 * field is the amount it had (`before`), which it gets back if you leave it empty.
 */
export function typing(spot: Spot, text: string, before: number): Typing {
  if (!spot.canRaise) return { shown: spot.call, slider: spot.call, note: "", err: false };
  if (text.trim() === "") return { shown: before, slider: before, note: "", err: false };
  const v = typedCents(text);
  let note = "";
  let err = false;
  if (v > spot.call && v < spot.min) {
    note = `min raise ${tableAmount(spot.min)}`;
    err = true;
  } else if (v >= spot.max) {
    note =
      spot.max >= spot.allInTo
        ? `that’s all in, ${tableAmount(spot.max)}`
        : spot.potLimit
          ? `that’s the pot, ${tableAmount(spot.max)}`
          : `that’s the most, ${tableAmount(spot.max)}`;
  }
  const shown = Math.max(
    spot.call,
    v > spot.call && v < spot.min ? spot.min : Math.min(v, spot.max),
  );
  return { shown, slider: Math.max(spot.call, Math.min(spot.max, v)), note, err };
}

/** Leaving the field: the typed amount, set as the − / + and the slider would; empty keeps `before`. */
export function settleTyped(spot: Spot, text: string, before: number): number {
  if (text.trim() === "") return before;
  return clampAmount(spot, typedCents(text));
}

/** The field's text for an amount: dollars, with cents only when there are some; or chips. */
export function amountText(cents: number): string {
  if (playingForChips()) return String(cents);
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

/** Acting ahead, when your turn comes: check / fold, or call any. */
export type Ahead = "check-fold" | "call-any" | null;

export function aheadAction(ahead: Ahead, options: BetOptions): Action | null {
  if (ahead === "check-fold") return options.canCheck ? { type: "check" } : { type: "fold" };
  if (ahead === "call-any") return options.canCheck ? { type: "check" } : { type: "call" };
  return null;
}

import { describe, expect, it } from "vitest";
import {
  aheadAction,
  buttonFor,
  checkTyped,
  clampAmount,
  quickSizes,
  type Spot,
  spotFrom,
  stepAmount,
} from "./bet";

type BetOptions = Parameters<typeof spotFrom>[0];
const opts = (o: Partial<BetOptions>): BetOptions => ({
  kind: "bet",
  player: "hunter",
  canCheck: false,
  toCall: 0,
  canRaise: true,
  minTo: 0,
  maxTo: 0,
  opening: false,
  allInTo: 0,
  ...o,
});

// 2G's spot: $45 to call, min raise to $90, $262 behind, step 5 big blinds at $1/$2.
const flop: Spot = spotFrom(
  opts({ toCall: 4500, minTo: 9000, maxTo: 26200, allInTo: 26200 }),
  0,
  100,
);
const STEP = 1000;

describe("the amount", () => {
  it("is the call at or below it, and the max above it", () => {
    expect(clampAmount(flop, 0)).toBe(4500);
    expect(clampAmount(flop, 4500)).toBe(4500);
    expect(clampAmount(flop, 99_999)).toBe(26200);
  });
  it("goes to the nearer of the call and the min raise between them", () => {
    expect(clampAmount(flop, 6000)).toBe(4500);
    expect(clampAmount(flop, 7000)).toBe(9000);
  });
  it("rounds to the small blind", () => {
    expect(clampAmount(flop, 12_345)).toBe(12_300);
  });
  it("steps by the step; below the min raise − goes back to the call", () => {
    expect(stepAmount(flop, 4500, 1, STEP)).toBe(9000);
    expect(stepAmount(flop, 9000, 1, STEP)).toBe(10_000);
    expect(stepAmount(flop, 9000, -1, STEP)).toBe(4500);
    expect(stepAmount(flop, 9500, -1, STEP)).toBe(9000);
    expect(stepAmount(flop, 4500, -1, STEP)).toBe(4500);
    expect(stepAmount(flop, 25_800, 1, STEP)).toBe(26_200);
  });
});

describe("the button", () => {
  it("names itself and sends what it says", () => {
    expect(buttonFor(flop, 4500)).toMatchObject({
      verb: "Call",
      amount: "$45",
      key: "C",
      action: { type: "call" },
    });
    expect(buttonFor(flop, 9000)).toMatchObject({
      verb: "Raise to",
      amount: "$90",
      key: "R",
      action: { type: "raise", to: 9000 },
    });
    expect(buttonFor(flop, 26_200)).toMatchObject({
      verb: "All in",
      amount: "$262",
      action: { type: "raise", to: 26_200 },
    });
  });
  it("checks and bets when nobody has bet", () => {
    const open = spotFrom(
      opts({
        canCheck: true,
        toCall: 0,
        minTo: 200,
        maxTo: 30_000,
        allInTo: 30_000,
        opening: true,
      }),
      0,
      100,
    );
    expect(buttonFor(open, 0)).toMatchObject({
      verb: "Check",
      amount: "",
      action: { type: "check" },
    });
    expect(buttonFor(open, 1000)).toMatchObject({
      verb: "Bet",
      amount: "$10",
      action: { type: "bet", to: 1000 },
    });
  });
  it("raises (not bets) on the big blind's option", () => {
    const option = spotFrom(
      opts({ canCheck: true, toCall: 0, minTo: 400, maxTo: 20_000, allInTo: 20_000 }),
      200,
      100,
    );
    expect(buttonFor(option, 200).action).toEqual({ type: "check" });
    expect(buttonFor(option, 800)).toMatchObject({
      verb: "Raise to",
      action: { type: "raise", to: 800 },
    });
  });
  it("calls all in when the call is everything", () => {
    const short = spotFrom(
      opts({ toCall: 3000, canRaise: false, minTo: 3000, maxTo: 3000, allInTo: 3000 }),
      0,
      100,
    );
    expect(buttonFor(short, 99_999)).toMatchObject({
      verb: "All in",
      amount: "$30",
      action: { type: "call" },
    });
  });
  it("goes all in for less than a raise as a raise to everything", () => {
    const less = spotFrom(opts({ toCall: 4500, minTo: 7000, maxTo: 7000, allInTo: 7000 }), 0, 100);
    expect(buttonFor(less, 7000)).toMatchObject({
      verb: "All in",
      amount: "$70",
      action: { type: "raise", to: 7000 },
    });
  });
});

describe("quick sizes", () => {
  it("after the flop: Min, then fractions of the pot after calling (2G's $90 / $150 / $185 / $255)", () => {
    const sizes = quickSizes(flop, ["1/2", "2/3", "pot"], {
      preflop: false,
      bigBlind: 200,
      potTotal: 16_500,
    });
    expect(sizes.map((s) => [s.label, s.amount])).toEqual([
      ["Min", 9000],
      ["½ pot", 15_000],
      ["⅔ pot", 18_500],
      ["Pot", 25_500],
    ]);
  });
  it("before the flop: multiples of the big blind, and a pot-sized raise", () => {
    const pre = spotFrom(opts({ toCall: 200, minTo: 400, maxTo: 40_000, allInTo: 40_000 }), 0, 100);
    const sizes = quickSizes(pre, ["2.5x", "3x", "pot"], {
      preflop: true,
      bigBlind: 200,
      potTotal: 300,
    });
    expect(sizes.map((s) => [s.label, s.amount])).toEqual([
      ["Min", 400],
      ["2.5×", 500],
      ["3×", 600],
      ["Pot", 700],
    ]);
  });
  it("are clamped to what you may raise", () => {
    const reraise = spotFrom(
      opts({ toCall: 1000, minTo: 2000, maxTo: 2500, allInTo: 2500 }),
      0,
      100,
    );
    const sizes = quickSizes(reraise, ["2.5x", "pot"], {
      preflop: true,
      bigBlind: 200,
      potTotal: 1500,
    });
    expect(sizes.map((s) => s.amount)).toEqual([2000, 2000, 2500]);
  });
  it("aren't offered when you can only call", () => {
    const callOnly = spotFrom(
      opts({ toCall: 1000, canRaise: false, minTo: 2000, maxTo: 5000, allInTo: 5000 }),
      0,
      100,
    );
    expect(
      quickSizes(callOnly, ["pot"], { preflop: false, bigBlind: 200, potTotal: 3000 }),
    ).toEqual([]);
    expect(buttonFor(callOnly, 4000).action).toEqual({ type: "call" });
  });
});

describe("pot-limit", () => {
  it("makes Pot the most you may raise to, and says so", () => {
    // $45 to call into $165: the pot-sized raise is to $255, the dealer's max.
    const plo = spotFrom(
      opts({ toCall: 4500, minTo: 9000, maxTo: 25_500, allInTo: 40_000 }),
      0,
      100,
      true,
    );
    const sizes = quickSizes(plo, ["1/2", "pot"], {
      preflop: false,
      bigBlind: 200,
      potTotal: 16_500,
    });
    expect(sizes.map((s) => [s.label, s.amount])).toEqual([
      ["Min", 9000],
      ["½ pot", 15_000],
      ["Pot", 25_500],
    ]);
    expect(buttonFor(plo, 99_999)).toMatchObject({ verb: "Raise to", amount: "$255" });
    expect(checkTyped(plo, 30_000).hint).toBe("$255 is the pot: the most you can raise to");
    expect(checkTyped(plo, 10_000).hint).toBe("Between $90 (min) and $255 (pot)");
  });
});

describe("typing an amount", () => {
  it("checks it against the min and the max", () => {
    expect(checkTyped(flop, 0)).toMatchObject({ ok: false, error: false });
    expect(checkTyped(flop, 5000)).toMatchObject({
      ok: false,
      error: true,
      hint: "The minimum raise is $90",
    });
    expect(checkTyped(flop, 12_000)).toMatchObject({
      ok: true,
      amount: 12_000,
      hint: "Between $90 (min) and $262 (all in)",
    });
    expect(checkTyped(flop, 26_200)).toMatchObject({ ok: true, hint: "That’s all in" });
    expect(checkTyped(flop, 30_000)).toMatchObject({
      ok: true,
      amount: 26_200,
      hint: "You have $262; that’s all in",
    });
  });
});

describe("acting ahead", () => {
  it("checks or folds, and calls any", () => {
    const facing = opts({ toCall: 400 });
    const free = opts({ canCheck: true });
    expect(aheadAction("check-fold", free)).toEqual({ type: "check" });
    expect(aheadAction("check-fold", facing)).toEqual({ type: "fold" });
    expect(aheadAction("call-any", free)).toEqual({ type: "check" });
    expect(aheadAction("call-any", facing)).toEqual({ type: "call" });
    expect(aheadAction(null, facing)).toBeNull();
  });
});

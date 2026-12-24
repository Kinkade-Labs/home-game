import { describe, expect, it } from "vitest";
import {
  aheadAction,
  amountText,
  buttonFor,
  clampAmount,
  cleanTyped,
  effectiveBigBlind,
  quickSizes,
  type Spot,
  settleTyped,
  spotFrom,
  stepAmount,
  typing,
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
  it("with a straddle out, count from the largest straddle (the effective big blind)", () => {
    // $1/$2 with a $4 straddle and a $8 re-straddle: $8 to call, min raise to $16.
    const bigBlind = effectiveBigBlind(200, [{ amount: 400 }, { amount: 800 }]);
    expect(bigBlind).toBe(800);
    expect(effectiveBigBlind(200, [])).toBe(200);
    const pre = spotFrom(
      opts({ toCall: 800, minTo: 1600, maxTo: 40_000, allInTo: 40_000 }),
      0,
      100,
    );
    const sizes = quickSizes(pre, ["2.5x", "3x"], { preflop: true, bigBlind, potTotal: 1500 });
    expect(sizes.map((s) => [s.label, s.amount])).toEqual([
      ["Min", 1600],
      ["2.5×", 2000],
      ["3×", 2400],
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
    expect(sizes.map((s) => [s.label, s.amount])).toEqual([
      ["Min", 2000],
      ["Pot", 2500],
    ]);
  });
  it("facing a raise, sizes that come to the same amount are one, under the first name", () => {
    // $1/$2, raised to $15: the min re-raise is to $28, over 2.5× and 3×.
    const pre = spotFrom(
      opts({ toCall: 1300, minTo: 2800, maxTo: 40_000, allInTo: 40_000 }),
      200,
      100,
    );
    const facing = quickSizes(pre, ["2.5x", "3x", "20x", "pot"], {
      preflop: true,
      bigBlind: 200,
      potTotal: 1800,
    });
    expect(facing.map((s) => [s.label, s.amount])).toEqual([
      ["Min", 2800],
      ["20×", 4000],
      ["Pot", 4600],
    ]);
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
    expect(typing(plo, "300", 4500)).toMatchObject({ shown: 25_500, note: "that’s the pot, $255" });
    expect(typing(plo, "100", 4500)).toMatchObject({ shown: 10_000, note: "" });
  });
});

describe("the amount field", () => {
  it("takes digits only, and cents only at stakes with cents", () => {
    expect(cleanTyped("$1,2a0", false)).toBe("120");
    expect(cleanTyped("007", false)).toBe("7");
    expect(cleanTyped("123456", false)).toBe("12345");
    expect(cleanTyped("2.505", true)).toBe("2.50");
    expect(cleanTyped("2.5.1", true)).toBe("2.51");
    expect(cleanTyped("2.5", false)).toBe("25");
  });

  it("moves the button with every keystroke", () => {
    // Typing 6, 60, 600 at $45 to call, min raise $90, $262 behind (1C's "Type an amount").
    expect(typing(flop, "6", 4500)).toMatchObject({ shown: 4500, note: "", err: false });
    expect(buttonFor(flop, typing(flop, "6", 4500).shown).verb).toBe("Call");
    expect(typing(flop, "60", 4500)).toMatchObject({
      shown: 9000,
      note: "min raise $90",
      err: true,
    });
    expect(buttonFor(flop, typing(flop, "60", 4500).shown)).toMatchObject({
      verb: "Raise to",
      amount: "$90",
    });
    expect(typing(flop, "600", 4500)).toMatchObject({
      shown: 26_200,
      slider: 26_200,
      note: "that’s all in, $262",
    });
    expect(buttonFor(flop, typing(flop, "600", 4500).shown).verb).toBe("All in");
    expect(typing(flop, "120", 4500)).toMatchObject({ shown: 12_000, slider: 12_000, note: "" });
  });

  it("keeps the old amount while it's empty, and gets it back if left empty", () => {
    expect(typing(flop, "", 12_000)).toMatchObject({ shown: 12_000, note: "" });
    expect(settleTyped(flop, "", 12_000)).toBe(12_000);
    expect(settleTyped(flop, "  ", 9000)).toBe(9000);
  });

  it("settles as the slider would when you leave it", () => {
    expect(settleTyped(flop, "60", 4500)).toBe(4500);
    expect(settleTyped(flop, "80", 4500)).toBe(9000);
    expect(settleTyped(flop, "123.45", 4500)).toBe(12_300);
    expect(settleTyped(flop, "999", 4500)).toBe(26_200);
    expect(settleTyped(flop, "0", 9000)).toBe(4500);
  });

  it("writes amounts back as dollars", () => {
    expect(amountText(12_000)).toBe("120");
    expect(amountText(250)).toBe("2.50");
  });

  it("only calls when there's nothing to raise", () => {
    const stuck = spotFrom(
      opts({ toCall: 4000, canRaise: false, allInTo: 4000, maxTo: 4000 }),
      0,
      100,
    );
    expect(typing(stuck, "500", 4000)).toMatchObject({ shown: 4000, note: "" });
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

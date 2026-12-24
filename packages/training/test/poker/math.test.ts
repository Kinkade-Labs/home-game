import { describe, expect, test } from "bun:test";
import {
  bluffShare,
  evOfBet,
  evOfCall,
  foldsNeeded,
  impliedNeeded,
  mdf,
  outsToEquity,
  pairCombos,
  potOdds,
  ruleOfTwoAndFour,
  sizeForStacksIn,
  spr,
  unpairedCombos,
} from "../../src/poker/index";

describe("price", () => {
  test.each([
    // The bet as a share of the pot, and the equity a call needs.
    [1 / 4, 16.7],
    [1 / 3, 20],
    [1 / 2, 25],
    [2 / 3, 28.6],
    [3 / 4, 30],
    [1, 33.3],
    [1.5, 37.5],
    [2, 40],
  ])("facing %d of the pot you need %d%", (share, need) => {
    expect(100 * potOdds(share, 1 + share)).toBeCloseTo(need, 1);
    // A balanced bettor has that same share of bluffs.
    expect(bluffShare(share, 1)).toBeCloseTo(potOdds(share, 1 + share), 12);
  });

  test("a bluff wins the pot, not its own bet", () => {
    expect(foldsNeeded(50, 100)).toBeCloseTo(1 / 3, 12);
    expect(foldsNeeded(100, 100)).toBe(0.5);
    expect(mdf(50, 100)).toBeCloseTo(2 / 3, 12);
  });

  test("break-even really breaks even", () => {
    expect(evOfCall({ call: 40, pot: 100, equity: potOdds(40, 100) })).toBeCloseTo(0, 10);
    expect(evOfBet({ bet: 60, pot: 90, folds: foldsNeeded(60, 90), equity: 0 })).toBeCloseTo(0, 10);
    const [call, pot, equity] = [50, 150, 0.18];
    const more = impliedNeeded(call, pot, equity);
    expect(equity * (pot + more) - (1 - equity) * call).toBeCloseTo(0, 10);
  });

  test("averages", () => {
    expect(evOfCall({ call: 50, pot: 150, equity: 0.5 })).toBe(50);
    // Half the time 100; half the time a third of 300 less the 100 it cost.
    expect(evOfBet({ bet: 100, pot: 100, folds: 0.5, equity: 1 / 3 })).toBeCloseTo(50, 10);
    expect(impliedNeeded(10, 100, 0.5)).toBe(0);
  });
});

describe("stacks", () => {
  test("ratio", () => {
    expect(spr(190, 21)).toBeCloseTo(9.05, 2);
    expect(spr(0, 50)).toBe(0);
  });

  test("pot-sized bets that fit: 1, 4, 13, 40 times the pot", () => {
    for (const [streets, ratio] of [1, 4, 13, 40].entries()) {
      expect(sizeForStacksIn(10, 10 * ratio, streets + 1).share).toBeCloseTo(1, 12);
    }
  });

  test("the bets add up to the stack", () => {
    const { share, bets, pots } = sizeForStacksIn(45, 380, 3);
    expect(bets.reduce((a, b) => a + b, 0)).toBeCloseTo(380, 9);
    expect(
      bets.map((bet, i) => bet / (pots[i] as number)).every((s) => Math.abs(s - share) < 1e-12),
    ).toBe(true);
    expect(sizeForStacksIn(40, 60, 2)).toMatchObject({
      share: 0.5,
      bets: [20, 40],
      pots: [40, 80],
    });
  });
});

describe("outs", () => {
  test.each([
    [4, 8.7, 16.5],
    [6, 13, 24.1],
    [8, 17.4, 31.5],
    [9, 19.6, 35],
    [12, 26.1, 45],
    [15, 32.6, 54.1],
  ])("%d outs: %d% with one card, %d% with two", (outs, one, two) => {
    expect(100 * outsToEquity(outs, 1)).toBeCloseTo(one, 1);
    expect(100 * outsToEquity(outs, 2)).toBeCloseTo(two, 1);
  });

  test("with their hand face up there are two fewer cards", () => {
    expect(outsToEquity(9, 1, 44)).toBeCloseTo(9 / 44, 12);
  });

  test("twos and fours", () => {
    expect(ruleOfTwoAndFour(9, 1)).toBeCloseTo(0.18, 12);
    expect(ruleOfTwoAndFour(9, 2)).toBeCloseTo(0.36, 12);
  });

  test("combos", () => {
    expect([4, 3, 2, 1, 0].map((left) => pairCombos(left) + 0)).toEqual([6, 3, 1, 0, 0]);
    expect(unpairedCombos()).toBe(16);
    expect(unpairedCombos(3, 3)).toBe(9);
  });
});

test("nonsense is refused, not answered", () => {
  expect(() => potOdds(0, 100)).toThrow("above zero");
  expect(() => foldsNeeded(50, 0)).toThrow("above zero");
  expect(() => spr(100, 0)).toThrow("above zero");
  expect(() => outsToEquity(50, 1)).toThrow("whole number");
  expect(() => sizeForStacksIn(10, 100, 0)).toThrow("Streets");
});

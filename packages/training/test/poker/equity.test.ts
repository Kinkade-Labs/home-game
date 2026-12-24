import { describe, expect, test } from "bun:test";
import { bestHigh, freshDeck } from "@home-game/dealer";
import {
  equity,
  equityBuckets,
  liveCombos,
  outsAgainst,
  rangeVsRange,
  TYPICAL_RANGE,
} from "../../src/poker/index";

const pct = (share: number) => share * 100;

describe("before the flop, against the published numbers", () => {
  test.each([
    // One hand against one hand is counted: 1,712,304 boards.
    ["As Ah", "KdKc", 81.3, 0.1],
    ["As Ks", "QhQd", 46.2, 0.1],
    ["Ac Kd", "QhQs", 43.2, 0.4],
    ["As Ah", "7d2c", 88, 1],
    ["Jh Th", "2s2d", 54, 0.7],
    ["Ac Kd", "AhQs", 74.4, 0.6],
  ])("%s against %s is about %d%", (hand, range, want, within) => {
    const result = equity({ hand, range });
    expect(result.exact).toBe(true);
    expect(result.trials).toBe(1_712_304);
    expect(Math.abs(pct(result.equity) - want)).toBeLessThan(within);
  });

  test.each([
    ["As Ah", "KK", 81.9],
    ["As Ah", "any", 85.2],
    ["Ks Kh", "any", 82.4],
    ["7s 2d", "any", 34.6],
    ["As Kd", "any", 65.3],
    ["2s 2d", "AK", 52],
  ])("%s against %s is about %d%, sampled", (hand, range, want) => {
    const result = equity({ hand, range, samples: 150_000 });
    expect(result.exact).toBe(false);
    expect(Math.abs(pct(result.equity) - want)).toBeLessThan(0.9);
  });

  test("aces against more and more random hands", () => {
    const against = (n: number) =>
      pct(equity({ hand: "AsAh", ranges: Array(n).fill("any"), samples: 60_000 }).equity);
    expect(Math.abs(against(2) - 73.4)).toBeLessThan(1);
    expect(Math.abs(against(3) - 63.9)).toBeLessThan(1);
    expect(Math.abs(against(8) - 34.9)).toBeLessThan(1);
  });
});

describe("counting after the flop", () => {
  test("A-K with a flush draw and a gutshot against queens and up, one card to come", () => {
    const table = { hand: "AcKc", board: "Jc Tc 5h 2d" };
    expect(equity({ ...table, range: "QQ+" }).trials).toBe(12 * 44);
    expect(pct(equity({ ...table, range: "QQ+" }).equity)).toBeCloseTo(33.52, 2);
    expect(equity({ ...table, range: "QQ" }).equity).toBeCloseTo(16 / 44, 10);
    expect(equity({ ...table, range: "KK" }).equity).toBeCloseTo(15 / 44, 10);
    expect(equity({ ...table, range: "AA" }).equity).toBeCloseTo(12 / 44, 10);
  });

  test("agrees with dealing every card through the dealer's own evaluator", () => {
    const [hand, board] = [
      ["9h", "8h"],
      ["Th", "7c", "2h", "Kd"],
    ];
    const range = "KQs, TT, 99, AhQh";
    const gone = [...hand, ...board];
    const mine = (river: string) => bestHigh([...hand, ...board, river]).score;
    let [win, tie, total] = [0, 0, 0];
    for (const { cards } of liveCombos(range, gone)) {
      for (const river of freshDeck()) {
        if (gone.includes(river) || cards.includes(river)) continue;
        const theirs = bestHigh([...cards, ...board, river]).score;
        total++;
        if (mine(river) > theirs) win++;
        else if (mine(river) === theirs) tie++;
      }
    }
    const result = equity({ hand, board, range });
    expect(result.trials).toBe(total);
    expect(result.win).toBeCloseTo(win / total, 12);
    expect(result.tie).toBeCloseTo(tie / total, 12);
  });

  test("weights count: half the aces is half the trouble", () => {
    const table = { hand: "QsQd", board: "Jh 7c 4d 2s 3h" };
    expect(equity({ ...table, range: "AA, JJ:0" }).equity).toBe(0);
    // 6 combos of aces against 3 of tens at full weight is 2 to 1; at half it's even.
    expect(equity({ ...table, range: "AA, TsTh, TsTd, TsTc" }).equity).toBeCloseTo(1 / 3, 10);
    expect(equity({ ...table, range: "AA:0.5, TsTh, TsTd, TsTc" }).equity).toBeCloseTo(1 / 2, 10);
  });

  test("everyone playing the board splits it", () => {
    const result = equity({ hand: "2c 3d", ranges: ["4c4d", "5c5d"], board: "Ts Js Qs Ks As" });
    expect(result).toMatchObject({ win: 0, tie: 1, exact: true });
    expect(result.equity).toBeCloseTo(1 / 3, 10);
  });

  test("three ways: counted and sampled agree", () => {
    const table = { hand: "AhQh", ranges: ["KK, JJ", "T9s, 88"], board: "Kh 9h 4c" };
    const counted = equity(table);
    const sampled = equity({ ...table, dead: "2c", samples: 80_000 });
    expect(counted.exact).toBe(true);
    expect(Math.abs(counted.equity - sampled.equity)).toBeLessThan(0.02);
    // Shares over all three players add to one.
    const kings = equity({ hand: "KsKd", ranges: ["AhQh", "8s8d"], board: table.board });
    const queens = equity({ hand: "AhQh", ranges: ["KsKd", "8s8d"], board: table.board });
    const eights = equity({ hand: "8s8d", ranges: ["AhQh", "KsKd"], board: table.board });
    expect(kings.equity + queens.equity + eights.equity).toBeCloseTo(1, 10);
  });

  test("the same seed gives the same answer, another seed nearly", () => {
    const table = { hand: "AhQh", range: TYPICAL_RANGE };
    expect(equity(table)).toEqual(equity(table));
    const other = equity({ ...table, seed: 2 });
    expect(other).not.toEqual(equity(table));
    expect(Math.abs(other.equity - equity(table).equity)).toBeLessThan(0.015);
  });

  test("says what's wrong", () => {
    expect(() => equity({ hand: "AhKh", range: "QQ", board: "Ah 2c 3d" })).toThrow(
      "Ah is there twice",
    );
    expect(() => equity({ hand: "AhKh" })).toThrow("at least one range");
    expect(() => equity({ hand: "AhAd", range: "AsAc", board: "As 2c 3d" })).toThrow(
      "no hands left",
    );
    expect(() => equity({ hand: "KhKd", ranges: ["AA", "AA", "AA"] })).toThrow(
      "can't all be dealt",
    );
    expect(() =>
      equity({ hand: "KhKd", ranges: ["AA", "AA", "AA"], board: "2c 3d 4h 5s 9c" }),
    ).toThrow("can't all be dealt");
    expect(() => equity({ hand: "KhKd", range: "AA", board: "2c 3d" })).toThrow("3, 4 or 5");
    expect(() => equity({ hand: "Kh", range: "AA" })).toThrow("two cards");
  });
});

describe("range against range", () => {
  test.each(["Kh 7d 2c", "Jh Th 4c 9s", "8c 8d 3h 2h Ks"])(
    "every combo matches being counted on its own, on %s",
    (board) => {
      const [a, b] = ["88, AhKd, T9s, 76s:0.5, A5s", "77+, AK, KQs, T9s:0.3, 65s"];
      const result = rangeVsRange(a, b, board);
      expect(result.exact).toBe(true);
      expect(result.combos.length).toBe(liveCombos(a, board).length);
      let [sum, weight] = [0, 0];
      for (const combo of result.combos) {
        const alone = equity({ hand: combo.cards, range: b, board });
        expect(combo.equity).toBeCloseTo(alone.equity, 9);
        // A combo that blocks more of their range comes up less often.
        const live = liveCombos(b, [...combo.cards, ...board.split(" ")]);
        const times = combo.weight * live.reduce((total, each) => total + each.weight, 0);
        sum += times * alone.equity;
        weight += times;
      }
      expect(result.equity).toBeCloseTo(sum / weight, 9);
    },
  );

  test("both sides add to one, and a range is even with itself", () => {
    const one = rangeVsRange("QQ+, AK", TYPICAL_RANGE, "Ts 6h 5h");
    const other = rangeVsRange(TYPICAL_RANGE, "QQ+, AK", "Ts 6h 5h");
    expect(one.equity + other.equity).toBeCloseTo(1, 10);
    expect(rangeVsRange(TYPICAL_RANGE, TYPICAL_RANGE, "Ts 6h 5h").equity).toBeCloseTo(0.5, 10);
  });

  test("before the flop it samples, and lands near aces against kings", () => {
    const result = rangeVsRange("AA", "KK", "", { samples: 6000 });
    expect(result.exact).toBe(false);
    expect(Math.abs(pct(result.equity) - 81.9)).toBeLessThan(1.5);
  });

  test("buckets run best to worst and cover the range", () => {
    const range = "TT+, AK, KQs, T9s, 76s";
    const result = equityBuckets(range, "Kh 7d 2c", TYPICAL_RANGE);
    expect(result.buckets).toHaveLength(5);
    expect(result.buckets[0]).toMatchObject({ from: 0.8, to: 1 });
    expect(result.buckets.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1, 10);
    expect(result.combos[0]?.name).toBe("KK");
    const shares = result.combos.map((combo) => combo.equity);
    expect(shares).toEqual([...shares].sort((a, b) => b - a));
    expect(equityBuckets(range, "Kh 7d 2c", "AA", { bands: 10 }).buckets).toHaveLength(10);
  });
});

describe("outs against a hand you can see", () => {
  test("a bare flush draw against top pair", () => {
    const { wins, ties } = outsAgainst("Ah 5h", "Kc Jd", "Kh 9h 2c 7s");
    // Nine hearts and three aces.
    expect(wins).toHaveLength(12);
    expect(ties).toHaveLength(0);
  });

  test("a card that pairs the board fills up their set", () => {
    const { wins } = outsAgainst("Ah 5h", "9c 9d", "Kh 9h 2c 7h".replace("7h", "7s"));
    expect(wins).not.toContain("2h");
    expect(wins).not.toContain("7h");
    expect(wins).toHaveLength(7);
  });
});

test("a flop hand against a range is quick", () => {
  const times: number[] = [];
  for (let i = 0; i < 12; i++) {
    const start = performance.now();
    const result = equity({ hand: "AcKd", range: TYPICAL_RANGE, board: "Jh Tc 5h" });
    times.push(performance.now() - start);
    expect(result.exact).toBe(true);
  }
  const best = Math.min(...times);
  console.log(
    `flop, hand against ${liveCombos(TYPICAL_RANGE).length} combos, exact: ${best.toFixed(1)} ms`,
  );
  expect(best).toBeLessThan(100);
});

import { describe, expect, test } from "bun:test";
import { bestHigh, cards, seededRandom, shuffledDeck } from "@home-game/dealer";
import { cardId } from "../../src/poker/cards";
import { scoreIds } from "../../src/poker/evaluator";
import { handScore, scoreCategory } from "../../src/poker/index";

const sign = (n: number) => Math.sign(n);

describe("the fast evaluator", () => {
  test("orders 40,000 pairs of random hands as the dealer does", () => {
    const random = seededRandom(7);
    for (let i = 0; i < 40_000; i++) {
      const size = 5 + (i % 3);
      const deck = shuffledDeck(random);
      // Half share a board, so near-misses and ties come up.
      const shared = i % 2 === 0 ? size - 2 : 0;
      const board = deck.slice(0, shared);
      const a = [...board, ...deck.slice(10, 10 + size - shared)];
      const b = [...board, ...deck.slice(20, 20 + size - shared)];
      const ours = sign(scoreIds(a.map(cardId)) - scoreIds(b.map(cardId)));
      const dealers = sign(bestHigh(a).score - bestHigh(b).score);
      if (ours !== dealers) throw new Error(`${a.join(" ")} against ${b.join(" ")}`);
    }
  });

  test("gives equal hands equal scores: 7,462 strengths over every five-card hand", () => {
    const seen = new Set<number>();
    const ids = [0, 0, 0, 0, 0];
    for (let a = 4; a < 52; a++) {
      for (let b = 3; b < a; b++) {
        for (let c = 2; c < b; c++) {
          for (let d = 1; d < c; d++) {
            for (let e = 0; e < d; e++) {
              ids[0] = a;
              ids[1] = b;
              ids[2] = c;
              ids[3] = d;
              ids[4] = e;
              seen.add(scoreIds(ids));
            }
          }
        }
      }
    }
    expect(seen.size).toBe(7462);
  });

  test.each([
    ["As 2d 3h 4c 5s Kd Kh", "straight"],
    ["As Kd Qh Jc 9s 9d 9h", "trips"],
    ["As Ad Ah Kc Kd Kh 2s", "full-house"],
    ["As Ad Kh Kc Qd Qh 2s", "two-pair"],
    ["2h 3h 4h 5h 6h 7d 8d", "straight-flush"],
    ["Ah 2h 3h 4h 5h Kh Kd", "straight-flush"],
    ["2h 9h 4h 5h 6h 7d 8d", "flush"],
    ["2h 2d 2s 2c 6h 6d 6s", "quads"],
    ["Qh Kd As 2c 3h 7d 8d", "high-card"],
  ] as const)("%s is %s", (hand, category) => {
    expect(scoreCategory(handScore(hand))).toBe(category);
  });

  test("three pairs plays the best kicker, not the third pair", () => {
    expect(handScore("As Ad Kh Kc Qd Qh 2s")).toBe(handScore("As Ad Kh Kc Qd 7h 2s"));
    expect(handScore("As Ad 5h 5c 4d 4h Ks")).toBe(handScore("As Ad 5h 5c Kd 7h 2s"));
  });

  test("refuses what isn't a hand", () => {
    expect(() => handScore("Ah Kh")).toThrow("5 to 7");
    expect(() => handScore("Ah Ah Kh Qh Jh")).toThrow("twice");
    expect(() => handScore("Ah Xh Kh Qh Jh")).toThrow();
  });

  test("scores at least three million hands a second", () => {
    const random = seededRandom(3);
    const hands = Array.from({ length: 500 }, () => shuffledDeck(random).slice(0, 7).map(cardId));
    let best = 0;
    let sum = 0;
    for (let round = 0; round < 5; round++) {
      const start = performance.now();
      for (let i = 0; i < 200_000; i++) sum += scoreIds(hands[i % 500] as number[]) & 1;
      best = Math.max(best, 200_000 / (performance.now() - start) / 1000);
    }
    expect(sum).toBeGreaterThan(0);
    console.log(`evaluator: ${best.toFixed(1)} million hands a second`);
    // Set low enough to hold on a busy machine.
    expect(best).toBeGreaterThan(3);
  });
});

test("cards read the same as text or a list", () => {
  expect(handScore(cards("Ah Kh Qh Jh Th"))).toBe(handScore("AhKhQhJhTh"));
});

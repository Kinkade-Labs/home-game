import { describe, expect, test } from "bun:test";
import { seededRandom, shuffledDeck } from "@home-game/dealer";
import { boardTable, indexOf, PART } from "../../src/bots/board";
import { readHand } from "../../src/poker";
import type { MadeKind } from "../../src/poker/types";

const PARTS: Record<MadeKind, readonly number[]> = {
  "straight-flush": [PART.fullHouse],
  quads: [PART.fullHouse],
  "full-house": [PART.fullHouse],
  "nut-flush": [PART.flush],
  flush: [PART.flush],
  straight: [PART.straight],
  "top-set": [PART.trips],
  "middle-set": [PART.trips],
  "bottom-set": [PART.trips],
  trips: [PART.trips],
  "two-pair": [PART.twoPair],
  overpair: [PART.bigPair],
  "top-pair": [PART.topPair, PART.bigPair],
  "middle-pocket-pair": [PART.middlePair, PART.weakPair],
  "second-pair": [PART.middlePair],
  "third-pair": [PART.weakPair],
  "low-pair": [PART.weakPair],
  "under-pair": [PART.weakPair, PART.middlePair],
  "board-quads-only": [PART.air, PART.aceHigh, PART.fullHouse],
  "board-trips-only": [PART.air, PART.aceHigh],
  "board-two-pair-only": [PART.air, PART.aceHigh],
  "board-pair-only": [PART.air, PART.aceHigh],
  "plays-board": [PART.air, PART.aceHigh],
  "ace-high": [PART.aceHigh],
  "high-card": [PART.air],
  "pocket-pair": [],
  unpaired: [],
};

describe("the quick reading of a hand agrees with the full one", () => {
  test("on random boards", () => {
    const random = seededRandom(5);
    let odd = 0;
    const n = 1500;
    for (let k = 0; k < n; k++) {
      const deck = shuffledDeck(random);
      const board = deck.slice(0, 3 + (k % 3));
      const hole = deck.slice(10, 12);
      const table = boardTable(board);
      const i = indexOf(hole);
      const full = readHand(hole, board);
      const where = `${hole.join("")} on ${board.join(" ")}: ${full.made.kind} vs ${table.part[i]}`;
      if (!PARTS[full.made.kind].includes(table.part[i] as number)) {
        odd++;
        console.log(where);
      }
      const others = board.length === 3 ? 1081 : board.length === 4 ? 1035 : 990;
      // The quick table ranks against every hand on the board, the full one against every hand
      // that doesn't share your cards, so they differ a little.
      expect(Math.abs((table.beaten[i] as number) - full.beatenBy / others)).toBeLessThan(0.06);
      if (full.beatenBy === 0 && full.tiedWith === 0)
        expect(table.strength[i]).toBeGreaterThan(0.95);

      const has = (kind: string) => full.draws.some((d) => d.kind === kind);
      if (has("nut-flush-draw")) expect(table.flushDraw[i]).toBe(2);
      if ((table.flushDraw[i] as number) > 0)
        expect(has("nut-flush-draw") || has("flush-draw")).toBe(true);
      if (has("open-ender") || has("double-gutshot"))
        expect(table.straightOuts[i]).toBeGreaterThanOrEqual(2);
    }
    expect(odd).toBe(0);
  });
});

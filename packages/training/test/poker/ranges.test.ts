import { describe, expect, test } from "bun:test";
import { freshDeck, randomBelow, seededRandom } from "@home-game/dealer";
import {
  comboKey,
  countCombos,
  HAND_NAMES,
  handName,
  liveCombos,
  parseRange,
  rangeCells,
  rangeFromCells,
  rangeNotation,
  rangePercent,
} from "../../src/poker/index";

const names = (notation: string) =>
  Object.entries(rangeCells(notation))
    .filter(([, weight]) => weight > 0)
    .map(([name]) => name)
    .sort()
    .join(" ");

describe("reading notation", () => {
  test.each([
    ["TT+", "AA JJ KK QQ TT"],
    ["99-77", "77 88 99"],
    ["77-99", "77 88 99"],
    ["A5s-A2s", "A2s A3s A4s A5s"],
    ["KQo", "KQo"],
    ["AK", "AKo AKs"],
    ["ATs+", "AJs AKs AQs ATs"],
    ["K9+", "K9o K9s KJo KJs KQo KQs KTo KTs"],
    ["AKs+", "AKs"],
    ["T9s-76s", "76s 87s 98s T9s"],
    ["J9s-86s", "86s 97s J9s T8s"],
    ["AhKh", "AKs"],
    ["QQ+, AK", "AA AKo AKs KK QQ"],
    ["QQ+ AK", "AA AKo AKs KK QQ"],
    ["A5s - A3s , 22", "22 A3s A4s A5s"],
  ])("%s", (notation, expected) => {
    expect(names(notation)).toBe(expected);
  });

  test("combos: 6 for a pair, 4 suited, 12 offsuit, 16 for both, 1,326 in all", () => {
    expect(countCombos("77")).toBe(6);
    expect(countCombos("AKs")).toBe(4);
    expect(countCombos("AKo")).toBe(12);
    expect(countCombos("AK")).toBe(16);
    expect(countCombos("AhKh")).toBe(1);
    expect(countCombos("KhAh")).toBe(1);
    expect(countCombos("any")).toBe(1326);
    expect(countCombos("")).toBe(0);
    expect(rangePercent("any")).toBe(1);
    expect(rangePercent("22+")).toBeCloseTo(78 / 1326, 10);
  });

  test("weights, and later tokens win", () => {
    expect(countCombos("76s:0.5")).toBe(2);
    expect(countCombos("TT+, TT:0.5")).toBe(27);
    expect(countCombos("TT:0.5, TT+")).toBe(30);
    expect(countCombos("AK, AhKh:0")).toBe(15);
    expect(rangeCells("AhKh").AKs).toBe(0.25);
    expect(countCombos("AA:0.1, KK:0.1, QQ:0.1")).toBe(1.8);
  });

  test.each([
    ["TT+, KAs", "KAs", "higher card first"],
    ["TTs", "TTs", "never suited"],
    ["A5s-A2o", "A5s-A2o", "both ends"],
    ["A5s-K2s", "A5s-K2s", "keeps the first card"],
    ["AA, 1Ts", "1Ts", "looks like"],
    ["76s:2", "76s:2", "between 0 and 1"],
    ["76s:x", "76s:x", "between 0 and 1"],
    ["76s:", "76s:", "looks like 76s:0.5"],
    ["AhAh", "AhAh", "same card"],
    ["Ah Kh", "Ah", "looks like"],
    ["AA-KK-QQ", "AA-KK-QQ", "two ends"],
    ["KQs+", "KQs+", "T9s-76s"],
  ])("%s names the bad token", (notation, token, why) => {
    const read = () => parseRange(notation);
    expect(read).toThrow(`"${token}"`);
    expect(read).toThrow(why);
  });
});

describe("blockers", () => {
  test.each([
    // The three counts everyone should know, with every number of cards gone.
    ["KK", "", 6],
    ["KK", "Kh", 3],
    ["KK", "Kh Kd", 1],
    ["KK", "Kh Kd Kc", 0],
    ["AKs", "", 4],
    ["AKs", "Ah", 3],
    ["AKs", "Ah Kh", 3],
    ["AKs", "Ah Kd", 2],
    ["AKo", "", 12],
    ["AKo", "Ah", 9],
    ["AKo", "Ah Kh", 6],
    ["AKo", "Ah Kd", 7],
    ["AK", "", 16],
    ["AK", "Ah", 12],
    ["AK", "Ah Kh", 9],
    ["AK", "Ah Kd", 9],
    ["AK", "Ah Ad", 8],
    ["QQ+, AK", "Ac Kc", 21],
    ["QQ+", "Ac Kc", 12],
  ])("%s without %s is %d", (range, dead, combos) => {
    expect(countCombos(range, dead)).toBe(combos);
    expect(liveCombos(range, dead)).toHaveLength(combos);
  });
});

describe("the grid", () => {
  test("169 hands in order: suited above the diagonal, offsuit below", () => {
    expect(HAND_NAMES).toHaveLength(169);
    expect(new Set(HAND_NAMES).size).toBe(169);
    expect(HAND_NAMES.slice(0, 3)).toEqual(["AA", "AKs", "AQs"]);
    expect(HAND_NAMES.slice(13, 16)).toEqual(["AKo", "KK", "KQs"]);
    expect(HAND_NAMES[168]).toBe("22");
    expect(HAND_NAMES[12]).toBe("A2s");
    expect(HAND_NAMES[156]).toBe("A2o");
  });

  test("names", () => {
    expect(handName("KhAh")).toBe("AKs");
    expect(handName("Td Kc")).toBe("KTo");
    expect(handName(["7h", "7s"])).toBe("77");
    expect(comboKey("KhAh")).toBe("AhKh");
    expect(comboKey("7h7s")).toBe("7s7h");
  });

  test("cells go there and back", () => {
    const cells = { AA: 1, AKs: 0.5, "72o": 0.25 };
    expect(countCombos(rangeFromCells(cells))).toBe(6 + 2 + 3);
    expect(rangeCells(rangeFromCells(cells)).AKs).toBe(0.5);
    expect(() => rangeFromCells({ KAs: 1 })).toThrow("KAs");
  });
});

describe("writing notation", () => {
  test.each([
    ["AA, KK, QQ, JJ, TT", "TT+"],
    ["AA", "AA"],
    ["99, 88, 77", "99-77"],
    ["AKs, AQs, AJs, ATs", "ATs+"],
    ["AKs, AKo", "AK"],
    ["ATs+, ATo+", "AT+"],
    ["A5s, A4s, A3s, A2s", "A5s-A2s"],
    ["T9s, 98s, 87s, 76s", "T9s-76s"],
    ["98s, 87s", "98s, 87s"],
    ["76s:0.5, AA", "AA, 76s:0.5"],
    ["AhKh, AdKd:0.5", "AhKh, AdKd:0.5"],
    ["KQs", "KQs"],
    ["", ""],
  ])("%s becomes %s", (from, to) => {
    expect(rangeNotation(from)).toBe(to);
  });

  test("any range survives being written and read back", () => {
    const random = seededRandom(11);
    const deck = freshDeck();
    for (let i = 0; i < 300; i++) {
      const cells: Record<string, number> = {};
      const density = 1 + randomBelow(random, 9);
      for (const name of HAND_NAMES) {
        if (randomBelow(random, 10) < density) {
          cells[name] = [1, 1, 1, 0.5, 0.25][randomBelow(random, 5)] as number;
        }
      }
      let notation = rangeNotation(rangeFromCells(cells));
      if (i % 3 === 0) {
        const a = randomBelow(random, 52);
        const b = (a + 1 + randomBelow(random, 51)) % 52;
        notation = rangeNotation(`${notation}, ${deck[a]}${deck[b]}:0.75`);
      }
      const again = parseRange(notation);
      expect(rangeNotation(again)).toBe(notation);
      if (i % 3 !== 0) expect(again).toEqual(rangeFromCells(cells));
    }
  });
});

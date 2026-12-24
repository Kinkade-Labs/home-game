import { describe, expect, test } from "bun:test";
import { bestHigh, combinations, freshDeck, seededRandom, shuffledDeck } from "@home-game/dealer";
import { type DrawKind, type MadeKind, readHand } from "../../src/poker/index";

/** hole, board, kind, label */
const HANDS: [string, string, MadeKind, string][] = [
  // One pair, and which one.
  ["Kc Td", "Kh 7d 2c", "top-pair", "top pair, ten kicker"],
  ["Ac Kd", "Kh 7d 2c", "top-pair", "top pair, top kicker"],
  // On an ace-high board the king is the best kicker there is.
  ["Ac Kd", "Ah 7d 2c", "top-pair", "top pair, top kicker"],
  ["Ac Qd", "Ah 7d 2c", "top-pair", "top pair, queen kicker"],
  ["Ac 7s", "Kh 7d 2c", "second-pair", "second pair, top kicker"],
  ["Qc 2s", "Kh 7d 2c", "third-pair", "bottom pair, queen kicker"],
  ["Qc 5s", "Kh 7d 5h 2c", "third-pair", "third pair, queen kicker"],
  ["Qc 2s", "Kh 7d 5h 3c 2d", "low-pair", "bottom pair, queen kicker"],
  // Pocket pairs.
  ["Ac Ad", "Kh 7d 2c", "overpair", "overpair, pocket aces"],
  ["Qc Qd", "Kh 7d 2c", "middle-pocket-pair", "pocket queens, under the king"],
  ["3c 3d", "Kh 7d 4c", "under-pair", "under-pair, pocket threes"],
  // Sets, and trips, which aren't sets.
  ["Kc Kd", "Kh 7d 2c", "top-set", "top set, kings"],
  ["7c 7h", "Kh 7d 2c", "middle-set", "middle set, sevens"],
  ["2h 2d", "Kh 7d 2c", "bottom-set", "bottom set, deuces"],
  ["Ac 7h", "Kh 7d 7c", "trips", "trip sevens, top kicker"],
  ["8c 7h", "Kh 7d 7c", "trips", "trip sevens, eight kicker"],
  ["3c 7h", "Kh 7d 7c Qs 9d", "trips", "trip sevens, kicker doesn't play"],
  // Two pair that's really yours.
  ["Kc 7c", "Kh 7d 2c", "two-pair", "top two pair, kings and sevens"],
  ["7c 2d", "Kh 7d 2c", "two-pair", "bottom two pair, sevens and deuces"],
  ["Kc 2d", "Kh 7d 2c", "two-pair", "two pair, kings and deuces"],
  // The board's pair doesn't make it two pair to you.
  ["Ac Qd", "Qh 7d 7c", "top-pair", "top pair, top kicker"],
  ["Kc Kd", "Qh Qd 5c", "overpair", "overpair, pocket kings"],
  ["Jc Jd", "Qh Qd 5c", "middle-pocket-pair", "pocket jacks, under the queen"],
  ["Ac Kd", "Qh 7d 7c", "board-pair-only", "just the board's pair of sevens, ace high"],
  ["Ac Kd", "7h 7d 7c", "board-trips-only", "just the board's trip sevens, top kicker"],
  ["Ac Jd", "Kh Kd 7c 7s", "board-two-pair-only", "just the board's two pair, top kicker"],
  // Counterfeited: a pair of yours the board has made worthless.
  ["Ac 2d", "Ah 7d 2c 7s 9h", "top-pair", "top pair, other pair counterfeited"],
  [
    "3c 3d",
    "Kh Kd 7c 7s",
    "board-two-pair-only",
    "just the board's kings and sevens (counterfeited), three kicker",
  ],
  ["3c 3d", "Kh Kd 7c 7s Qd", "plays-board", "playing the board: kings and sevens"],
  // Straights: yours, the nuts, and the board's.
  ["6c 5d", "4h 3s 2d", "straight", "the nut straight, six high"],
  ["Ac 5d", "4h 3s 2d", "straight", "five-high straight"],
  ["Jc 2d", "9h 8d 7c 6s Td", "straight", "jack-high straight"],
  ["Qc Jd", "9h 8d 7c 6s Td", "straight", "the nut straight, queen high"],
  ["Ac Kd", "9h 8d 7c 6s Td", "plays-board", "playing the board: a ten-high straight"],
  // Flushes.
  ["Ac 3c", "Kc 8c 5c", "nut-flush", "the nut flush"],
  ["Qc 3c", "Kc 8c 5c", "flush", "second-nut flush, with the queen"],
  ["7c 3c", "Kc 8c 5c", "flush", "flush, with the seven"],
  ["Tc 3c", "9c 8c 5c", "flush", "ten-high flush"],
  // The ace and king are out there, so the queen is the best card left.
  ["Qc 3d", "Ac 8c 5c Kc", "nut-flush", "the nut flush"],
  ["9h 9d", "Ah Kh 7h 4h", "flush", "flush, with the nine"],
  ["Ks 5d", "Ah 9h 4h 2h", "high-card", "king high"],
  ["3c 2d", "Ah Kh 9h 7h 4h", "plays-board", "playing the board: an ace-high flush"],
  ["2h 3d", "Ah Kh 9h 7h 4h", "plays-board", "playing the board: an ace-high flush"],
  ["5h 3d", "Ah Kh 9h 7h 4h", "flush", "flush, with the five"],
  // Full houses and up.
  ["Kc 7c", "Kh 7d 2c 7h", "full-house", "full house, sevens full of kings"],
  ["Kc Kd", "7h 7d 7c 2s", "full-house", "full house, sevens full of kings"],
  ["9c 9d", "9h 9s 2c", "quads", "quad nines"],
  ["Ac 2d", "9h 9s 9d 9c", "board-quads-only", "the board's four nines, ace kicker"],
  ["9h 8h", "7h 6h 5h", "straight-flush", "nine-high straight flush"],
  ["Ah Kh", "Qh Jh Th", "straight-flush", "a royal flush"],
  // Nothing.
  ["Ac Qd", "Kh 7d 2c", "ace-high", "ace high"],
  ["Jc 8d", "Kh 9d 4c", "high-card", "jack high"],
  // No board.
  ["9c 9d", "", "pocket-pair", "pocket nines"],
  ["Kh Ah", "", "unpaired", "ace-king suited"],
];

describe("what you've got", () => {
  test.each(HANDS)("%s on %s", (hole, board, kind, label) => {
    const { made } = readHand(hole, board);
    expect(made.kind).toBe(kind);
    expect(made.label).toBe(label);
    expect(readHand([...hole.split(" ")].reverse(), board).made).toEqual(made);
  });

  test("kickers: which, and whether it plays", () => {
    expect(readHand("Kc Td", "Kh 7d 2c").made).toMatchObject({
      rank: 13,
      kicker: 10,
      kickerPlays: true,
    });
    // K K Q J T beats the four every time.
    expect(readHand("Kc 4d", "Kh Qd Jc Ts 2h").made).toMatchObject({
      kicker: 4,
      kickerPlays: false,
    });
    expect(readHand("Ac 6d", "Ah Kd Kc 9s 2h").made).toMatchObject({
      kicker: 6,
      kickerPlays: false,
    });
    expect(readHand("Ac Qd", "Ah Kd Kc 9s 2h").made).toMatchObject({
      kicker: 12,
      kickerPlays: true,
    });
  });

  test("counterfeited", () => {
    expect(readHand("Ac 2d", "Ah 7d 2c 7s 9h").made.counterfeited).toBe(true);
    expect(readHand("3c 3d", "Kh Kd 7c 7s").made.counterfeited).toBe(true);
    expect(readHand("Kc 7c", "Kh 7d 2c 2s").made).toMatchObject({
      kind: "two-pair",
      counterfeited: false,
    });
    expect(readHand("9c 9d", "Kh Kd 7c 7s").made).toMatchObject({
      kind: "middle-pocket-pair",
      counterfeited: false,
    });
  });

  test("how many of your cards are in it", () => {
    expect(readHand("Jc 2d", "9h 8d 7c 6s Td").made.holeCardsUsed).toBe(1);
    expect(readHand("Ac Kd", "9h 8d 7c 6s Td").made.holeCardsUsed).toBe(0);
    expect(readHand("Qc Jd", "9h 8d 7c 6s Td").made.holeCardsUsed).toBe(2);
    expect(readHand("Qc 3d", "Ac 8c 5c Kc").made.holeCardsUsed).toBe(1);
  });
});

describe("draws", () => {
  const DRAWS: [string, string, DrawKind[], number][] = [
    ["Ah 5h", "Jh Th 4c", ["nut-flush-draw", "overcard", "backdoor-straight-draw"], 9],
    ["9h 5h", "Jh Th 4c", ["flush-draw"], 9],
    ["9d 8d", "Jh Th 4c", ["open-ender"], 8],
    ["Ac Kd", "Jh Th 4c", ["gutshot", "overcards"], 4],
    ["Ah Kh", "Jh Th 4c", ["nut-flush-draw", "gutshot", "overcards"], 12],
    ["7h 6h", "9h 8c 2h", ["flush-draw", "open-ender"], 15],
    // Already there, so nothing to draw to.
    ["Jc 7d", "Ts 9h 8c", [], 0],
    // Two different cards, each filling a different gap.
    ["8c 6d", "Ts 7c 4h", ["double-gutshot"], 8],
    ["Qc Jd", "Ac Ts 8h", ["double-gutshot"], 8],
    // The wheel and broadway ends only go one way.
    ["Ac 3d", "4h 5s 9c", ["gutshot", "overcard"], 4],
    ["Ac Kd", "Qh Js 4c", ["gutshot", "overcards"], 4],
    // One card of yours on a board with three of the suit.
    ["Ah Kd", "Qh 7h 2h", ["nut-flush-draw", "overcards", "backdoor-straight-draw"], 9],
    ["Jh 3d", "Kh 7h 2h", ["flush-draw"], 9],
    // One heart in hand, four on the board: that's a flush, not a draw.
    ["Ah Kd", "Qh 7h 2h 9h", [], 0],
    // No heart: nothing to draw to but a straight card, and there isn't one.
    ["As Kd", "Qh 7h 2h 9h", ["overcards"], 0],
    // Four to a straight on the board, and only the ten is ours to use: a nine makes ten high.
    ["Tc 2d", "8h 7s 6d 5c", ["gutshot", "overcard"], 4],
    // Pairs can draw too.
    ["Jc Td", "Ts 9h 8c", ["open-ender"], 8],
    ["9c 9d", "8s 7h 6c", ["open-ender"], 8],
    // Backdoors are flop only.
    ["Ah Qh", "Kh 7d 2c", ["overcard", "backdoor-flush-draw", "backdoor-straight-draw"], 0],
    ["Ah Qh", "Kh 7d 2c 3s", ["overcard"], 0],
    ["8h 6d", "7c 2s Kd", ["backdoor-straight-draw"], 0],
  ];

  test.each(DRAWS)("%s on %s", (hole, board, kinds, outs) => {
    const reading = readHand(hole, board);
    expect(reading.draws.map(({ kind }) => kind)).toEqual(kinds);
    expect(reading.outs).toHaveLength(outs);
  });

  test("the outs are the cards themselves", () => {
    expect(readHand("Ac Kd", "Jh Th 4c").draws[0]?.outs.sort()).toEqual(["Qc", "Qd", "Qh", "Qs"]);
    expect(readHand("9d 8d", "Jh Th 4c").outs.sort()).toEqual([
      "7c",
      "7d",
      "7h",
      "7s",
      "Qc",
      "Qd",
      "Qh",
      "Qs",
    ]);
  });

  test("what each card makes, each card once", () => {
    const { outGroups } = readHand("Ah Kh", "Jh Th 4c");
    expect(outGroups.map(({ makes, cards }) => [makes, cards.length])).toEqual([
      ["straight-flush", 1],
      ["flush", 8],
      ["straight", 3],
      ["pair", 6],
    ]);
    const set = readHand("7c 7h", "Kh 7d 2c").outGroups;
    expect(set.map(({ makes, cards }) => [makes, cards.length])).toEqual([
      ["quads", 1],
      ["full-house", 6],
    ]);
    const topPair = readHand("Kc Td", "Kh 7d 2c").outGroups;
    expect(topPair.map(({ makes, cards }) => [makes, cards.length])).toEqual([
      ["trips", 2],
      ["two-pair", 3],
    ]);
    const under = readHand("5s 5h", "Kh 7d 2c").outGroups;
    expect(under.map(({ makes, cards }) => [makes, cards.length])).toEqual([["set", 2]]);
  });

  test("none on the river", () => {
    const { draws, outs, outGroups } = readHand("Ah 5h", "Jh Th 4c 2s 9d");
    expect([draws, outs, outGroups]).toEqual([[], [], []]);
  });

  test("in one line", () => {
    expect(readHand("7h 6h", "9h 8c 2h").summary).toBe(
      "seven high, with a flush draw and an open-ended straight draw",
    );
    expect(readHand("Kh Td", "Kc 7h 2h 4h").summary).toBe(
      "top pair, ten kicker, with a one-card flush draw",
    );
  });
});

describe("the nuts", () => {
  test.each([
    ["Kc Kd", "Kh 7d 2c", true],
    ["7c 7h", "Kh 7d 2c", false],
    ["Jh Tc", "9h 8d 7c", true],
    ["Ac 3c", "Kc 8c 5c", true],
    // A pair on the board and the nut flush is only the nut flush.
    ["Ac 3c", "Kc 8c 5c 8d", false],
    // The ace of hearts is the nuts until three of them are close enough for a straight flush.
    ["Ah Kd", "Qh Jh 7h 2h", true],
    ["Ah Kd", "Qh Jh Th 2h", false],
    // The ten and nine of hearts make one.
    ["Ah 3d", "Qh Jh 8h 2s", false],
    ["Ac Kd", "As Ks Qs Js Ts", true],
    ["7s 7d", "Kh Kd Ks 7c 7h", false],
    ["7s Kc", "Kh Kd Ks 7c 7h", true],
  ])("%s on %s: %p", (hole, board, isNuts) => {
    const reading = readHand(hole, board);
    expect(reading.isNuts).toBe(isNuts);
    expect(reading.nutRank === 1).toBe(isNuts);
  });

  test("top pair, top kicker on a dry board: what beats it, counted", () => {
    // Aces 3; sets of kings 1... held cards count: K-K 1, 7-7 3, 2-2 3; K-7 6, K-2 6, 7-2 9.
    expect(readHand("Ac Kd", "Kh 7d 2c")).toMatchObject({ beatenBy: 31, nutRank: 8 });
    // The other ways to hold A-K: 3 aces, 2 kings.
    expect(readHand("Ac Kd", "Kh 7d 2c").tiedWith).toBe(6);
  });

  test("agrees with the dealer on who beats whom, on random boards", () => {
    const random = seededRandom(5);
    for (let i = 0; i < 12; i++) {
      const deck = shuffledDeck(random);
      const hole = deck.slice(0, 2);
      const board = deck.slice(2, 5 + (i % 3));
      const mine = bestHigh([...hole, ...board]).score;
      const left = freshDeck().filter((card) => !hole.includes(card) && !board.includes(card));
      let [beats, ties] = [0, 0];
      for (const other of combinations(left, 2)) {
        const theirs = bestHigh([...other, ...board]).score;
        if (theirs > mine) beats++;
        else if (theirs === mine) ties++;
      }
      expect(readHand(hole, board)).toMatchObject({ beatenBy: beats, tiedWith: ties });
    }
  });
});

test("refuses cards that can't be", () => {
  expect(() => readHand("Ah Ah", "Kh 7d 2c")).toThrow("twice");
  expect(() => readHand("Ah Kd", "Ah 7d 2c")).toThrow("twice");
  expect(() => readHand("Ah Kd", "Kh 7d")).toThrow("3, 4 or 5");
});

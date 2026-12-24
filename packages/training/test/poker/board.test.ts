import { describe, expect, test } from "bun:test";
import { boardTexture, cardsThatChange, strengthBucket } from "../../src/poker/index";

describe("what a board is", () => {
  test.each([
    ["Kh 7d 2c", "rainbow", "unpaired", "disconnected"],
    ["Kh 7h 2c", "two-tone", "unpaired", "disconnected"],
    ["Jc 9c 5c", "monotone", "unpaired", "semi-connected"],
    ["Qh Qd 7h", "two-tone", "paired", "disconnected"],
    ["7h 7d 7c", "rainbow", "trips", "disconnected"],
    ["9h 8h 7c", "two-tone", "unpaired", "connected"],
    ["Kh Td 5s", "rainbow", "unpaired", "semi-connected"],
    ["Ah 5d 4c", "rainbow", "unpaired", "connected"],
    ["Jc 9c 5c 2d", "three-flush", "unpaired", "semi-connected"],
    ["Jc 9c 5c 2c", "four-flush", "unpaired", "semi-connected"],
    ["Ts 9s 8s 7s 6s", "five-flush", "unpaired", "connected"],
    ["Ts Td 8c 8h", "rainbow", "two-pair", "semi-connected"],
    ["Kh Kd Ks 7c 7d", "two-tone", "full-house", "disconnected"],
    ["Kh Kd Ks Kc 7d", "two-tone", "quads", "disconnected"],
  ] as const)("%s", (board, suits, paired, connected) => {
    expect(boardTexture(board)).toMatchObject({ suits, paired, connected });
  });

  test("the straights that are there", () => {
    expect(boardTexture("9h 8h 7c").straightsPossible).toEqual(["JT", "T6", "65"]);
    expect(boardTexture("Kh Qd Js").straightsPossible).toEqual(["AT", "T9"]);
    expect(boardTexture("Kh Qd 9s").straightsPossible).toEqual(["JT"]);
    expect(boardTexture("Ah 5d 4c").straightsPossible).toEqual(["32"]);
    expect(boardTexture("Kh 7d 2c").straightsPossible).toEqual([]);
    // Four in a row: any five or ten, and J-T is better still.
    expect(boardTexture("9h 8h 7c 6s").straightsPossible).toEqual(["JT", "Tx", "5x"]);
  });

  test("the nuts, and every way to have them", () => {
    expect(boardTexture("Kh 7d 2c").nuts).toMatchObject({ label: "top set, kings" });
    expect(boardTexture("Kh 7d 2c").nuts.hands).toHaveLength(3);
    expect(boardTexture("9h 8d 7c").nuts.hands).toHaveLength(16);
    const flush = boardTexture("Kc 8c 5c").nuts;
    expect(flush.label).toBe("the nut flush");
    // The ace of clubs with the queen: the best five cards, so only one hand.
    expect(flush.hands).toEqual([["Ac", "Qc"]]);
    expect(boardTexture("Kh Kd 7c").nuts.label).toBe("quad kings");
    expect(boardTexture("As Ks Qs Js Ts").nuts.hands).toHaveLength(1081);
  });

  test("wet and dry, in the order anyone would put them", () => {
    const wet = (board: string) => boardTexture(board).wetness;
    expect(wet("Kh 7d 2c")).toBe(0);
    expect(wet("Kh 7d 2c")).toBeLessThan(wet("Kh 7h 2c"));
    expect(wet("Kh 7h 2c")).toBeLessThan(wet("Jh Th 4c"));
    expect(wet("Jh Th 4c")).toBeLessThan(wet("9h 8h 7c"));
    expect(wet("9h 8h 7c")).toBeLessThanOrEqual(wet("9h 8h 7h"));
    expect(wet("9h 9c 7h")).toBeLessThan(wet("9h 8c 7h"));
    // On the river two of a suit is nothing at all.
    expect(boardTexture("Kh 7h 2c 4d Js").wetness).toBeLessThan(wet("Kh 7h 2c 4d"));
    expect(boardTexture("Kh 7d 2c").wetnessLabel).toBe("dry");
    expect(boardTexture("9h 8h 7c").wetnessLabel).toBe("wet");
  });

  test("static and dynamic: how much the next card moves", () => {
    const moves = (board: string) => boardTexture(board).dynamic;
    expect(boardTexture("As 8h 3d").dynamicLabel).toBe("static");
    expect(boardTexture("Ks 7h 2d").dynamicLabel).toBe("static");
    expect(boardTexture("Th 9h 7d").dynamicLabel).toBe("dynamic");
    expect(boardTexture("Jh Th 4c").dynamicLabel).toBe("dynamic");
    expect(moves("Ks 7h 2d")).toBeLessThan(moves("Kh 7h 2d"));
    // Low and dry isn't static: any big card changes who's ahead.
    expect(moves("As 7h 2d")).toBeLessThan(moves("9s 5h 2d"));
    expect(moves("Kh 7d 2c 4s 9h")).toBe(0);
  });
});

describe("the next card", () => {
  test("every card, biggest change first", () => {
    const cards = cardsThatChange("Kh 7d 2c");
    expect(cards).toHaveLength(49);
    const changes = cards.map(({ change }) => change);
    expect(changes).toEqual([...changes].sort((a, b) => b - a));
    expect(cards.slice(0, 4).map(({ card }) => card[0])).toEqual(["A", "A", "A", "A"]);
  });

  test("says why", () => {
    const why = (board: string, card: string) =>
      cardsThatChange(board).find((change) => change.card === card)?.why;
    expect(why("Jh Th 4c", "2h")).toEqual(["the flush gets there"]);
    expect(why("Jh Th 4c", "4d")).toEqual(["pairs the four"]);
    expect(why("Jh Th 4c", "2s")).toEqual(["changes little"]);
    expect(why("Jh Th 4c", "Kd")).toEqual(["a king over the board", "straights become possible"]);
    expect(why("9h 8d 7c", "6s")).toEqual(["four to a straight"]);
    expect(why("Jc 9c 5c", "2c")).toEqual(["four to a flush"]);
  });

  test("with a hand: what helps it and what hurts", () => {
    const cards = cardsThatChange("Jh Th 4c", "Ac Jd");
    expect(cards).toHaveLength(47);
    const of = (card: string) => cards.find((change) => change.card === card)?.hand;
    expect(of("Kd")).toMatchObject({ effect: "hurts", label: "second pair, top kicker" });
    expect(of("9h")?.effect).toBe("hurts");
    expect(of("2s")?.effect).toBe("neutral");
    const second = cardsThatChange("Kh 9d 4c", "Ac 9s");
    expect(second.find(({ card }) => card === "As")?.hand?.effect).toBe("helps");
  });
});

describe("how strong is it, by default", () => {
  test.each([
    ["7c 7h", "Kh 7d 2c", "stacks"],
    ["Ac Ad", "Kh 7d 2c", "stacks"],
    ["Ac Kd", "Kh 7d 2c", "thick"],
    ["Qc Qd", "Kh 7d 2c", "thin"],
    ["5s 5h", "Kh 7d 2c", "showdown"],
    ["9c 8c", "Kh 7d 2c", "air"],
    ["9d 8d", "Jh Th 4c", "draw"],
    // Two-thirds equity and still a draw: it hasn't made anything.
    ["Ah Kh", "Jh Th 4c", "draw"],
    ["9s 7s", "Jh Th 4c", "air"],
    ["Ac Ad", "Kh 7d 2c 5s 9h", "thick"],
    ["Kc 7c", "Kh 7d 2c 5s 7h", "stacks"],
    ["3c 3d", "Kh 7d 7c 5s Kd", "air"],
  ] as const)("%s on %s: %s", (hole, board, bucket) => {
    expect(strengthBucket(hole, board).bucket).toBe(bucket);
  });

  test("a different range, a different answer", () => {
    // Top pair, top kicker: fine against someone who plays everything, awful against a nit's raise.
    expect(strengthBucket("Ac Kd", "Kh 7d 2c", "any").bucket).toBe("stacks");
    const nit = strengthBucket("Ac Kd", "Kh 7d 2c", "KK, 77, 22, AA, K7s");
    expect(nit.bucket).toBe("air");
    expect(nit.inputs.vs).toBe("given");
    expect(nit.inputs.equity).toBeLessThan(0.2);
  });

  test("needs a board, and a range that's possible", () => {
    expect(() => strengthBucket("Ac Kd", "")).toThrow("deal a flop");
    expect(() => strengthBucket("Ac Ad", "As Ks 2h", "AhAs")).toThrow("no hands left");
  });
});

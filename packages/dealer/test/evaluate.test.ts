import { describe, expect, test } from "bun:test";
import { type Card, cards, freshDeck } from "../src/cards";
import {
  bestDeuceSeven,
  bestHigh,
  bestLow8,
  DEUCE_SEVEN_LOW,
  evaluateDeuceSeven5,
  evaluateHigh5,
  evaluateLow8,
  HOLDEM_HIGH,
  OMAHA_HIGH,
  OMAHA_LOW8,
  OWN_FIVE_HIGH,
  omahaHigh,
  omahaLow8,
} from "../src/evaluate";
import { CATEGORY_STEP } from "../src/evaluate/high";

const high = (text: string) => evaluateHigh5(cards(text));
const low = (text: string) => evaluateLow8(cards(text));
const d27 = (text: string) => evaluateDeuceSeven5(cards(text));

/** Calls `visit` with every five-card hand (one reused array). */
function everyHand(visit: (hand: Card[]) => void) {
  const deck = freshDeck();
  const hand: Card[] = ["", "", "", "", ""];
  for (let a = 0; a < 48; a++) {
    hand[0] = deck[a] as Card;
    for (let b = a + 1; b < 49; b++) {
      hand[1] = deck[b] as Card;
      for (let c = b + 1; c < 50; c++) {
        hand[2] = deck[c] as Card;
        for (let d = c + 1; d < 51; d++) {
          hand[3] = deck[d] as Card;
          for (let e = d + 1; e < 52; e++) {
            hand[4] = deck[e] as Card;
            visit(hand);
          }
        }
      }
    }
  }
}

describe("every five-card hand", () => {
  test("high: category counts and 7,462 distinct scores", () => {
    const hands = new Array(9).fill(0);
    const distinct = new Array(9).fill(0).map(() => new Set<number>());
    let royals = 0;
    let total = 0;
    everyHand((hand) => {
      const value = evaluateHigh5(hand);
      const category = Math.floor(value.score / CATEGORY_STEP);
      hands[category]++;
      distinct[category]?.add(value.score);
      if (value.name === "Royal flush") royals++;
      total++;
    });
    expect(total).toBe(2_598_960);
    expect(hands).toEqual([1_302_540, 1_098_240, 123_552, 54_912, 10_200, 5_108, 3_744, 624, 40]);
    expect(royals).toBe(4);
    expect(distinct.map((set) => set.size)).toEqual([1277, 2860, 858, 858, 10, 1277, 156, 156, 10]);
    expect(distinct.reduce((sum, set) => sum + set.size, 0)).toBe(7462);
  });

  test("low: 56 distinct eight-or-better lows; 2-7: 7,462 distinct scores", () => {
    const lows = new Set<number>();
    const lowNames = new Set<string>();
    let qualifying = 0;
    const deuceSeven = new Set<number>();
    let best27 = -1;
    let best27Hand: Card[] = [];
    everyHand((hand) => {
      const l = evaluateLow8(hand);
      if (l) {
        qualifying++;
        lows.add(l.score);
        lowNames.add(l.name);
      }
      const v = evaluateDeuceSeven5(hand);
      deuceSeven.add(v.score);
      if (v.score > best27) {
        best27 = v.score;
        best27Hand = v.cards;
      }
    });
    expect(lows.size).toBe(56);
    // 56 rank sets, each in 4^5 suits.
    expect(qualifying).toBe(56 * 1024);
    expect(lowNames.has("5-4 low")).toBe(true);
    expect(lowNames.has("8-7 low")).toBe(true);
    expect(deuceSeven.size).toBe(7462);
    expect(best27Hand.map((c) => c[0]).join("")).toBe("75432");
  });
});

describe("evaluateHigh5", () => {
  test("names and best-first cards", () => {
    expect(high("9h Kd 9s Kc Ks")).toEqual({
      score: expect.any(Number),
      name: "Full house, kings full of nines",
      cards: cards("Kd Kc Ks 9h 9s"),
    });
    expect(high("Ah 3d 5s 2c 4h")).toMatchObject({
      name: "Straight, five high",
      cards: cards("5s 4h 3d 2c Ah"),
    });
    expect(high("Ah Kh Qh Jh Th").name).toBe("Royal flush");
    expect(high("9c 8c 7c 6c 5c").name).toBe("Straight flush, nine high");
    expect(high("5c 4c 3c 2c Ac").name).toBe("Straight flush, five high");
    expect(high("7s 7h 7d 7c 2h").name).toBe("Four of a kind, sevens");
    expect(high("Ah 9h 6h 4h 2h").name).toBe("Flush, ace high");
    expect(high("Td 9s 8h 7c 6d").name).toBe("Straight, ten high");
    expect(high("4s 4h 4d Kc 2h").name).toBe("Three of a kind, fours");
    expect(high("Kc 9s Kh 9d 2c")).toMatchObject({
      name: "Two pair, kings and nines",
      cards: cards("Kc Kh 9s 9d 2c"),
    });
    expect(high("Js Jd 4h 9c 2s")).toMatchObject({
      name: "Pair of jacks",
      cards: cards("Js Jd 9c 4h 2s"),
    });
    expect(high("2s 2d 4h 9c Ks").name).toBe("Pair of deuces");
    expect(high("Ah 9d 6s 4c 2h")).toMatchObject({
      name: "High card, ace",
      cards: cards("Ah 9d 6s 4c 2h"),
    });
  });

  test("throws unless exactly five valid cards", () => {
    expect(() => evaluateHigh5(cards("Ah Kh Qh Jh"))).toThrow();
    expect(() => evaluateHigh5(cards("Ah Kh Qh Jh Th 9h"))).toThrow();
    expect(() => evaluateHigh5(["Ah", "Kh", "Qh", "Jh", "Xh"])).toThrow();
    expect(() => evaluateHigh5(["Ah", "Kh", "Qh", "Jh", "Tx"])).toThrow();
    expect(() => evaluateHigh5(["Ah", "Kh", "Qh", "Jh", "\u20ach"])).toThrow();
    expect(() => evaluateHigh5(["Ah", "Kh", "Qh", "Jh", "T\u20ac"])).toThrow();
  });

  test("comparisons", () => {
    const beats = (a: string, b: string) => expect(high(a).score).toBeGreaterThan(high(b).score);
    const ties = (a: string, b: string) => expect(high(a).score).toBe(high(b).score);
    beats("6s 5h 4d 3c 2h", "Ah 2d 3s 4c 5h"); // wheel is the lowest straight
    beats("Ah 2d 3s 4c 5h", "As Ad Ah Kc Qd"); // but beats trips
    beats("Ah 9h 6h 4h 2h", "Kd Qd Jd 9d 7d"); // ace-high flush over king-high
    beats("Ah 9h 6h 4h 3h", "Ad 9d 6d 4d 2d"); // flush down to the last card
    ties("Ah Kd 9s 5c 3h", "As Kc 9h 5d 3s"); // same ranks split
    beats("Kc Kd Ks 2h 2d", "Qc Qd Qs Ah Ad"); // full house by the trips
    beats("Kc Kd Ks 3h 3d", "Kh Kd Ks 2h 2d"); // then the pair
    beats("Kc Kd 9s 9h Qd", "Kh Ks 9c 9d Jd"); // two pair kicker
    beats("Kc Kd 9s 9h 2d", "Qh Qs Jc Jd Ad"); // top pair first
    beats("Kc Kd Ts Th 2d", "Kh Ks 9c 9d Ad"); // then second pair
    beats("Jc Jd As 3h 2d", "Js Jh Kc Qd Td"); // pair kicker
    ties("Jc Jd As 3h 2d", "Js Jh Ac 3d 2s");
    beats("7s 7h 7d 7c 3h", "7s 7h 7d 7c 2h");
    beats("9c 8c 7c 6c 5c", "As Ad Ah Ac Kd");
    beats("6c 5c 4c 3c 2c", "5d 4d 3d 2d Ad");
    beats("2s 2h 2d 2c 3h", "As Ah Ad Kc Kd");
  });
});

describe("bestHigh and Hold'em", () => {
  test("best of seven picks the right five", () => {
    const value = bestHigh(cards("2c 3c Ah Kh Qh Jh Th"));
    expect(value.name).toBe("Royal flush");
    expect(value.cards).toEqual(cards("Ah Kh Qh Jh Th"));
    expect(bestHigh(cards("7h 7d 7s 2c 2d 9h 9c"))).toMatchObject({
      name: "Full house, sevens full of nines",
      cards: cards("7h 7d 7s 9h 9c"),
    });
    expect(bestHigh(cards("Ah 2d 3s 4c 5h 6d Kc")).name).toBe("Straight, six high");
    expect(bestHigh(cards("Ah Kh 9h 2h 7c 3h 4h")).cards).toEqual(cards("Ah Kh 9h 4h 3h"));
  });

  test("the board plays and the pot splits", () => {
    const board = cards("As Ks Qd Jc Th");
    const a = HOLDEM_HIGH.best(cards("2c 3d"), board);
    const b = HOLDEM_HIGH.best(cards("4h 5h"), board);
    expect(a?.name).toBe("Straight, ace high");
    expect(a?.score).toBe(b?.score as number);
  });

  test("board quads: the kicker decides", () => {
    const board = cards("7s 7h 7d 7c 2h");
    const a = HOLDEM_HIGH.best(cards("Ah 3d"), board);
    const b = HOLDEM_HIGH.best(cards("Kh Qd"), board);
    expect(a?.name).toBe("Four of a kind, sevens");
    expect(a?.score).toBeGreaterThan(b?.score as number);
  });

  test("needs five cards", () => {
    expect(HOLDEM_HIGH.best(cards("Ah Kd"), cards("2c 3c"))).toBeNull();
    expect(HOLDEM_HIGH.best(cards("Ah Kd"), cards("2c 3c 4c"))?.name).toBe("High card, ace");
    expect(() => bestHigh(cards("Ah Kd 2c 3c"))).toThrow();
  });
});

describe("Omaha high", () => {
  test("exactly two from the hand", () => {
    // Four hearts in hand and one on the board is not a flush.
    const value = omahaHigh(cards("Ah Kh Qh Jh"), cards("2h 7c 8d 9s 3c"));
    expect(value?.name).toBe("High card, ace");
    // Two hearts in hand and three on board is.
    expect(omahaHigh(cards("Ah Kh 2c 3d"), cards("4h 7h 9h Ts Jc"))?.name).toBe("Flush, ace high");
  });

  test("exactly three from the board", () => {
    // A board flush with one heart in hand is no flush.
    expect(omahaHigh(cards("Ah 4c 5d 2s"), cards("3h 7h 9h Th Jh"))?.name).toBe("High card, ace");
    // Board quads don't give the player quads.
    expect(omahaHigh(cards("Ah Ad 3c 4d"), cards("7s 7h 7d 7c 2h"))?.name).toBe(
      "Full house, sevens full of aces",
    );
    // A board straight needs two hole cards to play.
    expect(omahaHigh(cards("2c 2d 3h 3s"), cards("9h Ts Jd Qc Kh"))?.name).toBe("Pair of threes");
  });

  test("four aces in hand", () => {
    expect(OMAHA_HIGH.best(cards("As Ah Ad Ac"), cards("Kc Kd 2h"))?.name).toBe(
      "Two pair, aces and kings",
    );
    expect(OMAHA_HIGH.best(cards("As Ah Ad Ac"), cards("Kc Kd Kh 2h 3h"))?.name).toBe(
      "Full house, kings full of aces",
    );
  });

  test("null without two hole cards and a three-card board", () => {
    expect(omahaHigh(cards("As Ah Ad Ac"), cards("Kc Kd"))).toBeNull();
    expect(omahaHigh(cards("As"), cards("Kc Kd 2h"))).toBeNull();
  });
});

describe("eight-or-better low", () => {
  test("qualifying and names", () => {
    expect(low("Ah 2d 3s 4c 5h")).toMatchObject({
      name: "5-4 low",
      cards: cards("5h 4c 3s 2d Ah"),
    });
    expect(low("8h 6d 4s 3c Ah")?.name).toBe("8-6 low");
    expect(low("7h 5d 4s 3c 2h")?.name).toBe("7-5 low");
    expect(low("9h 5d 4s 3c 2h")).toBeNull();
    expect(low("8h 5d 4s 3c 3h")).toBeNull();
    expect(low("Kh 5d 4s 3c 2h")).toBeNull();
    // Straights and flushes don't count against.
    expect(low("6h 5h 4h 3h 2h")?.name).toBe("6-5 low");
  });

  test("ordering: highest card first, then the next", () => {
    const beats = (a: string, b: string) =>
      expect(low(a)?.score as number).toBeGreaterThan(low(b)?.score as number);
    beats("Ah 2d 3s 4c 5h", "Ah 2d 3s 4c 6h");
    beats("7h 6d 4s 3c 2h", "8h 4d 3s 2c Ah");
    beats("8h 6d 5s 4c 3h", "8h 7d 3s 2c Ah");
    beats("8h 6d 4s 3c 2h", "8h 6d 5s 2c Ah");
    beats("8h 6d 5s 4c 3h", "8h 7d 6s 5c 4h");
    expect(low("Ah 2d 3s 4c 5h")?.score).toBe(low("As 2h 3c 4d 5s")?.score as number);
  });

  test("best of seven", () => {
    expect(bestLow8(cards("Ah 2d Ks Kc 8h 7d 3c"))?.name).toBe("8-7 low");
    expect(bestLow8(cards("Ah 2d 3s 4c 9h Td 6c"))?.name).toBe("6-4 low");
    expect(bestLow8(cards("Ah 2d 3s Kc 9h Td 6c"))).toBeNull();
  });

  test("Omaha low", () => {
    // A-2 in hand on a 3-4-5 board is the wheel.
    expect(omahaLow8(cards("Ah 2d Kc Ks"), cards("3s 4c 5h Qd Jd"))?.name).toBe("5-4 low");
    // Counterfeited: the board pairs the deuce, and there is no third low board card to use.
    expect(omahaLow8(cards("Ah 2d Kc Ks"), cards("2s 4c 5h Qd Jd"))).toBeNull();
    // Counterfeited down: the board pairs the deuce, so A-3 plays for a worse low.
    expect(OMAHA_LOW8.best(cards("Ah 2d 3c Ks"), cards("2s 4c 8h Qd Jd"))?.name).toBe("8-4 low");
    // No low with fewer than three low board cards.
    expect(omahaLow8(cards("Ah 2d 3c 4s"), cards("5s 6c Kh Qd Jd"))).toBeNull();
    // Four low cards in hand don't help without three low board cards.
    expect(omahaLow8(cards("Ah 2d 3c 4s"), cards("5s Tc Kh"))).toBeNull();
    // Exactly two from the hand: three low hole cards and two low board cards is no low.
    expect(omahaLow8(cards("Ah 2d 3c Ks"), cards("4s 5c Kh Qd Jd"))).toBeNull();
    expect(omahaLow8(cards("Ah 2d"), cards("4s 5c"))).toBeNull();
  });
});

describe("2-7 lowball", () => {
  test("names", () => {
    expect(d27("7h 5d 4s 3c 2h").name).toBe("Seven-five low");
    expect(d27("8h 6d 4s 3c 2h").name).toBe("Eight-six low");
    expect(d27("Ah 5d 4s 3c 2h").name).toBe("Ace-five low");
    expect(d27("4h 4d 8s 3c 2h").name).toBe("Pair of fours");
    expect(d27("6h 5d 4s 3c 2h").name).toBe("Straight, six high");
    expect(d27("9h 7h 5h 3h 2h").name).toBe("Flush, nine high");
    expect(d27("7h 5d 4s 3c 2h").cards).toEqual(cards("7h 5d 4s 3c 2h"));
  });

  test("ordering", () => {
    const order = [
      "7h 5d 4s 3c 2h",
      "7h 6d 4s 3c 2h",
      "7h 6d 5s 4c 2h",
      "8h 5d 4s 3c 2h",
      "Kh Qd Js Tc 8h",
      "Ah 5d 4s 3c 2h", // ace-high, not a wheel
      "Ah Kd Qs Jc 9h",
      "2h 2d 7s 4c 3h",
      "Ah Ad Ks Qc Jh",
      "7h 6d 5s 4c 3h", // a straight
      "9h 7h 5h 3h 2h", // a flush
    ];
    const scores = order.map((hand) => d27(hand).score);
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i - 1] as number).toBeGreaterThan(scores[i] as number);
    }
    expect(d27("7h 5d 4s 3c 2h").score).toBe(d27("7s 5c 4d 3h 2c").score);
  });

  test("best of more than five, and the way ignores the board", () => {
    expect(bestDeuceSeven(cards("7h 5d 4s 3c 2h Ah Ad")).name).toBe("Seven-five low");
    expect(DEUCE_SEVEN_LOW.best(cards("7h 5d 4s 3c 2h"), cards("Ah Kd Qs"))?.name).toBe(
      "Seven-five low",
    );
    expect(DEUCE_SEVEN_LOW.best(cards("7h 5d 4s 3c"), [])).toBeNull();
    expect(DEUCE_SEVEN_LOW.id).toBe("lo27");
  });
});

describe("ways", () => {
  test("ids and names", () => {
    expect(
      [HOLDEM_HIGH, OMAHA_HIGH, OMAHA_LOW8, DEUCE_SEVEN_LOW, OWN_FIVE_HIGH].map((w) => [
        w.id,
        w.name,
      ]),
    ).toEqual([
      ["hi", "High"],
      ["hi", "High"],
      ["lo", "Low"],
      ["lo27", "2-7 low"],
      ["own", "Your own five"],
    ]);
  });

  test("Celestial: your own five equals evaluateHigh5", () => {
    const deck = freshDeck();
    for (let i = 0; i + 5 <= deck.length; i += 3) {
      const hand = deck.slice(i, i + 5);
      expect(OWN_FIVE_HIGH.best(hand, cards("Ah Ad As"))).toEqual(evaluateHigh5(hand));
    }
    expect(OWN_FIVE_HIGH.best(cards("Kh Kd Ks 9c 9d"), [])?.name).toBe(
      "Full house, kings full of nines",
    );
    expect(OWN_FIVE_HIGH.best(cards("Kh Kd"), cards("Ks 9c 9d"))).toBeNull();
  });
});

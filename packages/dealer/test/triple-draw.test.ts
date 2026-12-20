/**
 * 2-7 triple draw, hand by hand: blinds and the limit, the cap, three draws (others see only
 * how many), lowball at the showdown, and the deck running short.
 */
import { describe, expect, test } from "bun:test";
import { cards } from "../src/cards";
import { evaluateDeuceSeven5 } from "../src/evaluate/deuce-seven";
import { options } from "../src/hand";
import { TRIPLE_DRAW } from "../src/rules/triple-draw";
import type { GameType } from "../src/rules/types";
import { stakesFromBlinds } from "../src/stakes";
import { statsOf } from "../src/stats";
import { handView } from "../src/view";
import { Play, STAKES } from "./helpers";

const DEEP = 10_000;

// ann on the button, bob the small blind, cal the big blind. The cards after the holes are the
// draws, in order.
const HOLES = {
  bob: "8h 6c 4d 3s 2h",
  cal: "Ac 5d 4c 3h 2c",
  ann: "7d 5s 4h 3c Kd",
};

/**
 * Triple draw as the design first had it, fixed limit (the small bet on the first two rounds,
 * the big bet on the last two). The group plays it pot-limit; the dealer still plays limit.
 */
const LIMIT_DRAW: GameType = {
  ...TRIPLE_DRAW,
  id: "27td-limit",
  betting: "fixed-limit",
  steps: TRIPLE_DRAW.steps.map((s, i) =>
    s.kind === "bet" ? { ...s, size: i < 3 ? "small" : "big" } : s,
  ),
};

function draw(extra = "2d Qs Jh Td 9c 8c 7h 6s", game: GameType = TRIPLE_DRAW) {
  return new Play({
    game,
    players: [
      ["ann", DEEP],
      ["bob", DEEP],
      ["cal", DEEP],
    ],
    button: "ann",
    holes: HOLES,
    board: extra,
  });
}

/** Checks (or calls) round until the street changes or the hand ends. */
function checkStreet(hand: Play) {
  const street = hand.state.street;
  for (let i = 0; i < 20 && hand.state.street === street && hand.state.phase !== "done"; i++) {
    const o = hand.options;
    hand.act(o.player, o.canCheck ? { type: "check" } : { type: "call" });
  }
}

describe("2-7 triple draw", () => {
  test("its stakes at $1/$2: the blinds", () => {
    expect(stakesFromBlinds(TRIPLE_DRAW, STAKES)).toEqual({
      blinds: { small: 100, big: 200 },
      ante: 0,
      bringIn: 0,
      smallBet: 200,
      bigBet: 400,
    });
  });

  test("pot-limit: blinds, five cards each, and raises up to the pot", () => {
    const hand = draw();
    expect(hand.of("deal").every((e) => e.count === 5)).toBe(true);
    expect(hand.toAct).toBe("ann");
    // $3 of blinds: the pot raise is $2 + $3 + $2.
    expect(hand.options).toMatchObject({ toCall: 200, minTo: 400, maxTo: 700, opening: false });
    hand.raise("ann", 700);
    hand.raise("bob", 2200);
    expect(hand.options).toMatchObject({ canRaise: true });
  });

  test("fixed limit: blinds, five cards each, and the big blind is the round's bet: three raises cap it", () => {
    const hand = draw(undefined, LIMIT_DRAW);
    expect(hand.of("post").map((e) => [e.player, e.blind, e.amount])).toEqual([
      ["bob", "small", 100],
      ["cal", "big", 200],
    ]);
    expect(hand.of("deal").every((e) => e.count === 5)).toBe(true);
    expect(hand.toAct).toBe("ann");
    expect(hand.options).toMatchObject({ toCall: 200, minTo: 400, maxTo: 400, opening: false });
    hand.raise("ann", 400);
    hand.raise("bob", 600);
    hand.raise("cal", 800);
    expect(hand.options).toMatchObject({ toCall: 400, canRaise: false });
    hand.call("ann");
    hand.call("bob");
    expect(hand.state.street).toBe("Draw 1");
    expect(hand.state.phase).toBe("draw");
  });

  test("a draw: from the button's left, 0 to 5 cards; everyone else sees only the count", () => {
    const hand = draw();
    checkStreet(hand);
    expect(hand.toAct).toBe("bob");
    expect(options(hand.state, TRIPLE_DRAW)).toMatchObject({ kind: "draw", maxDiscard: 5 });
    const events = hand.act("bob", { type: "draw", discard: cards("8h") });
    expect(events).toEqual([{ type: "draw", player: "bob", count: 1 }]);
    expect(hand.whispers.at(-1)).toEqual({
      to: "bob",
      event: { type: "drew", hand: 1, discarded: ["8h"], received: ["2d"] },
    });
    hand.act("cal", { type: "draw", discard: [] });
    hand.act("ann", { type: "draw", discard: cards("Kd 5s") });
    const view = handView(hand.state, "cal", TRIPLE_DRAW);
    expect(view.seats.map((s) => [s.id, s.drew, s.cardCount])).toEqual([
      ["ann", 2, 5],
      ["bob", 1, 5],
      ["cal", 0, 5],
    ]);
    expect(view.you?.cards).toEqual(cards(HOLES.cal));
    expect(view.seats.every((s) => s.shown === null && s.faceUp.length === 0)).toBe(true);
    // Back to betting, the small bet; the first left of the button opens.
    expect(hand.state.street).toBe("After draw 1");
    expect(hand.toAct).toBe("bob");
    expect(hand.options).toMatchObject({ minTo: 200, opening: true });
  });

  test("fixed limit: the big bet after the second draw; the counts clear at each draw", () => {
    const hand = draw(undefined, LIMIT_DRAW);
    checkStreet(hand);
    for (const p of ["bob", "cal", "ann"]) hand.act(p, { type: "draw", discard: [] });
    checkStreet(hand);
    expect(hand.state.street).toBe("Draw 2");
    expect(handView(hand.state, null, TRIPLE_DRAW).seats.every((s) => s.drew === null)).toBe(true);
    for (const p of ["bob", "cal", "ann"]) hand.act(p, { type: "draw", discard: [] });
    expect(hand.state.street).toBe("After draw 2");
    expect(hand.options).toMatchObject({ minTo: 400 });
  });

  test("lowball at the showdown: 7-5-4-3-2 is the best; an ace is high and A-2-3-4-5 no straight", () => {
    expect(evaluateDeuceSeven5(cards("7d 5s 4h 3c 2d")).name).toBe("Seven-five low");
    const ace = evaluateDeuceSeven5(cards("Ac 5d 4c 3h 2c"));
    expect(ace.name).toBe("Ace-five low");
    expect(ace.score).toBeLessThan(evaluateDeuceSeven5(cards("8h 6c 4d 3s 2h")).score);
    const hand = draw();
    checkStreet(hand);
    // ann draws the 2♦ for her king; nobody else draws.
    hand.act("bob", { type: "draw", discard: [] });
    hand.act("cal", { type: "draw", discard: [] });
    hand.act("ann", { type: "draw", discard: cards("Kd") });
    for (let i = 0; i < 5 && hand.state.phase !== "done"; i++) {
      checkStreet(hand);
      if (hand.state.phase === "draw")
        for (const p of ["bob", "cal", "ann"]) hand.act(p, { type: "draw", discard: [] });
    }
    expect(hand.of("award")).toMatchObject([
      { player: "ann", way: "lo27", hand: "Seven-five low", amount: 600 },
    ]);
  });

  test("the deck running short: the discards are shuffled in, never the drawer's own", () => {
    const ids = ["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7"];
    const hand = new Play({
      game: TRIPLE_DRAW,
      players: ids.map((id): [string, number] => [id, DEEP]),
      button: "p0",
    });
    let draws = 0;
    for (let i = 0; i < 400 && hand.state.phase !== "done"; i++) {
      const o = options(hand.state, TRIPLE_DRAW);
      if (!o) break;
      if (o.kind === "draw") {
        // Everyone throws all five, every draw.
        hand.act(o.player, {
          type: "draw",
          discard: [...(hand.state.players[o.player]?.hole ?? [])],
        });
        draws += 1;
      } else if (o.kind === "bet")
        hand.act(o.player, o.canCheck ? { type: "check" } : { type: "call" });
    }
    expect(draws).toBe(24);
    expect(hand.of("reshuffle").length).toBeGreaterThan(0);
    for (const w of hand.whispers) {
      if (w.event.type !== "drew") continue;
      const { discarded, received } = w.event;
      expect(received.filter((c) => discarded.includes(c))).toEqual([]);
      expect(received).toHaveLength(discarded.length);
    }
    // Every card is still somewhere, once.
    const all = [
      ...hand.state.deck,
      ...hand.state.discards,
      ...Object.values(hand.state.players).flatMap((p) => p.hole),
    ];
    expect(new Set(all).size).toBe(52);
    expect(all).toHaveLength(52);
  });
});

describe("2-7 triple draw in the stats", () => {
  test("the round before the first draw is its preflop", () => {
    const hand = draw();
    hand.call("ann");
    hand.raise("bob", 400);
    hand.call("cal");
    hand.call("ann");
    for (const p of ["bob", "cal", "ann"]) hand.act(p, { type: "draw", discard: [] });
    hand.bet("bob", 200);
    hand.call("cal");
    hand.fold("ann");
    const s = statsOf(hand.events);
    expect([s.ann?.vpipHands, s.bob?.vpipHands, s.cal?.vpipHands]).toEqual([1, 1, 1]);
    expect([s.ann?.pfrHands, s.bob?.pfrHands, s.cal?.pfrHands]).toEqual([0, 1, 0]);
    expect(s.bob?.betsAndRaises).toBe(2);
    expect(s.cal?.calls).toBe(2);
  });
});

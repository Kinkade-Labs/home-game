/**
 * Seven-card stud, hand by hand: antes, the deal street by street, the bring-in and who acts
 * first, the limits and the cap, up cards public and down cards private, the showdown, and the
 * community card when the deck runs short.
 */
import { describe, expect, test } from "bun:test";
import { type Card, cards } from "../src/cards";
import { cardsIn, checkRulesPackage } from "../src/conformance";
import { bringInOrder, showingName, showingScore } from "../src/evaluate/showing";
import { options } from "../src/hand";
import { STUD } from "../src/rules/stud";
import type { GameType } from "../src/rules/types";
import { stakesFromBlinds } from "../src/stakes";
import { statsOf } from "../src/stats";
import { defaultSettings } from "../src/table";
import { handView } from "../src/view";
import { Play, STAKES, stackedRandom, Table } from "./helpers";

const DEEP = 10_000;

/**
 * A stud deck: seven cards a player (down, down, up, 4th, 5th, 6th, 7th), dealt as the dealer
 * deals them, a round at a time from the button's left; `dealt` says how many a player who folds
 * early gets.
 */
function studDeck(
  order: string[],
  holes: Record<string, string>,
  dealt: Record<string, number> = {},
) {
  const h = Object.fromEntries(order.map((p) => [p, cards(holes[p] ?? "")]));
  const out: Card[] = [];
  for (let round = 0; round < 7; round++) {
    for (const p of order) if (round < (dealt[p] ?? 7)) out.push(h[p]?.[round] as Card);
  }
  return stackedRandom(out.filter(Boolean));
}

const players = (ids: string[]): [string, number][] => ids.map((id) => [id, DEEP]);

/** Checks (or calls) round until the street changes or the hand ends. */
function checkStreet(hand: Play) {
  const street = hand.state.street;
  for (let i = 0; i < 20 && hand.state.street === street && hand.state.phase !== "done"; i++) {
    const o = hand.options;
    hand.act(o.player, o.canCheck ? { type: "check" } : { type: "call" });
  }
}

// Seat order ann (button), bob, cal, dee: the cards go bob, cal, dee, ann.
const HOLES = {
  bob: "Kh Kd 9c 9h 2s 3s Kc",
  cal: "Ah Ad 2c Qs 5d 7c 8c",
  dee: "Th Js 2d Qh 4c 6h Jc",
  ann: "3h 4h Ac As 6d 7d 8d",
};
const ORDER = ["bob", "cal", "dee", "ann"];

/**
 * Stud as the design first had it, fixed limit (the small bet on 3rd and 4th, the big bet from
 * 5th). The group plays it pot-limit, but the dealer still plays limit for any package that asks.
 */
const STUD_LIMIT: GameType = {
  ...STUD,
  id: "stud-limit",
  betting: "fixed-limit",
  steps: STUD.steps.map((s) =>
    s.kind === "bet" ? { ...s, size: /^[34]/.test(s.street) ? "small" : "big" } : s,
  ),
};

function stud(
  holes: Record<string, string> = HOLES,
  dealt: Record<string, number> = {},
  game: GameType = STUD,
) {
  return new Play({
    game,
    players: players(["ann", "bob", "cal", "dee"]),
    button: "ann",
    random: studDeck(ORDER, holes, dealt),
  });
}

describe("seven-card stud", () => {
  test("its stakes at $1/$2: a $0.50 ante, a $1 bring-in and a $2 smallest bet", () => {
    expect(stakesFromBlinds(STUD, STAKES)).toEqual({
      blinds: null,
      ante: 50,
      bringIn: 100,
      smallBet: 200,
      bigBet: 400,
    });
  });

  test("everyone antes; 3rd street is two down and one up each, from the button's left", () => {
    const hand = stud();
    expect(hand.of("post").filter((e) => e.blind === "ante")).toHaveLength(4);
    expect(hand.of("post").every((e) => e.blind !== "ante" || e.amount === 50)).toBe(true);
    expect(hand.of("deal").map((e) => [e.player, e.count])).toEqual(ORDER.map((p) => [p, 2]));
    expect(hand.of("up").map((e) => [e.player, e.cards])).toEqual([
      ["bob", ["9c"]],
      ["cal", ["2c"]],
      ["dee", ["2d"]],
      ["ann", ["Ac"]],
    ]);
    // Each player's whisper is their own three, down cards first.
    expect(hand.whispers.map((w) => [w.to, w.event])).toEqual(
      ORDER.map((p) => [
        p,
        { type: "hole", hand: 1, cards: cards(HOLES[p as keyof typeof HOLES]).slice(0, 3) },
      ]),
    );
  });

  test("the lowest up card brings it in, clubs below diamonds; it may complete", () => {
    expect(bringInOrder("2c")).toBeLessThan(bringInOrder("2d"));
    expect(bringInOrder("2d")).toBeLessThan(bringInOrder("2h"));
    expect(bringInOrder("2s")).toBeLessThan(bringInOrder("3c"));
    const hand = stud();
    expect(hand.toAct).toBe("cal");
    expect(hand.state.opener).toEqual({
      player: "cal",
      reason: "bring-in",
      showing: "Two of clubs",
    });
    expect(options(hand.state, STUD)).toEqual({
      kind: "bring-in",
      player: "cal",
      amount: 100,
      completeTo: 200,
      canComplete: true,
    });
    // No folding or checking the bring-in.
    expect(() => hand.fold("cal")).toThrow("Bring it in, or complete.");
    expect(() => hand.check("cal")).toThrow();
    expect(() => hand.bet("cal", 300)).toThrow("Complete to 200, or bring it in.");
  });

  test("pot-limit: after the bring-in, complete to the smallest bet or raise up to the pot", () => {
    const hand = stud();
    hand.act("cal", { type: "bring-in" });
    // Antes $2 and the $1 bring-in: completing is $2, the pot raise $1 + $3 + $1.
    expect(hand.options).toMatchObject({ toCall: 100, minTo: 200, maxTo: 500, opening: true });
    expect(hand.bet("dee", 200)).toEqual([{ type: "bet", player: "dee", to: 200, allIn: false }]);
    // The completion sets the raise: at least $2 more; the pot is $5, so up to $2 + $5 + $2.
    expect(hand.options).toMatchObject({ toCall: 200, minTo: 400, maxTo: 900, opening: false });
    hand.raise("ann", 900);
    hand.raise("bob", 3200);
    // No cap in pot-limit.
    expect(hand.options).toMatchObject({ canRaise: true });
  });

  test("pot-limit from 4th street: the big blind is the smallest bet, the pot the most", () => {
    const hand = stud();
    hand.act("cal", { type: "bring-in" });
    for (const p of ["dee", "ann", "bob"]) hand.call(p);
    expect(hand.state.street).toBe("4th street");
    // Antes $2 and four $1 calls: $6 in the middle.
    expect(hand.options).toMatchObject({ minTo: 200, maxTo: 600, opening: true });
  });

  test("fixed limit: after the bring-in, complete to the small bet, then a bet and three raises", () => {
    const hand = stud(HOLES, {}, STUD_LIMIT);
    expect(hand.act("cal", { type: "bring-in" })).toEqual([
      { type: "post", player: "cal", blind: "bring-in", amount: 100, allIn: false },
    ]);
    expect(hand.toAct).toBe("dee");
    expect(hand.options).toMatchObject({ toCall: 100, minTo: 200, maxTo: 200, opening: true });
    expect(hand.bet("dee", 200)).toEqual([{ type: "bet", player: "dee", to: 200, allIn: false }]);
    expect(hand.options).toMatchObject({ minTo: 400, maxTo: 400, opening: false });
    hand.raise("ann", 400);
    hand.raise("bob", 600);
    hand.raise("cal", 800);
    // Capped: the completion and three raises.
    expect(hand.options).toMatchObject({ toCall: 600, canRaise: false });
    hand.call("dee");
    hand.call("ann");
    hand.call("bob");
    expect(hand.state.street).toBe("4th street");
  });

  test("when everyone just calls the bring-in, the bring-in has no option", () => {
    const hand = stud();
    hand.act("cal", { type: "bring-in" });
    hand.call("dee");
    hand.call("ann");
    hand.call("bob");
    expect(hand.state.street).toBe("4th street");
  });

  test("everyone folds to the bring-in: it comes back and the antes are theirs", () => {
    const hand = stud(HOLES, { bob: 3, dee: 3, ann: 3 });
    hand.act("cal", { type: "bring-in" });
    hand.fold("dee");
    hand.fold("ann");
    hand.fold("bob");
    expect(hand.of("return")).toEqual([{ type: "return", player: "cal", amount: 100 }]);
    expect(hand.of("award")).toMatchObject([{ player: "cal", amount: 200, way: "uncontested" }]);
    expect(hand.stack("cal")).toBe(DEEP + 150);
  });

  test("from 4th street the best hand showing acts first; ties go to the first from the button's left", () => {
    const hand = stud(HOLES, {}, STUD_LIMIT);
    hand.act("cal", { type: "bring-in" });
    for (const p of ["dee", "ann", "bob"]) hand.call(p);
    // 4th: ann shows A♣ A♠, bob 9♣ 9♥.
    expect(hand.state.opener).toEqual({
      player: "ann",
      reason: "best-showing",
      showing: "Pair of aces",
    });
    expect(hand.toAct).toBe("ann");
    // Small bet on 4th.
    expect(hand.options).toMatchObject({ minTo: 200, maxTo: 200, opening: true });
    expect(showingScore(cards("9c 9h"))).toBe(showingScore(cards("9d 9s")));
    expect(showingScore(cards("9c 9h 2c"))).toBeLessThan(showingScore(cards("9d 9s 3c")));
    expect(showingScore(cards("Kc Qh"))).toBeLessThan(showingScore(cards("2c 2h")));
    expect(showingName(cards("Kc Kh 7d 7s"))).toBe("Two pair, kings and sevens");
    expect(showingName(cards("6c 6h 6d"))).toBe("Three sixes");
    expect(showingName(cards("Kc 7h"))).toBe("King high");

    // A tie: bob and dee both show a pair of nines; bob is first from the button's left.
    const tie = stud({
      ...HOLES,
      bob: "Kh Kd 9c 9h 2s 3s Kc",
      dee: "Th Js 9d 9s 4c 6h Jc",
      ann: "3h 4h Ac 5s 6d 7d 8d",
    });
    tie.act("cal", { type: "bring-in" });
    for (const p of ["dee", "ann", "bob"]) tie.call(p);
    expect(tie.state.opener?.player).toBe("bob");
  });

  test("fixed limit: the big bet from 5th street; 7th comes down and only its owner sees it", () => {
    const hand = stud(HOLES, {}, STUD_LIMIT);
    hand.act("cal", { type: "bring-in" });
    for (const p of ["dee", "ann", "bob"]) hand.call(p);
    // 4th and on: check it round.
    checkStreet(hand);
    expect(hand.state.street).toBe("5th street");
    expect(hand.options).toMatchObject({ minTo: 400, maxTo: 400 });
    checkStreet(hand);
    checkStreet(hand);
    expect(hand.state.street).toBe("7th street");
    // 7th street: one down card each, whispered with the whole hand.
    const seventh = hand.of("deal").filter((e) => e.count === 1);
    expect(seventh.map((e) => e.player)).toEqual(ORDER);
    const last = hand.whispers.filter((w) => w.to === "bob").at(-1);
    expect(last?.event).toEqual({ type: "hole", hand: 1, cards: cards(HOLES.bob) });
    // Up cards are everyone's; down cards only their owner's.
    const view = handView(hand.state, "ann", STUD_LIMIT);
    const up = Object.values(hand.state.players).flatMap((p) => p.faceUp);
    expect(up).toHaveLength(16);
    for (const card of cardsIn(view)) {
      expect(up.includes(card) || cards(HOLES.ann).includes(card)).toBe(true);
    }
    const bob = view.seats.find((s) => s.id === "bob");
    expect(bob).toMatchObject({ cardCount: 7, faceUp: ["9c", "9h", "2s", "3s"], shown: null });
    expect(cardsIn(handView(hand.state, null, STUD_LIMIT)).sort()).toEqual([...up].sort());
  });

  test("showdown: the best five of seven", () => {
    const hand = stud();
    hand.act("cal", { type: "bring-in" });
    for (const p of ["dee", "ann", "bob"]) hand.call(p);
    for (let i = 0; i < 4; i++) checkStreet(hand);
    expect(hand.state.phase).toBe("done");
    expect(hand.of("award")).toMatchObject([
      { player: "bob", hand: "Full house, kings full of nines", amount: 600 },
    ]);
    expect(hand.of("show").find((e) => e.player === "bob")?.cards).toEqual(cards(HOLES.bob));
  });

  test("eight players in a stud that seats them: the last card is one in the middle for everyone", () => {
    const STUD8: GameType = { ...STUD, id: "stud8", maxPlayers: 8 };
    const ids = ["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7"];
    const hand = new Play({ game: STUD8, players: players(ids), button: "p0" });
    // Everyone calls or checks to the end.
    for (let i = 0; i < 200 && hand.state.phase !== "done"; i++) {
      const o = options(hand.state, STUD8);
      if (o?.kind === "bring-in") hand.act(o.player, { type: "bring-in" });
      else if (o?.kind === "bet")
        hand.act(o.player, o.canCheck ? { type: "check" } : { type: "call" });
    }
    expect(hand.state.boards[0]).toHaveLength(1);
    expect(hand.of("board")).toMatchObject([{ board: 0, street: "7th street" }]);
    for (const p of Object.values(hand.state.players)) expect(p.hole).toHaveLength(6);
    expect(checkRulesPackage(STUD8, { hands: 30 })).toEqual([]);
  });
});

describe("stud at the table", () => {
  test("eight in: the player on the button sits the hand out, and it goes round", () => {
    const t = new Table(defaultSettings({ seats: 8, game: { mode: "fixed", gameType: "stud" } }));
    const ids = ["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7"];
    for (const [i, p] of ids.entries()) t.sit(p, i);
    const first = t.deal();
    expect(first.find((e) => e.type === "deal-limit")).toEqual({
      type: "deal-limit",
      hand: 1,
      game: "stud",
      most: 7,
      players: ["p0"],
    });
    const start = first.find((e) => e.type === "hand-start");
    expect(start?.type === "hand-start" && start.players.map((p) => p.player)).not.toContain("p0");
    for (let i = 0; i < 100 && t.hand.phase !== "done"; i++) {
      const o = options(t.hand, STUD);
      if (o?.kind === "bring-in") t.act(o.player, { type: "bring-in" });
      else if (o?.kind === "bet") t.fold(o.player);
    }
    const second = t.deal();
    expect(second.find((e) => e.type === "deal-limit")).toMatchObject({ players: ["p1"] });
  });

  test("stats: 3rd street is stud's first round; completing counts as a raise, the bring-in doesn't", () => {
    const hand = stud();
    hand.act("cal", { type: "bring-in" });
    hand.bet("dee", 200);
    hand.call("ann");
    hand.fold("bob");
    hand.call("cal");
    // 4th street: a bet and a call there aren't the first round's.
    hand.bet("ann", 200);
    hand.call("cal");
    hand.call("dee");
    const s = statsOf(hand.events);
    expect([s.cal?.vpipHands, s.dee?.vpipHands, s.ann?.vpipHands, s.bob?.vpipHands]).toEqual([
      1, 1, 1, 0,
    ]);
    expect([s.cal?.pfrHands, s.dee?.pfrHands, s.ann?.pfrHands]).toEqual([0, 1, 0]);
    expect(s.ann?.betsAndRaises).toBe(1);
  });
});

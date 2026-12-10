/**
 * ¡Destino!, hand by hand and at the table: the deal (52 ÷ players, at most ten), the opening
 * flip, the order of the chase and the lead changing, the tie rule, the pot; and at the table the
 * offer (opt in, a pass by default), the flip's clock, badges, side games and the lineup.
 */
import { describe, expect, test } from "bun:test";
import { cards } from "../src/cards";
import { FLIP_SECONDS } from "../src/defaults";
import { options } from "../src/hand";
import { DESTINO } from "../src/rules/destino";
import { holeCount, planFor } from "../src/rules/types";
import { badgesOf, statsOf } from "../src/stats";
import { defaultSettings, tableView } from "../src/table";
import { handView } from "../src/view";
import { Play, STAKES, Table } from "./helpers";

const DEEP = 10_000;
const STAKE = 2_000;

// The design's sample (5A), seated so the flip goes round Nate, Sam, Dev, Marcus, you: "you" on
// the button. Ten each, in the order they turn over.
const SAMPLE = {
  nate: "Tc Th 6d 6c 3h Ts 2h Ad 8d Ks",
  sam: "Kd 8s 7d 5s 4c 3d 6h Js Ah 2c",
  dev: "Ac Jd 8h 6s 2d 3s Jc Td 5c Qc",
  marcus: "Qs Qh 7c 5d 3c Qd 7h 8c 4d Jh",
  you: "9s 9d Kc 4h 2s 9h Kh 9c 7s 5h",
};

function destino(holes: Record<string, string>, button: string) {
  const ids = Object.keys(holes);
  return new Play({
    game: DESTINO,
    players: ids.map((id): [string, number] => [id, DEEP]),
    button,
    holes,
    plan: { ...planFor(DESTINO, STAKES), ante: STAKE },
  });
}

describe("¡Destino!", () => {
  test("52 ÷ players cards each, at most ten", () => {
    expect([2, 3, 5, 6, 7, 8, 9, 10].map((n) => holeCount(DESTINO, n))).toEqual([
      10, 10, 10, 8, 7, 6, 5, 5,
    ]);
  });

  test("the stake goes in, everyone gets their cards face down, then turns five over", () => {
    const hand = destino(SAMPLE, "you");
    expect(hand.of("post").map((e) => [e.player, e.blind, e.amount])).toEqual(
      ["you", "nate", "sam", "dev", "marcus"].map((p) => [p, "ante", STAKE]),
    );
    expect(hand.of("deal").every((e) => e.count === 10)).toBe(true);
    expect(hand.of("up").map((e) => [e.player, e.cards])).toEqual(
      ["nate", "sam", "dev", "marcus", "you"].map((p) => [
        p,
        cards(SAMPLE[p as keyof typeof SAMPLE]).slice(0, 5),
      ]),
    );
    // Two pair beats a pair of queens: Nate leads.
    expect(hand.of("lead")).toEqual([
      { type: "lead", player: "nate", hand: "Two pair, tens and sixes" },
    ]);
    // The chase goes round from the leader's left.
    expect(hand.toAct).toBe("sam");
    expect(options(hand.state, DESTINO)).toEqual({ kind: "flip", player: "sam", left: 5 });
    // Nobody sees a card still face down, not even their own others'.
    const view = handView(hand.state, "dev", DESTINO);
    const devs = view.seats.find((s) => s.id === "dev");
    expect(devs).toMatchObject({ cardCount: 10, faceUp: cards(SAMPLE.dev).slice(0, 5) });
    expect(view.flip).toMatchObject({ leader: "nate", hand: "Two pair, tens and sixes", out: [] });
    expect(view.flip?.best.marcus?.name).toBe("Pair of queens");
    expect(() => hand.act("sam", { type: "fold" })).toThrow("Turn over your next card.");
  });

  test("the chase: flip until you beat the leader or run out; it carries on from the new leader's left", () => {
    const hand = destino(SAMPLE, "you");
    const flip = (p: string) => {
      expect(hand.toAct).toBe(p);
      return hand.act(p, { type: "flip" });
    };
    expect(flip("sam")).toEqual([{ type: "up", player: "sam", cards: ["3d"] }]);
    expect(flip("sam")).toEqual([
      { type: "up", player: "sam", cards: ["6h"] },
      { type: "lead", player: "sam", hand: "Straight, eight high" },
    ]);
    // From Sam's left: Dev chases, makes a pair of jacks and runs out.
    for (let i = 0; i < 4; i++) flip("dev");
    expect(flip("dev")).toEqual([
      { type: "up", player: "dev", cards: ["Qc"] },
      { type: "out", player: "dev" },
    ]);
    // Marcus: three queens isn't enough, then queens full is.
    flip("marcus");
    expect(flip("marcus")).toEqual([
      { type: "up", player: "marcus", cards: ["7h"] },
      { type: "lead", player: "marcus", hand: "Full house, queens full of sevens" },
    ]);
    // You: three nines, nines full (not enough), four nines.
    flip("you");
    flip("you");
    expect(flip("you").at(-1)).toEqual({
      type: "lead",
      player: "you",
      hand: "Four of a kind, nines",
    });
    // From your left: Nate (a passed leader chases too), Sam, then Marcus; Dev is out already.
    for (let i = 0; i < 5; i++) flip("nate");
    for (let i = 0; i < 3; i++) flip("sam");
    for (let i = 0; i < 3; i++) flip("marcus");
    expect(hand.state.phase).toBe("done");
    expect(hand.of("lead").map((e) => e.player)).toEqual(["nate", "sam", "marcus", "you"]);
    expect(hand.of("out").map((e) => e.player)).toEqual(["dev", "nate", "sam", "marcus"]);
    expect(hand.of("award")).toEqual([
      {
        type: "award",
        player: "you",
        amount: 5 * STAKE,
        pot: 0,
        board: 0,
        way: "destino",
        hand: "Four of a kind, nines",
      },
    ]);
    expect(hand.stack("you")).toBe(DEEP + 4 * STAKE);
    // Your last two cards never turned over: nobody saw them.
    const view = handView(hand.state, "nate", DESTINO);
    expect(view.seats.find((s) => s.id === "you")?.faceUp).toEqual(cards(SAMPLE.you).slice(0, 8));
  });

  test("a tie keeps the leader; level openers lead from the button's left", () => {
    const hand = destino(
      {
        ann: "As Ks Qd Jc 9h 2d 3d 4h 7c 8h",
        bob: "Ah Kh Qc Jd 9s 2s 3s 4s 5s 6s",
      },
      "ann",
    );
    // Both open ace-king-queen-jack-nine: Bob, left of the button, leads.
    expect(hand.of("lead")).toEqual([{ type: "lead", player: "bob", hand: "High card, ace" }]);
    for (let i = 0; i < 5; i++) hand.act("ann", { type: "flip" });
    // Nothing Ann turned beat it: still a tie, so Bob keeps the lead and takes the pot.
    expect(hand.of("lead")).toHaveLength(1);
    expect(hand.of("out")).toEqual([{ type: "out", player: "ann" }]);
    expect(hand.of("award")).toMatchObject([{ player: "bob", amount: 2 * STAKE }]);
  });

  test("ten players: five each, all turned at once, and the best five takes it straight away", () => {
    const ids = ["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9"];
    const hand = new Play({
      game: DESTINO,
      players: ids.map((id): [string, number] => [id, DEEP]),
      plan: { ...planFor(DESTINO, STAKES), ante: STAKE },
    });
    expect(hand.state.phase).toBe("done");
    expect(hand.of("out")).toHaveLength(9);
    expect(hand.of("award")).toHaveLength(1);
  });
});

describe("¡Destino! at the table", () => {
  const sixAtTheTable = () => {
    const t = new Table(
      defaultSettings({
        seats: 6,
        buyIn: { min: 1_000, max: 20_000 },
        sideGames: [{ id: "bounty", config: { streak: 1, amount: 100 } }],
      }),
    );
    for (const [i, p] of ["hunter", "ann", "bob", "cal", "dee"].entries()) t.sit(p, i, 10_000);
    t.sit("eve", 5, 1_500); // can't cover a $20 stake
    return t;
  };

  test("lined up by the host, offered to everyone who can cover it; only those who opt in play", () => {
    const t = sixAtTheTable();
    t.deal();
    t.foldTo("hunter");
    t.do({
      type: "lineup-add",
      by: "hunter",
      play: { kind: "destino", stake: STAKE },
      start: { kind: "next" },
    });
    expect(tableView(t.state, null).lineup.next).toMatchObject({
      gameType: "destino",
      stake: STAKE,
      main: false,
    });
    const asked = t.wake(Math.max(0, (t.state.nextDealAt ?? t.now) - t.now));
    expect(asked.find((e) => e.type === "sit-out-ask")).toMatchObject({
      players: ["hunter", "ann", "bob", "cal", "dee"],
      text: "¡Destino! for $20",
    });
    expect(t.state.sitOut).toMatchObject({ optIn: true });
    t.do({ type: "sit-this-out", player: "ann", out: false });
    t.do({ type: "sit-this-out", player: "cal", out: false });
    t.do({ type: "sit-this-out", player: "bob", out: true });
    // Hunter and Dee don't answer: a pass.
    const dealt = t.wake((t.state.sitOut?.deadline ?? t.now) - t.now);
    const start = dealt.find((e) => e.type === "hand-start");
    expect(start).toMatchObject({ game: "destino" });
    expect(start?.type === "hand-start" && start.players.map((p) => p.player).sort()).toEqual([
      "ann",
      "cal",
    ]);
    expect(t.hand.phase).toBe("flip");
    // Too slow: the table turns your card for you.
    const slow = t.toAct;
    const timed = t.wake(FLIP_SECONDS * 1000);
    expect(timed[0]).toEqual({ type: "timeout", player: slow, action: "flip" });
    expect(timed.some((e) => e.type === "up" && e.player === slow)).toBe(true);
    for (let i = 0; i < 20 && t.hand.phase !== "done"; i++) t.act(t.toAct, { type: "flip" });
    const winner = t.of("award").at(-1)?.player as string;
    // A hand won (and a streak); the bounty, a side game, sits Destino out.
    expect(tableView(t.state, null).stats[winner]?.handsWon).toBeGreaterThanOrEqual(1);
    t.deal();
    expect(t.of("side-game").filter((e) => e.text.includes("Destino"))).toEqual([]);
    const sideGamesAfter = t.log.slice(
      t.log.findIndex((e) => e.type === "hand-start" && e.game === "destino"),
    );
    const destinoEnd = sideGamesAfter.findIndex((e) => e.type === "hand-end");
    expect(
      sideGamesAfter.slice(destinoEnd + 1).find((e) => e.type === "side-game"),
    ).toBeUndefined();
  });

  test("with fewer than two in, it's skipped; it can't be a main game or a lineup game", () => {
    const t = sixAtTheTable();
    t.do({
      type: "lineup-add",
      by: "hunter",
      play: { kind: "destino", stake: STAKE },
      start: { kind: "next" },
    });
    t.wake(0);
    t.do({ type: "sit-this-out", player: "ann", out: false });
    const after = t.wake((t.state.sitOut?.deadline ?? t.now) - t.now);
    expect(after.find((e) => e.type === "lineup-skip")).toBeTruthy();
    expect(t.state.lineup).toEqual([]);
    expect(() =>
      t.do({ type: "main-game", by: "hunter", game: { mode: "fixed", gameType: "destino" } }),
    ).toThrow("¡Destino! is a hand of its own: line it up.");
    expect(() =>
      t.do({
        type: "main-game",
        by: "hunter",
        game: { mode: "dealers-choice", gameTypes: ["nlhe", "destino"] },
      }),
    ).toThrow("¡Destino! is a hand of its own: line it up.");
  });
});

describe("¡Destino! in the stats", () => {
  test("a hand won, but no first round: it isn't in VPIP, PFR or aggression", () => {
    const hand = destino(SAMPLE, "you");
    for (let i = 0; i < 40 && hand.state.phase !== "done"; i++) {
      hand.act(hand.toAct as string, { type: "flip" });
    }
    const s = statsOf(hand.events);
    expect(s.you).toMatchObject({ hands: 1, choiceHands: 0, handsWon: 1, calls: 0 });
    expect(s.nate).toMatchObject({ hands: 1, choiceHands: 0, handsWon: 0, totalBet: STAKE });
    expect(badgesOf(hand.events).you).toEqual({ handsWon: 1, streak: 1 });
  });
});

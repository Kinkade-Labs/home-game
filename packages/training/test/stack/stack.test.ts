import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Action, cards, randomBelow, seededRandom } from "@home-game/dealer";
import {
  addDays,
  coachFor,
  type Deal,
  dailySetups,
  dayOf,
  daysBetween,
  dealSetup,
  FIRST_DAY,
  gradeHand,
  HANDS,
  highlights,
  playDeal,
  profilesOf,
  runDeal,
  STAKE,
  StackMoveError,
  type StackSetup,
  scoreOf,
  seatedWith,
  timesFor,
} from "../../src/stack";
import { checkStack } from "../../src/stack/check";
import { SUIT_SWAPS } from "../../src/stack/deal";
import { estimate } from "../../src/stack/estimate";
import { coachOn } from "../../src/stack/grade";
import { POOL, setupById } from "../../src/stack/pool";
import { mixed } from "../../src/stack/rotation";

const setup = (id: string) => setupById(id) as StackSetup;
const written = "shdc";

/** Plays a hand to its end with whatever's legal, picked by the dice. */
function anyhow(deal: Deal, seed: number): Action[] {
  const random = seededRandom(seed);
  const actions: Action[] = [];
  for (let guard = 0; guard < 40; guard++) {
    const { over, view } = playDeal({ deal, actions, dice: "test" });
    if (over) return actions;
    const o = view.hand?.options;
    if (o?.kind !== "bet") throw new Error("Not the player's turn.");
    const roll = randomBelow(random, 100);
    if (o.canRaise && roll < 45) {
      const to = o.minTo + randomBelow(random, o.maxTo - o.minTo + 1);
      actions.push({ type: o.opening ? "bet" : "raise", to });
    } else if (o.canCheck) actions.push({ type: "check" });
    else actions.push({ type: roll < 60 ? "fold" : "call" });
  }
  throw new Error("The hand never ended.");
}

describe("the pool", () => {
  test("every setup holds up", () => {
    expect(checkStack(POOL).filter((p) => p.severity === "error")).toEqual([]);
  });

  test("the checker catches what an author gets wrong", () => {
    const good = setup("station-ace-queen");
    const said = (change: Partial<StackSetup>) =>
      checkStack([{ ...good, ...change }, ...POOL.slice(1, 5)])
        .filter((p) => p.severity === "error")
        .map((p) => p.message)
        .join("\n");
    expect(said({ holds: { BB: "Ah 8d" } })).toContain("Ah is in there twice");
    expect(said({ holds: {} })).toContain("what does BB have?");
    expect(said({ runout: "Qd 8s 4c 5h Jc" })).toContain("has to start Qd 8s 3c");
    expect(said({ tests: ["not-a-thing"] })).toContain("isn't in the glossary");
    expect(said({ spot: { ...good.spot, blinds: [2, 5] } })).toContain("write it at $1/$2");
    // Straddles are fine, in the order the dealer takes them.
    const pre = (line: string) => ({
      spot: { ...good.spot, line: { ...good.spot.line, pre: line } },
    });
    expect(said(pre("CO straddle, HJ raise 10, BB call"))).toContain("only UTG can straddle here");
    const { turn: _, ...streets } = good.coach.streets;
    expect(said({ coach: { ...good.coach, streets } })).toContain("no note for the turn");
    expect(said({ coach: { ...good.coach, about: "Your red cards" } })).toContain("name the suit");
  });

  test("the browser's half never imports it", () => {
    const src = join(import.meta.dir, "../../src/stack");
    for (const file of readdirSync(src).filter((f) => f.endsWith(".ts") && f !== "check.ts"))
      expect(readFileSync(join(src, file), "utf8")).not.toMatch(/from "\.\/pool/);
  });
});

describe("dealing", () => {
  test("the blinds follow the stack, and the depth never changes", () => {
    expect([200, 330, 1000, 1950, 60_000].map((s) => timesFor(200, s))).toEqual([1, 1, 5, 8, 300]);
    expect(timesFor(400, 200)).toBe(0.5);
    for (const s of POOL)
      for (const stack of [200, 777, 1000, 5150]) {
        const deal = dealSetup(s, stack);
        const depth = s.spot.stack ?? 200;
        expect(deal.spot.blinds).toEqual([deal.times, 2 * deal.times]);
        const most = Math.max(...Object.values(deal.spot.villains).map((v) => v?.stack ?? 0));
        expect(most).toBe(depth * deal.times);
        expect(most).toBeLessThanOrEqual(stack);
        expect(playDeal({ deal, actions: [], dice: "x" }).stacks[deal.spot.hero]).toBeLessThan(
          stack + 1,
        );
      }
  });

  test("the suits and dollars change in the coach's words as they do on the table", () => {
    const s = setup("rec-missed-draw");
    const plain = dealSetup(s, 200, 0, written);
    expect(plain.spot.cards).toBe(s.spot.cards);
    const deal = dealSetup(s, 1000, 0);
    const coach = coachFor(s, deal);
    expect(coach.whatIf[1]?.think).toContain("$525 folds them and $200 doesn't");
    expect(deal.spot.villains.BB?.notes).toContain("Called $200 with second pair");
    // Same shape: two suited cards stay suited, and match the same board cards.
    const suit = (text: string) => cards(text).map((c) => c[1]);
    const [a, b] = suit(deal.spot.cards);
    expect(a).toBe(b as string);
    expect(suit(deal.runout).filter((x) => x === a)).toHaveLength(2);
  });

  test("a setup's suits are different every time, for a long while", () => {
    expect(new Set(SUIT_SWAPS).size).toBe(24);
    const seen = Array.from({ length: 24 }, (_, i) => {
      const d = dealSetup({ ...setup("deep-set"), again: undefined }, 1000, i);
      return `${d.spot.cards}|${d.runout}`;
    });
    expect(new Set(seen).size).toBe(24);
  });
});

describe("playing", () => {
  test("anything legal plays to an end, and the chips add up", () => {
    for (const s of POOL)
      for (let seed = 1; seed <= 6; seed++) {
        const stack = [200, 1000, 3350][seed % 3] as number;
        const deal = dealSetup(s, stack, seed % 4);
        const actions = anyhow(deal, seed);
        const { over, view } = playDeal({ deal, actions, dice: "test" });
        expect(over).not.toBeNull();
        const total = view.seats.reduce((sum, x) => sum + (x?.stack ?? 0), 0);
        const began = Object.values(deal.spot.villains).reduce(
          (sum, v) => sum + (v?.stack ?? 0),
          0,
        );
        expect(total).toBe(Math.round((began + stack) * 100));
        expect(over?.net).toBeCloseTo((over?.stack ?? 0) - stack, 5);
        // Nobody could play for more than the hand was written for.
        expect(over?.net).toBeGreaterThanOrEqual(-(s.spot.stack ?? 200) * deal.times);
      }
  });

  test("the same line is the same hand, and the move before never changes", () => {
    const deal = dealSetup(setup("maniac-top-pair"), 1000);
    const actions = anyhow(deal, 5);
    const once = playDeal({ deal, actions, dice: "2026-12-24#1" });
    expect(playDeal({ deal, actions, dice: "2026-12-24#1" })).toEqual(once);
    for (let n = 0; n < actions.length; n++) {
      const part = playDeal({ deal, actions: actions.slice(0, n), dice: "2026-12-24#1" });
      expect(once.frames.slice(0, part.frames.length).map((f) => f.text)).toEqual(
        part.frames.map((f) => f.text),
      );
    }
  });

  test("a dollar more or less doesn't reroll what they do", () => {
    let same = 0;
    let all = 0;
    for (const s of ["station-ace-queen", "reg-jacks-king-high", "rec-missed-draw"])
      for (let day = 0; day < 12; day++) {
        const deal = dealSetup(setup(s), 1000);
        const bet = (to: number) =>
          playDeal({ deal, actions: [{ type: "bet", to }], dice: `${day}` }).frames.at(-1)?.act
            ?.verb;
        all++;
        if (bet(10_000) === bet(10_200)) same++;
      }
    expect(same / all).toBeGreaterThan(0.95);
  });

  test("a move that isn't legal is refused, in words", () => {
    const deal = dealSetup(setup("station-ace-queen"), 1000);
    const play = (action: Action) => () => playDeal({ deal, actions: [action], dice: "x" });
    expect(play({ type: "bet", to: 5 })).toThrow("Bet between $10 and $950.");
    expect(play({ type: "call" })).toThrow(StackMoveError);
    expect(play({ type: "draw", discard: [] } as unknown as Action)).toThrow(StackMoveError);
  });

  test("a straddled pot is the dealer's own, at any stack", () => {
    const first = (id: string, stack: number) => {
      const s = setup(id);
      const deal = dealSetup(s, stack, 0, written);
      const run = runDeal({ deal, actions: [], dice: "x" });
      return { deal, run, hand: run.played.view.hand };
    };
    // One, from under the gun, limped round: the last word before the flop, for nothing.
    const own = first("straddle-free-look", 200);
    expect(own.run.played.history[0]?.lines.slice(0, 2)).toEqual([
      "You straddle to $4",
      "HJ calls",
    ]);
    expect(own.run.played).toMatchObject({ pot: 15, toCall: 0 });
    // It goes up with the blinds, and a raise has to be twice it.
    const big = first("straddle-free-look", 1000);
    expect(big.deal.times).toBe(5);
    expect(big.run.played.pot).toBe(75);
    expect(big.hand?.options).toMatchObject({ canCheck: true, minTo: 4_000 });
    // Two of them, and the button's own when it's three-handed.
    expect(first("straddle-double-fives", 200).hand?.straddles.map((x) => x.amount)).toEqual([
      400, 800,
    ]);
    const three = first("straddle-last-word", 200);
    expect(three.run.played).toMatchObject({ toAct: "BTN", toCall: 8, pot: 17 });
    // Checking the option sees the flop, and the straddler goes first on it.
    const flop = runDeal({ deal: own.deal, actions: [{ type: "check" }], dice: "x" });
    expect(flop.played).toMatchObject({ street: "flop", pot: 15, heroToAct: true });
    expect(flop.decisions[0]).toMatchObject({ toCall: 0, raises: 0, pot: 1_500 });
    // The grading replays the same thing.
    const fold: Action[] = [{ type: "fold" }];
    const tens = first("straddle-thirty-deep", 120).deal;
    const coach = coachFor(setup("straddle-thirty-deep"), tens);
    expect(gradeHand({ deal: tens, actions: fold, dice: "x" }, coach, 60)[0]).toMatchObject({
      street: "pre",
      grade: "leak",
    });
  }, 60_000);

  test("nobody's cards are in it until they're shown", () => {
    for (const s of POOL)
      for (let seed = 1; seed <= 3; seed++) {
        const deal = dealSetup(s, 1000, seed);
        const actions = anyhow(deal, seed * 31);
        for (let n = 0; n <= actions.length; n++) {
          const played = playDeal({ deal, actions: actions.slice(0, n), dice: "test" });
          const shown = new Set(
            played.frames.flatMap((f) =>
              f.events.flatMap((e) => (e.type === "show" ? e.cards : [])),
            ),
          );
          const open = new Set([...played.board, ...cards(deal.spot.cards), ...shown]);
          const text = JSON.stringify(played);
          for (const c of [...cards(deal.runout), ...Object.values(deal.holds).flatMap(cards)])
            if (!open.has(c)) expect(text).not.toContain(`"${c}"`);
          // Not a single card that isn't on the board, in your hand or turned over.
          for (const [, c = ""] of text.matchAll(/"([2-9TJQKA][shdc])"/g))
            expect(open.has(c)).toBe(true);
          expect(played.over === null).toBe(n < actions.length);
        }
      }
  });
});

describe("grading", () => {
  test("the coach's word counts, and the estimate knows a leak without it", () => {
    const s = setup("maniac-top-pair");
    const deal = dealSetup(s, 1000);
    const quiet = { ...coachFor(s, deal), streets: {} };
    const fold: Action[] = [{ type: "check" }, { type: "fold" }];
    // Dice where they bet the flop.
    const dice = Array.from({ length: 20 }, (_, i) => `d${i}`).find(
      (d) => playDeal({ deal, actions: [{ type: "check" }], dice: d }).toCall > 0,
    ) as string;
    const [check, folded] = gradeHand({ deal, actions: fold, dice }, coachFor(s, deal), 120);
    expect(check).toMatchObject({ grade: "strong", by: "coach", act: "check" });
    expect(folded).toMatchObject({ grade: "leak", by: "coach" });
    const guess = gradeHand({ deal, actions: fold, dice }, quiet, 120);
    expect(guess.map((g) => [g.grade, g.by, g.say])).toEqual([
      ["strong", "estimate", null],
      ["leak", "estimate", null],
    ]);
    const { best, leak } = highlights(guess.map((graded) => ({ graded })));
    expect(best?.graded).toBe(guess[0] as (typeof guess)[0]);
    expect(leak?.graded).toBe(guess[1] as (typeof guess)[0]);
  }, 60_000);

  test("a bet of many pots is never a strong one just because our bots pay it", () => {
    const s = setup("station-ace-queen");
    const deal = dealSetup(s, 200, 0, written);
    const shove: Action[] = [{ type: "bet", to: 19_000 }];
    const [graded] = gradeHand({ deal, actions: shove, dice: "x" }, coachFor(s, deal), 80);
    expect(graded).toMatchObject({ grade: "fine", by: "estimate" });
    expect(graded?.say).toContain("Several times the pot");
    // Unless the setup says that's what it's for.
    const tens = setup("short-tens");
    const short = dealSetup(tens, 80, 0, written);
    const all: Action[] = [{ type: "raise", to: 8_000 }];
    expect(
      gradeHand({ deal: short, actions: all, dice: "x" }, coachFor(tens, short), 80)[0],
    ).toMatchObject({ grade: "strong", by: "coach" });
  }, 60_000);

  test("next to nothing isn't a bet, and all of it isn't a small one", () => {
    const flop = (to: number) => {
      const s = setup("king-you-could-have");
      const deal = dealSetup(s, 250, 0, written);
      return gradeHand({ deal, actions: [{ type: "bet", to }], dice: "x" }, coachFor(s, deal), 60);
    };
    // $47 in the middle, and a card worth betting at.
    expect(flop(200)[0]?.grade).toBe("fine");
    expect(flop(3_100)[0]).toMatchObject({ grade: "strong", by: "coach" });
    // The last $67 into a pot of $369 is a small share of it, and there's no more to bet.
    const s = setup("whale-raise-ace-king");
    const deal = dealSetup(s, 250, 0, written);
    const line: Action[] = [
      { type: "raise", to: 6_000 },
      { type: "bet", to: 12_300 },
      { type: "bet", to: 6_700 },
    ];
    const dice = Array.from({ length: 40 }, (_, i) => `d${i}`).find((d) => {
      try {
        return runDeal({ deal, actions: line, dice: d }).decisions.length === 3;
      } catch {
        return false;
      }
    }) as string;
    const shove = runDeal({ deal, actions: line, dice }).decisions[2];
    if (!shove) throw new Error("They never got there.");
    const coach = coachFor(s, deal);
    const word = coachOn(coach, shove, shove.action);
    expect(6_700 / shove.pot).toBeLessThan(0.45);
    expect(word?.grade).toBe("strong");
  }, 60_000);

  test("the estimate finds the plays everybody agrees on", () => {
    const look = (id: string) => {
      const deal = dealSetup(setup(id), 200, 0, written);
      const o = playDeal({ deal, actions: [], dice: "x" }).view.hand?.options;
      const move: Action = o?.kind === "bet" && o.canCheck ? { type: "check" } : { type: "fold" };
      const [decision] = runDeal({ deal, actions: [move], dice: "x" }).decisions;
      if (!decision) throw new Error("No decision.");
      return estimate({ decision, profiles: profilesOf(deal), count: 200 });
    };
    expect(look("nit-turn-raise")[0]?.label).toBe("Fold");
    expect(look("stranger-third-barrel")[0]?.label).toBe("Fold");
    expect(look("maniac-top-pair")[0]?.label).toBe("Check");
    expect(look("deep-set")[0]?.label).toMatch(/^Raise/);
    const bluff = look("rec-missed-draw");
    expect(bluff[0]?.label).toMatch(/^(All in|Bet \$105)/);
    // The same call twice: nothing in it is random.
    expect(look("rec-missed-draw")).toEqual(bluff);
  }, 60_000);
});

describe("the days", () => {
  const pool = (n: number): StackSetup[] =>
    Array.from({ length: n }, (_, i) => {
      const base = POOL[i % POOL.length] as StackSetup;
      return { ...base, id: `${base.id}-${i}`, level: ((i % 3) + 1) as 1 | 2 | 3 };
    });

  test("nothing comes back until everything has been played", () => {
    for (const n of [10, 12, 37, 100]) {
      const many = pool(n);
      const seen: string[] = [];
      for (let d = 0; d < 60; d++) {
        const day = dailySetups(addDays(FIRST_DAY, d), many);
        expect(new Set(day.map((h) => h.id)).size).toBe(HANDS);
        seen.push(...day.map((h) => h.id));
        for (const h of day) {
          const before = seen.slice(0, -HANDS).lastIndexOf(h.id);
          // Whole days apart: a day's own order is by difficulty.
          if (before >= 0)
            expect(d - Math.floor(before / HANDS)).toBeGreaterThanOrEqual(Math.floor(n / HANDS));
        }
      }
      expect(new Set(seen.slice(0, Math.ceil(n / HANDS) * HANDS)).size).toBe(n);
    }
  });

  test("a day climbs, and mixes who you play and what it's about", () => {
    for (let d = 0; d < 4; d++) {
      const day = dailySetups(addDays(FIRST_DAY, d), POOL).map((h) => setup(h.id));
      const levels = day.map((s) => s.level);
      expect(levels).toEqual([...levels].sort());
      expect(new Set(day.map((s) => s.tests[0])).size).toBe(HANDS);
      const types = day.map((s) => Object.values(s.spot.villains)[0]?.type);
      expect(new Set(types).size).toBeGreaterThanOrEqual(4);
    }
    expect(mixed(POOL)).toHaveLength(POOL.length);
  });

  test("a pool that grows doesn't bring yesterday back, or forget the suits it's used", () => {
    const small = pool(10);
    const big = pool(43);
    const past: { date: string; hands: { id: string; reuse: number }[] }[] = [];
    for (let d = 0; d < 9; d++) {
      const date = addDays(FIRST_DAY, d);
      past.push({ date, hands: dailySetups(date, small, past) });
    }
    const uses = new Map<string, number>();
    for (const h of past.flatMap((p) => p.hands)) {
      expect(h.reuse).toBe(uses.get(h.id) ?? 0);
      uses.set(h.id, (uses.get(h.id) ?? 0) + 1);
    }
    const next = dailySetups(addDays(FIRST_DAY, 9), big, past);
    const lately = new Set(past.slice(-7).flatMap((p) => p.hands.map((h) => h.id)));
    expect(next.some((h) => lately.has(h.id))).toBe(false);
  });

  test("the day is New York's", () => {
    expect(dayOf(Date.UTC(2026, 11, 25, 4, 59))).toBe("2026-12-24");
    expect(dayOf(Date.UTC(2026, 11, 25, 5, 0))).toBe("2026-12-25");
    expect(dayOf(Date.UTC(2026, 6, 1, 3, 59))).toBe("2026-06-30");
    expect(addDays("2026-03-07", 2)).toBe("2026-03-09");
    expect(daysBetween("2026-10-31", "2026-11-02")).toBe(2);
  });

  test("going broke gets you a stake, and the stake comes off", () => {
    expect(seatedWith(0)).toEqual({ stack: STAKE, staked: STAKE });
    expect(seatedWith(150)).toEqual({ stack: STAKE, staked: 50 });
    expect(seatedWith(STAKE)).toEqual({ stack: STAKE, staked: 0 });
    expect(scoreOf(640, 200)).toBe(440);
    expect(scoreOf(0, 200)).toBe(0);
  });
});

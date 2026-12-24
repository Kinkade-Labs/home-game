/**
 * What a session says is worth another look: two or three things that happened, each with the
 * lesson about it. Lessons are found by id, then by the idea they teach; if there isn't one yet,
 * the idea's glossary entry stands in.
 */

import type { Card } from "@home-game/dealer";
import type { ConceptId, PlayerType } from "@home-game/training";
import { PLAYERS } from "@home-game/training/players";
import { dollars } from "../../money";
import { allLessons, type Found, type ModuleRef } from "../content";
import { readHand } from "../kit/poker";
import { flowsOf, numbersOf } from "./numbers";
import type { HandStory } from "./story";
import { aType, holding } from "./words";

export interface Finding {
  id: string;
  /** What happened, plainly. */
  says: string;
  /** Lessons about it, the closest first. */
  lessons: string[];
  /** Ideas, for when none of those exist. */
  concepts: ConceptId[];
}

export interface Played {
  hands: readonly HandStory[];
  you: string;
  /** Your own cards, by hand. */
  mine: Record<number, Card[]>;
  /** Null for anybody you haven't been told about. */
  typeOf: (player: string) => PlayerType | null;
  name: (player: string) => string;
  /** What everyone sat down with, in big blinds. */
  stack: number;
}

const FOLDS_NOTHING = new Set<PlayerType | null>(["station", "whale"]);
const pct = (n: number, of: number) => Math.round((100 * n) / of);

export function findingsOf(p: Played): Finding[] {
  const { you, name, typeOf } = p;
  const hands = p.hands.filter((h) => h.done && h.players.some((x) => x.player === you));
  const n = numbersOf(hands, you);
  const out: Finding[] = [];
  const add = (id: string, says: string, lessons: string[], concepts: ConceptId[]) =>
    out.push({ id, says, lessons, concepts });

  // ---- single hands that cost something, the dearest first ----
  const rivers = hands.flatMap((hand) => {
    const river = hand.streets.find((s) => s.street === "river");
    const cards = p.mine[hand.number];
    if (!river || cards?.length !== 2) return [];
    return [{ hand, river, made: readHand(cards, river.board).made }];
  });
  const byCost = [...rivers].sort((a, b) => (a.hand.net[you] ?? 0) - (b.hand.net[you] ?? 0));

  for (const { hand, river, made } of byCost) {
    const bet = river.acts.findLastIndex(
      (a) => a.player === you && (a.did === "bet" || a.did === "raise"),
    );
    const caller = river.acts.slice(bet + 1).find((a) => a.did === "call")?.player;
    const nothing = /^(high-card|ace-high|plays-board|board-.*)$/.test(made.kind);
    if (bet < 0 || !caller || !nothing || (hand.net[you] ?? 0) >= 0) continue;
    const type = typeOf(caller);
    add(
      "bluff-called",
      FOLDS_NOTHING.has(type)
        ? `Hand ${hand.number}: you bluffed the river and ${name(caller)}, a ${type}, called. They call most things.`
        : `Hand ${hand.number}: your river bluff got called by ${name(caller)}. Was there a better hand they'd fold?`,
      [
        ...(type && FOLDS_NOTHING.has(type) ? [`players.the-${type}`] : []),
        "bluffing.who-folds",
        "bluffing.with-what",
      ],
      ["bluff", "inelastic"],
    );
    break;
  }
  for (const { hand, river } of byCost) {
    const last = river.acts.findLastIndex((a) => a.did === "bet" || a.did === "raise");
    const by = river.acts[last];
    const called = river.acts.slice(last + 1).some((a) => a.player === you && a.did === "call");
    const lost = -(hand.net[you] ?? 0);
    if (!by || by.player === you || !called || lost <= 0) continue;
    const type = typeOf(by.player);
    const who = `${name(by.player)}${type ? `, a ${type},` : ""}`;
    if (by.did === "raise")
      add(
        "raise-called",
        `Hand ${hand.number}: ${who} raised the river, you called, and it cost ${dollars(lost)}.`,
        ["facing-bets.late-raise", ...(type ? [`players.the-${type}`] : [])],
        ["bluff-catcher", "node"],
      );
    else
      add(
        "bet-called",
        `Hand ${hand.number}: you called ${who} on the river and lost ${dollars(lost)}. What did you beat?`,
        ["facing-bets.what-you-beat", "facing-bets.would-they", "facing-bets.price-and-the-guess"],
        ["bluff-catcher", "pot-odds"],
      );
    break;
  }

  // ---- a good hand that didn't get paid ----
  const quiet = rivers.find(({ hand, river, made }) => {
    const mine = river.acts.filter((a) => a.player === you);
    const good = /^(two-pair|.*-set|trips|straight|.*flush|full-house|quads|overpair)$/.test(
      made.kind,
    );
    return (
      good &&
      (hand.net[you] ?? 0) > 0 &&
      mine.length > 0 &&
      mine.every((a) => a.did === "check") &&
      river.acts.every((a) => a.did === "check")
    );
  });
  if (quiet)
    add(
      "missed-value",
      `Hand ${quiet.hand.number}: you had ${holding(quiet.made.label.split(",")[0] as string)} on the river and it went check, check. Who'd have paid?`,
      ["bet-or-check.last-bet", "bet-or-check.who-pays", "your-hand.streets-of-value"],
      ["thin-value", "value-bet"],
    );

  // ---- habits ----
  const around = hands.reduce((sum, h) => sum + h.players.length, 0) / Math.max(1, hands.length);
  if (n.hands >= 15 && around >= 4.5 && n.vpip / n.hands > 0.34)
    add(
      "loose",
      `You played ${n.vpip} of ${n.hands} hands (${pct(n.vpip, n.hands)}%). Most winning players at a table this size are nearer a quarter.`,
      ["preflop.opening", "preflop.facing-a-raise"],
      ["domination", "open-raise"],
    );
  if (n.limps >= 3 && n.limps > n.pfr)
    add(
      "limps",
      `You limped ${n.limps} times and raised ${n.pfr}. A raise can win at once; a limp can't.`,
      ["preflop.opening", "preflop.limpers"],
      ["limp", "isolation"],
    );
  if (n.bets + n.calls >= 8 && n.bets / (n.bets + n.calls) < 0.35)
    add(
      "passive",
      `After the flop you called ${n.calls} times and bet ${n.bets}. Good hands get paid by betting.`,
      ["bet-or-check.who-pays", "your-hand.six-jobs"],
      ["value-bet", "initiative"],
    );
  // Nothing at all in twelve is a one-in-twenty thing for somebody playing a normal amount.
  if (
    around >= 4.5 &&
    ((n.hands >= 25 && n.vpip / n.hands < 0.13) || (n.hands >= 12 && n.vpip === 0))
  )
    add(
      "tight",
      `You played ${n.vpip} of ${n.hands} hands. That may just be the cards, but this table might have paid for a few more.`,
      ["preflop.this-table", "preflop.last-to-act"],
      ["position", "isolation"],
    );

  // ---- who it was against ----
  const flows = Object.entries(flowsOf(hands, you)).sort((a, b) => a[1] - b[1]);
  const [worst, lost] = flows[0] ?? [];
  const against = worst ? typeOf(worst) : null;
  const big = hands[0]?.big ?? 200;
  // A few blinds one way or the other is nobody's lesson.
  if (worst && lost !== undefined && lost < -20 * big && against && against !== "unknown")
    add(
      "cost-you",
      `${name(worst)}, ${aType(PLAYERS[against].name)}, took ${dollars(Math.round(-lost / 100) * 100)} off you, more than anybody else.`,
      [`players.the-${against}`],
      [against],
    );
  if (p.stack >= 200)
    add(
      "deep",
      `You were ${p.stack} blinds deep. One pair is worth less when there's that much left to bet.`,
      ["depth.deep", "bet-sizing.leave-room"],
      ["deep", "implied-odds"],
    );
  if (p.stack <= 50)
    add(
      "short",
      `With ${p.stack} blinds there are two bets in a hand, not three.`,
      ["depth.short", "math.bets-left"],
      ["commitment", "spr"],
    );
  if (!out.length)
    add(
      "review",
      "Nothing stood out, which is a good session. Pick one hand and go through it slowly.",
      ["whole-hand.looking-back", "think.four-questions"],
      ["read", "range"],
    );
  return out;
}

export interface Suggestion {
  finding: Finding;
  /** The lesson, when it's been written. */
  found: Found<ModuleRef> | null;
  concept: ConceptId;
}

/** The first three worth doing, no lesson twice, ones you've finished only when nothing else fits. */
export function suggest(
  findings: readonly Finding[],
  modules: ModuleRef[],
  done: (lesson: string) => boolean,
): Suggestion[] {
  const all = allLessons(modules);
  const used = new Set<string>();
  const out: Suggestion[] = [];
  for (const finding of findings) {
    const fits = [
      ...finding.lessons.flatMap((id) => all.filter((l) => l.lesson.id === id)),
      ...finding.concepts.flatMap((c) => all.filter((l) => l.lesson.teaches.includes(c))),
    ].filter((l) => !used.has(l.lesson.id));
    const found = fits.find((l) => !done(l.lesson.id)) ?? fits[0] ?? null;
    if (found) used.add(found.lesson.id);
    out.push({ finding, found, concept: finding.concepts[0] as ConceptId });
    if (out.length === 3) break;
  }
  return out;
}

/**
 * How good each decision was: the coach's word where the setup has one, otherwise the estimate
 * (estimate.ts). Strong, fine or leak, never a number on its own: the opponents in the estimate
 * are our bots, so what it says about a few dollars isn't worth arguing over.
 */
import type { Action, HandState } from "@home-game/dealer";
import { HERO_ID } from "../spot/play";
import { estimate, type OptionValue, same } from "./estimate";
import { profilesOf, runDeal, type StackDecision, type StackPlay } from "./play";
import type { Coach, CoachChoice, Grade, StackStreet } from "./types";

export interface Graded {
  street: StackStreet;
  /** "You bet $35 (half pot)". */
  text: string;
  act: Action["type"];
  grade: Grade;
  /** Whose word that is. */
  by: "coach" | "estimate";
  /** The coach on this move, when there's something. */
  say: string | null;
  /** What the estimate liked most, when it's clearly better than what they did. */
  better: { label: string; worth: number } | null;
  /** Everything compared, best first; `worth` is over folding, in cents. An estimate. */
  options: { label: string; worth: number; made: boolean }[];
  /** What it was worth over the best other idea (bigger is better), in big blinds. An estimate. */
  gained: number;
  /** What it gave up next to the best option, in big blinds. An estimate. */
  lost: number;
}

type Idea = "fold" | "passive" | "money";
const ideaOf = (a: Action): Idea => (a.type === "fold" ? "fold" : "to" in a ? "money" : "passive");

/** Shares of what was at stake that a move can give up. The right idea in the wrong size is milder. */
const ALLOW = { size: { strong: 0.12, fine: 0.4 }, idea: { strong: 0.07, fine: 0.2 } };

function byEstimate(options: readonly OptionValue[], made: OptionValue, pot: number): Grade {
  const best = options[0] as OptionValue;
  const lost = Math.max(0, best.ev - made.ev - 0.7 * made.give);
  const share = lost / Math.max(pot, best.ev);
  const allow = ideaOf(best.action) === ideaOf(made.action) ? ALLOW.size : ALLOW.idea;
  return share <= allow.strong ? "strong" : share <= allow.fine ? "fine" : "leak";
}

/** A bet as a share of the pot; a raise as a share of the pot after calling. */
export function shareOf(
  d: Pick<StackDecision, "state" | "pot" | "toCall">,
  action: Action,
): number {
  if (!("to" in action)) return 0;
  const p = d.state.players[HERO_ID];
  const already = p?.committed ?? 0;
  // Chips past what anybody can call aren't part of the bet.
  const most = Math.max(
    0,
    ...Object.values((d.state as HandState).players)
      .filter((x) => x.id !== HERO_ID && !x.folded)
      .map((x) => x.committed + x.stack),
  );
  return (Math.min(action.to, most) - already - d.toCall) / Math.max(1, d.pot + d.toCall);
}

/**
 * Past this many pots a bet isn't "a big one" any more, whatever the bots would do with it: the
 * coach's open-ended "bet" and "raise" don't cover it, and it's never better than fine. A setup
 * where it is right says so with a `size` or `to` that reaches that far.
 */
const HUGE = 3;
const HUGE_SAYS =
  "Several times the pot. What you beat mostly folds and what beats you doesn't, so you've put a " +
  "lot at risk to win a little. When it does get called by worse, a normal bet was on its way to " +
  "the same money.";

/** What the coach says about a move here, if anything. */
export function coachOn(
  coach: Coach,
  d: Pick<StackDecision, "street" | "state" | "pot" | "toCall" | "raises">,
  action: Action,
): CoachChoice | null {
  const share = shareOf(d, action);
  const to = "to" in action ? action.to / 100 : 0;
  // Before the flop somebody's open is a first bet too.
  const facing = d.toCall === 0 ? null : d.raises >= 2 ? "raise" : "bet";
  return (
    coach.streets[d.street]?.choices.find(
      (c) =>
        c.act === action.type &&
        (!c.facing || c.facing === facing) &&
        (c.size || c.to || share <= HUGE) &&
        (!c.to || (to >= c.to[0] && to <= c.to[1])) &&
        (!c.size || (share >= c.size[0] - 0.005 && share <= c.size[1] + 0.005)),
    ) ?? null
  );
}

export function gradeDecision(
  decision: StackDecision,
  play: StackPlay,
  coach: Coach,
  count?: number,
): Graded {
  const { deal } = play;
  const bb = (deal.spot.blinds?.[1] ?? 2) * 100;
  const options = estimate({ decision, profiles: profilesOf(deal), count });
  const made = options.find((o) => same(o.action, decision.action)) as OptionValue;
  const best = options[0] as OptionValue;
  const other = options.find((o) => ideaOf(o.action) !== ideaOf(made.action));
  const word = coachOn(coach, decision, decision.action);
  const huge = !word && shareOf(decision, decision.action) > HUGE;
  const likes = byEstimate(options, made, decision.pot);
  const guess = huge && likes === "strong" ? "fine" : likes;
  const grade = word?.grade ?? guess;
  return {
    street: decision.street,
    text: decision.text,
    act: decision.action.type,
    grade,
    by: word?.grade ? "coach" : "estimate",
    say: word?.say ?? (huge ? HUGE_SAYS : null),
    better:
      guess !== "strong" && best !== made
        ? { label: best.label, worth: Math.round(best.ev - made.ev) }
        : null,
    options: options.map((o) => ({ label: o.label, worth: Math.round(o.ev), made: o === made })),
    gained: (made.ev - (other?.ev ?? made.ev)) / bb,
    lost: Math.max(0, best.ev - made.ev) / bb,
  };
}

/** A finished hand, decision by decision. A second or so of work on a phone for each. */
export function gradeHand(play: StackPlay, coach: Coach, count?: number): Graded[] {
  return runDeal(play).decisions.map((d) => gradeDecision(d, play, coach, count));
}

const SCORE: Record<Grade, number> = { strong: 1, fine: 0.5, leak: 0 };
/** 0 to 1, for the practice record. */
export const scoreOfGrades = (grades: readonly Graded[]): number =>
  grades.length ? grades.reduce((sum, g) => sum + SCORE[g.grade], 0) / grades.length : 1;

/** Across a day: the decision that did the most, and the one that gave up the most. */
export function highlights<T extends { graded: Graded }>(all: readonly T[]) {
  const top = (list: T[], by: "gained" | "lost") =>
    [...list].sort((a, b) => b.graded[by] - a.graded[by])[0] ?? null;
  const strong = all.filter((x) => x.graded.grade === "strong");
  const leaks = all.filter((x) => x.graded.grade === "leak");
  return { best: top(strong, "gained"), leak: top(leaks, "lost") };
}

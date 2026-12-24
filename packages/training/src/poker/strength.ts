/**
 * How strong is this hand, in the terms a bet is planned in? A default valuation, not a truth.
 *
 * The idea: betting makes people fold their worst hands, so what a bet is called by is the top of
 * their range. We take the range they'd have, order it by its own equity, and ask how your hand does
 * against the best half (roughly who's left after one real bet), the best 30% (two bets) and the
 * best 15% (three, or stacks). Ahead of the 15%: play for stacks. Of the 30%: thick, two streets of
 * value. Of the half: thin, one. Behind all of those, a hand with outs to something big is a draw, a
 * hand that still beats a fair share of the whole range is for showdown, and the rest is air.
 *
 * What it leaves out, on purpose: how deep you are, who acts, how many players there are, and how
 * this particular person calls. A station's "best half" is most of what they hold, so give a wider
 * range; a nit's third bet is far tighter than 15%. Those are the reader's part of the job.
 */

import { TYPICAL_RANGE } from "./board";
import { comboKey, noOverlap, toBoard, toCombo } from "./cards";
import { equity, rangeVsRange } from "./equity";
import { liveCombos } from "./ranges";
import { hasSomething, readHand } from "./read-hand";
import type { CardsLike, RangeLike, Strength, StrengthBucket, WeightedCombo } from "./types";

/** Enough boards to order a range; the hand itself is measured exactly. */
const ORDERING_BOARDS = 200;

/** Ahead of the hands that call. */
const AHEAD = 0.5;
/** Ahead of the best 15% with room to spare, as the hands that raise are better than that. */
const STACKS = 0.62;
/** Enough of the whole range beaten to want to see a showdown; a pair needs less than ace high. */
const SHOWDOWN = 0.38;
const SHOWDOWN_PAIR = 0.25;

const ordered = new Map<string, WeightedCombo[]>();

/** A range's combos on a board, the ones with the most equity against the rest of it first. */
function bestFirst(range: RangeLike, board: readonly string[]): WeightedCombo[] {
  const key = typeof range === "string" ? `${range}|${board.join("")}` : undefined;
  const known = key && ordered.get(key);
  if (known) return known;
  const result = rangeVsRange(range, range, board, { samples: ORDERING_BOARDS, seed: 1 });
  const combos = result.combos.map(({ cards, weight }) => ({ cards, weight }));
  if (key) {
    if (ordered.size >= 60) ordered.delete(ordered.keys().next().value as string);
    ordered.set(key, combos);
  }
  return combos;
}

function topOf(combos: readonly WeightedCombo[], share: number): WeightedCombo[] {
  const all = combos.reduce((sum, { weight }) => sum + weight, 0);
  const out: WeightedCombo[] = [];
  let taken = 0;
  for (const combo of combos) {
    if (taken >= all * share - 1e-9) break;
    out.push(combo);
    taken += combo.weight;
  }
  return out;
}

export function strengthBucket(hole: CardsLike, board: CardsLike, vsRange?: RangeLike): Strength {
  const hand = toCombo(hole);
  const cards = toBoard(board);
  if (cards.length === 0)
    throw new RangeError("Strength is measured on a board: deal a flop first");
  noOverlap(hand, cards);
  const range = vsRange ?? TYPICAL_RANGE;
  const live = liveCombos(range, [...hand, ...cards]);
  if (live.length === 0) throw new RangeError("That range has no hands left on this board");
  const possible = new Set(live.map((combo) => comboKey(combo.cards)));
  const best = bestFirst(range, cards).filter((combo) => possible.has(comboKey(combo.cards)));
  const against = (share: number) =>
    equity({ hand, board: cards, range: { combos: topOf(best, share) } }).equity;

  const reading = readHand(hand, cards);
  const vsAll = against(1);
  const [top50, top30, top15] = [against(0.5), against(0.3), against(0.15)];
  const outs = reading.outs.length;
  const inputs: Strength["inputs"] = {
    equity: vsAll,
    equityVsTop50: top50,
    equityVsTop30: top30,
    equityVsTop15: top15,
    outs,
    made: reading.made.kind,
    draws: reading.draws.map((draw) => draw.kind),
    vs: vsRange === undefined ? "default" : "given",
  };
  const say = (bucket: StrengthBucket, why: string): Strength => ({ bucket, why, inputs });
  const pct = (share: number) => `${Math.round(share * 100)}%`;
  const whose = vsRange === undefined ? "a normal range" : "their range";
  const river = cards.length === 5;
  const drawing = reading.draws.some((draw) => draw.kind === "overcards") ? outs >= 4 : outs >= 8;

  // A hand that has made nothing isn't value, however much equity its draw has.
  if (hasSomething(reading.made.kind)) {
    if (top15 >= STACKS) {
      return say(
        "stacks",
        `Still ${pct(top15)} against the best 15% of ${whose}: happy to get it all in.`,
      );
    }
    if (top30 >= AHEAD) {
      return say(
        "thick",
        `${pct(top30)} against the best 30% of ${whose}, ${pct(top15)} against the best 15%: ${river ? "worth a real bet, not your stack" : "good for two bets, not a third"}.`,
      );
    }
    if (top50 >= AHEAD) {
      return say(
        "thin",
        `${pct(top50)} against the best half of ${whose}, ${pct(top30)} against the best 30%: ${river ? "worth a small bet" : "worth one bet"}.`,
      );
    }
  }
  if (drawing) {
    return say(
      "draw",
      `${outs} outs to a straight, a flush or better, and ${pct(vsAll)} against ${whose}.`,
    );
  }
  if (vsAll >= SHOWDOWN || (hasSomething(reading.made.kind) && vsAll >= SHOWDOWN_PAIR)) {
    return say(
      "showdown",
      `${pct(vsAll)} against all of ${whose}, ${pct(top50)} against the half that calls a bet: better shown down than bet.`,
    );
  }
  return say(
    "air",
    `${pct(vsAll)} against ${whose}, and ${outs === 0 ? "no" : `only ${outs}`} outs to a big hand.`,
  );
}

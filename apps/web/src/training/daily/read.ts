/** What they could have had when you were deciding, and what they were doing: for going over a hand. */
import type { LogEvent } from "@home-game/dealer";
import {
  type Decision,
  decisionsOf,
  type RangeShape,
  rangeAfter,
  rangeShape,
} from "@home-game/training/bots";
import { type Deal, profilesOf, type StackDecision } from "@home-game/training/stack";
import { seatId } from "../kit/spot";

export interface SeatRange extends RangeShape {
  seat: string;
}

/** Everybody who was still in when you had your first decision of a street. */
export function rangesAt(deal: Deal, d: StackDecision): SeatRange[] {
  const profiles = profilesOf(deal);
  return Object.keys(deal.holds).flatMap((seat) => {
    const player = seatId(seat as never, deal.spot.hero);
    const profile = profiles[player];
    if (!profile || d.state.players[player]?.folded) return [];
    const range = rangeAfter({ profile, player, log: d.log, dead: deal.spot.cards });
    return [{ seat, ...rangeShape(range, d.state.boards[0] ?? []) }];
  });
}

/** The parts of a range worth naming, strongest first; the slivers go in with whatever's next. */
export function partsOf(holds: RangeShape["holds"]): RangeShape["holds"] {
  const named = holds.filter((h) => h.share >= 0.03);
  const total = named.reduce((sum, h) => sum + h.share, 0);
  return named.map((h) => ({ ...h, share: h.share / total }));
}

/** What somebody chose after so much of the log. */
export function choicesAfter(log: readonly LogEvent[], player: string, from: number): Decision[] {
  return decisionsOf(log, player).slice(decisionsOf(log.slice(0, from), player).length);
}

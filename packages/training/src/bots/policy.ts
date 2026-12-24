/**
 * The bots' one brain. `policy` says how often this kind of player does each thing with this hand
 * here. `decide` rolls the dice on it for a seat at the table; `rangeAfter` runs it backwards over
 * every hand they could hold, to say what they have after what they did.
 *
 * Privacy: a situation comes from the public log and a player's own `HandView`. Nothing here takes
 * a table's or a hand's state, so there's no way for another player's cards to get in.
 */
import type { Action, Card, HandView, LogEvent, Random } from "@home-game/dealer";
import { cardId, toCards } from "../poker/cards";
import type { CardsLike, WeightedCombo, WeightedRange } from "../poker/types";
import { COMBOS, comboAt, HIGH, indexOf, LOW } from "./board";
import type { Choice } from "./choice";
import { postflop, postflopSpot } from "./postflop";
import { preflop } from "./preflop";
import type { Profile } from "./profile";
import {
  type Decision,
  decisionsOf,
  HandLog,
  type Situation,
  STREET_NAMES,
  situationOf,
} from "./situation";

/** What this player does with this hand here, and how often. The chances add up to 1. */
export function policy(situation: Situation, combo: CardsLike, profile: Profile): Choice[] {
  return policyAt(situation)(indexOf(toCards(combo)), profile);
}

/** The same for many hands in one situation: the board is read once. */
function policyAt(s: Situation): (combo: number, profile: Profile) => Choice[] {
  if (s.street === 0) return (i, profile) => preflop(s, i, profile);
  const spot = postflopSpot(s);
  return (i, profile) => postflop(spot, i, profile);
}

export interface DecideInput {
  /** The player's own view (`handView(state, them, …)`). */
  view: HandView;
  /** What everyone has seen this hand, from its `hand-start`. */
  log: readonly LogEvent[];
  profile: Profile;
  random: Random;
}

/**
 * This player's move, always one the dealer allows. Null when it isn't a Hold'em decision this
 * brain knows (another game, two boards), so the simple bot can make it.
 */
export function decide({ view, log, profile, random }: DecideInput): Action | null {
  const options = view.options;
  if (view.game !== "nlhe" || !view.you || !options) return null;
  const roll = random.nextUint32() / 0x1_0000_0000;
  if (options.kind === "straddle") {
    return { type: roll < profile.dials.straddles ? "straddle" : "no-straddle" };
  }
  if (options.kind !== "bet" || view.boards.length !== 1 || view.you.cards.length !== 2)
    return null;
  const choices = policy(situationOf(view, log), view.you.cards, profile);
  let left = roll;
  let pick = choices.at(-1) as Choice;
  for (const c of choices) {
    left -= c.p;
    if (left < 0) {
      pick = c;
      break;
    }
  }
  return legal(pick, options);
}

/** The choice as an action, held to the dealer's limits. */
function legal(choice: Choice, o: Extract<HandView["options"], { kind: "bet" }>): Action {
  if ((choice.act === "bet" || choice.act === "raise") && o.canRaise && choice.to !== undefined) {
    const to = Math.min(o.maxTo, Math.max(o.minTo, Math.round(choice.to)));
    return { type: o.opening ? "bet" : "raise", to };
  }
  if (o.canCheck) return { type: "check" };
  if (choice.act === "fold" && o.toCall > 0) return { type: "fold" };
  return { type: "call" };
}

// ---------------------------------------------------------------------------------------------
// Backwards: what they have
// ---------------------------------------------------------------------------------------------

export interface RangeAfterInput {
  profile: Profile;
  /** Whose range. */
  player: string;
  /** The hand's public log, from its `hand-start`, as far as you want to go. */
  log: readonly LogEvent[];
  /** Cards you know they don't have: yours. The board is taken out for you. */
  dead?: CardsLike;
}

export interface StreetRange {
  street: (typeof STREET_NAMES)[number];
  board: Card[];
  /** What they did on this street. */
  did: Pick<Decision, "did" | "to">[];
  /** What they have after it. The likeliest hands weigh 1. */
  range: WeightedRange;
}

/** How likely somebody who plays like `choices` was to do what they did. */
function likelihood(choices: readonly Choice[], { did, to }: Decision): number {
  let sure = 0;
  let close = 0;
  const sized = did === "bet" || did === "raise";
  for (const c of choices) {
    if (sized ? c.act !== "bet" && c.act !== "raise" : c.act !== did) continue;
    sure += c.p;
    if (!sized || c.to === undefined || to === undefined) {
      close += c.p;
      continue;
    }
    const away = Math.log(c.to / to) / 0.24;
    close += c.p * Math.exp(-0.5 * away * away);
  }
  // A size they wouldn't usually pick still counts a little as "they bet", and anybody can
  // surprise you once.
  return 0.0004 + 0.12 * sure + 0.88 * close;
}

/**
 * What this kind of player holds after each street of a hand, by asking what they'd have done with
 * every hand they could have. A fold is left out: the last range is the one they folded from. Cards
 * shown in the log are ignored; it only uses what they did.
 */
export function rangesByStreet({
  profile,
  player,
  log,
  dead = [],
}: RangeAfterInput): StreetRange[] {
  const weights = new Float64Array(COMBOS).fill(1);
  const gone = new Uint8Array(52);
  for (const card of toCards(dead)) gone[cardId(card)] = 1;

  const hand = new HandLog();
  const boards: Card[][] = [[]];
  for (const event of log) {
    hand.apply(event);
    if (event.type === "board" && event.board === 0) boards[hand.streetNow] = hand.board;
  }
  for (const card of hand.board) gone[cardId(card)] = 1;
  for (let i = 0; i < COMBOS; i++) {
    if (gone[HIGH[i] as number] || gone[LOW[i] as number]) weights[i] = 0;
  }

  const out: StreetRange[] = [];
  const decisions = decisionsOf(log, player);
  for (let street = 0; street < boards.length; street++) {
    const here = decisions.filter((d) => d.situation.street === street);
    for (const decision of here) {
      if (decision.did === "fold") continue;
      const ask = policyAt(decision.situation);
      let top = 0;
      for (let i = 0; i < COMBOS; i++) {
        const w = weights[i] as number;
        if (w === 0) continue;
        const now = w * likelihood(ask(i, profile), decision);
        weights[i] = now;
        if (now > top) top = now;
      }
      if (top > 0) for (let i = 0; i < COMBOS; i++) weights[i] = (weights[i] as number) / top;
    }
    out.push({
      street: STREET_NAMES[street] as StreetRange["street"],
      board: boards[street] ?? [],
      did: here.map(({ did, to }) => (to === undefined ? { did } : { did, to })),
      range: rangeOf(weights),
    });
    if (here.some((d) => d.did === "fold")) break;
  }
  return out;
}

/** What this kind of player holds after everything in the log. */
export function rangeAfter(input: RangeAfterInput): WeightedRange {
  return (rangesByStreet(input).at(-1) as StreetRange).range;
}

/** Leaves out what's there less than one time in a hundred and fifty. */
function rangeOf(weights: Float64Array): WeightedRange {
  const combos: WeightedCombo[] = [];
  for (let i = COMBOS - 1; i >= 0; i--) {
    const weight = weights[i] as number;
    if (weight < 1 / 150) continue;
    combos.push({ cards: comboAt(i), weight: Math.min(1, Number(weight.toFixed(4))) });
  }
  return { combos };
}

/**
 * The arithmetic of a poker decision. Shares, odds and equities are 0..1; money is in any one unit
 * (dollars, big blinds) as long as it's the same one. "Pot" always says which pot it means, since
 * using the wrong one is the usual mistake.
 */

function positive(value: number, what: string): number {
  if (!(value > 0) || !Number.isFinite(value)) throw new RangeError(`${what} must be above zero`);
  return value;
}

function atLeastZero(value: number, what: string): number {
  if (!(value >= 0) || !Number.isFinite(value)) throw new RangeError(`${what} can't be below zero`);
  return value;
}

/** The equity a call needs to break even. `potBeforeCall` includes their bet, not your call. */
export function potOdds(call: number, potBeforeCall: number): number {
  return positive(call, "The call") / (atLeastZero(potBeforeCall, "The pot") + call);
}

/** How often a bluff with no equity has to work. `pot` is what's there before you bet. */
export function foldsNeeded(bet: number, pot: number): number {
  return positive(bet, "The bet") / (positive(pot, "The pot") + bet);
}

/**
 * Minimum defence: how much of a range has to continue so a pure bluff only breaks even. The
 * balanced answer, and the thing to leave behind against someone who never bluffs.
 */
export function mdf(bet: number, pot: number): number {
  return 1 - foldsNeeded(bet, pot);
}

/** Stack-to-pot ratio: the smaller stack behind, over the pot as the street starts. */
export function spr(effectiveStack: number, pot: number): number {
  return atLeastZero(effectiveStack, "The stack") / positive(pot, "The pot");
}

/**
 * The one share of the pot that, bet and called on every street left, gets the last dollar in on
 * the last one. Each called bet makes the pot `1 + 2 × share` times bigger.
 */
export function sizeForStacksIn(
  pot: number,
  stack: number,
  streets: number,
): { share: number; bets: number[]; pots: number[] } {
  positive(pot, "The pot");
  positive(stack, "The stack");
  if (!Number.isInteger(streets) || streets < 1) throw new RangeError("Streets: 1, 2 or 3");
  const share = (((pot + 2 * stack) / pot) ** (1 / streets) - 1) / 2;
  const bets: number[] = [];
  const pots: number[] = [];
  let now = pot;
  for (let i = 0; i < streets; i++) {
    pots.push(now);
    bets.push(now * share);
    now += 2 * now * share;
  }
  return { share, bets, pots };
}

/**
 * The chance of hitting at least one of your outs, exactly. `unseen` is the cards you can't see:
 * 47 on the flop, 46 on the turn (two fewer when their hand is face up).
 */
export function outsToEquity(
  outs: number,
  cardsToCome: 1 | 2,
  unseen: number = cardsToCome === 2 ? 47 : 46,
): number {
  if (!Number.isInteger(outs) || outs < 0 || outs > unseen) {
    throw new RangeError(`Outs must be a whole number from 0 to ${unseen}`);
  }
  if (cardsToCome === 1) return outs / unseen;
  return 1 - ((unseen - outs) * (unseen - outs - 1)) / (unseen * (unseen - 1));
}

/** The shortcut: two points an out with one card to come, four with two. */
export function ruleOfTwoAndFour(outs: number, cardsToCome: 1 | 2): number {
  return Math.min(1, (outs * (cardsToCome === 2 ? 4 : 2)) / 100);
}

/**
 * What a bet makes on average, next to giving up and winning nothing: `pot` when they fold, and
 * your equity in the bigger pot when they call. It assumes no more betting after a call, so it's
 * exact for a river bet or an all-in and a sketch otherwise. `equity` is against the hands that call.
 */
export function evOfBet(input: {
  bet: number;
  pot: number;
  folds: number;
  equity: number;
}): number {
  const { bet, pot, folds, equity } = input;
  positive(bet, "The bet");
  return folds * pot + (1 - folds) * (equity * (pot + 2 * bet) - bet);
}

/** What a call makes on average against folding (zero). `pot` includes their bet. */
export function evOfCall(input: { call: number; pot: number; equity: number }): number {
  const { call, pot, equity } = input;
  positive(call, "The call");
  return equity * (pot + call) - call;
}

/**
 * What you still have to win later, on average each time you get there, for the call to break even.
 * Zero when the pot already pays you. `pot` includes their bet.
 */
export function impliedNeeded(call: number, pot: number, equity: number): number {
  positive(call, "The call");
  positive(equity, "The equity");
  return Math.max(0, call / equity - call - pot);
}

/** Bluffs as a share of a balanced betting range: the caller's pot odds. `pot` is before the bet. */
export function bluffShare(bet: number, pot: number): number {
  return potOdds(bet, pot + bet);
}

/** Combos of a pocket pair with this many of the rank left: 4 → 6, 3 → 3, 2 → 1. */
export function pairCombos(cardsLeft = 4): number {
  return (cardsLeft * (cardsLeft - 1)) / 2;
}

/** Combos of two different ranks, suited and offsuit together: 4 × 4 → 16, 3 × 4 → 12. */
export function unpairedCombos(leftA = 4, leftB = 4): number {
  return leftA * leftB;
}

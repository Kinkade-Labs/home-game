/**
 * The pace of an all-in runout: nobody can bet any more, so the board comes a street at a time and
 * the wait is the fun of it. The table waits this long before the next hand (table.ts), and the
 * screens deal at the same pace, so both work from here.
 *
 * Each street waits longer than the one before it, and the bigger the pot (in big blinds) the longer
 * every wait, up to `BIG`. Suspense, not a delay: Hunter watched a slower one (Dec 23) and it dragged.
 */

/** Pots this small get the shortest waits, and this big the longest, in big blinds. */
const SMALL = 40;
const BIG = 250;

export interface RunoutPace {
  /** With the hands face up, before the first card. */
  lead: number;
  /** After each street, in order; the last is the moment before the pot goes to anyone. */
  after: number[];
}

/** `streets`: how many are still to come (3 before the flop). All in ms. */
export function runoutPace(streets: number, potInBlinds: number): RunoutPace {
  const big = Math.min(1, Math.max(0, (potInBlinds - SMALL) / (BIG - SMALL)));
  const wait = 1_200 + 1_000 * big;
  return {
    lead: Math.round(wait * 0.8),
    after: Array.from({ length: streets }, (_, i) => {
      const left = streets - 1 - i;
      // Nothing left to come; the river next; the turn next.
      return Math.round(left === 0 ? 900 + 300 * big : left === 1 ? wait * 1.25 : wait);
    }),
  };
}

/**
 * How long a table waits after a runout, for the whole of it to be shown and read. `boards` is 2 for
 * a hand run twice (one after the other) or a double board (side by side).
 */
export function runoutMs(o: {
  streets: number;
  potInBlinds: number;
  boards: number;
  runs: 1 | 2;
  /** Pots and shares paid, each shown on its own. */
  awards: number;
}): number {
  const { lead, after } = runoutPace(o.streets, o.potInBlinds);
  const waits = after.reduce((a, b) => a + b, 0);
  // The last action and the hands turning up; the cards landing; each pot; time to read it.
  const total =
    3_400 +
    lead +
    o.runs * waits +
    o.streets * o.boards * 400 +
    (o.runs - 1) * 300 +
    o.awards * 3_300 +
    3_000;
  return Math.min(45_000, total);
}

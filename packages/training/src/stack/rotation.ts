/**
 * Which five hands a day gets. The pool is put in one order, mixed so that neighbours differ in
 * who you're playing, the street, the seat and the idea; the days walk along it five at a time and
 * go round again. So a setup only comes back once every other one has been played, with its suits
 * dealt again (deal.ts). A day's five go easiest first.
 */
import { addDays, daysBetween, FIRST_DAY, HANDS } from "./day";
import { hash } from "./deal";
import type { StackSetup } from "./types";

export interface DaySetup {
  id: string;
  /** How many times it had been used before. */
  reuse: number;
}

const streetOf = ({ spot: { line } }: StackSetup) =>
  line.river ? "river" : line.turn ? "turn" : line.flop ? "flop" : "pre";
const typesOf = ({ spot }: StackSetup) => Object.values(spot.villains).map((v) => v?.type);

function alike(a: StackSetup, b: StackSetup): number {
  let score = 0;
  if (typesOf(a).some((t) => typesOf(b).includes(t))) score += 3;
  if (a.tests[0] === b.tests[0]) score += 4;
  score += a.tests.filter((t) => b.tests.includes(t)).length;
  if (streetOf(a) === streetOf(b)) score += 1;
  if (a.level === b.level) score += 1.5;
  if (a.spot.hero === b.spot.hero) score += 1;
  return score;
}

const orders = new WeakMap<readonly StackSetup[], StackSetup[]>();

/** The pool in the order it's played, whatever order it was written in. */
export function mixed(pool: readonly StackSetup[]): StackSetup[] {
  const known = orders.get(pool);
  if (known) return known;
  const left = [...pool].sort((a, b) => hash(a.id) - hash(b.id) || (a.id < b.id ? -1 : 1));
  const out: StackSetup[] = [];
  while (left.length) {
    const near = out.slice(-(HANDS - 1));
    let pick = 0;
    let least = Number.POSITIVE_INFINITY;
    left.forEach((s, i) => {
      const score = near.reduce((sum, n) => sum + alike(s, n), 0);
      if (score < least) {
        least = score;
        pick = i;
      }
    });
    out.push(...left.splice(pick, 1));
  }
  orders.set(pool, out);
  return out;
}

/**
 * The day's five. `past` is the days already dealt: with it, a pool that has grown or changed
 * since still never brings back a recent hand, and a setup's suits carry on from its last time.
 */
export function dailySetups(
  date: string,
  pool: readonly StackSetup[],
  past: readonly { date: string; hands: readonly DaySetup[] }[] = [],
): DaySetup[] {
  const order = mixed(pool);
  const n = order.length;
  if (n < HANDS) throw new Error(`A day needs ${HANDS} setups; the pool has ${n}.`);
  const start = daysBetween(FIRST_DAY, date) * HANDS;
  const since = addDays(date, -(Math.floor(n / HANDS) - 1));
  const before = past.filter((d) => d.date < date);
  const recent = new Set(
    before.filter((d) => d.date >= since).flatMap((d) => d.hands.map((h) => h.id)),
  );
  const picked: { setup: StackSetup; reuse: number }[] = [];
  const walk = (skip: ReadonlySet<string>) => {
    for (let i = 0; i < n && picked.length < HANDS; i++) {
      const at = start + i;
      const setup = order[((at % n) + n) % n] as StackSetup;
      if (skip.has(setup.id) || picked.some((p) => p.setup === setup)) continue;
      const used = before.flatMap((d) => d.hands).filter((h) => h.id === setup.id);
      const reuse = past.length
        ? Math.max(-1, ...used.map((h) => h.reuse)) + 1
        : Math.max(0, Math.floor(at / n));
      picked.push({ setup, reuse });
    }
  };
  walk(recent);
  walk(new Set());
  return picked
    .sort((a, b) => a.setup.level - b.setup.level)
    .map(({ setup, reuse }) => ({ id: setup.id, reuse }));
}

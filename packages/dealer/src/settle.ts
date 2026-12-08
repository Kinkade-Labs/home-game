/**
 * The settle-up: who's up, who's down, and the fewest payments that square it. Money moves outside
 * Home Game (Venmo); this only says who pays whom.
 *
 * The fewest payments: split the players into as many groups as possible that each net to zero;
 * a group of k settles in k - 1 payments, so more groups means fewer payments. Exact for up to
 * 16 players with money to move (an exhaustive search over subsets); beyond that, one group.
 */
import type { Ledger } from "./table";

export interface Payment {
  from: string;
  to: string;
  amount: number;
}

/** Each player's net for the game: cashed out minus bought in. */
export function nets(ledger: Record<string, Ledger>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(ledger).map(([player, l]) => [player, l.cashedOut - l.boughtIn]),
  );
}

export function fewestPayments(balances: Record<string, number>): Payment[] {
  const players = Object.entries(balances)
    .filter(([, amount]) => amount !== 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const total = players.reduce((sum, [, amount]) => sum + amount, 0);
  if (total !== 0) throw new Error(`The nets don't add up: they're off by ${total}.`);
  if (players.length === 0) return [];
  const groups = players.length <= 16 ? zeroSumGroups(players) : [players];
  return groups.flatMap(settleGroup);
}

/** The partition of players into the most groups that each net to zero. */
function zeroSumGroups(players: [string, number][]): [string, number][][] {
  const n = players.length;
  const full = (1 << n) - 1;
  const sum = new Float64Array(1 << n);
  const best = new Int8Array(1 << n);
  for (let mask = 1; mask <= full; mask++) {
    const low = mask & -mask;
    const i = 31 - Math.clz32(low);
    sum[mask] = (sum[mask ^ low] ?? 0) + (players[i]?.[1] ?? 0);
    let most = 0;
    for (let rest = mask; rest; rest &= rest - 1) {
      const bit = rest & -rest;
      most = Math.max(most, best[mask ^ bit] ?? 0);
    }
    best[mask] = most + (sum[mask] === 0 ? 1 : 0);
  }
  // Peel off, each time, a smallest zero-sum group that keeps the best count for the rest.
  const groups: [string, number][][] = [];
  let mask = full;
  while (mask) {
    let chosen = mask;
    let chosenSize = Number.POSITIVE_INFINITY;
    for (let sub = mask; sub; sub = (sub - 1) & mask) {
      if (sum[sub] !== 0 || best[sub] !== 1) continue;
      if ((best[mask ^ sub] ?? 0) !== (best[mask] ?? 0) - 1) continue;
      const size = popcount(sub);
      if (size < chosenSize || (size === chosenSize && sub < chosen)) {
        chosen = sub;
        chosenSize = size;
      }
    }
    groups.push(players.filter((_, i) => chosen & (1 << i)));
    mask ^= chosen;
  }
  return groups;
}

/** A zero-sum group settles in one fewer payments than it has players: biggest owes biggest. */
function settleGroup(group: [string, number][]): Payment[] {
  const owed = group.filter(([, a]) => a > 0).map(([p, a]) => ({ p, a }));
  const owing = group.filter(([, a]) => a < 0).map(([p, a]) => ({ p, a: -a }));
  const out: Payment[] = [];
  while (owed.length && owing.length) {
    owed.sort((x, y) => y.a - x.a || x.p.localeCompare(y.p));
    owing.sort((x, y) => y.a - x.a || x.p.localeCompare(y.p));
    const to = owed[0] as { p: string; a: number };
    const from = owing[0] as { p: string; a: number };
    const amount = Math.min(to.a, from.a);
    out.push({ from: from.p, to: to.p, amount });
    to.a -= amount;
    from.a -= amount;
    if (to.a === 0) owed.shift();
    if (from.a === 0) owing.shift();
  }
  return out;
}

function popcount(n: number): number {
  let count = 0;
  for (let x = n; x; x &= x - 1) count++;
  return count;
}

/**
 * The balance lab: the computer in every seat, with the same gold and the same head.
 *
 *   bun packages/arcade/scripts/balance.ts [battles per pairing, 200] [--search]
 *
 * Prints how often each kingdom wins its duels and its ground wars, how long battles last, and for
 * each character how much more often a side wins with them in its pack (0 is fair; well over is
 * underpriced, well under a dud). With --search it hunts for a style that beats the best so far, to
 * put in mind.ts as SHARP.
 */
import { ratAndMan as g } from "../src/index";

const N = Number(process.argv[2]) || 200;
let seed = 1;
const roll = () => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return ((seed >>> 8) & 0xffff) / 0x10000;
};
const packOf = (k: g.Kingdom) =>
  g
    .packable(k)
    .map((c) => ({ id: c.id, r: roll() }))
    .sort((a, b) => a.r - b.r)
    .slice(0, g.PACK_SIZE)
    .map((c) => c.id);

function fight(kingdoms: g.Kingdom[], styles: g.Style[], n: number) {
  const packs = kingdoms.map(packOf);
  const seats = kingdoms.map((kingdom, i) => ({
    kingdom,
    pack: packs[i] as string[],
    style: styles[i] as g.Style,
  }));
  const w = g.newWorld({ seats, seed: n });
  while (w.winner === null && w.t < 900) g.step(w);
  return { w, packs };
}
const pairs: [g.Kingdom, g.Kingdom][] = [
  ["men", "rats"],
  ["rats", "wild"],
  ["wild", "men"],
];
const pct = (n: number) => `${Math.round(n * 100)}%`;
const mid = (list: number[]) => Math.round(list.sort((a, b) => a - b)[list.length >> 1] ?? 0);

/** How often one style beats another, over every pairing and both seats. */
function beats(a: g.Style, b: g.Style, n: number) {
  let won = 0;
  for (let i = 0; i < n; i++) {
    const pair = pairs[i % 3] as [g.Kingdom, g.Kingdom];
    const seat = i % 2;
    if (fight(pair, seat ? [b, a] : [a, b], i).w.winner === seat) won++;
  }
  return won / n;
}

if (process.argv.includes("--search")) {
  let best = g.styleAt(10);
  const beginner = g.styleAt(1);
  for (let i = 0; i < 160; i++) {
    const near = (v: number, lo: number, hi: number) =>
      i % 3 === 0
        ? lo + roll() * (hi - lo)
        : Math.min(hi, Math.max(lo, v + (roll() - 0.5) * (hi - lo) * 0.4));
    const next: g.Style = {
      every: 0.7,
      dig: near(best.dig, 0, 1),
      nerve: near(best.nerve, 0, 2.5),
      thrift: near(best.thrift, 0, 250),
      named: near(best.named, 0, 1),
      front: near(best.front, 0, 1),
      guard: near(best.guard, 0, 3),
    };
    if (beats(next, best, 42) < 0.58 || beats(next, best, 200) < 0.54) continue;
    best = next;
    console.log(i, `beats a beginner ${pct(beats(next, beginner, 100))}`, next);
  }
  process.exit();
}

for (const level of [1, 10]) {
  const style = g.styleAt(level);
  const cast = new Map<string, [number, number]>();
  const kingdom = new Map<g.Kingdom, [number, number]>();
  const add = <K>(m: Map<K, [number, number]>, k: K, won: boolean) => {
    const [a, b] = m.get(k) ?? [0, 0];
    m.set(k, [a + (won ? 1 : 0), b + 1]);
  };
  const times: number[] = [];
  let line = "";
  for (const pair of pairs) {
    let first = 0;
    for (let n = 0; n < N; n++) {
      const seats: g.Kingdom[] = n % 2 ? [pair[1], pair[0]] : [...pair];
      const { w, packs } = fight(seats, [style, style], n);
      times.push(w.t);
      if (w.winner !== null && seats[w.winner] === pair[0]) first++;
      seats.forEach((k, i) => {
        add(kingdom, k, w.winner === i);
        for (const id of packs[i] as string[]) add(cast, id, w.winner === i);
      });
    }
    line += ` ${pair[0]} ${pct(first / N)} v ${pair[1]};`;
  }
  console.log(
    `\nlevel ${level}:${line} ${mid(times)}s, longest ${Math.round(Math.max(...times))}s`,
  );
  for (const k of g.ALL_KINGDOMS) {
    const [won, all] = kingdom.get(k) as [number, number];
    const edges = g.packable(k).map((c) => {
      const [a, b] = cast.get(c.id) ?? [0, 1];
      const edge = Math.round((a / b / (won / all) - 1) * 100);
      return `${c.id} ${edge > 0 ? "+" : ""}${edge}`;
    });
    console.log(` ${k} ${pct(won / all)}: ${edges.join(", ")}`);
  }
  const wars = new Map<string, number>();
  const seat = [0, 0, 0];
  const long: number[] = [];
  let nobody = 0;
  for (let n = 0; n < N; n++) {
    const order = g.ALL_KINGDOMS.map((_, i, a) => a[(i + n) % 3] as g.Kingdom);
    if (n % 2) order.reverse();
    const { w } = fight(order, [style, style, style], n);
    long.push(w.t);
    if (w.winner === null) nobody++;
    else {
      const k = order[w.winner] as string;
      wars.set(k, (wars.get(k) ?? 0) + 1);
      seat[w.winner] = (seat[w.winner] ?? 0) + 1;
    }
  }
  console.log(
    ` ground war: ${g.ALL_KINGDOMS.map((k) => `${k} ${pct((wars.get(k) ?? 0) / N)}`).join(", ")};` +
      ` by seat ${seat.map((s) => pct(s / N)).join("/")}; nobody ${nobody}; ${mid(long)}s, longest ${Math.round(Math.max(...long))}s`,
  );
}
console.log(`\nsharp against a beginner: ${pct(beats(g.styleAt(10), g.styleAt(1), N))}`);

/**
 * Picks a drill session and puts it in order. What goes in: what's due, then what they're weak at,
 * then something new, with room kept for each. The order: hands and ideas mixed up, so each question
 * has to be thought about fresh, and the rivers last.
 */
import type { ConceptId, DrillItem } from "../content/types";
import { conceptsOf, fits, spotOf } from "./filters";
import { dueItems } from "./schedule";
import { strengths, WEAK, weakness } from "./strength";
import type { SessionRequest } from "./types";

/** The most of a session that reviews may take, and reviews and weak spots together, while there's anything else. */
const DUE_SHARE = 0.6;
const WEAK_SHARE = 0.85;

/** Numbers from 0 to 1, the same ones for the same seed (mulberry32). */
function rolls(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffled<T>(list: T[], roll: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

export function pickSession(request: SessionRequest): DrillItem[] {
  const { progress, size, now } = request;
  const roll = rolls(request.seed);
  const answered = new Map(progress.map((p) => [p.item, p]));
  const about = new Map(request.items.map((i) => [i.id, conceptsOf(i)]));
  const pool = shuffled(
    [...new Map(request.items.map((i) => [i.id, i])).values()].filter((i) =>
      fits(i, request.filters ?? {}),
    ),
    roll,
  );
  const byId = new Map(pool.map((i) => [i.id, i]));

  const known =
    request.concepts ??
    strengths(
      progress.flatMap((p) => {
        const concepts = about.get(p.item);
        return concepts ? [{ concepts, score: p.score, at: p.lastAt, seen: p.seen }] : [];
      }),
    );
  const need = new Map(known.map((c) => [c.concept, weakness(c)]));
  const needs = (item: DrillItem) =>
    Math.max(0, ...(about.get(item.id) as ConceptId[]).map((c) => need.get(c) ?? 0));

  const due = dueItems(progress, now).flatMap((p) => byId.get(p.item) ?? []);
  const isDue = new Set(due);
  const rest = pool.filter((i) => !isDue.has(i));
  const isNew = (i: DrillItem) => !answered.has(i.id);
  const lastAt = (i: DrillItem) => answered.get(i.id)?.lastAt ?? 0;
  // More of what they're weak at: ones they haven't seen, easiest first.
  const weak = rest
    .filter((i) => isNew(i) && needs(i) > WEAK)
    .sort((a, b) => a.tags.level - b.tags.level || needs(b) - needs(a));
  const isWeak = new Set(weak);
  const fresh = rest
    .filter((i) => isNew(i) && !isWeak.has(i))
    .sort((a, b) => a.tags.level - b.tags.level);
  // Nothing better left: ones they've done and aren't due, the longest ago first.
  const again = rest.filter((i) => !isNew(i)).sort((a, b) => lastAt(a) - lastAt(b));

  const picked = new Set<DrillItem>();
  const times = new Map<ConceptId, number>();
  const add = (item: DrillItem) => {
    picked.add(item);
    for (const c of about.get(item.id) as ConceptId[]) times.set(c, (times.get(c) ?? 0) + 1);
  };
  const upTo = (list: DrillItem[], most: number) => {
    for (const item of list) {
      if (picked.size >= most) return;
      add(item);
    }
  };
  /** The same, but going round the ideas instead of taking a run of one. Easier levels still first. */
  const spread = (list: DrillItem[], most: number) => {
    const left = list.filter((i) => !picked.has(i));
    while (left.length && picked.size < most) {
      let best = 0;
      let least = Number.POSITIVE_INFINITY;
      for (const [n, item] of left.entries()) {
        if (item.tags.level !== left[0]?.tags.level) break;
        const had = Math.max(
          0,
          ...(about.get(item.id) as ConceptId[]).map((c) => times.get(c) ?? 0),
        );
        if (had < least) [best, least] = [n, had];
      }
      add(left.splice(best, 1)[0] as DrillItem);
    }
  };
  upTo(due, Math.ceil(size * DUE_SHARE));
  spread(weak, Math.ceil(size * WEAK_SHARE));
  spread(fresh, size);
  for (const list of [due, weak, again]) upTo(list, size);

  return interleave([...picked]);
}

const STREETS = { pre: 0, flop: 1, turn: 2, river: 3 };
/** Where the asking starts: its table's street if it isn't tagged; no table at all goes anywhere. */
function streetOf(item: DrillItem): number {
  const at = item.table ?? item.whatIf?.start.table;
  if (item.tags.street) return STREETS[item.tags.street];
  if (!at) return 0;
  if (at.at) return STREETS[at.at.street];
  const { flop, turn, river } = at.spot.line;
  return river ? 3 : turn ? 2 : flop ? 1 : 0;
}

/**
 * Puts a session in order: rivers after everything else, one hand's questions from early street to
 * late, and never the same hand or idea twice running if there's a way round it.
 */
export function interleave(items: DrillItem[]): DrillItem[] {
  const left = items.map((item) => ({
    item,
    spot: spotOf(item),
    street: streetOf(item),
    concepts: conceptsOf(item),
  }));
  type Entry = (typeof left)[number];
  const sameSpot = (a: Entry, b: Entry) => a.spot !== undefined && a.spot === b.spot;
  const clash = (a: Entry, b: Entry) =>
    sameSpot(a, b) ? 3 : a.concepts[0] === b.concepts[0] ? 2 : overlap(a, b) ? 1 : 0;
  const overlap = (a: Entry, b: Entry) => a.concepts.some((c) => b.concepts.includes(c));

  const out: Entry[] = [];
  while (left.length) {
    const last = out.at(-1);
    const early = left.filter((e) => e.street < 3);
    const open = (early.length ? early : left).filter(
      (e) => !left.some((o) => sameSpot(o, e) && o.street < e.street),
    );
    const first = Math.min(...open.map((e) => e.street));
    const cost = (e: Entry) => {
      // Whatever has most in common with the rest goes early, while there's something to put between.
      const crowd = left.reduce((n, o) => n + (o === e ? 0 : clash(o, e)), 0) / (3 * left.length);
      return (last ? clash(last, e) * 4 : 0) + (e.street - first) - crowd;
    };
    let best = open[0] as Entry;
    let least = cost(best);
    for (const e of open.slice(1)) {
      const c = cost(e);
      if (c < least) [best, least] = [e, c];
    }
    out.push(best);
    left.splice(left.indexOf(best), 1);
  }
  return out.map((e) => e.item);
}

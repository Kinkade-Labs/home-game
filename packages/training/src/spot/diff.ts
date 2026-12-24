/** What's different between two spots: how a what-if is held to changing one thing. */
import type { Twist } from "../content/types";
import {
  actText,
  hasStreet,
  type SpotAct,
  STREETS,
  type Street,
  streetActs,
  streetCards,
} from "./line";
import type { Position, Spot, SpotAt } from "./types";

export type SpotField =
  | "hero"
  | "cards"
  | "stacks"
  | "table size"
  | "blinds"
  | "villains"
  | "board"
  | "sizes"
  | "acts";

export interface SpotDiff {
  field: SpotField;
  /** "stacks: $200 → $400" */
  text: string;
}

interface Told {
  spot: Spot;
  streets: { street: Street; cards: string; acts: SpotAct[] }[];
}

/** The spot as far as it's told: the line up to `at`. */
function told({ spot, at }: SpotAt): Told {
  const end = at ? STREETS.indexOf(at.street) : STREETS.length;
  return {
    spot,
    streets: STREETS.filter((s, i) => i <= end && hasStreet(spot.line, s)).map((street) => ({
      street,
      cards: tidy(streetCards(spot.line, street)),
      acts: streetActs(spot, street).slice(0, at?.street === street ? at.acts : undefined),
    })),
  };
}

const tidy = (cards: string) => (cards.replace(/\s+/g, "").match(/../g) ?? []).sort().join(" ");

/** How an act reads when the amount doesn't matter: a shove is a bet or a raise of some size. */
const verbOf = (a: SpotAct) => (a.verb === "allin" ? "raise" : a.verb === "bet" ? "raise" : a.verb);
const verbs = (acts: SpotAct[]) => acts.map((a) => `${a.position} ${verbOf(a)}`).join(", ");
const whole = (acts: SpotAct[]) => acts.map(actText).join(", ");

const villain = (spot: Spot, seat: Position) => {
  const v = spot.villains[seat];
  const traits = [...(v?.tendencies ?? [])].sort().join(" ");
  return [v?.type ?? "unknown", traits, v?.notes ?? ""].filter(Boolean).join(" / ");
};

const seatsOf = (spot: Spot) => Object.keys(spot.villains) as Position[];
const stackOf = (spot: Spot, seat?: Position) =>
  (seat ? spot.villains[seat]?.stack : undefined) ?? spot.stack ?? 200;

/** Everything that differs, as far as each spot is told. The ids don't count. */
export function diffSpots(from: SpotAt, to: SpotAt): SpotDiff[] {
  const a = told(from);
  const b = told(to);
  const out: SpotDiff[] = [];
  const add = (field: SpotField, before: unknown, after: unknown) => {
    if (String(before) !== String(after)) {
      out.push({ field, text: `${field}: ${before || "none"} → ${after || "none"}` });
    }
  };
  add("hero", a.spot.hero, b.spot.hero);
  add("cards", tidy(a.spot.cards), tidy(b.spot.cards));
  add("table size", a.spot.players ?? 6, b.spot.players ?? 6);
  const stakes = (s: Spot) =>
    `${(s.blinds ?? [1, 2]).join("/")}${s.bombPot === undefined ? "" : `, $${s.bombPot} bomb pot`}`;
  add("blinds", stakes(a.spot), stakes(b.spot));
  const seats = [...new Set([...seatsOf(a.spot), ...seatsOf(b.spot)])];
  add("stacks", `$${stackOf(a.spot)}`, `$${stackOf(b.spot)}`);
  for (const seat of seats) {
    if (seat === a.spot.hero || seat === b.spot.hero) continue;
    const [before, after] = [stackOf(a.spot, seat), stackOf(b.spot, seat)];
    const followed = before === stackOf(a.spot) && after === stackOf(b.spot);
    if (!followed) add("stacks", `${seat} $${before}`, `${seat} $${after}`);
  }
  for (const seat of seats) {
    const [before, after] = [villain(a.spot, seat), villain(b.spot, seat)];
    if (before !== after) add("villains", `${seat} ${before}`, `${seat} ${after}`);
  }
  for (const street of STREETS) {
    const x = a.streets.find((s) => s.street === street);
    const y = b.streets.find((s) => s.street === street);
    if (x && y) add("board", x.cards, y.cards);
    if (!x && !y) continue;
    const label = (s: typeof x) => (s ? `${street} "${whole(s.acts)}"` : `no ${street}`);
    if (!x || !y || verbs(x.acts) !== verbs(y.acts)) add("acts", label(x), label(y));
    else if (whole(x.acts) !== whole(y.acts)) add("sizes", label(x), label(y));
  }
  return out;
}

/** What each kind of twist may touch. The first is what must have changed. */
const MAY: Record<Twist["changes"], SpotField[]> = {
  cards: ["cards"],
  depth: ["stacks"],
  player: ["villains"],
  board: ["board"],
  size: ["sizes"],
  // Moving you moves everyone's turn: the villains' seats and who acts when go with it.
  position: ["hero", "villains", "acts"],
  players: ["table size", "villains", "acts"],
  action: ["acts", "sizes"],
};

/** Why `to` isn't `from` with just this one thing changed; null when it is. */
export function twistProblem(from: SpotAt, to: SpotAt, changes: Twist["changes"]): string | null {
  const diffs = diffSpots(from, to);
  const may = MAY[changes];
  const extra = diffs.filter((d) => !may.includes(d.field));
  if (extra.length) {
    return `says it changes the ${changes}, but also changes ${extra.map((d) => d.text).join("; ")}`;
  }
  const changed = (field: SpotField) => diffs.some((d) => d.field === field);
  if (changes === "players") return playersProblem(from, to, diffs);
  if (changes === "action") {
    return changed("acts")
      ? null
      : `says it changes the action, but nobody does anything different`;
  }
  if (!changed(may[0] as SpotField)) {
    return `says it changes the ${changes}, but it's the same as the spot it starts from`;
  }
  if (changes === "position") return positionProblem(from, to);
  return null;
}

/** Whether `to` is `from` a street or more later: the same hand, nothing about it changed. */
export function carriesOn(from: SpotAt, to: SpotAt): boolean {
  if (diffSpots(from, to).some((d) => d.field !== "acts" && d.field !== "sizes")) return false;
  const [a, b] = [told(from).streets, told(to).streets];
  if (b.length <= a.length) return false;
  return a.every((s, i) => {
    const then = b[i] as (typeof b)[number];
    const same = then.acts.slice(0, s.acts.length);
    return s.cards === then.cards && whole(s.acts) === whole(same);
  });
}

/** Why a twist marked `next` isn't the next street of the spot it follows; null when it is. */
export function nextProblem(from: SpotAt, to: SpotAt): string | null {
  if (carriesOn(from, to)) return null;
  const [a, b] = [told(from), told(to)];
  const say = (t: Told) => t.streets.map((s) => `${s.street} "${whole(s.acts)}"`).join(", ");
  return b.streets.length <= a.streets.length
    ? "is marked next, but it doesn't get to a later street"
    : `is marked next, but the hand so far isn't the same: ${say(a)} → ${say(b)}`;
}

/** More or fewer in the pot: a different table size, or somebody's acts added or taken away. */
function playersProblem(from: SpotAt, to: SpotAt, diffs: SpotDiff[]): string | null {
  const a = told(from);
  const b = told(to);
  const acting = (t: Told) => new Set(t.streets.flatMap((s) => s.acts.map((x) => x.position)));
  const [x, y] = [acting(a), acting(b)];
  const moved = new Set([...x, ...y].filter((p) => !(x.has(p) && y.has(p))));
  if (!moved.size) {
    if (diffs.some((d) => d.field === "acts")) return "changes what people do, not how many are in";
    if (!diffs.some((d) => d.field === "table size")) {
      return "says it changes the players, but the same people are in";
    }
    return null;
  }
  const rest = (t: Told) =>
    t.streets
      .map((s) => `${s.street}: ${whole(s.acts.filter((act) => !moved.has(act.position)))}`)
      .join(" | ");
  if (rest(a) !== rest(b)) {
    return `adds or drops ${[...moved].join(", ")}, but the others play differently too: "${rest(a)}" → "${rest(b)}"`;
  }
  const other = diffs.find(
    (d) => d.field === "villains" && ![...moved].some((p) => d.text.includes(`: ${p} `)),
  );
  return other ? `adds or drops ${[...moved].join(", ")}, but also changes ${other.text}` : null;
}

/** Moving seats: the same people, the same money before the flop. */
function positionProblem(from: SpotAt, to: SpotAt): string | null {
  const people = ({ spot }: SpotAt) =>
    seatsOf(spot)
      .map((seat) => villain(spot, seat))
      .filter((v) => v !== "unknown")
      .sort()
      .join("; ");
  if (people(from) !== people(to)) {
    return `moves you, but the villains change too: ${people(from) || "none"} → ${people(to) || "none"}`;
  }
  const amounts = (at: SpotAt) =>
    (told(at).streets[0]?.acts ?? []).flatMap((a) => (a.amount === undefined ? [] : [a.amount]));
  if (amounts(from).join() !== amounts(to).join()) {
    return `moves you, but the preflop sizes change too: ${amounts(from).join(", ")} → ${amounts(to).join(", ")}`;
  }
  return null;
}

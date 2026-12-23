/**
 * The computer's head: what to buy, who goes where, when to use a power. It plays with its own gold
 * by the same rules as anyone, only better as the levels go up. The balance lab
 * (scripts/balance.ts) sits it in both seats.
 */
import { character } from "./characters";
import type { Fighter, Mind, Order, Side, Style, World } from "./types";
import {
  alliesOf,
  command,
  distance,
  enemiesOf,
  has,
  near,
  placesOf,
  powerReady,
  random,
  rivals,
  sideOf,
  up,
} from "./world";

const worth = (list: Fighter[]) => list.reduce((sum, f) => sum + character(f.character).cost, 0);

const BEGINNER: Style = {
  every: 3,
  dig: 0.15,
  nerve: 0.5,
  thrift: 20,
  named: 0.45,
  front: 0,
  guard: 1,
};
/** What the lab found wins most. */
export const SHARP: Style = {
  every: 0.7,
  dig: 0.52,
  nerve: 0.64,
  thrift: 0,
  named: 0.87,
  front: 0.56,
  guard: 1.8,
};

/** Level 1 plays like a beginner, level 10 and up like the best the lab has found. */
export function styleAt(level: number): Style {
  const u = Math.min(1, Math.max(0, (level - 1) / 9));
  const mix = (a: number, b: number) => a + (b - a) * u;
  return Object.fromEntries(
    (Object.keys(BEGINNER) as (keyof Style)[]).map((k) => [k, mix(BEGINNER[k], SHARP[k])]),
  ) as unknown as Style;
}

/** A head for a seat, fresh to the battle. */
export const newMind = (style: Style): Mind => ({
  style,
  nextAt: 0,
  plan: "patches",
  target: 0,
  targetUntil: 0,
});

export function think(w: World, side: Side, mind: Mind) {
  if (w.t < mind.nextAt) return;
  const { style } = mind;
  mind.nextAt = w.t + style.every;
  const mine = w.fighters.filter((f) => f.side === side && up(f));
  const theirs = w.fighters.filter((f) => f.side !== side && up(f));
  const home = placesOf(w, side).castle;
  const door = near(home, theirs, w.sides.length > 2 ? 175 : 235);
  for (const f of mine)
    if (powerReady(w, f) && wantsPower(w, f)) command(w, { kind: "power", id: f.id }, side);
  shop(w, side, mine, theirs, door.length > 0, style);

  // Some dig, until most of the patches are theirs; then enough to keep them.
  const troops = mine.filter((f) => character(f.character).role === "fighter");
  const toGold = (f: Fighter) => Math.min(...w.patches.map((p) => distance(f, p)));
  const held = w.patches.filter((p) => p.owner === side).length;
  const dig = Math.ceil(troops.length * style.dig * (held < 2 ? 1 : 0.6));
  const diggers = [...troops].sort((a, b) => toGold(a) - toGold(b)).slice(0, dig);
  const army = troops.filter((f) => !diggers.includes(f));
  // As many go home as it takes, nearest first.
  const guards: Fighter[] = [];
  const enough = door.length ? worth(door) * style.guard + 30 : 0;
  for (const f of [...army].sort((a, b) => distance(a, home) - distance(b, home)))
    if (worth(guards) < enough) guards.push(f);
  const rest = army.filter((f) => !guards.includes(f));
  const target = pickTarget(w, side, mind);
  if (target === null) return;
  const broke = sideOf(w, target).gold < 60;
  // Only whoever it's going for has to be weaker; the others are busy too.
  const against = theirs.filter((f) => f.side === target);
  // The longer it goes, the less it waits to be sure.
  const patience = Math.max(0, 1 - w.t / 360);
  const march = broke || worth(rest) > 50 + worth(against) * style.nerve * patience;

  const thieves = mine.filter((f) => character(f.character).role === "thief");
  order(w, side, thieves, { kind: "raid", side: target });
  order(w, side, diggers, { kind: "mine" });
  order(w, side, guards, { kind: "defend" });
  const otherwise = style.dig > 0.3 ? ({ kind: "mine" } as const) : ({ kind: "defend" } as const);
  order(w, side, rest, march ? { kind: "siege", side: target } : otherwise);
  const plan = door.length ? "home" : march ? "castle" : "patches";
  if (plan !== mind.plan) {
    mind.plan = plan;
    w.happened.push({ type: "plan", side, plan });
  }
}

/**
 * Who to go for. In a ground war it finishes off whoever's nearly bust, else picks one at random
 * and sticks with them for a while, so nobody gets ganged up on for long.
 */
function pickTarget(w: World, side: Side, mind: Mind): Side | null {
  const there = rivals(w, side);
  const [first] = there;
  if (first === undefined) return null;
  if (!there.includes(mind.target) || w.t >= mind.targetUntil) {
    const weak = there.find((s) => sideOf(w, s).gold < 120);
    mind.target = weak ?? (there[Math.floor(random(w) * there.length)] as Side);
    mind.targetUntil = w.t + 14;
  }
  return mind.target;
}

function order(w: World, side: Side, who: Fighter[], to: Order) {
  command(w, { kind: "order", ids: who.map((f) => f.id), order: to }, side);
}

function shop(
  w: World,
  side: Side,
  mine: Fighter[],
  theirs: Fighter[],
  attacked: boolean,
  style: Style,
) {
  const us = sideOf(w, side);
  const [soldier, ...named] = us.pack as [string, ...string[]];
  const count = (id: string) => mine.filter((f) => f.character === id).length;
  // Something under the mattress, unless they're at the door or there's hardly anyone out.
  const spare = us.gold - (attacked || mine.length < 3 ? 0 : style.thrift);
  if (worth(mine) > worth(theirs) * 1.6 + 220 + w.t * 1.5 && !attacked) return;
  const can = named
    .filter(
      (id) => character(id).cost <= spare && count(id) < (character(id).role === "fighter" ? 3 : 1),
    )
    .sort((a, b) => count(a) - count(b));
  let pick: string | undefined;
  if (can.length && random(w) < style.named)
    pick = can[Math.floor(random(w) * Math.min(3, can.length))];
  else if (character(soldier).cost <= spare) pick = soldier;
  if (!pick) return;
  // Up front, on a patch they hold, when the door's quiet.
  const front = w.patches.filter((p) => p.owner === side);
  const forward = front.length > 0 && !attacked && random(w) < style.front;
  const p = forward ? front[Math.floor(random(w) * front.length)] : undefined;
  const at = p && { x: p.x + (random(w) - 0.5) * 50, y: p.y + (random(w) - 0.5) * 30 };
  command(w, { kind: "send", character: pick, at }, side);
}

function wantsPower(w: World, f: Fighter): boolean {
  const foes = near(f, enemiesOf(w, f), 72);
  const id = f.character;
  if (id === "jack")
    return near(f, alliesOf(w, f), 90).filter((a) => a.hp < a.maxHp * 0.7).length > 1;
  if (id === "sam") return distance(f, placesOf(w, f.side).castle) > 120 || foes.length > 0;
  if (id === "rooster") return alliesOf(w, f).some((a) => has(w, a, "sleep")) || foes.length > 1;
  if (id === "possum" || id === "tortoise") return foes.length > 0 && f.hp < f.maxHp * 0.6;
  if (id === "david") return enemiesOf(w, f).length > 2;
  if (id === "ben") return foes.length > 0 && f.hp < f.maxHp * 0.6;
  if (["bij", "jason", "q", "justin"].includes(id)) return foes.length > 0;
  if (character(id).role === "thief") return foes.length > 0;
  return foes.length > 1 || foes.some((e) => character(e.character).cost > 60);
}

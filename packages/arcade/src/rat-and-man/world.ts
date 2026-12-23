/**
 * The battle: `newWorld`, `command` and `step`. Two to five castles, each with a pile of gold. Gold
 * pays for everyone you send out, and it's your life: with none left and nobody on the field, you're
 * **bust**, and the last one standing wins. Pure and the same every time for the same seed and
 * commands, and every side plays by the same rules, so any seat can be the computer (mind.ts) or,
 * one day, a friend.
 */
import {
  onArrive,
  onBlast,
  onDeath,
  onHit,
  onHurtle,
  onStop,
  POWERS,
  pace,
  tickQuirk,
} from "./behaviour";
import { type Character, character, KINGDOMS } from "./characters";
import { think } from "./mind";
import type {
  Command,
  Fighter,
  Kingdom,
  Order,
  Places,
  Point,
  Side,
  SideState,
  Status,
  Style,
  World,
} from "./types";

/** Every seat there could be, in order. */
export const SEATS = [0, 1, 2, 3, 4] as const;
export const STEP = 0.05;
export const START_GOLD = 600;
/** What each patch pays whoever holds it, a second; it goes up all battle, so sitting home loses. */
export const patchGold = (w: World) => 2.1 * (1 + w.t / 100);
/** Gold a thief brings home is worth more than what they took. */
export const STOLEN_BONUS = 1.5;
/** The share of what a fighter cost that goes to whoever knocks them out. */
const BOUNTY = 0.35;
/** Gold shaken loose by each point of damage to a castle. */
const LOOT = 0.12;
const THIEF_CARRY = 34;
const RAIDER_CARRY = 16;
/** Everyone's people together, more or less, shared out between the sides. */
const CROWD = 90;
const MOST = 30;
const CASTLE = { radius: 42, range: 130, damage: 10, every: 1 };
const LOB = { falls: 1.3, radius: 44, damage: 26, every: 9 };
const LANDING = { castle: 190, corner: 165, patch: 62 };
export const SMOKE = 26;
export const PATCH = { radius: 40, seconds: 3.5 };

const HOME: Places = {
  castle: { x: 360, y: 724 },
  gate: { x: 360, y: 676 },
  store: { x: 494, y: 704 },
  dir: -1,
};
/** A castle at the side of the field, facing in: `right` is 1 with the field to its right. */
function corner(x: number, y: number, right: 1 | -1, dir: 1 | -1): Places {
  return {
    castle: { x, y },
    gate: { x: x + right * 14, y: y + dir * 52 },
    store: { x: x - right * 62, y: y + dir * 86 },
    dir,
  };
}

/** A map: where everyone starts, and the gold in the middle. */
const MAPS: { field: World["field"]; places: Places[]; patches: Point[] }[] = [
  // Turned upside down it's the same map, so neither side has it easier.
  {
    field: { w: 720, h: 760 },
    places: [
      HOME,
      {
        castle: { x: 360, y: 44 },
        gate: { x: 360, y: 92 },
        store: { x: 226, y: 82 },
        dir: 1,
      },
    ],
    patches: [
      { x: 360, y: 384 },
      { x: 110, y: 384 },
      { x: 610, y: 384 },
      { x: 220, y: 256 },
      { x: 500, y: 512 },
    ],
  },
  // Three: a castle in each top corner, gold between every two, and more in the middle.
  {
    field: { w: 720, h: 760 },
    places: [
      HOME,
      {
        castle: { x: 92, y: 80 },
        gate: { x: 104, y: 132 },
        store: { x: 34, y: 172 },
        dir: 1,
      },
      {
        castle: { x: 628, y: 80 },
        gate: { x: 616, y: 132 },
        store: { x: 686, y: 172 },
        dir: 1,
      },
    ],
    patches: [
      { x: 360, y: 330 },
      { x: 360, y: 130 },
      { x: 170, y: 450 },
      { x: 550, y: 450 },
    ],
  },
  // Four: a corner each.
  {
    field: { w: 900, h: 900 },
    places: [
      corner(116, 850, 1, -1),
      corner(784, 84, -1, 1),
      corner(116, 84, 1, 1),
      corner(784, 850, -1, -1),
    ],
    patches: [
      { x: 450, y: 460 },
      { x: 450, y: 130 },
      { x: 450, y: 790 },
      { x: 130, y: 460 },
      { x: 770, y: 460 },
      { x: 300, y: 330 },
      { x: 600, y: 590 },
    ],
  },
  // Five, all the way round.
  {
    field: { w: 1000, h: 1040 },
    places: [
      { castle: { x: 500, y: 1000 }, gate: { x: 500, y: 952 }, store: { x: 634, y: 980 }, dir: -1 },
      corner(110, 600, 1, -1),
      corner(890, 600, -1, -1),
      corner(236, 90, 1, 1),
      corner(764, 90, -1, 1),
    ],
    patches: [
      { x: 500, y: 520 },
      { x: 270, y: 830 },
      { x: 730, y: 830 },
      { x: 130, y: 330 },
      { x: 870, y: 330 },
      { x: 500, y: 140 },
      { x: 360, y: 400 },
      { x: 640, y: 400 },
    ],
  },
];

export interface Seat {
  kingdom: Kingdom;
  pack: string[];
  gold?: number;
  strength?: number;
  /** Turns up in person at the start, on the house. */
  captain?: string | null;
  /** How the computer plays this seat; none when a person does. */
  style?: Style;
}

/** A battle between two to five; the first seat is at the bottom. */
export function newWorld(options: {
  seats: Seat[];
  seed: number;
  /** One person against the computer: it's over as soon as they're bust. */
  solo?: boolean;
}): World {
  const { seats } = options;
  const map = MAPS[seats.length - 2];
  if (!map) throw new Error("A battle is between two and five.");
  const w: World = {
    field: map.field,
    most: Math.min(MOST, Math.floor(CROWD / seats.length)),
    t: 0,
    rng: options.seed >>> 0,
    nextId: 1,
    sides: seats.map((s, i) => ({
      kingdom: s.kingdom,
      places: map.places[i] as Places,
      mind: s.style
        ? { style: s.style, nextAt: 1.5, plan: "patches", target: 0, targetUntil: 0 }
        : null,
      bust: false,
      pack: [KINGDOMS[s.kingdom].soldier, ...s.pack],
      gold: s.gold ?? START_GOLD,
      strength: s.strength ?? 1,
      castleShotAt: 0,
      nextLobAt: 14,
      tally: { sent: 0, kills: 0, worth: 0, taken: 0 },
    })),
    fighters: [],
    patches: map.patches.map((p) => ({ ...p, owner: null, by: null, hold: 0 })),
    smoke: [],
    lobs: [],
    solo: !!options.solo,
    winner: null,
    happened: [],
  };
  seats.forEach((s, i) => {
    if (!s.captain) return;
    const { gate, dir } = sideOf(w, i as Side).places;
    const at = { x: gate.x, y: gate.y + dir * 28 };
    spawn(w, i as Side, s.captain, at, usualOrder(s.captain), (s.strength ?? 1) * 1.15);
  });
  return w;
}

// ---------------------------------------------------------------------------------------------
// Small helpers, shared with behaviour.ts
// ---------------------------------------------------------------------------------------------

export const sideOf = (w: World, side: Side) => w.sides[side] as SideState;
export const placesOf = (w: World, side: Side) => sideOf(w, side).places;
/** The sides still in it, other than this one. */
export const rivals = (w: World, side: Side) =>
  SEATS.filter((s) => s !== side && w.sides[s] && !sideOf(w, s).bust);
/** Whose castle a fighter is going for: as told, or the nearest still standing. */
function targetOf(w: World, f: Fighter, wanted?: Side): Side | null {
  const there = rivals(w, f.side);
  if (wanted !== undefined && there.includes(wanted)) return wanted;
  const far = (s: Side) => distance(f, placesOf(w, s).castle);
  return there.length ? there.reduce((a, b) => (far(b) < far(a) ? b : a)) : null;
}

/** mulberry32: 0 up to 1. */
export function random(w: World): number {
  w.rng = (w.rng + 0x6d2b79f5) >>> 0;
  let z = w.rng;
  z = Math.imul(z ^ (z >>> 15), z | 1);
  z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
  return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
}

export const distance = (a: Point, b: Point) =>
  Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

export const has = (w: World, f: Fighter, s: Status) => (f.status[s] ?? 0) > w.t;

/** Sets a status for `seconds`, never cutting a longer one short. */
export function give(w: World, f: Fighter, s: Status, seconds: number) {
  f.status[s] = Math.max(f.status[s] ?? 0, w.t + seconds);
}

export const up = (f: Fighter) => f.hp > 0;
export const enemiesOf = (w: World, f: Fighter) =>
  w.fighters.filter((o) => o.side !== f.side && up(o));
export const alliesOf = (w: World, f: Fighter) =>
  w.fighters.filter((o) => o.side === f.side && o.id !== f.id && up(o));
export const near = (from: Point, list: Fighter[], radius: number) =>
  list.filter((o) => distance(from, o) <= radius);
export const isBig = (f: Fighter) => !!character(f.character).big;
export const awake = (w: World, f: Fighter) =>
  !has(w, f, "sleep") && !has(w, f, "wall") && !has(w, f, "stun");

export function say(w: World, f: Fighter, lines: string[], chance = 1) {
  if (!lines.length || random(w) >= chance) return;
  const text = lines[Math.floor(random(w) * lines.length)] as string;
  w.happened.push({ type: "say", id: f.id, text });
}

export function spawn(w: World, side: Side, id: string, at: Point, order: Order, level = 1) {
  const c = character(id);
  const f: Fighter = {
    id: w.nextId++,
    character: id,
    side,
    x: at.x,
    y: at.y,
    hp: c.hp * level,
    maxHp: c.hp * level,
    level,
    order,
    facing: at.x > w.field.w / 2 ? -1 : 1,
    doing: "idle",
    nextAttackAt: 0,
    powerReadyAt: w.t + 3,
    status: {},
    bornAt: w.t,
    carrying: 0,
    quirk: 0,
    quirkAt: w.t,
    changed: false,
    lastFoughtAt: -99,
    hurtBy: null,
    charge: null,
  };
  w.fighters.push(f);
  w.happened.push({ type: "arrive", id: f.id });
  onArrive(w, f);
  return f;
}

/** A character's numbers right now: Sol's change when he does. */
export function numbers(f: Fighter): Character {
  const c = character(f.character);
  return f.changed
    ? { ...c, damage: 30, every: 1.1, range: 95, speed: 58, magic: true, splash: 38, flies: true }
    : c;
}

export function heal(w: World, f: Fighter, amount: number) {
  const before = f.hp;
  f.hp = Math.min(f.maxHp, f.hp + amount);
  if (f.hp - before >= 1) w.happened.push({ type: "heal", id: f.id, amount: f.hp - before });
}

export function hurt(
  w: World,
  target: Fighter,
  raw: number,
  /** A fighter, or just the side when it was their castle; null for bad luck. */
  by: Fighter | Side | null,
  magic = false,
): void {
  if (!up(target) || has(w, target, "hidden")) return;
  let amount = raw * (magic ? 1 : 1 - character(target.character).armour);
  if (has(w, target, "wall") || has(w, target, "shield")) amount *= 0.25;
  else if (has(w, target, "sleep")) amount *= 1.5;
  if (has(w, target, "stout")) amount *= 0.75;
  const from = typeof by === "object" ? by : null;
  const side = typeof by === "object" ? by?.side : by;
  if (side !== undefined && side !== target.side) target.hurtBy = side;
  target.hp -= amount;
  if (has(w, target, "berserk")) target.hp = Math.max(1, target.hp);
  target.lastFoughtAt = w.t;
  w.happened.push({
    type: "hit",
    from: from?.id ?? null,
    to: target.id,
    amount,
    x: target.x,
    y: target.y,
  });
  if (target.hp <= 0) fall(w, target);
}

function fall(w: World, f: Fighter) {
  if (onDeath(w, f)) return;
  const c = character(f.character);
  f.hp = 0;
  say(w, f, c.says.die, c.face !== "none" ? 1 : 0.25);
  const them = f.hurtBy ?? targetOf(w, f) ?? f.side;
  // What they were carrying goes to whoever caught them, with the bounty.
  pay(w, them, Math.max(3, c.cost * BOUNTY) + f.carrying, f, false);
  f.carrying = 0;
  sideOf(w, them).tally.kills++;
  sideOf(w, them).tally.worth += c.cost;
  w.happened.push({
    type: "die",
    id: f.id,
    character: f.character,
    side: f.side,
    x: f.x,
    y: f.y,
  });
}

function pay(w: World, side: Side, amount: number, at: Point, stolen: boolean) {
  const whole = Math.round(amount);
  sideOf(w, side).gold += whole;
  w.happened.push({ type: "gold", side, amount: whole, x: at.x, y: at.y, stolen });
}

/** Every blow to a castle shakes gold out of it, into the pile of whoever's hitting it. */
function hitCastle(w: World, by: Fighter, side: Side, damage: number) {
  const mine = sideOf(w, by.side);
  const theirs = sideOf(w, side);
  const gold = Math.min(theirs.gold, damage * LOOT);
  theirs.gold -= gold;
  mine.gold += gold;
  mine.tally.taken += gold;
  w.happened.push({ type: "castle-hit", side, gold, from: by.id });
}

/** Bust: not enough for even a foot soldier, and nobody left out there to win it back. */
function checkBust(w: World) {
  // Home last, so a tie at the end goes your way.
  for (const side of [...SEATS].reverse()) {
    const s = w.sides[side];
    if (!s || s.bust || w.winner !== null || s.gold >= cheapest(w, side)) continue;
    if (w.fighters.some((f) => f.side === side && f.hp > 0)) continue;
    s.bust = true;
    w.happened.push({ type: "bust", side });
    const left = rivals(w, side);
    // Nobody waits around to watch once the person playing is out.
    if (left.length === 1 || (w.solo && side === 0))
      w.winner = left.reduce((a, b) => (sideOf(w, b).gold > sideOf(w, a).gold ? b : a));
  }
}
const cheapest = (w: World, side: Side) => character(sideOf(w, side).pack[0] as string).cost;

/** Everything's on the table: somebody's out there, but there's no gold to send more. */
export const allIn = (w: World, side: Side) =>
  sideOf(w, side).gold < cheapest(w, side) && w.fighters.some((f) => f.side === side);

/** Standing on a patch, with nobody from another side there too, digs it your way. */
function digPatches(w: World) {
  for (const [i, p] of w.patches.entries()) {
    const there = near(p, w.fighters.filter(up), PATCH.radius).filter((f) => !has(w, f, "hidden"));
    const side = there[0]?.side;
    if (side !== undefined && there.every((f) => f.side === side)) {
      const dug = STEP / PATCH.seconds;
      if (p.by === side) {
        p.hold = Math.min(1, p.hold + dug);
        if (p.hold === 1 && p.owner !== side) {
          p.owner = side;
          w.happened.push({ type: "patch", patch: i, side });
        }
      } else {
        p.hold = Math.max(0, p.hold - dug);
        if (p.hold === 0) Object.assign(p, { owner: null, by: side });
      }
    }
    if (p.owner !== null) {
      const owner = sideOf(w, p.owner);
      if (owner.bust) Object.assign(p, { owner: null, by: null, hold: 0 });
      else owner.gold += patchGold(w) * STEP;
    }
  }
}

export function push(w: World, f: Fighter, from: Point, by: number) {
  const d = distance(f, from) || 1;
  f.x += ((f.x - from.x) / d) * by;
  f.y += ((f.y - from.y) / d) * by;
  clamp(w, f);
}

function clamp(w: World, f: Fighter) {
  f.x = Math.min(w.field.w - 14, Math.max(14, f.x));
  f.y = Math.min(w.field.h - 22, Math.max(78, f.y));
}

// ---------------------------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------------------------

/** Where a side may land people: round its castle, and round every patch it holds. */
export function ground(w: World, side: Side): (Point & { r: number })[] {
  const { x, y } = placesOf(w, side).castle;
  return [
    { x, y, r: placesOf(w, side).gate.x !== x ? LANDING.corner : LANDING.castle },
    ...w.patches.filter((p) => p.owner === side).map((p) => ({ x: p.x, y: p.y, r: LANDING.patch })),
  ];
}
export const canLand = (w: World, side: Side, at: Point) =>
  ground(w, side).some((z) => distance(z, at) <= z.r);
const onPatch = (w: World, at: Point) => w.patches.some((p) => distance(p, at) <= LANDING.patch);

/** What a fighter does until told otherwise. */
export function usualOrder(id: string): Order {
  const c = character(id);
  return c.role === "thief" ? { kind: "raid" } : c.usual ? { kind: c.usual } : { kind: "defend" };
}

/** One side's command (home's, unless it says). Returns why not, or null when it was done. */
export function command(w: World, c: Command, side: Side = 0): string | null {
  if (w.winner !== null) return "It's over.";
  const us = sideOf(w, side);
  switch (c.kind) {
    case "send": {
      if (!us.pack.includes(c.character)) return "They're not in your pack.";
      const cost = character(c.character).cost;
      if (us.gold < cost) return "Not enough tokens.";
      if (w.fighters.filter((f) => f.side === side && up(f)).length >= w.most)
        return "The field's full.";
      if (c.at && !canLand(w, side, c.at)) return "You don't hold that ground.";
      us.gold -= cost;
      us.tally.sent++;
      const { gate, dir } = us.places;
      const at = c.at ?? {
        x: gate.x + (random(w) - 0.5) * 80,
        y: gate.y + dir * random(w) * 10,
      };
      // Dropped on a patch, they keep it; anywhere else, they do what they usually do.
      const usual = usualOrder(c.character);
      const holds = usual.kind === "defend" && onPatch(w, at);
      const f = spawn(
        w,
        side,
        c.character,
        at,
        holds ? { kind: "hold", ...at } : usual,
        us.strength,
      );
      clamp(w, f);
      return null;
    }
    case "order": {
      for (const f of w.fighters)
        if (f.side === side && c.ids.includes(f.id)) {
          if ((c.order.kind === "guard" || c.order.kind === "attack") && c.order.id === f.id)
            continue;
          f.order = c.order;
        }
      return null;
    }
    case "power": {
      const f = w.fighters.find((o) => o.id === c.id && o.side === side);
      return f && usePower(w, f) ? null : "Not ready.";
    }
  }
}

/** Whether a tap on their power would do something now. */
export function powerReady(w: World, f: Fighter): boolean {
  return (
    !!character(f.character).power &&
    !f.changed &&
    up(f) &&
    w.t >= f.powerReadyAt &&
    awake(w, f) &&
    !has(w, f, "fear") &&
    !has(w, f, "hidden")
  );
}

function usePower(w: World, f: Fighter): boolean {
  const c = character(f.character);
  const use = POWERS[f.character];
  if (!c.power || !use || !powerReady(w, f)) return false;
  const radius = use(w, f);
  f.powerReadyAt = w.t + c.power.cooldown;
  say(w, f, c.says.power);
  w.happened.push({ type: "power", id: f.id, character: c.id, x: f.x, y: f.y, radius });
  return true;
}

// ---------------------------------------------------------------------------------------------
// A step
// ---------------------------------------------------------------------------------------------

export function step(w: World): void {
  w.happened = [];
  if (w.winner !== null) return;
  w.t += STEP;
  const playing = SEATS.filter((s) => w.sides[s] && !sideOf(w, s).bust);
  for (const s of playing) {
    const { mind } = sideOf(w, s);
    if (mind) think(w, s, mind);
  }
  digPatches(w);
  for (const s of playing) {
    castleShoots(w, s);
    castleThrows(w, s);
  }
  land(w);
  drift(w);
  for (const f of [...w.fighters]) if (f.hp > 0) act(w, f);
  spread(w);
  w.fighters = w.fighters.filter(up);
  checkBust(w);
}

function castleShoots(w: World, side: Side) {
  const s = sideOf(w, side);
  if (w.t < s.castleShotAt) return;
  const at = s.places.castle;
  const seen = w.fighters.filter((f) => f.side !== side && up(f) && !has(w, f, "hidden"));
  const best = closest(at, near(at, seen, CASTLE.range));
  if (!best) return;
  s.castleShotAt = w.t + CASTLE.every;
  w.happened.push({ type: "shot", x: at.x, y: at.y - 30, tx: best.x, ty: best.y, look: "arrow" });
  hurt(w, best, CASTLE.damage, side);
}

/** A castle throws at wherever the other side is bunched up, on its own half of the field. */
function castleThrows(w: World, side: Side) {
  const s = sideOf(w, side);
  if (w.t < s.nextLobAt) return;
  const from = s.places.castle;
  const seen = w.fighters.filter((f) => f.side !== side && up(f) && !has(w, f, "hidden"));
  const targets = near(from, seen, w.sides.length > 2 ? 230 : 330);
  const crowd = (f: Fighter) => near(f, targets, LOB.radius).length;
  const best = [...targets].sort((a, b) => crowd(b) - crowd(a) || a.id - b.id)[0];
  if (!best) return;
  s.nextLobAt = w.t + LOB.every;
  w.lobs.push({ side, x: best.x, y: best.y, at: w.t + LOB.falls });
  w.happened.push({ type: "lob", side, ...from, tx: best.x, ty: best.y, seconds: LOB.falls });
}

/** Anyone from another side who walks into smoke stands there coughing until it clears. */
function drift(w: World) {
  w.smoke = w.smoke.filter((s) => s.until > w.t);
  for (const s of w.smoke)
    for (const f of near(s, w.fighters, SMOKE))
      if (f.side !== s.side && up(f)) give(w, f, "stun", 0.3);
}

function land(w: World) {
  for (const l of w.lobs.filter((l) => l.at <= w.t)) {
    w.happened.push({ type: "blast", side: l.side, x: l.x, y: l.y, radius: LOB.radius });
    onBlast(w, l);
    const them = w.fighters.filter((f) => f.side !== l.side && up(f));
    for (const f of near(l, them, LOB.radius)) {
      hurt(w, f, LOB.damage, l.side, true);
      if (up(f)) give(w, f, "slow", 1.5);
    }
  }
  w.lobs = w.lobs.filter((l) => l.at > w.t);
}

function act(w: World, f: Fighter) {
  const c = numbers(f);
  f.doing = "idle";
  if (has(w, f, "poison")) {
    f.hp -= 9 * STEP;
    if (f.hp <= 0) return fall(w, f);
  }
  if (f.charge) return hurtle(w, f);
  const busy = tickQuirk(w, f);
  if (f.hp <= 0) return;
  if (!awake(w, f) || busy) {
    f.doing = "busy";
    return;
  }
  if (has(w, f, "fear")) {
    moveTo(w, f, { x: f.x, y: placesOf(w, f.side).gate.y }, c, 1.25);
    return;
  }

  const foe = pickFoe(w, f, c);
  if (foe) {
    if (distance(f, foe) <= c.range) return attack(w, f, foe, c);
    return moveTo(w, f, foe, c);
  }
  followOrder(w, f, c);
}

/** Sets off in a straight line: at the nearest enemy, or up the field if there's nobody about. */
export function charge(w: World, f: Fighter, seconds: number, speed: number, damage: number) {
  const at =
    closest(f, near(f, enemiesOf(w, f), 170)) ?? placesOf(w, targetOf(w, f) ?? f.side).gate;
  const d = distance(f, at) || 1;
  const [dx, dy] = [(at.x - f.x) / d, (at.y - f.y) / d];
  f.charge = { dx, dy, speed, damage: damage * f.level, until: w.t + seconds, hit: [] };
  f.facing = dx >= 0 ? 1 : -1;
}

function hurtle(w: World, f: Fighter) {
  const c = f.charge;
  if (!c) return;
  f.doing = "walk";
  f.x += c.dx * c.speed * STEP;
  f.y += c.dy * c.speed * STEP;
  const { x, y } = f;
  clamp(w, f);
  for (const e of near(f, enemiesOf(w, f), isBig(f) ? 32 : 24)) {
    if (c.hit.includes(e.id)) continue;
    c.hit.push(e.id);
    if (!isBig(e)) push(w, e, { x: f.x - c.dx * 8, y: f.y - c.dy * 8 }, 34);
    hurt(w, e, c.damage, f);
  }
  onHurtle(w, f);
  if (w.t < c.until && x === f.x && y === f.y) return;
  f.charge = null;
  onStop(w, f);
}

/** Who to fight now, going by the order; null to carry on with the order itself. */
function pickFoe(w: World, f: Fighter, c: Character): Fighter | null {
  const home = placesOf(w, f.side).castle;
  if (has(w, f, "berserk"))
    return closest(
      f,
      near(
        f,
        w.fighters.filter((e) => e !== f && up(e)),
        130,
      ),
    );
  const o = f.order;
  const reach = Math.max(c.range, 58);
  const seen = enemiesOf(w, f).filter((e) => !has(w, e, "hidden"));
  // A sleeper in the way or a closed shell can't be ignored.
  const walls = near(f, seen, 80).filter((e) => has(w, e, "wall"));
  if (walls.length && o.kind !== "raid") return closest(f, walls);
  switch (o.kind) {
    case "attack": {
      const target = seen.find((e) => e.id === o.id);
      if (target) return target;
      if (!enemiesOf(w, f).some((e) => e.id === o.id)) f.order = usualOrder(f.character);
      return closest(f, near(f, seen, reach));
    }
    case "hold":
      return closest(f, near(o, seen, Math.max(c.range, 72)).concat(near(f, seen, c.range)));
    case "guard": {
      const ward = w.fighters.find((e) => e.id === o.id && up(e));
      if (!ward) {
        f.order = usualOrder(f.character);
        return null;
      }
      return closest(f, near(ward, seen, 85));
    }
    case "raid":
      // Thieves would rather run; anyone else clears the way.
      return c.role === "thief" ? null : closest(f, near(f, seen, 34));
    case "mine":
    case "siege":
      return closest(f, near(f, seen, reach));
    case "defend": {
      if (c.role === "support") return closest(f, near(f, seen, c.range));
      return closest(
        f,
        near(home, seen, w.sides.length > 2 ? 230 : 330).concat(near(f, seen, reach)),
      );
    }
  }
}

function closest(from: Point, list: Fighter[]): Fighter | null {
  let best: Fighter | null = null;
  let bestD = Number.POSITIVE_INFINITY;
  for (const f of list) {
    const d = distance(from, f);
    if (d < bestD) {
      best = f;
      bestD = d;
    }
  }
  return best;
}

function followOrder(w: World, f: Fighter, c: Character) {
  const mine = placesOf(w, f.side);
  const o = f.order;
  switch (o.kind) {
    case "hold":
      return moveTo(w, f, o, c);
    case "guard": {
      const ward = w.fighters.find((e) => e.id === o.id);
      if (ward && distance(f, ward) > 34) moveTo(w, f, ward, c);
      return;
    }
    case "raid":
      return raid(w, f, c);
    case "mine": {
      const side = f.side;
      const wanted = w.patches.filter((p) => p.owner !== side);
      // All theirs: spread out and keep them.
      const p = wanted.length
        ? wanted.reduce((a, b) => (distance(f, b) < distance(f, a) ? b : a))
        : (w.patches[(f.id + (c.usual ? Math.floor(w.t / 7) : 0)) % w.patches.length] as Point);
      return moveTo(w, f, { x: p.x + ((f.id * 17) % 30) - 15, y: p.y + ((f.id * 7) % 20) - 10 }, c);
    }
    case "siege": {
      const side = targetOf(w, f, o.side);
      if (side === null) return;
      if (sideOf(w, side).gold < 1) {
        // Cleaned out: hunt down whoever they've got left.
        const last = closest(
          f,
          enemiesOf(w, f).filter((e) => e.side === side),
        );
        if (last) return moveTo(w, f, last, c);
      }
      const { castle } = placesOf(w, side);
      if (distance(f, castle) > c.range + CASTLE.radius) return moveTo(w, f, castle, c);
      f.doing = "fight";
      if (w.t < f.nextAttackAt) return;
      f.nextAttackAt = w.t + c.every;
      hitCastle(w, f, side, c.damage * f.level);
      return;
    }
    case "defend": {
      if (c.role === "support") {
        // Follow whoever needs it, else the thick of it.
        const friends = alliesOf(w, f).filter((a) => character(a.character).role !== "thief");
        const worst = friends.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (worst && worst.hp < worst.maxHp * 0.95) {
          if (distance(f, worst) > 36) moveTo(w, f, worst, c);
          return;
        }
      }
      // In a corner there's less front to stand along.
      const wide = mine.gate.x === mine.castle.x ? 1 : 0.5;
      const x = mine.gate.x + (post(f).x - 200) * wide;
      return moveTo(w, f, { x, y: mine.gate.y + mine.dir * post(f).y }, c);
    }
  }
}

/** Where a defender waits: spread along the front of the castle, the same spot each time. */
const post = (f: Fighter): Point => ({ x: 70 + ((f.id * 67) % 260), y: 46 + ((f.id * 29) % 52) });

function raid(w: World, f: Fighter, c: Character) {
  const mine = sideOf(w, f.side);
  if (f.carrying) {
    if (distance(f, mine.places.store) > 20) return moveTo(w, f, mine.places.store, c);
    pay(w, f.side, f.carrying * STOLEN_BONUS, f, true);
    mine.tally.taken += f.carrying * STOLEN_BONUS;
    f.carrying = 0;
    return;
  }
  const them = targetOf(w, f, f.order.kind === "raid" ? f.order.side : undefined);
  if (them === null) return;
  const theirs = sideOf(w, them);
  if (distance(f, theirs.places.store) > 20) return moveTo(w, f, theirs.places.store, c);
  const took = Math.floor(Math.min(theirs.gold, c.role === "thief" ? THIEF_CARRY : RAIDER_CARRY));
  if (took < 1) {
    f.order = { kind: "siege", side: them };
    return;
  }
  theirs.gold -= took;
  f.carrying = took;
  f.quirkAt = w.t;
  w.happened.push({ type: "robbed", side: them, amount: took });
}

function moveTo(w: World, f: Fighter, to: Point, c: Character, boost = 1) {
  const d = distance(f, to);
  if (d < 3) return;
  let speed = c.speed * boost;
  if (has(w, f, "slow")) speed *= 0.55;
  if (has(w, f, "haste")) speed *= 2;
  if (f.carrying) speed *= 0.85;
  const go = Math.min(d, speed * STEP);
  const dx = ((to.x - f.x) / d) * go;
  f.x += dx;
  f.y += ((to.y - f.y) / d) * go;
  if (Math.abs(to.x - f.x) > 6) f.facing = dx >= 0 ? 1 : -1;
  f.doing = "walk";
  clamp(w, f);
}

function attack(w: World, f: Fighter, foe: Fighter, c: Character) {
  f.doing = "fight";
  if (Math.abs(foe.x - f.x) > 3) f.facing = foe.x > f.x ? 1 : -1;
  if (w.t < f.nextAttackAt) return;
  f.nextAttackAt = w.t + c.every * pace(f);
  f.lastFoughtAt = w.t;
  let damage = c.damage * f.level;
  if (has(w, f, "rage")) damage *= 1.5;
  if (has(w, f, "flattered")) damage *= 1.33;
  damage = onHit(w, f, foe, damage);
  if (c.range > 40)
    w.happened.push({
      type: "shot",
      x: f.x,
      y: f.y - 22,
      tx: foe.x,
      ty: foe.y - 12,
      look: f.changed ? "butterfly" : f.character,
    });
  if (c.splash) {
    for (const e of near(foe, enemiesOf(w, f), c.splash))
      hurt(w, e, e.id === foe.id ? damage : damage * 0.6, f, c.magic);
  } else hurt(w, foe, damage, f, c.magic);
}

/** Nobody stands inside anyone else. */
function spread(w: World) {
  const all = w.fighters.filter(up);
  for (let i = 0; i < all.length; i++) {
    const a = all[i] as Fighter;
    for (let j = i + 1; j < all.length; j++) {
      const b = all[j] as Fighter;
      const room = (isBig(a) ? 17 : 10) + (isBig(b) ? 17 : 10);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (Math.abs(dx) >= room || Math.abs(dy) >= room) continue;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= room) continue;
      const by = (room - d) * 0.12;
      const ux = d ? dx / d : a.id % 2 ? 1 : -1;
      const uy = d ? dy / d : 0;
      // Whoever's asleep or down stays put, so they really do block the way.
      if (awake(w, a)) {
        a.x -= ux * by;
        a.y -= uy * by;
        clamp(w, a);
      }
      if (awake(w, b)) {
        b.x += ux * by;
        b.y += uy * by;
        clamp(w, b);
      }
    }
  }
}

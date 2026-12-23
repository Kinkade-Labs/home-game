/** What each character's power and quirk do, by character id (characters.ts says it in words). */
import { character, KINGDOMS } from "./characters";
import type { Fighter, Point, World } from "./types";
import {
  alliesOf,
  awake,
  charge,
  distance,
  enemiesOf,
  give,
  has,
  heal,
  hurt,
  isBig,
  near,
  push,
  random,
  STEP,
  say,
  sideOf,
  spawn,
} from "./world";

/** Hurts everyone in `who` close by, all at once. */
function boom(w: World, at: Fighter, radius: number, damage: number, who: Fighter[], by?: Fighter) {
  const { x, y } = at;
  w.happened.push({ type: "boom", x, y, radius });
  for (const e of near(at, who, radius)) hurt(w, e, damage, by ?? null, true);
}

/** How long between swings, against the usual: Ben speeds up as he's hurt. */
export const pace = (f: Fighter) => (f.character === "ben" ? 0.4 + 0.6 * (f.hp / f.maxHp) : 1);

/** What a charge does to people it goes past, not just through: Payton is very loud. */
export function onHurtle(w: World, f: Fighter) {
  if (f.character !== "payton") return;
  for (const e of near(f, enemiesOf(w, f), 60)) give(w, e, "stun", isBig(e) ? 0.6 : 1.4);
}

/** A charge is over. The bus lets its passengers off, and that's the bus done. */
export function onStop(w: World, f: Fighter) {
  if (f.character !== "bus") return;
  f.hp = 0;
  const soldier = KINGDOMS[sideOf(w, f.side).kingdom].soldier;
  for (let i = 0; i < 5; i++) {
    const at = { x: f.x + (i - 2) * 18, y: f.y + (i % 2) * 14 };
    spawn(w, f.side, soldier, at, { kind: "siege" }, f.level);
  }
}

/** Something landed. Payton isn't good with loud noises. */
export function onBlast(w: World, at: Point) {
  for (const f of w.fighters) if (f.character === "payton" && distance(at, f) < 75) faint(w, f);
}

function faint(w: World, f: Fighter) {
  if (w.t < f.quirkAt + 7 || !awake(w, f)) return;
  f.quirkAt = w.t;
  give(w, f, "stun", 2.4);
  say(w, f, character(f.character).says.quirk);
}

const SOLDIERS = new Set(Object.values(KINGDOMS).map((k) => k.soldier));
/** How many Lord Plumington wins over at a time. */
const MOST_WON = 3;

/** Each power does its thing and returns how far it reached, for the screen. */
export const POWERS: Record<string, (w: World, f: Fighter) => number> = {
  hunter(w, f) {
    for (const e of near(f, enemiesOf(w, f), 110)) if (!isBig(e)) give(w, e, "fear", 3);
    // Everybody walks taller after that.
    for (const a of [f, ...near(f, alliesOf(w, f), 130)]) give(w, a, "flattered", 5);
    return 110;
  },
  sol(w, f) {
    give(w, f, "wall", 6);
    return 80;
  },
  charlie(w, f) {
    give(w, f, "haste", 4);
    give(w, f, "smoke", 4);
    return 20;
  },
  connor(w, f) {
    const there = near(f, enemiesOf(w, f), 105).filter((e) => !has(w, e, "hidden"));
    // Foot soldiers only: nobody with a name ever changes sides.
    const won = there
      .filter((e) => SOLDIERS.has(e.character))
      .sort((a, b) => distance(f, a) - distance(f, b))
      .slice(0, MOST_WON);
    for (const e of won) {
      Object.assign(e, { side: f.side, status: {}, hurtBy: null, carrying: 0, nextAttackAt: 0 });
      e.order = { kind: sideOf(w, f.side).mind ? "siege" : "defend" };
      say(w, e, ["Ooh, fancy!", "I'm with him now", "Love the vest"]);
    }
    for (const e of there) if (e.side !== f.side) give(w, e, "stun", isBig(e) ? 1.2 : 2);
    return 105;
  },
  max(w, f) {
    const target = near(f, enemiesOf(w, f), 230)
      .filter((e) => !has(w, e, "hidden"))
      .sort((a, b) => character(b.character).cost - character(a.character).cost)[0];
    for (const a of [f, ...near(f, alliesOf(w, f), 105)]) {
      give(w, a, "rage", 6);
      if (!target || character(a.character).role !== "fighter") continue;
      // All together now, at the biggest thing out there.
      a.order = { kind: "attack", id: target.id };
      give(w, a, "haste", 1.5);
    }
    return 105;
  },
  nolan(w, f) {
    charge(w, f, 1.1, 230, 55);
    return 40;
  },
  payton(w, f) {
    charge(w, f, 1.1, 215, 55);
    return 30;
  },
  justin(w, f) {
    charge(w, f, 1, 240, 42);
    return 30;
  },
  david(w, f) {
    const bus = spawn(w, f.side, "bus", { x: f.x, y: f.y }, { kind: "defend" }, f.level);
    charge(w, bus, 1.5, 190, 48);
    return 40;
  },
  bij(w, f) {
    for (const dx of [-26, 26])
      spawn(w, f.side, "wolf", { x: f.x + dx, y: f.y + 6 }, { kind: "guard", id: f.id }, f.level);
    return 110;
  },
  jason(w, f) {
    const roll = 1 + Math.floor(random(w) * 6);
    const lines = ["ONE?! Everybody down!", "A two…", "Three!", "Four! Nice.", "FIVE!", "SIX!!"];
    say(w, f, [lines[roll - 1] as string]);
    if (roll === 1) {
      boom(w, f, 95, 55, alliesOf(w, f));
      hurt(w, f, 70, null, true);
      return 95;
    }
    const radius = roll === 6 ? 130 : 85;
    boom(w, f, radius, (roll === 6 ? 190 : 18 + roll * 11) * f.level, enemiesOf(w, f), f);
    return radius;
  },
  ben(w, f) {
    give(w, f, "berserk", 4);
    give(w, f, "rage", 4);
    return 30;
  },
  q(w, f) {
    f.quirkAt = w.t + 5;
    return 26;
  },
  tortoise(w, f) {
    // `wall` is what makes the other side unable to leave them alone.
    give(w, f, "wall", 5);
    return 80;
  },
  rooster(w, f) {
    for (const a of near(f, alliesOf(w, f), 150)) {
      for (const s of ["sleep", "stun", "fear", "slow"] as const) delete a.status[s];
      give(w, a, "haste", 3);
    }
    return 150;
  },
  sam(w, f) {
    const order = sideOf(w, f.side).mind
      ? ({ kind: "siege" } as const)
      : ({ kind: "defend" } as const);
    for (let i = 0; i < 4; i++)
      spawn(w, f.side, "rat", { x: f.x + (i - 1.5) * 24, y: f.y + 12 }, order, f.level);
    return 50;
  },
  jack(w, f) {
    for (const a of [f, ...near(f, alliesOf(w, f), 95)]) heal(w, a, 90);
    return 95;
  },
  jake(w, f) {
    const them = near(f, enemiesOf(w, f), 130).sort((a, b) => b.hp - a.hp);
    for (const e of them.slice(0, 3)) give(w, e, "stun", 4);
    return 130;
  },
  raccoon(w, f) {
    give(w, f, "haste", 3);
    give(w, f, "hidden", 3);
    return 20;
  },
  possum(w, f) {
    give(w, f, "hidden", 3);
    give(w, f, "stun", 3);
    heal(w, f, f.maxHp * 0.4);
    return 20;
  },
  skunk(w, f) {
    for (const e of near(f, enemiesOf(w, f), 85)) {
      give(w, e, "poison", 6);
      give(w, e, "slow", 4);
    }
    return 85;
  },
  mole(w, f) {
    for (const e of near(f, enemiesOf(w, f), 70)) {
      give(w, e, "stun", 2.2);
      hurt(w, e, 20 * f.level, f);
    }
    return 70;
  },
  owen(w, f) {
    const e = near(f, enemiesOf(w, f), 60).sort((a, b) => b.hp - a.hp)[0];
    if (e) {
      give(w, e, "stun", 1.5);
      hurt(w, e, 170 * f.level, f);
    }
    return 40;
  },
};

export function onArrive(w: World, f: Fighter) {
  if (f.side === 0)
    say(w, f, character(f.character).says.arrive, character(f.character).face === "none" ? 0.3 : 1);
}

/** The quirks that change a hit: what it does now, before armour. */
export function onHit(w: World, f: Fighter, foe: Fighter, damage: number): number {
  if (foe.character === "justin" && distance(f, foe) < 34) hurt(w, f, 6 * foe.level, foe);
  switch (f.character) {
    case "payton":
      if (!isBig(foe)) push(w, foe, f, 12);
      return damage;
    case "bij":
      return damage * (1 + 0.12 * Math.min(5, near(f, alliesOf(w, f), 80).length));
    case "q":
      if (w.t < f.quirkAt) return random(w) < 0.5 ? damage * 3 : 0;
      if (random(w) >= 0.2) return damage;
      say(w, f, character("q").says.quirk, 0.4);
      return damage * 2;
    case "rooster":
      if (f.hp >= f.maxHp / 2) return damage;
      if (!f.quirk) {
        f.quirk = 1;
        say(w, f, character("rooster").says.quirk);
      }
      return damage * 2;
    case "skunk":
      give(w, foe, "poison", 3);
      return damage;
    case "owen":
      f.quirk = Math.min(1, f.quirk + 0.12);
      return damage * (0.6 + f.quirk);
    default:
      return damage;
  }
}

/** True if they didn't really die. */
export function onDeath(w: World, f: Fighter): boolean {
  if (f.character === "jason") {
    // Counted as down first, so it can't set itself off again.
    f.hp = 0;
    boom(w, f, 70, 60, enemiesOf(w, f), f);
    boom(w, f, 70, 40, alliesOf(w, f));
    return false;
  }
  if (f.character !== "possum" || f.quirk) return false;
  f.quirk = 1;
  f.hp = f.maxHp * 0.5;
  f.status = {};
  f.quirkAt = w.t + 2.5;
  give(w, f, "hidden", 2.5);
  give(w, f, "stun", 2.5);
  return true;
}

/** Quirks that go on by themselves. Returns true while they're too busy to do anything else. */
export function tickQuirk(w: World, f: Fighter): boolean {
  const c = character(f.character);
  switch (f.character) {
    case "hunter": {
      if (w.t - f.quirkAt < 15) return false;
      f.quirkAt = w.t;
      const us = sideOf(w, f.side);
      const amount = Math.min(12, Math.floor(us.gold));
      if (amount < 1) return false;
      us.gold -= amount;
      say(w, f, c.says.quirk);
      w.happened.push({ type: "bill", side: f.side, amount, x: f.x, y: f.y });
      return false;
    }
    case "sol":
      // Restful company, asleep.
      if (has(w, f, "wall"))
        for (const a of near(f, alliesOf(w, f), 75)) a.hp = Math.min(a.maxHp, a.hp + 14 * STEP);
      if (!f.changed && w.t - f.bornAt >= 40) {
        f.changed = true;
        f.status = {};
        f.maxHp = 300 * f.level;
        f.hp = f.maxHp;
        say(w, f, c.says.quirk);
        w.happened.push({ type: "power", id: f.id, character: "sol", x: f.x, y: f.y, radius: 90 });
      }
      return false;
    case "charlie":
      if (has(w, f, "smoke") && !w.smoke.some((s) => distance(s, f) < 16))
        w.smoke.push({ side: f.side, x: f.x, y: f.y, until: w.t + 2.6 });
      if (w.t < f.quirkAt + 1.6 && f.quirk) return true;
      f.quirk = 0;
      if (
        awake(w, f) &&
        !has(w, f, "haste") &&
        w.t > f.quirkAt + 7 &&
        near(f, enemiesOf(w, f), 62).some(isBig)
      ) {
        f.quirk = 1;
        f.quirkAt = w.t;
        give(w, f, "shield", 1.6);
        say(w, f, c.says.quirk);
        return true;
      }
      return false;
    case "connor":
      if (awake(w, f)) for (const e of near(f, enemiesOf(w, f), 72)) give(w, e, "slow", 0.2);
      return false;
    case "max":
      if (awake(w, f)) for (const a of near(f, alliesOf(w, f), 72)) give(w, a, "stout", 0.2);
      return false;
    case "nolan":
      if (w.t - f.bornAt < 60) return false;
      if (f.quirk === 0) {
        f.quirk = 1;
        f.quirkAt = w.t;
        say(w, f, c.says.quirk);
      }
      // Off the side of the field, waving.
      f.x += f.facing * 3.2;
      if (w.t - f.quirkAt > 1.6) {
        f.hp = 0;
        const amount = Math.round(c.cost / 2);
        const x = Math.min(w.field.w - 30, Math.max(30, f.x));
        sideOf(w, f.side).gold += amount;
        w.happened.push({ type: "gold", side: f.side, amount, x, y: f.y, stolen: false });
      }
      return true;
    case "tortoise":
      if (w.t - f.quirkAt > 13 && w.t - f.lastFoughtAt < 1 && awake(w, f)) {
        f.quirkAt = w.t;
        give(w, f, "stun", 3);
        say(w, f, c.says.quirk);
      }
      return false;
    case "payton":
      if (near(f, enemiesOf(w, f), 105).some((e) => e.character === "jason")) faint(w, f);
      return false;
    case "david":
      for (const a of near(f, alliesOf(w, f), 90))
        if (a.character === KINGDOMS[sideOf(w, f.side).kingdom].soldier)
          give(w, a, "flattered", 0.2);
      return false;
    case "wolf":
      // Called for a while, not for good.
      if (w.t - f.bornAt > 13) f.hp = 0;
      return false;
    case "sam":
      if (w.t - f.quirkAt > 17 && awake(w, f)) {
        f.quirkAt = w.t;
        // Asleep to the world, as far as the rules go: he can't act, and hits hurt more.
        give(w, f, "sleep", 3.2);
        say(w, f, c.says.quirk, near(f, enemiesOf(w, f), 120).length ? 1 : 0.3);
      }
      return false;
    case "jack": {
      if (w.t < f.quirkAt) return true;
      const friends = near(f, alliesOf(w, f), 78).filter((a) => a.hp < a.maxHp);
      if (!friends.length || !awake(w, f)) return false;
      for (const a of friends) a.hp = Math.min(a.maxHp, a.hp + 11 * 0.05);
      f.quirk += 0.05;
      if (f.quirk > 11) {
        f.quirk = 0;
        f.quirkAt = w.t + 4;
        say(w, f, c.says.quirk);
      }
      return false;
    }
    case "jake": {
      const friends = near(f, alliesOf(w, f), 95);
      for (const a of friends) give(w, a, "flattered", 0.2);
      if (!friends.length && near(f, enemiesOf(w, f), 120).length && !has(w, f, "fear")) {
        give(w, f, "fear", 1.5);
        say(w, f, c.says.quirk, 0.5);
      }
      return false;
    }
    case "raccoon":
      return f.carrying > 0 && w.t - f.quirkAt < 1.4;
    case "possum":
      if (f.quirk === 1 && w.t >= f.quirkAt) {
        f.quirk = 2;
        say(w, f, c.says.quirk);
      }
      return false;
    case "mole": {
      // Under while nobody's within reach; up to fight.
      const foes = near(f, enemiesOf(w, f), 30).length > 0;
      if (!foes && f.order.kind !== "hold" && w.t - f.lastFoughtAt > 1.5) {
        if (f.doing === "idle" && f.quirk !== 1) f.quirk = 1;
        give(w, f, "hidden", 0.1);
      } else if (f.quirk === 1) {
        f.quirk = 0;
        say(w, f, c.says.quirk, 0.6);
      }
      return false;
    }
    case "owen":
      if (w.t - f.lastFoughtAt > 5) f.quirk = 0;
      return false;
    default:
      return false;
  }
}

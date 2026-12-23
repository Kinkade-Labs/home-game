/** One player: the ladder of levels, and the points. */
import { character, KINGDOMS, others } from "./characters";
import { styleAt } from "./mind";
import type { Kingdom, World } from "./types";
import { newWorld, type Seat, START_GOLD, sideOf } from "./world";

export interface Enemy extends Seat {
  captain: string;
  /** How many times round their ladder: 0 the first time you meet them. */
  lap: number;
}
export interface Level {
  level: number;
  /** Everyone at once: both the other kingdoms. */
  war: boolean;
  enemies: Enemy[];
}

/** Every third level is a ground war. */
const isWar = (level: number) => level % 3 === 0;

/** Who's waiting at a level: the other kingdoms take turns, each sending the next up its ladder. */
export function levelAt(kingdom: Kingdom, level: number, off?: ReadonlySet<string>): Level {
  const them = others(kingdom);
  // How many times each kingdom has come up before now.
  const met = them.map(() => 0);
  let turn = 0;
  for (let l = 1; l < level; l++) {
    if (isWar(l)) for (const i of met.keys()) met[i] = (met[i] ?? 0) + 1;
    else {
      const i = turn++ % them.length;
      met[i] = (met[i] ?? 0) + 1;
    }
  }
  const war = isWar(level);
  const here = war ? them : [them[turn % them.length] as Kingdom];
  const enemies = here.map((k): Enemy => {
    const { ladder: all, soldier } = KINGDOMS[k];
    const ladder = all.filter((id) => !off?.has(id));
    const n = met[them.indexOf(k)] ?? 0;
    const i = ladder.length ? n % ladder.length : 0;
    const lap = ladder.length ? Math.floor(n / ladder.length) : 0;
    return {
      kingdom: k,
      captain: ladder[i] ?? soldier,
      lap,
      // Their mates so far, and a couple of the next ones.
      pack: lap ? ladder : ladder.slice(0, i + 3),
      gold: 440 + 20 * level,
      strength: 0.8 + 0.025 * level,
      style: styleAt(level),
    };
  });
  return { level, war, enemies };
}

interface Run {
  kingdom: Kingdom;
  pack: string[];
  seed: number;
  off?: ReadonlySet<string>;
}
const you = ({ kingdom, pack, off }: Run, tip = 0): Seat => ({
  kingdom,
  pack: pack.filter((id) => !off?.has(id)),
  gold: START_GOLD + tip,
});

export const levelWorld = (o: Run & { level: number; tip: number }): World =>
  newWorld({
    solo: true,
    seed: o.seed,
    seats: [you(o, o.tip), ...levelAt(o.kingdom, o.level, o.off).enemies],
  });

/** A ground war for the fun of it: even gold, nobody's captain, the computer in decent form. */
export const warWorld = (o: Run): World =>
  newWorld({
    solo: true,
    seed: o.seed,
    seats: [
      you(o),
      ...others(o.kingdom).map((kingdom) => ({
        kingdom,
        pack: KINGDOMS[kingdom].ladder.filter((id) => !o.off?.has(id)),
        style: styleAt(5),
      })),
    ],
  });

/** What you keep of what you finished with: every level is a fresh pile, plus this. */
export const tipFrom = (gold: number) => Math.min(120, Math.floor(gold * 0.15));

/**
 * What a battle was worth: what the fighters you flattened had cost, and the gold you took out of
 * the other castle. Patches pay gold, never points, so there's no sitting on one for a score.
 */
export interface Points {
  flattened: number;
  taken: number;
  total: number;
}

export function pointsFor(w: World): Points {
  const { worth, taken } = sideOf(w, 0).tally;
  return { flattened: worth, taken: Math.round(taken), total: worth + Math.round(taken) };
}

/** An enemy's name: the second time round their captain has earned a numeral. */
export function enemyName(e: Enemy, names: Record<string, string>): string {
  const name = names[e.captain] ?? character(e.captain).name;
  return e.lap ? `${name} ${"I".repeat(Math.min(3, e.lap + 1))}` : name;
}

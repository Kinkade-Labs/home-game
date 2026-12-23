/**
 * A battle for two seen from the far side: the same field turned half way round, so everyone plays
 * from the bottom of their own screen. Bigger battles are shown as they are.
 */
import type { Command, Happening, Point, World } from "./types";

const at = <P extends Point>(w: World, p: P): P => ({
  ...p,
  x: w.field.w - p.x,
  y: w.field.h - p.y,
});

/** Turned round (and turned round again, back as it was). */
export function turnWorld(w: World): World {
  const turn = <P extends Point>(p: P) => at(w, p);
  return {
    ...w,
    sides: w.sides.map((s) => ({
      ...s,
      places: {
        castle: turn(s.places.castle),
        gate: turn(s.places.gate),
        store: turn(s.places.store),
        dir: s.places.dir === 1 ? -1 : 1,
      },
    })),
    fighters: w.fighters.map((f) => ({
      ...turn(f),
      facing: f.facing === 1 ? -1 : 1,
      charge: f.charge && { ...f.charge, dx: -f.charge.dx, dy: -f.charge.dy },
    })),
    patches: w.patches.map(turn),
    lobs: w.lobs.map(turn),
    smoke: w.smoke.map(turn),
    happened: w.happened.map((h) => turnHappening(w, h)),
  };
}

function turnHappening(w: World, h: Happening): Happening {
  if (!("x" in h)) return h;
  const turned = at(w, h);
  return "tx" in turned
    ? { ...turned, tx: w.field.w - turned.tx, ty: w.field.h - turned.ty }
    : turned;
}

/** What someone looking at a turned field asked for, as the battle has it. */
export function turnCommand(w: World, c: Command): Command {
  if (c.kind === "send" && c.at) return { ...c, at: at(w, c.at) };
  if (c.kind === "order" && c.order.kind === "hold") return { ...c, order: at(w, c.order) };
  return c;
}

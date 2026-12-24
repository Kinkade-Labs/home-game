/** The same spot with something changed: how a what-if is written without copying the spot. */
import type { Position, Spot, SpotChange, SpotPlayer } from "./types";

/**
 * The spot with `change` applied; everything unsaid stays. Villains merge by seat (`HJ: undefined`
 * takes one away). A villain given a new `type` is a new person: their old tendencies and notes go
 * unless the change says them again. Moving the hero into a villain's seat takes that villain out.
 */
export function vary(spot: Spot, change: SpotChange): Spot {
  const { id, villains, line, ...rest } = change;
  const next: Spot = {
    ...structuredClone(spot),
    ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)),
    id,
  };
  for (const [key, edit] of Object.entries(villains ?? {})) {
    const seat = key as Position;
    if (edit === undefined) {
      delete next.villains[seat];
      continue;
    }
    const before = next.villains[seat];
    const kept: Partial<SpotPlayer> =
      before && edit.type && edit.type !== before.type
        ? before.stack === undefined
          ? {}
          : { stack: before.stack }
        : (before ?? {});
    next.villains[seat] = { type: "unknown", ...kept, ...structuredClone(edit) };
  }
  delete next.villains[next.hero];
  if (line) {
    if (line.pre !== undefined) next.line.pre = line.pre;
    let gone = false;
    for (const street of ["flop", "turn", "river"] as const) {
      const edit = line[street];
      if (edit === null) gone = true;
      if (gone && !edit) delete next.line[street];
      else if (edit) {
        if (gone) throw new Error(`${id}: the ${street} can't stay when a street before it goes`);
        if (street === "flop") next.line.flop = { ...edit } as Spot["line"]["flop"];
        else next.line[street] = { ...edit } as Spot["line"]["turn"];
      }
    }
  }
  return next;
}

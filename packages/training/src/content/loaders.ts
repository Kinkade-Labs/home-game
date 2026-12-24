/**
 * The modules, in the order they're taught. Each is loaded on its own, so opening a lesson fetches
 * one module and not the whole curriculum. The one list: a new module goes in here and nowhere else.
 */
import type { Module } from "./types";

export interface ModuleLoader {
  id: string;
  load: () => Promise<Module>;
}

export const MODULE_LOADERS: ModuleLoader[] = [
  { id: "think", load: async () => (await import("./modules/think")).THINK },
  { id: "math", load: async () => (await import("./modules/math")).MATH },
  { id: "preflop", load: async () => (await import("./modules/preflop")).PREFLOP },
  { id: "ranging", load: async () => (await import("./modules/ranging")).RANGING },
  { id: "boards", load: async () => (await import("./modules/boards")).BOARDS },
  { id: "your-hand", load: async () => (await import("./modules/your-hand")).YOUR_HAND },
  { id: "bet-or-check", load: async () => (await import("./modules/bet-or-check")).BET_OR_CHECK },
  { id: "bet-sizing", load: async () => (await import("./modules/bet-sizing")).BET_SIZING },
  { id: "players", load: async () => (await import("./modules/players")).PLAYERS_MODULE },
  { id: "bluffing", load: async () => (await import("./modules/bluffing")).BLUFFING },
  { id: "facing-bets", load: async () => (await import("./modules/facing-bets")).FACING_BETS },
  {
    id: "out-of-position",
    load: async () => (await import("./modules/out-of-position")).OUT_OF_POSITION,
  },
  { id: "multiway", load: async () => (await import("./modules/multiway")).MULTIWAY },
  { id: "depth", load: async () => (await import("./modules/depth")).DEPTH },
  { id: "our-game", load: async () => (await import("./modules/our-game")).OUR_GAME },
  { id: "whole-hand", load: async () => (await import("./modules/whole-hand")).WHOLE_HAND },
  { id: "hard-spots", load: async () => (await import("./modules/hard-spots")).HARD_SPOTS },
];

const loaded = new Map<string, Promise<Module>>();

/** One module, fetched once. A failed fetch isn't kept, so asking again tries again. */
export function loadModule(id: string): Promise<Module> {
  const known = loaded.get(id);
  if (known) return known;
  const loader = MODULE_LOADERS.find((m) => m.id === id);
  if (!loader) return Promise.reject(new Error(`No module "${id}".`));
  const load = loader.load();
  loaded.set(id, load);
  load.catch(() => loaded.delete(id));
  return load;
}

/** All of them, in order. A lot to fetch: for the drills hub, the scripts and the tests. */
export const loadModules = (): Promise<Module[]> =>
  Promise.all(MODULE_LOADERS.map((m) => loadModule(m.id)));

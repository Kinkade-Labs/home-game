import { CELESTIAL } from "./celestial";
import { NLHE } from "./nlhe";
import { PLO } from "./plo";
import type { GameType } from "./types";

/**
 * The game types players can pick: NLHE, PLO (and so double-board PLO bomb pots) and Celestial.
 * Omaha Hi-Lo and 2-7 triple draw exist as paper specs in the tests (test/paper/), proving the
 * dealer's interfaces, and join this list when they're built.
 */
export const GAME_TYPES: Record<string, GameType> = {
  [NLHE.id]: NLHE,
  [PLO.id]: PLO,
  [CELESTIAL.id]: CELESTIAL,
};

export function gameTypeById(id: string, types: Record<string, GameType> = GAME_TYPES): GameType {
  const gameType = types[id];
  if (!gameType) throw new Error(`No game type ${id}.`);
  return gameType;
}

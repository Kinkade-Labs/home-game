import { NLHE } from "./nlhe";
import type { GameType } from "./types";

/**
 * The game types players can pick. Only NLHE is playable in the first build; PLO is next. The
 * other variants exist as paper specs in the tests (test/paper/), proving the dealer's interfaces,
 * and join this list when they're built.
 */
export const GAME_TYPES: Record<string, GameType> = {
  [NLHE.id]: NLHE,
};

export function gameTypeById(id: string, types: Record<string, GameType> = GAME_TYPES): GameType {
  const gameType = types[id];
  if (!gameType) throw new Error(`No game type ${id}.`);
  return gameType;
}

import { CELESTIAL } from "./celestial";
import { DESTINO } from "./destino";
import { NLHE } from "./nlhe";
import { PLO } from "./plo";
import { STUD } from "./stud";
import { TRIPLE_DRAW } from "./triple-draw";
import type { GameType } from "./types";

/**
 * The game types: NLHE, PLO (and so double-board PLO bomb pots), Celestial, seven-card stud and
 * 2-7 triple draw, played hand after hand; and ¡Destino!, a special hand only ever lined up on
 * its own (`special`: `playableGameTypes` leaves it out of every game list). Omaha Hi-Lo exists as
 * a paper spec in the tests (test/paper/), proving the dealer's interfaces.
 */
export const GAME_TYPES: Record<string, GameType> = {
  [NLHE.id]: NLHE,
  [PLO.id]: PLO,
  [CELESTIAL.id]: CELESTIAL,
  [STUD.id]: STUD,
  [TRIPLE_DRAW.id]: TRIPLE_DRAW,
  [DESTINO.id]: DESTINO,
};

export function gameTypeById(id: string, types: Record<string, GameType> = GAME_TYPES): GameType {
  const gameType = types[id];
  if (!gameType) throw new Error(`No game type ${id}.`);
  return gameType;
}

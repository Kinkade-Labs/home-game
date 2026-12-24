/**
 * Dealer's choice's menu: what the picker chooses from (`GameChoice.gameTypes`). An option is a
 * game type's id, or one of `MENU_BOMBS`: a bomb pot that's a game of its own on the menu
 * (Hunter, Dec 24). Everything else about a hand goes by the game type it plays (`menuGameType`).
 */
import { GAME_TYPES } from "./rules/registry";
import { type GameType, playableGameTypes } from "./rules/types";

/** A bomb pot on the menu. Its ante is the table's (`settings.bombPot.ante`). */
export interface MenuBomb {
  id: string;
  name: string;
  short: string;
  /** The game type it plays. */
  gameType: string;
  boards: 1 | 2;
}

export const DOUBLE_BOARD_PLO: MenuBomb = {
  id: "plo-double-board",
  name: "Double-board PLO bomb pot",
  short: "Double-board PLO",
  gameType: "plo",
  boards: 2,
};

const MENU_BOMBS: MenuBomb[] = [DOUBLE_BOARD_PLO];

/** The bomb pot a menu option is, or null for an ordinary game type. */
export function menuBomb(id: string): MenuBomb | null {
  return MENU_BOMBS.find((b) => b.id === id) ?? null;
}

/** The game type a menu option plays. */
export function menuGameType(id: string): string {
  return menuBomb(id)?.gameType ?? id;
}

/** Everything that can go on the menu, in order: the playable game types, then the bomb pots. */
export function menuOptions(
  types: Record<string, GameType> = GAME_TYPES,
): { id: string; name: string; short: string }[] {
  return [
    ...playableGameTypes(types).map(({ id, name, short }) => ({ id, name, short })),
    ...MENU_BOMBS.map(({ id, name, short }) => ({ id, name, short })),
  ];
}

/** "Pot-limit Omaha", "Double-board PLO bomb pot". */
export function menuName(id: string): string {
  return menuBomb(id)?.name ?? GAME_TYPES[id]?.name ?? id;
}

/** "PLO", "Double-board PLO". */
export function menuShort(id: string): string {
  return menuBomb(id)?.short ?? GAME_TYPES[id]?.short ?? id;
}

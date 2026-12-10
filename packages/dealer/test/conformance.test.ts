import { describe, expect, test } from "bun:test";
import { checkRulesPackage, checkSideGame } from "../src/conformance";
import { GAME_TYPES } from "../src/rules/registry";
import { SIDE_GAMES } from "../src/side-games/games";

const soak = Number(process.env.DEALER_SOAK_HANDS ?? 0);

describe("every playable rules package passes conformance", () => {
  for (const gameType of Object.values(GAME_TYPES)) {
    test(gameType.name, () => {
      // Destino deals to ten: fewer hands per player count cover it as well.
      const hands = soak || (gameType.special ? 80 : 300);
      expect(checkRulesPackage(gameType, { hands })).toEqual([]);
    }, 60_000);
    test(`${gameType.name} bomb pots, one board and two`, () => {
      expect(
        checkRulesPackage(gameType, { hands: 80, bombPot: { ante: 500, doubleBoard: false } }),
      ).toEqual([]);
      expect(
        checkRulesPackage(gameType, { hands: 80, bombPot: { ante: 500, doubleBoard: true } }),
      ).toEqual([]);
    }, 60_000);
  }
});

describe("every side game passes conformance", () => {
  for (const game of Object.values(SIDE_GAMES)) {
    test(game.name, () => {
      expect(checkSideGame(game, GAME_TYPES, { games: 20, handsPerGame: 40 })).toEqual([]);
    }, 60_000);
  }
});

import { describe, expect, test } from "bun:test";
import { checkRulesPackage, checkSideGame } from "../../src/conformance";
import { BOMB_POT } from "../../src/rules/modifiers";
import { NLHE } from "../../src/rules/nlhe";
import { SIDE_GAMES } from "../../src/side-games/games";
import { CELESTIAL, PAPER_SPECS, PLO } from "./specs";

describe("paper specs fit the dealer and pass conformance", () => {
  for (const spec of PAPER_SPECS) {
    test(spec.name, () => {
      expect(checkRulesPackage(spec, { hands: 60 })).toEqual([]);
    });
  }

  test("double-board PLO bomb pots", () => {
    expect(BOMB_POT.appliesTo(PLO)).toBe(true);
    expect(
      checkRulesPackage(PLO, { hands: 60, bombPot: { ante: 500, doubleBoard: true } }),
    ).toEqual([]);
  });

  test("Celestial with the other choice after a rejected face-up card", () => {
    const other = {
      ...CELESTIAL,
      id: "celestial-b",
      steps: CELESTIAL.steps.map((s) =>
        s.kind === "draw"
          ? { ...s, faceUpSingle: { afterReject: "face-up-must-keep" as const } }
          : s,
      ),
    };
    expect(checkRulesPackage(other, { hands: 40 })).toEqual([]);
  });

  test("the side games declare the paper specs they work with", () => {
    const types = Object.fromEntries([NLHE, ...PAPER_SPECS].map((g) => [g.id, g]));
    expect(SIDE_GAMES["seven-deuce"]?.worksWith(PLO)).toBe(false);
    expect(SIDE_GAMES["sb-bounty"]?.worksWith(CELESTIAL)).toBe(false);
    for (const game of Object.values(SIDE_GAMES)) {
      expect(checkSideGame(game, types, { games: 4, handsPerGame: 25 })).toEqual([]);
    }
  });
});

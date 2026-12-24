import { describe, expect, test } from "bun:test";
import { PLAYER_TYPES, PLAYERS, TENDENCIES } from "../src/players";

/** Chance of playing `from` to `to` of 20 hands at a rate of `p`. */
function chance(p: number, from: number, to: number): number {
  let total = 0;
  let ways = 1;
  for (let k = 0; k <= 20; k++) {
    if (k > 0) ways = (ways * (21 - k)) / k;
    if (k >= from && k <= to) total += ways * p ** k * (1 - p) ** (20 - k);
  }
  return total;
}

describe("the player guide", () => {
  test("says something for every type, under its own name", () => {
    for (const type of PLAYER_TYPES) {
      const g = PLAYERS[type];
      expect(g.type).toBe(type);
      for (const text of [
        g.picture,
        ...Object.values(g.streets),
        ...Object.values(g.means),
        g.sure,
      ])
        expect(text.length).toBeGreaterThan(8);
      expect(g.beats.length).toBeGreaterThan(1);
      expect(g.loses.length).toBeGreaterThan(1);
      expect(g.spot.signs.length).toBeGreaterThan(1);
    }
    expect(Object.keys(PLAYERS).sort()).toEqual([...PLAYER_TYPES].sort());
    for (const [id, t] of Object.entries(TENDENCIES)) expect(t.id as string).toBe(id);
  });

  test("the hands-in-twenty lines hold for the middle of each VPIP band", () => {
    for (const type of PLAYER_TYPES) {
      const { vpip, inTwenty } = PLAYERS[type].spot;
      const middle = (vpip[0] + vpip[1]) / 200;
      expect(chance(middle, ...inTwenty)).toBeGreaterThan(0.85);
    }
  });

  test("what the nit's guide says about small samples is true", () => {
    // "someone who plays a quarter of their hands still gets a dry spell like that fairly often"
    expect(chance(0.25, 0, 3)).toBeGreaterThan(0.2);
  });
});

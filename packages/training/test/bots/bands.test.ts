/**
 * The bots land where live players do: twelve thousand seeded hands at a full $1/$2 table. The
 * bands under `spot` in players.ts are what lessons teach, so the bots are held to those too.
 */
import { describe, expect, test } from "bun:test";
import { runLab, summarize } from "../../src/bots/lab";
import { PLAYER_TYPES, PLAYERS } from "../../src/players";
import type { PlayerType } from "../../src/spot/types";

const counts = runLab({ hands: 12_000, seed: 2026 });
const stats = Object.fromEntries(
  Object.entries(counts).map(([type, c]) => [type, summarize(c)]),
) as Record<PlayerType, ReturnType<typeof summarize>>;

const within = (n: number, [from, to]: readonly [number, number]) => {
  expect(n).toBeGreaterThanOrEqual(from);
  expect(n).toBeLessThanOrEqual(to);
};

describe("believable at $1/$2", () => {
  const VPIP_PFR: [PlayerType, [number, number], [number, number]][] = [
    ["nit", [10, 14], [5.5, 9]],
    ["reg", [19, 26], [13.5, 20]],
    ["rec", [32, 42], [5.5, 12]],
    ["station", [40, 55], [3, 8]],
    ["whale", [55, 75], [7, 15]],
    ["maniac", [50, 70], [30, 45]],
  ];
  for (const [type, vpip, pfr] of VPIP_PFR) {
    test(`${type}: ${vpip.join("-")} / ${pfr.join("-")}`, () => {
      within(stats[type].vpip, vpip);
      within(stats[type].pfr, pfr);
    });
  }

  test("what the player guide teaches is what the bots do", () => {
    for (const type of PLAYER_TYPES) {
      const { vpip, pfr, aggression } = PLAYERS[type].spot;
      within(stats[type].vpip, vpip);
      within(stats[type].pfr, pfr);
      within(stats[type].aggression, aggression.band);
    }
  });

  test("river bets: the station has it, the maniac bluffs too much, the rest bluff less than they could", () => {
    expect(stats.station.riverBluffShare).toBeLessThan(12);
    expect(stats.nit.riverBluffShare).toBeLessThan(12);
    within(stats.rec.riverBluffShare, [10, 30]);
    // A pot-sized bet balances at one bluff in three.
    expect(stats.maniac.riverBluffShare).toBeGreaterThan(36);
    expect(stats.reg.riverBluffShare).toBeLessThan(33);
  });

  test("river raises are heavily value, maniacs aside", () => {
    let strong = 0;
    let all = 0;
    for (const [type, c] of Object.entries(counts)) {
      if (type === "maniac") continue;
      strong += c.riverRaisesStrong[0];
      all += c.riverRaisesStrong[1];
    }
    expect(all).toBeGreaterThan(25);
    expect(strong / all).toBeGreaterThan(0.75);
  });

  test("the size talks for recs, not for regs", () => {
    expect(stats.rec.sizeStrong / stats.rec.sizeWeak).toBeGreaterThan(1.6);
    expect(stats.reg.sizeStrong / stats.reg.sizeWeak).toBeLessThan(1.3);
  });

  test("nits fold to bets, stations don't", () => {
    expect(stats.nit.foldToCbet).toBeGreaterThan(stats.rec.foldToCbet);
    expect(stats.rec.foldToCbet).toBeGreaterThan(stats.station.foldToCbet - 2);
    expect(stats.station.wentToShowdown).toBeGreaterThan(stats.reg.wentToShowdown + 5);
  });

  test("regs win, and the whale pays", () => {
    expect(stats.reg.winRate).toBeGreaterThan(20);
    expect(stats.reg.winRate).toBeGreaterThan(stats.rec.winRate);
    for (const type of ["station", "whale", "maniac"] as const)
      expect(stats[type].winRate).toBeLessThan(0);
    // Win rates are good to about 35 here, so the order among the three who lose is luck; that each
    // of them pays for the four who don't isn't.
    for (const loser of ["station", "whale", "maniac"] as const)
      for (const type of ["nit", "reg", "rec", "unknown"] as const)
        expect(stats[loser].winRate).toBeLessThan(stats[type].winRate - 30);
  });
});

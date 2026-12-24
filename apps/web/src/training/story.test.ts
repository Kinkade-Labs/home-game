/** What a what-if says changed, against what did. */
import type { Spot, SpotPlayer } from "@home-game/training";
import { expect, it } from "vitest";
import { playSpot } from "./kit/spot";
import { changeOf } from "./story";

const spot = (id: string, villains: Spot["villains"], more: Partial<Spot> = {}) =>
  playSpot({
    spot: {
      id,
      hero: "HJ",
      cards: "Qh Qc",
      villains,
      line: {
        pre: "HJ raise 12, CO call, BTN call",
        flop: { cards: "Ts 8s 4d", acts: "" },
      },
      ...more,
    },
  });
const rec: SpotPlayer = { type: "rec" };
const station: SpotPlayer = { type: "station" };

it("names everybody who was swapped, and lights them all", () => {
  const was = spot("a", { CO: rec, BTN: rec });
  const now = spot("b", { CO: station, BTN: station });
  const change = changeOf(was, now, "player");
  expect(change.from).toMatch(/CO: Rec/);
  expect(change.from).toMatch(/BTN: Rec/);
  expect(change.to).toMatch(/CO: Station/);
  expect(change.to).toMatch(/BTN: Station/);
  expect(change.spots).toHaveLength(2);
});

it("a new read on the same person isn't a new person", () => {
  const was = spot("a", { CO: rec, BTN: rec });
  const now = spot("b", { CO: { ...rec, notes: "Folds to big bets." }, BTN: rec });
  expect(changeOf(was, now, "player")).toMatchObject({ moved: "read", from: "", to: "" });
  expect(changeOf(was, now, "player").spots).toHaveLength(1);
});

it("a bigger table with the same people in says how many sat down", () => {
  const change = changeOf(spot("a", {}), spot("b", {}, { players: 9 }), "players");
  expect([change.from, change.to]).toEqual(["6 at the table", "9 at the table"]);
});

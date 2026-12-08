import { describe, expect, it } from "vitest";
import { type DrawOptions, drawFace, KEEP, REJECT, toggleMark } from "./draw";

const hand = ["Ah", "Kd", "9c", "4s", "2h"];
const options = (o: Partial<DrawOptions> = {}): DrawOptions => ({
  kind: "draw",
  player: "hunter",
  maxDiscard: 5,
  pendingFaceUp: null,
  ...o,
});

describe("marking cards to throw away", () => {
  it("marks and unmarks, keeping your cards' order", () => {
    let m = toggleMark([], "4s", hand, 5);
    m = toggleMark(m, "Ah", hand, 5);
    expect(m).toEqual(["Ah", "4s"]);
    expect(toggleMark(m, "Ah", hand, 5)).toEqual(["4s"]);
  });
  it("stops at the most you may throw away", () => {
    const m = toggleMark(toggleMark([], "Ah", hand, 2), "Kd", hand, 2);
    expect(toggleMark(m, "9c", hand, 2)).toEqual(["Ah", "Kd"]);
  });
  it("ignores a card you don't hold", () => {
    expect(toggleMark([], "Qs", hand, 5)).toEqual([]);
  });
});

describe("the draw button", () => {
  it("stands pat with nothing marked", () => {
    expect(drawFace([], options(), true)).toMatchObject({
      verb: "Stand pat",
      action: { type: "draw", discard: [] },
      note: "Tap the cards to throw away, up to 5",
    });
  });
  it("names how many it draws and sends them", () => {
    expect(drawFace(["Kd", "2h", "9c"], options(), true)).toMatchObject({
      verb: "Draw 3",
      action: { type: "draw", discard: ["Kd", "2h", "9c"] },
      note: "3 new cards, face down",
    });
  });
  it("says one card's replacement comes face up (Celestial)", () => {
    expect(drawFace(["Kd"], options(), true)).toMatchObject({
      verb: "Draw 1",
      action: { type: "draw", discard: ["Kd"] },
      note: "One card: its replacement comes face up, to keep or reject",
    });
    expect(drawFace(["Kd"], options(), false).note).toBe("1 new card, face down");
  });
  it("never sends more than the cap", () => {
    expect(drawFace(["Ah", "Kd", "9c"], options({ maxDiscard: 2 }), false).action).toEqual({
      type: "draw",
      discard: ["Ah", "Kd"],
    });
  });
  it("keeps or rejects the face-up card", () => {
    expect(KEEP).toEqual({ type: "keep" });
    expect(REJECT).toEqual({ type: "reject" });
  });
});

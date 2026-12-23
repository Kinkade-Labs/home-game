import { expect, test } from "bun:test";
import { renamePlayer } from "../src/rename";
import type { LogEvent } from "../src/table";

const rename = (e: unknown, from = "fold") => renamePlayer(e as LogEvent, from, "ann") as unknown;

test("renames a player wherever a log event holds one, and nothing else", () => {
  // "fold" is a legal username, and also an event's type.
  expect(rename({ type: "fold", player: "fold" })).toEqual({ type: "fold", player: "ann" });
  expect(rename({ type: "timeout", player: "bob", action: "fold" })).toEqual({
    type: "timeout",
    player: "bob",
    action: "fold",
  });
  expect(
    rename({ type: "hand-start", button: "fold", players: [{ player: "fold", stack: 5 }] }),
  ).toEqual({ type: "hand-start", button: "ann", players: [{ player: "ann", stack: 5 }] });
  expect(rename({ type: "run-twice-ask", players: ["bob", "fold"] })).toEqual({
    type: "run-twice-ask",
    players: ["bob", "ann"],
  });
  expect(
    rename({ type: "side-game", text: "fold", transfers: [{ from: "fold", to: null, amount: 1 }] }),
  ).toEqual({ type: "side-game", text: "fold", transfers: [{ from: "ann", to: null, amount: 1 }] });
  expect(
    rename({ type: "game-end", stacks: { fold: 5, bob: 1 }, ledger: { fold: { boughtIn: 5 } } }),
  ).toEqual({ type: "game-end", stacks: { ann: 5, bob: 1 }, ledger: { ann: { boughtIn: 5 } } });
  expect(
    rename({ type: "lineup-add", by: null, entry: { source: { kind: "pick", player: "fold" } } }),
  ).toEqual({ type: "lineup-add", by: null, entry: { source: { kind: "pick", player: "ann" } } });
  expect(rename({ type: "lineup-add", by: "bob", proposedBy: "fold" })).toEqual({
    type: "lineup-add",
    by: "bob",
    proposedBy: "ann",
  });
  expect(rename({ type: "host", by: "bob", to: "fold" })).toEqual({
    type: "host",
    by: "bob",
    to: "ann",
  });
  expect(rename({ type: "pick-due", player: "bob", gameTypes: ["plo"] }, "plo")).toEqual({
    type: "pick-due",
    player: "bob",
    gameTypes: ["plo"],
  });
});

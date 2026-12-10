import { describe, expect, test } from "bun:test";
import { DEFAULT_PLAYER_SETTINGS } from "@home-game/protocol";
import { cleanSettings } from "../src/accounts";
import { parseSettings } from "../src/settings";
import "./support";
import { toCommand } from "../src/table-room";

describe("settings", () => {
  test("a game runs it twice only when the host asks for it", () => {
    expect(parseSettings({}).runItTwice).toBe("off");
    expect(parseSettings({ runItTwice: "ask" }).runItTwice).toBe("ask");
    expect(parseSettings({ runItTwice: "always" }).runItTwice).toBe("off");
  });

  test("a player's sound, vibrate and room are kept, with sane values", () => {
    expect(cleanSettings({})).toEqual(DEFAULT_PLAYER_SETTINGS);
    expect(DEFAULT_PLAYER_SETTINGS).toMatchObject({
      sound: true,
      volume: 0.8,
      vibrate: true,
      room: "midnight",
    });
    expect(
      cleanSettings({ sound: false, volume: 0.333, vibrate: false, room: "ember" }),
    ).toMatchObject({ sound: false, volume: 0.33, vibrate: false, room: "ember" });
    expect(cleanSettings({ sound: "yes", volume: 7, room: "disco" })).toMatchObject({
      sound: true,
      volume: 1,
      room: "midnight",
    });
    expect(cleanSettings({ volume: -1 }).volume).toBe(0);
  });

  test("a browser's run-it-twice answer is the signed-in player's", () => {
    expect(toCommand("ann", { type: "run-twice", yes: true })).toEqual({
      type: "run-twice",
      player: "ann",
      yes: true,
    });
  });
});

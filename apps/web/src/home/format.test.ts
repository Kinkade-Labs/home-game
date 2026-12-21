/** A game's title: the host's name for it, or what it plays when it has none. */
import { defaultSettings } from "@home-game/dealer";
import { describe, expect, it } from "vitest";
import { gameTitle } from "./format";

describe("a game's title", () => {
  it("is its name when it has one", () => {
    expect(gameTitle(" Sunday ", defaultSettings({}))).toBe("Sunday");
  });

  it("says what it plays when it has none", () => {
    const plo = defaultSettings({ game: { mode: "fixed", gameType: "plo" } });
    expect(gameTitle("", plo)).toBe("Pot-limit Omaha $1/$2");
    expect(gameTitle(null, defaultSettings({}))).toBe("No-limit Hold'em $1/$2");
    const choice = defaultSettings({
      game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo"] },
    });
    expect(gameTitle("  ", choice)).toBe("Dealer's choice $1/$2");
  });
});

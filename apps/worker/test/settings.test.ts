import { describe, expect, test } from "bun:test";
import { DEFAULT_PLAYER_SETTINGS, ROOMS } from "@home-game/protocol";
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

  test("dealer's choice keeps the games and bomb pots on its menu, and nothing else", () => {
    const game = { mode: "dealers-choice", gameTypes: ["nlhe", "plo-double-board", "bridge"] };
    expect(parseSettings({ game }).game).toEqual({
      mode: "dealers-choice",
      gameTypes: ["nlhe", "plo-double-board"],
    });
  });

  test("the nit game keeps its buttons (null: players + 2) and its worth", () => {
    const nit = (config: unknown) =>
      parseSettings({ sideGames: [{ id: "nit", config }] }).sideGames[0]?.config;
    expect(nit({})).toEqual({ buttons: null, amount: 200 });
    expect(nit({ buttons: 9, amount: 100 })).toEqual({ buttons: 9, amount: 100 });
    expect(nit({ buttons: null, amount: 100 })).toEqual({ buttons: null, amount: 100 });
    expect(nit({ buttons: "lots", amount: -5 })).toEqual({ buttons: null, amount: 200 });
  });

  test("keeps every scene and gives retired backgrounds the new default", () => {
    for (const room of ROOMS) expect(cleanSettings({ room }).room).toBe(room);
    for (const room of ["midnight", "flat"]) {
      expect(cleanSettings({ room, sound: false })).toMatchObject({ room: "aurora", sound: false });
    }
  });

  test("a player's sound, vibrate and room are kept, with sane values", () => {
    expect(cleanSettings({})).toEqual(DEFAULT_PLAYER_SETTINGS);
    expect(DEFAULT_PLAYER_SETTINGS).toMatchObject({
      sound: true,
      volume: 0.8,
      vibrate: true,
      room: "aurora",
    });
    expect(
      cleanSettings({ sound: false, volume: 0.333, vibrate: false, room: "ember" }),
    ).toMatchObject({ sound: false, volume: 0.33, vibrate: false, room: "ember" });
    expect(cleanSettings({ sound: "yes", volume: 7, room: "disco" })).toMatchObject({
      sound: true,
      volume: 1,
      room: "aurora",
    });
    expect(cleanSettings({ volume: -1 }).volume).toBe(0);
  });

  test("an older browser's bombPots still works; new settings are kept with sane values", () => {
    expect(
      parseSettings({ bombPots: { every: 6, ante: 300, doubleBoard: true, gameType: "plo" } }),
    ).toMatchObject({
      bombPot: { gameType: "plo", boards: 2, ante: 300 },
      repeatingBombPots: [{ every: 6, gameType: "plo", boards: 2, ante: 300 }],
    });
    const s = parseSettings({
      straddles: 2,
      bombPot: { gameType: "plo", boards: 2, ante: 700 },
      repeatingBombPots: [{ every: 10, gameType: "nlhe", boards: 1, ante: 500 }, { every: "x" }],
      stakesByGame: { plo: { blinds: { small: 200, big: 400 } }, stud: { ante: 50 }, nlhe: 3 },
    });
    expect(s).toMatchObject({
      straddles: 2,
      bombPot: { gameType: "plo", boards: 2, ante: 700 },
      repeatingBombPots: [{ every: 10, gameType: "nlhe", boards: 1, ante: 500 }],
      stakesByGame: { plo: { blinds: { small: 200, big: 400 } } },
    });
    expect(parseSettings({ straddles: 5 }).straddles).toBe(0);
  });

  test("straddles, sitting out and the lineup are the signed-in player's", () => {
    expect(toCommand("ann", { type: "straddle", yes: true })).toEqual({
      type: "act",
      player: "ann",
      action: { type: "straddle" },
    });
    expect(toCommand("ann", { type: "straddle", yes: false })).toEqual({
      type: "act",
      player: "ann",
      action: { type: "no-straddle" },
    });
    expect(toCommand("ann", { type: "sit-this-out", out: true })).toEqual({
      type: "sit-this-out",
      player: "ann",
      out: true,
    });
    const play = { kind: "bomb-pot", bomb: { gameType: "plo", boards: 2, ante: 500 } } as const;
    expect(toCommand("hunter", { type: "lineup-add", play, start: { kind: "next" } })).toEqual({
      type: "lineup-add",
      by: "hunter",
      play,
      start: { kind: "next" },
    });
    expect(toCommand("hunter", { type: "lineup-move", id: "e2", to: 0 })).toEqual({
      type: "lineup-move",
      by: "hunter",
      id: "e2",
      to: 0,
    });
    expect(toCommand("hunter", { type: "lineup-remove", id: "e2" })).toEqual({
      type: "lineup-remove",
      by: "hunter",
      id: "e2",
    });
  });

  test("pause, resume and end use the signed-in identity", () => {
    for (const type of ["pause", "resume", "end"] as const)
      expect(toCommand("ann", { type })).toEqual({ type, by: "ann" });
  });

  test("a browser's run-it-twice answer is the signed-in player's", () => {
    expect(toCommand("ann", { type: "run-twice", yes: true })).toEqual({
      type: "run-twice",
      player: "ann",
      yes: true,
    });
  });
});

test("a seat status always targets the session player and a hunt names its deal", () => {
  expect(toCommand("ann", { type: "seat-status", status: "☕" })).toEqual({
    type: "seat-status",
    player: "ann",
    status: "☕",
  });
  expect(toCommand("ann", { type: "rabbit", hand: 8 })).toEqual({ type: "rabbit", hand: 8 });
});

test("editing schedules preserves a main-game bomb and toggles use the session identity", () => {
  const game = { mode: "fixed", gameType: "plo", bomb: { boards: 2, ante: 300 } } as const;
  expect(parseSettings({ game }).game).toEqual(game);
  expect(toCommand("hunter", { type: "side-game-toggle", id: "nit", enabled: true })).toEqual({
    type: "side-game-toggle",
    id: "nit",
    enabled: true,
    by: "hunter",
  });
});

test("asking, voting and handing over name the session player, never one a browser sends", () => {
  const sneaky = { player: "hunter", by: "hunter" };
  const cmd = (c: object) => toCommand("ann", { ...sneaky, ...c } as never);
  expect(cmd({ type: "round-call", id: "nit", amount: 100, buttons: 9, x: 1 })).toMatchObject({
    config: { buttons: 9, amount: 100 },
  });
  expect(cmd({ type: "propose-side-game", id: "bounty", config: { amount: 200, x: 1 } })).toEqual({
    type: "propose-side-game",
    player: "ann",
    id: "bounty",
    config: { streak: 3, amount: 200 },
  });
  expect(cmd({ type: "propose-side-game", id: "bounty", config: null })).toMatchObject({
    config: null,
  });
  // Buttons left out: the players at the table plus two.
  expect(cmd({ type: "round-call", id: "nit", amount: 100 })).toEqual({
    type: "round-call",
    player: "ann",
    id: "nit",
    config: { buttons: null, amount: 100 },
  });
  expect(cmd({ type: "round-vote", yes: true })).toEqual({
    type: "round-vote",
    player: "ann",
    yes: true,
  });
  expect(cmd({ type: "pass-host", to: "bob" })).toEqual({
    type: "pass-host",
    by: "ann",
    to: "bob",
  });
  expect(cmd({ type: "approve-proposal", id: "p1" })).toEqual({
    type: "approve-proposal",
    by: "ann",
    id: "p1",
  });
  const start = { kind: "next" } as const;
  const play = { kind: "destino", stake: 1_000 } as const;
  expect(cmd({ type: "propose", play, start })).toEqual({
    type: "propose",
    player: "ann",
    play,
    start,
  });
});

describe("a sit and go", () => {
  test("is rebuilt from its own settings: nothing else a browser sends gets on the table", () => {
    const s = parseSettings({
      tournament: { entry: 5_000, startingStack: 3_000, levelMinutes: 3, payouts: [65, 35] },
      game: { mode: "fixed", gameType: "plo" },
      seats: 6,
      turnSeconds: 15,
      buyIn: { min: 1, max: 999 },
      straddles: 2,
      sideGames: [{ id: "bounty" }],
    });
    expect(s).toMatchObject({
      tournament: { entry: 5_000, startingStack: 3_000, levelMinutes: 3, payouts: [65, 35] },
      stakes: { smallBlind: 10, bigBlind: 20 },
      buyIn: { min: 3_000, max: 3_000 },
      seats: 6,
      straddles: 0,
      sideGames: [],
    });
    expect(parseSettings({}).tournament).toBeUndefined();
    expect(
      parseSettings({ tournament: { entry: -5, payouts: ["x"], levelMinutes: 2.5 } }).tournament,
    ).toMatchObject({ entry: 2_000, payouts: null, levelMinutes: 5 });
  });

  test("the host's changes and the entry someone saw reach the dealer", () => {
    expect(toCommand("hunter", { type: "tournament", changes: { levelMinutes: 3 } })).toEqual({
      type: "tournament",
      by: "hunter",
      changes: { levelMinutes: 3 },
    });
    expect(toCommand("ann", { type: "sit", seat: 1, buyIn: 0, entry: 2_000 })).toEqual({
      type: "sit",
      player: "ann",
      seat: 1,
      buyIn: 0,
      entry: 2_000,
    });
  });
});

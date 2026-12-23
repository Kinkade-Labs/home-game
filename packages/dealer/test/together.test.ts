/**
 * What players other than the host can start: an idea for the lineup (the host says yes or no) and
 * a round of the nit game (the table votes); and the host handing the game over.
 */
import { describe, expect, test } from "bun:test";
import { ROUND_VOTE_SECONDS } from "../src/defaults";
import type { LineupPlay } from "../src/lineup";
import type { NitState } from "../src/side-games/games";
import { defaultSettings, nextAlarm, tableView } from "../src/table";
import { DEFAULT_TOURNAMENT, sitAndGoSettings } from "../src/tournament";
import { Table } from "./helpers";

const table = (players = ["hunter", "ann", "bob", "cal"]) => {
  const t = new Table(defaultSettings());
  players.forEach((p, i) => {
    t.sit(p, i);
  });
  return t;
};
const PLO: LineupPlay = { kind: "game", gameType: "plo", length: { kind: "orbit" } };
const DESTINO: LineupPlay = { kind: "destino", stake: 1_000 };
const next = { kind: "next" } as const;
const NIT = { buttons: null, amount: 100 };

describe("an idea for the lineup", () => {
  test("changes nothing until the host says yes, then says whose it was", () => {
    const t = table();
    t.do({ type: "propose", player: "ann", play: PLO, start: next });
    expect(t.state.lineup).toEqual([]);
    const [idea] = tableView(t.state, "bob").proposals;
    expect(idea).toMatchObject({ player: "ann", play: PLO });
    const id = idea?.id as string;
    expect(() => t.do({ type: "approve-proposal", by: "ann", id })).toThrow("Only the host");
    t.do({ type: "approve-proposal", by: "hunter", id });
    expect(t.state.lineup.map((e) => e.play)).toEqual([PLO]);
    expect(t.of("lineup-add").at(-1)).toMatchObject({ by: "hunter", proposedBy: "ann" });
    expect(tableView(t.state, "ann").proposals).toEqual([]);
  });

  test("one each: a new one replaces it, so a late yes can't approve the wrong thing", () => {
    const t = table();
    t.do({ type: "propose", player: "ann", play: PLO, start: next });
    const old = t.state.proposals?.[0]?.id as string;
    t.do({ type: "propose", player: "ann", play: DESTINO, start: next });
    t.do({ type: "propose", player: "bob", play: PLO, start: next });
    expect(t.state.proposals?.map((p) => p.player)).toEqual(["ann", "bob"]);
    expect(() => t.do({ type: "approve-proposal", by: "hunter", id: old })).toThrow("waiting");
  });

  test("said no to, taken back, or gone with whoever stands up", () => {
    const t = table();
    for (const player of ["ann", "bob", "cal"])
      t.do({ type: "propose", player, play: PLO, start: next });
    const id = t.state.proposals?.[0]?.id as string;
    t.do({ type: "deny-proposal", by: "hunter", id });
    t.do({ type: "withdraw-proposal", player: "bob" });
    expect(t.of("lineup-propose-end").map((e) => [e.player, e.by])).toEqual([
      ["ann", "hunter"],
      ["bob", "bob"],
    ]);
    t.do({ type: "stand", player: "cal" });
    expect(t.state.proposals).toEqual([]);
    expect(t.state.lineup).toEqual([]);
  });

  test("only from the table, and only what could be lined up", () => {
    const t = table();
    expect(() => t.do({ type: "propose", player: "zed", play: PLO, start: next })).toThrow();
    const bad: LineupPlay = { kind: "destino", stake: -5 };
    expect(() => t.do({ type: "propose", player: "ann", play: bad, start: next })).toThrow();
  });
});

describe("handing the game over", () => {
  test("the new host has the controls, and what was waiting; the old one doesn't", () => {
    const t = table();
    t.state.settings.autoRebuys = false;
    t.do({ type: "rebuy", player: "bob", amount: 5_000 });
    t.do({ type: "propose", player: "bob", play: PLO, start: next });
    expect(() => t.do({ type: "pass-host", by: "ann", to: "ann" })).toThrow("Only the host");
    t.do({ type: "pass-host", by: "hunter", to: "ann" });
    expect(t.of("host")).toEqual([{ type: "host", by: "hunter", to: "ann" }]);
    expect(tableView(t.state, "ann")).toMatchObject({ host: "ann" });
    expect(tableView(t.state, "ann").rebuyRequests).toHaveLength(1);
    expect(tableView(t.state, "hunter").rebuyRequests).toEqual([]);
    expect(() => t.do({ type: "pause", by: "hunter" })).toThrow("Only the host");
    t.do({ type: "approve-rebuy", by: "ann", player: "bob" });
    t.do({ type: "approve-proposal", by: "ann", id: t.state.proposals?.[0]?.id as string });
    t.do({ type: "pause", by: "ann" });
    expect(t.state.paused).toBe(true);
  });

  test("only to someone at the table who's here", () => {
    const t = table();
    expect(() => t.do({ type: "pass-host", by: "hunter", to: "zed" })).toThrow("at the table");
    t.do({ type: "connected", player: "ann", connected: false });
    expect(() => t.do({ type: "pass-host", by: "hunter", to: "ann" })).toThrow("away");
  });

  test("a sit and go can be handed over too, but has no ideas or rounds", () => {
    const t = new Table(sitAndGoSettings({ tournament: DEFAULT_TOURNAMENT }));
    const { startingStack } = t.state.settings.tournament ?? { startingStack: 0 };
    t.sit("hunter", 0, startingStack);
    t.sit("ann", 1, startingStack);
    expect(() => t.do({ type: "propose", player: "ann", play: PLO, start: next })).toThrow();
    expect(() => t.do({ type: "round-call", player: "ann", id: "nit", config: NIT })).toThrow();
    t.do({ type: "pass-host", by: "hunter", to: "ann" });
    expect(t.state.host).toBe("ann");
  });
});

describe("a nit round", () => {
  const call = (t: Table, player = "ann") =>
    t.do({ type: "round-call", player, id: "nit", config: NIT });
  const vote = (t: Table, player: string, yes: boolean) =>
    t.do({ type: "round-vote", player, yes });

  test("starts next hand once more than half say yes, with everyone in", () => {
    const t = table();
    t.deal();
    call(t);
    expect(tableView(t.state, "cal").roundVote).toMatchObject({ by: "ann", needed: 3 });
    vote(t, "cal", false);
    vote(t, "bob", true);
    // Two of four is only half.
    expect(t.state.settings.sideGames).toEqual([]);
    vote(t, "hunter", true);
    expect(t.of("round-vote")).toEqual([
      { type: "round-vote", game: "nit", passed: true, yes: 3, of: 4 },
    ]);
    // The hand in play isn't part of it.
    expect(t.state.sideGames.nit).toBeUndefined();
    t.foldTo("ann");
    t.do({ type: "show", player: "ann" });
    t.deal();
    const nit = t.state.sideGames.nit as NitState;
    expect(nit).toMatchObject({ total: 6, taken: {} });
    // Cal said no, and is in like everyone else.
    expect([...nit.players].sort()).toEqual(["ann", "bob", "cal", "hunter"]);
    expect(() => call(t)).toThrow("already on");
  });

  test("dropped as soon as most can't say yes", () => {
    const t = table();
    call(t);
    vote(t, "bob", false);
    expect(t.state.roundVote).toBeDefined();
    vote(t, "cal", false);
    expect(t.state.roundVote).toBeUndefined();
    expect(t.of("round-vote").at(-1)).toMatchObject({ passed: false, yes: 1, of: 4 });
    expect(t.state.settings.sideGames).toEqual([]);
    // And it can be asked again.
    call(t, "bob");
  });

  test("dropped when its time runs out, which wakes the table even while it's paused", () => {
    const t = table();
    t.do({ type: "pause", by: "hunter" });
    call(t);
    expect(nextAlarm(t.state)).toBe(t.now + ROUND_VOTE_SECONDS * 1000);
    t.wake(ROUND_VOTE_SECONDS * 1000);
    expect(t.of("round-vote").at(-1)).toMatchObject({ passed: false });
    expect(t.state.roundVote).toBeUndefined();
  });

  test("counts who's at the table now: someone leaving can settle it", () => {
    const t = table();
    call(t);
    vote(t, "bob", true);
    expect(t.state.roundVote).toBeDefined();
    t.do({ type: "stand", player: "cal" });
    expect(t.of("round-vote").at(-1)).toMatchObject({ passed: true, yes: 2, of: 3 });
  });

  test("the next round starts from what the last one was worth", () => {
    const t = table();
    expect(tableView(t.state, "ann").rounds.nit).toMatchObject({ amount: 200 });
    call(t);
    vote(t, "bob", true);
    vote(t, "cal", true);
    expect(tableView(t.state, "ann").rounds.nit).toEqual(NIT);
  });

  test("only from the table, for a real amount, and only a game played by the round", () => {
    const t = table();
    expect(() => call(t, "zed")).toThrow();
    const free = { buttons: null, amount: 0 };
    expect(() => t.do({ type: "round-call", player: "ann", id: "nit", config: free })).toThrow(
      "worth",
    );
    expect(() => t.do({ type: "round-call", player: "ann", id: "bounty", config: NIT })).toThrow(
      "side game",
    );
    call(t);
    expect(() => vote(t, "zed", true)).toThrow();
    expect(() => call(t, "bob")).toThrow("already voting");
  });
});

describe("an idea for a side game", () => {
  const on = (t: Table) => t.state.settings.sideGames;
  const BOUNTY = { streak: 3, amount: 200 };

  test("the host's yes switches it on with those settings; a later idea changes or ends it", () => {
    const t = table();
    t.do({ type: "propose-side-game", player: "ann", id: "bounty", config: BOUNTY });
    expect(on(t)).toEqual([]);
    const id = () => tableView(t.state, "cal").sideGameIdeas[0]?.id as string;
    expect(() => t.do({ type: "approve-proposal", by: "ann", id: id() })).toThrow("Only the host");
    t.do({ type: "approve-proposal", by: "hunter", id: id() });
    expect(on(t)).toEqual([{ id: "bounty", config: BOUNTY }]);
    expect(t.of("settings").at(-1)?.sideGame).toEqual({
      game: "bounty",
      config: BOUNTY,
      proposedBy: "ann",
    });
    t.do({ type: "propose-side-game", player: "bob", id: "bounty", config: null });
    t.do({ type: "deny-proposal", by: "hunter", id: id() });
    expect(on(t)).toHaveLength(1);
    t.do({ type: "propose-side-game", player: "bob", id: "bounty", config: null });
    t.do({ type: "approve-proposal", by: "hunter", id: id() });
    expect(on(t)).toEqual([]);
    expect(t.state.sideGameIdeas).toEqual([]);
  });

  test("lives beside a lineup idea, and each can be taken back on its own", () => {
    const t = table();
    t.do({ type: "propose", player: "ann", play: PLO, start: next });
    t.do({ type: "propose-side-game", player: "ann", id: "bounty", config: BOUNTY });
    const id = t.state.sideGameIdeas?.[0]?.id as string;
    expect(() => t.do({ type: "withdraw-proposal", player: "bob", id })).toThrow();
    t.do({ type: "withdraw-proposal", player: "ann", id });
    expect(t.state.sideGameIdeas).toEqual([]);
    expect(t.state.proposals).toHaveLength(1);
  });

  test("refuses what couldn't be played, and a nit round, which is a vote", () => {
    const t = table();
    const ask = (id: string, config: unknown) => () =>
      t.do({ type: "propose-side-game", player: "ann", id, config });
    expect(ask("bounty", { streak: 3, amount: 0 })).toThrow("amount");
    expect(ask("nit", NIT)).toThrow("side game");
    expect(ask("nope", {})).toThrow("side game");
  });

  test("the host changes the amount of one that's on, and streaks carry on", () => {
    const t = table();
    const set = (config?: unknown) =>
      t.do({ type: "side-game-toggle", by: "hunter", id: "bounty", enabled: true, config });
    set(BOUNTY);
    t.deal();
    t.foldTo("ann");
    t.deal();
    set({ streak: 3, amount: 500 });
    t.foldTo("bob");
    t.deal();
    expect(on(t)).toEqual([{ id: "bounty", config: { streak: 3, amount: 500 } }]);
    expect(tableView(t.state, null).sideCounts.bounty?.bob).toBe(1);
  });
});

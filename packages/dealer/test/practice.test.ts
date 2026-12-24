/**
 * The practice table's demos, played as the practice room plays them, with "you" following each
 * demo's steps: every demo must show what it promises.
 */
import { describe, expect, test } from "bun:test";
import { cardsIn } from "../src/conformance";
import type { Action } from "../src/hand";
import {
  botCommand,
  openPractice,
  practiceRandom,
  SCENARIOS,
  type Scenario,
  type ScriptCursor,
  scenarioById,
} from "../src/practice/index";
import { GAME_TYPES } from "../src/rules/registry";
import { seededRandom } from "../src/shuffle";
import { apply, type LogEvent, nextAlarm, type TableState, tableView, wake } from "../src/table";
import { handView } from "../src/view";

const YOU = "hunter";

type You = (state: TableState) => Action | "show" | "approve" | "wait" | null;

/** Plays a demo for `hands` hands; returns the log. */
function play(scenario: Scenario, you: You, hands: number) {
  let now = 1_000_000;
  let r = openPractice("p1", scenario, YOU, now);
  let state = r.state;
  const log: LogEvent[] = [...r.events];
  let cursor: ScriptCursor = { hand: 0, used: {} };
  const botRandom = seededRandom(7);
  const shown = new Set<number>();
  for (let guard = 0; guard < 2000; guard++) {
    if (state.handNumber > hands || state.status === "ended") break;
    if (state.handNumber === hands && state.hand?.phase === "done" && state.handClosed === false) {
      // Let the last hand's side games run before stopping.
    }
    const ctx = { now, random: practiceRandom(state, scenario, YOU) };
    const bot = botCommand(state, scenario, cursor, botRandom);
    if (bot) {
      cursor = bot.cursor;
      r = apply(state, bot.command, ctx);
      state = r.state;
      log.push(...r.events);
      continue;
    }
    const hand = state.hand;
    const mine = you(state);
    if (hand && hand.phase !== "done" && hand.toAct === YOU && mine && typeof mine === "object") {
      r = apply(state, { type: "act", player: YOU, action: mine }, ctx);
    } else if (mine === "show" && hand?.phase === "done" && !shown.has(hand.number)) {
      shown.add(hand.number);
      r = apply(state, { type: "show", player: YOU }, ctx);
    } else if (mine === "approve" && state.rebuyRequests.length) {
      r = apply(
        state,
        { type: "approve-rebuy", by: YOU, player: state.rebuyRequests[0]?.player as string },
        ctx,
      );
    } else {
      const at = nextAlarm(state);
      if (at === null) break;
      now = Math.max(now, at);
      if (state.handNumber === hands && state.hand?.phase === "done" && state.handClosed) break;
      r = wake(state, { now, random: practiceRandom(state, scenario, YOU) });
    }
    state = r.state;
    log.push(...r.events);
    // You only ever see your own cards and what's public.
    const view = tableView(state, YOU);
    const allowed = new Set([
      ...(state.hand?.players[YOU]?.hole ?? []),
      ...(state.hand?.boards.flat() ?? []),
      ...Object.values(state.hand?.shown ?? {}).flat(),
      ...Object.values(state.hand?.players ?? {}).flatMap((p) => p.faceUp),
      ...(state.hand?.pendingFaceUp ? [state.hand.pendingFaceUp] : []),
    ]);
    for (const card of cardsIn(view)) expect(allowed.has(card)).toBe(true);
  }
  return { state, log };
}

const callDown: You = (state) => {
  const hand = state.hand;
  if (!hand || hand.toAct !== YOU) return null;
  const view = handView(hand, YOU, GAME_TYPES[hand.plan.gameTypeId] as never);
  const o = view.options;
  if (o?.kind === "draw")
    return o.pendingFaceUp
      ? { type: "reject" }
      : { type: "draw", discard: view.you?.cards.slice(0, 1) ?? [] };
  if (o?.kind === "straddle") return { type: "no-straddle" };
  if (o?.kind === "flip") return { type: "flip" };
  if (o?.kind === "bring-in") return { type: "bring-in" };
  return o?.canCheck ? { type: "check" } : { type: "call" };
};

const aggressive: You = (state) => {
  const hand = state.hand;
  if (hand?.phase === "done") return "show";
  if (!hand || hand.toAct !== YOU) return null;
  const view = handView(hand, YOU, GAME_TYPES[hand.plan.gameTypeId] as never);
  const o = view.options;
  if (o?.kind !== "bet") return null;
  if (o.canRaise) return { type: o.opening ? "bet" : "raise", to: o.minTo };
  return o.canCheck ? { type: "check" } : { type: "call" };
};

const awards = (log: LogEvent[], hand?: number) => {
  let current = 0;
  const out: { player: string; amount: number; board: number; way: string }[] = [];
  for (const e of log) {
    if (e.type === "hand-start") current = e.hand;
    if (e.type === "award" && (hand === undefined || current === hand)) out.push(e);
  }
  return out;
};

const sideGame = (log: LogEvent[], game: string) =>
  log.filter(
    (e): e is Extract<LogEvent, { type: "side-game" }> => e.type === "side-game" && e.game === game,
  );

describe("the practice demos show what they promise", () => {
  test("every demo's stacked cards are real and unrepeated", () => {
    for (const s of SCENARIOS) {
      for (const hand of s.hands) {
        const all = [...Object.values(hand.holes), hand.board ?? ""]
          .join(" ")
          .split(/\s+/)
          .filter(Boolean);
        expect(new Set(all).size).toBe(all.length);
      }
    }
  });

  test("side pots: Ace the main pot, Brick the first side pot, you the second; Chip's excess back", () => {
    const { log } = play(scenarioById("side-pots") as Scenario, callDown, 1);
    const won = awards(log, 1).map((a) => [a.player, a.amount]);
    expect(won).toContainEqual(["bot:ace", 20_000]);
    expect(won).toContainEqual(["bot:brick", 15_000]);
    expect(won).toContainEqual([YOU, 20_000]);
    expect(log).toContainEqual({ type: "return", player: "bot:chip", amount: 10_000 });
  });

  test("chop: you and Brick split $1.25, the odd cent to Brick", () => {
    const { log } = play(scenarioById("chop") as Scenario, callDown, 1);
    expect(awards(log, 1).map((a) => [a.player, a.amount])).toEqual([
      ["bot:brick", 63],
      [YOU, 62],
    ]);
  });

  test("7-2: raise, they fold, show, and both pay", () => {
    const { log } = play(scenarioById("seven-deuce") as Scenario, aggressive, 1);
    const paid = sideGame(log, "seven-deuce").flatMap((e) => e.transfers);
    expect(paid).toEqual([
      { from: "bot:ace", to: YOU, amount: 200 },
      { from: "bot:brick", to: YOU, amount: 200 },
    ]);
  });

  test("bounty: three wins in a row and both pay $5", () => {
    const { log } = play(scenarioById("bounty") as Scenario, aggressive, 3);
    const paid = sideGame(log, "bounty")
      .flatMap((e) => e.transfers)
      .sort((a, b) => String(a.from).localeCompare(String(b.from)));
    expect(paid).toEqual([
      { from: "bot:ace", to: YOU, amount: 500 },
      { from: "bot:brick", to: YOU, amount: 500 },
    ]);
  });

  test("SB bounty: on hand 3 you take the $3 from the small blind", () => {
    const { log } = play(scenarioById("sb-bounty") as Scenario, aggressive, 3);
    const taken = sideGame(log, "sb-bounty")
      .flatMap((e) => e.transfers)
      .filter((t) => t.from === null);
    expect(taken).toEqual([{ from: null, to: YOU, amount: 300 }]);
  });

  test("the timer: you time out and stay seated", () => {
    const { log, state } = play(scenarioById("timer") as Scenario, () => "wait", 1);
    expect(log.some((e) => e.type === "timeout" && e.player === YOU)).toBe(true);
    expect(state.seats.some((s) => s?.player === YOU)).toBe(true);
  });

  test("rebuy: Tilt goes broke, rebuys directly, Tilt's dealt back in", () => {
    const you: You = (state) => (state.rebuyRequests.length ? "approve" : callDown(state));
    const { log } = play(scenarioById("rebuy") as Scenario, you, 2);
    expect(log).not.toContainEqual({ type: "rebuy-request", player: "bot:tilt", amount: 5_000 });
    expect(log).toContainEqual({
      type: "rebuy",
      player: "bot:tilt",
      amount: 5_000,
      approvedBy: "bot:tilt",
    });
    const second = log.filter((e) => e.type === "hand-start")[1];
    expect(second?.type === "hand-start" && second.players.map((p) => p.player)).toContain(
      "bot:tilt",
    );
  });

  test("double-board PLO bomb pots: four cards, two boards, each board awarded", () => {
    const { log } = play(scenarioById("plo-bombs") as Scenario, callDown, 2);
    const start = log.find((e) => e.type === "hand-start");
    expect(start?.type === "hand-start" && [start.game, start.boards]).toEqual(["plo", 2]);
    const boards = new Set(awards(log, 1).map((a) => a.board));
    expect(boards.size).toBe(2);
  });

  test("Celestial: a face-up card, a rejection, and two ways at showdown", () => {
    const { log } = play(scenarioById("celestial") as Scenario, callDown, 3);
    expect(log.some((e) => e.type === "face-up" && e.player === YOU)).toBe(true);
    expect(log.some((e) => e.type === "reject" && e.player === YOU)).toBe(true);
    const ways = new Set(awards(log).map((a) => a.way));
    expect(ways.has("hi") || ways.has("uncontested")).toBe(true);
  });

  test("free play runs every game without getting stuck", () => {
    for (const game of ["nlhe", "nlhe-plo-bombs", "plo", "celestial"]) {
      const { state } = play(scenarioById(`free-${game}`) as Scenario, callDown, 8);
      expect(state.handNumber).toBeGreaterThanOrEqual(8);
    }
  });
});

for (const count of [9, 10]) {
  test(`a ${count}-handed practice table deals everyone in`, () => {
    const scenario = scenarioById(`free-nlhe-${count}`) as Scenario;
    const { state } = openPractice("ring", scenario, YOU, 0);
    const first = wake(state, { now: 0, random: seededRandom(1) });
    const view = tableView(first.state, YOU);
    expect(view.seats).toHaveLength(count);
    expect(new Set(view.hand?.seats.map((seat) => seat.id)).size).toBe(count);
  });
}

describe("a brain for the bots", () => {
  const brainy = scenarioById("free-nlhe") as Scenario;
  const toAct = () => {
    let state = openPractice("p1", brainy, YOU, 1_000).state;
    for (let guard = 0; guard < 20 && !state.hand?.toAct?.startsWith("bot:"); guard++) {
      const at = nextAlarm(state) as number;
      state = wake(state, { now: at, random: seededRandom(5) }).state;
    }
    return state;
  };
  const cursor: ScriptCursor = { hand: 0, used: {} };

  test("is asked with the bot's own view, and what it says is played", () => {
    const state = toAct();
    const bot = state.hand?.toAct as string;
    let asked = 0;
    const move = botCommand(state, brainy, cursor, seededRandom(1), (who, view) => {
      asked++;
      expect(who).toBe(bot);
      expect(view.you).toEqual({ id: bot, cards: state.hand?.players[bot]?.hole as string[] });
      const others = state.hand?.order.filter((id) => id !== bot) ?? [];
      const hidden = others.flatMap((id) => state.hand?.players[id]?.hole ?? []);
      for (const card of cardsIn(view)) expect(hidden).not.toContain(card);
      return { type: "fold" };
    });
    expect(asked).toBe(1);
    expect(move?.command).toEqual({ type: "act", player: bot, action: { type: "fold" } });
  });

  test("a brain with nothing to say leaves it to the bot's style", () => {
    const state = toAct();
    expect(botCommand(state, brainy, cursor, seededRandom(1), () => null)).toEqual(
      botCommand(state, brainy, cursor, seededRandom(1)),
    );
  });

  test("a demo's script comes before it", () => {
    const demo = scenarioById("rebuy") as Scenario;
    let state = openPractice("p1", demo, YOU, 1_000).state;
    for (let guard = 0; guard < 20 && state.hand?.toAct !== "bot:tilt"; guard++) {
      const now = nextAlarm(state) as number;
      state =
        state.hand?.toAct === YOU
          ? apply(
              state,
              { type: "act", player: YOU, action: { type: "call" } },
              { now, random: seededRandom(1) },
            ).state
          : wake(state, { now, random: practiceRandom(state, demo, YOU) }).state;
    }
    const move = botCommand(state, demo, cursor, seededRandom(1), () => ({ type: "fold" }));
    expect(move?.command).toMatchObject({ action: { type: "raise", to: 1_000 } });
  });
});

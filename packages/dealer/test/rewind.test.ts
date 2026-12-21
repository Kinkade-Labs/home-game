/**
 * The hand replayer's frames, checked against the real table: random games of every game type
 * are played through the table, and at each step the replay's view of the hand must be the one
 * the table showed then. And a replay never carries a card the viewer couldn't see.
 */
import { describe, expect, test } from "bun:test";
import type { Card } from "../src/cards";
import { cardsIn, randomAction } from "../src/conformance";
import type { PrivateEvent } from "../src/events";
import { replayHand } from "../src/rewind";
import { GAME_TYPES } from "../src/rules/registry";
import { randomBelow, seededRandom } from "../src/shuffle";
import {
  apply,
  type Command,
  defaultSettings,
  type LogEvent,
  openTable,
  type TableState,
  type TableView,
  tableView,
  wake,
} from "../src/table";
import type { HandView } from "../src/view";

const VIEWER = "p1";

interface Played {
  log: LogEvent[];
  /** The viewer's view after each change, by the index of the last log event it brought. */
  views: Map<number, TableView>;
  mine: PrivateEvent[];
  /** Every card whispered to anyone but the viewer, by hand. */
  othersCards: Map<number, Set<Card>>;
}

function play(
  gameType: string,
  seed: number,
  extra: Record<string, unknown> = {},
  destino = false,
): Played {
  const random = seededRandom(seed);
  const choices = seededRandom(seed * 17 + 3);
  const type = GAME_TYPES[gameType];
  if (!type) throw new Error(gameType);
  const settings = defaultSettings({
    game: { mode: "fixed", gameType },
    stakes: { smallBlind: 100, bigBlind: 200, ante: type.forced === "antes" ? 100 : 0 },
    seats: 6,
    ...extra,
  });
  let { state, events } = openTable("t", "", "p0", settings);
  const out: Played = { log: [...events], views: new Map(), mine: [], othersCards: new Map() };
  let now = 0;
  const record = (r: {
    state: TableState;
    events: LogEvent[];
    whispers: { to: string; event: PrivateEvent }[];
  }) => {
    state = r.state;
    out.log.push(...r.events);
    for (const w of r.whispers) {
      if (w.to === VIEWER) out.mine.push(w.event);
      else {
        const set = out.othersCards.get(w.event.hand) ?? new Set<Card>();
        for (const c of cardsIn(w.event)) set.add(c);
        out.othersCards.set(w.event.hand, set);
      }
    }
    if (r.events.length) out.views.set(out.log.length - 1, tableView(state, VIEWER));
  };
  const step = (cmd: Command) => {
    try {
      record(apply(state, cmd, { now, random }));
    } catch {
      // A random player tried something the table refuses.
    }
  };
  for (let i = 0; i < 5; i++) step({ type: "sit", player: `p${i}`, seat: i, buyIn: 10_000 });
  for (let guard = 0; guard < 600 && state.handNumber <= 6; guard++) {
    now += 1_000;
    const hand = state.hand;
    if (destino && !state.sitOut && state.lineup.length === 0 && (!hand || hand.phase === "done")) {
      step({
        type: "lineup-add",
        by: "p0",
        play: { kind: "destino", stake: 500 },
        start: { kind: "next" },
      });
    }
    if (state.sitOut?.optIn) {
      const ask = state.sitOut;
      const waiting = ask.asked.filter((p) => !(p in ask.answers));
      if (waiting[0]) step({ type: "sit-this-out", player: waiting[0], out: false });
      else {
        now = Math.max(now, ask.deadline);
        record(wake(state, { now, random }));
      }
    } else if (state.sitOut) {
      now = Math.max(now, state.sitOut.deadline);
      record(wake(state, { now, random }));
    } else if (hand?.phase === "run-twice") {
      const waiting = hand.runTwice?.asked.find((id) => !(id in (hand.runTwice?.answers ?? {})));
      if (waiting) step({ type: "run-twice", player: waiting, yes: randomBelow(choices, 3) > 0 });
      else {
        now = (state.deadline ?? now) + 1;
        record(wake(state, { now, random }));
      }
    } else if (hand && hand.phase !== "done" && hand.toAct) {
      if (randomBelow(choices, 30) === 0) {
        now = (state.deadline ?? now) + 1;
        record(wake(state, { now, random }));
      } else {
        const t = GAME_TYPES[hand.plan.gameTypeId] ?? type;
        step({ type: "act", player: hand.toAct, action: randomAction(hand, t, choices) });
      }
    } else {
      for (const seat of state.seats) {
        if (seat && seat.stack === 0) {
          step({ type: "rebuy", player: seat.player, amount: 10_000 });
          step({ type: "approve-rebuy", by: "p0", player: seat.player });
        }
      }
      now = Math.max(now, state.nextDealAt ?? now);
      record(wake(state, { now, random }));
    }
  }
  return out;
}

/** What the replay must get right about a hand, at a step. */
function essentials(h: HandView | null) {
  if (!h) return null;
  return {
    number: h.number,
    street: h.street,
    boards: h.boards,
    pot: h.pot,
    potTotal: h.potTotal,
    currentBet: h.currentBet,
    won: h.won,
    runs: h.runs,
    toAct: h.phase === "done" ? null : h.toAct,
    you: h.you?.cards ?? null,
    pendingFaceUp: h.pendingFaceUp,
    seats: h.seats.map((s) => ({
      id: s.id,
      stack: s.stack,
      committed: s.committed,
      folded: s.folded,
      allIn: s.allIn,
      cardCount: s.cardCount,
      shown: s.shown,
      faceUp: s.faceUp,
      drew: s.drew,
    })),
  };
}

function checkGame(played: Played) {
  const starts = played.log.flatMap((e) => (e.type === "hand-start" ? [e.hand] : []));
  expect(starts.length).toBeGreaterThan(2);
  let compared = 0;
  for (const number of starts) {
    const frames = replayHand({
      gameId: "t",
      log: played.log,
      hand: number,
      viewer: VIEWER,
      mine: played.mine,
    });
    expect(frames.length).toBeGreaterThan(1);
    expect(frames[0]?.view.hand).toBeNull();
    let at = played.log.findIndex((e) => e.type === "hand-start" && e.hand === number) - 1;
    for (const frame of frames.slice(1)) {
      // Frames take the log's events in order (reactions aside).
      for (const e of frame.events) {
        do at += 1;
        while (played.log[at]?.type === "reaction");
        expect(played.log[at]).toEqual(e);
      }
      const live = played.views.get(at);
      if (!live) continue;
      // The log's last hand may stop mid-hand: nothing says who'd have acted next.
      if (frame === frames.at(-1) && live.hand && live.hand.phase !== "done") continue;
      expect(essentials(frame.view.hand)).toEqual(essentials(live.hand));
      expect(frame.view.seats.map((s) => s && [s.player, s.stack, s.inPot ?? 0])).toEqual(
        live.seats.map((s) => s && [s.player, s.stack, s.inPot ?? 0]),
      );
      compared += 1;
    }
    // Nobody's unshown cards: every card in a frame was public, or the viewer's own.
    const shown = new Set(frames.flatMap((f) => f.events.flatMap((e) => cardsIn(e))));
    // A draw can hand the viewer a card another player threw away (the deck reshuffled).
    const own = new Set(played.mine.filter((e) => e.hand === number).flatMap((e) => cardsIn(e)));
    const others = new Set([...(played.othersCards.get(number) ?? [])].filter((c) => !own.has(c)));
    for (const frame of frames) {
      for (const c of cardsIn(frame.view)) if (others.has(c)) expect(shown.has(c)).toBe(true);
    }
  }
  expect(compared).toBeGreaterThan(starts.length);
}

describe("the hand replayer", () => {
  for (const id of ["nlhe", "plo", "celestial", "stud", "27td"]) {
    test(`replays ${id} as the table showed it`, () => {
      for (const seed of [1, 2, 3, 4, 5, 6]) checkGame(play(id, seed));
    });
  }

  test("replays straddles, two boards and running it twice", () => {
    for (const seed of [4, 5, 6]) {
      checkGame(
        play("nlhe", seed, {
          straddles: 2,
          runItTwice: "ask",
          repeatingBombPots: [{ every: 2, gameType: null, boards: 2, ante: 300 }],
        }),
      );
    }
  });

  test("replays ¡Destino!", () => {
    for (const seed of [8, 9, 10]) {
      const played = play("nlhe", seed, {}, true);
      expect(played.log.some((e) => e.type === "hand-start" && e.game === "destino")).toBe(true);
      checkGame(played);
    }
  });

  test("a watcher sees no hole cards but those shown", () => {
    const played = play("nlhe", 7);
    const frames = replayHand({ gameId: "t", log: played.log, hand: 2, viewer: null, mine: [] });
    expect(frames.length).toBeGreaterThan(1);
    const shown = new Set(frames.flatMap((f) => f.events.flatMap((e) => cardsIn(e))));
    for (const frame of frames) {
      expect(frame.view.hand?.you ?? null).toBeNull();
      for (const c of cardsIn(frame.view)) expect(shown.has(c)).toBe(true);
    }
  });

  test("no such hand: no frames", () => {
    expect(replayHand({ gameId: "t", log: [], hand: 1, viewer: null, mine: [] })).toEqual([]);
  });
});

import { describe, expect, test } from "bun:test";
import {
  apply,
  type Command,
  defaultSettings,
  handsOf,
  type LogEvent,
  openTable,
  type PrivateEvent,
  replayHand,
  seededRandom,
  type TableState,
  wake,
} from "@home-game/dealer";
import { cardsIn } from "@home-game/dealer/conformance";
import type { GameReplayData } from "@home-game/protocol";
import { testApp } from "./support";

const { finishGame } = await import("../src/finish");
const { home, group, pastGame, gameReplay } = await import("../src/home");

/** Plays a short game with three players and ends it, as the table would. */
function playGame() {
  const random = seededRandom(42);
  let now = 1_700_000_000_000;
  let { state, events } = openTable(
    "thursday-abcd",
    "Thursday Hold'em",
    "hunter",
    defaultSettings(),
  );
  // Timed as the table writes it: every event with the clock's time.
  const log: { at: number; event: LogEvent }[] = events.map((event) => ({ at: now, event }));
  const privateRecords: { player: string; hand: number; event: PrivateEvent }[] = [];
  const run = (cmd: Command | "wake") => {
    const r = cmd === "wake" ? wake(state, { now, random }) : apply(state, cmd, { now, random });
    state = r.state;
    log.push(...r.events.map((event) => ({ at: now, event })));
    for (const w of r.whispers)
      privateRecords.push({ player: w.to, hand: w.event.hand, event: w.event });
  };
  ["hunter", "marcus", "dev"].forEach((player, seat) => {
    run({ type: "sit", player, seat, buyIn: 20_000 });
  });
  for (let i = 0; i < 400 && state.handNumber <= 12; i++) {
    now += 1000;
    const hand = state.hand;
    if (hand && hand.phase !== "done" && hand.toAct) {
      // Everyone calls or checks down; Dev shoves now and then.
      const p = hand.toAct;
      const o = hand.players[p];
      const toCall = hand.currentBet - (o?.committed ?? 0);
      run({
        type: "act",
        player: p,
        action:
          p === "dev" && i % 7 === 0 && toCall === 0
            ? { type: "bet", to: (o?.stack ?? 0) + (o?.committed ?? 0) }
            : toCall > 0
              ? { type: "call" }
              : { type: "check" },
      });
    } else {
      now = Math.max(now, state.nextDealAt ?? now);
      for (const seat of state.seats) {
        if (seat && seat.stack === 0) {
          run({ type: "rebuy", player: seat.player, amount: 20_000 });
          expect(state.rebuyRequests.some((r) => r.player === seat.player)).toBe(false);
        }
      }
      run("wake");
    }
  }
  run({ type: "end", by: "hunter" });
  for (let i = 0; i < 50 && state.status !== "ended"; i++) {
    const hand = state.hand;
    if (hand?.toAct) {
      const o = hand.players[hand.toAct];
      run({
        type: "act",
        player: hand.toAct,
        action: hand.currentBet > (o?.committed ?? 0) ? { type: "fold" } : { type: "check" },
      });
    } else {
      now += 10_000;
      run("wake");
    }
  }
  return { state: state as TableState, log, privateRecords, now };
}

describe("a finished game in the database", () => {
  test("results, settle-up, past game and each player's own cards", async () => {
    const t = testApp();
    await t.call("POST", "/api/auth/sign-up", {
      key: "initial",
      username: "hunter",
      password: "correct horse",
    });
    for (const u of ["marcus", "dev"]) {
      t.d1.db
        .query(
          "INSERT INTO players (username, name, password_hash, created_at) VALUES (?, ?, 'x', 0)",
        )
        .run(u, u[0]?.toUpperCase() + u.slice(1));
    }
    const game = playGame();
    expect(game.state.status).toBe("ended");
    t.d1.db
      .query(
        "INSERT INTO games (id, name, host, status, settings, created_at) VALUES (?, ?, 'hunter', 'live', ?, ?)",
      )
      .run(
        "thursday-abcd",
        "Thursday Hold'em",
        // Stored as games were before the lineup: one bombPots, no straddles or per-game stakes.
        JSON.stringify({
          ...defaultSettings(),
          bombPot: undefined,
          repeatingBombPots: undefined,
          straddles: undefined,
          stakesByGame: undefined,
          bombPots: { every: 8, ante: 500, doubleBoard: true, gameType: "plo" },
        }),
        game.now - 3_600_000,
      );
    const finish = {
      // Handed over during the night: the past game says who ended up hosting.
      state: { ...game.state, host: "marcus" },
      log: game.log.map((e, i) => ({ seq: i + 1, at: e.at, event: e.event })),
      privateRecords: game.privateRecords,
      chat: [{ seq: 1, at: game.now, username: "dev", text: "you'll miss me when I'm gone" }],
      endedAt: game.now,
    };
    await finishGame(t.env as never, finish);
    await finishGame(t.env as never, finish); // twice is the same as once

    const nets = t.d1.db.query("SELECT username, net FROM game_results").all() as { net: number }[];
    expect(nets.length).toBe(3);
    expect(nets.reduce((s, r) => s + r.net, 0)).toBe(0);

    const pays = t.d1.db.query("SELECT from_user, to_user, amount FROM payments").all() as {
      amount: number;
    }[];
    expect(pays.length).toBeLessThanOrEqual(2);

    const past = await pastGame(t.env as never, "thursday-abcd", "marcus");
    expect(past?.hands).toBe(game.state.handNumber);
    expect(past?.host).toBe("marcus");
    expect(past?.results.length).toBe(3);
    expect(past?.log.length).toBe(game.log.length);
    // Marcus's own cards come back, and nobody else's.
    const mine = Object.values(past?.myCards ?? {}).flat();
    expect(mine.length).toBeGreaterThan(0);
    const marcusCards = new Set(
      game.privateRecords.filter((r) => r.player === "marcus").flatMap((r) => cardsIn(r.event)),
    );
    for (const card of cardsIn(past?.myCards)) expect(marcusCards.has(card)).toBe(true);
    // The public log holds no card that wasn't on a board or shown.
    for (const entry of past?.log ?? []) {
      const e = entry.event as LogEvent;
      if (!["board", "show", "face-up", "keep", "reject"].includes(e.type)) {
        expect(cardsIn(e)).toEqual([]);
      }
    }

    // The hand replayer's data: the whole public log, and only the asker's own cards.
    const replay = await t.call("GET", "/api/games/thursday-abcd/replay");
    expect(replay.status).toBe(200);
    const data = replay.data as unknown as GameReplayData;
    expect(data.you).toBe("hunter");
    expect(data.log.length).toBe(game.log.length);
    const hunterCards = new Set(
      game.privateRecords.filter((r) => r.player === "hunter").flatMap((r) => cardsIn(r.event)),
    );
    expect(cardsIn(data.mine).length).toBeGreaterThan(0);
    for (const card of cardsIn(data.mine)) expect(hunterCards.has(card)).toBe(true);
    for (const hand of handsOf(data.log.map((e) => e.event))) {
      const frames = replayHand({
        gameId: data.id,
        log: data.log.map((e) => e.event),
        hand: hand.number,
        viewer: "hunter",
        mine: data.mine[hand.number] ?? [],
      });
      expect(frames.length).toBeGreaterThan(1);
      // Every card on screen was public in that hand, or hunter's own.
      const own = new Set(cardsIn(data.mine[hand.number]));
      const shown = new Set(cardsIn(hand.events));
      for (const c of cardsIn(frames)) expect(own.has(c) || shown.has(c)).toBe(true);
    }
    expect(await gameReplay(t.env as never, "nope", "hunter")).toBeNull();
    expect((await t.call("GET", "/api/games/nope/replay")).status).toBe(404);

    // Tank time from the log's timestamps: most decisions here took a second (the last hand's,
    // played out as the game ends, none).
    for (const r of past?.results ?? []) {
      expect(r.stats.decisions).toBeGreaterThan(0);
      expect(r.stats.tankMs).toBeGreaterThan(0);
      expect(r.stats.tankMs).toBeLessThanOrEqual(r.stats.decisions * 1_000);
    }

    const h = await home(t.env as never, "dev", game.now);
    expect(h.past[0]?.id).toBe("thursday-abcd");
    // The old settings read as today's.
    expect(h.past[0]?.settings).toMatchObject({
      bombPot: { gameType: "plo", boards: 2, ante: 500 },
      repeatingBombPots: [{ every: 8, gameType: "plo", boards: 2, ante: 500 }],
      straddles: 0,
    });
    expect(h.money.allTime).toBe(
      nets.find((r) => (r as { username?: string }).username === "dev")?.net ?? h.money.allTime,
    );
    const g = await group(t.env as never, "dev", game.now);
    // Overall profit and loss goes only to the player it's about.
    expect(g.find((m) => m.username === "dev")?.net).toBe(h.money.allTime);
    for (const m of g.filter((m) => m.username !== "dev")) {
      expect(m).not.toHaveProperty("net");
      expect(m).not.toHaveProperty("monthNet");
    }
    expect(g.find((m) => m.username === "hunter")?.games).toBe(1);
    expect(g.find((m) => m.username === "hunter")?.stats.hands).toBeGreaterThan(0);
    // Lifetime tank time adds up each game's.
    const hunter = past?.results.find((r) => r.username === "hunter")?.stats;
    expect(g.find((m) => m.username === "hunter")?.stats).toMatchObject({
      tankMs: hunter?.tankMs,
      decisions: hunter?.decisions,
    });

    expect((await t.call("DELETE", "/api/admin/players/marcus", {})).status).toBe(409);
    expect((await t.call("DELETE", "/api/admin/games/thursday-abcd", {})).status).toBe(200);
    for (const table of [
      "games",
      "game_results",
      "game_log",
      "game_chat",
      "payments",
      "hole_cards",
    ])
      expect(t.d1.db.query(`SELECT * FROM ${table}`).all()).toHaveLength(0);
    expect((await t.call("GET", "/api/games/thursday-abcd")).status).toBe(404);
    expect(await home(t.env as never, "dev", game.now)).toMatchObject({
      past: [],
      money: { allTime: 0, open: [] },
    });
    expect(
      (await group(t.env as never, "dev", game.now)).every(
        (m) => m.games === 0 && m.stats.hands === 0 && !m.net,
      ),
    ).toBe(true);
    expect((await t.call("DELETE", "/api/admin/players/marcus", {})).status).toBe(200);
  });
});

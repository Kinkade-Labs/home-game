import { describe, expect, test } from "bun:test";
import {
  apply,
  type Command,
  defaultSettings,
  type LogEvent,
  openTable,
  type PrivateEvent,
  seededRandom,
  type TableState,
  wake,
} from "@home-game/dealer";
import { cardsIn } from "@home-game/dealer/conformance";
import { testApp } from "./support";

const { finishGame } = await import("../src/finish");
const { home, group, pastGame } = await import("../src/home");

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
  const log: LogEvent[] = [...events];
  const privateRecords: { player: string; hand: number; event: PrivateEvent }[] = [];
  const run = (cmd: Command | "wake") => {
    const r = cmd === "wake" ? wake(state, { now, random }) : apply(state, cmd, { now, random });
    state = r.state;
    log.push(...r.events);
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
          if (seat.player !== "hunter")
            run({ type: "approve-rebuy", by: "hunter", player: seat.player });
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
    for (const u of ["hunter", "marcus", "dev"]) {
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
        JSON.stringify(defaultSettings()),
        game.now - 3_600_000,
      );
    const finish = {
      state: game.state,
      log: game.log.map((event, i) => ({ seq: i + 1, at: game.now, event })),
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

    const h = await home(t.env as never, "dev", game.now);
    expect(h.past[0]?.id).toBe("thursday-abcd");
    expect(h.money.allTime).toBe(
      nets.find((r) => (r as { username?: string }).username === "dev")?.net ?? h.money.allTime,
    );
    const g = await group(t.env as never, game.now);
    expect(g.find((m) => m.username === "hunter")?.games).toBe(1);
    expect(g.find((m) => m.username === "hunter")?.stats.hands).toBeGreaterThan(0);
  });
});

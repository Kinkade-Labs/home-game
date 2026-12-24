/**
 * The product's first rule: nobody, the host included, ever sees another player's cards unless
 * they were shown, reached showdown, or were dealt face up. Plays many random games through the
 * table (every game type, bomb pots, side games, running it twice, shows, timeouts, standing up,
 * rebuys, the host's lineup, sitting lineup hands out, straddles) and checks
 * every step: the log, every seat's view and a watcher's, and where each whisper goes.
 */

import { describe, expect, test } from "bun:test";
import type { Card } from "../src/cards";
import { cardsIn, randomLineupCommand, tableChipProblem } from "../src/conformance";
import type { Whisper } from "../src/events";
import { type Action, type HandState, options } from "../src/hand";
import { menuOptions } from "../src/menu";
import { GAME_TYPES } from "../src/rules/registry";
import type { GameType } from "../src/rules/types";
import { type Random, randomBelow, seededRandom } from "../src/shuffle";
import { SMALL_BLIND_BOUNTY } from "../src/side-games/games";
import {
  apply,
  type Command,
  defaultSettings,
  type LogEvent,
  openTable,
  type TableState,
  tableView,
  wake,
} from "../src/table";
import { Table } from "./helpers";

/** Every game a table plays hand after hand (¡Destino! only comes up through the lineup). */
/** Dealer's choice's menu: the playable games and its bomb pots. */
const MENU = menuOptions().map((o) => o.id);
const PLAYABLE = Object.values(GAME_TYPES)
  .filter((g) => !g.special)
  .map((g) => g.id);

/** The only public events that may carry a card. */
const CARD_EVENTS = new Set(["board", "rabbit", "show", "face-up", "keep", "reject", "up"]);

const PLAYERS = ["host", "ann", "bob", "cal", "dee", "eve", "fay"];

interface Checked {
  steps: number;
  hands: number;
  /** The game types dealt, and how many bomb pots and hands run twice. */
  games: Set<string>;
  bombs: number;
  twice: number;
  /** Straddles posted, players who sat a lineup hand out, and lineup entries the host added. */
  straddles: number;
  satOut: number;
  lineup: number;
  /** Nit buttons taken, and nit games settled. */
  nitButtons: number;
  nitSettled: number;
  problems: string[];
}

/** Plays one random game, checking every step; returns what went wrong. */
function playAndCheck(seed: number, handsWanted: number): Checked {
  const r: Random = seededRandom(seed * 7 + 3);
  const pick = <T>(items: readonly T[]) => items[randomBelow(r, items.length)] as T;
  const chance = (n: number) => randomBelow(r, n) === 0;
  const fixed = seed % 3 === 0;
  const settings = defaultSettings({
    seats: 6,
    stakes: { smallBlind: 100, bigBlind: 200, ante: 100 },
    game: fixed ? { mode: "fixed", gameType: "nlhe" } : { mode: "dealers-choice", gameTypes: MENU },
    repeatingBombPots: [{ every: 4, gameType: null, boards: seed % 2 === 0 ? 2 : 1, ante: 300 }],
    runItTwice: seed % 4 === 3 ? "off" : "ask",
    straddles: (seed % 4) as 0 | 1 | 2 | 3,
    sideGames: [
      { id: "bounty", config: { streak: 2, amount: 100 } },
      { id: "sb-bounty", config: { amount: 50 } },
      { id: "seven-deuce", config: { amount: 200 } },
      { id: "nit", config: { buttons: seed % 2 === 0 ? null : 4, amount: 100 } },
    ],
  });
  const ctx = { gameTypes: GAME_TYPES };
  let state: TableState = openTable("t", "Privacy", "host", settings, ctx).state;
  let now = 0;
  let steps = 0;
  let bombs = 0;
  let twice = 0;
  let straddles = 0;
  let satOut = 0;
  let lineup = 0;
  let nitButtons = 0;
  let nitSettled = 0;
  const games = new Set<string>();
  const problems: string[] = [];
  const note = (p: string) => {
    if (problems.length < 10) problems.push(`game ${seed}, step ${steps}: ${p}`);
  };

  const check = (before: TableState, events: LogEvent[], whispers: Whisper[]) => {
    steps += 1;
    const hand = state.hand;
    // (a) The log: no card except on a board, shown, or dealt face up.
    for (const e of events) {
      if (e.type === "hand-start") {
        games.add(e.game);
        if (e.modifiers.includes("bomb-pot")) bombs += 1;
      }
      if (e.type === "runs" && e.runs === 2) twice += 1;
      if (e.type === "post" && e.blind === "straddle") straddles += 1;
      if (e.type === "sit-this-out" && e.out) satOut += 1;
      if (e.type === "lineup-add" && e.by) lineup += 1;
      if (e.type === "side-game" && e.game === "nit" && e.kind === "button") nitButtons += 1;
      if (e.type === "side-game" && e.game === "nit" && e.kind === "settle") nitSettled += 1;
      const found = cardsIn(e);
      if (!CARD_EVENTS.has(e.type)) {
        if (found.length) note(`a ${e.type} event carries ${found.join(" ")}`);
      } else if (e.type === "rabbit") {
        const deck = before.hand?.deck.slice().reverse() ?? [];
        if (
          !before.hand?.originalDeck ||
          found.some((card) => !deck.slice(0, found.length).includes(card))
        )
          note("Rabbit revealed a card outside the top of the undealt deck");
      } else if (e.type === "up") {
        // Up cards: only cards now face up at that player's seat.
        const up = hand?.players[e.player]?.faceUp ?? [];
        if (e.cards.some((c) => !up.includes(c))) note(`${e.player}'s up event shows a down card`);
      } else if (e.type === "show") {
        const own = hand?.players[e.player]?.hole ?? [];
        if (e.cards.some((c) => !own.includes(c))) note(`${e.player} showed cards not theirs`);
      }
    }
    // (b) Every view: only public cards and the viewer's own.
    const live = hand ? publicCards(hand) : new Set<Card>();
    for (const viewer of [null, "nobody", ...PLAYERS]) {
      const view = tableView(state, viewer, ctx);
      const own = viewer ? (hand?.players[viewer]?.hole ?? []) : [];
      for (const card of cardsIn(view)) {
        if (!live.has(card) && !own.includes(card)) {
          note(`${viewer ?? "a watcher"} can see ${card}`);
          break;
        }
      }
    }
    // (c) Whispers: only to the player whose cards they are.
    for (const w of whispers) {
      const mine = hand?.players[w.to];
      if (!mine) {
        note(`a whisper to ${w.to}, who isn't in the hand`);
        continue;
      }
      if (w.event.hand !== hand?.number) note(`a whisper about another hand`);
      const received = w.event.type === "hole" ? w.event.cards : w.event.received;
      if (received.some((c) => !mine.hole.includes(c))) {
        note(`${w.to} was whispered cards that aren't theirs`);
      }
      if (w.event.type === "drew") {
        const had = before.hand?.players[w.to]?.hole ?? [];
        if (w.event.discarded.some((c) => !had.includes(c))) {
          note(`${w.to} was whispered discards that weren't theirs`);
        }
      }
    }
    const chips = tableChipProblem(state, SMALL_BLIND_BOUNTY);
    if (chips) note(chips);
  };

  const run = (command: Command) => {
    const before = state;
    try {
      const out = apply(state, command, { now, random: r, gameTypes: GAME_TYPES });
      state = out.state;
      check(before, out.events, out.whispers);
    } catch {
      // Random players try things the table refuses.
    }
  };
  const tick = (to: number) => {
    now = Math.max(now, to);
    const before = state;
    const out = wake(state, { now, random: r, gameTypes: GAME_TYPES });
    state = out.state;
    check(before, out.events, out.whispers);
  };

  const seated = () => state.seats.flatMap((s) => (s ? [s.player] : []));
  PLAYERS.slice(0, 5).forEach((p, i) => {
    run({ type: "sit", player: p, seat: i, buyIn: settings.buyIn.min + randomBelow(r, 8_000) });
  });

  for (let guard = 0; guard < handsWanted * 80 && state.handNumber < handsWanted; guard++) {
    now += 500;
    const hand = state.hand;
    const someone = pick(PLAYERS);
    if (hand?.phase === "done" && !hand.rabbit) run({ type: "rabbit", hand: hand.number });
    if (chance(60)) run({ type: "react", from: someone, to: pick(PLAYERS), kind: "clown" });
    // The host steers the lineup now and then (and someone else tries to).
    if (chance(20)) run(randomLineupCommand(state, PLAYABLE, r));
    if (chance(200)) run({ ...randomLineupCommand(state, PLAYABLE, r), by: someone } as Command);
    if (state.sitOut) {
      // "Sit this one out?": answers from those asked (and from someone who isn't), or the clock.
      const asked = state.sitOut.asked;
      const roll = randomBelow(r, 10);
      if (roll < 2) tick(state.sitOut.deadline);
      else if (roll < 3) run({ type: "sit-this-out", player: someone, out: true });
      else if (roll < 4) run({ type: "stand", player: pick(asked) });
      else run({ type: "sit-this-out", player: pick(asked), out: roll < 7 });
    } else if (state.choice.picker) {
      if (chance(4)) tick(state.deadline ?? now);
      else
        run({
          type: "pick-game",
          player: state.choice.picker,
          game: pick(MENU),
        });
    } else if (hand?.phase === "run-twice") {
      // Everyone still in is asked; mostly yes. Sometimes someone not asked tries, someone
      // stands up, or the clock runs out.
      const asked = hand.runTwice?.asked ?? [];
      const roll = randomBelow(r, 100);
      if (roll < 8) tick(state.deadline ?? now);
      else if (roll < 12) run({ type: "run-twice", player: someone, yes: true });
      else if (roll < 14) run({ type: "stand", player: pick(asked) });
      else run({ type: "run-twice", player: pick(asked), yes: roll < 90 });
    } else if (hand && hand.phase !== "done" && hand.toAct) {
      const roll = randomBelow(r, 1_000);
      if (roll < 33) tick(state.deadline ?? now);
      else if (roll < 40) run({ type: "stand", player: someone });
      else if (roll < 47) run({ type: "connected", player: someone, connected: false });
      else if (roll < 57) run({ type: "rebuy", player: someone, amount: settings.buyIn.min });
      else if (roll < 77) run({ type: "act", player: someone, action: { type: "check" } });
      else run({ type: "act", player: hand.toAct, action: randomAction(hand, r) });
    } else if (hand?.phase === "done" && !state.handClosed && chance(2)) {
      // Between hands: someone shows (in the hand or not); often whoever the nit game asks.
      const won = hand.order.find((id) => (hand.won[id] ?? 0) > 0);
      run({
        type: "show",
        player: won && chance(2) ? won : chance(4) ? someone : pick(hand.order),
      });
    } else {
      for (const p of seated()) {
        const seat = state.seats.find((s) => s?.player === p);
        if (!seat) continue;
        if (seat.sittingOut && chance(3)) run({ type: "sit-in", player: p });
        if (seat.stack === 0 && chance(2)) {
          run({ type: "rebuy", player: p, amount: settings.buyIn.min });
          run({ type: "approve-rebuy", by: "host", player: p });
        }
      }
      if (seated().length < 6 && chance(5)) {
        const free = state.seats.findIndex((s) => !s);
        const newcomer = PLAYERS.find((p) => !seated().includes(p));
        if (newcomer && free >= 0) {
          run({ type: "sit", player: newcomer, seat: free, buyIn: settings.buyIn.max });
        }
      }
      if (
        seated().filter((p) => !state.seats.find((s) => s?.player === p)?.sittingOut).length < 2
      ) {
        for (const p of seated()) run({ type: "sit-in", player: p });
      }
      const alarm = [state.nextDealAt, state.deadline].filter((t): t is number => t !== null);
      tick(alarm.length ? Math.min(...alarm) : now);
    }
  }
  run({ type: "end", by: "host" });
  for (let i = 0; i < 500 && state.status !== "ended"; i++) {
    const hand = state.hand;
    if (hand?.phase === "run-twice" || state.sitOut) tick(state.deadline ?? now + 1);
    else if (hand && hand.phase !== "done" && hand.toAct) {
      run({ type: "act", player: hand.toAct, action: randomAction(hand, r) });
    } else tick(state.nextDealAt ?? now + 1);
  }
  if (state.status !== "ended") note("the game didn't end");
  return {
    steps,
    hands: state.handNumber,
    games,
    bombs,
    twice,
    straddles,
    satOut,
    lineup,
    nitButtons,
    nitSettled,
    problems,
  };
}

/** Everything on the table face up: boards, shown cards, face-up cards. */
function publicCards(hand: HandState): Set<Card> {
  return new Set<Card>([
    ...hand.boards.flat(),
    ...(hand.rabbit?.flat() ?? []),
    ...Object.values(hand.shown).flat(),
    ...Object.values(hand.players).flatMap((p) => p.faceUp),
    ...(hand.pendingFaceUp ? [hand.pendingFaceUp] : []),
  ]);
}

function randomAction(hand: HandState, r: Random): Action {
  const gameType = GAME_TYPES[hand.plan.gameTypeId] as GameType;
  const opts = options(hand, gameType);
  if (!opts) return { type: "fold" };
  if (opts.kind === "draw") {
    if (opts.pendingFaceUp) return randomBelow(r, 2) ? { type: "keep" } : { type: "reject" };
    const hole = hand.players[opts.player]?.hole ?? [];
    return { type: "draw", discard: hole.slice(0, randomBelow(r, opts.maxDiscard + 1)) };
  }
  if (opts.kind === "straddle") {
    return randomBelow(r, 2) ? { type: "straddle" } : { type: "no-straddle" };
  }
  if (opts.kind === "flip") return { type: "flip" };
  if (opts.kind === "bring-in") {
    return opts.canComplete && randomBelow(r, 2)
      ? { type: "bet", to: opts.completeTo }
      : { type: "bring-in" };
  }
  const roll = randomBelow(r, 100);
  if (roll < 15 && !opts.canCheck) return { type: "fold" };
  if (roll < 60 || !opts.canRaise) return opts.canCheck ? { type: "check" } : { type: "call" };
  const to = roll < 75 ? opts.maxTo : opts.minTo + randomBelow(r, opts.maxTo - opts.minTo + 1);
  return { type: opts.opening ? "bet" : "raise", to };
}

describe("privacy", () => {
  test("in random games nobody sees a card they shouldn't: not in the log, not in any view, not in a whisper", () => {
    let steps = 0;
    let hands = 0;
    let bombs = 0;
    let twice = 0;
    let straddles = 0;
    let satOut = 0;
    let lineup = 0;
    let nitButtons = 0;
    let nitSettled = 0;
    const games = new Set<string>();
    const problems: string[] = [];
    for (let seed = 1; seed <= 14; seed++) {
      const result = playAndCheck(seed, 32);
      steps += result.steps;
      hands += result.hands;
      bombs += result.bombs;
      twice += result.twice;
      straddles += result.straddles;
      satOut += result.satOut;
      lineup += result.lineup;
      nitButtons += result.nitButtons;
      nitSettled += result.nitSettled;
      for (const g of result.games) games.add(g);
      problems.push(...result.problems);
    }
    expect(problems).toEqual([]);
    // Enough play to mean something.
    expect(hands).toBeGreaterThan(400);
    expect(steps).toBeGreaterThan(6_000);
    expect([...games].sort()).toEqual(Object.keys(GAME_TYPES).sort());
    expect(bombs).toBeGreaterThan(50);
    expect(twice).toBeGreaterThan(5);
    expect(straddles).toBeGreaterThan(20);
    expect(satOut).toBeGreaterThan(20);
    expect(lineup).toBeGreaterThan(20);
    expect(nitButtons).toBeGreaterThan(50);
    expect(nitSettled).toBeGreaterThan(3);
  }, 60_000);

  test("a hand's view shows the viewer their own cards and nobody else's", () => {
    const ctx = { gameTypes: GAME_TYPES };
    const r = seededRandom(5);
    let state = openTable("t", "Privacy", "host", defaultSettings(), ctx).state;
    for (const [i, p] of ["host", "ann", "bob"].entries()) {
      state = apply(
        state,
        { type: "sit", player: p, seat: i, buyIn: 10_000 },
        { now: 0, random: r },
      ).state;
    }
    const dealt = wake(state, { now: 0, random: r });
    state = dealt.state;
    const hand = state.hand as HandState;
    for (const viewer of ["host", "ann", "bob"]) {
      const view = tableView(state, viewer);
      expect(view.hand?.you?.cards).toEqual(hand.players[viewer]?.hole as Card[]);
      expect(cardsIn(view).sort()).toEqual([...(hand.players[viewer]?.hole ?? [])].sort());
    }
    expect(cardsIn(tableView(state, null))).toEqual([]);
    expect(cardsIn(dealt.events)).toEqual([]);
    expect(dealt.whispers.map((w) => [w.to, w.event])).toEqual(
      ["ann", "bob", "host"].map((p) => [
        p,
        { type: "hole", hand: 1, cards: hand.players[p]?.hole ?? [] },
      ]),
    );
  });
});

test("Celestial rabbit exposes only the undealt river after a private replacement", () => {
  const t = new Table(defaultSettings({ game: { mode: "fixed", gameType: "celestial" } }));
  t.sit("hunter", 0);
  t.sit("ann", 1);
  t.deal();
  t.check(t.toAct);
  t.check(t.toAct);
  const player = t.toAct;
  t.act(player, { type: "draw", discard: t.hand.players[player]?.hole.slice(0, 1) ?? [] });
  t.act(player, { type: "reject" });
  t.act(t.toAct, { type: "draw", discard: [] });
  t.fold(t.toAct);
  const river = t.hand.deck.at(-1) as Card;
  const hunt = { type: "rabbit", hand: 1 } as const;
  const before = structuredClone(t.state);
  const whispers = t.whispers.length;
  expect(cardsIn(t.do(hunt))).toEqual([river]);
  expect(t.whispers).toHaveLength(whispers);
  expect(tableView(t.state, null).hand?.rabbit).toEqual([[river]]);
  t.state = before;
  t.hand.originalDeck = false;
  expect(() => t.do(hunt)).toThrow();
});

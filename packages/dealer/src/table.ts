/**
 * The table: one game, from the host opening it to the host ending it. Seats, buy-ins and rebuys,
 * the button, dealer's choice, bomb pots, side games, the turn timer and the pause between hands.
 * Pure like the dealer: `apply` takes the table's state and a command and returns the new state
 * with what happened. The table's Durable Object only stores it, runs the clock and talks to
 * browsers; every rule lives here.
 *
 * Everything that happens goes in the game log as a `LogEvent`: the hands' public events and the
 * table's own (sitting down, rebuys, side-game payouts, reactions, picks, the host's changes).
 * Whispers (a player's own cards) never go in the log.
 */
import type { Card } from "./cards";
import {
  BETWEEN_HANDS_MS,
  DEFAULT_SETTINGS,
  PICK_SECONDS,
  REACTIONS,
  type Reaction,
  RUN_IT_TWICE,
  RUN_TWICE_SECONDS,
  type RunItTwice,
  SIT_OUT_AWAY_AFTER_HAND,
} from "./defaults";
import type { HandEvent, Whisper } from "./events";
import {
  type Action,
  answerRunTwice,
  act as dealerAct,
  type HandState,
  options,
  runTwiceTimeout,
  showCards,
  startHand,
} from "./hand";
import { BOMB_POT } from "./rules/modifiers";
import { GAME_TYPES } from "./rules/registry";
import { type GameType, planFor, type Stakes } from "./rules/types";
import type { Random } from "./shuffle";
import { SIDE_GAMES } from "./side-games/games";
import type { AnySideGame, HandSummary, Transfer } from "./side-games/types";
import { type BadgeTally, emptyBadges, type GameBadge, tallyBadges } from "./stats";
import { type HandView, handView } from "./view";

export type GameChoice =
  | { mode: "fixed"; gameType: string }
  /** Each player, when the button reaches them, picks the game for the next orbit. */
  | { mode: "dealers-choice"; gameTypes: string[] };

export interface TableSettings {
  stakes: Stakes;
  seats: number;
  /** Each buy-in and rebuy, in cents. Rebuys also need the host's approval. */
  buyIn: { min: number; max: number };
  game: GameChoice;
  /**
   * Every N hands (null: only when the host calls one), the ante, two boards or one, and the game
   * a bomb pot plays as (null: whatever the table is playing; "plo" for double-board PLO bomb pots
   * in a Hold'em game).
   */
  bombPots: { every: number | null; ante: number; doubleBoard: boolean; gameType?: string | null };
  sideGames: { id: string; config: unknown }[];
  turnSeconds: number;
  /**
   * Run it twice: "ask" everyone still in the pot at an all-in runout (single-board hands), or
   * "off". Missing (a game opened before it existed) is "off".
   */
  runItTwice: RunItTwice;
}

export function defaultSettings(overrides: Partial<TableSettings> = {}): TableSettings {
  return {
    stakes: { ...DEFAULT_SETTINGS.stakes },
    seats: DEFAULT_SETTINGS.seats,
    buyIn: { ...DEFAULT_SETTINGS.buyIn },
    game: { mode: "fixed", gameType: "nlhe" },
    bombPots: { ...DEFAULT_SETTINGS.bombPots },
    sideGames: [],
    turnSeconds: DEFAULT_SETTINGS.turnSeconds,
    runItTwice: DEFAULT_SETTINGS.runItTwice,
    ...overrides,
  };
}

export interface SeatState {
  player: string;
  /** Chips behind, between hands. During a hand, the hand holds the live stack. */
  stack: number;
  sittingOut: boolean;
  /** Stands up when the hand they're in ends. */
  leaving: boolean;
  /** Disconnected. */
  away: boolean;
  /** An approved rebuy waiting for the hand they're in to end. */
  queuedRebuy: number;
}

export interface Ledger {
  boughtIn: number;
  cashedOut: number;
}

export type Status = "open" | "ending" | "ended";

export interface TableState {
  id: string;
  name: string;
  host: string;
  status: Status;
  settings: TableSettings;
  seats: (SeatState | null)[];
  buttonSeat: number | null;
  handNumber: number;
  /** The hand in play, or the one just finished (until the next deal). */
  hand: HandState | null;
  /** The finished hand's side games have run. */
  handClosed: boolean;
  /** When the next hand deals (ms since epoch), or null when nothing is scheduled. */
  nextDealAt: number | null;
  /** When the player to act (or the dealer's-choice picker) runs out of time. */
  deadline: number | null;
  sideGames: Record<string, unknown>;
  handsSinceBomb: number;
  bombCalled: boolean;
  choice: { game: string; handsLeft: number; picker: string | null };
  rebuyRequests: { player: string; amount: number }[];
  /** Every player's buy-ins and cash-outs this game: the settle-up starts from it. */
  ledger: Record<string, Ledger>;
  /**
   * Hands won and streaks this game, tallied from the log (stats.ts). Missing on a table opened
   * before badges: the table's Durable Object tallies its log once to fill it in.
   */
  badges?: BadgeTally;
}

export type TableEvent =
  | { type: "game-open"; host: string; name: string; settings: TableSettings }
  | { type: "sit"; player: string; seat: number; buyIn: number }
  | { type: "stand"; player: string; stack: number }
  | { type: "sit-out"; player: string; reason: "chose" | "away" | "broke" }
  | { type: "sit-in"; player: string }
  | { type: "rebuy-request"; player: string; amount: number }
  | { type: "rebuy"; player: string; amount: number; approvedBy: string }
  | { type: "rebuy-denied"; player: string; by: string }
  | {
      type: "side-game";
      game: string;
      player: string | null;
      text: string;
      transfers: Transfer[];
    }
  | { type: "reaction"; from: string; to: string; kind: Reaction }
  | { type: "pick-due"; player: string; gameTypes: string[] }
  | { type: "game-pick"; player: string; game: string; auto: boolean }
  | { type: "settings"; by: string; settings: TableSettings }
  | { type: "bomb-pot-called"; by: string }
  | { type: "timeout"; player: string; action: "check" | "fold" | "stand pat" }
  | { type: "ending"; by: string }
  | { type: "game-end"; stacks: Record<string, number>; ledger: Record<string, Ledger> };

/** One entry in the game log. */
export type LogEvent = HandEvent | TableEvent;

export type Command =
  | { type: "sit"; player: string; seat: number; buyIn: number }
  | { type: "stand"; player: string }
  | { type: "sit-out"; player: string }
  | { type: "sit-in"; player: string }
  | { type: "rebuy"; player: string; amount: number }
  | { type: "approve-rebuy"; by: string; player: string }
  | { type: "deny-rebuy"; by: string; player: string }
  | { type: "act"; player: string; action: Action }
  | { type: "run-twice"; player: string; yes: boolean }
  | { type: "show"; player: string }
  | { type: "pick-game"; player: string; game: string }
  | { type: "react"; from: string; to: string; kind: Reaction }
  | { type: "settings"; by: string; settings: TableSettings }
  | { type: "call-bomb-pot"; by: string }
  | { type: "connected"; player: string; connected: boolean }
  | { type: "end"; by: string };

export interface TableContext {
  now: number;
  random: Random;
  gameTypes?: Record<string, GameType>;
  sideGames?: Record<string, AnySideGame>;
}

export interface TableResult {
  state: TableState;
  events: LogEvent[];
  whispers: Whisper[];
}

export class TableError extends Error {}

// ---------------------------------------------------------------------------------------------

export function openTable(
  id: string,
  name: string,
  host: string,
  settings: TableSettings,
  ctx: Pick<TableContext, "gameTypes" | "sideGames"> = {},
): TableResult {
  checkSettings(settings, ctx);
  const sideGames = sideGamesOf(ctx);
  const state: TableState = {
    id,
    name,
    host,
    status: "open",
    settings,
    seats: Array.from({ length: settings.seats }, () => null),
    buttonSeat: null,
    handNumber: 0,
    hand: null,
    handClosed: true,
    nextDealAt: null,
    deadline: null,
    sideGames: Object.fromEntries(
      settings.sideGames.map((s) => [s.id, sideGames[s.id]?.initial(s.config)]),
    ),
    handsSinceBomb: 0,
    bombCalled: false,
    choice: {
      game: settings.game.mode === "fixed" ? settings.game.gameType : "",
      handsLeft: 0,
      picker: null,
    },
    rebuyRequests: [],
    ledger: {},
    badges: emptyBadges(),
  };
  return {
    state,
    events: [{ type: "game-open", host, name, settings }],
    whispers: [],
  };
}

/** Applies one command. Throws TableError when it isn't allowed. */
export function apply(previous: TableState, command: Command, ctx: TableContext): TableResult {
  const state = structuredClone(previous);
  const r: TableResult = { state, events: [], whispers: [] };
  if (state.status === "ended") throw new TableError("This game is over.");

  switch (command.type) {
    case "sit": {
      if (seatOf(state, command.player) !== null) throw new TableError("You're already seated.");
      if (state.status !== "open") throw new TableError("This game is ending.");
      // Stood up from this hand: the hand still holds their old stack and would write it back.
      if (handInPlay(state) && state.hand?.players[command.player]) {
        throw new TableError("Sit back down once this hand is over.");
      }
      const seat = command.seat;
      if (!Number.isInteger(seat) || seat < 0 || seat >= state.seats.length) {
        throw new TableError("No such seat.");
      }
      if (state.seats[seat]) throw new TableError("That seat is taken.");
      checkBuyIn(state, command.buyIn);
      state.seats[seat] = {
        player: command.player,
        stack: command.buyIn,
        sittingOut: false,
        leaving: false,
        away: false,
        queuedRebuy: 0,
      };
      ledgerOf(state, command.player).boughtIn += command.buyIn;
      r.events.push({ type: "sit", player: command.player, seat, buyIn: command.buyIn });
      scheduleDeal(state, ctx.now, 0);
      break;
    }
    case "stand": {
      const seat = requireSeat(state, command.player);
      if (liveInHand(state, command.player)) {
        seat.leaving = true;
        if (state.hand?.toAct === command.player) autoAct(state, r, ctx, "fold");
        else if (state.hand?.phase === "run-twice") afterHandStep(state, r, ctx);
      } else {
        standUp(state, r, command.player);
      }
      break;
    }
    case "sit-out": {
      const seat = requireSeat(state, command.player);
      if (!seat.sittingOut) {
        seat.sittingOut = true;
        r.events.push({ type: "sit-out", player: command.player, reason: "chose" });
      }
      break;
    }
    case "sit-in": {
      const seat = requireSeat(state, command.player);
      if (seat.sittingOut) {
        seat.sittingOut = false;
        r.events.push({ type: "sit-in", player: command.player });
        scheduleDeal(state, ctx.now, 0);
      }
      break;
    }
    case "rebuy": {
      requireSeat(state, command.player);
      if (state.status !== "open") throw new TableError("This game is ending.");
      checkBuyIn(state, command.amount);
      if (command.player === state.host) {
        approveRebuy(state, r, command.player, command.amount, state.host, ctx);
      } else {
        state.rebuyRequests = state.rebuyRequests.filter((q) => q.player !== command.player);
        state.rebuyRequests.push({ player: command.player, amount: command.amount });
        r.events.push({ type: "rebuy-request", player: command.player, amount: command.amount });
      }
      break;
    }
    case "approve-rebuy":
    case "deny-rebuy": {
      requireHost(state, command.by);
      const request = state.rebuyRequests.find((q) => q.player === command.player);
      if (!request) throw new TableError("No rebuy waiting from them.");
      state.rebuyRequests = state.rebuyRequests.filter((q) => q !== request);
      if (command.type === "deny-rebuy") {
        r.events.push({ type: "rebuy-denied", player: command.player, by: command.by });
      } else if (seatOf(state, command.player) !== null) {
        approveRebuy(state, r, command.player, request.amount, command.by, ctx);
      }
      break;
    }
    case "act": {
      handAct(state, r, ctx, command.player, command.action);
      break;
    }
    case "run-twice": {
      handRunTwice(state, r, ctx, command.player, command.yes === true);
      break;
    }
    case "show": {
      if (state.hand?.phase !== "done" || state.handClosed) {
        throw new TableError("Show your cards between hands.");
      }
      let out: ReturnType<typeof showCards>;
      try {
        out = showCards(state.hand, command.player);
      } catch (error) {
        throw new TableError((error as Error).message);
      }
      state.hand = out.state;
      r.events.push(...out.events);
      break;
    }
    case "pick-game": {
      if (state.choice.picker !== command.player) throw new TableError("It isn't your pick.");
      if (state.settings.game.mode !== "dealers-choice")
        throw new TableError("Not dealer's choice.");
      if (!state.settings.game.gameTypes.includes(command.game)) {
        throw new TableError("That game isn't on the list.");
      }
      pick(state, r, command.player, command.game, false, ctx);
      break;
    }
    case "react": {
      if (!REACTIONS.includes(command.kind)) throw new TableError("No such reaction.");
      if (command.from === command.to) throw new TableError("Aim it at someone else.");
      if (seatOf(state, command.to) === null) throw new TableError("They aren't at the table.");
      r.events.push({ type: "reaction", from: command.from, to: command.to, kind: command.kind });
      break;
    }
    case "settings": {
      requireHost(state, command.by);
      changeSettings(state, r, command.by, command.settings, ctx);
      break;
    }
    case "call-bomb-pot": {
      requireHost(state, command.by);
      state.bombCalled = true;
      r.events.push({ type: "bomb-pot-called", by: command.by });
      break;
    }
    case "connected": {
      const at = seatOf(state, command.player);
      if (at === null) break;
      const seat = state.seats[at] as SeatState;
      seat.away = !command.connected;
      if (command.connected && seat.sittingOut && !seat.leaving) {
        // Coming back doesn't sit you in by itself; the player taps "I'm back".
      }
      break;
    }
    case "end": {
      requireHost(state, command.by);
      if (state.status === "open") {
        state.status = "ending";
        r.events.push({ type: "ending", by: command.by });
      }
      if (!handInPlay(state)) endGame(state, r, ctx);
      break;
    }
  }
  return tallied(r);
}

/** Adds what just happened to the badges. */
function tallied(r: TableResult): TableResult {
  if (r.events.length) r.state.badges = tallyBadges(r.state.badges ?? emptyBadges(), r.events);
  return r;
}

/**
 * The clock: the table's Durable Object calls this when `nextAlarm` comes round. A player whose
 * time ran out checks if they can, else folds; a picker who didn't pick keeps the last game; a
 * scheduled deal deals.
 */
export function wake(previous: TableState, ctx: TableContext): TableResult {
  const state = structuredClone(previous);
  const r: TableResult = { state, events: [], whispers: [] };
  if (state.status === "ended") return r;
  if (state.deadline !== null && ctx.now >= state.deadline) {
    if (state.hand?.phase === "run-twice") {
      // Silence is a no: the board runs once.
      const out = runTwiceTimeout(state.hand, gameTypeOf(state, ctx), ctx.random);
      state.hand = out.state;
      r.events.push(...out.events);
      r.whispers.push(...out.whispers);
      afterHandStep(state, r, ctx);
    } else if (state.hand && state.hand.phase !== "done" && state.hand.toAct) {
      const gameType = gameTypeOf(state, ctx);
      const opts = options(state.hand, gameType);
      const want = opts?.kind === "bet" && opts.canCheck ? "check" : "fold";
      const action = opts?.kind === "draw" ? "stand pat" : want;
      r.events.push({ type: "timeout", player: state.hand.toAct, action });
      autoAct(state, r, ctx, want);
    } else if (state.choice.picker) {
      const game = state.choice.game || firstChoice(state);
      pick(state, r, state.choice.picker, game, true, ctx);
    } else {
      state.deadline = null;
    }
  }
  if (state.nextDealAt !== null && ctx.now >= state.nextDealAt) deal(state, r, ctx);
  return tallied(r);
}

/** When the table next needs waking, or null. */
export function nextAlarm(state: TableState): number | null {
  const times = [state.deadline, state.nextDealAt].filter((t): t is number => t !== null);
  return times.length ? Math.min(...times) : null;
}

// ---------------------------------------------------------------------------------------------
// Hands
// ---------------------------------------------------------------------------------------------

function deal(state: TableState, r: TableResult, ctx: TableContext) {
  state.nextDealAt = null;
  closeHand(state, r, ctx);

  for (const seat of state.seats) {
    if (!seat) continue;
    if (seat.queuedRebuy > 0) {
      seat.stack += seat.queuedRebuy;
      seat.queuedRebuy = 0;
    }
    if (seat.leaving) standUp(state, r, seat.player);
    else if (seat.away && SIT_OUT_AWAY_AFTER_HAND && !seat.sittingOut) {
      seat.sittingOut = true;
      r.events.push({ type: "sit-out", player: seat.player, reason: "away" });
    }
  }
  if (state.status === "ending") {
    endGame(state, r, ctx);
    return;
  }

  const ready = dealable(state);
  if (ready.length < 2) return;

  const buttonSeat = nextSeat(state, state.buttonSeat, ready);
  const button = (state.seats[buttonSeat] as SeatState).player;

  // Dealer's choice: the button picks when an orbit is done (or before the first hand).
  if (state.settings.game.mode === "dealers-choice" && state.choice.handsLeft <= 0) {
    if (state.choice.picker !== button) {
      state.choice.picker = button;
      state.deadline = ctx.now + PICK_SECONDS * 1000;
      r.events.push({
        type: "pick-due",
        player: button,
        gameTypes: state.settings.game.gameTypes,
      });
    }
    return;
  }

  // A bomb pot this hand? It may play as another game (double-board PLO in a Hold'em game).
  const bombs = state.settings.bombPots;
  const every = bombs.every;
  const bombDue = state.bombCalled || (every !== null && state.handsSinceBomb + 1 >= every);
  const bombGame = bombDue ? gameTypeById(state, ctx, bombs.gameType || nextGame(state)) : null;
  const bomb = bombGame !== null && BOMB_POT.appliesTo(bombGame);
  const gameType = bomb ? (bombGame as GameType) : gameTypeById(state, ctx, nextGame(state));
  if (bomb) {
    state.handsSinceBomb = 0;
    state.bombCalled = false;
  } else {
    state.handsSinceBomb += 1;
  }
  state.buttonSeat = buttonSeat;
  const players = ready.map((i) => state.seats[i] as SeatState);

  // Side games before the deal (the button feeding the small-blind bounty).
  const sideGames = sideGamesOf(ctx);
  for (const entry of state.settings.sideGames) {
    const game = sideGames[entry.id];
    if (!game?.beforeHand || !game.worksWith(gameType)) continue;
    const result = game.beforeHand({
      config: entry.config,
      state: state.sideGames[entry.id],
      stacks: stacksNow(state),
      button,
      dealtIn: players.map((p) => p.player),
    });
    state.sideGames[entry.id] = result.state;
    payOut(state, r, entry.id, result.transfers, result.notes);
  }

  let plan = planFor(gameType, state.settings.stakes);
  if (bomb) plan = BOMB_POT.apply(plan, { ante: bombs.ante, doubleBoard: bombs.doubleBoard });

  const inHand = players.filter((p) => p.stack > 0);
  if (inHand.length < 2) return;
  // A side game can't knock the button out of the hand, but if chips ran out, move it on.
  const dealtButton = inHand.some((p) => p.player === button)
    ? button
    : ((inHand.find((p) => (seatOf(state, p.player) ?? 0) > buttonSeat) ?? inHand[0])
        ?.player as string);
  state.handNumber += 1;
  const out = startHand(
    {
      number: state.handNumber,
      plan,
      players: inHand.map((p) => ({ id: p.player, stack: p.stack })),
      button: dealtButton,
      runItTwice: state.settings.runItTwice === "ask",
    },
    gameType,
    ctx.random,
  );
  state.hand = out.state;
  state.handClosed = false;
  if (state.settings.game.mode === "dealers-choice") state.choice.handsLeft -= 1;
  r.events.push(...out.events);
  r.whispers.push(...out.whispers);
  afterHandStep(state, r, ctx);
}

function handAct(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  player: string,
  action: Action,
) {
  if (!state.hand || state.hand.phase === "done") throw new TableError("No hand in play.");
  const gameType = gameTypeOf(state, ctx);
  try {
    const out = dealerAct(state.hand, player, action, gameType, ctx.random);
    state.hand = out.state;
    r.events.push(...out.events);
    r.whispers.push(...out.whispers);
  } catch (error) {
    throw new TableError((error as Error).message);
  }
  afterHandStep(state, r, ctx);
}

function handRunTwice(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  player: string,
  yes: boolean,
) {
  if (state.hand?.phase !== "run-twice") throw new TableError("Nobody is asking to run it twice.");
  const gameType = gameTypeOf(state, ctx);
  try {
    const out = answerRunTwice(state.hand, player, yes, gameType, ctx.random);
    state.hand = out.state;
    r.events.push(...out.events);
    r.whispers.push(...out.whispers);
  } catch (error) {
    throw new TableError((error as Error).message);
  }
  afterHandStep(state, r, ctx);
}

/**
 * After the hand moves: fold anyone leaving whose turn it is (or answer no for them to running it
 * twice), then set the clock.
 */
function afterHandStep(state: TableState, r: TableResult, ctx: TableContext) {
  const hand = state.hand;
  if (!hand) return;
  if (hand.phase === "run-twice" && hand.runTwice) {
    const ask = hand.runTwice;
    const leaving = ask.asked.find(
      (id) => !(id in ask.answers) && state.seats[seatOf(state, id) ?? -1]?.leaving,
    );
    if (leaving) {
      handRunTwice(state, r, ctx, leaving, false);
      return;
    }
    // The question's clock starts once; answers don't reset it.
    if (!r.events.some((e) => e.type === "run-twice-ask") && state.deadline !== null) return;
    state.deadline = ctx.now + RUN_TWICE_SECONDS * 1000;
    return;
  }
  const toAct = hand.toAct;
  if (hand.phase !== "done" && toAct) {
    const seat = state.seats[seatOf(state, toAct) ?? -1];
    if (seat?.leaving) {
      autoAct(state, r, ctx, "fold");
      return;
    }
    state.deadline = ctx.now + state.settings.turnSeconds * 1000;
    return;
  }
  state.deadline = null;
  if (hand.phase === "done") {
    for (const id of hand.order) {
      const at = seatOf(state, id);
      if (at !== null) (state.seats[at] as SeatState).stack = hand.players[id]?.stack ?? 0;
    }
    state.nextDealAt = ctx.now + BETWEEN_HANDS_MS;
  }
}

/** The timer's (or a leaving player's) action: check if they can, else fold. */
function autoAct(state: TableState, r: TableResult, ctx: TableContext, want: "check" | "fold") {
  const hand = state.hand;
  if (!hand?.toAct) return;
  const gameType = gameTypeOf(state, ctx);
  const opts = options(hand, gameType);
  let action: Action;
  if (opts?.kind === "draw")
    action = opts.pendingFaceUp ? { type: "keep" } : { type: "draw", discard: [] };
  else action = want === "check" && opts?.canCheck ? { type: "check" } : { type: "fold" };
  handAct(state, r, ctx, hand.toAct, action);
}

/** Runs the finished hand's side games, once anyone who wanted to has shown. */
function closeHand(state: TableState, r: TableResult, ctx: TableContext) {
  const hand = state.hand;
  if (!hand || state.handClosed || hand.phase !== "done") return;
  state.handClosed = true;
  const gameType = gameTypeOf(state, ctx);
  const sideGames = sideGamesOf(ctx);
  const summary = summarize(hand);
  for (const entry of state.settings.sideGames) {
    const game = sideGames[entry.id];
    if (!game?.worksWith(gameType)) continue;
    const result = game.afterHand({
      config: entry.config,
      state: state.sideGames[entry.id],
      stacks: stacksNow(state),
      hand: summary,
    });
    state.sideGames[entry.id] = result.state;
    payOut(state, r, entry.id, result.transfers, result.notes);
  }
  for (const seat of state.seats) {
    if (seat && seat.stack === 0 && !seat.sittingOut && seat.queuedRebuy === 0) {
      seat.sittingOut = true;
      r.events.push({ type: "sit-out", player: seat.player, reason: "broke" });
    }
  }
}

/** The public facts of a finished hand, for the side games. */
export function summarize(hand: HandState): HandSummary {
  const n = hand.order.length;
  // Run twice: side games see only the first run. The second run only moves chips.
  const twice = hand.runs === 2;
  return {
    number: hand.number,
    game: hand.plan.gameTypeId,
    modifiers: [...hand.plan.modifiers],
    button: hand.order[0] as string,
    smallBlindSeat: (n === 2 ? hand.order[0] : hand.order[1]) as string,
    dealtIn: [...hand.order],
    won: { ...(twice ? (hand.firstRunWon ?? {}) : hand.won) },
    shown: structuredClone(hand.shown) as Record<string, Card[]>,
    boards: (twice ? hand.boards.slice(0, 1) : hand.boards).map((b) => [...b]),
  };
}

/** Moves a side game's chips between stacks (and its kitty), and logs it. */
function payOut(
  state: TableState,
  r: TableResult,
  game: string,
  transfers: Transfer[],
  notes: { player: string | null; text: string }[],
) {
  const applied: Transfer[] = [];
  for (const t of transfers) {
    const fromSeat = t.from === null ? null : state.seats[seatOf(state, t.from) ?? -1];
    const toSeat = t.to === null ? null : state.seats[seatOf(state, t.to) ?? -1];
    if (t.from !== null && !fromSeat) continue;
    const amount = fromSeat ? Math.min(t.amount, fromSeat.stack) : t.amount;
    if (amount <= 0) continue;
    if (fromSeat) fromSeat.stack -= amount;
    if (toSeat) toSeat.stack += amount;
    else if (t.to !== null) ledgerOf(state, t.to).cashedOut += amount;
    applied.push({ ...t, amount });
  }
  const text = notes.map((n) => n.text).join("; ");
  if (applied.length || notes.length) {
    r.events.push({
      type: "side-game",
      game,
      player: notes[0]?.player ?? null,
      text,
      transfers: applied,
    });
  }
}

// ---------------------------------------------------------------------------------------------
// Seats, rebuys, settings, the end
// ---------------------------------------------------------------------------------------------

function approveRebuy(
  state: TableState,
  r: TableResult,
  player: string,
  amount: number,
  by: string,
  ctx: TableContext,
) {
  const seat = requireSeat(state, player);
  const broke = seat.stack + seat.queuedRebuy === 0;
  ledgerOf(state, player).boughtIn += amount;
  if (liveInHand(state, player) || (state.hand && !state.handClosed)) seat.queuedRebuy += amount;
  else seat.stack += amount;
  // A player sat out for going broke is dealt back in; one who chose to sit out stays out.
  if (seat.sittingOut && broke) {
    seat.sittingOut = false;
    r.events.push({ type: "sit-in", player });
  }
  r.events.push({ type: "rebuy", player, amount, approvedBy: by });
  scheduleDeal(state, ctx.now, 0);
}

function standUp(state: TableState, r: TableResult, player: string) {
  const at = seatOf(state, player);
  if (at === null) return;
  const seat = state.seats[at] as SeatState;
  let stack = seat.stack + seat.queuedRebuy;
  const inHand = state.hand?.players[player];
  if (inHand && state.hand && state.hand.phase !== "done" && inHand.folded)
    stack = inHand.stack + seat.queuedRebuy;
  ledgerOf(state, player).cashedOut += stack;
  state.seats[at] = null;
  state.rebuyRequests = state.rebuyRequests.filter((q) => q.player !== player);
  r.events.push({ type: "stand", player, stack });
}

function changeSettings(
  state: TableState,
  r: TableResult,
  by: string,
  settings: TableSettings,
  ctx: TableContext,
) {
  checkSettings(settings, ctx);
  if (settings.seats < state.seats.length) {
    if (state.seats.slice(settings.seats).some((s) => s)) {
      throw new TableError("Someone is sitting in a seat you'd remove.");
    }
    state.seats = state.seats.slice(0, settings.seats);
  } else {
    while (state.seats.length < settings.seats) state.seats.push(null);
  }
  const sideGames = sideGamesOf(ctx);
  const kept = new Set(settings.sideGames.map((s) => s.id));
  for (const old of state.settings.sideGames) {
    if (kept.has(old.id)) continue;
    const game = sideGames[old.id];
    if (game?.onGameEnd) {
      const result = game.onGameEnd({
        config: old.config,
        state: state.sideGames[old.id],
        stacks: stacksNow(state),
      });
      payOut(state, r, old.id, result.transfers, result.notes);
    }
    delete state.sideGames[old.id];
  }
  for (const entry of settings.sideGames) {
    if (!(entry.id in state.sideGames)) {
      state.sideGames[entry.id] = sideGames[entry.id]?.initial(entry.config);
    }
  }
  const choiceChanged = JSON.stringify(settings.game) !== JSON.stringify(state.settings.game);
  state.settings = settings;
  if (choiceChanged) {
    state.choice =
      settings.game.mode === "fixed"
        ? { game: settings.game.gameType, handsLeft: 0, picker: null }
        : { game: state.choice.game, handsLeft: 0, picker: null };
  }
  r.events.push({ type: "settings", by, settings });
}

function pick(
  state: TableState,
  r: TableResult,
  player: string,
  game: string,
  auto: boolean,
  ctx: TableContext,
) {
  // An orbit is one hand more than there are players, so the button ends it one seat further on
  // and the pick passes to the left: everyone gets a turn.
  state.choice = { game, handsLeft: dealable(state).length + 1, picker: null };
  state.deadline = null;
  r.events.push({ type: "game-pick", player, game, auto });
  scheduleDeal(state, ctx.now, 0);
}

function endGame(state: TableState, r: TableResult, ctx: TableContext) {
  closeHand(state, r, ctx);
  const sideGames = sideGamesOf(ctx);
  for (const entry of state.settings.sideGames) {
    const game = sideGames[entry.id];
    if (!game?.onGameEnd) continue;
    const result = game.onGameEnd({
      config: entry.config,
      state: state.sideGames[entry.id],
      stacks: stacksNow(state),
    });
    state.sideGames[entry.id] = result.state;
    payOut(state, r, entry.id, result.transfers, result.notes);
  }
  const stacks: Record<string, number> = {};
  for (const seat of state.seats) {
    if (!seat) continue;
    const stack = seat.stack + seat.queuedRebuy;
    stacks[seat.player] = stack;
    ledgerOf(state, seat.player).cashedOut += stack;
  }
  state.seats = state.seats.map(() => null);
  state.status = "ended";
  state.deadline = null;
  state.nextDealAt = null;
  state.rebuyRequests = [];
  r.events.push({ type: "game-end", stacks, ledger: structuredClone(state.ledger) });
}

// ---------------------------------------------------------------------------------------------
// What a player sees
// ---------------------------------------------------------------------------------------------

export interface TableView {
  id: string;
  name: string;
  host: string;
  status: Status;
  settings: TableSettings;
  seats: ({
    seat: number;
    player: string;
    stack: number;
    sittingOut: boolean;
    away: boolean;
    leaving: boolean;
  } | null)[];
  buttonSeat: number | null;
  handNumber: number;
  game: string;
  /** The hand as this viewer may see it (view.ts). */
  hand: HandView | null;
  /** The finished hand is waiting for shows before the next deal. */
  betweenHands: boolean;
  deadline: number | null;
  nextDealAt: number | null;
  picker: string | null;
  /** The live state of each side game, for the strip. */
  strip: { id: string; icon: string; text: string }[];
  handsToBomb: number | null;
  bombCalled: boolean;
  /** Rebuys waiting: the host sees all of them, a player only their own. */
  rebuyRequests: { player: string; amount: number }[];
  ledger: Record<string, Ledger>;
  /**
   * Each player's badges this game, by username: hands won and the current streak (hands won in
   * a row), from the log, first run only (stats.ts).
   */
  stats: Record<string, GameBadge>;
}

export function tableView(
  state: TableState,
  viewer: string | null,
  ctx: Pick<TableContext, "gameTypes" | "sideGames"> & { name?: (player: string) => string } = {},
): TableView {
  const gameTypes = ctx.gameTypes ?? GAME_TYPES;
  const sideGames = sideGamesOf(ctx);
  const hand = state.hand;
  const live = hand && hand.phase !== "done" ? hand : null;
  const gameType = gameTypes[hand?.plan.gameTypeId ?? state.choice.game];
  const every = state.settings.bombPots.every;
  return {
    id: state.id,
    name: state.name,
    host: state.host,
    status: state.status,
    settings: state.settings,
    seats: state.seats.map((seat, i) => {
      if (!seat) return null;
      const inHand = live?.players[seat.player];
      return {
        seat: i,
        player: seat.player,
        stack: inHand ? inHand.stack : seat.stack,
        sittingOut: seat.sittingOut,
        away: seat.away,
        leaving: seat.leaving,
      };
    }),
    buttonSeat: state.buttonSeat,
    handNumber: state.handNumber,
    game: hand?.plan.gameTypeId ?? state.choice.game,
    hand: hand && gameType ? handView(hand, viewer, gameType, state.deadline) : null,
    betweenHands: !!hand && hand.phase === "done",
    deadline: state.deadline,
    nextDealAt: state.nextDealAt,
    picker: state.choice.picker,
    strip: state.settings.sideGames.flatMap((entry) => {
      const game = sideGames[entry.id];
      if (!game) return [];
      const text = game.strip(
        entry.config,
        state.sideGames[entry.id],
        ctx.name ?? ((id: string) => id),
      );
      return text ? [{ id: entry.id, icon: game.icon, text }] : [];
    }),
    handsToBomb: every === null ? null : Math.max(0, every - state.handsSinceBomb - 1),
    bombCalled: state.bombCalled,
    rebuyRequests: state.rebuyRequests.filter((q) => viewer === state.host || q.player === viewer),
    ledger: structuredClone(state.ledger),
    stats: structuredClone(state.badges?.players ?? {}),
  };
}

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------

export function seatOf(state: TableState, player: string): number | null {
  const at = state.seats.findIndex((s) => s?.player === player);
  return at < 0 ? null : at;
}

function requireSeat(state: TableState, player: string): SeatState {
  const at = seatOf(state, player);
  if (at === null) throw new TableError("You aren't seated.");
  return state.seats[at] as SeatState;
}

function requireHost(state: TableState, player: string) {
  if (player !== state.host) throw new TableError("Only the host can do that.");
}

function ledgerOf(state: TableState, player: string): Ledger {
  state.ledger[player] ??= { boughtIn: 0, cashedOut: 0 };
  return state.ledger[player];
}

function handInPlay(state: TableState): boolean {
  return !!state.hand && state.hand.phase !== "done";
}

function liveInHand(state: TableState, player: string): boolean {
  const p = state.hand?.players[player];
  return !!p && handInPlay(state) && !p.folded;
}

/** Seat indexes of players who can be dealt in. */
function dealable(state: TableState): number[] {
  return state.seats.flatMap((s, i) =>
    s && !s.sittingOut && !s.leaving && s.stack > 0 ? [i] : [],
  );
}

/** The next seat in `among` clockwise after `from`. */
function nextSeat(state: TableState, from: number | null, among: number[]): number {
  if (from === null) return among[0] as number;
  const n = state.seats.length;
  for (let i = 1; i <= n; i++) {
    const at = (from + i) % n;
    if (among.includes(at)) return at;
  }
  return among[0] as number;
}

function stacksNow(state: TableState): Record<string, number> {
  return Object.fromEntries(
    state.seats.flatMap((s) => (s ? [[s.player, s.stack] as [string, number]] : [])),
  );
}

function scheduleDeal(state: TableState, now: number, delay: number) {
  if (state.status !== "open" || handInPlay(state)) return;
  if (state.choice.picker) return;
  // A deal already scheduled stays put: the pause after a hand is for seeing it and showing cards,
  // and someone sitting down or rebuying shouldn't cut it short.
  state.nextDealAt ??= now + delay;
}

function checkBuyIn(state: TableState, amount: number) {
  const { min, max } = state.settings.buyIn;
  if (!Number.isInteger(amount) || amount < min || amount > max) {
    throw new TableError(`Buy in for between ${min} and ${max}.`);
  }
}

function checkSettings(
  settings: TableSettings,
  ctx: Pick<TableContext, "gameTypes" | "sideGames">,
) {
  const gameTypes = ctx.gameTypes ?? GAME_TYPES;
  const sideGames = sideGamesOf(ctx);
  const { stakes, buyIn } = settings;
  if (!(stakes.smallBlind > 0 && stakes.bigBlind >= stakes.smallBlind)) {
    throw new TableError("The big blind must be at least the small blind.");
  }
  if (!(buyIn.min > 0 && buyIn.max >= buyIn.min)) throw new TableError("Check the buy-in.");
  if (!(settings.seats >= 2 && settings.seats <= 10)) throw new TableError("2 to 10 seats.");
  if (!(settings.turnSeconds >= 5)) throw new TableError("Give players at least 5 seconds.");
  if (settings.runItTwice !== undefined && !RUN_IT_TWICE.includes(settings.runItTwice)) {
    throw new TableError("Run it twice is off or ask.");
  }
  const types = settings.game.mode === "fixed" ? [settings.game.gameType] : settings.game.gameTypes;
  if (types.length === 0) throw new TableError("Pick at least one game.");
  for (const t of types) if (!gameTypes[t]) throw new TableError(`No game type ${t}.`);
  const bombType = settings.bombPots.gameType;
  if (bombType) {
    const g = gameTypes[bombType];
    if (!g) throw new TableError(`No game type ${bombType}.`);
    if (!BOMB_POT.appliesTo(g)) throw new TableError(`${g.name} can't be a bomb pot.`);
    if (settings.seats > g.maxPlayers) {
      throw new TableError(`${g.name} seats at most ${g.maxPlayers}.`);
    }
  }
  for (const t of types) {
    const gameType = gameTypes[t] as GameType;
    if (settings.seats > gameType.maxPlayers) {
      throw new TableError(`${gameType.name} seats at most ${gameType.maxPlayers}.`);
    }
    if (gameType.forced === "antes" && !(stakes.ante > 0)) {
      throw new TableError(`${gameType.name} needs an ante.`);
    }
  }
  for (const s of settings.sideGames) {
    const game = sideGames[s.id];
    if (!game) throw new TableError(`No side game ${s.id}.`);
    if (!types.some((t) => game.worksWith(gameTypes[t] as GameType))) {
      throw new TableError(`${game.name} doesn't work with these games.`);
    }
  }
}

/** The game type of the hand in play or just finished; before any hand, the next one's. */
function gameTypeOf(state: TableState, ctx: Pick<TableContext, "gameTypes">): GameType {
  return gameTypeById(state, ctx, state.hand ? state.hand.plan.gameTypeId : nextGame(state));
}

function gameTypeById(
  state: TableState,
  ctx: Pick<TableContext, "gameTypes">,
  id: string,
): GameType {
  const gameType = (ctx.gameTypes ?? GAME_TYPES)[id];
  if (!gameType) throw new TableError(`No game type ${id} at ${state.name}.`);
  return gameType;
}

/** The game the next hand is: the fixed game, or this orbit's pick. */
function nextGame(state: TableState): string {
  return state.choice.game || firstChoice(state);
}

function firstChoice(state: TableState): string {
  const g = state.settings.game;
  return g.mode === "fixed" ? g.gameType : (g.gameTypes[0] as string);
}

function sideGamesOf(ctx: Pick<TableContext, "sideGames">): Record<string, AnySideGame> {
  return ctx.sideGames ?? SIDE_GAMES;
}

/**
 * Who the next hand would be dealt to and who'd have the button, if it were dealt now (ignoring
 * side games' chips). The practice table uses it to stack a demo's deck.
 */
export function upcomingDeal(state: TableState): { players: string[]; button: string } | null {
  const ready = dealable(state);
  if (ready.length < 2) return null;
  const buttonSeat = nextSeat(state, state.buttonSeat, ready);
  return {
    players: ready.map((i) => (state.seats[i] as SeatState).player),
    button: (state.seats[buttonSeat] as SeatState).player,
  };
}

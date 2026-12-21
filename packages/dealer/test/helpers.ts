/**
 * Helpers for the scenario tests: a stacked deck, a hand you can play step by step, and a table
 * you can drive with a clock.
 */
import { type Card, cards, freshDeck } from "../src/cards";
import type { HandEvent, Whisper } from "../src/events";
import {
  type Action,
  act,
  answerRunTwice,
  type HandState,
  type Options,
  options,
  startHand,
} from "../src/hand";
import { BOMB_POT } from "../src/rules/modifiers";
import { NLHE } from "../src/rules/nlhe";
import { type GameType, type HandPlan, planFor, type Stakes } from "../src/rules/types";
import { type Random, seededRandom } from "../src/shuffle";
import {
  apply,
  type Command,
  type LogEvent,
  openTable,
  type TableContext,
  type TableSettings,
  type TableState,
  wake,
} from "../src/table";

// ---------------------------------------------------------------------------------------------
// A stacked deck
// ---------------------------------------------------------------------------------------------

/**
 * A Random whose shuffles come out as asked: each argument is one shuffle's cards in the order
 * they're dealt (the rest of the deck follows, in no particular order). It drives Fisher-Yates
 * (shuffle.ts) to put each wanted card in place; after the stacked shuffles it's a seeded random.
 */
export function stackedRandom(...shuffles: Card[][]): Random {
  const queue: number[] = [];
  for (const dealt of shuffles) {
    if (new Set(dealt).size !== dealt.length) throw new Error(`A card twice in ${dealt.join(" ")}`);
    const rest = freshDeck().filter((c) => !dealt.includes(c));
    const wanted = [...rest, ...[...dealt].reverse()];
    const deck = freshDeck();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = deck.indexOf(wanted[i] as Card);
      queue.push(j);
      [deck[i], deck[j]] = [deck[j] as Card, deck[i] as Card];
    }
  }
  const after = seededRandom(99);
  return { nextUint32: () => queue.shift() ?? after.nextUint32() };
}

/**
 * The cards of one hand in the order the dealer deals them: hole cards one at a time round the
 * table from the left of the button (the button last), then the board.
 */
export function dealing(
  seatOrder: string[],
  button: string,
  holes: Record<string, string>,
  board = "",
): Card[] {
  const at = seatOrder.indexOf(button);
  const order = [...seatOrder.slice(at + 1), ...seatOrder.slice(0, at + 1)];
  const hands = order.map((id) => cards(holes[id] ?? ""));
  const size = Math.max(...hands.map((h) => h.length));
  const out: Card[] = [];
  for (let round = 0; round < size; round++) {
    for (const h of hands) {
      const card = h[round];
      if (!card) throw new Error("Give every player the same number of hole cards.");
      out.push(card);
    }
  }
  return [...out, ...cards(board)];
}

/** Two boards in the order a double-board hand deals them: flop, flop, turn, turn, river, river. */
export function twoBoards(first: string, second: string): string {
  const a = cards(first);
  const b = cards(second);
  return [...a.slice(0, 3), ...b.slice(0, 3), a[3], b[3], a[4], b[4]].join(" ");
}

// ---------------------------------------------------------------------------------------------
// A hand
// ---------------------------------------------------------------------------------------------

export const STAKES: Stakes = { smallBlind: 100, bigBlind: 200, ante: 0 };

export interface HandSpec {
  /** Ids and stacks, in seat order (clockwise). */
  players: [string, number][];
  /** Defaults to the first player. */
  button?: string;
  /** Hole cards by player: "Ah Kd". Leave out to deal from a seeded deck. */
  holes?: Record<string, string>;
  /** The board in dealing order (use twoBoards for two). */
  board?: string;
  game?: GameType;
  stakes?: Stakes;
  plan?: HandPlan;
  bomb?: { ante: number; doubleBoard: boolean };
  /** Offer to run it twice at an all-in. */
  runItTwice?: boolean;
  /** The most straddles allowed. */
  straddles?: number;
  /** The deck, when the cards come in an order `holes` can't say (stud's streets). */
  random?: Random;
}

/** One hand, played a step at a time, keeping every event and whisper. */
export class Play {
  state: HandState;
  events: HandEvent[];
  whispers: Whisper[];
  readonly game: GameType;
  readonly random: Random;

  constructor(spec: HandSpec) {
    this.game = spec.game ?? NLHE;
    const ids = spec.players.map(([id]) => id);
    const button = spec.button ?? (ids[0] as string);
    this.random =
      spec.random ??
      (spec.holes ? stackedRandom(dealing(ids, button, spec.holes, spec.board)) : seededRandom(7));
    let plan = spec.plan ?? planFor(this.game, spec.stakes ?? STAKES);
    if (spec.bomb) plan = BOMB_POT.apply(plan, spec.bomb);
    const out = startHand(
      {
        number: 1,
        plan,
        players: spec.players.map(([id, stack]) => ({ id, stack })),
        button,
        runItTwice: spec.runItTwice,
        straddles: spec.straddles,
      },
      this.game,
      this.random,
    );
    this.state = out.state;
    this.events = [...out.events];
    this.whispers = [...out.whispers];
  }

  /** The player to act does this; returns only this step's events. */
  act(player: string, action: Action): HandEvent[] {
    const out = act(this.state, player, action, this.game, this.random);
    this.state = out.state;
    this.events.push(...out.events);
    this.whispers.push(...out.whispers);
    return out.events;
  }

  /** A player answers whether to run it twice; returns only this step's events. */
  runTwice(player: string, yes: boolean): HandEvent[] {
    const out = answerRunTwice(this.state, player, yes, this.game, this.random);
    this.state = out.state;
    this.events.push(...out.events);
    this.whispers.push(...out.whispers);
    return out.events;
  }

  fold(player: string) {
    return this.act(player, { type: "fold" });
  }
  check(player: string) {
    return this.act(player, { type: "check" });
  }
  call(player: string) {
    return this.act(player, { type: "call" });
  }
  bet(player: string, to: number) {
    return this.act(player, { type: "bet", to });
  }
  raise(player: string, to: number) {
    return this.act(player, { type: "raise", to });
  }

  get toAct(): string | null {
    return this.state.toAct;
  }

  /** The betting options of the player to act. */
  get options(): Extract<Options, { kind: "bet" }> {
    const opts = options(this.state, this.game);
    if (opts?.kind !== "bet") throw new Error("Nobody is betting.");
    return opts;
  }

  stack(player: string): number {
    return this.state.players[player]?.stack ?? Number.NaN;
  }

  /** Checks (or calls nothing) round the table until the hand is over. */
  checkDown() {
    for (let i = 0; i < 100 && this.state.phase !== "done"; i++) {
      const opts = this.options;
      this.act(opts.player, opts.canCheck ? { type: "check" } : { type: "call" });
    }
  }

  of<T extends HandEvent["type"]>(type: T): Extract<HandEvent, { type: T }>[] {
    return this.events.filter((e): e is Extract<HandEvent, { type: T }> => e.type === type);
  }
}

// ---------------------------------------------------------------------------------------------
// A table
// ---------------------------------------------------------------------------------------------

/** A table driven by commands and a clock, keeping the whole log and every whisper. */
export class Table {
  state: TableState;
  log: LogEvent[];
  whispers: Whisper[] = [];
  now = 1_000_000;
  random: Random;
  readonly ctx: Pick<TableContext, "gameTypes" | "sideGames">;

  constructor(
    settings: TableSettings,
    opts: { host?: string; random?: Random; gameTypes?: Record<string, GameType> } = {},
  ) {
    this.random = opts.random ?? seededRandom(1);
    this.ctx = opts.gameTypes ? { gameTypes: opts.gameTypes } : {};
    const out = openTable("t1", "Sunday", opts.host ?? "hunter", settings, {
      ...this.ctx,
      now: this.now,
    });
    this.state = out.state;
    this.log = [...out.events];
  }

  private context(): TableContext {
    return { now: this.now, random: this.random, ...this.ctx };
  }

  /** Applies a command; returns only its events. */
  do(command: Command): LogEvent[] {
    const out = apply(this.state, command, this.context());
    this.state = out.state;
    this.log.push(...out.events);
    this.whispers.push(...out.whispers);
    return out.events;
  }

  /** Moves the clock on and wakes the table; returns only what happened. */
  wake(ms = 0): LogEvent[] {
    this.now += ms;
    const out = wake(this.state, this.context());
    this.state = out.state;
    this.log.push(...out.events);
    this.whispers.push(...out.whispers);
    return out.events;
  }

  /**
   * Jumps to the next deal and deals. A "sit this one out?" window (a lineup hand) is waited
   * out with nobody answering, so everyone's in; `wake` stops at it instead.
   */
  deal(): LogEvent[] {
    const at = this.state.nextDealAt;
    if (at === null) throw new Error("No deal scheduled.");
    const events = this.wake(Math.max(0, at - this.now));
    const ask = this.state.sitOut;
    if (ask) events.push(...this.wake(Math.max(0, ask.deadline - this.now)));
    return events;
  }

  sit(player: string, seat: number, buyIn = 10_000): LogEvent[] {
    return this.do({ type: "sit", player, seat, buyIn });
  }

  act(player: string, action: Action): LogEvent[] {
    return this.do({ type: "act", player, action });
  }

  fold(player: string) {
    return this.act(player, { type: "fold" });
  }
  check(player: string) {
    return this.act(player, { type: "check" });
  }
  call(player: string) {
    return this.act(player, { type: "call" });
  }
  raise(player: string, to: number) {
    return this.act(player, { type: "raise", to });
  }

  get hand(): HandState {
    const hand = this.state.hand;
    if (!hand) throw new Error("No hand.");
    return hand;
  }

  get toAct(): string {
    const id = this.hand.toAct;
    if (!id) throw new Error("Nobody to act.");
    return id;
  }

  /** Everyone left to act folds until one player is left (the hand ends uncontested). */
  foldTo(winner: string) {
    for (let i = 0; i < 20 && this.hand.phase !== "done"; i++) {
      const id = this.toAct;
      if (id === winner) {
        const opts = options(this.hand, NLHE);
        if (opts?.kind !== "bet") throw new Error("Not betting.");
        if (opts.canRaise) this.raise(id, opts.minTo);
        else this.act(id, opts.canCheck ? { type: "check" } : { type: "call" });
      } else this.fold(id);
    }
  }

  /** Checks or calls round the table until the hand is over. */
  checkDown() {
    for (let i = 0; i < 100 && this.hand.phase !== "done"; i++) {
      const opts = options(this.hand, NLHE);
      if (opts?.kind !== "bet") throw new Error("Not betting.");
      this.act(opts.player, opts.canCheck ? { type: "check" } : { type: "call" });
    }
  }

  seat(player: string) {
    return this.state.seats.find((s) => s?.player === player) ?? null;
  }

  stack(player: string): number {
    return this.seat(player)?.stack ?? Number.NaN;
  }

  of<T extends LogEvent["type"]>(type: T): Extract<LogEvent, { type: T }>[] {
    return this.log.filter((e): e is Extract<LogEvent, { type: T }> => e.type === type);
  }
}

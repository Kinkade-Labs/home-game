/**
 * The dealer: runs one hand of any rules package (rules/types.ts). Pure and deterministic: every
 * function takes a hand's state and returns a new one with what happened (events.ts); the only
 * randomness is the `Random` it's handed (shuffle.ts), secure at the table and seeded in tests.
 * The state is plain JSON, so the table can store it between messages.
 *
 * The state holds every hole card and the deck: the table keeps it in its own storage and never
 * sends it anywhere. What a player is sent is `handView` (view.ts), which shows each player only
 * their own cards.
 *
 * Amounts are in cents.
 */
import type { Card } from "./cards";
import type { HandValue } from "./evaluate/types";
import type { HandEvent, Output, PrivateEvent, ShownHand, Whisper } from "./events";
import type { GameType, HandPlan, Step } from "./rules/types";
import { type Random, shuffle, shuffledDeck } from "./shuffle";

export interface HandPlayer {
  id: string;
  /** Chips behind. */
  stack: number;
  /** Put in during this betting round. */
  committed: number;
  /** Put in during the whole hand, antes included. */
  total: number;
  folded: boolean;
  allIn: boolean;
  /** Has acted since the betting was last reopened. */
  acted: boolean;
  /** May still raise this round (an all-in for less than a raise doesn't reopen it). */
  mayRaise: boolean;
  /** Private: this player's cards. */
  hole: Card[];
  /** Their cards the table has seen face up (Celestial's kept replacement). Public. */
  faceUp: Card[];
  /** Has drawn in this draw round. */
  drew: boolean;
}

/**
 * "straddle": before the hole cards, the player to act may straddle (Hold'em and PLO, when the
 * table allows it). "run-twice": nobody can bet any more and the table is waiting to hear
 * whether to run it twice.
 */
export type Phase = "straddle" | "bet" | "draw" | "run-twice" | "done";

/** A straddle posted before the deal: a blind bet of twice the one before it. */
export interface Straddle {
  player: string;
  amount: number;
}

export interface HandState {
  number: number;
  plan: HandPlan;
  /** Player ids clockwise, the button first. */
  order: string[];
  players: Record<string, HandPlayer>;
  /** Private: the cards still to deal. The top is the end. */
  deck: Card[];
  /** Private: discarded cards, reshuffled if the deck runs out in a draw game. */
  discards: Card[];
  boards: Card[][];
  /** Index into plan.steps of the step being played; past the end means showdown. */
  step: number;
  street: string;
  phase: Phase;
  toAct: string | null;
  currentBet: number;
  /** The size of the last full raise this round (the minimum a raise must add). */
  lastRaise: number;
  /** Bets and raises this round, for the fixed-limit cap. */
  bets: number;
  /** Celestial: the face-up replacement the player to act is deciding on. */
  pendingFaceUp: Card | null;
  /** Everyone's cards were turned up because nobody can bet any more. */
  runout: boolean;
  /** Cards shown so far, per player. Public. */
  shown: Record<string, Card[]>;
  /** Pot awards once the hand is over: chips each player took from the pots. */
  won: Record<string, number>;
  /** Offer to run it twice at an all-in runout (the game's setting). Not with two boards. */
  runTwiceOffer?: boolean;
  /** Run it twice: who's asked and their answers so far, while the table waits. Public. */
  runTwice?: { asked: string[]; answers: Record<string, boolean> } | null;
  /** How many times the board runs, once it's been asked (unset: never asked, once). */
  runs?: 1 | 2;
  /** With two runs: how many board cards both runs share (the cards out before the runout). */
  sharedBoard?: number;
  /**
   * With two runs: chips each player took on the first run (and any pot nobody else could win).
   * Side games, hands won and streaks see only this; the second run only moves chips.
   */
  firstRunWon?: Record<string, number>;
  /**
   * Straddles this hand: the most allowed (single 1, double 2, triple 3; never more than the
   * seats after the big blind) and those posted so far, in order. Unset: none offered.
   */
  straddles?: { limit: number; posted: Straddle[] };
}

export interface HandSetup {
  number: number;
  plan: HandPlan;
  /** Players in the hand, clockwise, with their stacks. */
  players: { id: string; stack: number }[];
  /** Who has the button; must be one of the players. */
  button: string;
  /** Ask everyone still in to run it twice when the hand reaches an all-in runout. */
  runItTwice?: boolean;
  /**
   * The most straddles the table allows (0 or unset: none). Offered only in a game type that
   * allows them (`GameType.straddles`), with blinds, and three players or more.
   */
  straddles?: number;
}

export type BetAction =
  | { type: "fold" }
  | { type: "check" }
  | { type: "call" }
  /** Bet or raise to `to`: their total for the round. */
  | { type: "bet"; to: number }
  | { type: "raise"; to: number };

export type DrawAction = { type: "draw"; discard: Card[] } | { type: "keep" } | { type: "reject" };

/** Before the deal: straddle (twice the last blind or straddle), or don't. */
export type StraddleAction = { type: "straddle" } | { type: "no-straddle" };

export type Action = BetAction | DrawAction | StraddleAction;

/** What the player to act may do. */
export type Options =
  | {
      kind: "bet";
      player: string;
      canCheck: boolean;
      /** Chips needed to call (0 when they can check). */
      toCall: number;
      canRaise: boolean;
      /** Bet or raise to at least this, and at most `maxTo` (their all-in, or the pot limit). */
      minTo: number;
      maxTo: number;
      /** Whether this round has no bet yet (so the action is a bet, not a raise). */
      opening: boolean;
      /** Everything they have this round: committed plus stack. */
      allInTo: number;
    }
  | {
      kind: "draw";
      player: string;
      maxDiscard: number;
      /** Celestial: a face-up replacement waiting for keep or reject. */
      pendingFaceUp: Card | null;
    }
  | {
      /** Before the deal: they may straddle `amount` (their whole blind bet), or not. */
      kind: "straddle";
      player: string;
      amount: number;
    };

export class DealerError extends Error {}

// ---------------------------------------------------------------------------------------------
// Starting a hand
// ---------------------------------------------------------------------------------------------

export function startHand(
  setup: HandSetup,
  gameType: GameType,
  random: Random,
): { state: HandState } & Output {
  const { plan } = setup;
  if (plan.gameTypeId !== gameType.id) throw new DealerError("The plan is for another game type.");
  if (setup.players.length < 2) throw new DealerError("A hand needs two players.");
  if (setup.players.length > gameType.maxPlayers) {
    throw new DealerError(`${gameType.name} deals to at most ${gameType.maxPlayers} players.`);
  }
  const ids = setup.players.map((p) => p.id);
  if (new Set(ids).size !== ids.length) throw new DealerError("A player is in the hand twice.");
  const buttonIndex = ids.indexOf(setup.button);
  if (buttonIndex < 0) throw new DealerError("The button isn't in the hand.");
  if (setup.players.some((p) => !Number.isInteger(p.stack) || p.stack <= 0)) {
    throw new DealerError("Every player in a hand needs chips.");
  }
  const order = [...ids.slice(buttonIndex), ...ids.slice(0, buttonIndex)];
  const players: Record<string, HandPlayer> = {};
  for (const p of setup.players) {
    players[p.id] = {
      id: p.id,
      stack: p.stack,
      committed: 0,
      total: 0,
      folded: false,
      allIn: false,
      acted: false,
      mayRaise: true,
      hole: [],
      faceUp: [],
      drew: false,
    };
  }
  const state: HandState = {
    number: setup.number,
    plan,
    order,
    players,
    deck: shuffledDeck(random),
    discards: [],
    boards: Array.from({ length: plan.boards }, () => []),
    step: 0,
    street: "",
    phase: "bet",
    toAct: null,
    currentBet: 0,
    lastRaise: plan.minBet,
    bets: 0,
    pendingFaceUp: null,
    runout: false,
    shown: {},
    won: {},
    runTwiceOffer: setup.runItTwice === true && plan.boards === 1,
    runTwice: null,
  };
  const out: Output = { events: [], whispers: [] };
  out.events.push({
    type: "hand-start",
    hand: setup.number,
    game: gameType.id,
    button: setup.button,
    players: order.map((id) => ({ player: id, stack: players[id]?.stack ?? 0 })),
    boards: plan.boards,
    modifiers: plan.modifiers,
  });

  // Antes are dead money: they go in the pot, not toward a call.
  if (plan.ante > 0) {
    for (const id of order) {
      const p = player(state, id);
      const amount = Math.min(plan.ante, p.stack);
      p.stack -= amount;
      p.total += amount;
      p.allIn = p.stack === 0;
      out.events.push({ type: "post", player: id, blind: "ante", amount, allIn: p.allIn });
    }
  }
  if (plan.blinds) {
    const [sb, bb] = blindSeats(state);
    for (const [id, blind, amount] of [
      [sb, "small", plan.blinds.small],
      [bb, "big", plan.blinds.big],
    ] as const) {
      const p = player(state, id);
      if (p.allIn) continue;
      const paid = Math.min(amount, p.stack);
      p.stack -= paid;
      p.committed += paid;
      p.total += paid;
      p.allIn = p.stack === 0;
      out.events.push({ type: "post", player: id, blind, amount: paid, allIn: p.allIn });
    }
    // A big blind all-in for less doesn't lower the bet: the others still call the full blind.
    state.currentBet = Math.max(plan.blinds.big, ...order.map((id) => player(state, id).committed));
  }

  // Straddles, before the cards: the player left of the big blind first.
  const limit = Math.min(setup.straddles ?? 0, order.length - 2);
  if (
    limit > 0 &&
    gameType.straddles === true &&
    gameType.betting !== "fixed-limit" &&
    plan.blinds !== null &&
    order.length >= 3
  ) {
    state.straddles = { limit, posted: [] };
    const first = nextStraddler(state);
    if (first) {
      state.phase = "straddle";
      state.toAct = first.player;
      return { state, ...out };
    }
  }

  dealAndPlay(state, gameType, random, out);
  return { state, ...out };
}

/** Deals the hole cards and plays on until someone has to act. */
function dealAndPlay(state: HandState, gameType: GameType, random: Random, out: Output) {
  state.phase = "bet";
  state.toAct = null;
  // Hole cards, one at a time round the table from the left of the button.
  const order = state.order;
  const dealOrder = [...order.slice(1), order[0] as string];
  for (let round = 0; round < gameType.holeCards; round++) {
    for (const id of dealOrder) player(state, id).hole.push(draw(state, random, out));
  }
  for (const id of dealOrder) {
    out.events.push({ type: "deal", player: id, count: gameType.holeCards });
    whisper(out, id, { type: "hole", hand: state.number, cards: [...player(state, id).hole] });
  }
  advance(state, gameType, random, out, true);
}

/**
 * Who may straddle next, and for how much, or null when straddling is over: the seats after the
 * big blind in turn (the button last), each twice the one before, up to the limit. Someone who
 * couldn't post it and still have chips behind isn't asked, and that ends it.
 */
function nextStraddler(state: HandState): Straddle | null {
  const s = state.straddles;
  const big = state.plan.blinds?.big;
  if (!s || !big || s.posted.length >= s.limit) return null;
  const seats = [...state.order.slice(3), state.order[0] as string];
  const id = seats[s.posted.length];
  if (!id) return null;
  const amount = (s.posted.at(-1)?.amount ?? big) * 2;
  const p = player(state, id);
  if (p.allIn || p.stack <= amount) return null;
  return { player: id, amount };
}

/** The last seat to post before the cards: the last straddler, or the big blind. */
function lastForcedSeat(state: HandState): string {
  return state.straddles?.posted.at(-1)?.player ?? blindSeats(state)[1];
}

/** Small and big blind: the two seats after the button; heads-up, the button is the small blind. */
function blindSeats(state: HandState): [string, string] {
  const n = state.order.length;
  if (n === 2) return [state.order[0] as string, state.order[1] as string];
  return [state.order[1] as string, state.order[2] as string];
}

// ---------------------------------------------------------------------------------------------
// Acting
// ---------------------------------------------------------------------------------------------

/** What the player to act may do, or null when nobody is to act. */
export function options(state: HandState, gameType: GameType): Options | null {
  if (state.phase === "done" || !state.toAct) return null;
  const p = player(state, state.toAct);
  if (state.phase === "straddle") {
    const next = nextStraddler(state);
    return next ? { kind: "straddle", player: next.player, amount: next.amount } : null;
  }
  if (state.phase === "draw") {
    const step = currentStep(state);
    if (step?.kind !== "draw") return null;
    return {
      kind: "draw",
      player: p.id,
      maxDiscard: step.maxDiscard,
      pendingFaceUp: state.pendingFaceUp,
    };
  }
  const toCall = Math.min(state.currentBet - p.committed, p.stack);
  const allInTo = p.committed + p.stack;
  const opening = state.currentBet === 0;
  const others = state.order.filter((id) => {
    const o = player(state, id);
    return id !== p.id && !o.folded && !o.allIn;
  });
  const fixed = gameType.betting === "fixed-limit";
  const capped = fixed && state.bets >= 4;
  const canRaise = p.mayRaise && p.stack > toCall && others.length > 0 && !capped;
  let minTo = state.currentBet + (fixed ? roundSize(state) : state.lastRaise);
  let maxTo: number;
  if (fixed) maxTo = minTo;
  else if (gameType.betting === "pot-limit") {
    const pot = potTotal(state);
    const call = state.currentBet - p.committed;
    maxTo = state.currentBet + pot + call;
  } else maxTo = allInTo;
  maxTo = Math.min(maxTo, allInTo);
  if (allInTo < minTo) minTo = allInTo;
  minTo = Math.min(minTo, maxTo);
  return {
    kind: "bet",
    player: p.id,
    canCheck: p.committed >= state.currentBet,
    toCall: Math.max(0, toCall),
    canRaise,
    minTo,
    maxTo,
    opening,
    allInTo,
  };
}

/** A player acts. Throws DealerError when it isn't their turn or the action isn't allowed. */
export function act(
  previous: HandState,
  playerId: string,
  action: Action,
  gameType: GameType,
  random: Random,
): { state: HandState } & Output {
  const state = structuredClone(previous);
  const out: Output = { events: [], whispers: [] };
  if (state.phase === "done") throw new DealerError("The hand is over.");
  if (state.toAct !== playerId) throw new DealerError("It isn't your turn.");
  const opts = options(state, gameType);
  if (!opts) throw new DealerError("Nobody is to act.");
  const p = player(state, playerId);

  if (opts.kind === "straddle") {
    if (action.type === "straddle") {
      p.stack -= opts.amount;
      p.committed += opts.amount;
      p.total += opts.amount;
      state.currentBet = Math.max(state.currentBet, opts.amount);
      state.straddles?.posted.push({ player: p.id, amount: opts.amount });
      out.events.push({
        type: "post",
        player: p.id,
        blind: "straddle",
        amount: opts.amount,
        allIn: false,
      });
      const next = nextStraddler(state);
      if (next) {
        state.toAct = next.player;
        return { state, ...out };
      }
    } else if (action.type === "no-straddle") {
      out.events.push({ type: "no-straddle", player: p.id });
    } else {
      throw new DealerError("Straddle, or don't.");
    }
    dealAndPlay(state, gameType, random, out);
    return { state, ...out };
  }

  if (opts.kind === "bet") {
    switch (action.type) {
      case "fold":
        p.folded = true;
        p.acted = true;
        out.events.push({ type: "fold", player: p.id });
        break;
      case "check":
        if (!opts.canCheck) throw new DealerError(`You can't check: it's ${opts.toCall} to call.`);
        p.acted = true;
        out.events.push({ type: "check", player: p.id });
        break;
      case "call": {
        if (opts.canCheck) throw new DealerError("There's nothing to call.");
        const amount = opts.toCall;
        p.stack -= amount;
        p.committed += amount;
        p.total += amount;
        p.allIn = p.stack === 0;
        p.acted = true;
        out.events.push({ type: "call", player: p.id, amount, allIn: p.allIn });
        break;
      }
      case "bet":
      case "raise": {
        if (!opts.canRaise) throw new DealerError("You can't raise now.");
        const to = action.to;
        const allIn = to === opts.allInTo;
        if (!Number.isInteger(to) || to > opts.maxTo || (to < opts.minTo && !allIn)) {
          throw new DealerError(`Raise to between ${opts.minTo} and ${opts.maxTo}.`);
        }
        if (to <= state.currentBet) throw new DealerError("A raise must be more than the bet.");
        const add = to - p.committed;
        p.stack -= add;
        p.committed = to;
        p.total += add;
        p.allIn = p.stack === 0;
        p.acted = true;
        const size = to - state.currentBet;
        const full =
          size >= (gameType.betting === "fixed-limit" ? roundSize(state) : state.lastRaise);
        for (const id of state.order) {
          const o = player(state, id);
          if (id === p.id || o.folded || o.allIn) continue;
          if (full) {
            o.acted = false;
            o.mayRaise = true;
          } else if (o.acted) {
            // An all-in for less than a raise: they must answer it, but may only call or fold.
            o.acted = false;
            o.mayRaise = false;
          }
        }
        if (full) state.lastRaise = size;
        out.events.push({
          type: state.currentBet === 0 ? "bet" : "raise",
          player: p.id,
          to,
          allIn: p.allIn,
        });
        state.currentBet = to;
        state.bets += 1;
        break;
      }
      default:
        throw new DealerError("That's not a betting action.");
    }
    afterBet(state, gameType, random, out);
    return { state, ...out };
  }

  // A draw.
  const step = currentStep(state);
  if (step?.kind !== "draw") throw new DealerError("Nobody is drawing.");
  if (state.pendingFaceUp) {
    const card = state.pendingFaceUp;
    if (action.type === "keep") {
      p.hole.push(card);
      p.faceUp.push(card);
      state.pendingFaceUp = null;
      out.events.push({ type: "keep", player: p.id, card });
    } else if (action.type === "reject") {
      state.discards.push(card);
      state.pendingFaceUp = null;
      out.events.push({ type: "reject", player: p.id, card });
      const next = draw(state, random, out);
      if (step.faceUpSingle?.afterReject === "face-up-must-keep") {
        out.events.push({ type: "face-up", player: p.id, card: next });
        out.events.push({ type: "keep", player: p.id, card: next });
        p.hole.push(next);
        p.faceUp.push(next);
      } else {
        p.hole.push(next);
        whisper(out, p.id, { type: "drew", hand: state.number, discarded: [], received: [next] });
      }
    } else {
      throw new DealerError("Keep or reject the face-up card.");
    }
    p.drew = true;
    nextDrawer(state, gameType, random, out);
    return { state, ...out };
  }
  if (action.type !== "draw") throw new DealerError("Choose the cards to throw away.");
  const discard = action.discard;
  if (discard.length > step.maxDiscard) {
    throw new DealerError(`Throw away at most ${step.maxDiscard}.`);
  }
  if (new Set(discard).size !== discard.length || discard.some((c) => !p.hole.includes(c))) {
    throw new DealerError("You can only throw away cards you hold.");
  }
  p.hole = p.hole.filter((c) => !discard.includes(c));
  p.faceUp = p.faceUp.filter((c) => !discard.includes(c));
  state.discards.push(...discard);
  out.events.push({ type: "draw", player: p.id, count: discard.length });
  if (step.faceUpSingle && discard.length === 1) {
    const card = draw(state, random, out);
    state.pendingFaceUp = card;
    out.events.push({ type: "face-up", player: p.id, card });
    // Their own record says what they threw away; the face-up card itself is public.
    whisper(out, p.id, { type: "drew", hand: state.number, discarded: discard, received: [] });
    return { state, ...out };
  }
  const received = discard.map(() => draw(state, random, out));
  p.hole.push(...received);
  if (discard.length > 0) {
    whisper(out, p.id, { type: "drew", hand: state.number, discarded: discard, received });
  }
  p.drew = true;
  nextDrawer(state, gameType, random, out);
  return { state, ...out };
}

/**
 * After the hand, a player may show their cards (to claim a 7-2, or to needle someone). Only cards
 * they choose to show become public.
 */
export function showCards(previous: HandState, playerId: string): { state: HandState } & Output {
  const state = structuredClone(previous);
  if (state.phase !== "done") throw new DealerError("Show your cards once the hand is over.");
  const p = state.players[playerId];
  if (!p) throw new DealerError("You weren't in that hand.");
  if (state.shown[playerId]) return { state, events: [], whispers: [] };
  state.shown[playerId] = [...p.hole];
  return {
    state,
    events: [{ type: "show", player: playerId, cards: [...p.hole], hands: [] }],
    whispers: [],
  };
}

// ---------------------------------------------------------------------------------------------
// Running it twice
// ---------------------------------------------------------------------------------------------

/**
 * A player still in the pot answers whether to run it twice. Any no runs it once; when everyone
 * asked has said yes, the rest of the board is dealt twice. Each answer is a public event.
 */
export function answerRunTwice(
  previous: HandState,
  playerId: string,
  yes: boolean,
  gameType: GameType,
  random: Random,
): { state: HandState } & Output {
  const state = structuredClone(previous);
  const out: Output = { events: [], whispers: [] };
  const ask = state.runTwice;
  if (state.phase !== "run-twice" || !ask) {
    throw new DealerError("Nobody is asking to run it twice.");
  }
  if (!ask.asked.includes(playerId)) throw new DealerError("You aren't in this pot.");
  if (playerId in ask.answers) throw new DealerError("You've already answered.");
  ask.answers[playerId] = yes;
  out.events.push({ type: "run-twice-answer", player: playerId, yes });
  if (!yes) decideRuns(state, 1, "declined", gameType, random, out);
  else if (ask.asked.every((id) => ask.answers[id] === true)) {
    decideRuns(state, 2, "agreed", gameType, random, out);
  }
  return { state, ...out };
}

/** The table's clock ran out on the run-it-twice question: silence is a no, so it runs once. */
export function runTwiceTimeout(
  previous: HandState,
  gameType: GameType,
  random: Random,
): { state: HandState } & Output {
  const state = structuredClone(previous);
  const out: Output = { events: [], whispers: [] };
  if (state.phase !== "run-twice" || !state.runTwice) {
    throw new DealerError("Nobody is asking to run it twice.");
  }
  decideRuns(state, 1, "time", gameType, random, out);
  return { state, ...out };
}

function shouldOfferRunTwice(state: HandState): boolean {
  return (
    state.runout &&
    state.runTwiceOffer === true &&
    state.runs === undefined &&
    state.boards.length === 1
  );
}

function askRunTwice(state: HandState, out: Output) {
  const asked = orderFromLeftOfButton(state)
    .filter((p) => !p.folded)
    .map((p) => p.id);
  state.phase = "run-twice";
  state.toAct = null;
  state.runTwice = { asked, answers: {} };
  // The round's bets are already collected: draw them in the pot while the table waits.
  for (const id of state.order) player(state, id).committed = 0;
  out.events.push({ type: "run-twice-ask", players: asked });
}

function decideRuns(
  state: HandState,
  runs: 1 | 2,
  reason: "agreed" | "declined" | "time",
  gameType: GameType,
  random: Random,
  out: Output,
) {
  state.runTwice = null;
  state.runs = runs;
  state.phase = "bet";
  out.events.push({ type: "runs", runs, reason });
  if (runs === 2) {
    const shared = [...(state.boards[0] ?? [])];
    state.sharedBoard = shared.length;
    state.boards.push([...shared]);
    if (shared.length) {
      out.events.push({ type: "board", board: 1, street: lastBoardStreet(state), cards: shared });
    }
  }
  advance(state, gameType, random, out, false);
}

/** The street of the last board cards dealt before the current step. */
function lastBoardStreet(state: HandState): string {
  for (let i = state.step - 1; i >= 0; i--) {
    const s = state.plan.steps[i];
    if (s?.kind === "deal-board") return s.street;
  }
  return state.street;
}

// ---------------------------------------------------------------------------------------------
// Moving the hand along
// ---------------------------------------------------------------------------------------------

function afterBet(state: HandState, gameType: GameType, random: Random, out: Output) {
  if (inHand(state).length === 1) {
    closeRound(state, out);
    finish(state, gameType, out);
    return;
  }
  const next = nextBettor(state);
  if (next) {
    state.toAct = next;
    return;
  }
  closeRound(state, out);
  state.step += 1;
  advance(state, gameType, random, out, false);
}

function nextDrawer(state: HandState, gameType: GameType, random: Random, out: Output) {
  const next = afterInOrder(state, state.toAct, (p) => !p.folded && !p.drew);
  if (next) {
    state.toAct = next;
    return;
  }
  state.step += 1;
  advance(state, gameType, random, out, false);
}

/** Plays steps until someone has to act, or the hand is over. */
function advance(
  state: HandState,
  gameType: GameType,
  random: Random,
  out: Output,
  first: boolean,
) {
  let blindRound = first && state.plan.blinds !== null;
  for (;;) {
    if (inHand(state).length === 1) {
      finish(state, gameType, out);
      return;
    }
    const step = currentStep(state);
    if (!step) {
      showdown(state, gameType, out);
      return;
    }
    if (step.kind === "deal-board") {
      maybeRunout(state, out);
      if (shouldOfferRunTwice(state)) {
        askRunTwice(state, out);
        return;
      }
      state.street = step.street;
      for (let b = 0; b < state.boards.length; b++) {
        const dealt: Card[] = [];
        for (let i = 0; i < step.cards; i++) dealt.push(draw(state, random, out));
        state.boards[b]?.push(...dealt);
        out.events.push({ type: "board", board: b, street: step.street, cards: dealt });
      }
      state.step += 1;
      continue;
    }
    state.street = step.street;
    if (step.kind === "draw") {
      for (const id of state.order) player(state, id).drew = false;
      state.phase = "draw";
      state.pendingFaceUp = null;
      out.events.push({ type: "street", street: step.street });
      const firstDrawer = afterInOrder(state, state.order[0] as string, (p) => !p.folded);
      state.toAct = firstDrawer;
      return;
    }
    // A betting round.
    state.phase = "bet";
    if (!blindRound) {
      state.currentBet = 0;
      for (const id of state.order) player(state, id).committed = 0;
    }
    state.lastRaise = gameType.betting === "fixed-limit" ? roundSize(state) : state.plan.minBet;
    // After a straddle, a raise must add at least the last straddle (raise to twice it).
    const straddled = blindRound ? state.straddles?.posted.at(-1)?.amount : undefined;
    if (straddled) state.lastRaise = Math.max(state.lastRaise, straddled);
    state.bets = blindRound && state.currentBet > 0 ? 1 : 0;
    for (const id of state.order) {
      const p = player(state, id);
      p.acted = false;
      p.mayRaise = true;
    }
    out.events.push({ type: "street", street: step.street });
    // Preflop starts after the big blind, or after the last straddler (who then acts last).
    const after = blindRound ? lastForcedSeat(state) : (state.order[0] as string);
    blindRound = false;
    state.toAct = null;
    const next = afterInOrder(state, after, (p) => needsToAct(state, p));
    if (next && canStillBet(state, next)) {
      state.toAct = next;
      return;
    }
    closeRound(state, out);
    state.step += 1;
  }
}

/** Whether betting is still possible: someone to act has someone to bet against, or a bet to answer. */
function canStillBet(state: HandState, id: string): boolean {
  const p = player(state, id);
  const live = inHand(state).filter((o) => !o.allIn);
  if (live.length >= 2) return true;
  // Alone with chips, there's only something to answer if someone put in more than they have (a
  // short big blind leaves the bet at the full blind, but there's nothing to call).
  const most = Math.max(
    0,
    ...state.order.filter((o) => o !== id).map((o) => player(state, o).committed),
  );
  return p.committed < most;
}

function needsToAct(state: HandState, p: HandPlayer): boolean {
  return !p.folded && !p.allIn && (!p.acted || p.committed < state.currentBet);
}

function nextBettor(state: HandState): string | null {
  const next = afterInOrder(state, state.toAct, (p) => needsToAct(state, p));
  if (!next) return null;
  return canStillBet(state, next) ? next : null;
}

/** Ends a betting round: hands back a bet nobody called, then collects the round's bets. */
function closeRound(state: HandState, out: Output) {
  const byCommit = state.order
    .map((id) => player(state, id))
    .sort((a, b) => b.committed - a.committed);
  const top = byCommit[0];
  const second = byCommit[1];
  if (top && second && top.committed > second.committed) {
    const excess = top.committed - second.committed;
    top.committed -= excess;
    top.total -= excess;
    top.stack += excess;
    if (top.stack > 0) top.allIn = false;
    out.events.push({ type: "return", player: top.id, amount: excess });
  }
  state.toAct = null;
}

/** When nobody can bet any more and there are still cards to come, everyone still in shows. */
function maybeRunout(state: HandState, out: Output) {
  if (state.runout) return;
  const live = inHand(state);
  if (live.length < 2) return;
  if (live.filter((p) => !p.allIn).length > 1) return;
  if (state.plan.steps.slice(state.step).some((s) => s.kind === "draw")) return;
  state.runout = true;
  for (const p of orderFromLeftOfButton(state)) {
    if (p.folded || state.shown[p.id]) continue;
    state.shown[p.id] = [...p.hole];
    out.events.push({ type: "show", player: p.id, cards: [...p.hole], hands: [] });
  }
}

function finish(state: HandState, _gameType: GameType, out: Output) {
  const [winner] = inHand(state);
  if (!winner) throw new DealerError("Nobody is left in the hand.");
  const pot = potTotal(state);
  winner.stack += pot;
  state.won = { [winner.id]: pot };
  out.events.push({
    type: "award",
    player: winner.id,
    amount: pot,
    pot: 0,
    board: 0,
    way: "uncontested",
    hand: null,
  });
  end(state, out);
}

function end(state: HandState, out: Output) {
  state.phase = "done";
  state.toAct = null;
  state.pendingFaceUp = null;
  for (const id of state.order) {
    const p = player(state, id);
    p.committed = 0;
  }
  out.events.push({
    type: "hand-end",
    hand: state.number,
    stacks: Object.fromEntries(state.order.map((id) => [id, player(state, id).stack])),
  });
}

// ---------------------------------------------------------------------------------------------
// Showdown and pots
// ---------------------------------------------------------------------------------------------

export interface Pot {
  amount: number;
  eligible: string[];
}

/** The main pot and side pots, from what everyone put in. Folded players' chips stay in. */
export function pots(state: HandState): Pot[] {
  const live = inHand(state);
  const levels = [...new Set(live.map((p) => p.total))].sort((a, b) => a - b);
  const everyone = state.order.map((id) => player(state, id));
  const out: Pot[] = [];
  let previous = 0;
  levels.forEach((level, index) => {
    const last = index === levels.length - 1;
    let amount = 0;
    for (const p of everyone) {
      const upTo = last ? p.total : Math.min(p.total, level);
      amount += Math.max(0, upTo - Math.min(p.total, previous));
    }
    const eligible = live.filter((p) => p.total >= level).map((p) => p.id);
    const prior = out.at(-1);
    if (prior && prior.eligible.join() === eligible.join()) prior.amount += amount;
    else if (amount > 0) out.push({ amount, eligible });
    previous = level;
  });
  return out;
}

function showdown(state: HandState, gameType: GameType, out: Output) {
  state.street = "Showdown";
  const live = inHand(state);
  const order = orderFromLeftOfButton(state).map((p) => p.id);
  const won: Record<string, number> = {};
  /** With two runs, what the first run (and any pot nobody else could win) paid. */
  const firstRun: Record<string, number> = {};
  const awards: HandEvent[] = [];
  const named: Record<string, ShownHand[]> = {};

  /** Players who won (part of) a pot someone else could have won: they show. */
  const contested = new Set<string>();

  pots(state).forEach((pot, potIndex) => {
    const [only] = pot.eligible;
    if (pot.eligible.length === 1 && only) {
      // Nobody else can win this pot (chips left by players who folded): it goes to the one
      // player in it without a showdown, so it shows nothing about their hand.
      won[only] = (won[only] ?? 0) + pot.amount;
      firstRun[only] = (firstRun[only] ?? 0) + pot.amount;
      awards.push({
        type: "award",
        player: only,
        amount: pot.amount,
        pot: potIndex,
        board: 0,
        way: "uncontested",
        hand: null,
      });
      return;
    }
    const perBoard = split(pot.amount, state.boards.length);
    state.boards.forEach((board, boardIndex) => {
      const share = perBoard[boardIndex] ?? 0;
      const results = gameType.ways.map((way) => {
        const values = new Map<string, HandValue>();
        for (const id of pot.eligible) {
          const value = way.best(player(state, id).hole, board);
          if (value) values.set(id, value);
        }
        const best = Math.max(...[...values.values()].map((v) => v.score));
        const winners = order.filter((id) => values.get(id)?.score === best);
        return { way, values, winners };
      });
      const scoring = results.filter((r) => r.winners.length > 0);
      const perWay = split(share, scoring.length);
      scoring.forEach((r, wayIndex) => {
        const amounts = split(perWay[wayIndex] ?? 0, r.winners.length);
        r.winners.forEach((id, i) => {
          const amount = amounts[i] ?? 0;
          const value = r.values.get(id);
          won[id] = (won[id] ?? 0) + amount;
          if (boardIndex === 0) firstRun[id] = (firstRun[id] ?? 0) + amount;
          contested.add(id);
          awards.push({
            type: "award",
            player: id,
            amount,
            pot: potIndex,
            board: boardIndex,
            way: r.way.id,
            hand: value?.name ?? null,
          });
          const list = named[id] ?? [];
          if (value && !list.some((h) => h.board === boardIndex && h.way === r.way.id)) {
            list.push({ board: boardIndex, way: r.way.id, name: value.name });
          }
          named[id] = list;
        });
      });
    });
  });

  // Winners show; everyone else still in mucks, unless their cards were already turned up.
  for (const id of order) {
    const p = player(state, id);
    if (!live.includes(p)) continue;
    if (contested.has(id)) {
      if (!state.shown[id]) state.shown[id] = [...p.hole];
      out.events.push({ type: "show", player: id, cards: [...p.hole], hands: named[id] ?? [] });
    } else if (!state.shown[id]) {
      out.events.push({ type: "muck", player: id });
    }
  }
  out.events.push(...awards);
  for (const [id, amount] of Object.entries(won)) player(state, id).stack += amount;
  state.won = won;
  if (state.runs === 2) state.firstRunWon = firstRun;
  end(state, out);
}

/** Splits an amount into `parts` near-equal integers; odd cents go to the first parts. */
export function split(amount: number, parts: number): number[] {
  if (parts <= 0) return [];
  const base = Math.floor(amount / parts);
  const odd = amount - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < odd ? 1 : 0));
}

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------

function player(state: HandState, id: string): HandPlayer {
  const p = state.players[id];
  if (!p) throw new DealerError(`No player ${id} in this hand.`);
  return p;
}

function inHand(state: HandState): HandPlayer[] {
  return state.order.map((id) => player(state, id)).filter((p) => !p.folded);
}

function orderFromLeftOfButton(state: HandState): HandPlayer[] {
  return [...state.order.slice(1), state.order[0] as string].map((id) => player(state, id));
}

/** The first player after `from` (clockwise, `from` itself last) who matches. */
function afterInOrder(
  state: HandState,
  from: string | null,
  test: (p: HandPlayer) => boolean,
): string | null {
  const n = state.order.length;
  const start = from ? state.order.indexOf(from) : 0;
  for (let i = 1; i <= n; i++) {
    const id = state.order[(start + i) % n] as string;
    if (test(player(state, id))) return id;
  }
  return null;
}

function currentStep(state: HandState): Step | undefined {
  return state.plan.steps[state.step];
}

/** The fixed-limit bet this round: the small bet, or the big bet (twice it). */
function roundSize(state: HandState): number {
  const step = currentStep(state);
  const big = step?.kind === "bet" && step.size === "big";
  return big ? (state.plan.bigBet ?? state.plan.minBet * 2) : state.plan.minBet;
}

/** Everything in the middle: collected pots plus this round's bets. */
export function potTotal(state: HandState): number {
  return state.order.reduce((sum, id) => sum + player(state, id).total, 0);
}

function draw(state: HandState, random: Random, out: Output): Card {
  if (state.deck.length === 0) {
    if (state.discards.length === 0) throw new DealerError("The deck ran out.");
    state.deck = shuffle(state.discards, random);
    out.events.push({ type: "reshuffle", count: state.deck.length });
    state.discards = [];
  }
  return state.deck.pop() as Card;
}

function whisper(out: Output, to: string, event: PrivateEvent) {
  const w: Whisper = { to, event };
  out.whispers.push(w);
}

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
import { bestHigh } from "./evaluate/high";
import { bringInOrder, showingName, showingScore } from "./evaluate/showing";
import type { HandValue } from "./evaluate/types";
import type { HandEvent, Output, PrivateEvent, ShownHand, Whisper } from "./events";
import { type GameType, type HandPlan, holeCount, type Step } from "./rules/types";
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
  /**
   * Their cards the table has seen face up, in the order they went up: Celestial's kept
   * replacement, stud's up cards, Destino's turned cards (which are `hole`'s first ones). Public.
   */
  faceUp: Card[];
  /** Has drawn in this draw round. */
  drew: boolean;
  /** How many cards they drew in the latest draw round (public: everyone sees the count). */
  drawCount?: number;
}

/**
 * "straddle": before the hole cards, the player to act may straddle (Hold'em and PLO, when the
 * table allows it). "run-twice": nobody can bet any more and the table is waiting to hear
 * whether to run it twice.
 */
export type Phase = "straddle" | "bet" | "draw" | "flip" | "run-twice" | "done";

/**
 * Stud: who opens this betting round and why: the bring-in (the lowest up card, 3rd street) or
 * the best hand showing (4th street on), with what they show. Public.
 */
export interface Opener {
  player: string;
  reason: "bring-in" | "best-showing";
  /** "Pair of queens", "Two of clubs" for the bring-in's card, "King high". */
  showing: string;
}

/** A straddle posted before the deal: a blind bet of twice the one before it. */
export interface Straddle {
  player: string;
  amount: number;
}

export interface HandState {
  /** The bounty, the nit game and streaks pass over this hand. Missing when it counts. */
  uncounted?: true;
  number: number;
  plan: HandPlan;
  /** Player ids clockwise, the button first. */
  order: string[];
  players: Record<string, HandPlayer>;
  /** Private: the cards still to deal. The top is the end. */
  deck: Card[];
  /** False after recycling discards. Older stored hands lack this guarantee. */
  originalDeck?: boolean;
  rabbit?: Card[][];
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
  /** Who set the price on this street. Calls never move this marker. */
  wager?: { player: string; kind: "blind" | "straddle" | "bring-in" | "bet" | "raise" };
  /** Bets and raises this round, for the fixed-limit cap. */
  bets: number;
  /** Celestial: the face-up replacement the player to act is deciding on. */
  pendingFaceUp: Card | null;
  /** Betting has ended. Cards stay private until any run vote finishes. */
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
  /** Stud: who opened this betting round and why (public). */
  opener?: Opener | null;
  /** Stud: the bring-in is owed by `toAct` (their choice: bring it in, or complete). */
  bringInDue?: boolean;
  /** Stud: this round opened with a bring-in, and nobody has completed yet. */
  broughtIn?: boolean;
  /** Destino: who leads, and who's out (ran out of cards without beating the leader). Public. */
  flip?: { leader: string | null; out: string[] };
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
  /** The bounty, the nit game and streaks pass over this hand. */
  uncounted?: boolean;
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

/**
 * Stud's lowest up card: bring it in (`bring-in`), or complete to the small bet (a `bet` to the
 * `completeTo` of the options).
 */
export type BringInAction = { type: "bring-in" };

/** Destino: turn over your next card. */
export type FlipAction = { type: "flip" };

export type Action = BetAction | DrawAction | StraddleAction | BringInAction | FlipAction;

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
    }
  | {
      /**
       * Stud, 3rd street: the lowest up card opens. Bring it in for `amount` (`bring-in`), or
       * complete to `completeTo` (a `bet`), when `canComplete`. No folding, no checking.
       */
      kind: "bring-in";
      player: string;
      amount: number;
      completeTo: number;
      canComplete: boolean;
    }
  | {
      /** Destino: turn over your next card; `left` cards still face down. */
      kind: "flip";
      player: string;
      left: number;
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
    originalDeck: true,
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
    // Running it twice is for board games: not stud's streets or Destino's flip.
    runTwiceOffer:
      setup.runItTwice === true &&
      plan.boards === 1 &&
      !plan.steps.some((s) => s.kind === "deal" || s.kind === "flip"),
    runTwice: null,
    ...(setup.uncounted ? { uncounted: true } : {}),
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
    ...(setup.uncounted ? { uncounted: true } : {}),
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
    if (player(state, bb).committed === plan.blinds.big)
      state.wager = { player: bb, kind: "blind" };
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
  // Hole cards, one at a time round the table from the left of the button. A game dealt street
  // by street (stud) deals its cards in its steps instead.
  const order = state.order;
  const dealOrder = [...order.slice(1), order[0] as string];
  const count = state.plan.steps.some((s) => s.kind === "deal")
    ? 0
    : holeCount(gameType, order.length);
  for (let round = 0; round < count; round++) {
    for (const id of dealOrder) player(state, id).hole.push(draw(state, random, out));
  }
  if (count > 0) {
    for (const id of dealOrder) {
      out.events.push({ type: "deal", player: id, count });
      whisper(out, id, { type: "hole", hand: state.number, cards: [...player(state, id).hole] });
    }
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
  if (state.phase === "flip") {
    return { kind: "flip", player: p.id, left: p.hole.length - p.faceUp.length };
  }
  if (state.bringInDue) {
    const amount = Math.min(state.plan.bringIn ?? 0, p.stack);
    const completeTo = Math.min(roundSize(state), p.stack);
    return {
      kind: "bring-in",
      player: p.id,
      amount,
      completeTo,
      canComplete: completeTo > amount,
    };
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
  // Completing a stud bring-in is the round's first bet.
  const opening = state.currentBet === 0 || completing(state);
  const others = state.order.filter((id) => {
    const o = player(state, id);
    return id !== p.id && !o.folded && !o.allIn;
  });
  const fixed = gameType.betting === "fixed-limit";
  const capped = fixed && state.bets >= LIMIT_CAP;
  const canRaise = p.mayRaise && p.stack > toCall && others.length > 0 && !capped;
  let minTo = fullRaiseTo(state, gameType);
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
      state.wager = { player: p.id, kind: "straddle" };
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

  if (opts.kind === "bring-in") {
    state.bringInDue = false;
    if (action.type === "bring-in") {
      p.stack -= opts.amount;
      p.committed += opts.amount;
      p.total += opts.amount;
      p.allIn = p.stack === 0;
      p.acted = true;
      state.currentBet = Math.max(state.currentBet, opts.amount);
      state.wager = { player: p.id, kind: "bring-in" };
      state.broughtIn = true;
      out.events.push({
        type: "post",
        player: p.id,
        blind: "bring-in",
        amount: opts.amount,
        allIn: p.allIn,
      });
    } else if ((action.type === "bet" || action.type === "raise") && opts.canComplete) {
      if (action.to !== opts.completeTo) {
        throw new DealerError(`Complete to ${opts.completeTo}, or bring it in.`);
      }
      const add = opts.completeTo - p.committed;
      p.stack -= add;
      p.committed = opts.completeTo;
      p.total += add;
      p.allIn = p.stack === 0;
      p.acted = true;
      state.wager = { player: p.id, kind: "bet" };
      state.currentBet = opts.completeTo;
      state.bets = 1;
      for (const id of state.order) {
        const o = player(state, id);
        if (id !== p.id && !o.folded && !o.allIn) {
          o.acted = false;
          o.mayRaise = true;
        }
      }
      out.events.push({ type: "bet", player: p.id, to: opts.completeTo, allIn: p.allIn });
    } else {
      throw new DealerError(
        opts.canComplete ? "Bring it in, or complete." : "Bring it in: it's your low card.",
      );
    }
    afterBet(state, gameType, random, out);
    return { state, ...out };
  }

  if (opts.kind === "flip") {
    if (action.type !== "flip") throw new DealerError("Turn over your next card.");
    flipNext(state, p, gameType, out);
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
        // A full bet or raise reopens the betting; an all-in for less doesn't.
        const fullTo = fullRaiseTo(state, gameType);
        const opening = state.currentBet === 0 || completing(state);
        const add = to - p.committed;
        p.stack -= add;
        p.committed = to;
        p.total += add;
        p.allIn = p.stack === 0;
        p.acted = true;
        const size = to - state.currentBet;
        const full = to >= fullTo;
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
        // Completing a bring-in is the round's opening bet: its whole size sets the next raise.
        if (full) state.lastRaise = opening ? to : size;
        out.events.push({
          type: opening ? "bet" : "raise",
          player: p.id,
          to,
          allIn: p.allIn,
        });
        state.wager = { player: p.id, kind: opening ? "bet" : "raise" };
        state.currentBet = to;
        // Only full bets and raises count towards the fixed-limit cap.
        if (full) state.bets += 1;
        state.broughtIn = false;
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
  p.drawCount = discard.length;
  out.events.push({ type: "draw", player: p.id, count: discard.length });
  if (step.faceUpSingle && discard.length === 1) {
    state.discards.push(...discard);
    const card = draw(state, random, out);
    state.pendingFaceUp = card;
    out.events.push({ type: "face-up", player: p.id, card });
    // Their own record says what they threw away; the face-up card itself is public.
    whisper(out, p.id, { type: "drew", hand: state.number, discarded: discard, received: [] });
    return { state, ...out };
  }
  // The new cards come before the thrown ones join the discards: if the deck runs out, the
  // discards reshuffled into it are everyone else's, never these.
  const received = discard.map(() => draw(state, random, out));
  state.discards.push(...discard);
  p.hole.push(...received);
  if (discard.length > 0) {
    whisper(out, p.id, { type: "drew", hand: state.number, discarded: discard, received });
  }
  p.drew = true;
  nextDrawer(state, gameType, random, out);
  return { state, ...out };
}

/**
 * After the hand, a player may show their cards (to claim a 7-2, or to needle someone): all of
 * them, or only `cards`, adding to any they've shown already. Only cards they choose to show become
 * public (with any that were face up all along). The event carries everything they've shown so far.
 */
export function showCards(
  previous: HandState,
  playerId: string,
  cards?: Card[],
): { state: HandState } & Output {
  const state = structuredClone(previous);
  if (state.phase !== "done") throw new DealerError("Show your cards once the hand is over.");
  const p = state.players[playerId];
  if (!p) throw new DealerError("You weren't in that hand.");
  if (cards && (!cards.length || cards.some((c) => !p.hole.includes(c)))) {
    throw new DealerError("Show cards you held.");
  }
  const before = state.shown[playerId] ?? [];
  const shown = p.hole.filter(
    (c) => !cards || cards.includes(c) || before.includes(c) || p.faceUp.includes(c),
  );
  if (shown.length === before.length) return { state, events: [], whispers: [] };
  state.shown[playerId] = shown;
  return {
    state,
    events: [{ type: "show", player: playerId, cards: [...shown], hands: [] }],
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
  showRunout(state, out);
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

/** Only planned board steps consume cards here. An unplayed draw takes no replacements. */
export function canRabbit(state: HandState): boolean {
  if (state.phase !== "done" || state.rabbit || !state.originalDeck || inHand(state).length !== 1)
    return false;
  const count = state.plan.steps
    .slice(state.step)
    .reduce(
      (n, step) => n + (step.kind === "deal-board" ? step.cards * state.boards.length : 0),
      0,
    );
  return count > 0 && count <= state.deck.length;
}

export function rabbitHunt(previous: HandState): { state: HandState } & Output {
  if (!canRabbit(previous)) throw new DealerError("No rabbit hunt available.");
  const state = structuredClone(previous);
  const boards = state.boards.map((): Card[] => []);
  for (const step of state.plan.steps.slice(state.step)) {
    if (step.kind !== "deal-board") continue;
    // Same order as advance: each board gets the whole street before the next one.
    for (const board of boards) {
      for (let i = 0; i < step.cards; i++) board.push(state.deck.pop() as Card);
    }
  }
  state.rabbit = boards;
  return { state, events: [{ type: "rabbit", boards }], whispers: [] };
}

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
    if (step.kind === "deal") {
      maybeRunout(state, out);
      state.street = step.street;
      dealStreet(state, step, random, out);
      state.step += 1;
      continue;
    }
    state.street = step.street;
    if (step.kind === "flip") {
      startFlip(state, step, gameType, out);
      return;
    }
    if (step.kind === "draw") {
      // The round's bets are already collected: draw them in the pot while everyone draws.
      delete state.wager;
      state.currentBet = 0;
      for (const id of state.order) {
        const p = player(state, id);
        p.drew = false;
        p.committed = 0;
        delete p.drawCount;
      }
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
      delete state.wager;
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
    state.broughtIn = false;
    state.bringInDue = false;
    state.toAct = null;
    if (gameType.actsFirst === "stud") {
      // Stud: the bring-in opens the first round, the best hand showing every one after.
      const opener = studOpener(state);
      state.opener = opener;
      const next = opener
        ? needsToAct(state, player(state, opener.player))
          ? opener.player
          : afterInOrder(state, opener.player, (p) => needsToAct(state, p))
        : null;
      if (next && canStillBet(state, next)) {
        state.toAct = next;
        state.bringInDue = opener?.reason === "bring-in" && (state.plan.bringIn ?? 0) > 0;
        return;
      }
      closeRound(state, out);
      state.step += 1;
      continue;
    }
    // Preflop starts after the big blind, or after the last straddler (who then acts last).
    const after = blindRound ? lastForcedSeat(state) : (state.order[0] as string);
    blindRound = false;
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
  if (!shouldOfferRunTwice(state)) showRunout(state, out);
}

function showRunout(state: HandState, out: Output) {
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
  state.bringInDue = false;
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
  /** Every hand compared: each contested pot, board and way, with each player's value in it. */
  const compared: { board: number; way: string; values: Map<string, HandValue> }[] = [];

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
      for (const r of results)
        compared.push({ board: boardIndex, way: r.way.id, values: r.values });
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

  // Cards go face up in order: whoever made the last bet first (nobody bet: the first to act), then
  // round to the left. The first has to show. After them a player shows only a hand that beats or
  // ties what's been shown for some pot they're in, and mucks one that's already beaten.
  const up = new Set(Object.keys(state.shown));
  const mustShow = (id: string) =>
    compared.some(({ values }) => {
      const mine = values.get(id);
      if (!mine) return false;
      return [...values].every(([other, v]) => !up.has(other) || v.score <= mine.score);
    });
  for (const id of showOrder(state, order)) {
    const p = player(state, id);
    if (!live.includes(p)) continue;
    // Turned up at a runout: stud's later streets came face up, so all of it is out.
    if (state.shown[id]) state.shown[id] = [...p.hole];
    if (contested.has(id) || (!state.shown[id] && mustShow(id))) {
      up.add(id);
      if (!state.shown[id]) state.shown[id] = [...p.hole];
      const hands = named[id] ?? [];
      // Shown and beaten: their hand still has a name.
      if (!hands.length)
        for (const c of compared) {
          const value = c.values.get(id);
          if (value && !hands.some((x) => x.board === c.board && x.way === c.way))
            hands.push({ board: c.board, way: c.way, name: value.name });
        }
      out.events.push({ type: "show", player: id, cards: [...p.hole], hands });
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

/** `order` starting from who shows first: the last round's last bettor, else its first to act. */
function showOrder(state: HandState, order: string[]): string[] {
  const live = (id: string | undefined) => !!id && order.includes(id) && !player(state, id).folded;
  const bettor =
    state.wager?.kind === "bet" || state.wager?.kind === "raise" ? state.wager.player : undefined;
  const opener = state.opener?.player;
  const first = live(bettor) ? bettor : live(opener) ? opener : undefined;
  const at = first ? order.indexOf(first) : 0;
  return [...order.slice(at), ...order.slice(0, at)];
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

/**
 * A fixed-limit betting round as a screen shows it: the round's bet size, the full bets and raises
 * made so far, and the cap (a bet and three raises). Null outside a fixed-limit betting round.
 */
export function limitRound(
  state: HandState,
  gameType: GameType,
): { size: number; bets: number; cap: number; bet: "small" | "big" } | null {
  if (gameType.betting !== "fixed-limit" || state.phase !== "bet") return null;
  const step = currentStep(state);
  if (step?.kind !== "bet") return null;
  return {
    size: roundSize(state),
    bets: state.bets,
    cap: LIMIT_CAP,
    bet: step.size === "big" ? "big" : "small",
  };
}

/** A fixed-limit round's cap: a bet and three raises. */
export const LIMIT_CAP = 4;

/**
 * What a fixed-limit bet or raise goes to: one bet more than the bet, or the round's size when
 * completing stud's bring-in (or a short all-in) before anyone has made a full bet.
 */
function fixedRaiseTo(state: HandState): number {
  const size = roundSize(state);
  return state.bets === 0 && state.currentBet < size ? size : state.currentBet + size;
}

/**
 * The least a full bet or raise goes to. Fixed limit: one bet more. No-limit and pot-limit: the
 * bet plus the last raise, except that completing stud's bring-in goes to the smallest bet.
 */
function fullRaiseTo(state: HandState, gameType: GameType): number {
  if (gameType.betting === "fixed-limit") return fixedRaiseTo(state);
  if (completing(state) && state.plan.minBet > state.currentBet) return state.plan.minBet;
  return state.currentBet + state.lastRaise;
}

/** Stud: the round opened with the bring-in and nobody has completed it yet. */
function completing(state: HandState): boolean {
  return state.broughtIn === true && state.bets === 0;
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
    state.originalDeck = false;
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

// ---------------------------------------------------------------------------------------------
// Stud: streets and who opens
// ---------------------------------------------------------------------------------------------

/**
 * A stud street: to each player still in, from the dealer's left, `down` cards face down then
 * `up` face up. After a runout (everyone's cards are turned up) every card comes face up. If the
 * deck can't give everyone still in their cards, one card goes face up in the middle instead,
 * shared by everyone (the community card).
 */
function dealStreet(
  state: HandState,
  step: Extract<Step, { kind: "deal" }>,
  random: Random,
  out: Output,
) {
  const live = orderFromLeftOfButton(state).filter((p) => !p.folded);
  const per = step.down + step.up;
  if (state.deck.length < live.length * per) {
    const card = draw(state, random, out);
    state.boards[0]?.push(card);
    out.events.push({ type: "board", board: 0, street: step.street, cards: [card] });
    return;
  }
  const down = state.runout ? 0 : step.down;
  const dealt = new Map<string, Card[]>(live.map((p) => [p.id, []]));
  for (let round = 0; round < per; round++) {
    for (const p of live) {
      const card = draw(state, random, out);
      p.hole.push(card);
      dealt.get(p.id)?.push(card);
      if (round >= down) p.faceUp.push(card);
    }
  }
  if (down > 0) {
    for (const p of live) {
      out.events.push({ type: "deal", player: p.id, count: down });
      whisper(out, p.id, { type: "hole", hand: state.number, cards: [...p.hole] });
    }
  }
  if (per > down) {
    for (const p of live) {
      out.events.push({ type: "up", player: p.id, cards: (dealt.get(p.id) ?? []).slice(down) });
    }
  }
}

/**
 * Who opens a stud betting round: on the first, the lowest up card among those who can still
 * bet (it brings it in); on later rounds the best hand showing among those still in (ties: the
 * first from the button's left).
 */
function studOpener(state: HandState): Opener | null {
  const firstRound = state.plan.steps.findIndex((s) => s.kind === "bet") === state.step;
  const live = orderFromLeftOfButton(state).filter((p) => !p.folded && p.faceUp.length > 0);
  if (firstRound) {
    const able = live.filter((p) => !p.allIn);
    const low = [...able].sort(
      (a, b) => bringInOrder(a.faceUp[0] as Card) - bringInOrder(b.faceUp[0] as Card),
    )[0];
    if (!low) return null;
    return { player: low.id, reason: "bring-in", showing: cardWords(low.faceUp[0] as Card) };
  }
  let best: HandPlayer | null = null;
  for (const p of live) {
    if (!best || showingScore(p.faceUp) > showingScore(best.faceUp)) best = p;
  }
  if (!best) return null;
  return { player: best.id, reason: "best-showing", showing: showingName(best.faceUp) };
}

const RANK_WORDS: Record<string, string> = {
  "2": "Two",
  "3": "Three",
  "4": "Four",
  "5": "Five",
  "6": "Six",
  "7": "Seven",
  "8": "Eight",
  "9": "Nine",
  T: "Ten",
  J: "Jack",
  Q: "Queen",
  K: "King",
  A: "Ace",
};
const SUIT_WORDS: Record<string, string> = { c: "clubs", d: "diamonds", h: "hearts", s: "spades" };

/** "Two of clubs". */
function cardWords(card: Card): string {
  return `${RANK_WORDS[card[0] as string] ?? card[0]} of ${SUIT_WORDS[card[1] as string] ?? ""}`;
}

// ---------------------------------------------------------------------------------------------
// Destino: the flip
// ---------------------------------------------------------------------------------------------

/** The best five of the cards a player has turned over, or null with fewer than five. */
export function flippedBest(p: Pick<HandPlayer, "faceUp">): HandValue | null {
  return p.faceUp.length >= 5 ? bestHigh(p.faceUp) : null;
}

function flipScore(p: HandPlayer): number {
  return flippedBest(p)?.score ?? -1;
}

/** Everyone turns over their first cards at once; the best five showing leads. */
function startFlip(
  state: HandState,
  step: Extract<Step, { kind: "flip" }>,
  gameType: GameType,
  out: Output,
) {
  state.phase = "flip";
  state.toAct = null;
  out.events.push({ type: "street", street: step.street });
  const live = orderFromLeftOfButton(state).filter((p) => !p.folded);
  for (const p of live) {
    const cards = p.hole.slice(0, step.open);
    p.faceUp = [...cards];
    out.events.push({ type: "up", player: p.id, cards });
  }
  // The best five showing leads; a tie goes to the first of them from the button's left.
  let leader: HandPlayer | null = null;
  for (const p of live) if (!leader || flipScore(p) > flipScore(leader)) leader = p;
  state.flip = { leader: leader?.id ?? null, out: [] };
  if (leader) {
    out.events.push({ type: "lead", player: leader.id, hand: flippedBest(leader)?.name ?? "" });
  }
  nextFlipper(state, leader?.id ?? null, gameType, out);
}

/** The player to act turns over their next card: they take the lead, flip on, or are out. */
function flipNext(state: HandState, p: HandPlayer, gameType: GameType, out: Output) {
  const card = p.hole[p.faceUp.length];
  if (!card) throw new DealerError("You have no cards left to turn over.");
  p.faceUp.push(card);
  out.events.push({ type: "up", player: p.id, cards: [card] });
  const flip = state.flip ?? { leader: null, out: [] };
  state.flip = flip;
  const leader = flip.leader ? player(state, flip.leader) : null;
  // A tie keeps the leader: the chaser has to beat it.
  if (!leader || flipScore(p) > flipScore(leader)) {
    flip.leader = p.id;
    out.events.push({ type: "lead", player: p.id, hand: flippedBest(p)?.name ?? "" });
    nextFlipper(state, p.id, gameType, out);
    return;
  }
  if (p.faceUp.length < p.hole.length) return; // still chasing
  nextFlipper(state, p.id, gameType, out);
}

/**
 * After the lead changes (from the new leader's left) or a chaser runs out (from their left):
 * anyone not leading with no cards left is out; the next with cards left flips, or, when only the
 * leader has any, the leader takes the pot.
 */
function nextFlipper(state: HandState, from: string | null, gameType: GameType, out: Output) {
  const flip = state.flip ?? { leader: null, out: [] };
  state.flip = flip;
  for (const p of orderFromLeftOfButton(state)) {
    if (p.folded || p.id === flip.leader || flip.out.includes(p.id)) continue;
    if (p.faceUp.length >= p.hole.length) {
      flip.out.push(p.id);
      out.events.push({ type: "out", player: p.id });
    }
  }
  const chasing = (p: HandPlayer) =>
    !p.folded && p.id !== flip.leader && p.faceUp.length < p.hole.length;
  const next = afterInOrder(state, from, chasing);
  if (next) {
    state.toAct = next;
    return;
  }
  finishFlip(state, gameType, out);
}

/**
 * The leader takes the pot. (A pot the leader isn't in, from someone who couldn't cover the
 * stake, goes to the best five turned among those in it.)
 */
function finishFlip(state: HandState, _gameType: GameType, out: Output) {
  state.street = "Showdown";
  const leaderId = state.flip?.leader ?? null;
  const order = orderFromLeftOfButton(state).map((p) => p.id);
  const won: Record<string, number> = {};
  pots(state).forEach((pot, potIndex) => {
    let winners: string[];
    if (leaderId && pot.eligible.includes(leaderId)) winners = [leaderId];
    else {
      const best = Math.max(...pot.eligible.map((id) => flipScore(player(state, id))));
      winners = order.filter(
        (id) => pot.eligible.includes(id) && flipScore(player(state, id)) === best,
      );
    }
    const amounts = split(pot.amount, winners.length);
    winners.forEach((id, i) => {
      const amount = amounts[i] ?? 0;
      won[id] = (won[id] ?? 0) + amount;
      out.events.push({
        type: "award",
        player: id,
        amount,
        pot: potIndex,
        board: 0,
        way: "destino",
        hand: flippedBest(player(state, id))?.name ?? null,
      });
    });
  });
  for (const [id, amount] of Object.entries(won)) player(state, id).stack += amount;
  state.won = won;
  end(state, out);
}

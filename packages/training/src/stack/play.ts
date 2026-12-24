/**
 * Plays a dealt hand at the real table: the line so far, then what the player does and what the
 * bots answer with the cards they really hold. The same day, hand and line always come out the
 * same, for everybody, on the Worker and in the browser.
 *
 * Two ways in. `playDeal` is what a screen may see: every view in it is the dealer's `tableView`
 * for the player, so a villain's cards are there only once they're shown. `runDeal` also has the
 * hidden half (the hands' own states); it's for grading a finished hand and must never be sent.
 */
import {
  type Action,
  apply,
  type Card,
  cards,
  DealerError,
  defaultSettings,
  freshDeck,
  type HandState,
  type LogEvent,
  type Options,
  openTable,
  practice,
  type Random,
  seededRandom,
  TableError,
  type TableState,
  tableView,
  wake,
} from "@home-game/dealer";
import { decide, makeProfile, type Profile } from "../bots";
import { type ActVerb, streetActs } from "../spot/line";
import {
  HERO_ID,
  type PlayedSpot,
  playSpot,
  type SpotFrame,
  type SpotStreet,
  seatId,
} from "../spot/play";
import { seatsFor } from "../spot/positions";
import type { Position } from "../spot/types";
import { money, sizeWords } from "../spot/words";
import { hash } from "./deal";
import type { Deal, StackStreet } from "./types";

type BetOptions = Extract<Options, { kind: "bet" }>;

/** The player can't do that here. The message is for them. */
export class StackMoveError extends Error {}

export interface StackOver {
  /** What they have now, in dollars. */
  stack: number;
  /** Up or down on the hand, in dollars. */
  net: number;
  /** "You win $340 with two pair". */
  text: string;
  /** Whether it got to a showdown. */
  shown: boolean;
}

/** A hand of the day as its player sees it. `toAct` means nothing once it's `over`. */
export interface StackPlayed extends PlayedSpot {
  over: StackOver | null;
}

/** One decision the player made, with everything needed to look at it again. */
export interface StackDecision {
  street: StackStreet;
  /** The table just before it, everybody's cards included. */
  state: HandState;
  /** The hand's log up to it. */
  log: LogEvent[];
  action: Action;
  /** In cents: in the middle, and what it cost to call. */
  pot: number;
  toCall: number;
  /** Bets and raises on this street so far. */
  raises: number;
  /** What it said: "You bet $35 (half pot)". */
  text: string;
}

export interface StackRun {
  played: StackPlayed;
  decisions: StackDecision[];
  log: LogEvent[];
}

export interface StackPlay {
  deal: Deal;
  /** What the player has done since they took over, in order. */
  actions: readonly Action[];
  /** The day and the hand: `diceKey`. */
  dice: string;
}

export const diceKey = (date: string, hand: number): string => `${date}#${hand}`;

const STREET_AT: Record<number, StackStreet> = { 0: "pre", 3: "flop", 4: "turn", 5: "river" };
export const profilesOf = (deal: Deal): Record<string, Profile> =>
  Object.fromEntries(
    Object.entries(deal.players).map(([seat, p]) => [
      seatId(seat as Position, deal.spot.hero),
      makeProfile(p),
    ]),
  );

const cents = (dollars: number) => Math.round(dollars * 100);

/** Seats everybody with the deck stacked so these cards come out. */
function seated(deal: Deal): { state: TableState; random: Random } {
  const { spot, holds } = deal;
  const seats = seatsFor(spot.players ?? 6);
  const board = cards(deal.runout);
  const named = [...cards(spot.cards), ...board, ...Object.values(holds).flatMap((c) => cards(c))];
  const rest = freshDeck().filter((c) => !named.includes(c));
  const holes: Record<string, string> = {};
  for (const seat of seats) {
    const own = seat === spot.hero ? spot.cards : holds[seat];
    // Anyone without cards of their own folds, and nobody ever sees these.
    holes[seatId(seat, spot.hero)] = own ?? rest.splice(0, 2).join(" ");
  }
  const random = practice.stackedRandom(
    practice.dealing(Object.keys(holes), Object.keys(holes)[0] as string, holes, board.join(" ")),
  );
  const [small, big] = spot.blinds ?? [1, 2];
  const stackOf = (seat: Position) =>
    cents(seat === spot.hero ? (spot.stack ?? 200) : (spot.villains[seat]?.stack ?? 200));
  const stacks = seats.map(stackOf);
  // As many as the line posts, so the dealer deals after the last one instead of asking the next.
  const straddles = streetActs(spot, "pre").filter((a) => a.verb === "straddle").length;
  const settings = defaultSettings({
    seats: seats.length,
    stakes: { smallBlind: cents(small), bigBlind: cents(big), ante: 0 },
    buyIn: { min: Math.min(...stacks), max: Math.max(...stacks) },
    straddles: Math.min(3, straddles) as 0 | 1 | 2 | 3,
    runItTwice: "off",
    sideGames: [],
    repeatingBombPots: [],
  });
  let { state } = openTable(spot.id, "Training", HERO_ID, settings);
  seats.forEach((seat, i) => {
    const sit = {
      type: "sit" as const,
      player: seatId(seat, spot.hero),
      seat: i,
      buyIn: stacks[i] as number,
    };
    state = apply(state, sit, { now: 0, random }).state;
  });
  return { state, random };
}

const potOf = (hand: HandState): number =>
  Object.values(hand.players).reduce((sum, p) => sum + p.total, 0);

function optionsOf(state: TableState, player: string): BetOptions {
  const o = tableView(state, player).hand?.options;
  if (o?.kind !== "bet") throw new Error("Nobody is betting.");
  return o;
}

/** "BB calls $15", "You bet $35 (half pot), all in". */
function said(hand: HandState, player: string, name: string, action: Action, o: BetOptions) {
  const you = player === HERO_ID;
  const say = (yours: string, theirs: string) => (you ? `You ${yours}` : `${name} ${theirs}`);
  const p = hand.players[player];
  const all = money(o.allInTo / 100);
  switch (action.type) {
    case "fold":
      return say("fold", "folds");
    case "check":
      return say("check", "checks");
    case "call": {
      const allIn = o.toCall >= (p?.stack ?? 0);
      return `${say("call", "calls")} ${money(o.toCall / 100)}${allIn ? ", all in" : ""}`;
    }
    case "bet":
    case "raise": {
      if (action.to >= o.allInTo) return `${you ? "You're" : `${name} is`} all in for ${all}`;
      const amount = money(action.to / 100);
      return action.type === "bet"
        ? `${say("bet", "bets")} ${amount} (${sizeWords(action.to / Math.max(1, potOf(hand)))})`
        : `${say("raise", "raises")} to ${amount}`;
    }
    default:
      throw new StackMoveError("Fold, check, call, bet or raise.");
  }
}

class Hand {
  state: TableState;
  readonly random: Random;
  readonly frames: SpotFrame[];
  readonly log: LogEvent[] = [];
  readonly decisions: StackDecision[] = [];
  readonly opening: PlayedSpot;
  private readonly profiles: Record<string, Profile>;
  /** What's been done since they took over, without the amounts. */
  private path = "";

  constructor(
    readonly deal: Deal,
    readonly dice: string,
  ) {
    this.opening = playSpot({ spot: deal.spot });
    this.profiles = profilesOf(deal);
    const { state, random } = seated(deal);
    this.random = random;
    const dealt = wake(state, this.ctx);
    this.state = dealt.state;
    // The same hand, card for card and chip for chip, as far as anybody at the table can see.
    this.frames = [...this.opening.frames];
    this.log.push(...dealt.events);
    for (const { act } of this.opening.frames) {
      if (!act) continue;
      const player = this.id(act.position);
      // Before the cards, so there's no betting to ask about yet.
      if (act.verb === "straddle") this.apply(player, { type: "straddle" });
      else this.apply(player, actionFor(act.verb, act.amount, optionsOf(this.state, player)));
    }
  }

  get ctx() {
    return { now: 0, random: this.random };
  }

  get hand(): HandState {
    if (!this.state.hand) throw new Error("No hand has been dealt.");
    return this.state.hand;
  }

  get over() {
    return this.hand.phase === "done";
  }

  get street(): StackStreet {
    return STREET_AT[this.hand.boards[0]?.length ?? 0] as StackStreet;
  }

  id(position: Position) {
    return seatId(position, this.deal.spot.hero);
  }

  position(id: string): Position {
    return id === HERO_ID ? this.deal.spot.hero : (id.slice("seat:".length) as Position);
  }

  private apply(player: string, action: Action): LogEvent[] {
    const out = apply(this.state, { type: "act", player, action }, this.ctx);
    this.state = out.state;
    this.log.push(...out.events);
    return out.events;
  }

  /** Does it, and adds the frame. */
  private act(player: string, action: Action, o: BetOptions, auto = false) {
    const street = this.street;
    const position = this.position(player);
    const text = said(this.hand, player, position, action, o);
    const events = this.apply(player, action);
    this.frames.push({
      view: { ...tableView(this.state, HERO_ID), deadline: null, nextDealAt: null },
      street,
      act: {
        position,
        verb: action.type as ActVerb,
        ...("to" in action ? { amount: action.to / 100 } : {}),
      },
      auto,
      text,
      events,
    });
    this.path += `${player}:${action.type};`;
  }

  /** The bots move until it's the player's turn or the hand is over. */
  answer() {
    while (!this.over && this.hand.toAct && this.hand.toAct !== HERO_ID) {
      const player = this.hand.toAct;
      const o = optionsOf(this.state, player);
      const profile = this.profiles[player];
      const held = this.deal.holds[this.position(player)];
      const view = tableView(this.state, player).hand;
      // The amounts aren't in the dice, so a dollar more or less doesn't change their mood, only
      // what they're facing.
      const random = seededRandom(hash(`${this.dice}|${this.path}`));
      const action = held && profile && view && decide({ view, log: this.log, profile, random });
      if (action) this.act(player, action, o);
      else this.act(player, { type: o.canCheck ? "check" : "fold" }, o, true);
    }
  }

  hero(action: Action) {
    if (this.over) throw new StackMoveError("That hand is over.");
    if (this.hand.toAct !== HERO_ID) throw new StackMoveError("It isn't your turn.");
    const o = optionsOf(this.state, HERO_ID);
    const before = {
      street: this.street,
      state: this.hand,
      log: [...this.log],
      action,
      pot: potOf(this.hand),
      toCall: o.toCall,
      raises: betsSince(this.log),
      text: "",
    };
    if ("to" in action && (action.to < o.minTo || action.to > o.maxTo) && o.canRaise)
      throw new StackMoveError(
        `${o.opening ? "Bet" : "Raise to"} between ${money(o.minTo / 100)} and ${money(o.maxTo / 100)}.`,
      );
    try {
      this.act(HERO_ID, action, o);
    } catch (error) {
      if (error instanceof DealerError || error instanceof TableError)
        throw new StackMoveError(error.message);
      throw error;
    }
    this.decisions.push({ ...before, text: this.frames.at(-1)?.text ?? "" });
  }
}

function betsSince(log: readonly LogEvent[]): number {
  let n = 0;
  for (const e of log) {
    if (e.type === "street" || e.type === "board") n = 0;
    else if (e.type === "bet" || e.type === "raise") n++;
  }
  return n;
}

/** A written act as the dealer's. */
function actionFor(verb: ActVerb, amount: number | undefined, o: BetOptions): Action {
  if (verb === "allin") {
    if (!o.canRaise || o.allInTo <= o.toCall) return { type: "call" };
    return { type: o.opening ? "bet" : "raise", to: o.allInTo };
  }
  if (verb === "bet" || verb === "raise") return { type: verb, to: cents(amount ?? 0) };
  return { type: verb as "fold" | "check" | "call" };
}

const PLACES: StackStreet[] = ["pre", "flop", "turn", "river"];
const FROM = { pre: 0, flop: 0, turn: 3, river: 4 };
const TO = { pre: 0, flop: 3, turn: 4, river: 5 };

function historyOf(frames: readonly SpotFrame[], board: Card[]): SpotStreet[] {
  return PLACES.filter((s) => s === "pre" || board.length >= TO[s]).map((street) => {
    const during = frames.filter((f) => f.street === street && f.act);
    const lines = during.filter((f) => !f.auto).map((f) => f.text);
    if (street === "pre" && !lines.length && during.length) lines.push("Folds to you");
    const last = during.at(-1) ?? frames.at(-1);
    const pot = (last?.view.hand?.potTotal ?? 0) / 100;
    return {
      street,
      cards: board.slice(FROM[street], TO[street]),
      lines: [...lines, `pot ${money(pot)}`],
      pot,
    };
  });
}

function overOf(hand: Hand): StackOver {
  const { spot } = hand.deal;
  const stack = (hand.state.seats.find((s) => s?.player === HERO_ID)?.stack ?? 0) / 100;
  const net = Number((stack - (spot.stack ?? 200)).toFixed(2));
  const awards = hand.log.flatMap((e) => (e.type === "award" ? [e] : []));
  const shown = hand.log.some((e) => e.type === "show");
  const mine = awards.filter((a) => a.player === HERO_ID);
  const main = awards.find((a) => a.pot === 0) ?? awards[0];
  const made = (name: string | null | undefined) => {
    if (!name) return "";
    const one = /^(pair|flush|straight|full house|royal)/i.test(name) ? "a " : "";
    return ` with ${one}${name.charAt(0).toLowerCase()}${name.slice(1)}`;
  };
  const amount = mine.reduce((sum, a) => sum + a.amount, 0) / 100;
  const split = mine.length > 0 && awards.some((a) => a.pot === 0 && a.player !== HERO_ID);
  const text = split
    ? `You split it and take ${money(amount)}`
    : mine.length
      ? `You win ${money(amount)}${made(mine[0]?.hand)}`
      : hand.hand.players[HERO_ID]?.folded
        ? "You folded"
        : `${main ? hand.position(main.player) : "They"} win${main ? "s" : ""} ${money((main?.amount ?? 0) / 100)}${made(main?.hand)}`;
  return { stack, net, text, shown };
}

/** Everything about a hand so far, hidden cards included. Never send this anywhere. */
export function runDeal({ deal, actions, dice }: StackPlay): StackRun {
  const hand = new Hand(deal, dice);
  hand.answer();
  for (const action of actions) {
    hand.hero(action);
    hand.answer();
  }
  const { spot } = deal;
  const state = hand.hand;
  const board = [...(state.boards[0] ?? [])];
  const seats = seatsFor(spot.players ?? 6);
  const player = (p: Position) => state.players[hand.id(p)];
  const live = seats.filter((p) => !player(p)?.folded);
  const view = hand.frames.at(-1)?.view ?? hand.opening.view;
  const o = hand.over ? null : optionsOf(hand.state, HERO_ID);
  const pot = potOf(state) / 100;
  const before = pot - seats.reduce((sum, p) => sum + (player(p)?.committed ?? 0), 0) / 100;
  const started = (p: Position) => ((player(p)?.stack ?? 0) + (player(p)?.committed ?? 0)) / 100;
  const effective = Math.min(
    started(spot.hero),
    Math.max(0, ...live.filter((p) => p !== spot.hero).map(started)),
  );
  const toCall = (o?.toCall ?? 0) / 100;
  const { street } = hand;
  return {
    played: {
      spot,
      street,
      frames: hand.frames,
      view,
      toAct: spot.hero,
      heroToAct: !hand.over,
      pot,
      toCall,
      price: toCall > 0 ? toCall / (pot + toCall) : null,
      uncalled: 0,
      stacks: Object.fromEntries(
        view.seats.flatMap((s) => (s ? [[hand.position(s.player), s.stack / 100]] : [])),
      ),
      live,
      effective,
      spr: street === "pre" ? null : effective / Math.max(1, before),
      board,
      heroCards: cards(spot.cards),
      players: hand.opening.players,
      history: historyOf(hand.frames, board),
      over: hand.over ? overOf(hand) : null,
    },
    decisions: hand.decisions,
    log: hand.log,
  };
}

/** The hand so far, as its player may see it. */
export function playDeal(play: StackPlay): StackPlayed {
  return runDeal(play).played;
}

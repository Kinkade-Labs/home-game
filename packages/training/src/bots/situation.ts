/**
 * What one player can see when it's their turn: worked out from the public log of the hand
 * (`LogEvent`, what everyone saw) and nothing else. It holds nobody's cards. A bot's decision and
 * the range someone has after a line both start here, so they can't disagree about what happened.
 */
import type { Card, HandView, LogEvent } from "@home-game/dealer";

/** 0 before the flop, 1 the flop, 2 the turn, 3 the river. */
export type StreetIndex = 0 | 1 | 2 | 3;
export const STREET_NAMES = ["pre", "flop", "turn", "river"] as const;

/** Where you act before the flop, by how many people act after you. */
export type SeatGroup = "early" | "middle" | "late" | "button" | "small" | "big";

/** What a player has done on one street, in order. */
export type Did = "check" | "call" | "bet" | "raise" | "limp";

export interface Situation {
  player: string;
  street: StreetIndex;
  board: Card[];
  /** The bet everyone had to match before anyone chose anything: the big blind, or the straddle. */
  bb: number;
  /** Dealt in. */
  players: number;
  /** Still in, besides you. */
  opponents: number;
  /** Of those, how many can still put money in. */
  opponentsWithChips: number;
  /** Still to act after you this round, if nobody raises. */
  behind: number;
  seat: SeatGroup;
  /** You act last of the people still betting. */
  inPosition: boolean;

  /** Everything in the middle, this round's bets included. */
  pot: number;
  /** In front of you this round. */
  committed: number;
  /** Behind. */
  stack: number;
  currentBet: number;
  toCall: number;
  canCheck: boolean;
  canRaise: boolean;
  minTo: number;
  maxTo: number;
  /** The most you can win or lose from here against whoever has the most, in chips behind you. */
  effective: number;
  /** `effective` over the pot, before you call. */
  spr: number;

  /** Bets and raises this round. Before the flop the blinds and straddles don't count. */
  raises: number;
  limpers: number;
  /** Callers since the last bet or raise. */
  callers: number;
  /** Who bet or raised last this round, and what they had to go up to. */
  aggressor: string | null;
  aggressorSeat: SeatGroup | null;
  /** That bet or raise was everything they had. */
  aggressorAllIn: boolean;
  /** The last bet or raise, as a share of the pot it was made into (after the call, for a raise). */
  betShare: number;

  /** Chips of theirs you couldn't match if you called: they come back, so they aren't in your price. */
  uncallable: number;

  /** What you've done, by street so far. */
  mine: Did[][];
  /** What the player you're facing has done (whoever bet, else whoever raised last). */
  theirs: Did[][];
  /** You made the last bet or raise on the street before. */
  initiative: boolean;
  /** Somebody still in did, and it wasn't you. */
  facesInitiative: boolean;
  /** Everybody checked the street before. */
  checkedThrough: boolean;
}

interface Seat {
  id: string;
  stack: number;
  committed: number;
  folded: boolean;
  allIn: boolean;
  did: Did[][];
}

/** Plays a hand's public log and says what each player was facing each time they chose something. */
export class HandLog {
  private seats: Seat[] = [];
  private street: StreetIndex = 0;
  private readonly boards: Card[][] = [];
  private pot = 0;
  private currentBet = 0;
  private bb = 0;
  private minBet = 0;
  private lastRaise = 0;
  private raises = 0;
  private limpers = 0;
  private callers = 0;
  private aggressor: string | null = null;
  private betShare = 0;
  private lastStreetAggressor: string | null = null;
  private quiet = false;
  private blindsPosted = false;
  /** Dealt with no preflop betting (a bomb pot). */
  private started = false;

  get board(): Card[] {
    return [...(this.boards[0] ?? [])];
  }

  get streetNow(): StreetIndex {
    return this.street;
  }

  apply(event: LogEvent): void {
    switch (event.type) {
      case "hand-start":
        this.seats = event.players.map((p) => ({
          id: p.player,
          stack: p.stack,
          committed: 0,
          folded: false,
          allIn: false,
          did: [[], [], [], []],
        }));
        this.started = true;
        break;
      case "post": {
        const seat = this.find(event.player);
        seat.stack -= event.amount;
        seat.allIn = event.allIn;
        this.pot += event.amount;
        if (event.blind === "ante") break;
        seat.committed += event.amount;
        this.currentBet = Math.max(this.currentBet, event.amount);
        if (event.blind === "big" || event.blind === "straddle") {
          this.bb = Math.max(this.bb, event.amount);
          this.lastRaise = this.bb;
          this.blindsPosted = true;
          if (event.blind === "big") this.minBet = event.amount;
        }
        break;
      }
      case "board": {
        const at = this.boards[event.board] ?? [];
        this.boards[event.board] = [...at, ...event.cards];
        if (event.board > 0) break;
        this.nextStreet((this.boards[0] as Card[]).length);
        break;
      }
      case "fold":
        this.find(event.player).folded = true;
        break;
      case "check":
        this.note(event.player, "check");
        break;
      case "call": {
        const seat = this.find(event.player);
        const limp = this.street === 0 && this.raises === 0;
        this.put(seat, event.amount, event.allIn);
        this.note(event.player, limp ? "limp" : "call");
        if (limp) this.limpers++;
        this.callers++;
        break;
      }
      case "bet":
      case "raise": {
        const seat = this.find(event.player);
        const add = event.to - seat.committed;
        const call = Math.max(0, this.currentBet - seat.committed);
        this.betShare = (add - call) / Math.max(1, this.pot + call);
        this.lastRaise = Math.max(this.lastRaise, event.to - this.currentBet);
        this.put(seat, add, event.allIn);
        this.currentBet = event.to;
        this.note(event.player, event.type);
        this.raises++;
        this.callers = 0;
        this.aggressor = event.player;
        break;
      }
      case "return": {
        const seat = this.find(event.player);
        seat.stack += event.amount;
        seat.committed -= event.amount;
        this.pot -= event.amount;
        if (seat.stack > 0) seat.allIn = false;
        break;
      }
      default:
        // Shown cards, awards and the rest tell us nothing we're allowed to use here.
        break;
    }
  }

  private find(id: string): Seat {
    const seat = this.seats.find((s) => s.id === id);
    if (!seat) throw new Error(`${id} isn't in this hand's log.`);
    return seat;
  }

  private put(seat: Seat, amount: number, allIn: boolean) {
    seat.stack -= amount;
    seat.committed += amount;
    seat.allIn = allIn;
    this.pot += amount;
  }

  private note(id: string, did: Did) {
    (this.find(id).did[this.street] as Did[]).push(did);
  }

  private nextStreet(cards: number) {
    const street = (cards >= 5 ? 3 : cards === 4 ? 2 : 1) as StreetIndex;
    if (street === this.street) return;
    this.quiet = this.street > 0 && this.raises === 0;
    this.lastStreetAggressor = this.aggressor;
    this.street = street;
    for (const seat of this.seats) seat.committed = 0;
    this.currentBet = 0;
    this.lastRaise = this.minBet;
    this.raises = 0;
    this.callers = 0;
    this.aggressor = null;
    this.betShare = 0;
  }

  /** What `player` faces now, as if it's their turn. */
  situation(player: string): Situation {
    if (!this.started) throw new Error("The log needs the hand from its start.");
    const n = this.seats.length;
    const me = this.find(player);
    const at = this.seats.indexOf(me);
    const others = this.seats.filter((s) => s !== me && !s.folded);
    const chips = others.filter((s) => !s.allIn);
    const toCall = Math.max(0, Math.min(this.currentBet - me.committed, me.stack));
    const allInTo = me.committed + me.stack;
    // Order after the flop: left of the button first, the button (index 0) last.
    const order = (i: number) => (i === 0 ? n : i);
    const inPosition = chips.every((s) => order(this.seats.indexOf(s)) < order(at));
    const biggest = Math.max(0, ...others.map((s) => s.committed + s.stack));
    const effective = Math.max(0, Math.min(me.stack, biggest - me.committed));
    const facing =
      this.aggressor && this.aggressor !== player ? this.aggressor : this.lastStreetAggressor;
    const facingSeat = facing && facing !== player ? this.seats.find((s) => s.id === facing) : null;
    const unit = this.bb || this.minBet || 1;
    const minTo = Math.min(allInTo, this.currentBet + Math.max(this.lastRaise, unit));
    const previous = this.lastStreetAggressor;
    return {
      player,
      street: this.street,
      board: this.board,
      bb: unit,
      players: n,
      opponents: others.length,
      opponentsWithChips: chips.length,
      behind: this.behind(at),
      seat: this.seatOf(at),
      inPosition,
      pot: this.pot,
      committed: me.committed,
      stack: me.stack,
      currentBet: this.currentBet,
      toCall,
      canCheck: me.committed >= this.currentBet,
      canRaise: chips.length > 0 && me.stack > toCall,
      minTo,
      maxTo: allInTo,
      effective,
      spr: effective / Math.max(1, this.pot),
      raises: this.raises,
      limpers: this.limpers,
      callers: this.callers,
      aggressor: this.aggressor,
      aggressorSeat: this.aggressor
        ? this.seatOf(this.seats.findIndex((s) => s.id === this.aggressor))
        : null,
      aggressorAllIn: this.seats.some((s) => s.id === this.aggressor && s.allIn),
      betShare: this.betShare,
      uncallable: Math.max(0, this.currentBet - me.committed - toCall),
      mine: me.did.slice(0, this.street + 1).map((d) => [...d]),
      theirs: (facingSeat?.did ?? [[], [], [], []]).slice(0, this.street + 1).map((d) => [...d]),
      initiative: previous === player,
      facesInitiative:
        previous !== null && previous !== player && !this.find(previous).folded && !this.quiet,
      checkedThrough: this.quiet,
    };
  }

  /** How many seats act after this one in the first round, blinds included. */
  private behind(at: number): number {
    const n = this.seats.length;
    if (n === 2) return at === 0 ? 1 : 0;
    // Index 0 is the button, 1 the small blind, 2 the big blind, 3 the first to act.
    if (at === 2) return 0;
    if (at === 1) return 1;
    return at === 0 ? 2 : n - at + 2;
  }

  private seatOf(at: number): SeatGroup {
    const n = this.seats.length;
    if (!this.blindsPosted) return at === 0 ? "button" : "middle";
    if (n === 2) return at === 0 ? "button" : "big";
    const behind = this.behind(at);
    if (behind === 0) return "big";
    if (behind === 1) return "small";
    if (behind === 2) return "button";
    if (behind === 3) return "late";
    return behind <= 5 ? "middle" : "early";
  }
}

/** One choice someone made, with what they were facing. */
export interface Decision {
  situation: Situation;
  did: "fold" | "check" | "call" | "bet" | "raise";
  /** What they made it, for a bet or a raise: their total this round. */
  to?: number;
}

/** Everything one player chose in a hand, in order. */
export function decisionsOf(log: readonly LogEvent[], player: string): Decision[] {
  const hand = new HandLog();
  const out: Decision[] = [];
  for (const event of log) {
    if (
      event.type === "fold" ||
      event.type === "check" ||
      event.type === "call" ||
      event.type === "bet" ||
      event.type === "raise"
    ) {
      if (event.player === player) {
        out.push({
          situation: hand.situation(player),
          did: event.type,
          ...("to" in event ? { to: event.to } : {}),
        });
      }
    }
    hand.apply(event);
  }
  return out;
}

/** What the player to act is facing: the log's story with the dealer's own limits on it. */
export function situationOf(view: HandView, log: readonly LogEvent[]): Situation {
  const options = view.options;
  const you = view.you?.id;
  if (!you || options?.kind !== "bet") throw new Error("It isn't this player's bet.");
  const hand = new HandLog();
  for (const event of log) hand.apply(event);
  const s = hand.situation(you);
  return {
    ...s,
    canCheck: options.canCheck,
    toCall: options.toCall,
    canRaise: options.canRaise,
    minTo: options.minTo,
    maxTo: options.maxTo,
    pot: view.potTotal,
  };
}

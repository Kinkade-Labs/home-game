/**
 * Plays a `Spot` out at the real table (the dealer's own `openTable`, `wake` and `apply`), so the
 * legal moves, the pots and the stacks are the dealer's. A line that couldn't happen throws a
 * `SpotError` that says where and why. Money goes in and comes out in dollars; the `TableView`s
 * are in cents, as everywhere else.
 */
import {
  type Action,
  apply,
  type Card,
  cards,
  defaultSettings,
  freshDeck,
  type LogEvent,
  type Options,
  openTable,
  practice,
  type Random,
  type TableState,
  type TableView,
  tableView,
  wake,
} from "@home-game/dealer";
import type { Question } from "../content/types";
import { PLAYERS } from "../players";
import {
  actText,
  hasStreet,
  type SpotAct,
  SpotError,
  STREETS,
  type Street,
  streetActs,
  streetCards,
} from "./line";
import { blindsAt, seatsFor } from "./positions";
import type { PlayerType, Position, Spot, SpotAt, SpotPoint, Tendency } from "./types";
import { money, sizeWords } from "./words";

export { type ActVerb, type SpotAct, SpotError, type Street } from "./line";

/** The player as `Felt` and the seat cards want them (protocol's `PublicPlayer`), and their bucket. */
export interface SpotPublicPlayer {
  username: string;
  displayName: string;
  name: string;
  venmo: string;
  avatar: "shark" | "fish" | "cowboy" | "robot" | "ghost" | "fox" | "tophat" | "octopus" | "alien";
  position: Position;
  hero: boolean;
  type: PlayerType;
  tendencies: Tendency[];
  notes?: string;
}

/** The table after one act. The first is before the deal, the second the blinds and your cards. */
export interface SpotFrame {
  view: TableView;
  /** The street the act was on. When it closed the street, `view` already has the next card. */
  street: Street;
  /** Null for the first two frames. */
  act: SpotAct | null;
  /** A fold (or the big blind's check) the line left out: hurry past it. */
  auto: boolean;
  /** "BB calls $8" */
  text: string;
  /** What the dealer logged for this step, for the table's own animations. Public events only. */
  events: LogEvent[];
}

export interface SpotStreet {
  street: Street;
  /** The cards this street brought. */
  cards: Card[];
  /** "You raise to $10", "BB calls", "pot $21". Joined with " · " they read as one line. */
  lines: string[];
  /** The pot when the street ended, or now, in dollars. */
  pot: number;
}

export interface PlayedSpot {
  spot: Spot;
  street: Street;
  frames: SpotFrame[];
  /** The last frame's: what the hero sees at the decision. */
  view: TableView;
  /** Whose turn it is. Null when it stopped on the act that ended a street (`closed`). */
  toAct: Position | null;
  heroToAct: boolean;
  /** The betting on this street is over and the next card isn't out: nobody has anything to do. */
  closed?: true;
  /** Everything in the middle, this street's bets included. Dollars, like the rest here. */
  pot: number;
  /** What the player to act must add to call; 0 when they can check. */
  toCall: number;
  /** The equity a call needs: toCall ÷ the pot they'd be playing for. Null with nothing to call. */
  price: number | null;
  /** Chips in the pot past what the player to act could match, which would go back: 0 mostly. */
  uncalled: number;
  /** Behind, now, by seat (folded seats too). */
  stacks: Partial<Record<Position, number>>;
  /** Seats still in the hand. */
  live: Position[];
  /** What you and the deepest player still in can play for, from the start of this street. */
  effective: number;
  /** `effective` ÷ the pot when this street began. Null before the flop. */
  spr: number | null;
  board: Card[];
  heroCards: Card[];
  /** By player id: "you", "seat:BB". */
  players: Record<string, SpotPublicPlayer>;
  history: SpotStreet[];
}

export const HERO_ID = "you";
export const seatId = (position: Position, hero: Position): string =>
  position === hero ? HERO_ID : `seat:${position}`;

const AVATARS: Record<PlayerType, SpotPublicPlayer["avatar"]> = {
  nit: "tophat",
  reg: "shark",
  rec: "cowboy",
  station: "octopus",
  whale: "fish",
  maniac: "alien",
  unknown: "ghost",
};

/** What happens after a street's betting is over: none of it is said when the hand stops there. */
const AFTER_STREET = new Set(["board", "street", "show", "award", "hand-end", "runs", "muck"]);

const DEFAULT = { players: 6, blinds: [1, 2] as [number, number], stack: 200 };
const NOW = 0;
const cents = (dollars: number) => Math.round(dollars * 100);

/** Every card the spot names, checked: none twice, the right number for each street. */
function spotCards(spot: Spot): { hero: Card[]; board: Card[] } {
  const read = (text: string, count: number, street: Street | null, what: string): Card[] => {
    let out: Card[];
    try {
      out = cards(text);
    } catch (error) {
      throw new SpotError(spot.id, street, `${what}: ${(error as Error).message}`);
    }
    if (out.length !== count) {
      throw new SpotError(
        spot.id,
        street,
        `${what} should be ${count} card${count > 1 ? "s" : ""}, not "${text}"`,
      );
    }
    return out;
  };
  const seen = new Map<Card, string>();
  const claim = (list: Card[], street: Street | null, where: string) => {
    for (const c of list) {
      const before = seen.get(c);
      if (before) throw new SpotError(spot.id, street, `${c} is ${where} and ${before}`);
      seen.set(c, where);
    }
  };
  const hero = read(spot.cards, 2, null, "your cards");
  claim(hero, null, "in your hand");
  const board: Card[] = [];
  for (const [i, street] of STREETS.entries()) {
    if (street === "pre" || !hasStreet(spot.line, street)) continue;
    const before = STREETS[i - 1] as Street;
    if (!hasStreet(spot.line, before)) {
      throw new SpotError(spot.id, street, `there's a ${street} but no ${before}`);
    }
    const dealt = read(
      streetCards(spot.line, street),
      street === "flop" ? 3 : 1,
      street,
      `the ${street}`,
    );
    claim(dealt, street, `on the ${street}`);
    board.push(...dealt);
  }
  return { hero, board };
}

function publicPlayers(spot: Spot, seats: Position[]): Record<string, SpotPublicPlayer> {
  return Object.fromEntries(
    seats.map((position) => {
      const id = seatId(position, spot.hero);
      const hero = id === HERO_ID;
      const villain = hero ? undefined : spot.villains[position];
      const type = villain?.type ?? "unknown";
      const name = hero
        ? "You"
        : type === "unknown"
          ? position
          : `${PLAYERS[type].name} · ${position}`;
      return [
        id,
        {
          username: id,
          displayName: name,
          name,
          venmo: "",
          avatar: hero ? "fox" : AVATARS[type],
          position,
          hero,
          type,
          tendencies: [...(villain?.tendencies ?? [])],
          ...(villain?.notes ? { notes: villain.notes } : {}),
        } satisfies SpotPublicPlayer,
      ];
    }),
  );
}

type BetOptions = Extract<Options, { kind: "bet" }>;

/** One hand being played: the table's state and what's been seen so far. */
class Playing {
  state: TableState;
  frames: SpotFrame[] = [];
  readonly seats: Position[];
  readonly random: Random;
  readonly board: Card[];
  /** Stopped on the act that ended this street, with what everyone had put in on it. */
  closed: { street: Street; committed: Record<string, number> } | null = null;

  constructor(
    readonly spot: Spot,
    straddles: number,
  ) {
    const players = spot.players ?? DEFAULT.players;
    const fail = (why: string): never => {
      throw new SpotError(spot.id, null, why);
    };
    if (!Number.isInteger(players) || players < 2 || players > 9) {
      fail(`a table has 2 to 9 players, not ${players}`);
    }
    this.seats = seatsFor(players);
    const seated = `${players}-handed the seats are ${this.seats.join(" ")}`;
    if (!this.seats.includes(spot.hero)) fail(`nobody sits in ${spot.hero}: ${seated}`);
    for (const seat of Object.keys(spot.villains) as Position[]) {
      if (seat === spot.hero) fail(`${seat} is both you and a villain`);
      if (!this.seats.includes(seat)) fail(`nobody sits in ${seat}: ${seated}`);
    }
    const [small, big] = spot.blinds ?? DEFAULT.blinds;
    const stacks = this.seats.map((seat) => {
      const own = seat === spot.hero ? undefined : spot.villains[seat]?.stack;
      const stack = cents(own ?? spot.stack ?? DEFAULT.stack);
      if (!(stack > 0)) fail(`${seat} needs chips`);
      return stack;
    });
    const ante = spot.bombPot;
    if (ante !== undefined) {
      if (!(ante > 0)) fail("a bomb pot needs an ante in dollars, like bombPot: 5");
      if (stacks.some((stack) => stack <= cents(ante))) {
        fail(`everyone needs more than the ${money(ante)} ante`);
      }
      if (spot.line.pre.trim()) {
        fail("a bomb pot has no betting before the flop: leave line.pre empty");
      }
      if (!spot.line.flop) fail("a bomb pot starts on the flop: write one");
    }
    const named = spotCards(spot);
    this.board = named.board;
    // Everyone else gets whatever's left. Nothing outside this class ever sees these.
    const rest = freshDeck().filter((c) => !named.hero.includes(c) && !named.board.includes(c));
    const holes: Record<string, string> = {};
    this.seats.forEach((seat, i) => {
      const id = seatId(seat, spot.hero);
      holes[id] = id === HERO_ID ? named.hero.join(" ") : rest.slice(i * 2, i * 2 + 2).join(" ");
    });
    this.random = practice.stackedRandom(
      practice.dealing(
        Object.keys(holes),
        Object.keys(holes)[0] as string,
        holes,
        named.board.join(" "),
      ),
    );
    const settings = defaultSettings({
      seats: players,
      stakes: { smallBlind: cents(small), bigBlind: cents(big), ante: 0 },
      buyIn: { min: Math.min(...stacks), max: Math.max(...stacks) },
      straddles: Math.min(3, straddles) as 0 | 1 | 2 | 3,
      runItTwice: "off",
      sideGames: [],
      repeatingBombPots: [],
      // Every hand is one: the dealer's own modifier (rules/modifiers.ts) takes the antes.
      ...(ante === undefined
        ? {}
        : {
            game: {
              mode: "fixed" as const,
              gameType: "nlhe",
              bomb: { boards: 1, ante: cents(ante) },
            },
          }),
    });
    this.state = openTable(spot.id, "Training", HERO_ID, settings).state;
    this.seats.forEach((seat, i) => {
      const player = seatId(seat, spot.hero);
      this.state = apply(
        this.state,
        { type: "sit", player, seat: i, buyIn: stacks[i] as number },
        this.ctx,
      ).state;
    });
  }

  get ctx() {
    return { now: NOW, random: this.random };
  }

  get hand() {
    const hand = this.state.hand;
    if (!hand) throw new Error("No hand has been dealt.");
    return hand;
  }

  /** The street being played, by the cards out. */
  get street(): Street {
    const out = this.hand.boards[0]?.length ?? 0;
    return out === 0 ? "pre" : out === 3 ? "flop" : out === 4 ? "turn" : "river";
  }

  get over(): boolean {
    return this.hand.phase === "done" || this.hand.runout;
  }

  get toAct(): Position | null {
    const id = this.hand.toAct;
    return id === null ? null : this.positionOf(id);
  }

  positionOf(id: string): Position {
    return id === HERO_ID ? this.spot.hero : (id.slice("seat:".length) as Position);
  }

  name(position: Position): string {
    return position === this.spot.hero ? "You" : position;
  }

  /** What the player to act may do, asked as them. */
  options(): BetOptions {
    const id = this.hand.toAct;
    const opts = id ? tableView(this.state, id).hand?.options : null;
    if (opts?.kind !== "bet") throw new Error("Nobody is betting.");
    return opts;
  }

  view(): TableView {
    // No clock: a lesson waits for you.
    return { ...tableView(this.state, HERO_ID), deadline: null, nextDealAt: null };
  }

  frame(street: Street, act: SpotAct | null, auto: boolean, text: string, events: LogEvent[]) {
    this.frames.push({ view: this.view(), street, act, auto, text, events });
  }

  /** Deals: a frame before it, then the blinds (and your cards, unless a straddle's still to come). */
  deal() {
    const [small, big] = this.spot.blinds ?? DEFAULT.blinds;
    const ante = this.spot.bombPot;
    const opens = ante === undefined ? `${money(small)}/${money(big)}` : `${money(ante)} bomb pot`;
    this.frame("pre", null, true, opens, []);
    const out = wake(this.state, this.ctx);
    this.state = out.state;
    if (ante !== undefined) {
      this.frame("pre", null, true, `Everyone antes ${money(ante)}`, out.events);
      return;
    }
    const blinds = `Blinds ${money(small)} and ${money(big)}`;
    this.frame(
      "pre",
      null,
      true,
      this.hand.phase === "straddle" ? blinds : `${blinds}, cards out`,
      out.events,
    );
  }

  private send(act: SpotAct, action: Action, auto: boolean, text: string) {
    const street = this.street;
    const player = seatId(act.position, this.spot.hero);
    let out: ReturnType<typeof apply>;
    try {
      out = apply(this.state, { type: "act", player, action }, this.ctx);
    } catch (error) {
      throw new SpotError(this.spot.id, street, (error as Error).message, actText(act));
    }
    this.state = out.state;
    this.frame(street, act, auto, text, out.events);
  }

  /**
   * Stops on the act just played, which ended `street`: the chips go in the middle and nothing
   * after it happens. The dealer has already gone on (the next card, or everyone's hands in an
   * all-in), so the table is drawn from before the act, with only the act added.
   */
  close(street: Street) {
    const last = this.frames.at(-1);
    const view = this.frames.at(-2)?.view;
    if (!last?.act || !view?.hand) throw new Error("Nothing has been played.");
    if (street === "river" || this.live.length < 2) {
      throw new SpotError(
        this.spot.id,
        street,
        `stop at the decision: ${whyOver(this)}`,
        actText(last.act),
      );
    }
    const events = last.events.slice(
      0,
      Math.max(
        1,
        last.events.findIndex((e) => AFTER_STREET.has(e.type)),
      ),
    );
    const { hand } = view;
    const seats = hand.seats.map((s) => {
      const out = { ...s };
      for (const e of events) {
        if (!("player" in e) || e.player !== s.id) continue;
        if (e.type === "fold") out.folded = true;
        if (e.type === "call" || e.type === "return") {
          const paid = e.type === "call" ? e.amount : -e.amount;
          out.stack -= paid;
          out.committed += paid;
          out.allIn = out.stack === 0;
        }
      }
      return out;
    });
    const before = hand.potTotal - hand.seats.reduce((sum, s) => sum + s.committed, 0);
    const pot = before + seats.reduce((sum, s) => sum + s.committed, 0);
    this.closed = { street, committed: Object.fromEntries(seats.map((s) => [s.id, s.committed])) };
    const { wager: _, ...rest } = hand;
    this.frames.splice(-1, 1, {
      ...last,
      events,
      view: {
        ...view,
        hand: {
          ...rest,
          toAct: null,
          options: null,
          currentBet: 0,
          pot,
          potTotal: pot,
          seats: seats.map((s) => ({ ...s, committed: 0 })),
        },
      },
    });
  }

  /** Still in the hand. */
  get live(): Position[] {
    return this.seats.filter((p) => !this.hand.players[seatId(p, this.spot.hero)]?.folded);
  }

  straddle(act: SpotAct) {
    const fail = (why: string): never => {
      throw new SpotError(this.spot.id, "pre", why, actText(act));
    };
    const offer = this.hand.phase === "straddle" ? this.hand.toAct : null;
    if (!offer) {
      return fail(
        this.seats.length < 3
          ? "straddling takes three players or more"
          : "there's no straddle left to post (three at most, stacks to cover it, never past the button)",
      );
    }
    const turn = this.positionOf(offer);
    if (turn !== act.position) {
      fail(`only ${turn} can straddle here: the seat left of the big blind first, then the next`);
    }
    const opts = tableView(this.state, offer).hand?.options;
    const amount = opts?.kind === "straddle" ? opts.amount / 100 : 0;
    const text = act.position === this.spot.hero ? "You straddle" : `${act.position} straddles`;
    this.send(act, { type: "straddle" }, false, `${text} to ${money(amount)}`);
  }

  /** The act the line left out: the big blind's (or straddler's) check, otherwise a fold. */
  auto(position: Position) {
    const canCheck = this.options().canCheck;
    const you = position === this.spot.hero;
    if (!canCheck && you) {
      throw new SpotError(
        this.spot.id,
        this.street,
        `it's your turn (${position}): write what you do, or stop the line here`,
      );
    }
    this.send(
      { position, verb: canCheck ? "check" : "fold" },
      { type: canCheck ? "check" : "fold" },
      true,
      canCheck ? (you ? "You check" : `${position} checks`) : `${position} folds`,
    );
  }

  /** Plays one written act, or says why it can't happen. */
  play(act: SpotAct) {
    const { position, verb } = act;
    const opts = this.options();
    const hand = this.hand;
    const you = position === this.spot.hero;
    const who = you ? "you" : position;
    const fail = (why: string): never => {
      throw new SpotError(this.spot.id, this.street, why, actText(act));
    };
    const facing = `facing ${money(hand.currentBet / 100)}`;
    const has = money(opts.allInTo / 100);
    const say = (yours: string, theirs: string) => (you ? `You ${yours}` : `${position} ${theirs}`);
    switch (verb) {
      case "straddle":
        return fail("a straddle comes before anything else");
      case "fold":
        if (opts.canCheck) fail(`${who} can check for free: write check`);
        return this.send(act, { type: "fold" }, false, say("fold", "folds"));
      case "check":
        if (!opts.canCheck) fail(`${who} can't check: ${facing}`);
        return this.send(act, { type: "check" }, false, say("check", "checks"));
      case "call": {
        if (opts.canCheck) fail(`there's nothing for ${who} to call: write check`);
        const allIn = opts.toCall >= opts.allInTo - committed(this.state, position, this.spot.hero);
        const limp = this.street === "pre" && hand.wager?.kind === "blind" && !allIn;
        const small = position === blindsAt(this.seats.length).small;
        const text = allIn
          ? `${say("call", "calls")} all in for ${has}`
          : limp
            ? small
              ? say("complete", "completes")
              : say("limp", "limps")
            : say("call", "calls");
        return this.send(act, { type: "call" }, false, text);
      }
      case "allin": {
        const text = `${you ? "You're" : `${position} is`} all in for ${has}`;
        if (opts.allInTo <= hand.currentBet) return this.send(act, { type: "call" }, false, text);
        if (!opts.canRaise) fail(`${who} can't raise all in here, only call: write call`);
        return this.send(act, { type: "raise", to: opts.allInTo }, false, text);
      }
      case "bet":
      case "raise": {
        const amount = act.amount ?? 0;
        const to = cents(amount);
        if (verb === "bet" && !opts.opening) {
          fail(`${who} can't bet: ${facing}. Write raise and their total for the street`);
        }
        if (verb === "raise" && opts.opening) fail(`there's no bet to raise: write bet ${amount}`);
        if (!opts.canRaise) fail(`${who} can't raise here, only call or fold`);
        if (to > opts.maxTo) fail(`${who} ${you ? "have" : "has"} only ${has}: write allin`);
        if (to < opts.minTo) {
          fail(
            `the smallest ${verb} here is ${money(opts.minTo / 100)} (the number is their total for the street)`,
          );
        }
        const allIn = to === opts.allInTo;
        const end = allIn ? ", all in" : "";
        if (verb === "bet") {
          const share = to / potOf(this.state);
          return this.send(
            act,
            { type: "bet", to },
            false,
            `${say("bet", "bets")} ${money(amount)} (${sizeWords(share)})${end}`,
          );
        }
        return this.send(
          act,
          { type: "raise", to },
          false,
          `${say("raise", "raises")} to ${money(amount)}${end}`,
        );
      }
    }
  }
}

function committed(state: TableState, position: Position, hero: Position): number {
  return state.hand?.players[seatId(position, hero)]?.committed ?? 0;
}

function potOf(state: TableState): number {
  return Object.values(state.hand?.players ?? {}).reduce((sum, p) => sum + p.total, 0);
}

/**
 * Deals the spot at the real table and plays its line to the decision (or to `at`). Preflop,
 * anyone the line skips folds (the big blind checks its option); after the flop every act must be
 * there. Stopped on the act that ends a street, the next card stays in the deck and it's nobody's
 * turn (`closed`). Throws `SpotError` for a line that couldn't happen, and for one that runs past the last
 * decision: a finished hand has nothing to ask, and would turn over cards nobody named.
 */
export function playSpot({ spot, at }: SpotAt): PlayedSpot {
  const lines = Object.fromEntries(STREETS.map((s) => [s, streetActs(spot, s)])) as Record<
    Street,
    SpotAct[]
  >;
  checkPoint(spot, lines, at);
  const straddles = lines.pre.findIndex((a) => a.verb !== "straddle");
  const posted = straddles < 0 ? lines.pre.length : straddles;
  const table = new Playing(spot, posted);
  table.deal();
  for (const act of lines.pre.slice(0, posted)) table.straddle(act);

  for (const [i, street] of STREETS.entries()) {
    if (!hasStreet(spot.line, street)) break;
    const acts = lines[street];
    const here = at?.street === street;
    const stop = here ? Math.max(at.acts, street === "pre" ? posted : 0) : acts.length;
    for (let n = street === "pre" ? posted : 0; n < stop; n++) {
      const act = acts[n] as SpotAct;
      reach(table, act, lines, street, n);
      table.play(act);
    }
    const next = STREETS[i + 1];
    if (here && stop === acts.length && ends(table, street, lines, next)) {
      table.close(street);
      break;
    }
    const more = next !== undefined && hasStreet(spot.line, next);
    if (stop < acts.length) {
      reach(table, acts[stop] as SpotAct, lines, street, stop);
      break;
    }
    if (more) {
      finishStreet(table, street, next, lines);
      if (here) break;
      continue;
    }
    checkOpen(table, street, acts.at(-1));
    if (street === "pre") toDecision(table);
  }
  return summary(table);
}

/**
 * Whether the street is over after the last act written for it. Before the flop, with a flop to
 * come, everyone nobody wrote down folds first, as they would on the way there.
 */
function ends(
  table: Playing,
  street: Street,
  lines: Record<Street, SpotAct[]>,
  next: Street | undefined,
): boolean {
  if (street === "pre" && next && hasStreet(table.spot.line, next)) {
    while (!table.over && table.street === "pre" && lines.pre.length) {
      const turn = table.toAct as Position;
      mustNotReturn(table, turn, lines);
      table.auto(turn);
    }
  }
  return table.frames.at(-1)?.act != null && (table.over || table.street !== street);
}

function checkPoint(spot: Spot, lines: Record<Street, SpotAct[]>, at: SpotPoint | undefined) {
  if (!at) return;
  if (!hasStreet(spot.line, at.street)) {
    throw new SpotError(
      spot.id,
      at.street,
      `stop at the ${at.street}? The line has no ${at.street}`,
    );
  }
  const count = lines[at.street].length;
  if (!Number.isInteger(at.acts) || at.acts < 0 || at.acts > count) {
    throw new SpotError(spot.id, at.street, `stop after ${at.acts} acts? There are ${count}`);
  }
}

/** Gets to the player whose act is next: preflop folds everyone between; later, it must be them. */
function reach(
  table: Playing,
  act: SpotAct,
  lines: Record<Street, SpotAct[]>,
  street: Street,
  index: number,
) {
  const { spot } = table;
  const fail = (why: string): never => {
    throw new SpotError(spot.id, street, why, actText(act));
  };
  const seat = act.position;
  if (!table.seats.includes(seat)) {
    fail(
      `nobody sits in ${seat}: ${table.seats.length}-handed the seats are ${table.seats.join(" ")}`,
    );
  }
  const player = () => table.hand.players[seatId(seat, spot.hero)];
  for (;;) {
    if (table.over) fail("the hand is already over");
    if (player()?.folded) fail(`${seat} has already folded`);
    if (player()?.allIn) fail(`${seat} is already all in`);
    if (table.street !== street) fail(`the ${streetName(street)} betting is already finished`);
    const turn = table.toAct as Position;
    if (turn === seat) return;
    if (street !== "pre") fail(`it's ${turn}'s turn, not ${seat}'s: write what ${turn} does first`);
    const later = lines.pre.slice(index).some((a) => a.position === turn);
    if (later) fail(`${turn} acts before ${seat}: write ${turn}'s act first`);
    mustNotReturn(table, turn, lines);
    table.auto(turn);
  }
}

/** Someone about to be folded preflop who turns up on a later street was left out by mistake. */
function mustNotReturn(table: Playing, turn: Position, lines: Record<Street, SpotAct[]>) {
  if (table.options().canCheck) return;
  const back = (["flop", "turn", "river"] as const).find((s) =>
    lines[s].some((a) => a.position === turn),
  );
  if (back) {
    throw new SpotError(
      table.spot.id,
      "pre",
      `${turn} plays the ${back} but never called before the flop`,
    );
  }
}

/** Closes a street that has another after it in the line. */
function finishStreet(
  table: Playing,
  street: Street,
  next: Street,
  lines: Record<Street, SpotAct[]>,
) {
  while (!table.over && table.street === street) {
    const turn = table.toAct as Position;
    if (street !== "pre") {
      throw new SpotError(
        table.spot.id,
        street,
        `the line goes on to the ${next}, but it's still ${turn}'s turn on the ${street}`,
      );
    }
    mustNotReturn(table, turn, lines);
    table.auto(turn);
  }
  if (table.over) {
    throw new SpotError(table.spot.id, next, `there's no ${next} to play: ${whyOver(table)}`);
  }
}

/** The line's last street must still have someone to act on it. */
function checkOpen(table: Playing, street: Street, last: SpotAct | undefined) {
  const end = last ? actText(last) : undefined;
  if (table.over) {
    throw new SpotError(table.spot.id, street, `stop at the decision: ${whyOver(table)}`, end);
  }
  if (table.street !== street) {
    throw new SpotError(
      table.spot.id,
      street,
      `that finishes the ${streetName(street)} betting: add the ${table.street}, or stop before it`,
      end,
    );
  }
}

const streetName = (street: Street) => (street === "pre" ? "preflop" : street);

function whyOver(table: Playing): string {
  const live = table.hand.order.filter((id) => !table.hand.players[id]?.folded);
  if (live.length === 1) return `everyone but ${table.positionOf(live[0] as string)} has folded`;
  if (table.hand.runout) return "everyone left is all in, so there's nothing to decide";
  return "the river betting is finished";
}

/**
 * The end of a preflop line: folds round to you if you still have to act. If you don't, to the
 * first villain you've named, or not at all.
 */
function toDecision(table: Playing) {
  const { state, frames } = table;
  const walk = (stop: (p: Position) => boolean): boolean => {
    table.state = state;
    table.frames = [...frames];
    while (!table.over && table.street === "pre") {
      const turn = table.toAct as Position;
      if (stop(turn)) return true;
      if (turn === table.spot.hero) break;
      table.auto(turn);
    }
    table.state = state;
    table.frames = frames;
    return false;
  };
  if (walk((p) => p === table.spot.hero)) return;
  walk((p) => p in table.spot.villains);
}

/** The hand as it stands when it stopped on the act that ended a street. */
function closedSummary(table: Playing, closed: NonNullable<Playing["closed"]>): PlayedSpot {
  const { spot, frames, seats } = table;
  const { street, committed } = closed;
  const view = (frames.at(-1) as SpotFrame).view;
  const hand = view.hand as NonNullable<TableView["hand"]>;
  const seat = (p: Position) => {
    const id = seatId(p, spot.hero);
    const found = hand.seats.find((s) => s.id === id);
    if (!found) throw new Error(`${p} isn't in the hand.`);
    return { ...found, put: committed[id] ?? 0 };
  };
  const live = seats.filter((p) => !seat(p).folded);
  const started = (p: Position) => seat(p).stack + seat(p).put;
  const others = live.filter((p) => p !== spot.hero).map(started);
  const effective = Math.min(started(spot.hero), Math.max(0, ...others));
  const before = hand.potTotal - seats.reduce((sum, p) => sum + seat(p).put, 0);
  const board = [...(hand.boards[0] ?? [])];
  return {
    spot,
    street,
    frames,
    view,
    toAct: null,
    heroToAct: false,
    closed: true,
    pot: hand.potTotal / 100,
    toCall: 0,
    price: null,
    uncalled: 0,
    stacks: Object.fromEntries(seats.map((p) => [p, seat(p).stack / 100])),
    live,
    effective: effective / 100,
    spr: street === "pre" || before <= 0 ? null : effective / before,
    board,
    heroCards: [...(hand.you?.cards ?? [])],
    players: publicPlayers(spot, seats),
    history: historyOf(spot, frames, street, board),
  };
}

function summary(table: Playing): PlayedSpot {
  if (table.closed) return closedSummary(table, table.closed);
  const { spot, frames, seats } = table;
  const view = table.view();
  const hand = table.hand;
  const street = table.street;
  const player = (p: Position) => {
    const found = hand.players[seatId(p, spot.hero)];
    if (!found) throw new Error(`${p} isn't in the hand.`);
    return found;
  };
  const toAct = table.toAct as Position;
  const live = seats.filter((p) => !player(p).folded);
  // From the start of the street: what's behind plus what they've put in on it.
  const started = (p: Position) =>
    player(p).stack + (street === "pre" ? player(p).total : player(p).committed);
  const others = live.filter((p) => p !== spot.hero).map(started);
  const effective = Math.min(started(spot.hero), Math.max(0, ...others));
  const pot = potOf(table.state);
  const before = pot - seats.reduce((sum, p) => sum + player(p).committed, 0);
  const actor = player(toAct);
  const { toCall } = table.options();
  // Chips past what the caller can match come back to whoever bet them: they aren't in the price.
  const inFor = actor.total + toCall;
  const playedFor =
    seats.reduce((sum, p) => sum + (p === toAct ? 0 : Math.min(player(p).total, inFor)), 0) + inFor;
  return {
    spot,
    street,
    frames,
    view,
    toAct,
    heroToAct: toAct === spot.hero,
    pot: pot / 100,
    toCall: toCall / 100,
    price: toCall > 0 ? toCall / playedFor : null,
    uncalled: Math.max(0, pot + toCall - playedFor) / 100,
    stacks: Object.fromEntries(seats.map((p) => [p, player(p).stack / 100])),
    live,
    effective: effective / 100,
    spr: street === "pre" ? null : effective / before,
    board: [...(hand.boards[0] ?? [])],
    heroCards: [...player(spot.hero).hole],
    players: publicPlayers(spot, seats),
    history: historyOf(spot, frames, street, [...(hand.boards[0] ?? [])]),
  };
}

function historyOf(spot: Spot, frames: SpotFrame[], now: Street, board: Card[]): SpotStreet[] {
  return STREETS.slice(0, STREETS.indexOf(now) + 1).map((street) => {
    const during = frames.filter((f) => f.street === street && f.act);
    const lines = during.filter((f) => !f.auto).map((f) => f.text);
    if (street === "pre" && spot.bombPot !== undefined)
      lines.push(`Everyone antes ${money(spot.bombPot)}`);
    else if (street === "pre" && !lines.length && during.length && street === now)
      lines.push("Folds to you");
    // The last frame of a street that closed shows the pot swept in; nobody has bet the next yet.
    const last = [...frames].reverse().find((f) => f.street === street) ?? frames.at(-1);
    const pot = (street === now ? frames.at(-1) : last)?.view.hand?.potTotal ?? 0;
    lines.push(`pot ${money(pot / 100)}`);
    const from = { pre: 0, flop: 0, turn: 3, river: 4 }[street];
    const to = { pre: 0, flop: 3, turn: 4, river: 5 }[street];
    return { street, cards: board.slice(from, to), lines, pot: pot / 100 };
  });
}

/** What the hero may do now, or null when it isn't their turn. Amounts in cents. */
export function heroOptions(played: PlayedSpot): BetOptions | null {
  const opts = played.view.hand?.options;
  return played.heroToAct && opts?.kind === "bet" ? opts : null;
}

/** Live bets come in round numbers: whole dollars, and fives from $20. */
const betStep = (dollars: number, bigBlind: number) =>
  bigBlind < 1 ? 0.25 : dollars >= 20 ? 5 : 1;

function roundBet(dollars: number, bigBlind: number): number {
  const step = betStep(dollars, bigBlind);
  return Math.round(dollars / step) * step;
}

/**
 * What a bet of `share` of the pot comes to, in dollars: rounded the way people bet, then kept
 * between the smallest legal bet and all in. Facing a bet it's a raise: call first, then add that
 * share of the pot; the number is your total for the street.
 */
export function sizeToAmount(played: PlayedSpot, share: number): number {
  const opts = heroOptions(played);
  if (!opts) throw new SpotError(played.spot.id, played.street, "it isn't your turn to bet");
  const bigBlind = (played.spot.blinds ?? DEFAULT.blinds)[1];
  const mine = played.view.hand?.seats.find((s) => s.id === HERO_ID)?.committed ?? 0;
  const called = mine / 100 + played.toCall;
  const amount = roundBet(called + share * (played.pot + played.toCall), bigBlind);
  return Math.max(opts.minTo / 100, Math.min(opts.maxTo / 100, amount));
}

/** The same before it's rounded: for two sizes that would round to one bet. */
function closeAmount(played: PlayedSpot, share: number): number {
  const opts = heroOptions(played);
  if (!opts) return 0;
  const mine = played.view.hand?.seats.find((s) => s.id === HERO_ID)?.committed ?? 0;
  const called = mine / 100 + played.toCall;
  const amount = Math.round(called + share * (played.pot + played.toCall));
  return Math.max(opts.minTo / 100, Math.min(opts.maxTo / 100, amount));
}

/**
 * The most of a bet anybody left can match, as a total for the street in dollars: everything past
 * it comes straight back.
 */
export function mostMatched(played: PlayedSpot): number {
  const others = (played.view.hand?.seats ?? []).filter((s) => s.id !== HERO_ID && !s.folded);
  return Math.max(0, ...others.map((s) => s.stack + s.committed)) / 100;
}

type SizeQuestion = Extract<Question, { kind: "size" }>;

/** One bet a slider can make. */
export interface SizeStep {
  /** Their total for the street, in dollars: what's shown, and what's graded. */
  amount: number;
  /** What that really is, as a share of the pot (after calling, for a raise). */
  share: number;
  /** The one band it's in, by index. */
  band: number;
}

/**
 * Every bet a `size` question's slider can make, small to big: the round amounts between its ends,
 * no further than anybody left can call. Bands are written as shares, so each one's edge is rounded to
 * dollars like a bet and belongs to the band it ends; an amount is only ever in one.
 */
export function sizeSteps(played: PlayedSpot, question: SizeQuestion): SizeStep[] {
  const bigBlind = (played.spot.blinds ?? DEFAULT.blinds)[1];
  const mine = played.view.hand?.seats.find((s) => s.id === HERO_ID)?.committed ?? 0;
  const called = mine / 100 + played.toCall;
  const pot = played.pot + played.toCall;
  const first = sizeToAmount(played, question.from);
  const last = Math.max(first, Math.min(sizeToAmount(played, question.to), mostMatched(played)));
  const edges = question.bands.map((b) => sizeToAmount(played, b.upTo));
  const out: SizeStep[] = [];
  for (let amount = first; ; ) {
    const band = edges.findIndex((edge) => amount <= edge);
    out.push({
      amount,
      share: (amount - called) / pot,
      band: band < 0 ? edges.length - 1 : band,
    });
    if (amount >= last) return out;
    const step = betStep(amount, bigBlind);
    amount = Math.min(last, (Math.floor(amount / step + 1e-9) + 1) * step);
  }
}

export interface ActAmount {
  id: string;
  act: "fold" | "check" | "call" | "bet" | "raise" | "allin";
  /** Their total for the street after a bet or raise; what a call adds; null for fold and check. */
  amount: number | null;
  /** For a button: "Bet $15", "Raise to $60", "Call $25", "All in $180". */
  label: string;
  /** "half pot" for a bet or a raise written as a share, otherwise "". */
  size: string;
}

/** Why the hero can't do this here, or null when they can. */
export function whyIllegal(played: PlayedSpot, act: ActAmount["act"]): string | null {
  const opts = heroOptions(played);
  if (!opts) return `it's ${played.toAct}'s turn, not yours`;
  const facing = `you're facing ${money(played.toCall)} more`;
  switch (act) {
    case "fold":
      return opts.canCheck ? "folding when you can check for free" : null;
    case "check":
      return opts.canCheck ? null : `you can't check: ${facing}`;
    case "call":
      return opts.canCheck ? "there's nothing to call" : null;
    case "bet":
      if (!opts.opening) return `you can't bet, only raise: ${facing}`;
      return opts.canRaise ? null : "nobody is left to bet into";
    case "raise":
      if (opts.opening) return "there's no bet to raise: use bet";
      return opts.canRaise ? null : "you can only call or fold";
    case "allin":
      return opts.canRaise || opts.toCall > 0 ? null : "nobody is left to bet into";
  }
}

type ActQuestion = Extract<Question, { kind: "act" }>;

/**
 * The real amounts behind an `act` question's options, for its buttons. A bet nobody left can cover
 * says what it's really for: "All in: $62 plays".
 */
export function actAmounts(played: PlayedSpot, question: ActQuestion): ActAmount[] {
  const allIn = (heroOptions(played)?.allInTo ?? 0) / 100;
  const matched = mostMatched(played);
  const round = question.options.map((o) =>
    o.size === undefined || o.to !== undefined ? null : sizeToAmount(played, o.size),
  );
  return question.options.map(({ id, act, size, to }, i) => {
    if (act === "fold" || act === "check") {
      return { id, act, amount: null, label: act === "fold" ? "Fold" : "Check", size: "" };
    }
    if (act === "call") {
      return { id, act, amount: played.toCall, label: `Call ${money(played.toCall)}`, size: "" };
    }
    const twice = round.some((r, n) => n !== i && r !== null && r === round[i]);
    const amount =
      act === "allin"
        ? allIn
        : (to ?? (twice ? closeAmount(played, size ?? 0) : sizeToAmount(played, size ?? 0)));
    if (amount >= matched && matched > 0 && allIn > matched) {
      return { id, act, amount, label: `All in: ${money(matched)} plays`, size: "" };
    }
    if (amount === allIn) return { id, act, amount, label: `All in ${money(amount)}`, size: "" };
    const label = `${act === "bet" ? "Bet" : "Raise to"} ${money(amount)}`;
    return { id, act, amount, label, size: to === undefined ? sizeWords(size ?? 0) : "" };
  });
}

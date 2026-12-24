/**
 * Watching a hand again: one hand of a game's log turned back into the table as it looked at
 * each step, so the table screen can play it with its own moments (the hand replayer).
 *
 * Only what the table saw goes in: the log's public events, and the viewer's own cards from their
 * own record (`mine`). Nobody else's cards reach a frame unless they were shown or dealt face up,
 * so a replay can't show more than the table did. Nothing is dealt again: the shuffle isn't kept,
 * and every amount and card comes from the log.
 *
 * A step is one decision (a bet, a call, a fold, a draw, a straddle, a flip, a run-it-twice
 * answer) with everything that followed it before the next one: a street's cards, the showdown,
 * the pot pushed. The first step is the deal itself (the blinds and the cards going out).
 */
import type { Card } from "./cards";
import type { HandEvent, PrivateEvent } from "./events";
import { flippedBest } from "./hand";
import {
  type LogEvent,
  normalizeSettings,
  openTable,
  type SeatState,
  type TableSettings,
  type TableView,
  tableView,
} from "./table";
import type { HandView, SeatInHand } from "./view";

/** The table at one step, and the log events that brought it there from the step before. */
export interface ReplayFrame {
  view: TableView;
  events: LogEvent[];
}

export interface ReplayInput {
  gameId: string;
  /** The whole game's log, in order, up to this hand at least. */
  log: LogEvent[];
  hand: number;
  /** Who's watching: their own cards come from `mine`. Null shows nobody's unshown cards. */
  viewer: string | null;
  /** The viewer's own record for this hand: their cards, and what they drew. */
  mine: PrivateEvent[];
}

/** Players' decisions: each starts a step. */
function decision(e: LogEvent, flipping: boolean): string | null {
  switch (e.type) {
    case "fold":
    case "check":
    case "call":
    case "bet":
    case "raise":
    case "draw":
    case "no-straddle":
    case "keep":
    case "reject":
      return e.player;
    case "post":
      return e.blind === "straddle" || e.blind === "bring-in" ? e.player : null;
    case "run-twice-answer":
      return e.player;
    case "up":
      // ¡Destino!'s chaser turning one card (everyone's first five go up together).
      return flipping && e.cards.length === 1 ? e.player : null;
    case "timeout":
      return e.player;
    default:
      return null;
  }
}

/**
 * The frames of one hand: the table just before it was dealt, then one per step. Empty when the
 * log has no such hand.
 */
export function replayHand(input: ReplayInput): ReplayFrame[] {
  const { log, hand: number, viewer } = input;
  const startAt = log.findIndex((e) => e.type === "hand-start" && e.hand === number);
  if (startAt < 0) return [];
  const start = log[startAt] as Extract<HandEvent, { type: "hand-start" }>;

  // The table before the hand: who sat where, and the settings then.
  let host = "";
  let name = "";
  let settings: TableSettings | null = null;
  let level: Extract<LogEvent, { type: "level" }> | null = null;
  const seatOf = new Map<string, number>();
  for (const e of log.slice(0, startAt)) {
    if (e.type === "game-open") {
      host = e.host;
      name = e.name;
      settings = normalizeSettings(e.settings);
    } else if (e.type === "settings") settings = normalizeSettings(e.settings);
    // A sit and go's blinds went up.
    else if (e.type === "level") level = e;
    else if (e.type === "sit") seatOf.set(e.player, e.seat);
    else if (e.type === "stand") seatOf.delete(e.player);
  }
  if (!settings) return [];
  // Seats for everyone in the hand, even one whose sit is older than the log we were given.
  const seatCount = Math.max(settings.seats, ...[...seatOf.values()].map((s) => s + 1));
  for (const p of start.players) {
    if (seatOf.has(p.player)) continue;
    const taken = new Set(seatOf.values());
    const free = Array.from({ length: seatCount }, (_, i) => i).find((i) => !taken.has(i));
    if (free !== undefined) seatOf.set(p.player, free);
  }

  const { smallBlind, bigBlind } = level ?? settings.stakes;
  const stakes = { ...settings.stakes, smallBlind, bigBlind };
  const { state } = openTable(input.gameId, name, host, { ...settings, stakes, seats: seatCount });
  state.started = true;
  const stacks = new Map(start.players.map((p) => [p.player, p.stack]));
  for (const [player, seat] of seatOf) {
    const seatState: SeatState = {
      player,
      stack: stacks.get(player) ?? 0,
      sittingOut: !stacks.has(player),
      leaving: false,
      away: false,
      queuedRebuy: 0,
    };
    state.seats[seat] = seatState;
  }
  state.buttonSeat = seatOf.get(start.button) ?? null;
  state.handNumber = number - 1;
  state.choice.game = start.game;
  const base = tableView(state, viewer);

  // The hand's events: to its end, and any cards shown after it.
  const events: LogEvent[] = [];
  for (const e of log.slice(startAt)) {
    if (e.type === "hand-start" && e.hand !== number) break;
    if (events.some((x) => x.type === "hand-end")) {
      if (e.type === "show") events.push(e);
      else if (e.type !== "rabbit" && e.type !== "reaction") break;
      continue;
    }
    // Reactions thrown during the hand aren't part of it.
    if (e.type !== "reaction") events.push(e);
  }

  const hand = new Rewind(start, viewer, input.mine);
  const frames: ReplayFrame[] = [{ view: { ...base, hand: null }, events: [] }];
  let step: LogEvent[] = [];
  const flush = (next: LogEvent | undefined) => {
    if (!step.length) return;
    frames.push({ view: hand.view(base, next), events: step });
    step = [];
  };
  for (const [i, e] of events.entries()) {
    // A timeout and the action the table took for them are one step.
    const after = events[i - 1]?.type === "timeout";
    if (i > 0 && !after && decision(e, hand.flipping) !== null) flush(e);
    hand.apply(e);
    step.push(e);
  }
  flush(undefined);
  return frames;
}

interface Player {
  stack: number;
  committed: number;
  total: number;
  folded: boolean;
  allIn: boolean;
  cardCount: number;
  shown: Card[] | null;
  faceUp: Card[];
  drew: number | null;
}

/** One hand's public state, built up event by event. */
class Rewind {
  readonly number: number;
  readonly game: string;
  readonly modifiers: string[];
  readonly uncounted: boolean;
  readonly button: string;
  readonly order: string[];
  readonly players = new Map<string, Player>();
  street = "";
  /** Betting rounds and draws begun (their `street` events). */
  streets = 0;
  /** Blinds were posted: they stay out through the first round. */
  blinds = false;
  awarded = false;
  currentBet = 0;
  boards: Card[][];
  runs: 1 | 2 = 1;
  done = false;
  flipping = false;
  pendingFaceUp: Card | null = null;
  won: Record<string, number> = {};
  runTwice: { asked: string[]; answers: Record<string, boolean> } | null = null;
  straddles: { player: string; amount: number }[] = [];
  leader: string | null = null;
  out: string[] = [];
  /** Cards dealt to the viewer so far, and what their draws changed, in order. */
  dealtToViewer = 0;
  viewerChanges: { remove: Card[]; add: Card[] }[] = [];
  drewsUsed = 0;
  readonly mine: PrivateEvent[];
  readonly viewer: string | null;

  constructor(
    start: Extract<HandEvent, { type: "hand-start" }>,
    viewer: string | null,
    mine: PrivateEvent[],
  ) {
    this.number = start.hand;
    this.game = start.game;
    this.modifiers = [...start.modifiers];
    this.uncounted = start.uncounted === true;
    this.button = start.button;
    this.order = start.players.map((p) => p.player);
    this.boards = Array.from({ length: Math.max(1, start.boards) }, () => []);
    for (const p of start.players) {
      this.players.set(p.player, {
        stack: p.stack,
        committed: 0,
        total: 0,
        folded: false,
        allIn: false,
        cardCount: 0,
        shown: null,
        faceUp: [],
        drew: null,
      });
    }
    this.viewer = viewer;
    this.mine = mine;
  }

  private put(player: string, amount: number, allIn = false) {
    const p = this.players.get(player);
    if (!p) return;
    p.stack -= amount;
    p.committed += amount;
    p.total += amount;
    if (allIn) p.allIn = true;
    this.currentBet = Math.max(this.currentBet, p.committed);
  }

  /** This round's bets go to the middle; a new round starts with no bet (`fresh`). */
  private gather(fresh: boolean) {
    for (const p of this.players.values()) p.committed = 0;
    if (fresh) this.currentBet = 0;
  }

  apply(e: LogEvent) {
    const p = "player" in e && typeof e.player === "string" ? this.players.get(e.player) : null;
    switch (e.type) {
      case "post":
        this.put(e.player, e.amount, e.allIn);
        if (e.blind !== "ante") this.blinds = true;
        if (e.blind === "straddle") this.straddles.push({ player: e.player, amount: e.amount });
        break;
      case "deal":
        if (p) p.cardCount += e.count;
        if (e.player === this.viewer) this.dealtToViewer += e.count;
        break;
      case "up":
        if (!p) break;
        p.faceUp.push(...e.cards);
        // Cards already shown stay shown as more come up (stud's runout).
        if (p.shown) p.shown.push(...e.cards);
        // Stud's up cards are new cards; ¡Destino!'s are ones already dealt, turned over.
        if (this.game !== "destino") {
          p.cardCount += e.cards.length;
          if (e.player === this.viewer) this.dealtToViewer += e.cards.length;
        }
        break;
      case "street":
        // The blinds stay in front of the players through the first betting round.
        if (this.streets > 0 || !this.blinds) this.gather(true);
        this.streets += 1;
        this.street = e.street;
        // A draw round starts with nobody having drawn in it.
        if (/^draw/i.test(e.street)) for (const q of this.players.values()) q.drew = null;
        if (this.game === "destino") this.flipping = true;
        break;
      case "fold":
        if (p) p.folded = true;
        break;
      case "call":
        this.put(e.player, e.amount, e.allIn);
        break;
      case "bet":
      case "raise":
        if (p) this.put(e.player, Math.max(0, e.to - p.committed), e.allIn);
        break;
      case "board":
        while (this.boards.length <= e.board) this.boards.push([]);
        this.boards[e.board]?.push(...e.cards);
        this.street = e.street;
        break;
      case "draw":
        if (p) p.drew = e.count;
        // Their own record says what they threw away (nothing's recorded for standing pat).
        if (e.player === this.viewer && e.count > 0) this.viewerChanges.push(this.nextDrew());
        break;
      // Celestial: the card they threw away is replaced by one face up, kept or swapped for one
      // face down.
      case "face-up":
        if (p) p.cardCount -= 1;
        this.pendingFaceUp = e.card;
        break;
      case "keep":
        if (p) {
          p.faceUp.push(e.card);
          p.cardCount += 1;
        }
        if (e.player === this.viewer) this.viewerChanges.push({ remove: [], add: [e.card] });
        this.pendingFaceUp = null;
        break;
      case "reject":
        if (p) p.cardCount += 1;
        if (e.player === this.viewer) this.viewerChanges.push(this.nextDrew());
        this.pendingFaceUp = null;
        break;
      case "return":
        if (p) {
          p.stack += e.amount;
          p.committed -= e.amount;
          p.total -= e.amount;
          if (p.stack > 0) p.allIn = false;
        }
        break;
      case "show":
        if (p) p.shown = [...e.cards];
        break;
      case "award":
        if (!this.awarded && [...this.players.values()].filter((q) => !q.folded).length > 1)
          this.street = "Showdown";
        this.awarded = true;
        this.gather(false);
        if (p) p.stack += e.amount;
        this.won[e.player] = (this.won[e.player] ?? 0) + e.amount;
        break;
      case "run-twice-ask":
        // The bets go in while everyone's asked.
        this.gather(false);
        this.runTwice = { asked: [...e.players], answers: {} };
        break;
      case "run-twice-answer":
        if (this.runTwice) this.runTwice.answers[e.player] = e.yes;
        break;
      case "runs":
        this.runTwice = null;
        this.runs = e.runs;
        if (e.runs === 2 && this.boards.length < 2) this.boards.push([]);
        break;
      case "lead":
        this.leader = e.player;
        break;
      case "out":
        this.out.push(e.player);
        break;
      case "hand-end":
        this.gather(false);
        this.done = true;
        this.flipping = false;
        for (const [id, stack] of Object.entries(e.stacks)) {
          const q = this.players.get(id);
          if (q) q.stack = stack;
        }
        break;
    }
  }

  /**
   * The viewer's own cards at this step: as many of their dealt cards as have gone out (stud's
   * whispers each carry every card so far, so the last holds them all, in the order dealt), then
   * what their draws by now changed.
   */
  private ownCards(): Card[] | null {
    const me = this.viewer ? this.players.get(this.viewer) : undefined;
    if (!me) return null;
    const holes = this.mine.flatMap((e) =>
      e.hand === this.number && e.type === "hole" ? [e.cards] : [],
    );
    // Stud's up cards are theirs too, after the down cards whispered so far (deal order).
    const dealt = [...(holes.at(-1) ?? [])];
    for (const c of me.faceUp) if (!dealt.includes(c)) dealt.push(c);
    let cards = dealt.slice(0, this.dealtToViewer);
    for (const change of this.viewerChanges) {
      cards = [...cards.filter((c) => !change.remove.includes(c)), ...change.add];
    }
    return cards;
  }

  /** The viewer's next `drew` record: what they threw away and got. */
  private nextDrew(): { remove: Card[]; add: Card[] } {
    const drews = this.mine.filter((e) => e.hand === this.number && e.type === "drew");
    const e = drews[this.drewsUsed++];
    return e?.type === "drew"
      ? { remove: [...e.discarded], add: [...e.received] }
      : { remove: [], add: [] };
  }

  view(base: TableView, next: LogEvent | undefined): TableView {
    const toAct = this.done || this.runTwice || !next ? null : decision(next, this.flipping);
    const phase: HandView["phase"] = this.done
      ? "done"
      : this.runTwice
        ? "run-twice"
        : next?.type === "draw" || next?.type === "keep" || next?.type === "reject"
          ? "draw"
          : next?.type === "no-straddle" || (next?.type === "post" && next.blind === "straddle")
            ? "straddle"
            : this.flipping
              ? "flip"
              : "bet";
    const seats: SeatInHand[] = this.order.map((id) => {
      const p = this.players.get(id) as Player;
      return {
        id,
        stack: p.stack,
        committed: p.committed,
        folded: p.folded,
        allIn: p.allIn,
        cardCount: p.cardCount,
        shown: p.shown ? [...p.shown] : null,
        faceUp: [...p.faceUp],
        drew: p.drew,
      };
    });
    // As the table shows it: everything put in this hand, still counted once it's over.
    const potTotal = [...this.players.values()].reduce((sum, p) => sum + p.total, 0);
    const committed = seats.reduce((sum, s) => sum + s.committed, 0);
    const own = this.ownCards();
    const best: Record<string, { cards: Card[]; name: string }> = {};
    if (this.game === "destino") {
      for (const [id, p] of this.players) {
        const value = flippedBest(p);
        if (value) best[id] = { cards: [...value.cards], name: value.name };
      }
    }
    const handView: HandView = {
      number: this.number,
      game: this.game,
      modifiers: [...this.modifiers],
      ...(this.uncounted ? { uncounted: true } : {}),
      street: this.street,
      phase,
      button: this.button,
      boards: this.boards.map((b) => [...b]),
      toAct,
      currentBet: this.currentBet,
      pot: Math.max(0, potTotal - committed),
      potTotal,
      seats,
      you: own && this.viewer ? { id: this.viewer, cards: own } : null,
      options: null,
      pendingFaceUp: this.pendingFaceUp,
      won: { ...this.won },
      runTwice: this.runTwice
        ? { asked: [...this.runTwice.asked], answers: { ...this.runTwice.answers }, deadline: 0 }
        : null,
      runs: this.runs,
      straddle: null,
      straddles: this.straddles.map((s) => ({ ...s })),
      limit: null,
      opener: null,
      flip:
        this.game === "destino" && (this.flipping || this.done)
          ? {
              leader: this.leader,
              hand: this.leader ? (best[this.leader]?.name ?? "") : "",
              out: [...this.out],
              best,
            }
          : null,
    };
    return {
      ...base,
      seats: base.seats.map((s) => {
        const p = s ? this.players.get(s.player) : undefined;
        if (!s || !p) return s;
        const { inPot: _, ...rest } = s;
        return !this.done && p.total
          ? { ...rest, stack: p.stack, inPot: p.total }
          : { ...rest, stack: p.stack };
      }),
      handNumber: this.number,
      game: this.game,
      hand: handView,
      betweenHands: this.done,
    };
  }
}

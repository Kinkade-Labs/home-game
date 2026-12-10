/**
 * What one person at the table is allowed to see of a hand. This is the only way a hand's state
 * leaves the dealer for a screen: the table sends each player `handView(state, theirId)` and
 * watchers `handView(state, null)`.
 *
 * The rule, in one place: a player's hole cards appear only in their own view (`you.cards`), and
 * in everyone's once shown (at showdown, at an all-in runout, or by choice after the hand). Cards
 * dealt face up (Celestial's kept replacement) are public. The deck and the discards never leave.
 * The privacy tests (test/privacy.test.ts) play thousands of hands and check every view against it.
 */
import type { Card } from "./cards";
import { type HandState, type Options, options, type Straddle } from "./hand";
import type { GameType } from "./rules/types";

export interface SeatInHand {
  id: string;
  stack: number;
  /** In front of them this betting round. */
  committed: number;
  folded: boolean;
  allIn: boolean;
  /** How many cards they hold: drawn as backs for everyone but them. */
  cardCount: number;
  /** Their cards, once shown. */
  shown: Card[] | null;
  /** Their cards dealt face up (Celestial). */
  faceUp: Card[];
}

export interface HandView {
  number: number;
  game: string;
  modifiers: string[];
  street: string;
  phase: HandState["phase"];
  button: string;
  boards: Card[][];
  toAct: string | null;
  currentBet: number;
  /** Collected from earlier rounds. */
  pot: number;
  /** Everything in the middle, this round's bets included. */
  potTotal: number;
  seats: SeatInHand[];
  /** The viewer's own cards, or null for a watcher or someone not in the hand. */
  you: { id: string; cards: Card[] } | null;
  /** What the viewer may do, when it's their turn. */
  options: Options | null;
  /** The face-up card the player to act is deciding on (Celestial). Public. */
  pendingFaceUp: Card | null;
  /** After the hand: chips each player took from the pots. */
  won: Record<string, number>;
  /**
   * Run it twice, while the table waits for answers: who's asked, who has answered (public), and
   * when silence becomes a no (ms since epoch). Null otherwise.
   */
  runTwice: { asked: string[]; answers: Record<string, boolean>; deadline: number } | null;
  /** How many times the board ran (or is running): with 2, `boards` holds both runs. */
  runs: 1 | 2;
  /**
   * Before the cards (phase "straddle"): who may straddle now, for how much (their whole blind
   * bet), and when the offer runs out (ms since epoch; silence is no). Null otherwise. The player
   * themself also gets `options` of kind "straddle" and answers with the act command's
   * `{ type: "straddle" }` or `{ type: "no-straddle" }`.
   */
  straddle: { player: string; amount: number; deadline: number } | null;
  /** The straddles posted this hand, in order (each also a `post` with blind "straddle"). */
  straddles: Straddle[];
}

export function handView(
  state: HandState,
  viewer: string | null,
  gameType: GameType,
  /** The table's clock, for the run-it-twice deadline. */
  deadline: number | null = null,
): HandView {
  const seats: SeatInHand[] = state.order.map((id) => {
    const p = state.players[id];
    if (!p) throw new Error(`No player ${id}`);
    const shown = state.shown[id];
    return {
      id,
      stack: p.stack,
      committed: p.committed,
      folded: p.folded,
      allIn: p.allIn,
      cardCount: p.hole.length,
      shown: shown ? [...shown] : null,
      faceUp: [...p.faceUp],
    };
  });
  const own = viewer ? state.players[viewer] : undefined;
  const potTotal = seats.reduce((sum, s) => sum + (state.players[s.id]?.total ?? 0), 0);
  return {
    number: state.number,
    game: state.plan.gameTypeId,
    modifiers: [...state.plan.modifiers],
    street: state.street,
    phase: state.phase,
    button: state.order[0] as string,
    boards: state.boards.map((b) => [...b]),
    toAct: state.toAct,
    currentBet: state.currentBet,
    pot: potTotal - seats.reduce((sum, s) => sum + s.committed, 0),
    potTotal,
    seats,
    you: own ? { id: own.id, cards: [...own.hole] } : null,
    options: viewer && state.toAct === viewer ? options(state, gameType) : null,
    pendingFaceUp: state.pendingFaceUp,
    won: { ...state.won },
    runTwice: state.runTwice
      ? {
          asked: [...state.runTwice.asked],
          answers: { ...state.runTwice.answers },
          deadline: deadline ?? 0,
        }
      : null,
    runs: state.runs ?? 1,
    straddle: straddleOffer(state, gameType, deadline),
    straddles: state.straddles ? state.straddles.posted.map((s) => ({ ...s })) : [],
  };
}

function straddleOffer(
  state: HandState,
  gameType: GameType,
  deadline: number | null,
): HandView["straddle"] {
  if (state.phase !== "straddle") return null;
  const opts = options(state, gameType);
  if (opts?.kind !== "straddle") return null;
  return { player: opts.player, amount: opts.amount, deadline: deadline ?? 0 };
}

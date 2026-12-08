/**
 * A rules package: one game type, written in the dealer's general terms. The dealer (hand.ts) knows
 * nothing about Hold'em or Omaha; it runs whatever a package describes: how many hole cards, the
 * steps of the hand (deal to the board, a betting round, a draw), the betting structure, what's
 * posted before the deal, and the ways the pot is won. Adding a game type is a new package that
 * passes the conformance suite (conformance.ts); nothing else changes.
 */
import type { Way } from "../evaluate/types";

export type Betting = "no-limit" | "pot-limit" | "fixed-limit";

/** One step of a hand, after the hole cards are dealt. */
export type Step =
  /** Cards face up to the board (to every board, in a double-board hand). */
  | { kind: "deal-board"; street: string; cards: number }
  /**
   * A betting round. `size` is the fixed-limit bet for the round: the small bet (the big blind)
   * or the big bet (twice it). Ignored in no-limit and pot-limit.
   */
  | { kind: "bet"; street: string; size?: "small" | "big" }
  /** Players in the hand discard up to `maxDiscard` cards and are dealt as many. */
  | { kind: "draw"; street: string; maxDiscard: number; faceUpSingle?: FaceUpSingle };

/**
 * Celestial's draw: discard exactly one card and its replacement comes face up; the player keeps it
 * or rejects it for another. `afterReject` says what the next card is. What happens after a
 * rejection is still open in the design session, so it is a named choice here, not settled.
 */
export interface FaceUpSingle {
  /**
   * "face-down": the next card is dealt face down and must be kept.
   * "face-up-must-keep": the next card is dealt face up and must be kept.
   */
  afterReject: "face-down" | "face-up-must-keep";
}

/** What everyone puts in before the cards: a small and a big blind, or an ante from everyone. */
export type Forced = "blinds" | "antes";

export interface GameType {
  /** Stable id, stored in the log: "nlhe". */
  id: string;
  /** "No-limit Hold'em" */
  name: string;
  /** "NLHE", for tight spaces. */
  short: string;
  holeCards: number;
  betting: Betting;
  forced: Forced;
  steps: Step[];
  ways: Way[];
  /** The most players one deck serves for this game. */
  maxPlayers: number;
}

/** The game's stakes, in cents. */
export interface Stakes {
  smallBlind: number;
  bigBlind: number;
  /** The ante for a game that antes (Celestial). Blind games leave it 0. */
  ante: number;
}

/**
 * The plan for one hand: the game type's steps, boards and forced bets, after any hand modifier
 * (a bomb pot) has changed them. The dealer runs a plan, never a game type directly.
 */
export interface HandPlan {
  /** The game type's id; the dealer is handed the package itself alongside (registry.ts). */
  gameTypeId: string;
  steps: Step[];
  boards: number;
  /** Blinds to post this hand, or null for none (an ante game, a bomb pot). */
  blinds: { small: number; big: number } | null;
  /** The ante each player posts this hand (0 for none). */
  ante: number;
  /** The smallest bet, and the fixed-limit small bet: the big blind. */
  minBet: number;
  /** Set by modifiers, for the log: ["bomb-pot"]. */
  modifiers: string[];
}

/** The plan for an ordinary hand of a game type at these stakes. */
export function planFor(gameType: GameType, stakes: Stakes): HandPlan {
  return {
    gameTypeId: gameType.id,
    steps: gameType.steps,
    boards: 1,
    blinds:
      gameType.forced === "blinds" ? { small: stakes.smallBlind, big: stakes.bigBlind } : null,
    ante: gameType.forced === "antes" ? stakes.ante : 0,
    minBet: stakes.bigBlind,
    modifiers: [],
  };
}

/**
 * A hand modifier changes one hand's plan. A bomb pot (modifiers.ts) is one: everyone antes, no
 * preflop betting, and optionally two boards.
 */
export interface HandModifier<Options> {
  id: string;
  name: string;
  /** Whether it makes sense for a game type (a bomb pot needs a board). */
  appliesTo(gameType: GameType): boolean;
  apply(plan: HandPlan, options: Options): HandPlan;
}

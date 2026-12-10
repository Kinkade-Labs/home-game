/**
 * A rules package: one game type, written in the dealer's general terms. The dealer (hand.ts) knows
 * nothing about Hold'em or Omaha; it runs whatever a package describes: how many hole cards, the
 * steps of the hand (deal to the board, a betting round, a draw), the betting structure, what's
 * posted before the deal, and the ways the pot is won. Adding a game type is a new package that
 * passes the conformance suite (conformance.ts); nothing else changes.
 */
import type { Way } from "../evaluate/types";
import { type GameStakes, gameStakes } from "../stakes";

/** "none": no betting at all (Destino: everyone puts in the stake and the cards decide). */
export type Betting = "no-limit" | "pot-limit" | "fixed-limit" | "none";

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
  | { kind: "draw"; street: string; maxDiscard: number; faceUpSingle?: FaceUpSingle }
  /**
   * Cards to each player still in, from the dealer's left: `down` face down (only they see them),
   * then `up` face up for everyone (stud's streets). If the deck can't give everyone still in a
   * card, one card goes face up in the middle instead, shared by all (stud's community card).
   */
  | { kind: "deal"; street: string; down: number; up: number }
  /**
   * Destino's flip, the whole of the hand after the deal: everyone turns up `open` cards at once
   * and the best five showing leads; then, round from the leader's left, anyone not leading with
   * cards left turns them up one at a time until their best five beats the leader (a tie keeps the
   * leader) or they run out. When only the leader has cards left, the leader takes the pot.
   */
  | { kind: "flip"; street: string; open: number };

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
  /**
   * Straddles are offered when the table allows them (`TableSettings.straddles`): Hold'em and
   * PLO. Needs blinds and no fixed limit.
   */
  straddles?: boolean;
  /**
   * This game's stakes from the table's blinds, when the general sums (stakes.ts) don't fit it.
   * Must be pure.
   */
  stakesFromBlinds?: (table: Stakes) => GameStakes;
  /**
   * Who opens each betting round. Unset: the seat after the big blind preflop, then the first
   * seat left of the button. "stud": the first round opens with the bring-in (the lowest up card,
   * ties by suit: clubs, diamonds, hearts, spades), every later round with the best hand showing
   * (ties: the first from the button's left).
   */
  actsFirst?: "stud";
  /**
   * The hole cards each player gets when it depends on how many play (Destino: 52 ÷ players, at
   * most `holeCards`). Unset: `holeCards`.
   */
  holeCardsFor?: (players: number) => number;
  /**
   * A special hand, not a game to play hand after hand (Destino): never a main game, a
   * dealer's-choice pick or a lineup game; the lineup has its own entry for it. Side games skip
   * it, and it isn't counted in VPIP, PFR or aggression.
   */
  special?: boolean;
}

/** The hole cards each player gets in a hand of this game type with `players` dealt in. */
export function holeCount(gameType: GameType, players: number): number {
  return gameType.holeCardsFor ? gameType.holeCardsFor(players) : gameType.holeCards;
}

/** The game types a table can play hand after hand: everything but the special hands. */
export function playableGameTypes(types: Record<string, GameType>): GameType[] {
  return Object.values(types).filter((g) => !g.special);
}

/** The game's stakes, in cents. */
export interface Stakes {
  smallBlind: number;
  bigBlind: number;
  /**
   * The ante for a game that antes (Celestial). Blind games leave it 0; an ante game with none
   * antes the small blind (stakes.ts).
   */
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
  /** The smallest bet, and the fixed-limit small bet (usually the big blind). */
  minBet: number;
  /** The fixed-limit big bet. Missing: twice `minBet`. */
  bigBet?: number;
  /** Stud's bring-in: the lowest up card's forced opening bet (0 or missing: none). */
  bringIn?: number;
  /** Set by modifiers, for the log: ["bomb-pot"]. */
  modifiers: string[];
}

/**
 * The plan for an ordinary hand of a game type: at the table's stakes (worked out for this game
 * type, stakes.ts), or at a game type's own stakes as `GameStakes`.
 */
export function planFor(gameType: GameType, stakes: Stakes | GameStakes): HandPlan {
  const s = "smallBet" in stakes ? stakes : gameStakes(gameType, stakes);
  return {
    gameTypeId: gameType.id,
    steps: gameType.steps,
    boards: 1,
    blinds: gameType.forced === "blinds" && s.blinds ? { ...s.blinds } : null,
    ante: s.ante,
    minBet: s.smallBet,
    bigBet: s.bigBet,
    ...(gameType.actsFirst === "stud" && s.bringIn > 0 ? { bringIn: s.bringIn } : {}),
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

/**
 * What the dealer says happened. Two kinds, kept apart by type so it's plain which is which:
 *
 * - `HandEvent`: public. Everyone at the table sees it, and it goes in the game log. No public
 *   event carries a hole card, except `show` (cards a player showed, or that reached showdown),
 *   `face-up` (Celestial's replacement card, dealt face up for everyone to see) and `up` (stud's up
 *   cards, Destino's flips: cards turned face up at a player's seat).
 * - `Whisper`: private, for one player: their own hole cards and what they drew. It is sent only
 *   to that player and stored only in their own record (hole_cards), never in the game log.
 */
import type { Card } from "./cards";

export type HandEvent =
  | {
      type: "hand-start";
      hand: number;
      game: string;
      button: string;
      players: { player: string; stack: number }[];
      boards: number;
      modifiers: string[];
      /**
       * It counts for nothing past its own pot: the bounty, the nit game and streaks pass over it
       * (a lineup hand the host didn't say counts). Missing on a hand that counts.
       */
      uncounted?: true;
    }
  | {
      type: "post";
      player: string;
      /**
       * "straddle": a straddle posted before the cards (a choice, unlike the blinds).
       * "bring-in": stud's lowest up card opening for the bring-in (they could have completed).
       */
      blind: "small" | "big" | "ante" | "straddle" | "bring-in";
      amount: number;
      allIn: boolean;
    }
  /** Offered a straddle before the cards, they didn't (straddling stops there). */
  | { type: "no-straddle"; player: string }
  /** `count` cards dealt face down to a player. Which cards: only their whisper says. */
  | { type: "deal"; player: string; count: number }
  /**
   * Cards face up at a player's seat, for everyone: stud's up cards as they're dealt, Destino's
   * cards as they're turned over.
   */
  | { type: "up"; player: string; cards: Card[] }
  /** Destino: `player` leads now, with `hand` (their best five showing). */
  | { type: "lead"; player: string; hand: string }
  /** Destino: `player` turned their last card without beating the leader. */
  | { type: "out"; player: string }
  | { type: "street"; street: string }
  | { type: "fold"; player: string }
  | { type: "check"; player: string }
  /** `amount` is what they put in to call. */
  | { type: "call"; player: string; amount: number; allIn: boolean }
  /** `to` is their total bet this round. */
  | { type: "bet"; player: string; to: number; allIn: boolean }
  | { type: "raise"; player: string; to: number; allIn: boolean }
  | { type: "rabbit"; boards: Card[][] }
  | { type: "board"; board: number; street: string; cards: Card[] }
  /** They threw away `count` cards and were dealt as many (face down). */
  | { type: "draw"; player: string; count: number }
  | { type: "face-up"; player: string; card: Card }
  | { type: "keep"; player: string; card: Card }
  | { type: "reject"; player: string; card: Card }
  | { type: "reshuffle"; count: number }
  /** A bet nobody called, handed back. */
  | { type: "return"; player: string; amount: number }
  | { type: "show"; player: string; cards: Card[]; hands: ShownHand[] }
  | { type: "muck"; player: string }
  | {
      type: "award";
      player: string;
      amount: number;
      /** 0 is the main pot, then the side pots. */
      pot: number;
      board: number;
      way: string;
      hand: string | null;
    }
  /**
   * Run it twice: the hand reached an all-in runout with cards to come, and everyone still in the
   * pot is asked. Each answer is public; any no, or the clock, runs it once.
   */
  | { type: "run-twice-ask"; players: string[] }
  | { type: "run-twice-answer"; player: string; yes: boolean }
  /**
   * How many times the board runs. With two, a `board` event for board 1 follows with the cards
   * both runs share (when any are out), so the log builds both boards like a double-board hand.
   */
  | { type: "runs"; runs: 1 | 2; reason: "agreed" | "declined" | "time" }
  | { type: "hand-end"; hand: number; stacks: Record<string, number> };

/** A shown hand's name, one way on one board: "Flush, ace high". */
export interface ShownHand {
  board: number;
  way: string;
  name: string;
}

/**
 * A private event: one player's own cards. `hole` is every card they hold, in the order dealt; in
 * stud a new `hole` comes with each street that deals them a card face down (the last is the hand).
 */
export type PrivateEvent =
  | { type: "hole"; hand: number; cards: Card[] }
  | { type: "drew"; hand: number; discarded: Card[]; received: Card[] };

export interface Whisper {
  to: string;
  event: PrivateEvent;
}

/** What one step of the dealer produced: public events for everyone, whispers for one each. */
export interface Output {
  events: HandEvent[];
  whispers: Whisper[];
}

/**
 * The daily Stack Builder: five hands for everybody, one stack carried through them. This is what
 * an author writes for one of them, and what the table makes of it. AUTHORING.md says how to write
 * a good one.
 *
 * Amounts are written at $1/$2, whatever the day's stack turns out to be: the table plays it at
 * blinds that suit the stack (deal.ts), so everything keeps its proportions. The dollars in the
 * coach's words are multiplied too.
 */
import type { ConceptId, Text } from "../content/types";
import type { PlayerType, Position, Spot, Tendency } from "../spot/types";

export type StackStreet = "pre" | "flop" | "turn" | "river";
export type Holds = Partial<Record<Position, string>>;

export interface StackSetup {
  /** "station-ace-queen": never changes once a day has used it. Nobody sees it. */
  id: string;
  /** For the review, once it's over: it may give the idea away. "Second pair wants a cheap river". */
  title: string;
  /** 1 to 3. A day climbs. */
  level: 1 | 2 | 3;
  /** What it's really testing, the main idea first (glossary ids). */
  tests: ConceptId[];
  /**
   * The hand up to where you take over: your seat and cards, who's there, the line so far. It stops
   * at your decision, like any spot. Blinds [1, 2] (the default); `stack` is what's played for, 40
   * to 400 dollars. At most one short note on a villain: something seen, never advice.
   */
  spot: Spot;
  /** What they really have. Everyone named and still in; anybody else folds when it's their turn. */
  holds: Holds;
  /** All five cards, starting with the ones in the line: "Kh 9h 4c 2s 7d". */
  runout: string;
  coach: Coach;
  /**
   * Other ways the same lesson can land, for when it comes round again: their cards, or the cards
   * to come. The coach's words must hold for each.
   */
  again?: { holds?: Holds; runout?: string; luck?: Text }[];
}

/** Read after the day is done. True whichever way they played it. */
export interface Coach {
  /** What the hand is about, in two or three sentences. */
  about: Text;
  /** The best plan from where they took over: this, then what you do on the good and bad cards. */
  plan: Text;
  /** Each street they could have a decision on. */
  streets: Partial<Record<StackStreet, StreetNote>>;
  /** When the right play loses today, or the wrong one gets paid: say so. */
  luck?: Text;
  /** One thing changed, to chew on. One or two. */
  whatIf: { ask: Text; think: Text }[];
}

export interface StreetNote {
  /** What they can have here, however the hand got here. */
  they: Text;
  /** What you want to happen. */
  want: Text;
  choices: CoachChoice[];
}

/** strong: the play, or as good as. fine: gives a little away. leak: gives a lot away. */
export type Grade = "strong" | "fine" | "leak";

/** What a move does here. The first that fits the move they made is the one they read. */
export interface CoachChoice {
  act: "fold" | "check" | "call" | "bet" | "raise";
  /** For a fold, call or raise: only against a first bet, or only against a raise of yours. */
  facing?: "bet" | "raise";
  /** For a bet or raise: shares of the pot, from and up to (after calling, for a raise). */
  size?: [from: number, upTo: number];
  /** Or, before the flop: totals in dollars. "Raise to $14 to $20" is [14, 20]. */
  to?: [from: number, upTo: number];
  /**
   * Leave it out when it depends on how they got here: the estimate decides then. When it's here
   * it's the coach's call and beats the estimate, so be sure.
   */
  grade?: Grade;
  /** What it does, and why that's good or bad. */
  say: Text;
}

/** One villain as the bots play them. */
export interface DealtPlayer {
  type: PlayerType;
  tendencies: Tendency[];
  seed: number;
}

/**
 * A setup at the stack somebody brought: this time's suits, the stakes multiplied. It has every
 * card in it, so it never leaves the Worker before the hand is over.
 */
export interface Deal {
  setup: string;
  /** How many times the setup had been used before. */
  reuse: number;
  /** What $1 in the setup is worth here. */
  times: number;
  spot: Spot;
  holds: Holds;
  runout: string;
  players: Partial<Record<Position, DealtPlayer>>;
}

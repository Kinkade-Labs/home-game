/**
 * The defaults the design session hasn't settled yet, in one place. Each is a choice made for the
 * first build and listed in the handover; change it here.
 */

/** Seconds a player has to act. When it runs out they check if they can, else fold. */
export const TURN_SECONDS = 30;

/**
 * Each player's time bank for the game, in seconds: it starts by itself when their time runs out
 * with a bet to answer (instead of folding them), and keeps what they don't use.
 */
export const TIME_BANK_SECONDS = 60;

/** Everyone gets this much of it back every so many hands, never past a full one. */
export const TIME_BANK_REFILL = { hands: 10, seconds: 20 };

/**
 * More time on the ordinary clock for a big decision, before anyone's time bank is touched. Only
 * with a bet to answer, and the longer of the two, not both. Sizes are in big blinds: a pot this
 * big, or a call this big (or one for half your chips, if that's at least `least`).
 */
export const BIG_POT = { pot: 50, seconds: 15 };
export const BIG_CALL = { call: 25, least: 10, seconds: 30 };

/** The pause between hands, in milliseconds: time to see the result and to show cards. */
export const BETWEEN_HANDS_MS = 5_000;

/**
 * The same pause while a side game that counts only shown hands is on (nit, the bounty, 7-2): a
 * moment longer to remember to show. Nobody is told to.
 */
export const TIME_TO_SHOW_MS = 6_000;

/**
 * The pause after a hand that ended with cards shown: long enough to read who won what, and with
 * which hand (Hunter, Dec 20: the showdown went by far too fast to see).
 */
export const AFTER_SHOWDOWN_MS = 10_000;

/** Seconds the button has to pick the game in dealer's choice; then the last game carries on. */
export const PICK_SECONDS = 30;

/**
 * Seconds everyone still in the pot has to agree to run it twice at an all-in. Silence is a no:
 * when it runs out, the board runs once.
 */
export const RUN_TWICE_SECONDS = 10;

/**
 * Seconds everyone dealt in has to say "sit this one out" before a hand that isn't the main game
 * (a lineup game or a bomb pot). Silence is "I'm in"; once everyone has answered it deals at once.
 */
export const SIT_OUT_SECONDS = 6;

/** Seconds the player who may straddle has to say so before the cards. Silence is no. */
export const STRADDLE_SECONDS = 6;

/**
 * Seconds everyone has to opt in to ¡Destino! when it comes up (the offer's bar in 5A). Silence
 * is a pass; once everyone has answered it deals at once.
 */
export const DESTINO_OFFER_SECONDS = 15;

/**
 * Seconds the table has to vote on a round of a side game (the nit game). Hands keep going
 * meanwhile, so it's long enough to answer after your own turn.
 */
export const ROUND_VOTE_SECONDS = 60;

/** Seconds a Destino chaser has to turn their next card before the table turns it for them. */
export const FLIP_SECONDS = 8;

/**
 * Minutes a game may go without dealing a hand before the table ends it itself (Hunter, Dec 21:
 * a forgotten game shouldn't stay live; a paused one counts as idle too).
 */
export const IDLE_END_MINUTES = 45;

/** The most entries the lineup holds. */
export const LINEUP_MAX = 20;

/** Hands a disconnected player stays dealt in: they're sat out once the hand they're in ends. */
export const SIT_OUT_AWAY_AFTER_HAND = true;

/** A game's settings when the host doesn't change them (amounts in cents). */
export const DEFAULT_SETTINGS = {
  stakes: { smallBlind: 100, bigBlind: 200, ante: 0 },
  seats: 9,
  buyIn: { min: 4_000, max: 20_000 },
  /** The bomb pot the host calls: the table's own game, one board, $5 each. */
  bombPot: { gameType: null as string | null, boards: 1 as 1 | 2, ante: 500 },
  /** Straddles: off. */
  straddles: 0 as StraddleLimit,
  turnSeconds: TURN_SECONDS,
  /** Run it twice: "off", or "ask" everyone still in at an all-in. */
  runItTwice: "off" as RunItTwice,
};

/** The most straddles in one hand: off, single, double or triple. */
export const STRADDLE_LIMITS = [0, 1, 2, 3] as const;
export type StraddleLimit = (typeof STRADDLE_LIMITS)[number];

/** The game setting for running it twice. */
export const RUN_IT_TWICE = ["off", "ask"] as const;
export type RunItTwice = (typeof RUN_IT_TWICE)[number];

/**
 * The friends a player can send to a seat, their own included, to celebrate. `sam` is the Rat King,
 * `dumpling` is Dumpling Sam.
 */
export const FRIENDS = [
  "jack",
  "sol",
  "dumpling",
  "sam",
  "connor",
  "hunter",
  "angst",
  "sandworm",
  "chilly",
  "vacuum",
  "sloth",
] as const;
export type Friend = (typeof FRIENDS)[number];

/** The reactions a player can throw at another; the friends may also come to their own seat. */
export const REACTIONS = [
  "rat",
  "cheese",
  "clown",
  "clap",
  "salt",
  // Weak play.
  "chicken",
  "bottle",
  "tissue",
  "noodle",
  "fish",
  "whale",
  "flag",
  ...FRIENDS,
] as const;
export type Reaction = (typeof REACTIONS)[number];
export const isFriend = (kind: Reaction): kind is Friend =>
  (FRIENDS as readonly Reaction[]).includes(kind);

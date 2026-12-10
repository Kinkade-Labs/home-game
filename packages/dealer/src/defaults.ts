/**
 * The defaults the design session hasn't settled yet, in one place. Each is a choice made for the
 * first build and listed in the handover; change it here.
 */

/** Seconds a player has to act. When it runs out they check if they can, else fold. */
export const TURN_SECONDS = 30;

/** The pause between hands, in milliseconds: time to see the result and to show cards. */
export const BETWEEN_HANDS_MS = 5_000;

/** Seconds the button has to pick the game in dealer's choice; then the last game carries on. */
export const PICK_SECONDS = 30;

/**
 * Seconds everyone still in the pot has to agree to run it twice at an all-in. Silence is a no:
 * when it runs out, the board runs once.
 */
export const RUN_TWICE_SECONDS = 10;

/** Hands a disconnected player stays dealt in: they're sat out once the hand they're in ends. */
export const SIT_OUT_AWAY_AFTER_HAND = true;

/** A game's settings when the host doesn't change them (amounts in cents). */
export const DEFAULT_SETTINGS = {
  stakes: { smallBlind: 100, bigBlind: 200, ante: 0 },
  seats: 9,
  buyIn: { min: 4_000, max: 20_000 },
  bombPots: { every: null as number | null, ante: 500, doubleBoard: false },
  turnSeconds: TURN_SECONDS,
  /** Run it twice: "off", or "ask" everyone still in at an all-in. */
  runItTwice: "off" as RunItTwice,
};

/** The game setting for running it twice. */
export const RUN_IT_TWICE = ["off", "ask"] as const;
export type RunItTwice = (typeof RUN_IT_TWICE)[number];

/** The reactions a player can throw at another. */
export const REACTIONS = ["rat", "clown", "clap", "salt"] as const;
export type Reaction = (typeof REACTIONS)[number];

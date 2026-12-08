/**
 * The side games that ship: the bounty, the small-blind button bounty and the 7-2 game. The nit
 * game waits until its rules are pinned down with Hunter.
 */
import { rankOf } from "../cards";
import { type AnySideGame, everyonePays, type SideGame } from "./types";

const dollars = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

// ---------------------------------------------------------------------------------------------

export interface BountyConfig {
  /** How many hands in a row. */
  streak: number;
  /** What every other player in the hand pays, in cents. */
  amount: number;
}
export interface BountyState {
  streaks: Record<string, number>;
}

/**
 * Bounty: win `streak` hands in a row (taking any of the pot) and everyone else in that hand pays
 * you. A hand you're dealt and don't win resets you; hands you sit out don't count either way.
 */
export const BOUNTY: SideGame<BountyConfig, BountyState> = {
  id: "bounty",
  name: "Bounty",
  icon: "🎯",
  optIn: false,
  worksWith: () => true,
  defaultConfig: { streak: 3, amount: 500 },
  describe: (c) => `${dollars(c.amount)} from everyone for ${c.streak} in a row`,
  initial: () => ({ streaks: {} }),
  afterHand({ config, state, hand, stacks }) {
    const streaks = { ...state.streaks };
    const transfers = [];
    const notes = [];
    for (const p of hand.dealtIn) {
      if ((hand.won[p] ?? 0) > 0) streaks[p] = (streaks[p] ?? 0) + 1;
      else streaks[p] = 0;
    }
    for (const p of hand.dealtIn) {
      if ((streaks[p] ?? 0) >= config.streak) {
        transfers.push(...everyonePays(hand.dealtIn, p, config.amount, stacks));
        notes.push({ player: p, text: `${config.streak} in a row: the bounty` });
        streaks[p] = 0;
      }
    }
    return { state: { streaks }, transfers, notes };
  },
  held: () => 0,
  strip(_config, state, name) {
    const [leader, count] = Object.entries(state.streaks).sort((a, b) => b[1] - a[1])[0] ?? [];
    if (!leader || !count) return null;
    return `${name(leader)} ${count} in a row`;
  },
};

// ---------------------------------------------------------------------------------------------

export interface SmallBlindBountyConfig {
  /** What the button adds each hand, in cents. */
  amount: number;
}
export interface SmallBlindBountyState {
  /** The bounty sitting on the button. */
  pot: number;
  /** Who put what in, so an unclaimed bounty goes back to them when the game ends. */
  paidIn: Record<string, number>;
}

/**
 * Small-blind button bounty: each hand, whoever has the button adds to a bounty that sits on it.
 * Win a hand from the small blind and you take it all.
 */
export const SMALL_BLIND_BOUNTY: SideGame<SmallBlindBountyConfig, SmallBlindBountyState> = {
  id: "sb-bounty",
  name: "SB bounty",
  icon: "🔘",
  optIn: false,
  worksWith: (gameType) => gameType.forced === "blinds",
  defaultConfig: { amount: 50 },
  describe: (c) => `the button adds ${dollars(c.amount)}; win from the small blind to take it`,
  initial: () => ({ pot: 0, paidIn: {} }),
  beforeHand({ config, state, button, stacks }) {
    // A button who can't cover it and still play the hand doesn't add.
    const amount = config.amount;
    if (amount <= 0 || (stacks[button] ?? 0) <= amount) return { state, transfers: [], notes: [] };
    return {
      state: {
        pot: state.pot + amount,
        paidIn: { ...state.paidIn, [button]: (state.paidIn[button] ?? 0) + amount },
      },
      transfers: [{ from: button, to: null, amount }],
      notes: [{ player: button, text: `added ${dollars(amount)} to the SB bounty` }],
    };
  },
  afterHand({ state, hand }) {
    const sb = hand.smallBlindSeat;
    if ((hand.won[sb] ?? 0) <= 0 || state.pot <= 0) return { state, transfers: [], notes: [] };
    return {
      state: { pot: 0, paidIn: {} },
      transfers: [{ from: null, to: sb, amount: state.pot }],
      notes: [
        { player: sb, text: `won from the small blind: the SB bounty, ${dollars(state.pot)}` },
      ],
    };
  },
  onGameEnd({ state }) {
    const transfers = Object.entries(state.paidIn)
      .filter(([, amount]) => amount > 0)
      .map(([to, amount]) => ({ from: null, to, amount }));
    return {
      state: { pot: 0, paidIn: {} },
      transfers,
      notes: transfers.length ? [{ player: null, text: "SB bounty handed back" }] : [],
    };
  },
  held: (state) => state.pot,
  strip: (_config, state) => (state.pot > 0 ? `SB bounty ${dollars(state.pot)}` : null),
};

// ---------------------------------------------------------------------------------------------

export interface SevenDeuceConfig {
  amount: number;
}

/**
 * The 7-2 game: win a hand with seven-deuce, show it, and everyone else in the hand pays you.
 * Hold'em only (two hole cards).
 */
export const SEVEN_DEUCE: SideGame<SevenDeuceConfig, Record<string, never>> = {
  id: "seven-deuce",
  name: "7-2",
  icon: "7-2",
  optIn: false,
  worksWith: (gameType) => gameType.holeCards === 2,
  defaultConfig: { amount: 200 },
  describe: (c) => `win with 7-2 and show it: ${dollars(c.amount)} from everyone`,
  initial: () => ({}),
  afterHand({ config, state, hand, stacks }) {
    const transfers = [];
    const notes = [];
    for (const [p, cards] of Object.entries(hand.shown)) {
      if ((hand.won[p] ?? 0) <= 0 || cards.length !== 2) continue;
      const ranks = cards.map(rankOf).sort((a, b) => a - b);
      if (ranks[0] === 2 && ranks[1] === 7) {
        transfers.push(...everyonePays(hand.dealtIn, p, config.amount, stacks));
        notes.push({ player: p, text: "won with 7-2" });
      }
    }
    return { state, transfers, notes };
  },
  held: () => 0,
  strip: (config) => `7-2 ${dollars(config.amount)}`,
};

/** Every side game a host can switch on, by id. */
export const SIDE_GAMES: Record<string, AnySideGame> = {
  [BOUNTY.id]: BOUNTY,
  [SMALL_BLIND_BOUNTY.id]: SMALL_BLIND_BOUNTY,
  [SEVEN_DEUCE.id]: SEVEN_DEUCE,
};

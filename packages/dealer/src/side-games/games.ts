/**
 * The side games that ship: the bounty, the small-blind button bounty, the 7-2 game and the
 * progressive nit game.
 */
import { rankOf } from "../cards";
import {
  type AnySideGame,
  everyonePays,
  type HandSummary,
  type SideGame,
  type SideGamePayout,
  type Transfer,
} from "./types";

const dollars = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

// ---------------------------------------------------------------------------------------------

/** What's wrong with what a side game pays, or null. */
const payProblem = (amount: unknown) =>
  Number.isInteger(amount) && (amount as number) > 0 ? null : "Give the side game an amount.";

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
 * Bounty: collect `streak` chips without losing a hand and everyone else in that hand pays you, and
 * again for every chip after that, until you lose one (Hunter, Dec 23).
 * Winning a hand (taking any of the pot) is a chip, but every one after the first only if your cards
 * are shown: a win you don't show leaves you where you were, and nobody reminds you. A hand you're
 * dealt and don't win resets you; hands you sit out don't count either way, nor do lineup hands
 * unless the host says they do.
 */
export const BOUNTY: SideGame<BountyConfig, BountyState> = {
  id: "bounty",
  countsShown: true,
  skipsUncounted: true,
  name: "Bounty",
  icon: "🎯",
  optIn: false,
  // Every game played hand after hand; not ¡Destino!, a one-off.
  worksWith: (gameType) => !gameType.special,
  defaultConfig: { streak: 3, amount: 500 },
  describe: (c) =>
    `${dollars(c.amount)} from everyone for ${c.streak} in a row, and again for every win after that. After your first win, show your cards for it to count`,
  checkConfig: (c) =>
    !(Number.isInteger(c.streak) && c.streak >= 1 && c.streak <= 20)
      ? "The bounty takes 1 to 20 in a row."
      : payProblem(c.amount),
  initial: () => ({ streaks: {} }),
  afterHand({ config, state, hand, stacks }) {
    const streaks = { ...state.streaks };
    const transfers = [];
    const notes = [];
    for (const p of hand.dealtIn) {
      const had = streaks[p] ?? 0;
      if ((hand.won[p] ?? 0) <= 0) {
        streaks[p] = 0;
        continue;
      }
      // Not shown: no chip, so nothing to pay for either.
      if (had && !hand.shown[p]) continue;
      const chips = had + 1;
      streaks[p] = chips;
      if (chips < config.streak) continue;
      transfers.push(...everyonePays(hand.dealtIn, p, config.amount, stacks));
      notes.push({ player: p, text: `${chips} in a row: the bounty` });
    }
    return { state: { streaks }, transfers, notes };
  },
  held: () => 0,
  counts: (_config, state) => ({ ...state.streaks }),
  strip(config, state, name) {
    const [leader, count] = Object.entries(state.streaks).sort((a, b) => b[1] - a[1])[0] ?? [];
    const goal = `${config.streak} in a row · ${dollars(config.amount)} each`;
    if (!leader || !count) return goal;
    return count < config.streak
      ? `${name(leader)} ${count}/${config.streak} · ${dollars(config.amount)} each`
      : `${name(leader)} ${count} in a row · ${dollars(config.amount)} each, every win`;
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
  // Games with blinds (Hold'em, PLO, triple draw): stud and Celestial ante, with no small blind.
  worksWith: (gameType) => gameType.forced === "blinds",
  defaultConfig: { amount: 50 },
  checkConfig: (c) => payProblem(c.amount),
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
      paidIn: state.paidIn,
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
  strip: (_config, state) => `SB bounty ${dollars(state.pot)}`,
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
  countsShown: true,
  name: "7-2",
  icon: "7-2",
  optIn: false,
  worksWith: (gameType) => gameType.holeCards === 2,
  defaultConfig: { amount: 200 },
  checkConfig: (c) => payProblem(c.amount),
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

// ---------------------------------------------------------------------------------------------

export interface NitConfig {
  /** Buttons in play; null: the players at the table when the nit game starts, plus two. */
  buttons: number | null;
  /** What each button is worth, in cents. */
  amount: number;
}

export interface NitState {
  /** Buttons in play, fixed when the nit game starts (its first hand); null until then. */
  total: number | null;
  /** Buttons each player has taken. */
  taken: Record<string, number>;
  /** Everyone dealt a hand while it ran, in the order they joined: they're in the settle-up. */
  players: string[];
  /** The last button's gone and it's settled (or the game ended first). */
  over: boolean;
}

/** The one player who took every chip of a hand (its first run), or null (a split, or nobody). */
function soleWinner(hand: HandSummary): string | null {
  const winners = Object.entries(hand.won).filter(([, amount]) => amount > 0);
  return winners.length === 1 ? (winners[0]?.[0] ?? null) : null;
}

const taken = (state: NitState) => Object.values(state.taken).reduce((a, b) => a + b, 0);

const joined = (players: string[], more: string[]) => [
  ...players,
  ...more.filter((p) => !players.includes(p)),
];

/**
 * The settle-up once the last button is taken: of the nit game's players still at the table,
 * everyone tied for the fewest buttons pays each of the others (their buttons − the fewest) × the
 * button's worth; nobody else pays. Everyone level: nobody pays. A payer pays what they have.
 */
export function nitSettle(
  config: NitConfig,
  state: NitState,
  stacks: Record<string, number>,
): SideGamePayout {
  const at = state.players.filter((p) => p in stacks);
  const count = (p: string) => state.taken[p] ?? 0;
  const fewest = Math.min(...at.map(count));
  const payers = at.filter((p) => count(p) === fewest);
  // Biggest first, so a payer short of chips pays the most-owed first.
  const payees = at.filter((p) => count(p) > fewest).sort((a, b) => count(b) - count(a));
  if (!payees.length) {
    return {
      kind: "settle",
      transfers: [],
      notes: [{ player: null, text: "Nit game over: everyone has the same, so nobody pays" }],
    };
  }
  const transfers: Transfer[] = [];
  for (const from of payers) {
    let left = stacks[from] ?? 0;
    for (const to of payees) {
      const amount = Math.min((count(to) - fewest) * config.amount, left);
      if (amount <= 0) continue;
      transfers.push({ from, to, amount });
      left -= amount;
    }
  }
  return {
    kind: "settle",
    transfers,
    notes: [
      {
        player: null,
        text: `Nit game over: the fewest pay ${dollars(config.amount)} for each button they're behind`,
      },
    ],
  };
}

/**
 * The progressive nit game: a set of buttons is in play (by default the players at the table when
 * it starts, plus two). Each hand won alone takes one (a split pot gives none; run twice, the first
 * run counts), but only if the winner's cards are shown: at a showdown they are; a winner nobody
 * called has until the next deal to show, and nobody reminds them. Not shown, the button stays in
 * play. When the last button goes, everyone tied for the fewest pays everyone else the difference
 * in buttons × the button's worth. A game that ends first ends it unpaid. It's played by the round:
 * the table votes for each one (`round-call`), and it goes off when the last button does.
 */
export const NIT: SideGame<NitConfig, NitState> = {
  id: "nit",
  countsShown: true,
  skipsUncounted: true,
  name: "Nit",
  icon: "Nit",
  optIn: false,
  // Every game played hand after hand; not ¡Destino!, a one-off.
  worksWith: (gameType) => !gameType.special,
  defaultConfig: { buttons: null, amount: 200 },
  describe: (c) =>
    `${c.buttons ?? "players + 2"} buttons at ${dollars(c.amount)}: win a hand and show to take one; when they're gone, the fewest pay everyone else the difference`,
  initial: () => ({ total: null, taken: {}, players: [], over: false }),
  checkConfig(c) {
    if (c.buttons !== null && !(Number.isInteger(c.buttons) && c.buttons >= 1 && c.buttons <= 100))
      return "The nit game needs 1 to 100 buttons.";
    if (!(Number.isInteger(c.amount) && c.amount > 0)) return "Give a nit button a worth.";
    return null;
  },
  beforeHand({ config, state, stacks, dealtIn }) {
    if (state.over) return { state, transfers: [], notes: [] };
    const players = joined(state.players, dealtIn);
    if (state.total !== null) return { state: { ...state, players }, transfers: [], notes: [] };
    // It starts: the buttons are counted now, from who's at the table.
    const total = config.buttons ?? Object.keys(stacks).length + 2;
    return {
      state: { ...state, total, players },
      transfers: [],
      notes: [
        { player: null, text: `Nit game on: ${total} buttons, ${dollars(config.amount)} each` },
      ],
      kind: "start",
    };
  },
  afterHand({ config, state, hand, stacks }) {
    if (state.over || state.total === null) return { state, transfers: [], notes: [] };
    const players = joined(state.players, hand.dealtIn);
    const winner = soleWinner(hand);
    if (!winner || !hand.shown[winner]) {
      return { state: { ...state, players }, transfers: [], notes: [] };
    }
    const next: NitState = {
      ...state,
      players,
      taken: { ...state.taken, [winner]: (state.taken[winner] ?? 0) + 1 },
    };
    const left = state.total - taken(next);
    if (left > 0) {
      return {
        state: next,
        transfers: [],
        notes: [{ player: winner, text: `took a nit button: ${left} left` }],
        kind: "button",
      };
    }
    return {
      state: { ...next, over: true },
      transfers: [],
      notes: [{ player: winner, text: "took the last nit button" }],
      kind: "button",
      more: [nitSettle(config, next, stacks)],
    };
  },
  onGameEnd({ state }) {
    if (state.over || state.total === null) return { state, transfers: [], notes: [] };
    const left = state.total - taken(state);
    return {
      state: { ...state, over: true },
      transfers: [],
      notes: [{ player: null, text: `Nit game ended with ${left} left: nobody pays` }],
      kind: "unfinished",
    };
  },
  held: () => 0,
  roundOver: (state) => state.over,
  strip: (_config, state) =>
    state.over
      ? null
      : state.total === null
        ? "starts next hand"
        : `${state.total - taken(state)} left`,
  counts: (_config, state) =>
    state.over ? {} : Object.fromEntries(state.players.map((p) => [p, state.taken[p] ?? 0])),
};

/** Every side game a host can switch on, by id. */
export const SIDE_GAMES: Record<string, AnySideGame> = {
  [BOUNTY.id]: BOUNTY,
  [SMALL_BLIND_BOUNTY.id]: SMALL_BLIND_BOUNTY,
  [SEVEN_DEUCE.id]: SEVEN_DEUCE,
  [NIT.id]: NIT,
};

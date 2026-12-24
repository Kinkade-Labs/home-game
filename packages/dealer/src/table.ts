/**
 * The table: one game, from the host opening it to the host ending it. Seats, buy-ins and rebuys,
 * the button, the lineup (the main game, dealer's choice, lined-up games and bomb pots, repeating
 * bomb pots; lineup.ts), "sit this one out", straddles, each game type's stakes, side games, the
 * turn timer and the pause between hands.
 * Pure like the dealer: `apply` takes the table's state and a command and returns the new state
 * with what happened. The table's Durable Object only stores it, runs the clock and talks to
 * browsers; every rule lives here.
 *
 * Everything that happens goes in the game log as a `LogEvent`: the hands' public events and the
 * table's own (sitting down, rebuys, side-game payouts, reactions, picks, the host's changes).
 * Whispers (a player's own cards) never go in the log.
 */
import type { Card } from "./cards";
import {
  AFTER_SHOWDOWN_MS,
  BETWEEN_HANDS_MS,
  BIG_CALL,
  BIG_POT,
  DEFAULT_SETTINGS,
  DESTINO_OFFER_SECONDS,
  FLIP_SECONDS,
  IDLE_END_MINUTES,
  isFriend,
  LINEUP_MAX,
  PICK_SECONDS,
  REACTIONS,
  type Reaction,
  ROUND_VOTE_SECONDS,
  RUN_IT_TWICE,
  RUN_TWICE_SECONDS,
  type RunItTwice,
  SIT_OUT_AWAY_AFTER_HAND,
  SIT_OUT_SECONDS,
  STRADDLE_LIMITS,
  STRADDLE_SECONDS,
  type StraddleLimit,
  TIME_BANK_REFILL,
  TIME_BANK_SECONDS,
  TIME_TO_SHOW_MS,
} from "./defaults";
import type { HandEvent, Whisper } from "./events";
import {
  type Action,
  answerRunTwice,
  canRabbit,
  act as dealerAct,
  type HandState,
  options,
  rabbitHunt,
  runTwiceTimeout,
  showCards,
  startHand,
} from "./hand";
import {
  type BombPot,
  describePlay,
  dollarsText,
  type GameChoice,
  insertEntry,
  type LineupEntry,
  type LineupLength,
  type LineupPlay,
  type LineupSource,
  type LineupStart,
  type LineupView,
  lengthOf,
  lineupEntries,
  moveEntry,
  type NextHand,
  playLength,
  type RepeatingBombPot,
} from "./lineup";
import { menuBomb, menuGameType } from "./menu";
import { DESTINO } from "./rules/destino";
import { BOMB_POT } from "./rules/modifiers";
import { GAME_TYPES } from "./rules/registry";
import { type GameType, planFor, type Stakes } from "./rules/types";
import { runoutMs } from "./runout";
import type { Random } from "./shuffle";
import { SIDE_GAMES } from "./side-games/games";
import type {
  AnySideGame,
  HandSummary,
  SideGamePayout,
  SideGameResult,
  Transfer,
} from "./side-games/types";
import { type GameStakes, gameStakes, type StakesOverride, stakesProblem } from "./stakes";
import { type BadgeTally, emptyBadges, type GameBadge, tallyBadges } from "./stats";
import {
  type Finish,
  levelBlinds,
  placesFor,
  prizesFor,
  TOURNAMENT_GAMES,
  type TournamentSettings,
  type TournamentState,
  type TournamentView,
  tournamentProblem,
} from "./tournament";
import { type HandView, handView } from "./view";

export type { GameChoice } from "./lineup";

export interface TableSettings {
  /**
   * A sit and go (tournament.ts): its entry, starting stack, blind levels and payouts. `stakes`
   * then holds the level being played and `buyIn` the starting stack, both in tournament chips.
   * Missing: an ordinary game.
   */
  tournament?: TournamentSettings;
  /**
   * The blinds (and the table's ante, for ante games). Every game type's stakes are worked out
   * from them (stakes.ts); `stakesByGame` holds the host's overrides.
   */
  stakes: Stakes;
  /** The host's overrides of a game type's worked-out stakes, by game type id. Usually empty. */
  stakesByGame: Record<string, StakesOverride>;
  seats: number;
  /** Each buy-in and rebuy, in cents. */
  buyIn: { min: number; max: number };
  /**
   * Rebuys go straight through, without the host (Hunter, Dec 23). False: the host approves a
   * top-up for anyone who still has chips. Missing (a game opened before it existed) is true.
   */
  autoRebuys?: boolean;
  /**
   * Match the stack: sitting down or rebuying may go up to the biggest stack at the table, when
   * that's more than `buyIn.max` (Hunter, Dec 23). False: never past `buyIn.max`. Missing is true.
   */
  matchStack?: boolean;
  /** The main game: what's played when the lineup is empty. */
  game: GameChoice;
  /**
   * The bomb pot the host calls (`call-bomb-pot` lines it up for the next hand), and the one a
   * new bomb pot starts from: its game (null: whatever the main game is playing), boards, ante.
   */
  bombPot: BombPot;
  /** Bomb pots that come back every N hands, joining the lineup when due. Empty: none. */
  repeatingBombPots: RepeatingBombPot[];
  /**
   * The most straddles in one hand (Hold'em and PLO): 0 off, 1 single, 2 double, 3 triple.
   * The player left of the big blind may straddle twice the big blind, then the next may
   * re-straddle twice that, up to this.
   */
  straddles: StraddleLimit;
  sideGames: { id: string; config: unknown }[];
  turnSeconds: number;
  /**
   * Run it twice: "ask" everyone still in the pot at an all-in runout (single-board hands), or
   * "off". Missing (a game opened before it existed) is "off".
   */
  runItTwice: RunItTwice;
}

/**
 * Settings as games opened before the lineup stored them: one `bombPots` (every N hands or
 * null, its ante, two boards or one, the game it plays as). `normalizeSettings` turns them into
 * today's (`bombPot` and `repeatingBombPots`).
 */
export interface LegacyBombPots {
  every: number | null;
  ante: number;
  doubleBoard: boolean;
  gameType?: string | null;
}

/** Settings as given: today's, any part missing, or a stored game's older shape. */
export type SettingsInput = Partial<TableSettings> & { bombPots?: LegacyBombPots };

export function defaultSettings(overrides: SettingsInput = {}): TableSettings {
  return normalizeSettings(overrides);
}

/**
 * Settings with every field filled: a missing one takes its default, and an older game's
 * `bombPots` becomes the bomb pot the host calls plus (when it had `every`) one repeating bomb
 * pot. Safe to run on settings that are already current.
 */
export function normalizeSettings(input: SettingsInput): TableSettings {
  const { bombPots: legacy, ...given } = input;
  const legacyBomb: BombPot | null = legacy
    ? { gameType: legacy.gameType ?? null, boards: legacy.doubleBoard ? 2 : 1, ante: legacy.ante }
    : null;
  return {
    ...(given.tournament ? { tournament: structuredClone(given.tournament) } : {}),
    stakes: { ...DEFAULT_SETTINGS.stakes, ...given.stakes },
    stakesByGame: structuredClone(given.stakesByGame ?? {}),
    seats: given.seats ?? DEFAULT_SETTINGS.seats,
    buyIn: { ...DEFAULT_SETTINGS.buyIn, ...given.buyIn },
    autoRebuys: given.autoRebuys !== false,
    matchStack: given.matchStack !== false,
    game: structuredClone(given.game ?? { mode: "fixed", gameType: "nlhe" }),
    bombPot: structuredClone(given.bombPot ?? legacyBomb ?? DEFAULT_SETTINGS.bombPot),
    repeatingBombPots: structuredClone(
      given.repeatingBombPots ??
        (legacy && legacyBomb && legacy.every ? [{ ...legacyBomb, every: legacy.every }] : []),
    ),
    straddles: given.straddles ?? DEFAULT_SETTINGS.straddles,
    sideGames: structuredClone(given.sideGames ?? []),
    turnSeconds: given.turnSeconds ?? DEFAULT_SETTINGS.turnSeconds,
    runItTwice: given.runItTwice ?? DEFAULT_SETTINGS.runItTwice,
  };
}

export const SEAT_STATUSES = ["🔥", "😎", "☕", "🍀", "🤔"] as const;
export type SeatStatus = (typeof SEAT_STATUSES)[number];

export interface SeatState {
  status?: SeatStatus;
  player: string;
  /** Chips behind, between hands. During a hand, the hand holds the live stack. */
  stack: number;
  sittingOut: boolean;
  /** Stands up when the hand they're in ends. */
  leaving: boolean;
  /** Disconnected. */
  away: boolean;
  /** An approved rebuy waiting for the hand they're in to end. */
  queuedRebuy: number;
  /** Sat out in a sit and go for being disconnected: coming back sits them in. */
  outWhileAway?: boolean;
}

export interface Ledger {
  boughtIn: number;
  cashedOut: number;
}

export type Status = "open" | "ending" | "ended";

export interface TableState {
  id: string;
  name: string;
  host: string;
  status: Status;
  paused: boolean;
  /**
   * False until the host starts the game: players sit down, but nothing deals. Missing (practice,
   * and tables opened before the host started games) is started.
   */
  started?: boolean;
  settings: TableSettings;
  /** A sit and go in play, from the host's start. */
  tournament?: TournamentState;
  seats: (SeatState | null)[];
  buttonSeat: number | null;
  handNumber: number;
  /** The hand in play, or the one just finished (until the next deal). */
  hand: HandState | null;
  /** The finished hand's side games have run. */
  handClosed: boolean;
  /** Only present if the host edited side games during an unsettled hand. */
  handSideGames?: TableSettings["sideGames"];
  /** When the next hand deals (ms since epoch), or null when nothing is scheduled. */
  nextDealAt: number | null;
  /** When the player to act (or the dealer's-choice picker) runs out of time. */
  deadline: number | null;
  /**
   * When the game ends for being idle: `IDLE_END_MINUTES` after it opened or last dealt a hand.
   * Missing on a table opened before auto-end: its next command or wake sets it.
   */
  idleEndsAt?: number | null;
  sideGames: Record<string, unknown>;
  /** What's lined up for the coming hands, in order (lineup.ts). */
  lineup: LineupEntry[];
  /** The number in the next lineup entry's id ("e1", "e2", …). */
  nextEntry: number;
  /** For each repeating bomb pot (by index): hands dealt since it last played. */
  handsSinceBombs: number[];
  /**
   * The game the main game is playing (dealer's choice: the last pick), who's picking, and the
   * seat that picked last (the pick passes to the next seat from there).
   */
  choice: {
    game: string;
    picker: string | null;
    lastPickSeat?: number | null;
    /** The last pick, as it's on the menu (menu.ts): what carries on when nobody picks. */
    lastPick?: string;
  };
  /** Before a hand that isn't the main game: who's asked to sit it out, and their answers. */
  sitOut: SitOutAsk | null;
  rebuyRequests: { player: string; amount: number }[];
  /** What players have asked the host to line up, oldest first: one each. Missing is none. */
  proposals?: LineupProposal[];
  /** What players have asked the host to change about the side games: one each. Missing is none. */
  sideGameIdeas?: SideGameIdea[];
  /** How long the player to act was given, in seconds: longer for a big decision. */
  turnSeconds?: number;
  /** What's left of each player's time bank, in ms. Missing is a full one. */
  timeBanks?: Record<string, number>;
  /** Whose time bank is running (the deadline is when it's gone), and since when. */
  banking?: { player: string; since: number };
  /** The table voting on a round of a side game (the nit game), or missing. */
  roundVote?: RoundVote;
  /** What each side game played by the round was last played for, by side game id. */
  lastRounds?: Record<string, unknown>;
  /** Every player's buy-ins and cash-outs this game: the settle-up starts from it. */
  ledger: Record<string, Ledger>;
  /**
   * Hands won and streaks this game, tallied from the log (stats.ts). Missing on a table opened
   * before badges: the table's Durable Object tallies its log once to fill it in.
   */
  badges?: BadgeTally;
}

/**
 * "Sit this one out?": before a hand that isn't the main game, everyone who'd be dealt in is
 * asked. Unanswered is in. It deals at `deadline`, or as soon as everyone has answered.
 *
 * Before ¡Destino! it's the offer (`optIn`): everyone who can cover the stake is asked, and
 * unanswered is a pass: only those who answer in (false) play.
 */
export interface SitOutAsk {
  /** The hand it's for. */
  hand: number;
  /** What that hand plays (always from the lineup: `next.entryId` is set). */
  next: NextHand;
  asked: string[];
  /** true: sitting this one out; false: in. */
  answers: Record<string, boolean>;
  deadline: number;
  /** ¡Destino!'s offer: unanswered is out; only those who opt in (answer false) play. */
  optIn?: boolean;
  /** A dealer's-choice orbit: the answer is for all of it, not just this hand. */
  orbit?: true;
}

/** A player's idea for the lineup, waiting for the host's yes or no. */
export interface LineupProposal {
  id: string;
  player: string;
  play: LineupPlay;
  start: LineupStart;
}

/** A player's idea for a side game, waiting for the host: its settings, or null to switch it off. */
export interface SideGameIdea {
  id: string;
  player: string;
  game: string;
  config: unknown;
}

/**
 * A round of a side game put to the table (`round-call`): everyone seated has a vote, and calling
 * it is a yes. It starts once more than half of them have said yes, for everyone; it's dropped once
 * that can't happen, or at `deadline`.
 */
export interface RoundVote {
  game: string;
  config: unknown;
  by: string;
  answers: Record<string, boolean>;
  deadline: number;
}

export type TableEvent =
  | { type: "game-open"; host: string; name: string; settings: TableSettings }
  | { type: "sit"; player: string; seat: number; buyIn: number }
  | { type: "stand"; player: string; stack: number }
  | { type: "sit-out"; player: string; reason: "chose" | "away" | "broke" }
  | { type: "sit-in"; player: string }
  | { type: "rebuy-request"; player: string; amount: number }
  | { type: "rebuy"; player: string; amount: number; approvedBy: string }
  | { type: "rebuy-denied"; player: string; by: string }
  | {
      type: "side-game";
      game: string;
      player: string | null;
      text: string;
      transfers: Transfer[];
      /**
       * The side game's own kind of moment, when it has one: the nit game's "start", "button" (a
       * button taken), "settle" (its settle-up) and "unfinished". Missing for a plain payout.
       */
      kind?: string;
      /** A kitty won: who had put how much into it (their chips went in on earlier hands). */
      paidIn?: Record<string, number>;
    }
  | { type: "reaction"; from: string; to: string; kind: Reaction }
  | { type: "pick-due"; player: string; gameTypes: string[] }
  | { type: "game-pick"; player: string; game: string; auto: boolean }
  | {
      type: "settings";
      by: string;
      settings: TableSettings;
      /** When it was one side game that changed: its settings now (null: off), and whose idea. */
      sideGame?: { game: string; config: unknown; proposedBy?: string };
    }
  /** A player asked the host to change a side game (`config` null: to switch it off). */
  | { type: "side-game-propose"; player: string; game: string; config: unknown }
  /** Out of time with a bet to answer: their time bank started, with this many seconds in it. */
  | { type: "time-bank"; player: string; seconds: number }
  /** Only in logs from before the lineup: the host called a bomb pot. Now a `lineup-add`. */
  | { type: "bomb-pot-called"; by: string }
  /**
   * Something joined the lineup: the host's (`by`), or a repeating bomb pot that fell due (`by`
   * null). Dealer's-choice picks are logged as `game-pick`.
   */
  | {
      type: "lineup-add";
      by: string | null;
      entry: LineupEntry;
      text: string;
      /** Whose idea it was, when the host said yes to a player's proposal. */
      proposedBy?: string;
    }
  /** A player asked the host to line something up (it replaces any idea of theirs still waiting). */
  | { type: "lineup-propose"; player: string; text: string }
  /** The host said no to it (`by`), or the player took it back (`by` is the player). */
  | { type: "lineup-propose-end"; player: string; by: string; text: string }
  /** The host (`by`) made another player the host. */
  | { type: "host"; by: string; to: string }
  /** A player asked the table for a round of a side game, a player voted, and how it came out. */
  | { type: "round-ask"; by: string; game: string; config: unknown }
  | { type: "round-answer"; player: string; game: string; yes: boolean }
  | { type: "round-vote"; game: string; passed: boolean; yes: number; of: number }
  | { type: "lineup-move"; by: string; id: string; to: number }
  /** `text` says what it was ("an orbit of PLO"); missing in logs from before it did. */
  | { type: "lineup-remove"; by: string; id: string; text?: string }
  /** Nobody (or one player) was left in for a lineup hand: that hand of the entry is skipped. */
  | { type: "lineup-skip"; id: string; hand: number }
  /** The main game changed: the host (`by`), or a "from now on" lineup entry reached (null). */
  | { type: "main-game"; by: string | null; game: GameChoice; bombAnte?: number }
  /** "Sit this one out?" asked of everyone who'd be dealt in to a hand that isn't the main game. */
  | {
      type: "sit-out-ask";
      hand: number;
      players: string[];
      next: NextHand;
      text: string;
      /** Asked once, for the whole orbit (a dealer's-choice pick). */
      orbit?: true;
    }
  /**
   * A player's answer: sitting the coming hand out (`out`), or in after all. Someone sitting out
   * a whole orbit has one for each of its hands.
   */
  | { type: "sit-this-out"; player: string; hand: number; out: boolean }
  /**
   * More players in than the game deals (seven in stud): `players` sit this hand out, the player
   * on the button first, then the next on their right. The button moves on, so it goes round.
   */
  | { type: "deal-limit"; hand: number; game: string; most: number; players: string[] }
  | {
      type: "timeout";
      player: string;
      action: "check" | "fold" | "stand pat" | "no straddle" | "bring in" | "flip";
    }
  /** The host started the game: the first hand deals. */
  | { type: "start"; by: string }
  | { type: "pause" | "resume"; by: string }
  | { type: "ending"; by: string }
  /** No hand was dealt for `minutes`, so the table ended the game itself. */
  | { type: "idle-end"; minutes: number }
  /** A sit and go's blinds went up: the level (from 1) and its blinds, in chips. */
  | { type: "level"; level: number; smallBlind: number; bigBlind: number }
  /** A sit and go: a player ran out of chips (or won, in place 1), and their prize in cents. */
  | { type: "finish"; player: string; place: number; prize: number }
  /** A sit and go ended without a winner: every entry goes back. */
  | { type: "called-off" }
  | { type: "game-end"; stacks: Record<string, number>; ledger: Record<string, Ledger> };

/** One entry in the game log. */
export type LogEvent = HandEvent | TableEvent;

export type Command =
  /** `entry`: in a sit and go, the entry fee the player saw (refused if it has changed). */
  | { type: "sit"; player: string; seat: number; buyIn: number; entry?: number }
  | { type: "stand"; player: string }
  | { type: "sit-out"; player: string }
  | { type: "sit-in"; player: string }
  | { type: "rebuy"; player: string; amount: number }
  | { type: "approve-rebuy"; by: string; player: string }
  | { type: "deny-rebuy"; by: string; player: string }
  | { type: "act"; player: string; action: Action }
  | { type: "run-twice"; player: string; yes: boolean }
  | { type: "rabbit"; hand: number }
  | { type: "seat-status"; player: string; status: SeatStatus | null }
  /** Between hands: shows all of your cards, or only `cards` (then more, if you like). */
  | { type: "show"; player: string; cards?: Card[] }
  | { type: "pick-game"; player: string; game: string }
  | { type: "react"; from: string; to: string; kind: Reaction }
  | { type: "settings"; by: string; settings: TableSettings }
  /** A side game played by the round can only be switched off here: starting one is a vote. */
  | { type: "side-game-toggle"; by: string; id: string; enabled: boolean; config?: unknown }
  /** A seated player asks the host to change a side game (`config` null: to switch it off). */
  | { type: "propose-side-game"; player: string; id: string; config: unknown }
  /** Anyone seated asks the table for a round of a side game (the nit game). */
  | { type: "round-call"; player: string; id: string; config: unknown }
  | { type: "round-vote"; player: string; yes: boolean }
  /** The host makes another seated player the host. */
  | { type: "pass-host"; by: string; to: string }
  /** The host changes a sit and go: anything before the start, then only the level length. */
  | { type: "tournament"; by: string; changes: Partial<TournamentSettings> }
  /** The host lines up their bomb pot (`settings.bombPot`) for the next hand. */
  | { type: "call-bomb-pot"; by: string }
  /** The host adds to the lineup. */
  | { type: "lineup-add"; by: string; play: LineupPlay; start: LineupStart }
  /** A seated player asks the host to add to the lineup, or takes their idea back. */
  | { type: "propose"; player: string; play: LineupPlay; start: LineupStart }
  /** `id`: which of theirs (a side game's); missing: the lineup's. */
  | { type: "withdraw-proposal"; player: string; id?: string }
  | { type: "approve-proposal" | "deny-proposal"; by: string; id: string }
  /** The host moves an entry to index `to`. */
  | { type: "lineup-move"; by: string; id: string; to: number }
  | { type: "lineup-remove"; by: string; id: string }
  /** The host changes the main game, and the table's bomb pot ante with `bombAnte` (cents). */
  | { type: "main-game"; by: string; game: GameChoice; bombAnte?: number }
  /** Before a hand that isn't the main game: sit it out, or (out false) play after all. */
  | { type: "sit-this-out"; player: string; out: boolean }
  | { type: "connected"; player: string; connected: boolean }
  /** The host starts the game, once two players are ready. */
  | { type: "start"; by: string }
  | { type: "pause" | "resume"; by: string }
  | { type: "end"; by: string };

export interface TableContext {
  now: number;
  random: Random;
  gameTypes?: Record<string, GameType>;
  sideGames?: Record<string, AnySideGame>;
}

export interface TableResult {
  state: TableState;
  events: LogEvent[];
  whispers: Whisper[];
}

export class TableError extends Error {}

// ---------------------------------------------------------------------------------------------

export function openTable(
  id: string,
  name: string,
  host: string,
  settings: TableSettings,
  ctx: Pick<TableContext, "gameTypes" | "sideGames"> & {
    now?: number;
    /** Deal nothing until the host's `start` (every real game). */
    waitForStart?: boolean;
  } = {},
): TableResult {
  settings = normalizeSettings(settings);
  checkSettings(settings, ctx);
  const sideGames = sideGamesOf(ctx);
  const state: TableState = {
    id,
    name,
    host,
    status: "open",
    paused: false,
    // A sit and go always waits: entries close when it starts.
    ...(ctx.waitForStart || settings.tournament ? { started: false } : {}),
    settings,
    seats: Array.from({ length: settings.seats }, () => null),
    buttonSeat: null,
    handNumber: 0,
    hand: null,
    handClosed: true,
    nextDealAt: null,
    deadline: null,
    idleEndsAt: ctx.now === undefined ? null : idleEnd(ctx.now),
    sideGames: Object.fromEntries(
      settings.sideGames.map((s) => [s.id, sideGames[s.id]?.initial(s.config)]),
    ),
    lineup: [],
    nextEntry: 1,
    handsSinceBombs: settings.repeatingBombPots.map(() => 0),
    choice: { game: settings.game.mode === "fixed" ? settings.game.gameType : "", picker: null },
    sitOut: null,
    rebuyRequests: [],
    ledger: {},
    badges: emptyBadges(),
  };
  return {
    state,
    events: [{ type: "game-open", host, name, settings }],
    whispers: [],
  };
}

/** Commands a sit and go doesn't take: it has no rebuys, lineup, bomb pots or side games. */
const CASH_ONLY = new Set<Command["type"]>([
  "rebuy",
  "approve-rebuy",
  "deny-rebuy",
  "side-game-toggle",
  "settings",
  "call-bomb-pot",
  "lineup-add",
  "lineup-move",
  "lineup-remove",
  "main-game",
  "propose",
  "propose-side-game",
  "withdraw-proposal",
  "approve-proposal",
  "deny-proposal",
  "round-call",
  "round-vote",
]);

/** Applies one command. Throws TableError when it isn't allowed. */
export function apply(previous: TableState, command: Command, ctx: TableContext): TableResult {
  const state = upgradeTable(structuredClone(previous));
  const r: TableResult = { state, events: [], whispers: [] };
  if (state.status === "ended") throw new TableError("This game is over.");
  state.idleEndsAt ??= idleEnd(ctx.now);
  if (state.settings.tournament && CASH_ONLY.has(command.type)) {
    throw new TableError("Not in a sit and go.");
  }

  switch (command.type) {
    case "sit": {
      if (seatOf(state, command.player) !== null) throw new TableError("You're already seated.");
      if (state.status !== "open") throw new TableError("This game is ending.");
      // Stood up from this hand: the hand still holds their old stack and would write it back.
      if (handInPlay(state) && state.hand?.players[command.player]) {
        throw new TableError("Sit back down once this hand is over.");
      }
      const seat = command.seat;
      if (!Number.isInteger(seat) || seat < 0 || seat >= state.seats.length) {
        throw new TableError("No such seat.");
      }
      if (state.seats[seat]) throw new TableError("That seat is taken.");
      const entry = state.settings.tournament;
      if (entry && state.started !== false) {
        throw new TableError("This sit and go has started: entries are closed.");
      }
      if (entry && entry.entry !== (command.entry ?? entry.entry)) {
        throw new TableError("The entry fee has changed. Check it and sit down again.");
      }
      // A sit and go: everyone starts with the same chips, whatever was asked for.
      const stack = entry ? entry.startingStack : command.buyIn;
      checkBuyIn(state, stack);
      state.seats[seat] = {
        player: command.player,
        stack,
        sittingOut: false,
        leaving: false,
        away: false,
        queuedRebuy: 0,
      };
      ledgerOf(state, command.player).boughtIn += entry ? entry.entry : stack;
      r.events.push({ type: "sit", player: command.player, seat, buyIn: stack });
      scheduleDeal(state, ctx.now, 0);
      break;
    }
    case "stand": {
      const seat = requireSeat(state, command.player);
      if (state.tournament && !finishOf(state, command.player)) {
        throw new TableError("Your chips stay in until they're gone. Sit out instead.");
      }
      if (liveInHand(state, command.player)) {
        seat.leaving = true;
        if (state.hand?.toAct === command.player) autoAct(state, r, ctx, "fold");
        else if (state.hand?.phase === "run-twice") afterHandStep(state, r, ctx);
      } else {
        standUp(state, r, command.player);
      }
      break;
    }
    case "sit-out": {
      const seat = requireSeat(state, command.player);
      if (!seat.sittingOut) {
        seat.sittingOut = true;
        r.events.push({ type: "sit-out", player: command.player, reason: "chose" });
        // A sit and go keeps dealing them in: it checks or folds for them, from now.
        if (state.tournament && state.hand?.toAct === command.player) {
          autoAct(state, r, ctx, "check");
        }
      }
      break;
    }
    case "sit-in": {
      const seat = requireSeat(state, command.player);
      if (finishOf(state, command.player)) throw new TableError("You're out of this one.");
      if (seat.sittingOut) {
        seat.sittingOut = false;
        delete seat.outWhileAway;
        r.events.push({ type: "sit-in", player: command.player });
        scheduleDeal(state, ctx.now, 0);
      }
      break;
    }
    case "rebuy": {
      const seat = requireSeat(state, command.player);
      if (state.status !== "open") throw new TableError("This game is ending.");
      // Nobody checks an automatic one, so a repeat of it is refused rather than bought twice.
      const automatic = state.settings.autoRebuys !== false && seat.player !== state.host;
      if (automatic && seat.queuedRebuy > 0)
        throw new TableError("Your rebuy is already in for the next hand.");
      const { min, max } = rebuyRoom(state, seat);
      if (max <= 0) throw new TableError("You already have the most you can.");
      if (!Number.isInteger(command.amount) || command.amount < min || command.amount > max)
        throw new TableError(`Rebuy between ${dollarsText(min)} and ${dollarsText(max)}.`);
      state.rebuyRequests = state.rebuyRequests.filter((q) => q.player !== command.player);
      if (canSelfRebuy(state, seat)) {
        approveRebuy(state, r, command.player, command.amount, command.player, ctx);
      } else {
        state.rebuyRequests.push({ player: command.player, amount: command.amount });
        r.events.push({ type: "rebuy-request", player: command.player, amount: command.amount });
      }
      break;
    }
    case "approve-rebuy":
    case "deny-rebuy": {
      requireHost(state, command.by);
      const request = state.rebuyRequests.find((q) => q.player === command.player);
      if (!request) throw new TableError("No rebuy waiting from them.");
      state.rebuyRequests = state.rebuyRequests.filter((q) => q !== request);
      if (command.type === "deny-rebuy") {
        r.events.push({ type: "rebuy-denied", player: command.player, by: command.by });
      } else if (seatOf(state, command.player) !== null) {
        approveRebuy(state, r, command.player, request.amount, command.by, ctx);
      }
      break;
    }
    case "act": {
      handAct(state, r, ctx, command.player, command.action);
      break;
    }
    case "run-twice": {
      handRunTwice(state, r, ctx, command.player, command.yes === true);
      break;
    }
    case "seat-status": {
      const seat = requireSeat(state, command.player);
      if (command.status === null) delete seat.status;
      else if (SEAT_STATUSES.includes(command.status)) seat.status = command.status;
      else throw new TableError("Unknown seat status.");
      break;
    }
    case "rabbit": {
      // Two viewers may tap before either receives the first reveal.
      if (state.hand?.number === command.hand && state.hand?.rabbit) break;
      if (!state.hand || state.hand.number !== command.hand || !canRabbit(state.hand))
        throw new TableError("No rabbit hunt available.");
      const out = rabbitHunt(state.hand);
      state.hand = out.state;
      r.events.push(...out.events);
      break;
    }
    case "show": {
      if (state.hand?.phase !== "done" || state.handClosed) {
        throw new TableError("Show your cards between hands.");
      }
      let out: ReturnType<typeof showCards>;
      try {
        out = showCards(state.hand, command.player, command.cards);
      } catch (error) {
        throw new TableError((error as Error).message);
      }
      state.hand = out.state;
      r.events.push(...out.events);
      break;
    }
    case "pick-game": {
      if (state.choice.picker !== command.player) throw new TableError("It isn't your pick.");
      if (state.settings.game.mode !== "dealers-choice")
        throw new TableError("Not dealer's choice.");
      if (!state.settings.game.gameTypes.includes(command.game)) {
        throw new TableError("That game isn't on the list.");
      }
      pick(state, r, command.player, command.game, false, ctx);
      break;
    }
    case "react": {
      if (!REACTIONS.includes(command.kind)) throw new TableError("No such reaction.");
      // The friends are a celebration too: you may call one over to yourself.
      if (command.from === command.to && !isFriend(command.kind))
        throw new TableError("Aim it at someone else.");
      if (seatOf(state, command.to) === null) throw new TableError("They aren't at the table.");
      r.events.push({ type: "reaction", from: command.from, to: command.to, kind: command.kind });
      break;
    }
    case "side-game-toggle": {
      requireHost(state, command.by);
      const game = sideGamesOf(ctx)[command.id];
      if (!game || game.id !== command.id || typeof command.enabled !== "boolean")
        throw new TableError("Check the side game.");
      const current = state.settings.sideGames;
      const on = current.find((g) => g.id === command.id);
      if (!command.enabled) {
        if (on) setSideGame(state, r, ctx, command.by, command.id, null);
        break;
      }
      if (game.roundOver) throw new TableError(`Ask the table for a ${game.name} round.`);
      if (on && command.config === undefined) break;
      const config =
        command.config ??
        state.handSideGames?.find((g) => g.id === command.id)?.config ??
        game.defaultConfig;
      setSideGame(state, r, ctx, command.by, command.id, config);
      break;
    }
    case "propose-side-game": {
      requireSeat(state, command.player);
      if (state.status !== "open") throw new TableError("This game is ending.");
      const game = sideGamesOf(ctx)[command.id];
      if (!game || game.id !== command.id || game.roundOver)
        throw new TableError("Check the side game.");
      const config = command.config ?? null;
      checkSideGame(state, ctx, command.id, config);
      if (command.player === state.host) {
        setSideGame(state, r, ctx, command.player, command.id, config);
        break;
      }
      const id = `s${state.nextEntry}`;
      state.nextEntry += 1;
      state.sideGameIdeas = [
        ...(state.sideGameIdeas ?? []).filter((p) => p.player !== command.player),
        { id, player: command.player, game: command.id, config: structuredClone(config) },
      ];
      r.events.push({
        type: "side-game-propose",
        player: command.player,
        game: command.id,
        config: structuredClone(config),
      });
      break;
    }
    case "settings": {
      requireHost(state, command.by);
      changeSettings(state, r, command.by, command.settings, ctx);
      break;
    }
    case "tournament": {
      requireHost(state, command.by);
      changeTournament(state, r, command.by, command.changes, ctx);
      break;
    }
    case "call-bomb-pot": {
      requireHost(state, command.by);
      const play: LineupPlay = { kind: "bomb-pot", bomb: { ...state.settings.bombPot } };
      addToLineup(state, r, ctx, command.by, play, { kind: "next" });
      break;
    }
    case "lineup-add": {
      requireHost(state, command.by);
      addToLineup(state, r, ctx, command.by, command.play, command.start);
      break;
    }
    case "propose": {
      requireSeat(state, command.player);
      if (command.player === state.host) {
        // They were made the host while choosing: no need to ask.
        addToLineup(state, r, ctx, command.player, command.play, command.start);
        break;
      }
      const { play, start } = checkAddition(state, command.play, command.start, ctx);
      const waiting = state.proposals ?? [];
      const id = `p${state.nextEntry}`;
      state.nextEntry += 1;
      state.proposals = [
        ...waiting.filter((p) => p.player !== command.player),
        { id, player: command.player, play, start },
      ];
      const text = playText(state, ctx, play);
      r.events.push({ type: "lineup-propose", player: command.player, text });
      break;
    }
    case "withdraw-proposal": {
      const side = state.sideGameIdeas?.find(
        (p) => p.player === command.player && p.id === command.id,
      );
      if (side) {
        endSideGameIdea(state, r, ctx, side, command.player);
        break;
      }
      const mine =
        command.id === undefined || state.proposals?.some((p) => p.id === command.id)
          ? state.proposals?.find((p) => p.player === command.player)
          : undefined;
      if (!mine) throw new TableError("Nothing of yours is waiting.");
      endProposal(state, r, ctx, mine, command.player);
      break;
    }
    case "approve-proposal":
    case "deny-proposal": {
      requireHost(state, command.by);
      const side = state.sideGameIdeas?.find((p) => p.id === command.id);
      if (side && command.type === "deny-proposal") {
        endSideGameIdea(state, r, ctx, side, command.by);
        break;
      }
      if (side) {
        state.sideGameIdeas = state.sideGameIdeas?.filter((p) => p !== side);
        setSideGame(state, r, ctx, command.by, side.game, side.config, side.player);
        break;
      }
      const idea = state.proposals?.find((p) => p.id === command.id);
      if (!idea) throw new TableError("That idea isn't waiting any more.");
      if (command.type === "deny-proposal") {
        endProposal(state, r, ctx, idea, command.by);
        break;
      }
      state.proposals = state.proposals?.filter((p) => p !== idea);
      addToLineup(state, r, ctx, command.by, idea.play, idea.start, idea.player);
      break;
    }
    case "round-call": {
      requireSeat(state, command.player);
      if (state.status !== "open") throw new TableError("This game is ending.");
      const game = sideGamesOf(ctx)[command.id];
      if (!game?.roundOver || game.id !== command.id) throw new TableError("Check the side game.");
      if (state.roundVote) throw new TableError("The table's already voting.");
      const on = [...state.settings.sideGames, ...(state.handSideGames ?? [])];
      if (on.some((g) => g.id === game.id)) throw new TableError(`${game.name} is already on.`);
      if (voters(state).length < 2) throw new TableError("It takes two players.");
      const problem = game.checkConfig?.(command.config);
      if (problem) throw new TableError(problem);
      state.roundVote = {
        game: game.id,
        config: structuredClone(command.config),
        by: command.player,
        answers: { [command.player]: true },
        deadline: ctx.now + ROUND_VOTE_SECONDS * 1000,
      };
      r.events.push({
        type: "round-ask",
        by: command.player,
        game: game.id,
        config: structuredClone(command.config),
      });
      break;
    }
    case "round-vote": {
      requireSeat(state, command.player);
      const vote = state.roundVote;
      if (!vote) throw new TableError("There's no vote on.");
      const yes = command.yes === true;
      if (vote.answers[command.player] === yes) break;
      vote.answers[command.player] = yes;
      r.events.push({ type: "round-answer", player: command.player, game: vote.game, yes });
      break;
    }
    case "pass-host": {
      requireHost(state, command.by);
      if (state.status !== "open") throw new TableError("This game is ending.");
      if (command.to === state.host) throw new TableError("You're already the host.");
      const seat = state.seats[seatOf(state, command.to) ?? -1];
      if (!seat || seat.leaving) throw new TableError("The host has to be at the table.");
      if (seat.away) throw new TableError("They're away. Pick someone who's here.");
      state.host = command.to;
      r.events.push({ type: "host", by: command.by, to: command.to });
      break;
    }
    case "lineup-move": {
      requireHost(state, command.by);
      if (!state.lineup.some((e) => e.id === command.id)) throw new TableError("No such entry.");
      if (!Number.isInteger(command.to)) throw new TableError("Move it to a place in the lineup.");
      state.lineup = moveEntry(state.lineup, command.id, command.to);
      const to = state.lineup.findIndex((e) => e.id === command.id);
      r.events.push({ type: "lineup-move", by: command.by, id: command.id, to });
      lineupChanged(state, ctx);
      break;
    }
    case "lineup-remove": {
      requireHost(state, command.by);
      const removed = state.lineup.find((e) => e.id === command.id);
      if (!removed) throw new TableError("No such entry.");
      state.lineup = state.lineup.filter((e) => e.id !== command.id);
      const name = (id: string | null) =>
        (ctx.gameTypes ?? GAME_TYPES)[id ?? mainGameNow(state)]?.short ?? id ?? "";
      r.events.push({
        type: "lineup-remove",
        by: command.by,
        id: command.id,
        text: describePlay(removed.play, name),
      });
      lineupChanged(state, ctx);
      break;
    }
    case "main-game": {
      requireHost(state, command.by);
      const { bombAnte } = command;
      const bombPot = { ...state.settings.bombPot, ante: bombAnte ?? state.settings.bombPot.ante };
      checkSettings({ ...state.settings, game: command.game, bombPot }, ctx);
      const changed = bombPot.ante !== state.settings.bombPot.ante;
      state.settings = { ...state.settings, bombPot };
      setMainGame(
        state,
        r,
        ctx,
        command.by,
        cleanChoice(command.game),
        changed ? bombPot.ante : undefined,
      );
      break;
    }
    case "sit-this-out": {
      const ask = state.sitOut;
      if (!ask) throw new TableError("Nobody's being asked to sit out.");
      if (!ask.asked.includes(command.player)) throw new TableError("You aren't in this hand.");
      const out = command.out === true;
      ask.answers[command.player] = out;
      r.events.push({ type: "sit-this-out", player: command.player, hand: ask.hand, out });
      // Everyone's answered: no need to wait out the clock.
      if (ask.asked.every((p) => p in ask.answers)) deal(state, r, ctx);
      break;
    }
    case "connected": {
      const at = seatOf(state, command.player);
      if (at === null) break;
      const seat = state.seats[at] as SeatState;
      seat.away = !command.connected;
      if (command.connected && seat.sittingOut && !seat.leaving) {
        // Coming back doesn't sit you in by itself; the player taps "I'm back". In a sit and go
        // it does, if being away is what sat them out: every hand missed costs them blinds.
        if (seat.outWhileAway) {
          seat.sittingOut = false;
          delete seat.outWhileAway;
          r.events.push({ type: "sit-in", player: command.player });
          scheduleDeal(state, ctx.now, 0);
        }
      }
      // Gone while offered a straddle: that's a no, now.
      if (seat.away && state.hand?.phase === "straddle" && state.hand.toAct === command.player) {
        autoAct(state, r, ctx, "fold");
      }
      break;
    }
    case "start": {
      requireHost(state, command.by);
      if (state.status !== "open") throw new TableError("This game is ending.");
      if (state.started !== false) break;
      if (dealable(state).length < 2) {
        throw new TableError("Two players need to be ready before you start.");
      }
      state.started = true;
      // The wait for everyone to sit down doesn't count against the first hand.
      state.idleEndsAt = idleEnd(ctx.now);
      const t = state.settings.tournament;
      if (t) {
        const entrants = dealable(state).length;
        state.tournament = {
          level: 0,
          levelEndsAt: ctx.now + t.levelMinutes * 60_000,
          pausedLeft: null,
          entrants,
          prizes: prizesFor(t, entrants),
          finished: [],
        };
      }
      r.events.push({ type: "start", by: command.by });
      scheduleDeal(state, ctx.now, 0);
      break;
    }
    case "pause":
    case "resume": {
      requireHost(state, command.by);
      if (state.status !== "open") throw new TableError("This game is ending.");
      if (state.started === false) throw new TableError("The game hasn't started.");
      const paused = command.type === "pause";
      if (state.paused === paused) break;
      state.paused = paused;
      const clock = state.tournament;
      if (clock && paused) clock.pausedLeft = Math.max(0, clock.levelEndsAt - ctx.now);
      else if (clock) {
        clock.levelEndsAt = ctx.now + (clock.pausedLeft ?? 0);
        clock.pausedLeft = null;
      }
      r.events.push({ type: command.type, by: command.by });
      // Restart pre-deal decisions on resume. Keep the current hand's clock and
      // its normal show window so side games, rebuys and departures settle.
      if (!paused) scheduleDeal(state, ctx.now, 0);
      else if (state.handClosed) {
        closeAsk(state);
        state.choice.picker = null;
        state.deadline = null;
        state.nextDealAt = null;
      }
      break;
    }
    case "end": {
      requireHost(state, command.by);
      if (state.status === "open") {
        state.paused = false;
        state.status = "ending";
        r.events.push({ type: "ending", by: command.by });
      }
      if (!handInPlay(state)) endGame(state, r, ctx);
      break;
    }
  }
  countRoundVote(state, r, ctx);
  return tallied(r);
}

/** Adds what just happened to the badges. */
function tallied(r: TableResult): TableResult {
  if (r.events.length) r.state.badges = tallyBadges(r.state.badges ?? emptyBadges(), r.events);
  return r;
}

/**
 * The clock: the table's Durable Object calls this when `nextAlarm` comes round. A player whose
 * time ran out checks if they can, else folds; a picker who didn't pick keeps the last game; a
 * scheduled deal deals.
 */
export function wake(previous: TableState, ctx: TableContext): TableResult {
  const state = upgradeTable(structuredClone(previous));
  const r: TableResult = { state, events: [], whispers: [] };
  if (state.status === "ended") return r;
  state.idleEndsAt ??= idleEnd(ctx.now);
  if (state.deadline !== null && ctx.now >= state.deadline) {
    if (state.hand?.phase === "run-twice") {
      // Silence is a no: the board runs once.
      const out = runTwiceTimeout(state.hand, gameTypeOf(state, ctx), ctx.random);
      state.hand = out.state;
      r.events.push(...out.events);
      r.whispers.push(...out.whispers);
      afterHandStep(state, r, ctx);
    } else if (state.hand && state.hand.phase !== "done" && state.hand.toAct) {
      const gameType = gameTypeOf(state, ctx);
      const opts = options(state.hand, gameType);
      const want = opts?.kind === "bet" && opts.canCheck ? "check" : "fold";
      // A bet to answer: their time bank first, if there's any left.
      const banking = opts?.kind === "bet" && !opts.canCheck && startTimeBank(state, r, ctx);
      if (!banking) {
        const action =
          opts?.kind === "draw"
            ? "stand pat"
            : opts?.kind === "straddle"
              ? "no straddle"
              : opts?.kind === "bring-in"
                ? "bring in"
                : opts?.kind === "flip"
                  ? "flip"
                  : want;
        r.events.push({ type: "timeout", player: state.hand.toAct, action });
        autoAct(state, r, ctx, want);
      }
    } else if (state.sitOut) {
      // The "sit this one out?" window closed: deal, without whoever said they're out.
      deal(state, r, ctx);
    } else if (state.choice.picker) {
      const main = state.settings.game;
      const menu = main.mode === "dealers-choice" ? main.gameTypes : [];
      const last = [state.choice.lastPick, state.choice.game].find((g) => g && menu.includes(g));
      const game = last ?? firstChoice(state);
      pick(state, r, state.choice.picker, game, true, ctx);
    } else {
      state.deadline = null;
    }
  }
  if (state.nextDealAt !== null && ctx.now >= state.nextDealAt) deal(state, r, ctx);
  if (state.status === "open" && state.idleEndsAt && ctx.now >= state.idleEndsAt) {
    // Nobody has dealt a hand for a while: end it as the host would, after any hand in play.
    state.paused = false;
    state.status = "ending";
    r.events.push({ type: "idle-end", minutes: IDLE_END_MINUTES });
    if (!handInPlay(state)) endGame(state, r, ctx);
  }
  countRoundVote(state, r, ctx);
  return tallied(r);
}

/** When the table next needs waking, or null. */
export function nextAlarm(state: TableState): number | null {
  const idle = state.status === "open" ? (state.idleEndsAt ?? null) : null;
  const vote = state.roundVote?.deadline ?? null;
  const times = [state.deadline, state.nextDealAt, idle, vote].filter(
    (t): t is number => t !== null,
  );
  return times.length ? Math.min(...times) : null;
}

/**
 * A table opened before auto-end has no idle clock: start it from its last deal (or its opening),
 * so a game left untouched since then ends as soon as the table next wakes.
 */
export function startIdleClock(state: TableState, lastDealAt: number): void {
  if (state.status === "open" && state.idleEndsAt == null) state.idleEndsAt = idleEnd(lastDealAt);
}

/** When a game that deals nothing from `now` on ends for being idle. */
function idleEnd(now: number): number {
  return now + IDLE_END_MINUTES * 60_000;
}

// ---------------------------------------------------------------------------------------------
// Hands
// ---------------------------------------------------------------------------------------------

function deal(state: TableState, r: TableResult, ctx: TableContext) {
  state.nextDealAt = null;
  closeHand(state, r, ctx);

  for (const seat of state.seats) {
    if (!seat) continue;
    if (seat.queuedRebuy > 0) {
      seat.stack += seat.queuedRebuy;
      seat.queuedRebuy = 0;
    }
    if (seat.leaving) standUp(state, r, seat.player);
    else if (seat.away && SIT_OUT_AWAY_AFTER_HAND && !seat.sittingOut) {
      seat.sittingOut = true;
      if (state.tournament) seat.outWhileAway = true;
      r.events.push({ type: "sit-out", player: seat.player, reason: "away" });
    }
  }
  if (state.status === "ending") {
    endGame(state, r, ctx);
    return;
  }

  // A sit and go down to one player is won.
  if (state.tournament && dealable(state).length < 2) {
    endGame(state, r, ctx);
    return;
  }

  if (state.paused || state.started === false) return;
  const ready = dealable(state);
  // A sit and go deals sitters in, but not with nobody there to play: it waits for someone.
  if (state.tournament && ready.every((i) => state.seats[i]?.sittingOut)) return;
  raiseBlinds(state, r, ctx);
  if (ready.length < 2) {
    closeAsk(state);
    return;
  }

  const buttonSeat = nextSeat(state, state.buttonSeat, ready);
  const button = (state.seats[buttonSeat] as SeatState).player;

  // What's next: repeating bomb pots that fell due join the lineup, a "from now on" entry
  // becomes the main game, then the lineup's next entry or the main game.
  const next = prepareNext(state, r);

  // Dealer's choice with nothing lined up: the next player picks an orbit. That's the button
  // (an orbit and one passes it on), unless lineup hands moved the button in between: the pick
  // still passes to the seat after the last picker.
  if (!next) {
    closeAsk(state);
    const last = state.choice.lastPickSeat;
    const picker =
      last === null || last === undefined
        ? button
        : (state.seats[nextSeat(state, last, ready)] as SeatState).player;
    if (state.choice.picker !== picker) {
      state.choice.picker = picker;
      state.deadline = ctx.now + PICK_SECONDS * 1000;
      const menu =
        state.settings.game.mode === "dealers-choice" ? state.settings.game.gameTypes : [];
      r.events.push({ type: "pick-due", player: picker, gameTypes: menu });
    }
    return;
  }

  // Not the main game: everyone who'd be dealt in may sit this one out. In dealer's choice, any
  // pick but Hold'em asks too: a bomb pot before each hand, another game once, for the orbit.
  const hand = state.handNumber + 1;
  const entry = next.entryId ? state.lineup.find((e) => e.id === next.entryId) : undefined;
  const picked =
    entry?.source.kind === "pick" && !isHoldem(gameTypeById(state, ctx, next.gameType));
  const wholeOrbit = picked && !next.bomb;
  let sittingOut: string[] = [];
  if (wholeOrbit && entry?.sittingOut) {
    // Asked at the start of the orbit.
    const out = entry.sittingOut;
    sittingOut = ready
      .map((i) => (state.seats[i] as SeatState).player)
      .filter((p) => out.includes(p));
    if (ready.length - sittingOut.length >= 2) {
      for (const player of sittingOut)
        r.events.push({ type: "sit-this-out", player, hand, out: true });
    }
  } else if (!next.main || picked) {
    const ask = state.sitOut;
    // ¡Destino!: everyone who can cover the stake is offered it, and plays only if they opt in.
    const optIn = next.stake !== undefined;
    if (!ask || ask.hand !== hand || ask.next.entryId !== next.entryId) {
      const players = ready
        .map((i) => state.seats[i] as SeatState)
        .filter((seat) => !optIn || seat.stack >= (next.stake ?? 0))
        .map((seat) => seat.player);
      const seconds = optIn ? DESTINO_OFFER_SECONDS : SIT_OUT_SECONDS;
      state.sitOut = {
        hand,
        next,
        asked: players,
        answers: {},
        deadline: ctx.now + seconds * 1000,
        ...(optIn ? { optIn: true } : {}),
        ...(wholeOrbit ? { orbit: true } : {}),
      };
      state.deadline = state.sitOut.deadline;
      r.events.push({
        type: "sit-out-ask",
        hand,
        players,
        next: structuredClone(next),
        text: describeNext(state, ctx, next),
        ...(wholeOrbit ? { orbit: true } : {}),
      });
      return;
    }
    if (ctx.now < ask.deadline && !ask.asked.every((p) => p in ask.answers)) return;
    sittingOut = ask.optIn
      ? ready
          .map((i) => (state.seats[i] as SeatState).player)
          .filter((p) => ask.answers[p] !== false)
      : ask.asked.filter((p) => ask.answers[p] === true);
    if (wholeOrbit && entry) entry.sittingOut = sittingOut;
  }
  closeAsk(state);

  const bombGame = next.bomb ? gameTypeById(state, ctx, next.gameType) : null;
  const bomb = bombGame !== null && BOMB_POT.appliesTo(bombGame);
  const gameType = gameTypeById(state, ctx, next.gameType);
  const players = ready
    .map((i) => state.seats[i] as SeatState)
    .filter((p) => !sittingOut.includes(p.player));
  if (players.filter((p) => p.stack > 0).length < 2) {
    // Too few in for this lineup hand: it's skipped (the hand counts towards the entry).
    // An orbit too many sit out is skipped whole, and the next player picks.
    if (entry) {
      if (wholeOrbit) state.lineup = state.lineup.filter((e) => e.id !== entry.id);
      else playedHand(state, entry, ready.length);
      r.events.push({ type: "lineup-skip", id: entry.id, hand });
    }
    scheduleDeal(state, ctx.now, 0);
    return;
  }
  if (entry) playedHand(state, entry, ready.length);
  else {
    // A main-game hand: the lineup's first entry is a hand nearer.
    const head = state.lineup[0];
    if (head && head.wait > 0) head.wait -= 1;
  }
  state.handsSinceBombs = state.settings.repeatingBombPots.map((_, i) =>
    entry?.source.kind === "repeating" && entry.source.index === i
      ? 0
      : (state.handsSinceBombs[i] ?? 0) + 1,
  );
  state.choice.game = gameType.id;
  state.buttonSeat = buttonSeat;

  // A player who sat this one out (or ran out of chips) can't have the button: it goes to the
  // nearest player dealt in on its right, so the blinds fall where they would have.
  const buttonAt = (p: SeatState[]) =>
    p.some((x) => x.player === button)
      ? button
      : ((p.filter((x) => (seatOf(state, x.player) ?? 0) < buttonSeat).at(-1) ?? p.at(-1))
          ?.player as string);
  const sideButton = buttonAt(players);

  // A lineup hand is on the side: the bounty, the nit game and streaks pass over it, unless the
  // host said it counts.
  const uncounted = !next.main && !next.counts;

  // Side games before the deal (the button feeding the small-blind bounty).
  const sideGames = sideGamesOf(ctx);
  for (const entry of state.settings.sideGames) {
    const game = sideGames[entry.id];
    if (!game?.beforeHand || !game.worksWith(gameType)) continue;
    if (uncounted && game.skipsUncounted) continue;
    const result = game.beforeHand({
      config: entry.config,
      state: state.sideGames[entry.id],
      stacks: stacksNow(state),
      button: sideButton,
      dealtIn: players.map((p) => p.player),
    });
    state.sideGames[entry.id] = result.state;
    payOut(state, r, entry.id, result);
  }

  let plan = planFor(gameType, stakesOf(state.settings, gameType));
  if (bomb && next.bomb) {
    plan = BOMB_POT.apply(plan, { ante: next.bomb.ante, doubleBoard: next.bomb.boards === 2 });
  }
  // ¡Destino!: everyone in puts in the entry's stake.
  if (next.stake !== undefined) plan = { ...plan, ante: next.stake };

  let inHand = players.filter((p) => p.stack > 0);
  if (inHand.length < 2) return;
  // More in than the game deals (stud's seven): the player on the button sits this hand out,
  // then the next on their right, as many as it takes. The button moves every hand, so it goes
  // round the table.
  const extra = inHand.length - gameType.maxPlayers;
  if (extra > 0) {
    const sitting = rightFromButton(state, buttonSeat, inHand).slice(0, extra);
    inHand = inHand.filter((p) => !sitting.includes(p.player));
    r.events.push({
      type: "deal-limit",
      hand: state.handNumber + 1,
      game: gameType.id,
      most: gameType.maxPlayers,
      players: sitting,
    });
  }
  // A side game can't knock the button out of the hand, but if chips ran out, move it on.
  const dealtButton = buttonAt(inHand);
  state.handNumber += 1;
  // Every so often everyone gets a little of their time bank back.
  if (state.timeBanks && state.handNumber % TIME_BANK_REFILL.hands === 0) {
    const most = TIME_BANK_SECONDS * 1000;
    state.timeBanks = Object.fromEntries(
      Object.entries(state.timeBanks).map(([p, ms]) => [
        p,
        Math.min(most, ms + TIME_BANK_REFILL.seconds * 1000),
      ]),
    );
  }
  state.idleEndsAt = idleEnd(ctx.now);
  const out = startHand(
    {
      number: state.handNumber,
      plan,
      players: inHand.map((p) => ({ id: p.player, stack: p.stack })),
      button: dealtButton,
      runItTwice: state.settings.runItTwice === "ask",
      straddles: bomb ? 0 : state.settings.straddles,
      uncounted,
    },
    gameType,
    ctx.random,
  );
  state.hand = out.state;
  state.handClosed = false;
  r.events.push(...out.events);
  r.whispers.push(...out.whispers);
  afterHandStep(state, r, ctx);
}

/**
 * Players in a hand, from the one on the button (or nearest it on its right) going right: who
 * sits out first when more are in than the game deals.
 */
function rightFromButton(state: TableState, buttonSeat: number, players: SeatState[]): string[] {
  const n = state.seats.length;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const seat = state.seats[(buttonSeat - i + n) % n];
    if (seat && players.includes(seat)) out.push(seat.player);
  }
  return out;
}

/** Closes the "sit this one out?" window. */
function closeAsk(state: TableState) {
  if (!state.sitOut) return;
  if (state.deadline === state.sitOut.deadline) state.deadline = null;
  state.sitOut = null;
}

/** A hand of a lineup entry was dealt (or skipped): it starts, counts down, and ends. */
function playedHand(state: TableState, entry: LineupEntry, players: number) {
  if (entry.handsLeft === null) entry.handsLeft = lengthOf(entry, players);
  entry.handsLeft -= 1;
  if (entry.handsLeft <= 0) state.lineup = state.lineup.filter((e) => e.id !== entry.id);
}

/**
 * Gets the lineup ready for the next hand and says what it plays: repeating bomb pots that have
 * fallen due join it, "from now on" entries at its front become the main game. Null: dealer's
 * choice needs a pick first.
 */
function prepareNext(
  state: Pick<TableState, "settings" | "lineup" | "nextEntry" | "handsSinceBombs" | "choice">,
  r: TableResult | null,
): NextHand | null {
  state.settings.repeatingBombPots.forEach((repeating, index) => {
    const since = state.handsSinceBombs[index] ?? 0;
    const queued = state.lineup.some(
      (e) => e.source.kind === "repeating" && e.source.index === index,
    );
    if (since + 1 < repeating.every || queued) return;
    const { every: _, counts, ...bomb } = repeating;
    const play: LineupPlay = { kind: "bomb-pot", bomb, ...(counts ? { counts } : {}) };
    const entry = newEntry(state, play, { kind: "repeating", index });
    // It joins after what's queued to play straight away (so it waits out an orbit), but not
    // behind something lined up for later: it takes one of the main-game hands before that.
    const at = state.lineup.findIndex((e) => e.wait > 0);
    if (at < 0) state.lineup.push(entry);
    else {
      (state.lineup[at] as LineupEntry).wait -= 1;
      state.lineup.splice(at, 0, entry);
    }
    r?.events.push({ type: "lineup-add", by: null, entry: structuredClone(entry), text: "" });
  });

  for (let head = state.lineup[0]; head && head.wait === 0; head = state.lineup[0]) {
    const play = head.play;
    if (play.kind === "destino" || playLength(play).kind !== "from-now-on") break;
    state.lineup = state.lineup.slice(1);
    const gameType =
      play.kind === "game" ? play.gameType : (play.bomb.gameType ?? mainGameNow(state));
    const game: GameChoice = {
      mode: "fixed",
      gameType,
      ...(play.kind === "bomb-pot"
        ? { bomb: { boards: play.bomb.boards, ante: play.bomb.ante } }
        : {}),
    };
    state.settings = { ...state.settings, game };
    // Dealer's choice is over: its picks go.
    state.lineup = state.lineup.filter((e) => e.source.kind !== "pick");
    state.choice = { game: gameType, picker: null };
    r?.events.push({ type: "main-game", by: null, game });
  }

  const head = state.lineup[0];
  if (head && head.wait === 0) {
    const play = head.play;
    if (play.kind === "destino") {
      return { gameType: DESTINO.id, bomb: null, main: false, entryId: head.id, stake: play.stake };
    }
    if (play.kind === "bomb-pot") {
      return {
        gameType: play.bomb.gameType ?? mainGameNow(state),
        bomb: { boards: play.bomb.boards, ante: play.bomb.ante },
        main: head.source.kind === "pick",
        entryId: head.id,
        ...(play.counts ? { counts: true } : {}),
      };
    }
    return {
      gameType: play.gameType,
      bomb: null,
      main: head.source.kind === "pick",
      entryId: head.id,
      ...(play.counts ? { counts: true } : {}),
    };
  }
  const main = state.settings.game;
  if (main.mode === "fixed") {
    const bomb = main.bomb ? { boards: main.bomb.boards, ante: main.bomb.ante } : null;
    return { gameType: main.gameType, bomb, main: true, entryId: null };
  }
  return null;
}

/** The game the main game is playing now: the fixed game, or dealer's choice's last pick. */
function mainGameNow(state: Pick<TableState, "settings" | "choice">): string {
  const main = state.settings.game;
  if (main.mode === "fixed") return main.gameType;
  return state.choice.game || menuGameType(main.gameTypes[0] as string);
}

function newEntry(
  state: Pick<TableState, "nextEntry">,
  play: LineupPlay,
  source: LineupSource,
): LineupEntry {
  const id = `e${state.nextEntry}`;
  state.nextEntry += 1;
  return { id, play: structuredClone(play), wait: 0, source, handsLeft: null };
}

/** "PLO bomb pot · two boards", for the log. */
function describeNext(state: TableState, ctx: Pick<TableContext, "gameTypes">, next: NextHand) {
  const name = (id: string | null) =>
    (ctx.gameTypes ?? GAME_TYPES)[id ?? next.gameType]?.short ?? id ?? "";
  if (next.bomb) {
    return describePlay(
      { kind: "bomb-pot", bomb: { gameType: next.gameType, ...next.bomb } },
      name,
    );
  }
  const entry = state.lineup.find((e) => e.id === next.entryId);
  return entry ? describePlay(entry.play, name) : name(next.gameType);
}

/** The host adds to the lineup, or says yes to a player's idea (`proposedBy`). */
function addToLineup(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  by: string,
  asked: LineupPlay,
  askedStart: LineupStart,
  proposedBy?: string,
) {
  const { play, start } = checkAddition(state, asked, askedStart, ctx);
  const entry = newEntry(state, play, { kind: "host" });
  state.lineup = insertEntry(state.lineup, entry, start, Math.max(2, dealable(state).length));
  const placed = state.lineup.find((e) => e.id === entry.id) as LineupEntry;
  r.events.push({
    type: "lineup-add",
    by,
    entry: structuredClone(placed),
    text: playText(state, ctx, play),
    ...(proposedBy ? { proposedBy } : {}),
  });
  lineupChanged(state, ctx);
}

/** Something to line up and when, checked and with only its own fields; throws when it can't be. */
function checkAddition(
  state: TableState,
  play: LineupPlay,
  start: LineupStart,
  ctx: TableContext,
): { play: LineupPlay; start: LineupStart } {
  if (state.status !== "open") throw new TableError("This game is ending.");
  checkPlay(state, play, ctx);
  if (start?.kind === "in") {
    if (!(Number.isInteger(start.hands) && start.hands >= 0 && start.hands <= 100)) {
      throw new TableError("Start it in 0 to 100 hands.");
    }
  } else if (start?.kind !== "next" && start?.kind !== "after") {
    throw new TableError("Say when it starts.");
  }
  if (state.lineup.length >= LINEUP_MAX) throw new TableError("The lineup is full.");
  const cleaned = cleanPlay(play);
  // Bomb pots from now on are the main game: "the game in play" is settled now, not when it's reached.
  if (cleaned.kind === "bomb-pot" && playLength(cleaned).kind === "from-now-on")
    cleaned.bomb.gameType ??= mainGameNow(state);
  return {
    play: cleaned,
    start: start.kind === "in" ? { kind: "in", hands: start.hands } : { kind: start.kind },
  };
}

/** "an orbit of PLO", for the log. */
function playText(state: TableState, ctx: Pick<TableContext, "gameTypes">, play: LineupPlay) {
  const text = describePlay(
    play,
    (id) => (ctx.gameTypes ?? GAME_TYPES)[id ?? mainGameNow(state)]?.short ?? id ?? "",
  );
  return play.kind !== "destino" && play.counts ? `${text}, counting for side games` : text;
}

/** A player's idea for the lineup goes: the host said no, or they took it back. */
function endProposal(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  idea: LineupProposal,
  by: string,
) {
  state.proposals = state.proposals?.filter((p) => p !== idea);
  const text = playText(state, ctx, idea.play);
  r.events.push({ type: "lineup-propose-end", player: idea.player, by, text });
}

/** A checked play, rebuilt with only its own fields (it came from a browser). */
function cleanPlay(play: LineupPlay): LineupPlay {
  if (play.kind === "destino") return { kind: "destino", stake: play.stake };
  if (play.kind === "bomb-pot") {
    const { gameType, boards, ante } = play.bomb;
    return {
      kind: "bomb-pot",
      bomb: { gameType, boards, ante },
      ...(play.length ? { length: cleanLength(play.length) } : {}),
      ...(play.counts === true ? { counts: true } : {}),
    };
  }
  return {
    kind: "game",
    gameType: play.gameType,
    length: cleanLength(play.length),
    ...(play.counts === true ? { counts: true } : {}),
  };
}

function cleanLength(length: LineupLength): LineupLength {
  return length.kind === "hands" ? { kind: "hands", hands: length.hands } : { kind: length.kind };
}

/** A main game with only its own fields. */
function cleanChoice(game: GameChoice): GameChoice {
  if (game.mode === "fixed") {
    return game.bomb
      ? {
          mode: "fixed",
          gameType: game.gameType,
          bomb: { boards: game.bomb.boards, ante: game.bomb.ante },
        }
      : { mode: "fixed", gameType: game.gameType };
  }
  return { mode: "dealers-choice", gameTypes: [...game.gameTypes] };
}

/** Whether a lineup entry can be played here; throws TableError when not. */
function checkPlay(state: TableState, play: LineupPlay, ctx: Pick<TableContext, "gameTypes">) {
  const gameTypes = ctx.gameTypes ?? GAME_TYPES;
  if (play?.kind === "bomb-pot") {
    if (play.length) checkLength(play.length);
    // From now on it's the main game, so "the game in play" has to be one that can be a bomb pot.
    const gameType =
      play.length?.kind === "from-now-on"
        ? (play.bomb?.gameType ?? mainGameNow(state))
        : play.bomb?.gameType;
    checkBomb({ ...play.bomb, gameType: gameType ?? null }, state.settings.seats, gameTypes);
    return;
  }
  if (play?.kind === "destino") {
    if (!(Number.isInteger(play.stake) && play.stake > 0)) {
      throw new TableError("¡Destino! needs a stake.");
    }
    if (play.stake > state.settings.buyIn.max) {
      throw new TableError(`A stake of at most ${dollarsText(state.settings.buyIn.max)}.`);
    }
    return;
  }
  if (play?.kind !== "game") throw new TableError("Line up a game or a bomb pot.");
  const gameType = gameTypes[play.gameType];
  if (!gameType) throw new TableError(`No game type ${play.gameType}.`);
  if (gameType.special) {
    throw new TableError(`${gameType.name} is a hand of its own: line it up on its own.`);
  }
  const problem = stakesProblem(gameType, stakesOf(state.settings, gameType));
  if (problem) throw new TableError(problem);
  checkLength(play.length);
}

function checkLength(length: LineupLength) {
  if (length?.kind === "hands") {
    if (!(Number.isInteger(length.hands) && length.hands >= 1 && length.hands <= 100)) {
      throw new TableError("Play 1 to 100 hands.");
    }
  } else if (length?.kind !== "orbit" && length?.kind !== "from-now-on") {
    throw new TableError("Say how long it plays.");
  }
}

function checkBomb(bomb: BombPot, seats: number, gameTypes: Record<string, GameType>) {
  if (!bomb || (bomb.boards !== 1 && bomb.boards !== 2)) throw new TableError("One board or two.");
  if (!(Number.isInteger(bomb.ante) && bomb.ante > 0))
    throw new TableError("A bomb pot needs an ante.");
  if (bomb.gameType === null) return;
  const g = gameTypes[bomb.gameType];
  if (!g) throw new TableError(`No game type ${bomb.gameType}.`);
  if (!BOMB_POT.appliesTo(g)) throw new TableError(`${g.name} can't be a bomb pot.`);
  if (seats > g.maxPlayers) throw new TableError(`${g.name} seats at most ${g.maxPlayers}.`);
}

/**
 * After the host changes the lineup: if the "sit this one out?" window is open for a hand that's
 * no longer next, close it and work out the next hand again.
 */
function lineupChanged(state: TableState, ctx: TableContext) {
  const ask = state.sitOut;
  if (!ask) return;
  const head = state.lineup[0];
  if (head && head.wait === 0 && head.id === ask.next.entryId) return;
  closeAsk(state);
  scheduleDeal(state, ctx.now, 0);
}

/** The main game changes: dealer's choice picks go, and the next hand plays the new one. */
function setMainGame(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  by: string | null,
  game: GameChoice,
  /** The table's new bomb pot ante, for the log. */
  bombAnte?: number,
) {
  const event: TableEvent = {
    type: "main-game",
    by,
    game: structuredClone(game),
    ...(bombAnte === undefined ? {} : { bombAnte }),
  };
  if (game.mode === "dealers-choice" && state.settings.game.mode === "dealers-choice") {
    // Only its menu changes: the orbit being played, or the pick being made, carries on.
    state.settings = { ...state.settings, game };
    if (by !== null) r.events.push(event);
    return;
  }
  state.settings = { ...state.settings, game };
  state.lineup = state.lineup.filter((e) => e.source.kind !== "pick");
  const picking = state.choice.picker !== null;
  state.choice = {
    game: game.mode === "fixed" ? game.gameType : state.choice.game,
    picker: null,
  };
  if (picking) {
    state.deadline = null;
    scheduleDeal(state, ctx.now, 0);
  }
  if (by !== null) r.events.push(event);
  lineupChanged(state, ctx);
}

/** A game type's stakes at this table: worked out from the blinds, with the host's overrides. */
export function stakesOf(settings: TableSettings, gameType: GameType): GameStakes {
  return gameStakes(gameType, settings.stakes, settings.stakesByGame?.[gameType.id]);
}

function handAct(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  player: string,
  action: Action,
) {
  if (!state.hand || state.hand.phase === "done") throw new TableError("No hand in play.");
  const gameType = gameTypeOf(state, ctx);
  try {
    const out = dealerAct(state.hand, player, action, gameType, ctx.random);
    state.hand = out.state;
    r.events.push(...out.events);
    r.whispers.push(...out.whispers);
  } catch (error) {
    throw new TableError((error as Error).message);
  }
  stopTimeBank(state, ctx.now);
  afterHandStep(state, r, ctx);
}

function handRunTwice(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  player: string,
  yes: boolean,
) {
  if (state.hand?.phase !== "run-twice") throw new TableError("Nobody is asking to run it twice.");
  const gameType = gameTypeOf(state, ctx);
  try {
    const out = answerRunTwice(state.hand, player, yes, gameType, ctx.random);
    state.hand = out.state;
    r.events.push(...out.events);
    r.whispers.push(...out.whispers);
  } catch (error) {
    throw new TableError((error as Error).message);
  }
  afterHandStep(state, r, ctx);
}

/**
 * After the hand moves: fold anyone leaving whose turn it is (or answer no for them to running it
 * twice), then set the clock.
 */
function afterHandStep(state: TableState, r: TableResult, ctx: TableContext) {
  const hand = state.hand;
  if (!hand) return;
  if (hand.phase === "run-twice" && hand.runTwice) {
    const ask = hand.runTwice;
    const leaving = ask.asked.find(
      (id) => !(id in ask.answers) && state.seats[seatOf(state, id) ?? -1]?.leaving,
    );
    if (leaving) {
      handRunTwice(state, r, ctx, leaving, false);
      return;
    }
    // The question's clock starts once; answers don't reset it.
    if (!r.events.some((e) => e.type === "run-twice-ask") && state.deadline !== null) return;
    state.deadline = ctx.now + RUN_TWICE_SECONDS * 1000;
    return;
  }
  const toAct = hand.toAct;
  if (hand.phase !== "done" && toAct) {
    const seat = state.seats[seatOf(state, toAct) ?? -1];
    // Someone leaving folds; someone away doesn't straddle, and their Destino cards turn over.
    if (seat?.leaving || ((hand.phase === "straddle" || hand.phase === "flip") && seat?.away)) {
      autoAct(state, r, ctx, "fold");
      return;
    }
    // Sitting out of a sit and go: dealt in, and checked or folded straight away.
    if (state.tournament && seat?.sittingOut) {
      autoAct(state, r, ctx, "check");
      return;
    }
    const seconds =
      hand.phase === "straddle"
        ? STRADDLE_SECONDS
        : hand.phase === "flip"
          ? FLIP_SECONDS
          : state.settings.turnSeconds + bigDecision(state, hand, toAct, ctx);
    state.turnSeconds = seconds;
    state.deadline = ctx.now + seconds * 1000;
    return;
  }
  state.deadline = null;
  if (hand.phase === "done") {
    for (const id of hand.order) {
      const at = seatOf(state, id);
      if (at !== null) (state.seats[at] as SeatState).stack = hand.players[id]?.stack ?? 0;
    }
    const showdown = Object.keys(hand.shown).length > 0;
    state.nextDealAt =
      ctx.now +
      (showdown
        ? Math.max(AFTER_SHOWDOWN_MS, runoutTime(state, hand, r.events))
        : showingCounts(state, ctx)
          ? TIME_TO_SHOW_MS
          : BETWEEN_HANDS_MS);
  }
}

/** The seconds a big pot, or a big bet to answer, adds to the player to act's clock. */
function bigDecision(state: TableState, hand: HandState, toAct: string, ctx: TableContext): number {
  const opts = options(hand, gameTypeOf(state, ctx));
  if (opts?.kind !== "bet" || opts.canCheck) return 0;
  const blind = state.settings.stakes.bigBlind;
  const stack = hand.players[toAct]?.stack ?? 0;
  const call = opts.toCall;
  if (call >= BIG_CALL.call * blind || (call >= BIG_CALL.least * blind && call * 2 >= stack))
    return BIG_CALL.seconds;
  const pot = Object.values(hand.players).reduce((sum, p) => sum + p.total, 0);
  return pot >= BIG_POT.pot * blind ? BIG_POT.seconds : 0;
}

/** Whether a side game this hand counts a win only when it's shown. */
function showingCounts(state: TableState, ctx: TableContext): boolean {
  const sideGames = sideGamesOf(ctx);
  const uncounted = state.hand?.uncounted;
  return (state.handSideGames ?? state.settings.sideGames).some(
    (g) => sideGames[g.id]?.countsShown && !(uncounted && sideGames[g.id]?.skipsUncounted),
  );
}

/** How long a runout takes to show, or 0 when the hand didn't end in one (runout.ts). */
function runoutTime(state: TableState, hand: HandState, events: LogEvent[]): number {
  // Streets dealt by the action (or the answer) that ended the hand.
  const streets = events.filter((e) => e.type === "board" && e.board === 0).length;
  if (!streets) return 0;
  const pot = Object.values(hand.players).reduce((sum, p) => sum + p.total, 0);
  return runoutMs({
    streets,
    potInBlinds: pot / state.settings.stakes.bigBlind,
    boards: hand.boards.length,
    runs: hand.runs === 2 ? 2 : 1,
    awards: new Set(
      events.flatMap((e) => (e.type === "award" ? [`${e.board}:${e.pot}:${e.way}`] : [])),
    ).size,
  });
}

/** The timer's (or a leaving player's) action: check if they can, else fold. */
function autoAct(state: TableState, r: TableResult, ctx: TableContext, want: "check" | "fold") {
  const hand = state.hand;
  if (!hand?.toAct) return;
  const gameType = gameTypeOf(state, ctx);
  const opts = options(hand, gameType);
  let action: Action;
  if (opts?.kind === "draw")
    action = opts.pendingFaceUp ? { type: "keep" } : { type: "draw", discard: [] };
  else if (opts?.kind === "straddle") action = { type: "no-straddle" };
  else if (opts?.kind === "bring-in") action = { type: "bring-in" };
  else if (opts?.kind === "flip") action = { type: "flip" };
  else action = want === "check" && opts?.canCheck ? { type: "check" } : { type: "fold" };
  handAct(state, r, ctx, hand.toAct, action);
}

/** Runs the finished hand's side games, once anyone who wanted to has shown. */
function closeHand(state: TableState, r: TableResult, ctx: TableContext) {
  const hand = state.hand;
  if (!hand || state.handClosed || hand.phase !== "done") return;
  state.handClosed = true;
  const gameType = gameTypeOf(state, ctx);
  const sideGames = sideGamesOf(ctx);
  const summary = summarize(hand);
  for (const entry of state.handSideGames ?? state.settings.sideGames) {
    const game = sideGames[entry.id];
    if (!game?.worksWith(gameType)) continue;
    if (hand.uncounted && game.skipsUncounted) continue;
    const result = game.afterHand({
      config: entry.config,
      state: state.sideGames[entry.id],
      stacks: stacksNow(state),
      hand: summary,
    });
    state.sideGames[entry.id] = result.state;
    payOut(state, r, entry.id, result);
  }
  if (state.handSideGames) {
    syncSideGames(state, r, ctx, state.handSideGames, state.settings.sideGames);
    delete state.handSideGames;
  }
  endRounds(state, ctx);
  if (state.tournament) {
    finishBusted(state, r, hand);
    return;
  }
  for (const seat of state.seats) {
    if (seat && seat.stack === 0 && !seat.sittingOut && seat.queuedRebuy === 0) {
      seat.sittingOut = true;
      r.events.push({ type: "sit-out", player: seat.player, reason: "broke" });
    }
  }
}

/** The public facts of a finished hand, for the side games. */
export function summarize(hand: HandState): HandSummary {
  const n = hand.order.length;
  // Run twice: side games see only the first run. The second run only moves chips.
  const twice = hand.runs === 2;
  return {
    number: hand.number,
    game: hand.plan.gameTypeId,
    modifiers: [...hand.plan.modifiers],
    button: hand.order[0] as string,
    smallBlindSeat: (n === 2 ? hand.order[0] : hand.order[1]) as string,
    dealtIn: [...hand.order],
    won: { ...(twice ? (hand.firstRunWon ?? {}) : hand.won) },
    // A whole hand only: showing one card claims nothing.
    shown: Object.fromEntries(
      Object.entries(hand.shown)
        .filter(([id, cards]) => cards.length === hand.players[id]?.hole.length)
        .map(([id, cards]) => [id, [...cards]]),
    ),
    boards: (twice ? hand.boards.slice(0, 1) : hand.boards).map((b) => [...b]),
  };
}

/** Moves a side game's chips between stacks (and its kitty), and logs it; then any more it has. */
function payOut(
  state: TableState,
  r: TableResult,
  game: string,
  result: SideGamePayout & Pick<SideGameResult<unknown>, "more">,
) {
  logPayout(state, r, game, result);
  for (const more of result.more ?? []) logPayout(state, r, game, more);
}

function logPayout(state: TableState, r: TableResult, game: string, payout: SideGamePayout) {
  const { transfers, notes, kind, paidIn } = payout;
  const applied: Transfer[] = [];
  for (const t of transfers) {
    const fromSeat = t.from === null ? null : state.seats[seatOf(state, t.from) ?? -1];
    const toSeat = t.to === null ? null : state.seats[seatOf(state, t.to) ?? -1];
    if (t.from !== null && !fromSeat) continue;
    const amount = fromSeat ? Math.min(t.amount, fromSeat.stack) : t.amount;
    if (amount <= 0) continue;
    if (fromSeat) fromSeat.stack -= amount;
    if (toSeat) toSeat.stack += amount;
    else if (t.to !== null) ledgerOf(state, t.to).cashedOut += amount;
    applied.push({ ...t, amount });
  }
  const text = notes.map((n) => n.text).join("; ");
  if (applied.length || notes.length) {
    r.events.push({
      type: "side-game",
      game,
      player: notes[0]?.player ?? null,
      text,
      transfers: applied,
      ...(kind ? { kind } : {}),
      ...(paidIn ? { paidIn } : {}),
    });
  }
}

// ---------------------------------------------------------------------------------------------
// The sit and go (tournament.ts)
// ---------------------------------------------------------------------------------------------

function finishOf(state: TableState, player: string): Finish | undefined {
  return state.tournament?.finished.find((f) => f.player === player);
}

/** A place is taken: into the log, and any prize into the ledger. */
function recordFinish(state: TableState, r: TableResult, finish: Finish) {
  state.tournament?.finished.push(finish);
  ledgerOf(state, finish.player).cashedOut += finish.prize;
  r.events.push({ type: "finish", ...finish });
}

/** After a hand: whoever ran out of chips takes their place. */
function finishBusted(state: TableState, r: TableResult, hand: HandState) {
  const t = state.tournament;
  if (!t) return;
  const out = state.seats.flatMap((seat) =>
    seat && seat.stack === 0 && !finishOf(state, seat.player)
      ? // Out of chips, so what they put in is what they started the hand with.
        [{ player: seat.player, started: hand.players[seat.player]?.total ?? 0 }]
      : [],
  );
  for (const finish of placesFor(out, dealable(state).length, t.prizes)) {
    const seat = state.seats[seatOf(state, finish.player) as number] as SeatState;
    seat.sittingOut = true;
    delete seat.outWhileAway;
    recordFinish(state, r, finish);
  }
}

/** The blind clock, at each deal: a level that has run out moves on (one level a deal). */
function raiseBlinds(state: TableState, r: TableResult, ctx: TableContext) {
  const t = state.tournament;
  const settings = state.settings.tournament;
  if (!t || !settings || ctx.now < t.levelEndsAt) return;
  t.level += 1;
  const length = settings.levelMinutes * 60_000;
  // The clock carries on from when the level ended, unless a whole level has gone by since.
  t.levelEndsAt = t.levelEndsAt + length > ctx.now ? t.levelEndsAt + length : ctx.now + length;
  const { smallBlind, bigBlind, ante } = levelBlinds(t.level);
  state.settings = { ...state.settings, stakes: { smallBlind, bigBlind, ante } };
  r.events.push({ type: "level", level: t.level + 1, smallBlind, bigBlind });
}

/**
 * The end: the last player with chips wins. Ended before that (the host, or nobody playing), it's
 * called off: every entry goes back and nobody's owed anything.
 */
function finishTournament(state: TableState, r: TableResult) {
  const last = dealable(state);
  if (state.tournament && last.length === 1) {
    const { player } = state.seats[last[0] as number] as SeatState;
    recordFinish(state, r, { player, place: 1, prize: state.tournament.prizes[0] ?? 0 });
    return;
  }
  for (const ledger of Object.values(state.ledger)) ledger.cashedOut = ledger.boughtIn;
  if (state.tournament) state.tournament.finished = [];
  r.events.push({ type: "called-off" });
}

/**
 * The host changes the sit and go. Before the start, anything, but the entry fee only while nobody
 * else has paid it. Once it's running, only how long the levels last.
 */
function changeTournament(
  state: TableState,
  r: TableResult,
  by: string,
  changes: Partial<TournamentSettings>,
  ctx: TableContext,
) {
  const old = state.settings.tournament;
  if (!old) throw new TableError("This isn't a sit and go.");
  if (state.status !== "open") throw new TableError("This game is ending.");
  const next: TournamentSettings = {
    entry: changes.entry ?? old.entry,
    startingStack: changes.startingStack ?? old.startingStack,
    levelMinutes: changes.levelMinutes ?? old.levelMinutes,
    payouts: changes.payouts === undefined ? old.payouts : changes.payouts,
  };
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (same(next, old)) return;
  if (state.tournament && !same({ ...next, levelMinutes: old.levelMinutes }, old)) {
    throw new TableError("Once it's started, only the level length can change.");
  }
  if (next.entry !== old.entry && Object.keys(state.ledger).some((p) => p !== by)) {
    throw new TableError("Someone has already entered at this fee.");
  }
  const { startingStack } = next;
  const settings = {
    ...state.settings,
    tournament: next,
    buyIn: { min: startingStack, max: startingStack },
  };
  checkSettings(settings, ctx);
  state.settings = settings;
  const t = state.tournament;
  if (t) {
    // The level being played gets longer or shorter by the difference.
    const change = (next.levelMinutes - old.levelMinutes) * 60_000;
    if (t.pausedLeft !== null) t.pausedLeft = Math.max(0, t.pausedLeft + change);
    else t.levelEndsAt = Math.max(ctx.now, t.levelEndsAt + change);
  } else {
    for (const seat of state.seats) if (seat) seat.stack = startingStack;
    for (const ledger of Object.values(state.ledger)) ledger.boughtIn = next.entry;
  }
  r.events.push({ type: "settings", by, settings: structuredClone(settings) });
}

function tournamentView(state: TableState): TournamentView | null {
  const settings = state.settings.tournament;
  if (!settings) return null;
  const t = state.tournament;
  const level = t?.level ?? 0;
  const seated = state.seats.filter(Boolean).length;
  const entrants = t?.entrants ?? seated;
  return {
    ...structuredClone(settings),
    level: level + 1,
    blinds: levelBlinds(level),
    next: levelBlinds(level + 1),
    levelEndsAt: t && t.pausedLeft === null ? t.levelEndsAt : null,
    pausedLeft: t?.pausedLeft ?? null,
    entrants,
    left: entrants - (t?.finished.length ?? 0),
    prizes: t ? [...t.prizes] : prizesFor(settings, seated),
    finished: structuredClone(t?.finished ?? []),
  };
}

// ---------------------------------------------------------------------------------------------
// Seats, rebuys, settings, the end
// ---------------------------------------------------------------------------------------------

/** A player's chips, with a rebuy on its way. During a hand, what they started it with. */
const chipsOf = (seat: SeatState) => seat.stack + seat.queuedRebuy;

/**
 * The most a player may have in front of them after buying in or rebuying: the biggest stack at the
 * table (not counting `except`, their own), or the most you can buy in for if nobody has more.
 */
function mostChips(state: TableState, except?: SeatState): number {
  const { buyIn, matchStack, tournament } = state.settings;
  if (matchStack === false || tournament) return buyIn.max;
  return Math.max(
    buyIn.max,
    ...state.seats.flatMap((s) => (s && s !== except ? [chipsOf(s)] : [])),
  );
}

/** How much a player may add. */
function rebuyRoom(state: TableState, seat: SeatState): { min: number; max: number } {
  const max = Math.max(0, mostChips(state, seat) - chipsOf(seat));
  // Close to it already, a small one is fine.
  return { min: Math.min(state.settings.buyIn.min, max), max };
}

function canSelfRebuy(state: TableState, seat: SeatState) {
  return (
    seat.player === state.host ||
    (state.settings.autoRebuys !== false && seat.queuedRebuy === 0) ||
    (seat.stack === 0 && seat.queuedRebuy === 0 && !liveInHand(state, seat.player))
  );
}

function approveRebuy(
  state: TableState,
  r: TableResult,
  player: string,
  amount: number,
  by: string,
  ctx: TableContext,
) {
  const seat = requireSeat(state, player);
  const broke = seat.stack + seat.queuedRebuy === 0;
  ledgerOf(state, player).boughtIn += amount;
  if (liveInHand(state, player) || (state.hand && !state.handClosed)) seat.queuedRebuy += amount;
  else seat.stack += amount;
  // A player sat out for going broke is dealt back in; one who chose to sit out stays out.
  if (seat.sittingOut && broke) {
    seat.sittingOut = false;
    r.events.push({ type: "sit-in", player });
  }
  r.events.push({ type: "rebuy", player, amount, approvedBy: by });
  scheduleDeal(state, ctx.now, 0);
}

function standUp(state: TableState, r: TableResult, player: string) {
  const at = seatOf(state, player);
  if (at === null) return;
  const seat = state.seats[at] as SeatState;
  if (state.settings.tournament) {
    // Before the start their entry goes back. Once they're out, any prize is already theirs.
    if (!state.tournament) delete state.ledger[player];
    state.seats[at] = null;
    r.events.push({ type: "stand", player, stack: seat.stack });
    return;
  }
  let stack = seat.stack + seat.queuedRebuy;
  const inHand = state.hand?.players[player];
  if (inHand && state.hand && state.hand.phase !== "done" && inHand.folded)
    stack = inHand.stack + seat.queuedRebuy;
  ledgerOf(state, player).cashedOut += stack;
  state.seats[at] = null;
  state.rebuyRequests = state.rebuyRequests.filter((q) => q.player !== player);
  state.proposals = state.proposals?.filter((p) => p.player !== player);
  state.sideGameIdeas = state.sideGameIdeas?.filter((p) => p.player !== player);
  r.events.push({ type: "stand", player, stack });
}

/** The side games with one changed (`config` null: off). */
function withSideGame(state: TableState, id: string, config: unknown): TableSettings["sideGames"] {
  const now = state.settings.sideGames;
  if (config === null) return now.filter((g) => g.id !== id);
  return now.some((g) => g.id === id)
    ? now.map((g) => (g.id === id ? { id, config } : g))
    : [...now, { id, config }];
}

/** Whether a side game can be changed to this here; throws TableError when not. */
function checkSideGame(state: TableState, ctx: TableContext, id: string, config: unknown) {
  if (config === null) return;
  checkSettings({ ...state.settings, sideGames: withSideGame(state, id, config) }, ctx);
}

/** The host changes one side game, or says yes to a player's idea for it (`proposedBy`). */
function setSideGame(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  by: string,
  id: string,
  config: unknown,
  proposedBy?: string,
) {
  checkSideGame(state, ctx, id, config);
  setSideGames(state, r, ctx, withSideGame(state, id, structuredClone(config)));
  r.events.push({
    type: "settings",
    by,
    settings: structuredClone(state.settings),
    sideGame: {
      game: id,
      config: structuredClone(config),
      ...(proposedBy ? { proposedBy } : {}),
    },
  });
}

/** A player's idea for a side game goes: the host said no, or they took it back. */
function endSideGameIdea(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  idea: SideGameIdea,
  by: string,
) {
  state.sideGameIdeas = state.sideGameIdeas?.filter((p) => p !== idea);
  const name = sideGamesOf(ctx)[idea.game]?.name ?? idea.game;
  r.events.push({
    type: "lineup-propose-end",
    player: idea.player,
    by,
    text: idea.config === null ? `switching ${name} off` : name,
  });
}

/** What's left of a player's time bank, in ms. */
function timeBankOf(state: TableState, player: string): number {
  return state.timeBanks?.[player] ?? TIME_BANK_SECONDS * 1000;
}

/**
 * The player to act is out of time: starts their time bank, or says there's none to start (it has
 * just run out, it's empty, or they aren't there to use it).
 */
function startTimeBank(state: TableState, r: TableResult, ctx: TableContext): boolean {
  const player = state.hand?.toAct;
  const seat = player ? state.seats[seatOf(state, player) ?? -1] : null;
  if (!player || !seat) return false;
  if (state.banking?.player === player) {
    state.timeBanks = { ...state.timeBanks, [player]: 0 };
    delete state.banking;
    return false;
  }
  const left = timeBankOf(state, player);
  if (left < 1000 || seat.away || seat.leaving || seat.sittingOut) return false;
  state.banking = { player, since: ctx.now };
  state.deadline = ctx.now + left;
  r.events.push({ type: "time-bank", player, seconds: Math.round(left / 1000) });
  return true;
}

/** Someone acted: a time bank that was running stops, less what it used. */
function stopTimeBank(state: TableState, now: number) {
  const running = state.banking;
  if (!running) return;
  const left = Math.max(0, timeBankOf(state, running.player) - (now - running.since));
  state.timeBanks = { ...state.timeBanks, [running.player]: left };
  delete state.banking;
}

/** Who has a vote: everyone seated who isn't on their way out. */
function voters(state: TableState): string[] {
  return state.seats.flatMap((s) => (s && !s.leaving ? [s.player] : []));
}

/**
 * Counts the vote on a round, after anything that could settle it: an answer, someone sitting or
 * standing, or its time running out. More than half the table saying yes starts it next hand.
 */
function countRoundVote(state: TableState, r: TableResult, ctx: TableContext) {
  const vote = state.roundVote;
  if (!vote) return;
  if (state.status !== "open") {
    delete state.roundVote;
    return;
  }
  const all = voters(state);
  const yes = all.filter((p) => vote.answers[p] === true).length;
  const no = all.filter((p) => vote.answers[p] === false).length;
  const passed = all.length >= 2 && yes * 2 > all.length;
  if (!passed && all.length >= 2 && no * 2 < all.length && ctx.now < vote.deadline) return;
  delete state.roundVote;
  r.events.push({ type: "round-vote", game: vote.game, passed, yes, of: all.length });
  if (!passed) return;
  state.lastRounds = { ...state.lastRounds, [vote.game]: vote.config };
  const entry = { id: vote.game, config: vote.config };
  setSideGames(state, r, ctx, [...state.settings.sideGames, entry]);
}

/** A side game played by the round goes off once its round is over, until the next vote. */
function endRounds(state: TableState, ctx: TableContext) {
  const sideGames = sideGamesOf(ctx);
  const over = state.settings.sideGames.filter((g) =>
    sideGames[g.id]?.roundOver?.(state.sideGames[g.id]),
  );
  if (!over.length) return;
  for (const g of over) {
    state.lastRounds = { ...state.lastRounds, [g.id]: g.config };
    delete state.sideGames[g.id];
  }
  state.settings = {
    ...state.settings,
    sideGames: state.settings.sideGames.filter((g) => !over.includes(g)),
  };
}

/** The side games change. A hand keeps its own through the voluntary show window and settlement. */
function setSideGames(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  next: TableSettings["sideGames"],
) {
  const now = state.settings.sideGames;
  if (state.handClosed) syncSideGames(state, r, ctx, now, next);
  else if (JSON.stringify(next) !== JSON.stringify(now)) state.handSideGames ??= now;
  state.settings = { ...state.settings, sideGames: next };
}

function syncSideGames(
  state: TableState,
  r: TableResult,
  ctx: TableContext,
  previous: TableSettings["sideGames"],
  next: TableSettings["sideGames"],
) {
  const sideGames = sideGamesOf(ctx);
  const kept = new Set(next.map((s) => s.id));
  for (const old of previous) {
    if (kept.has(old.id)) continue;
    const game = sideGames[old.id];
    if (game?.onGameEnd) {
      const result = game.onGameEnd({
        config: old.config,
        state: state.sideGames[old.id],
        stacks: stacksNow(state),
      });
      payOut(state, r, old.id, result);
    }
    delete state.sideGames[old.id];
  }
  for (const entry of next) {
    if (!(entry.id in state.sideGames)) {
      state.sideGames[entry.id] = sideGames[entry.id]?.initial(entry.config);
    }
  }
}

function changeSettings(
  state: TableState,
  r: TableResult,
  by: string,
  settings: TableSettings,
  ctx: TableContext,
) {
  settings = normalizeSettings(settings);
  // Rounds are the table's: settings neither start one nor stop one (a sheet opened before a round
  // started would otherwise call it off).
  const byRound = (g: { id: string }) => !!sideGamesOf(ctx)[g.id]?.roundOver;
  settings.sideGames = [
    ...settings.sideGames.filter((g) => !byRound(g)),
    ...state.settings.sideGames.filter(byRound),
  ];
  checkSettings(settings, ctx);
  if (settings.seats < state.seats.length) {
    if (state.seats.slice(settings.seats).some((s) => s)) {
      throw new TableError("Someone is sitting in a seat you'd remove.");
    }
    state.seats = state.seats.slice(0, settings.seats);
  } else {
    while (state.seats.length < settings.seats) state.seats.push(null);
  }
  setSideGames(state, r, ctx, settings.sideGames);
  const choiceChanged = JSON.stringify(settings.game) !== JSON.stringify(state.settings.game);
  // Repeating bomb pots keep their count by place; one removed leaves its queued bomb pot as the
  // host's own (they can take it out).
  const repeating = settings.repeatingBombPots.length;
  state.handsSinceBombs = settings.repeatingBombPots.map((_, i) => state.handsSinceBombs[i] ?? 0);
  for (const e of state.lineup) {
    if (e.source.kind === "repeating" && e.source.index >= repeating) e.source = { kind: "host" };
  }
  state.settings = settings;
  if (choiceChanged) setMainGame(state, r, ctx, null, settings.game);
  r.events.push({ type: "settings", by, settings });
  // Nobody's left waiting for a yes that isn't needed any more.
  if (settings.autoRebuys) {
    for (const { player, amount } of state.rebuyRequests)
      if (seatOf(state, player) !== null) approveRebuy(state, r, player, amount, by, ctx);
    state.rebuyRequests = [];
  }
}

function pick(
  state: TableState,
  r: TableResult,
  player: string,
  game: string,
  auto: boolean,
  ctx: TableContext,
) {
  // The pick joins the lineup as an orbit and one more hand (lineup.ts, lengthOf), so the button
  // ends it one seat further on and the pick passes to the left: everyone gets a turn.
  const bomb = menuBomb(game);
  const length: LineupLength = { kind: "orbit" };
  const play: LineupPlay = bomb
    ? {
        kind: "bomb-pot",
        bomb: {
          gameType: bomb.gameType,
          boards: bomb.boards,
          ante: state.settings.bombPot.ante,
        },
        length,
      }
    : { kind: "game", gameType: game, length };
  const entry = newEntry(state, play, { kind: "pick", player });
  state.lineup = insertEntry(state.lineup, entry, { kind: "next" }, dealable(state).length);
  state.choice = {
    game: menuGameType(game),
    picker: null,
    lastPick: game,
    lastPickSeat: seatOf(state, player) ?? state.choice.lastPickSeat ?? null,
  };
  state.deadline = null;
  r.events.push({ type: "game-pick", player, game, auto });
  scheduleDeal(state, ctx.now, 0);
}

function endGame(state: TableState, r: TableResult, ctx: TableContext) {
  closeHand(state, r, ctx);
  const sideGames = sideGamesOf(ctx);
  for (const entry of state.settings.sideGames) {
    const game = sideGames[entry.id];
    if (!game?.onGameEnd) continue;
    const result = game.onGameEnd({
      config: entry.config,
      state: state.sideGames[entry.id],
      stacks: stacksNow(state),
    });
    state.sideGames[entry.id] = result.state;
    payOut(state, r, entry.id, result);
  }
  const stacks: Record<string, number> = {};
  for (const seat of state.seats) {
    if (!seat) continue;
    const stack = seat.stack + seat.queuedRebuy;
    stacks[seat.player] = stack;
    // Tournament chips aren't money: the ledger gets prizes instead.
    if (!state.settings.tournament) ledgerOf(state, seat.player).cashedOut += stack;
  }
  if (state.settings.tournament) finishTournament(state, r);
  state.seats = state.seats.map(() => null);
  state.status = "ended";
  state.deadline = null;
  state.nextDealAt = null;
  state.sitOut = null;
  state.rebuyRequests = [];
  delete state.proposals;
  delete state.sideGameIdeas;
  delete state.banking;
  delete state.roundVote;
  r.events.push({ type: "game-end", stacks, ledger: structuredClone(state.ledger) });
}

// ---------------------------------------------------------------------------------------------
// What a player sees
// ---------------------------------------------------------------------------------------------

export interface TableView {
  /** The sit and go: its level, clock, prizes and who's out. Null (or missing) in other games. */
  tournament?: TournamentView | null;
  id: string;
  name: string;
  host: string;
  status: Status;
  paused: boolean;
  /** False while everyone's sitting down and the host hasn't started the game. */
  started: boolean;
  settings: TableSettings;
  handSideGames?: TableSettings["sideGames"];
  seats: ({
    seat: number;
    canSelfRebuy?: boolean;
    /** Your own: the least and most you may add now (`max` 0: you have as much as anyone). */
    rebuy?: { min: number; max: number };
    rebuyQueued?: boolean;
    /** Public commitments and approved chips awaiting the next deal, both excluded from stack. */
    inPot?: number;
    queuedRebuy?: number;
    status?: SeatStatus;
    player: string;
    stack: number;
    sittingOut: boolean;
    away: boolean;
    leaving: boolean;
    /** What's left of their time bank, in ms (as it was when it started, while it's running). */
    timeBank?: number;
  } | null)[];
  buttonSeat: number | null;
  handNumber: number;
  game: string;
  /** The hand as this viewer may see it (view.ts). */
  hand: HandView | null;
  /** The finished hand is waiting for shows before the next deal. */
  betweenHands: boolean;
  deadline: number | null;
  nextDealAt: number | null;
  picker: string | null;
  /** The last dealer's-choice pick, as it's on the menu (menu.ts). */
  lastPick?: string;
  /** The live state of each side game, for the strip. */
  strip: { id: string; icon: string; text: string }[];
  /** Each side game's count per player for their seat (the nit game's buttons), by side game id. */
  sideCounts: Record<string, Record<string, number>>;
  /**
   * The lineup, for everyone: the main game, what's coming with the hands each covers, the
   * repeating bomb pots, and what the next hand plays ("Next: PLO bomb pot · two boards"). Only
   * the host may change it.
   */
  lineup: LineupView;
  /**
   * "Sit this one out?": open before a hand that isn't the main game, and for a dealer's-choice
   * pick that isn't Hold'em (once for its orbit; a bomb pot before each hand). Everyone in `asked` may
   * answer with the `sit-this-out` command until `deadline` (ms since epoch); unanswered is in.
   * `answers[player]` is true for out, false for in. Null when nobody's being asked.
   */
  sitOut: {
    hand: number;
    next: NextHand;
    asked: string[];
    answers: Record<string, boolean>;
    deadline: number;
    /** ¡Destino!'s offer: unanswered is a pass; answer false to opt in. */
    optIn?: boolean;
    /** The answer is for the whole orbit (a dealer's-choice pick). */
    orbit?: true;
  } | null;
  /**
   * Every playable game type's stakes at this table, by id: worked out from the blinds, with
   * the host's overrides (`settings.stakesByGame`).
   */
  stakesByGame: Record<string, GameStakes>;
  /** Rebuys waiting: the host sees all of them, a player only their own. */
  rebuyRequests: { player: string; amount: number }[];
  /** Players' ideas for the lineup, waiting for the host. Everyone sees them. */
  proposals: LineupProposal[];
  /** Players' ideas for the side games, waiting for the host. Everyone sees them. */
  sideGameIdeas: SideGameIdea[];
  /** What sitting down now may cost: up to the biggest stack at the table (`matchStack`). */
  buyIn: { min: number; max: number };
  /** How long the player to act was given, in seconds (not counting their time bank). */
  turnSeconds: number;
  /** Whose time bank is running: `deadline` is when it's gone. Null when nobody's. */
  banking: string | null;
  /** The vote on a round of a side game, or null. Everyone sees who's said what. */
  roundVote: (RoundVote & { /** How many yeses start it. */ needed: number }) | null;
  /** For each side game played by the round: what the next one starts from (the last one's). */
  rounds: Record<string, unknown>;
  ledger: Record<string, Ledger>;
  /**
   * Each player's badges this game, by username: hands won and the current streak (hands won in
   * a row), from the log, first run only (stats.ts).
   */
  stats: Record<string, GameBadge>;
}

export function tableView(
  state: TableState,
  viewer: string | null,
  ctx: Pick<TableContext, "gameTypes" | "sideGames"> & { name?: (player: string) => string } = {},
): TableView {
  const gameTypes = ctx.gameTypes ?? GAME_TYPES;
  const sideGames = sideGamesOf(ctx);
  const hand = state.hand;
  const live = hand && hand.phase !== "done" ? hand : null;
  const gameType = gameTypes[hand?.plan.gameTypeId ?? state.choice.game];
  return {
    id: state.id,
    name: state.name,
    host: state.host,
    status: state.status,
    paused: state.paused,
    started: state.started !== false,
    settings: state.settings,
    ...(state.settings.tournament ? { tournament: tournamentView(state) } : {}),
    handSideGames: state.handSideGames,
    seats: state.seats.map((seat, i) => {
      if (!seat) return null;
      const inHand = live?.players[seat.player];
      return {
        seat: i,
        ...(viewer === seat.player
          ? {
              canSelfRebuy: canSelfRebuy(state, seat),
              rebuyQueued: seat.queuedRebuy > 0,
              rebuy: rebuyRoom(state, seat),
            }
          : {}),
        status: seat.status,
        player: seat.player,
        stack: inHand ? inHand.stack : seat.stack,
        ...(inHand?.total ? { inPot: inHand.total } : {}),
        ...(seat.queuedRebuy ? { queuedRebuy: seat.queuedRebuy } : {}),
        sittingOut: seat.sittingOut,
        away: seat.away,
        leaving: seat.leaving,
        timeBank: timeBankOf(state, seat.player),
      };
    }),
    buttonSeat: state.buttonSeat,
    handNumber: state.handNumber,
    game: hand?.plan.gameTypeId ?? state.choice.game,
    hand: hand && gameType ? handView(hand, viewer, gameType, state.deadline) : null,
    betweenHands: !!hand && hand.phase === "done",
    deadline: state.deadline,
    nextDealAt: state.nextDealAt,
    picker: state.choice.picker,
    ...(state.choice.lastPick ? { lastPick: state.choice.lastPick } : {}),
    strip: (state.handSideGames ?? state.settings.sideGames).flatMap((entry) => {
      const game = sideGames[entry.id];
      if (!game) return [];
      const text = game.strip(
        entry.config,
        state.sideGames[entry.id],
        ctx.name ?? ((id: string) => id),
      );
      return text ? [{ id: entry.id, icon: game.icon, text }] : [];
    }),
    sideCounts: Object.fromEntries(
      (state.handSideGames ?? state.settings.sideGames).flatMap((entry) => {
        const game = sideGames[entry.id];
        return game?.counts
          ? [[entry.id, game.counts(entry.config, state.sideGames[entry.id])]]
          : [];
      }),
    ),
    lineup: lineupView(state),
    sitOut: state.sitOut ? structuredClone(state.sitOut) : null,
    stakesByGame: Object.fromEntries(
      Object.values(gameTypes).map((g) => [g.id, stakesOf(state.settings, g)]),
    ),
    rebuyRequests: state.rebuyRequests.filter((q) => viewer === state.host || q.player === viewer),
    proposals: structuredClone(state.proposals ?? []),
    sideGameIdeas: structuredClone(state.sideGameIdeas ?? []),
    buyIn: { min: state.settings.buyIn.min, max: mostChips(state) },
    turnSeconds: state.turnSeconds ?? state.settings.turnSeconds,
    banking: state.banking?.player ?? null,
    roundVote: state.roundVote
      ? {
          ...structuredClone(state.roundVote),
          needed: Math.floor(voters(state).length / 2) + 1,
        }
      : null,
    rounds: Object.fromEntries(
      Object.values(sideGames)
        .filter((g) => g.roundOver)
        .map((g) => [g.id, structuredClone(state.lastRounds?.[g.id] ?? g.defaultConfig)]),
    ),
    ledger: structuredClone(state.ledger),
    stats: structuredClone(state.badges?.players ?? {}),
  };
}

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------

export function seatOf(state: TableState, player: string): number | null {
  const at = state.seats.findIndex((s) => s?.player === player);
  return at < 0 ? null : at;
}

function requireSeat(state: TableState, player: string): SeatState {
  const at = seatOf(state, player);
  if (at === null) throw new TableError("You aren't seated.");
  return state.seats[at] as SeatState;
}

function requireHost(state: TableState, player: string) {
  if (player !== state.host) throw new TableError("Only the host can do that.");
}

function ledgerOf(state: TableState, player: string): Ledger {
  state.ledger[player] ??= { boughtIn: 0, cashedOut: 0 };
  return state.ledger[player];
}

function handInPlay(state: TableState): boolean {
  return !!state.hand && state.hand.phase !== "done";
}

function liveInHand(state: TableState, player: string): boolean {
  const p = state.hand?.players[player];
  return !!p && handInPlay(state) && !p.folded;
}

/** Seat indexes of players who can be dealt in. A sit and go deals in players sitting out. */
function dealable(state: TableState): number[] {
  const tournament = !!state.settings.tournament;
  return state.seats.flatMap((s, i) =>
    s && (tournament || !s.sittingOut) && !s.leaving && s.stack > 0 ? [i] : [],
  );
}

/** The next seat in `among` clockwise after `from`. */
function nextSeat(state: TableState, from: number | null, among: number[]): number {
  if (from === null) return among[0] as number;
  const n = state.seats.length;
  for (let i = 1; i <= n; i++) {
    const at = (from + i) % n;
    if (among.includes(at)) return at;
  }
  return among[0] as number;
}

function stacksNow(state: TableState): Record<string, number> {
  return Object.fromEntries(
    state.seats.flatMap((s) => (s ? [[s.player, s.stack] as [string, number]] : [])),
  );
}

function scheduleDeal(state: TableState, now: number, delay: number) {
  if (state.started === false || state.paused) return;
  if (state.status !== "open" || handInPlay(state)) return;
  // A pick or a "sit this one out?" window deals when it's done.
  if (state.choice.picker || state.sitOut) return;
  // A deal already scheduled stays put: the pause after a hand is for seeing it and showing cards,
  // and someone sitting down or rebuying shouldn't cut it short.
  state.nextDealAt ??= now + delay;
}

function checkBuyIn(state: TableState, amount: number) {
  const { min } = state.settings.buyIn;
  const max = mostChips(state);
  if (!Number.isInteger(amount) || amount < min || amount > max) {
    throw new TableError(`Buy in for between ${dollarsText(min)} and ${dollarsText(max)}.`);
  }
}

/** A sit and go plays one game with blinds, and nothing else on top. */
function checkTournament(settings: TableSettings, gameTypes: Record<string, GameType>) {
  const t = settings.tournament as TournamentSettings;
  const problem = tournamentProblem(t);
  if (problem) throw new TableError(problem);
  const { game } = settings;
  const id = game?.mode === "fixed" && !game.bomb ? game.gameType : "";
  if (!(TOURNAMENT_GAMES as readonly string[]).includes(id)) {
    throw new TableError("A sit and go plays Hold'em or PLO.");
  }
  if (settings.seats > (gameTypes[id]?.maxPlayers ?? 0)) {
    throw new TableError(`${gameTypes[id]?.name} seats at most ${gameTypes[id]?.maxPlayers}.`);
  }
  if (
    settings.sideGames.length ||
    settings.repeatingBombPots.length ||
    settings.straddles ||
    settings.runItTwice !== "off" ||
    Object.keys(settings.stakesByGame).length ||
    settings.buyIn.min !== t.startingStack ||
    settings.buyIn.max !== t.startingStack
  ) {
    throw new TableError("A sit and go plays without side games, bomb pots or straddles.");
  }
}

function checkSettings(
  settings: TableSettings,
  ctx: Pick<TableContext, "gameTypes" | "sideGames">,
) {
  const gameTypes = ctx.gameTypes ?? GAME_TYPES;
  const sideGames = sideGamesOf(ctx);
  const { stakes, buyIn } = settings;
  if (settings.tournament) checkTournament(settings, gameTypes);
  if (!(stakes.smallBlind > 0 && stakes.bigBlind >= stakes.smallBlind)) {
    throw new TableError("The big blind must be at least the small blind.");
  }
  if (!(buyIn.min > 0 && buyIn.max >= buyIn.min)) throw new TableError("Check the buy-in.");
  if (!(settings.seats >= 2 && settings.seats <= 10)) throw new TableError("2 to 10 seats.");
  if (!(settings.turnSeconds >= 5)) throw new TableError("Give players at least 5 seconds.");
  if (settings.runItTwice !== undefined && !RUN_IT_TWICE.includes(settings.runItTwice)) {
    throw new TableError("Run it twice is off or ask.");
  }
  if (!STRADDLE_LIMITS.includes(settings.straddles)) {
    throw new TableError("Straddles: off, single, double or triple.");
  }
  const game = settings.game;
  const types =
    game?.mode === "fixed"
      ? [game.gameType]
      : game?.mode === "dealers-choice" && Array.isArray(game.gameTypes)
        ? game.gameTypes.map(menuGameType)
        : [];
  if (types.length === 0) throw new TableError("Pick at least one game.");
  for (const t of types) {
    const g = gameTypes[t];
    if (!g) throw new TableError(`No game type ${t}.`);
    if (g.special) throw new TableError(`${g.name} is a hand of its own: line it up.`);
  }
  if (game?.mode === "fixed" && game.bomb) {
    checkBomb({ gameType: game.gameType, ...game.bomb }, settings.seats, gameTypes);
  }
  checkBomb(settings.bombPot, settings.seats, gameTypes);
  if (!Array.isArray(settings.repeatingBombPots)) throw new TableError("Check the bomb pots.");
  for (const repeating of settings.repeatingBombPots) {
    checkBomb(repeating, settings.seats, gameTypes);
    if (!(Number.isInteger(repeating.every) && repeating.every >= 1 && repeating.every <= 100)) {
      throw new TableError("A bomb pot comes round every 1 to 100 hands.");
    }
  }
  for (const id of Object.keys(settings.stakesByGame ?? {})) {
    if (!gameTypes[id]) throw new TableError(`No game type ${id}.`);
  }
  for (const gameType of Object.values(gameTypes)) {
    if (!types.includes(gameType.id) && !settings.stakesByGame?.[gameType.id]) continue;
    const problem = stakesProblem(gameType, stakesOf(settings, gameType));
    if (problem) throw new TableError(problem);
  }
  // A game that deals fewer than the seats (stud's seven) sits the extra players out a hand at a
  // time (`deal`), so any game suits any table.
  for (const s of settings.sideGames) {
    const game = sideGames[s.id];
    if (!game) throw new TableError(`No side game ${s.id}.`);
    if (!types.some((t) => game.worksWith(gameTypes[t] as GameType))) {
      throw new TableError(`${game.name} doesn't work with these games.`);
    }
    const problem = game.checkConfig?.(s.config);
    if (problem) throw new TableError(problem);
  }
}

/** The game type of the hand in play or just finished; before any hand, the next one's. */
function gameTypeOf(state: TableState, ctx: Pick<TableContext, "gameTypes">): GameType {
  return gameTypeById(state, ctx, state.hand ? state.hand.plan.gameTypeId : nextGame(state));
}

function gameTypeById(
  state: TableState,
  ctx: Pick<TableContext, "gameTypes">,
  id: string,
): GameType {
  const gameType = (ctx.gameTypes ?? GAME_TYPES)[id];
  if (!gameType) throw new TableError(`No game type ${id} at ${state.name}.`);
  return gameType;
}

/** Hold'em by its shape: two cards each. The one pick nobody's asked to sit out. */
function isHoldem(gameType: GameType): boolean {
  return gameType.holeCards === 2;
}

/** The game the next hand is, near enough: the lineup's next game or the main game's. */
function nextGame(state: TableState): string {
  const head = state.lineup[0];
  if (head && head.wait === 0) {
    if (head.play.kind === "game") return head.play.gameType;
    if (head.play.kind === "destino") return DESTINO.id;
    return head.play.bomb.gameType ?? mainGameNow(state);
  }
  return mainGameNow(state);
}

function firstChoice(state: TableState): string {
  const g = state.settings.game;
  return g.mode === "fixed" ? g.gameType : (g.gameTypes[0] as string);
}

/** The lineup as everyone sees it (lineup.ts, LineupView). */
function lineupView(state: TableState): LineupView {
  const players = Math.max(2, dealable(state).length);
  const firstHand = state.handNumber + 1;
  // What the next hand plays, worked out on a copy (the real feeding happens at the deal).
  const copy = structuredClone({
    settings: state.settings,
    lineup: state.lineup,
    nextEntry: state.nextEntry,
    handsSinceBombs: state.handsSinceBombs,
    choice: state.choice,
  });
  const next = dealable(state).length >= 2 ? prepareNext(copy, null) : null;
  const entries = lineupEntries(state.lineup, firstHand, players);
  return {
    main: structuredClone(state.settings.game),
    entries,
    repeating: state.settings.repeatingBombPots.map((repeating, index) => {
      const handsSince = state.handsSinceBombs[index] ?? 0;
      const dueHand = state.handNumber + Math.max(1, repeating.every - handsSince);
      const queued = entries.find((e) => e.source.kind === "repeating" && e.source.index === index);
      // When due it joins after whatever's playing then, and anything right behind it.
      let playsAt = dueHand;
      for (const e of entries) {
        if (e.fromHand <= playsAt && e.toHand !== null && e.toHand >= playsAt)
          playsAt = e.toHand + 1;
      }
      return {
        ...structuredClone(repeating),
        index,
        handsSince,
        dueHand: queued ? Math.min(dueHand, queued.fromHand) : dueHand,
        playsAt: queued ? queued.fromHand : playsAt,
        queued: !!queued,
      };
    }),
    next,
  };
}

/**
 * A table stored before the lineup, brought up to date: its settings normalized
 * (`normalizeSettings`), a called bomb pot and a dealer's-choice orbit in progress moved into the
 * lineup, and the bomb pot count carried over. Safe to run on a current table (it's run on every
 * command and wake).
 */
export function upgradeTable(state: TableState): TableState {
  state.paused ??= false;
  const old = state as TableState & {
    handsSinceBomb?: number;
    bombCalled?: boolean;
    choice: TableState["choice"] & { handsLeft?: number };
    settings: TableSettings & { bombPots?: LegacyBombPots };
  };
  if (Array.isArray(old.lineup) && !old.settings.bombPots && old.settings.stakesByGame)
    return state;
  old.settings = normalizeSettings(old.settings);
  if (!Array.isArray(old.lineup)) {
    old.lineup = [];
    old.nextEntry = 1;
    old.sitOut = null;
    old.handsSinceBombs = old.settings.repeatingBombPots.map(() => old.handsSinceBomb ?? 0);
    const handsLeft = old.choice?.handsLeft ?? 0;
    if (old.settings.game.mode === "dealers-choice" && handsLeft > 0 && old.choice.game) {
      const entry = newEntry(
        old,
        { kind: "game", gameType: old.choice.game, length: { kind: "orbit" } },
        { kind: "pick", player: "" },
      );
      entry.handsLeft = handsLeft;
      old.lineup.push(entry);
    }
    if (old.bombCalled) {
      old.lineup.unshift(
        newEntry(old, { kind: "bomb-pot", bomb: { ...old.settings.bombPot } }, { kind: "host" }),
      );
    }
    old.choice = { game: old.choice?.game ?? "", picker: old.choice?.picker ?? null };
  }
  delete old.handsSinceBomb;
  delete old.bombCalled;
  return old;
}

function sideGamesOf(ctx: Pick<TableContext, "sideGames">): Record<string, AnySideGame> {
  return ctx.sideGames ?? SIDE_GAMES;
}

/**
 * Who the next hand would be dealt to and who'd have the button, if it were dealt now (ignoring
 * side games' chips). The practice table uses it to stack a demo's deck.
 */
export function upcomingDeal(state: TableState): { players: string[]; button: string } | null {
  const ready = dealable(state);
  if (ready.length < 2) return null;
  const buttonSeat = nextSeat(state, state.buttonSeat, ready);
  return {
    players: ready.map((i) => (state.seats[i] as SeatState).player),
    button: (state.seats[buttonSeat] as SeatState).player,
  };
}

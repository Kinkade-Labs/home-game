/**
 * What the Worker and the browser say to each other: the API's shapes and the table's WebSocket
 * messages. Types only.
 */
import type {
  Action,
  Card,
  Ledger,
  LogEvent,
  PlayerStats,
  PrivateEvent,
  Reaction,
  TableSettings,
  TableView,
} from "@home-game/dealer";

export const AVATARS = [
  "shark",
  "fish",
  "cowboy",
  "robot",
  "ghost",
  "fox",
  "tophat",
  "octopus",
  "alien",
] as const;
export type Avatar = (typeof AVATARS)[number];

export const CARD_BACKS = ["midnight", "red", "green", "slate"] as const;
export const FELTS = ["midnight", "green", "red", "slate"] as const;
/** The room behind the table: 1C's navy with its edge tint, flat navy, and two more. */
export const ROOMS = ["midnight", "flat", "dusk", "ember"] as const;
export type Room = (typeof ROOMS)[number];

/**
 * A player's own table settings. They change only how the table looks and behaves for them, and
 * follow them to every game.
 */
export interface PlayerSettings {
  /** Quick bet sizes before the flop: multiples of the big blind ("2.5x") or "pot". */
  preflopSizes: string[];
  /** After the flop: fractions of the pot ("1/2", "2/3") or "pot". */
  postflopSizes: string[];
  /** The − / + step, in big blinds. */
  stepBigBlinds: number;
  bubbles: boolean;
  reactions: boolean;
  fourColour: boolean;
  cardBack: (typeof CARD_BACKS)[number];
  felt: (typeof FELTS)[number];
  /** Players whose reactions they don't want to see. */
  muted: string[];
  /** The table's sounds, and how loud (0 to 1). */
  sound: boolean;
  volume: number;
  /** Buzz on your turn (where the phone can). */
  vibrate: boolean;
  /** The room's background. */
  room: Room;
}

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
  preflopSizes: ["2.5x", "3x", "pot"],
  postflopSizes: ["1/2", "2/3", "pot"],
  stepBigBlinds: 5,
  bubbles: true,
  reactions: true,
  fourColour: false,
  cardBack: "midnight",
  felt: "midnight",
  muted: [],
  sound: true,
  volume: 0.8,
  vibrate: true,
  room: "midnight",
};

export interface PublicPlayer {
  /** What they sign in with. Never changes. */
  username: string;
  /** What everyone sees at the table, in chat and on Home. Their own pick. */
  displayName: string;
  /** Their real name, for the settle-up and their card. */
  name: string;
  venmo: string;
  avatar: Avatar;
}

export interface Me extends PublicPlayer {
  admin: boolean;
  /** Signed up but hasn't set a name yet: show the profile step. */
  needsProfile: boolean;
  settings: PlayerSettings;
}

export interface BuildInfo {
  commit: string | null;
  runUrl: string | null;
  repoUrl: string | null;
  deployedAt: string | null;
}

// ---------------------------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------------------------

export interface LiveGame {
  id: string;
  name: string;
  host: string;
  game: string;
  settings: TableSettings;
  handNumber: number;
  seats: ({ player: string; stack: number } | null)[];
  status: "open" | "ending" | "ended";
}

export interface Payment {
  id: string;
  gameId: string;
  gameName: string;
  gameDate: number;
  from: string;
  to: string;
  amount: number;
  paidAt: number | null;
  disputedAt: number | null;
  receivedAt: number | null;
  nudgedAt: number | null;
}

export interface PastGame {
  id: string;
  name: string;
  host: string;
  game: string;
  settings: TableSettings;
  createdAt: number;
  endedAt: number | null;
  hands: number;
  players: number;
  winner: { username: string; net: number } | null;
  payments: { total: number; settled: number };
}

export interface Home {
  live: LiveGame[];
  past: PastGame[];
  money: {
    allTime: number;
    thisMonth: number;
    /** Payments involving me that aren't squared yet. */
    open: Payment[];
  };
  players: PublicPlayer[];
}

export interface GroupMember extends PublicPlayer {
  net: number;
  games: number;
  stats: PlayerStats;
  monthNet: number;
  monthGames: number;
  monthStats: PlayerStats;
}

export interface PastGameDetail extends PastGame {
  results: {
    username: string;
    boughtIn: number;
    cashedOut: number;
    net: number;
    stats: PlayerStats;
  }[];
  settleUp: Payment[];
  log: { seq: number; at: number; event: LogEvent }[];
  /** My own cards in this game, by hand: only ever mine. */
  myCards: Record<number, PrivateEvent[]>;
  people: PublicPlayer[];
}

// ---------------------------------------------------------------------------------------------
// The table's WebSocket
// ---------------------------------------------------------------------------------------------

/**
 * What a browser may ask the table. The table fills in who's asking from the signed-in session;
 * nothing here names the player.
 */
export type ClientCommand =
  | { type: "sit"; seat: number; buyIn: number }
  | { type: "stand" }
  | { type: "sit-out" }
  | { type: "sit-in" }
  | { type: "rebuy"; amount: number }
  | { type: "approve-rebuy"; player: string }
  | { type: "deny-rebuy"; player: string }
  | { type: "act"; action: Action }
  /** Run it twice? Asked of everyone still in the pot at an all-in (HandView.runTwice). */
  | { type: "run-twice"; yes: boolean }
  | { type: "show" }
  | { type: "pick-game"; game: string }
  | { type: "react"; to: string; kind: Reaction }
  | { type: "settings"; settings: TableSettings }
  | { type: "call-bomb-pot" }
  | { type: "end" };

export type ClientMessage =
  | { t: "cmd"; id?: number; cmd: ClientCommand }
  | { t: "chat"; text: string }
  | { t: "ping" };

export interface LogEntry {
  seq: number;
  at: number;
  event: LogEvent;
}

export interface ChatMessage {
  seq: number;
  at: number;
  username: string;
  text: string;
}

export type ServerMessage =
  /** On connect: everything to draw the table and its sheets. */
  | {
      t: "hello";
      you: string | null;
      view: TableView;
      players: Record<string, PublicPlayer>;
      log: LogEntry[];
      chat: ChatMessage[];
      /** My own cards in this game so far, by hand. */
      mine: Record<number, PrivateEvent[]>;
      serverTime: number;
      /** At a practice table: the demo, what to do and what you should see. */
      practice?: PracticeInfo;
    }
  /** After every change: the table as you may see it, and what's new in the log. */
  | {
      t: "update";
      view: TableView;
      log: LogEntry[];
      players?: Record<string, PublicPlayer>;
      serverTime: number;
    }
  | { t: "mine"; hand: number; event: PrivateEvent }
  | { t: "chat"; message: ChatMessage }
  | { t: "ok"; id?: number }
  | { t: "error"; id?: number; message: string }
  | { t: "pong" }
  /** The host ended the game and the settle-up is ready. */
  | { t: "ended"; gameId: string };

/** A practice table's demo (or free play), for the banner over the table. */
export interface PracticeInfo {
  scenario: string;
  title: string;
  about: string;
  steps: string[];
  expect: string;
}

export type { Card, Ledger };

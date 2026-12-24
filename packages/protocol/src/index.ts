/**
 * What the Worker and the browser say to each other: the API's shapes and the table's WebSocket
 * messages. Types only.
 */
import type { ratAndMan } from "@home-game/arcade";
import type {
  Action,
  BombPot,
  Card,
  GameChoice,
  GameStakes,
  Ledger,
  LineupEntry,
  LineupEntryView,
  LineupLength,
  LineupPlay,
  LineupSource,
  LineupStart,
  LineupView,
  LogEvent,
  NextHand,
  PlayerStats,
  PrivateEvent,
  Reaction,
  RepeatingBombPot,
  RepeatingBombPotView,
  SeatStatus,
  StakesOverride,
  StraddleLimit,
  TableSettings,
  TableView,
  TournamentSettings,
} from "@home-game/dealer";
import type { PlayerType, Position, Tendency } from "@home-game/training";
import type { ConceptStrength, ItemKind, ItemProgress } from "@home-game/training/drills";
import type { Coach, Deal, StackPlayed } from "@home-game/training/stack";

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
export const ROOMS = ["aurora", "dusk", "deep-sea", "starfield", "ember", "city-rain"] as const;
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
  room: "aurora",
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
  googleConnected?: boolean;
  hasPassword?: boolean;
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
  /** When the host opened it (Home adds it from the database). */
  createdAt?: number;
}

export interface Payment {
  id: string;
  gameId: string;
  /** "" when the game has no name: it's known by what it played (`gameSettings`). */
  gameName: string;
  gameSettings: TableSettings | null;
  gameDate: number;
  from: string;
  to: string;
  amount: number;
  paidAt: number | null;
  disputedAt: number | null;
  receivedAt: number | null;
  nudgedAt: number | null;
  /** Set when one payment of the net between two people squared this with others: they share it. */
  combinedId: string | null;
}

/** What `me` is owed across these payments, less what they owe: negative when they owe. */
export function netOwed(payments: Pick<Payment, "from" | "to" | "amount">[], me: string): number {
  return payments.reduce(
    (sum, p) => sum + (p.to === me ? p.amount : p.from === me ? -p.amount : 0),
    0,
  );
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
  /** Somebody else has a mini game open and waiting for players. */
  miniGamesWaiting: boolean;
}

export interface GroupMember extends PublicPlayer {
  /** What they're up or down overall. Sent only to the player themselves. */
  net?: number;
  games: number;
  stats: PlayerStats;
  /** This month's, likewise. */
  monthNet?: number;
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
  /** `entry`: in a sit and go, the entry fee you saw (refused if it has changed since). */
  | { type: "sit"; seat: number; buyIn: number; entry?: number }
  | { type: "stand" }
  | { type: "sit-out" }
  | { type: "sit-in" }
  | { type: "rebuy"; amount: number }
  | { type: "approve-rebuy"; player: string }
  | { type: "deny-rebuy"; player: string }
  /**
   * Your turn (HandView.options). Betting and drawing, and before the cards a straddle:
   * `{ type: "straddle" }` or `{ type: "no-straddle" }` (same as the `straddle` command).
   */
  | { type: "act"; action: Action }
  /** Run it twice? Asked of everyone still in the pot at an all-in (HandView.runTwice). */
  | { type: "run-twice"; yes: boolean }
  /**
   * Straddle (yes) or not, when HandView.straddle names you: before the cards, for
   * HandView.straddle.amount. Silence until its deadline is no.
   */
  | { type: "straddle"; yes: boolean }
  /**
   * "Sit this one out?" (TableView.sitOut, before a hand that isn't the main game): out true sits
   * the coming hand out (no blinds or antes; dealt back in next hand), out false is "I'm in".
   * Unanswered is in. Once everyone asked has answered, it deals.
   */
  | { type: "sit-this-out"; out: boolean }
  /**
   * Between hands: turn your cards face up. How a 7-2, a nit button or a bounty chip is claimed
   * before the next deal by a winner nobody called: they need the whole hand, and nobody's asked. `cards`: only these (then more, if you like).
   */
  | { type: "rabbit"; hand: number }
  | { type: "seat-status"; status: SeatStatus | null }
  | { type: "show"; cards?: Card[] }
  | { type: "pick-game"; game: string }
  | { type: "react"; to: string; kind: Reaction }
  /**
   * Host only. The whole settings: stakes and `stakesByGame` overrides, the main game, the bomb
   * pot they call (`bombPot`), `repeatingBombPots`, `straddles`, side games and the rest.
   */
  | { type: "settings"; settings: TableSettings }
  /** Host only: one side game on (with `config`, or as it was) or off. */
  | { type: "side-game-toggle"; id: string; enabled: boolean; config?: unknown }
  /** Anyone seated: asks the host to change a side game (`config` null: to switch it off). */
  | { type: "propose-side-game"; id: string; config: unknown }
  /**
   * Anyone seated: asks the table for a round of a side game played by the round (the nit game),
   * for `amount` cents a button and `buttons` of them (null or missing: the players at the table
   * plus two). Everyone seated votes (TableView.roundVote); asking is a yes.
   */
  | { type: "round-call"; id: string; amount: number; buttons?: number | null }
  | { type: "round-vote"; yes: boolean }
  /** Host only: makes another seated player the host. */
  | { type: "pass-host"; to: string }
  /** Host only: changes a sit and go (once it's started, only `levelMinutes`). */
  | { type: "tournament"; changes: Partial<TournamentSettings> }
  /** Host only: lines up `settings.bombPot` for the next hand (a lineup entry). */
  | { type: "call-bomb-pot" }
  /**
   * Host only: adds to the lineup. `play` is a game for some hands (`{ kind: "game", gameType,
   * length: { kind: "hands", hands } | { kind: "orbit" } | { kind: "from-now-on" } }`) or a bomb
   * pot (`{ kind: "bomb-pot", bomb: { gameType, boards, ante } }`, with a `length` for more than
   * one); `counts: true` has its hands count for the bounty, the nit game and streaks. `start` is
   * `{ kind: "next" }`, `{ kind: "in", hands }` or `{ kind: "after" }` (after what's queued).
   */
  | { type: "lineup-add"; play: LineupPlay; start: LineupStart }
  /** Anyone seated: asks the host to add to the lineup (one idea waiting each). */
  | { type: "propose"; play: LineupPlay; start: LineupStart }
  | { type: "withdraw-proposal"; id?: string }
  /** Host only: yes or no to a player's idea (TableView.proposals or sideGameIdeas), by its id. */
  | { type: "approve-proposal" | "deny-proposal"; id: string }
  /** Host only: moves entry `id` to index `to` in the lineup (0 is next). */
  | { type: "lineup-move"; id: string; to: number }
  /** Host only: takes entry `id` out of the lineup. */
  | { type: "lineup-remove"; id: string }
  /**
   * Host only: changes the main game (a fixed game type, or dealer's choice and its menu), and
   * with `bombAnte` (cents) the table's bomb pot ante, which the menu's bomb pots play at.
   */
  | { type: "main-game"; game: GameChoice; bombAnte?: number }
  /** Host only: deals the first hand (TableView.started is false until then). */
  | { type: "start" }
  | { type: "pause" | "resume" }
  | { type: "end" };

export type ClientMessage =
  | { t: "cmd"; id?: number; cmd: ClientCommand }
  | { t: "chat"; text: string; replyTo?: number }
  /** Puts your reaction on a chat message (`on`), or takes it off. */
  | { t: "chat-react"; seq: number; emoji: ChatReaction; on: boolean }
  /**
   * Join voice, or say what's changed once in. `muted`: your microphone is off (push to talk
   * counts as off until the button's held). `deaf`: your sound is off, so your microphone is too.
   */
  | { t: "voice"; on: true; muted: boolean; deaf?: boolean }
  | { t: "voice"; on: false }
  /** Sets up the sound between you and another player in voice (`to` is their VoicePeer id). */
  | { t: "signal"; to: string; signal: VoiceSignal }
  | { t: "ping" };

/** Someone in voice at the table. `id` is this one connection's, not the player's. */
export interface VoicePeer {
  id: string;
  player: string;
  /** Their display name: they may be watching, not seated. */
  name: string;
  /** Their microphone's off. */
  muted: boolean;
  /** Their sound's off: they're in, but can't hear. */
  deaf?: boolean;
}

/** What two browsers tell each other to connect (WebRTC): an offer or answer, or a way in. */
export type VoiceSignal =
  | { description: { type: "offer" | "answer"; sdp: string } }
  | { candidate: Record<string, unknown> };

export interface LogEntry {
  seq: number;
  at: number;
  event: LogEvent;
}

/**
 * What the hand replayer needs of a game, live or past: its whole public log and the asker's own
 * cards (only ever theirs), for `replayHand` to play a hand back from.
 */
export interface GameReplayData {
  id: string;
  you: string;
  log: LogEntry[];
  mine: Record<number, PrivateEvent[]>;
  players: Record<string, PublicPlayer>;
}

export interface ChatMessage {
  seq: number;
  at: number;
  username: string;
  text: string;
  /** The message this answers, by its seq. */
  replyTo?: number;
  /** Who's reacted, by emoji. Kept with the replies at the table only, not with a past game's chat. */
  reactions?: ChatReactions;
}

/** What you can put on a chat message. */
export const CHAT_REACTIONS = ["😂", "🔥", "💀", "👍", "❤️", "🐀"] as const;
export type ChatReaction = (typeof CHAT_REACTIONS)[number];
export type ChatReactions = Partial<Record<ChatReaction, string[]>>;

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
  /** Everyone's reactions to one message, after one changed. */
  | { t: "chat-react"; seq: number; reactions: ChatReactions }
  /** Who's in voice, on connecting and after every change. `me`: your own id, when you're in. `full`: you asked to join and there's no room. */
  | { t: "voice"; me: string | null; peers: VoicePeer[]; full?: true }
  | { t: "signal"; from: string; signal: VoiceSignal }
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
  /** At an arena table: who's playing, as far as you've been told. */
  arena?: ArenaInfo;
}

// The arena: a Hold'em practice table against the kinds of player you pick.

/** `POST /api/practice` with `{ arena }`. Answers `{ id }`, as a demo does. */
export interface ArenaSetup {
  /** Two to nine, you included. */
  seats: number;
  /** In dollars. Default [1, 2]. */
  blinds?: [small: number, big: number];
  /** What everyone sits down with, in big blinds, 20 to 500. Default 100. */
  stack?: number;
  /** The bots buy in up to your stack between hands, so you keep playing as deep as you are. */
  matchStacks?: boolean;
  /** One for each other seat, clockwise from you. */
  bots: ArenaSeat[];
  straddle?: boolean;
  /** Say what each bot is. A mystery one is never told, and with this off none are. */
  showTypes: boolean;
}

export interface ArenaSeat {
  /** `mystery`: the table picks, and keeps it to itself until you guess or ask. */
  type: PlayerType | "mystery";
  /** Not for a mystery seat: it would give them away. */
  tendencies?: Tendency[];
  /** In big blinds, if it isn't the table's. */
  stack?: number;
}

export interface ArenaInfo {
  /** In dollars. */
  blinds: [small: number, big: number];
  /** In big blinds. */
  stack: number;
  matchStacks: boolean;
  straddle: boolean;
  showTypes: boolean;
  bots: ArenaBot[];
}

export interface ArenaBot {
  /** Their id at the table. */
  player: string;
  name: string;
  /** Null until you're told: a mystery seat, or a table that doesn't show types. */
  type: PlayerType | null;
  tendencies: Tendency[];
  /** What you said they were. */
  guess: PlayerType | null;
}

/** `POST /api/practice/:id/guess`: what you think a bot is. Your first guess counts, and tells you. */
export interface ArenaGuess {
  player: string;
  type: PlayerType;
}

/** The answer to a guess, and each entry of `GET /api/practice/:id/reveal` (`{ bots }`). */
export interface ArenaReveal extends ArenaBot {
  type: PlayerType;
  /** Null if you never guessed. */
  right: boolean | null;
}

/**
 * `GET /api/practice/:id/hands/:n/range?player=…`, once the hand is over: what this kind of player
 * has after what they did, street by street. It's worked out from the public log, never from the
 * cards they held.
 */
export interface ArenaRange {
  hand: number;
  player: string;
  type: PlayerType;
  /** They folded on the last street here: its range is what they folded from. */
  folded: boolean;
  streets: ArenaRangeStreet[];
}

export interface ArenaRangeStreet {
  street: "pre" | "flop" | "turn" | "river";
  board: Card[];
  /** What they did, in order; `to` is their total that round, in cents. */
  did: { did: "fold" | "check" | "call" | "bet" | "raise"; to?: number }[];
  /** How many hands that is, unlikely ones counting for less. */
  combos: number;
  /** For the grid: "AKs" to how much of it they have, 0 to 1. Hands they don't have are left out. */
  cells: Record<string, number>;
  /** What those hands are on this board, strongest first. Shares add up to 1. Empty before the flop. */
  holds: { label: string; share: number; kind: ArenaHoldKind }[];
  /** What most of each cell's hands are on this board, for the grid's colours. */
  kinds: Record<string, ArenaHoldKind>;
}

/** Ahead of what usually calls, in the middle, drawing, or nothing. */
export type ArenaHoldKind = "value" | "medium" | "draw" | "air";

export type {
  BombPot,
  Card,
  GameChoice,
  GameStakes,
  Ledger,
  LineupEntry,
  LineupEntryView,
  LineupLength,
  LineupPlay,
  LineupSource,
  LineupStart,
  LineupView,
  NextHand,
  RepeatingBombPot,
  RepeatingBombPotView,
  StakesOverride,
  StraddleLimit,
};

export const FEEDBACK_LIMIT = 1000;

export interface FeedbackNote {
  id: string;
  author: string;
  displayName: string;
  text: string;
  gameId: string | null;
  gameName: string | null;
  gameSettings: TableSettings | null;
  createdAt: number;
  doneAt: number | null;
  doneBy: string | null;
}

/** An arcade player's best run at A Song of Rat and Man. */
export interface ArcadeBest {
  username: string;
  displayName: string;
  avatar: Avatar;
  kingdom: "men" | "rats" | "wild";
  /** The last level beaten; 0 for none. */
  level: number;
  points: number;
  seconds: number;
  kills: number;
  taken: number;
}

/** A character somebody has claimed or an admin has switched off; any other is on and unclaimed. */
export interface ArcadeSpot {
  character: string;
  claimedBy: { username: string; displayName: string; avatar: Avatar } | null;
  active: boolean;
}

/** A battle that's open to join, or being fought. */
export interface OpenBattle {
  id: string;
  host: string;
  status: "waiting" | "live";
  /** Display names; the computer isn't listed. */
  people: string[];
  max: number;
  createdAt: number;
}

/** Someone's record against friends. */
export interface VersusRecord {
  username: string;
  displayName: string;
  avatar: Avatar;
  wins: number;
  battles: number;
}

export interface RecentBattle {
  id: string;
  endedAt: number;
  seconds: number;
  /** Winner first. */
  people: { username: string; displayName: string; kingdom: ratAndMan.Kingdom; points: number }[];
}

export interface RatAndManLobby {
  best: ArcadeBest[];
  spots: ArcadeSpot[];
  open: OpenBattle[];
  versus: VersusRecord[];
  recent: RecentBattle[];
}

/** A battle's room as everyone in it sees it. */
export interface BattleView {
  id: string;
  host: string;
  max: number;
  /** `off`: called off before anyone won. */
  status: "waiting" | "live" | "done" | "off";
  seats: {
    /** Null for the computer. */
    username: string | null;
    kingdom: ratAndMan.Kingdom;
    pack: string[];
    here: boolean;
  }[];
  people: Record<string, { displayName: string; avatar: Avatar }>;
  winner: number | null;
}

export type BattleWorld = Omit<ratAndMan.World, "rng" | "nextId">;

export type BattleClientMessage =
  | { t: "sit"; kingdom: ratAndMan.Kingdom; pack: string[] }
  | { t: "leave" }
  | { t: "start"; computers: number }
  | { t: "cmd"; cmd: ratAndMan.Command };

export type BattleServerMessage =
  | { t: "room"; room: BattleView }
  | { t: "world"; world: BattleWorld }
  | { t: "no"; why: string };

/** What a finished run sends in. */
export interface ArcadeRun {
  kingdom: "men" | "rats" | "wild";
  /** The last level beaten; 0 for none. */
  level: number;
  points: number;
  seconds: number;
  kills: number;
  taken: number;
}

// Training (`/api/training`). Ids are the curriculum's (`@home-game/training`), which lives in the
// browser: the Worker only checks their shape, so skip any the curriculum no longer has.

/** How far a player is in a lesson. */
export interface TrainingLesson {
  /** A lesson's id ("bet-sizing.elastic"), or a module's ("bet-sizing") for its checkpoint. */
  lesson: string;
  /** The furthest step reached, counted from 0. */
  step: number;
  /** When they first finished it. Going through it again doesn't undo that. */
  doneAt: number | null;
  updatedAt: number;
}

/** A day they practised, by their own calendar. */
export interface TrainingDay {
  /** "2026-12-24". */
  date: string;
  /** 0 on a day of only reading. */
  answers: number;
  /** An estimate. */
  minutes: number;
}

/** Somebody finished a module. All that anyone sees of anyone else's training. */
export interface TrainingNews {
  username: string;
  displayName: string;
  avatar: Avatar;
  module: string;
  at: number;
}

/** `GET /api/training`: the player's own training, and what the group's been finishing. */
export interface TrainingHome {
  lessons: TrainingLesson[];
  concepts: ConceptStrength[];
  /** Items ready to come back. */
  due: number;
  /** The last 28 days, oldest first; days off aren't listed. */
  days: TrainingDay[];
  /** The last 28 days, newest first, the player's own included. */
  group: TrainingNews[];
}

/** `POST /api/training/step`: they got to a step, or finished. Answers with a `TrainingLesson`. */
export interface TrainingStep {
  /** A module's id when its checkpoint is what they're in: finishing that finishes the module. */
  lesson: string;
  /** Counted from 0. Going back a step never loses the furthest. */
  step: number;
  done?: boolean;
  /** Their own date, "2026-12-24": counts a day of reading as a day practised. */
  date?: string;
}

/** The most answers in one `TrainingAnswers`. */
export const TRAINING_ANSWERS_LIMIT = 50;

export interface TrainingAnswer {
  /** The drill's id, or for a question in a lesson `lesson.question`. */
  item: string;
  kind: ItemKind;
  /** One to eight; the one it's mostly about first. */
  concepts: string[];
  /** 0 to 1: best 1, fine 0.5, wrong 0; the average when an item has several questions. */
  score: number;
}

/** `POST /api/training/answers`: a few at a time. */
export interface TrainingAnswers {
  /** Made once per batch (`crypto.randomUUID()`): sending it again after a lost reply counts once. */
  id: string;
  /** Their own date, "2026-12-24". */
  date: string;
  /** How long these took, if it was timed. Guessed without it. */
  seconds?: number;
  answers: TrainingAnswer[];
}

/** The answered items as they now stand, and how many are ready to come back. */
export interface TrainingAnswered {
  items: ItemProgress[];
  due: number;
}

/** `GET /api/training/items`: everything they've answered, for `pickSession`. */
export interface TrainingItems {
  items: ItemProgress[];
}

/** `GET /api/training/review?limit=20`: what's ready to come back, worst and then oldest first. */
export interface TrainingReview {
  items: string[];
  /** All that's ready, however many were asked for. */
  due: number;
}

// The daily Stack Builder (`/api/training/stack`). Money is in dollars, as in the training spots,
// and dates are the group's (`dayOf` in @home-game/training/stack), not the browser's.

export interface StackPerson {
  username: string;
  displayName: string;
  avatar: Avatar;
}

/** How somebody's day went. */
export interface StackResult extends StackPerson {
  score: number;
  /** What they had to be staked, if they went broke. Already off the score. */
  staked: number;
  /** What they had after each hand, before any stake for the next. */
  stacks: number[];
  /** What they did, hand by hand: "You bet $75 (half pot)". */
  lines: string[][];
}

/** A person's last seven days, for the days you've finished or that are over. */
export interface StackWeek extends StackPerson {
  /** Their average score over the days they played. */
  average: number;
  /** Oldest day first; null for a day off. */
  scores: (number | null)[];
}

/** `GET /api/training/stack`. */
export interface StackHome {
  date: string;
  /** Your run today, if you've sat down. */
  run: StackRunSummary | null;
  /** A run from yesterday that you can still finish. */
  open: StackRunSummary | null;
  /** Who has finished today. Not how it went, until you have too. */
  finished: StackPerson[];
  week: StackWeek[];
  /** The days you've finished, up to the last five weeks. */
  days: { date: string; score: number }[];
}

export interface StackRunSummary {
  date: string;
  /** Hands finished, 0 to 5. */
  hand: number;
  stack: number;
  staked: number;
  /** Null until it's finished. */
  score: number | null;
}

export interface StackHandDone {
  /** From 0. */
  hand: number;
  start: number;
  /** How much of `start` was a stake: they'd gone broke. */
  staked: number;
  end: number;
  line: string[];
}

/** The hand they're in. Everything here is the dealer's view for them: nobody else's cards. */
export interface StackHandNow {
  hand: number;
  staked: number;
  /** Moves made so far: send it with the next one. */
  moves: number;
  played: StackPlayed;
}

/** `GET /api/training/stack/run?date=`, and `POST /api/training/stack/start`. */
export interface StackRunView {
  run: StackRunSummary;
  done: StackHandDone[];
  /** Null once all five are played. */
  now: StackHandNow | null;
}

/** `POST /api/training/stack/act`: one move. Refused with 409 if the hand has moved on. */
export interface StackMove {
  date: string;
  hand: number;
  moves: number;
  action: Action;
}

export interface StackMoved {
  run: StackRunSummary;
  now: StackHandNow;
  /** When that finished the hand. */
  over: { done: StackHandDone; holds: Partial<Record<Position, string>> } | null;
}

/** One hand of a day that's over for you: all of it, face up, with the coach. */
export interface StackReviewHand {
  hand: number;
  title: string;
  tests: string[];
  deal: Deal;
  coach: Coach;
  /** For `playDeal`: the same dice as on the day. */
  dice: string;
  /** What you did, or null if you didn't play the day. */
  actions: Action[] | null;
}

/** `GET /api/training/stack/review?date=`: once you've finished it, or once it's a past day. */
export interface StackReview {
  run: StackRunSummary | null;
  done: StackHandDone[];
  hands: StackReviewHand[];
  /** Everybody who finished it, best first. */
  board: StackResult[];
}

export type { ConceptStrength, ItemKind, ItemProgress };

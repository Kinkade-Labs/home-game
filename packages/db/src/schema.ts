/**
 * Home Game's database (D1): players and their sign-in, games once they're
 * opened, each finished game's log and results, each player's own hole cards, and the settle-ups.
 * A game being played lives in its table's Durable Object; when the host ends it, the table copies
 * its log, results and settle-up here.
 *
 * Times are milliseconds since the epoch. Amounts are cents.
 */
import { index, integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** A player: anyone with an account, made with the group passcode. The username never changes. */
export const players = sqliteTable("players", {
  username: text("username").primaryKey(),
  /** Real name; empty until they finish signing up. Shown on the settle-up and their card. */
  name: text("name").notNull().default(""),
  /**
   * What everyone sees at the table, in chat, the log and on Home: their own pick, unique
   * (ignoring case). Empty for accounts from before it existed: their first name is used.
   */
  displayName: text("display_name").notNull().default(""),
  venmo: text("venmo").notNull().default(""),
  avatar: text("avatar").notNull().default("shark"),
  /** Private Google identity. Public views select profile fields explicitly. */
  googleSub: text("google_sub").unique(),
  googleEmail: text("google_email"),
  /** PBKDF2 hash or empty for Google-only accounts. */
  passwordHash: text("password_hash").notNull(),
  /**
   * Their table settings (bet sizes, deck, felt, room, sound and vibrate, bubbles, reactions, who
   * they've muted), JSON.
   */
  settings: text("settings").notNull().default("{}"),
  failedSignIns: integer("failed_sign_ins").notNull().default(0),
  lockedUntil: integer("locked_until"),
  createdAt: integer("created_at").notNull(),
});

export const pushSubscriptions = sqliteTable("push_subscriptions", {
  id: text("id").primaryKey(),
  playerId: text("player_id")
    .notNull()
    .references(() => players.username, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: integer("created_at").notNull(),
});

/** Failed sign-up attempts per hashed client address, shared across Worker instances. */
export const joinAttempts = sqliteTable("join_attempts", {
  client: text("client").primaryKey(),
  until: integer("until").notNull(),
  attempts: integer("attempts").notNull(),
});

/** A signed-in browser. Only the token's SHA-256 is stored; the cookie holds the token. */
export const sessions = sqliteTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    createdAt: integer("created_at").notNull(),
    expiresAt: integer("expires_at").notNull(),
  },
  (t) => [index("sessions_username").on(t.username)],
);

/** Legacy invite data. Signup now uses the GROUP_PASSCODE Worker secret. */
export const invite = sqliteTable("invite", {
  id: integer("id").primaryKey(),
  key: text("key").notNull(),
  changedBy: text("changed_by").notNull(),
  changedAt: integer("changed_at").notNull(),
});

/** One-time password reset links an admin makes. Only the token's SHA-256 is stored. */
export const resetLinks = sqliteTable("reset_links", {
  tokenHash: text("token_hash").primaryKey(),
  username: text("username")
    .notNull()
    .references(() => players.username, { onDelete: "cascade" }),
  createdBy: text("created_by").notNull(),
  createdAt: integer("created_at").notNull(),
  expiresAt: integer("expires_at").notNull(),
  usedAt: integer("used_at"),
});

/** A game: opened by its host, played at its table, ended by the host. Its id is its link. */
export const games = sqliteTable(
  "games",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    host: text("host").notNull(),
    /** live, then ended once the host ends it and the table has copied everything here. */
    status: text("status", { enum: ["live", "ended"] }).notNull(),
    /** The settings it opened with (the log has every change), JSON. */
    settings: text("settings").notNull(),
    hands: integer("hands").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    lastBeaconAt: integer("last_beacon_at"),
    endedAt: integer("ended_at"),
  },
  (t) => [index("games_status").on(t.status, t.createdAt)],
);

/** A finished game's log: everything the table saw, in order. Public to every player. */
export const gameLog = sqliteTable(
  "game_log",
  {
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    at: integer("at").notNull(),
    event: text("event").notNull(),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.seq] })],
);

/** A finished game's chat, kept beside its log. */
export const gameChat = sqliteTable(
  "game_chat",
  {
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    at: integer("at").notNull(),
    username: text("username").notNull(),
    text: text("text").notNull(),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.seq] })],
);

/**
 * A player's own hole cards, one row per hand they were dealt (what they were dealt and drew,
 * mucked hands included). Only ever read back for that same player (apps/worker/src/history.ts).
 */
export const holeCards = sqliteTable(
  "hole_cards",
  {
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    hand: integer("hand").notNull(),
    username: text("username").notNull(),
    /** The private events for that hand, JSON: [{type:"hole",cards}, {type:"drew",…}]. */
    events: text("events").notNull(),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.username, t.hand] })],
);

/** Each player's result in a finished game, with their stats for it. */
export const gameResults = sqliteTable(
  "game_results",
  {
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    username: text("username").notNull(),
    boughtIn: integer("bought_in").notNull(),
    cashedOut: integer("cashed_out").notNull(),
    net: integer("net").notNull(),
    /** PlayerStats from the dealer's statsOf, JSON. */
    stats: text("stats").notNull(),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.username] }), index("results_user").on(t.username)],
);

/** The settle-up: the fewest payments that square a game. Money moves on Venmo, not here. */
export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    fromUser: text("from_user").notNull(),
    toUser: text("to_user").notNull(),
    amount: integer("amount").notNull(),
    /** The payer said "I've paid". */
    paidAt: integer("paid_at"),
    /** The receiver said it didn't arrive (clears paidAt). */
    disputedAt: integer("disputed_at"),
    /** The receiver said "Got it". */
    receivedAt: integer("received_at"),
    nudgedAt: integer("nudged_at"),
    /** Payments between two people squared by one payment of their net share this id. */
    combinedId: text("combined_id"),
  },
  (t) => [
    index("payments_game").on(t.gameId),
    index("payments_from").on(t.fromUser),
    index("payments_to").on(t.toUser),
  ],
);

export const feedbackNotes = sqliteTable(
  "feedback_notes",
  {
    id: text("id").primaryKey(),
    author: text("author")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    text: text("text").notNull(),
    gameId: text("game_id").references(() => games.id, { onDelete: "set null" }),
    createdAt: integer("created_at").notNull(),
    doneAt: integer("done_at"),
    doneBy: text("done_by").references(() => players.username, { onDelete: "set null" }),
  },
  (t) => [index("feedback_author_time").on(t.author, t.createdAt)],
);

/** One finished run of an arcade game. Nothing here is money or poker. */
export const arcadeRuns = sqliteTable(
  "arcade_runs",
  {
    id: text("id").primaryKey(),
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    /** Which arcade game: "rat-and-man". */
    game: text("game").notNull(),
    kingdom: text("kingdom", { enum: ["men", "rats", "wild"] }).notNull(),
    /** The last level beaten; 0 for none. The board goes by this, then the points. */
    level: integer("level").notNull(),
    points: integer("points").notNull(),
    seconds: integer("seconds").notNull(),
    kills: integer("kills").notNull(),
    /** Gold taken from the other castles. */
    taken: integer("taken").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("arcade_runs_best").on(t.game, t.level, t.points),
    index("arcade_runs_user").on(t.username, t.createdAt),
  ],
);

/** What the group has changed about a Rat and Man character: who claimed the spot, and off or on. */
export const arcadeSpots = sqliteTable("arcade_spots", {
  character: text("character").primaryKey(),
  /** One spot each. */
  claimedBy: text("claimed_by")
    .unique()
    .references(() => players.username, { onDelete: "set null" }),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

/** A battle between friends: open, being fought, or over. It's fought in its Durable Object. */
export const arcadeBattles = sqliteTable(
  "arcade_battles",
  {
    id: text("id").primaryKey(),
    host: text("host")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    status: text("status", { enum: ["waiting", "live", "done", "off"] }).notNull(),
    max: integer("max").notNull(),
    /** Who's in it, JSON: usernames, and null for the computer. */
    people: text("people").notNull().default("[]"),
    seconds: integer("seconds").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    endedAt: integer("ended_at"),
  },
  (t) => [index("arcade_battles_status").on(t.status, t.createdAt)],
);

/** How each person did in a finished battle with at least two people in it. */
export const arcadeBattlePlayers = sqliteTable(
  "arcade_battle_players",
  {
    battleId: text("battle_id")
      .notNull()
      .references(() => arcadeBattles.id, { onDelete: "cascade" }),
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    kingdom: text("kingdom", { enum: ["men", "rats", "wild"] }).notNull(),
    /** 1 won. */
    place: integer("place").notNull(),
    points: integer("points").notNull(),
    kills: integer("kills").notNull(),
    taken: integer("taken").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.battleId, t.username] }),
    index("arcade_battle_players_user").on(t.username),
  ],
);

/**
 * Training: how far a player is in each lesson, or in a module's checkpoint (its id, with no dot).
 * The lessons themselves are in the app (packages/training); only ids are kept here.
 */
export const trainingLessons = sqliteTable(
  "training_lessons",
  {
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    lesson: text("lesson").notNull(),
    /** The furthest step reached, counted from 0. */
    step: integer("step").notNull(),
    /** When they first finished it. */
    doneAt: integer("done_at"),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.username, t.lesson] }),
    index("training_lessons_done").on(t.doneAt),
  ],
);

/** Each question or drill a player has answered: their last answer, and when it comes back. */
export const trainingItems = sqliteTable(
  "training_items",
  {
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    item: text("item").notNull(),
    kind: text("kind", { enum: ["lesson", "drill", "daily"] }).notNull(),
    /** What it's about, JSON: concept ids, the main one first. */
    concepts: text("concepts").notNull(),
    /** The last answer, 0 to 1. */
    score: real("score").notNull(),
    seen: integer("seen").notNull(),
    right: integer("right").notNull(),
    /** Which wait it's on (packages/training/src/drills/schedule.ts). */
    box: integer("box").notNull(),
    /** Null: it doesn't come back (a daily hand). */
    dueAt: integer("due_at"),
    lastAt: integer("last_at").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.username, t.item] }),
    index("training_items_due").on(t.username, t.dueAt),
  ],
);

/** The days a player practised, by their own calendar. Only ever shown to them. */
export const trainingDays = sqliteTable(
  "training_days",
  {
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    /** "2026-12-24". */
    date: text("date").notNull(),
    answers: integer("answers").notNull().default(0),
    /** An estimate. */
    seconds: integer("seconds").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.username, t.date] })],
);

/** Batches of answers already counted, kept a week, so one sent twice counts once. */
export const trainingBatches = sqliteTable(
  "training_batches",
  {
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    id: text("id").notNull(),
    at: integer("at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.username, t.id] })],
);

/**
 * The daily Stack Builder (packages/training/src/stack). The day's five hands, written down the
 * first time anybody opens the day, so a new pool of setups never changes a day under way.
 */
export const stackDays = sqliteTable("stack_days", {
  /** The group's date, "2026-12-24". */
  date: text("date").primaryKey(),
  /** Which setups, and how many times each had been used, JSON: [{id, reuse}, …]. */
  hands: text("hands").notNull(),
});

/** A player's one run at a day. Its finished hands are in `stack_hands`. */
export const stackRuns = sqliteTable(
  "stack_runs",
  {
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    date: text("date").notNull(),
    /** The hand they're on, from 0; 5 once they've finished. */
    hand: integer("hand").notNull().default(0),
    /** What they've done in it so far, JSON: the dealer's actions. */
    actions: text("actions").notNull().default("[]"),
    /** How many that is: a move made twice only counts if this hasn't changed. */
    moves: integer("moves").notNull().default(0),
    /** What they have, from the last finished hand. */
    stack: integer("stack").notNull(),
    /** What they've been staked after going broke. It comes off the score. */
    staked: integer("staked").notNull().default(0),
    startedAt: integer("started_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    finishedAt: integer("finished_at"),
    /** The stack less the stakes, once they've finished. */
    score: integer("score"),
  },
  (t) => [primaryKey({ columns: [t.username, t.date] }), index("stack_runs_date").on(t.date)],
);

/** Each finished hand of a run. Others see its line once they've finished the day themselves. */
export const stackHands = sqliteTable(
  "stack_hands",
  {
    username: text("username")
      .notNull()
      .references(() => players.username, { onDelete: "cascade" }),
    date: text("date").notNull(),
    hand: integer("hand").notNull(),
    /** What they sat down with, and how much of that was a stake for this hand. */
    startStack: integer("start_stack").notNull(),
    staked: integer("staked").notNull().default(0),
    endStack: integer("end_stack").notNull(),
    /** What they did, JSON: the dealer's actions. */
    actions: text("actions").notNull(),
    /** The same in words, JSON: ["You bet $75 (half pot)", …]. */
    line: text("line").notNull(),
    at: integer("at").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.username, t.date, t.hand] }),
    index("stack_hands_date").on(t.date),
  ],
);

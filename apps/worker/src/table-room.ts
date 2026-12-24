/**
 * The table: one Durable Object per game. It keeps the game's state (the dealer's TableState),
 * the game log, each player's private card record and the chat in its own SQLite storage, runs
 * the clock with alarms, and talks to the players' browsers over WebSockets (hibernating, so an
 * idle table costs nothing). Every rule is the dealer's (packages/dealer); this only stores,
 * times and sends.
 *
 * Who sees what: each socket belongs to one signed-in player (the Worker checked the session and
 * names them in the upgrade request). A socket is sent only `tableView(state, thatPlayer)`, the
 * dealer's view with that player's own cards and nobody else's, and only that player's own
 * private record. The full state, with every hole card and the deck, stays in this object's
 * storage and no route returns it.
 */

import { DurableObject } from "cloudflare:workers";
import { games } from "@home-game/db";
import {
  apply,
  type Command,
  cryptoRandom,
  emptyBadges,
  type LogEvent,
  nextAlarm,
  openTable,
  type PrivateEvent,
  type Random,
  startIdleClock,
  TableError,
  type TableResult,
  type TableSettings,
  type TableState,
  tableView,
  tallyBadges,
  upgradeTable,
  wake,
} from "@home-game/dealer";
import {
  CHAT_REACTIONS,
  type ChatMessage,
  type ChatReaction,
  type ChatReactions,
  type ClientCommand,
  type ClientMessage,
  type LiveGame,
  type LogEntry,
  type PublicPlayer,
  type ServerMessage,
} from "@home-game/protocol";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { sessionUserByHash } from "./accounts";
import type { Env } from "./env";
import { finishGame } from "./finish";
import { publicPlayers } from "./players";
import { parseSettings, parseTournament, sideGameConfig } from "./settings";
import { cleanSignal, noteOf, VOICE_MAX, voicePeers } from "./voice";

/** Set by the Worker on the upgrade request: the signed-in player. Browsers can't set it. */
export const SESSION_HEADER = "X-Home-Game-Session-Hash";
export const PLAYER_HEADER = "X-Home-Game-Player";

const CHAT_MAX = 300;
const HELLO_LOG = 400;

export class TableRoom extends DurableObject<Env> {
  protected table: TableState | null = null;
  protected names: Record<string, PublicPlayer> = {};

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const sql = ctx.storage.sql;
      sql.exec(
        `CREATE TABLE IF NOT EXISTS log (seq INTEGER PRIMARY KEY, at INTEGER NOT NULL, event TEXT NOT NULL)`,
      );
      // Each player's own cards. Read back only for that player (`mine`).
      sql.exec(
        `CREATE TABLE IF NOT EXISTS private (seq INTEGER PRIMARY KEY AUTOINCREMENT, player TEXT NOT NULL, hand INTEGER NOT NULL, event TEXT NOT NULL)`,
      );
      sql.exec(
        `CREATE TABLE IF NOT EXISTS chat (seq INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, username TEXT NOT NULL, text TEXT NOT NULL)`,
      );
      // What a chat message answers, and what's been put on it: for the night, so beside the chat.
      sql.exec(
        `CREATE TABLE IF NOT EXISTS chat_reply (seq INTEGER PRIMARY KEY, reply_to INTEGER NOT NULL)`,
      );
      sql.exec(
        `CREATE TABLE IF NOT EXISTS chat_reaction (seq INTEGER NOT NULL, emoji TEXT NOT NULL, username TEXT NOT NULL, PRIMARY KEY (seq, emoji, username))`,
      );
      const stored = (await ctx.storage.get<TableState>("table")) ?? null;
      // A table stored before the lineup (settings' old bombPots, a called bomb pot, a dealer's
      // choice orbit): brought up to date once, so every view and command sees today's shape.
      this.table = stored ? upgradeTable(stored) : null;
      // A table opened before badges: tally its log once (the dealer keeps it up from here).
      if (this.table && !this.table.badges) {
        this.table.badges = tallyBadges(
          emptyBadges(),
          this.allLog().map((e) => e.event),
        );
        await ctx.storage.put("table", this.table);
      }
      // A game opened before auto-end: start its idle clock from its last deal and wake it then,
      // so one already left idle ends without anyone having to touch it first.
      if (this.table?.status === "open" && this.table.idleEndsAt == null) {
        startIdleClock(this.table, this.lastActivity());
        await ctx.storage.put("table", this.table);
        const due = nextAlarm(this.table);
        const current = await ctx.storage.getAlarm();
        if (due !== null && (current === null || current > due)) await ctx.storage.setAlarm(due);
      }
      this.names = (await ctx.storage.get<Record<string, PublicPlayer>>("names")) ?? {};
    });
  }

  // -------------------------------------------------------------------------------------------
  // Requests from the Worker
  // -------------------------------------------------------------------------------------------

  /** The host opens the game. */
  async open(input: { id: string; name: string; host: string; settings: TableSettings }) {
    if (this.table) throw new TableError("This game is already open.");
    const result = openTable(input.id, input.name, input.host, input.settings, {
      now: Date.now(),
      waitForStart: true,
    });
    await this.commit(result);
  }

  // Prevent a spectator buying in between a live ledger check and account deletion.
  private deleting = new Map<string, string>();
  prepareAccountDeletion(username: string, requestId: string): boolean {
    if (!this.table) throw new Error("No such game.");
    if (Object.hasOwn(this.table.ledger, username) || this.deleting.has(username)) return true;
    this.deleting.set(username, requestId);
    // A failed Worker request must not leave a spectator permanently locked out.
    setTimeout(() => this.finishAccountDeletion(username, requestId, false), 30000);
    return false;
  }

  finishAccountDeletion(username: string, requestId: string, deleted: boolean) {
    if (this.deleting.get(username) !== requestId) return;
    this.deleting.delete(username);
    if (!deleted) return;
    for (const socket of this.ctx.getWebSockets(username)) socket.close(1008, "Account removed");
  }

  /** For the hand replayer: the whole public log, and only this player's own cards. */
  replayData(player: string): { log: LogEntry[]; mine: Record<number, PrivateEvent[]> } | null {
    if (!this.table) return null;
    return { log: this.allLog(), mine: this.mine(player) };
  }

  /** What Home shows of a live game. */
  summary(): LiveGame | null {
    const t = this.table;
    if (!t) return null;
    const view = tableView(t, null);
    return {
      id: t.id,
      name: t.name,
      host: t.host,
      game: view.game,
      settings: t.settings,
      handNumber: t.handNumber,
      seats: view.seats.map((s) => (s ? { player: s.player, stack: s.stack } : null)),
      status: t.status,
    };
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket")
      return new Response("Not found", { status: 404 });
    const player = request.headers.get(PLAYER_HEADER);
    if (!player || !this.table) return new Response("No such game", { status: 404 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket];
    this.ctx.acceptWebSocket(server, [player]);
    server.serializeAttachment({ session: request.headers.get(SESSION_HEADER) });
    // Their own name fresh (they may have changed it), everyone seated's if missing.
    await this.learnNames([player], true);
    await this.learnNames(this.seated());
    this.send(server, this.hello(player));
    this.sendVoice([server]);
    if (this.seated().includes(player))
      await this.run({ type: "connected", player, connected: true });
    return new Response(null, { status: 101, webSocket: client });
  }

  // -------------------------------------------------------------------------------------------
  // Sockets
  // -------------------------------------------------------------------------------------------

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const player = this.playerOf(ws);
    // Practice and spectators can outlive their account. Check their original
    // session even if someone has since signed up with the same username.
    if (
      this.table?.status === "ended" ||
      !this.table ||
      !Object.hasOwn(this.table.ledger, player) ||
      this.table.id.startsWith("practice-")
    ) {
      const hash = noteOf(ws).session;
      if (
        typeof hash !== "string" ||
        (await sessionUserByHash(drizzle(this.env.DB), hash, Date.now())) !== player
      ) {
        ws.close(1008, "Session ended");
        return;
      }
    }
    let message: ClientMessage;
    try {
      message = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
    } catch {
      return this.send(ws, { t: "error", message: "That message didn't make sense." });
    }
    if (message.t === "ping") return this.send(ws, { t: "pong" });
    if (message.t === "chat") return this.chat(ws, player, message.text, message.replyTo);
    if (message.t === "chat-react") return this.reactToChat(player, message);
    if (message.t === "voice") return this.voice(ws, player, message);
    if (message.t === "signal") return this.signal(ws, message.to, message.signal);
    if (message.t !== "cmd") return;
    try {
      const command = toCommand(player, message.cmd);
      if (command.type === "sit") {
        await this.learnNames([player]);
        if (ws.readyState !== WebSocket.OPEN || this.deleting.has(player))
          throw new TableError("Account unavailable.");
      }
      await this.run(command);
      this.send(ws, { t: "ok", id: message.id });
    } catch (error) {
      const text = error instanceof TableError ? error.message : "Something went wrong.";
      if (!(error instanceof TableError))
        console.error("table command failed", (error as Error).message);
      this.send(ws, { t: "error", id: message.id, message: text });
    }
  }

  async webSocketClose(ws: WebSocket) {
    const player = this.playerOf(ws);
    if (noteOf(ws).voice) this.leaveVoice(ws);
    const still = this.ctx
      .getWebSockets(player)
      .some((s) => s !== ws && s.readyState === WebSocket.OPEN);
    if (!still && this.seated().includes(player) && this.table?.status !== "ended") {
      await this.run({ type: "connected", player, connected: false });
    }
  }

  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws);
  }

  async alarm() {
    if (!this.table) return;
    if (await this.ctx.storage.get<boolean>("finishPending")) {
      await this.finish(Date.now());
      return;
    }
    await this.commit(wake(this.table, { now: Date.now(), random: this.random() }));
  }

  // -------------------------------------------------------------------------------------------

  /**
   * The shuffle: Web Crypto's secure generator (cryptoRandom), always, at every real table. Only
   * the practice table (practice-room.ts), a separate class that never holds a real game,
   * replaces it, to stack its demos' decks.
   */
  protected random(): Random {
    return cryptoRandom();
  }

  protected async run(command: Command) {
    if (!this.table) throw new TableError("No such game.");
    await this.commit(apply(this.table, command, { now: Date.now(), random: this.random() }));
  }

  /** After every change; the practice table moves its bots here. */
  protected async afterCommit(): Promise<void> {}

  /** Stores what happened, sends it out, and sets the clock. */
  protected async commit(result: TableResult) {
    const now = Date.now();
    const sql = this.ctx.storage.sql;
    const entries: LogEntry[] = [];
    let seq = this.lastSeq();
    for (const event of result.events) {
      seq += 1;
      sql.exec(
        "INSERT INTO log (seq, at, event) VALUES (?, ?, ?)",
        seq,
        now,
        JSON.stringify(event),
      );
      entries.push({ seq, at: now, event });
    }
    for (const w of result.whispers) {
      sql.exec(
        "INSERT INTO private (player, hand, event) VALUES (?, ?, ?)",
        w.to,
        w.event.hand,
        JSON.stringify(w.event),
      );
    }
    this.table = result.state;
    await this.ctx.storage.put("table", result.state);
    const alarm = nextAlarm(result.state);
    if (alarm !== null) await this.ctx.storage.setAlarm(alarm);
    else await this.ctx.storage.deleteAlarm();

    // Each player's own cards go only to that player's sockets.
    for (const w of result.whispers) {
      for (const ws of this.ctx.getWebSockets(w.to)) {
        this.send(ws, { t: "mine", hand: w.event.hand, event: w.event });
      }
    }
    this.broadcast(entries);

    if (result.events.some((e) => e.type === "host")) await this.storeHost(result.state);
    if (result.events.some((e) => e.type === "game-end")) {
      await this.ctx.storage.put("finishPending", true);
      await this.finish(now);
    }
    await this.afterCommit();
  }

  /**
   * The game was handed over: the database's copy of who hosts it (the beacon asks it). The table
   * itself is what decides, so a failure here only waits for the game's end to be put right.
   */
  private async storeHost(table: TableState) {
    try {
      await drizzle(this.env.DB)
        .update(games)
        .set({ host: table.host })
        .where(eq(games.id, table.id));
    } catch (error) {
      console.error("storing the new host failed", (error as Error).message);
    }
  }

  /** When the last hand was dealt, or the game opened if none was. */
  private lastActivity(): number {
    const sql = this.ctx.storage.sql;
    const deal = sql
      .exec<{ at: number }>(
        `SELECT at FROM log WHERE event LIKE '{"type":"hand-start"%' ORDER BY seq DESC LIMIT 1`,
      )
      .toArray()[0];
    const open = sql.exec<{ at: number }>("SELECT at FROM log ORDER BY seq LIMIT 1").toArray()[0];
    return deal?.at ?? open?.at ?? Date.now();
  }

  /**
   * Copies the ended game into the database. If that fails it tries again every 30 seconds, so
   * a game is never left half-ended.
   */
  protected async finish(endedAt: number) {
    const table = this.table;
    if (!table) return;
    try {
      await finishGame(this.env, {
        state: table,
        log: this.allLog(),
        privateRecords: this.allPrivate(),
        chat: this.allChat(),
        endedAt,
      });
      await this.ctx.storage.delete("finishPending");
      for (const ws of this.ctx.getWebSockets()) this.send(ws, { t: "ended", gameId: table.id });
    } catch (error) {
      console.error("copying the ended game failed; trying again", (error as Error).message);
      await this.ctx.storage.setAlarm(Date.now() + 30_000);
    }
  }

  /** How much of the log a screen is sent when it connects. */
  protected helloLog(): number {
    return HELLO_LOG;
  }

  private broadcast(entries: LogEntry[]) {
    const table = this.table;
    if (!table) return;
    for (const ws of this.ctx.getWebSockets()) {
      const player = this.playerOf(ws);
      this.send(ws, {
        t: "update",
        view: tableView(table, player, { name: (id) => this.names[id]?.displayName || id }),
        log: entries,
        players: this.names,
        serverTime: Date.now(),
      });
    }
  }

  protected hello(player: string): ServerMessage {
    const table = this.table as TableState;
    const log = this.ctx.storage.sql
      .exec<{ seq: number; at: number; event: string }>(
        "SELECT seq, at, event FROM log ORDER BY seq DESC LIMIT ?",
        this.helloLog(),
      )
      .toArray()
      .reverse()
      .map((r) => ({ seq: r.seq, at: r.at, event: JSON.parse(r.event) as LogEvent }));
    const recent = this.ctx.storage.sql
      .exec<{ seq: number; at: number; username: string; text: string; replyTo: number | null }>(
        "SELECT seq, at, username, text, reply_to AS replyTo FROM chat LEFT JOIN chat_reply USING (seq) ORDER BY seq DESC LIMIT 100",
      )
      .toArray()
      .reverse();
    const reactions = this.chatReactions(recent[0]?.seq ?? 0, recent.at(-1)?.seq ?? 0);
    const chat = recent.map(({ replyTo, ...m }): ChatMessage => {
      const on = reactions.get(m.seq);
      return { ...m, ...(replyTo ? { replyTo } : {}), ...(on ? { reactions: on } : {}) };
    });
    return {
      t: "hello",
      you: player,
      view: tableView(table, player, { name: (id) => this.names[id]?.displayName || id }),
      players: this.names,
      log,
      chat,
      mine: this.mine(player),
      serverTime: Date.now(),
    };
  }

  /** This player's own cards, by hand. Only ever called with the socket's own player. */
  private mine(player: string): Record<number, PrivateEvent[]> {
    const out: Record<number, PrivateEvent[]> = {};
    for (const row of this.ctx.storage.sql
      .exec<{ hand: number; event: string }>(
        "SELECT hand, event FROM private WHERE player = ? ORDER BY seq",
        player,
      )
      .toArray()) {
      const list = out[row.hand] ?? [];
      list.push(JSON.parse(row.event) as PrivateEvent);
      out[row.hand] = list;
    }
    return out;
  }

  private chatExists(seq: unknown): seq is number {
    return (
      Number.isInteger(seq) &&
      this.ctx.storage.sql.exec("SELECT 1 FROM chat WHERE seq = ?", seq as number).toArray()
        .length > 0
    );
  }

  private reactToChat(
    username: string,
    { seq, emoji, on }: Extract<ClientMessage, { t: "chat-react" }>,
  ) {
    if (!CHAT_REACTIONS.includes(emoji) || !this.chatExists(seq)) return;
    const changed = this.ctx.storage.sql.exec(
      on === true
        ? "INSERT OR IGNORE INTO chat_reaction (seq, emoji, username) VALUES (?, ?, ?)"
        : "DELETE FROM chat_reaction WHERE seq = ? AND emoji = ? AND username = ?",
      seq,
      emoji,
      username,
    ).rowsWritten;
    if (!changed) return;
    const reactions = this.chatReactions(seq).get(seq) ?? {};
    for (const s of this.ctx.getWebSockets()) this.send(s, { t: "chat-react", seq, reactions });
  }

  /** Who's reacted to each message from `first` on (or to `first` alone, with `last`). */
  private chatReactions(first: number, last = first): Map<number, ChatReactions> {
    const out = new Map<number, ChatReactions>();
    for (const r of this.ctx.storage.sql
      .exec<{ seq: number; emoji: string; username: string }>(
        "SELECT seq, emoji, username FROM chat_reaction WHERE seq BETWEEN ? AND ? ORDER BY rowid",
        first,
        last,
      )
      .toArray()) {
      const on = out.get(r.seq) ?? {};
      const emoji = r.emoji as ChatReaction;
      on[emoji] = [...(on[emoji] ?? []), r.username];
      out.set(r.seq, on);
    }
    return out;
  }

  private chat(ws: WebSocket, username: string, text: unknown, replyTo?: unknown) {
    if (typeof text !== "string" || !text.trim()) return;
    const clean = text.trim().slice(0, CHAT_MAX);
    const at = Date.now();
    const last = this.ctx.storage.sql
      .exec<{ at: number }>(
        "SELECT at FROM chat WHERE username = ? ORDER BY seq DESC LIMIT 1",
        username,
      )
      .toArray()[0];
    if (last && at - last.at < 400) return this.send(ws, { t: "error", message: "Slow down." });
    const row = this.ctx.storage.sql
      .exec<{ seq: number }>(
        "INSERT INTO chat (at, username, text) VALUES (?, ?, ?) RETURNING seq",
        at,
        username,
        clean,
      )
      .one();
    const message: ChatMessage = { seq: row.seq, at, username, text: clean };
    if (this.chatExists(replyTo)) {
      this.ctx.storage.sql.exec(
        "INSERT INTO chat_reply (seq, reply_to) VALUES (?, ?)",
        row.seq,
        replyTo,
      );
      message.replyTo = replyTo;
    }
    for (const s of this.ctx.getWebSockets()) this.send(s, { t: "chat", message });
  }

  // -------------------------------------------------------------------------------------------
  // Voice (voice.ts): who's in, and the messages that connect their browsers. Nothing's stored.
  // -------------------------------------------------------------------------------------------

  private peers() {
    return voicePeers(this.ctx.getWebSockets(), (ws) => this.playerOf(ws));
  }

  private async voice(
    ws: WebSocket,
    player: string,
    message: Extract<ClientMessage, { t: "voice" }>,
  ) {
    const note = noteOf(ws);
    if (message.on !== true) {
      if (note.voice) this.leaveVoice(ws);
      return;
    }
    // Practice is one player and bots.
    if (!this.table || this.table.id.startsWith("practice-")) return;
    if (!note.voice) {
      const peers = this.peers();
      if (peers.filter((p) => p.player !== player).length >= VOICE_MAX) {
        return this.sendVoice([ws], true);
      }
      // One place each: joining on another device moves you there, so you don't hear yourself.
      for (const p of peers) if (p.player === player) this.dropVoice(p.ws);
      await this.learnNames([player]);
    }
    const deaf = message.deaf === true;
    ws.serializeAttachment({
      ...note,
      voice: {
        id: note.voice?.id ?? crypto.randomUUID(),
        // Nobody's heard while they can't hear.
        muted: deaf || message.muted !== false,
        deaf,
      },
    });
    this.sendVoice();
  }

  private dropVoice(ws: WebSocket) {
    ws.serializeAttachment({ session: noteOf(ws).session });
  }

  private leaveVoice(ws: WebSocket) {
    this.dropVoice(ws);
    this.sendVoice();
  }

  private sendVoice(to: WebSocket[] = this.ctx.getWebSockets(), full = false) {
    const peers = this.peers().map(({ id, player, muted, deaf }) => ({
      id,
      player,
      name: this.names[player]?.displayName || player,
      muted,
      deaf: deaf === true,
    }));
    for (const ws of to) {
      const me = noteOf(ws).voice?.id ?? null;
      this.send(ws, { t: "voice", me, peers, ...(full ? { full } : {}) });
    }
  }

  /** Passed on only between two connections that are both in voice, and named by the table. */
  private signal(ws: WebSocket, to: unknown, raw: unknown) {
    const from = noteOf(ws).voice?.id;
    const signal = cleanSignal(raw);
    if (!from || !signal) return;
    const target = this.peers().find((p) => p.id === to);
    if (target) this.send(target.ws, { t: "signal", from, signal });
  }

  protected async learnNames(usernames: string[], refresh = false) {
    const missing = usernames.filter((u) => refresh || !this.names[u]);
    if (!missing.length) return;
    Object.assign(this.names, await publicPlayers(this.env, missing));
    await this.ctx.storage.put("names", this.names);
  }

  protected seated(): string[] {
    return (this.table?.seats ?? []).flatMap((s) => (s ? [s.player] : []));
  }

  protected playerOf(ws: WebSocket): string {
    return this.ctx.getTags(ws)[0] as string;
  }

  private lastSeq(): number {
    return (
      this.ctx.storage.sql.exec<{ m: number | null }>("SELECT MAX(seq) AS m FROM log").one().m ?? 0
    );
  }

  private allLog(): LogEntry[] {
    return this.ctx.storage.sql
      .exec<{ seq: number; at: number; event: string }>(
        "SELECT seq, at, event FROM log ORDER BY seq",
      )
      .toArray()
      .map((r) => ({ seq: r.seq, at: r.at, event: JSON.parse(r.event) as LogEvent }));
  }

  private allPrivate(): { player: string; hand: number; event: PrivateEvent }[] {
    return this.ctx.storage.sql
      .exec<{ player: string; hand: number; event: string }>(
        "SELECT player, hand, event FROM private ORDER BY seq",
      )
      .toArray()
      .map((r) => ({ player: r.player, hand: r.hand, event: JSON.parse(r.event) as PrivateEvent }));
  }

  private allChat(): ChatMessage[] {
    return this.ctx.storage.sql
      .exec<{ seq: number; at: number; username: string; text: string }>(
        "SELECT seq, at, username, text FROM chat ORDER BY seq",
      )
      .toArray();
  }

  protected send(ws: WebSocket, message: ServerMessage) {
    try {
      ws.send(JSON.stringify(message));
    } catch {
      // A socket that closed mid-send; its close handler tidies up.
    }
  }
}

/** A browser's command, with the player filled in from the session (never from the browser). */
export function toCommand(player: string, cmd: ClientCommand): Command {
  switch (cmd.type) {
    case "sit":
      return {
        type: "sit",
        player,
        seat: cmd.seat,
        buyIn: cmd.buyIn,
        ...(cmd.entry === undefined ? {} : { entry: Number(cmd.entry) }),
      };
    case "stand":
    case "sit-out":
    case "sit-in":
      return { type: cmd.type, player };
    case "show":
      return Array.isArray(cmd.cards)
        ? { type: "show", player, cards: cmd.cards.slice(0, 10) }
        : { type: "show", player };
    case "rebuy":
      return { type: "rebuy", player, amount: cmd.amount };
    case "approve-rebuy":
    case "deny-rebuy":
      return { type: cmd.type, by: player, player: cmd.player };
    case "act":
      return { type: "act", player, action: cmd.action };
    case "run-twice":
      return { type: "run-twice", player, yes: cmd.yes === true };
    case "straddle":
      return {
        type: "act",
        player,
        action: { type: cmd.yes === true ? "straddle" : "no-straddle" },
      };
    case "sit-this-out":
      return { type: "sit-this-out", player, out: cmd.out === true };
    case "lineup-add":
      return { type: "lineup-add", by: player, play: cmd.play, start: cmd.start };
    case "lineup-move":
      return { type: "lineup-move", by: player, id: String(cmd.id), to: Number(cmd.to) };
    case "lineup-remove":
      return { type: "lineup-remove", by: player, id: String(cmd.id) };
    case "main-game":
      return {
        type: "main-game",
        by: player,
        game: cmd.game,
        ...(cmd.bombAnte === undefined ? {} : { bombAnte: cmd.bombAnte }),
      };
    case "pick-game":
      return { type: "pick-game", player, game: cmd.game };
    case "rabbit":
      return { type: "rabbit", hand: cmd.hand };
    case "seat-status":
      return { type: "seat-status", player, status: cmd.status };
    case "react":
      return { type: "react", from: player, to: cmd.to, kind: cmd.kind };
    case "side-game-toggle":
      return {
        type: cmd.type,
        by: player,
        id: cmd.id,
        enabled: cmd.enabled,
        ...(cmd.config === undefined ? {} : { config: sideGameConfig(cmd.id, cmd.config) }),
      };
    case "round-call":
      return {
        type: "round-call",
        player,
        id: String(cmd.id),
        config: sideGameConfig(cmd.id, { amount: cmd.amount, buttons: cmd.buttons }),
      };
    case "round-vote":
      return { type: "round-vote", player, yes: cmd.yes === true };
    case "pass-host":
      return { type: "pass-host", by: player, to: String(cmd.to) };
    case "propose":
      return { type: "propose", player, play: cmd.play, start: cmd.start };
    case "withdraw-proposal":
      return {
        type: "withdraw-proposal",
        player,
        ...(cmd.id === undefined ? {} : { id: String(cmd.id) }),
      };
    case "propose-side-game":
      return {
        type: "propose-side-game",
        player,
        id: String(cmd.id),
        config: cmd.config === null ? null : sideGameConfig(cmd.id, cmd.config),
      };
    case "approve-proposal":
    case "deny-proposal":
      return { type: cmd.type, by: player, id: String(cmd.id) };
    case "tournament":
      return { type: "tournament", by: player, changes: parseTournament(cmd.changes) };
    case "settings":
      return { type: "settings", by: player, settings: parseSettings(cmd.settings) };
    case "call-bomb-pot":
    case "start":
    case "pause":
    case "resume":
    case "end":
      return { type: cmd.type, by: player };
    default:
      throw new TableError("Unknown command.");
  }
}

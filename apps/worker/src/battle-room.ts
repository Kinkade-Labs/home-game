/**
 * One battle between friends: its own Durable Object, so battles never slow each other down, or a
 * poker table. It holds the seats, runs the battle's clock while anyone's there, and sends every
 * screen the field ten times a second. When it ends, the results go to D1.
 */
import { DurableObject } from "cloudflare:workers";
import type { ratAndMan as g } from "@home-game/arcade";
import { arcadeBattlePlayers, arcadeBattles, arcadeSpots } from "@home-game/db";
import type { BattleClientMessage, BattleServerMessage, BattleView } from "@home-game/protocol";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Battle, type BattleRecord } from "./battle";
import type { Env } from "./env";
import { publicPlayers } from "./players";
import { PLAYER_HEADER } from "./table-room";

/** A step is a twentieth of a second; two of them go out at a time. */
const TICK_MS = 100;
const STEPS = 2;
/** How long someone may be gone before the computer minds their seat. */
const AWAY_MS = 5_000;
/** A live battle with nobody watching is called off. */
const EMPTY_MS = 60_000;
/** How long an open battle waits to start. */
const WAIT_MS = 45 * 60_000;
const SAVE_MS = 4_000;
const LOOK_IN_MS = 2 * 60_000;

export class BattleRoom extends DurableObject<Env> {
  private battle: Battle | null = null;
  private people: BattleView["people"] = {};
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastTick = 0;
  private owed = 0;
  private savedAt = 0;
  private leftAt = new Map<string, number>();
  private emptySince = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const record = await ctx.storage.get<BattleRecord>("record");
      if (!record) return;
      this.battle = new Battle(record, new Set(await ctx.storage.get<string[]>("off")));
      const world = await ctx.storage.get<string>("world");
      // A battle saved before there was smoke has none.
      if (world)
        this.battle.world = {
          smoke: [],
          ...(JSON.parse(world) as Omit<g.World, "smoke">),
        };
      this.people = (await ctx.storage.get<BattleView["people"]>("people")) ?? {};
      if (record.status === "live") this.go();
    });
  }

  async open(id: string, host: string, max: number) {
    if (this.battle) throw new Error("This battle is already open.");
    const off = await drizzle(this.env.DB)
      .select({ id: arcadeSpots.character })
      .from(arcadeSpots)
      .where(eq(arcadeSpots.active, false));
    const ids = off.map((o) => o.id);
    this.battle = Battle.open(id, host, max, Date.now(), new Set(ids));
    await this.know(host);
    await this.ctx.storage.put({ off: ids, record: this.battle.record });
    await this.ctx.storage.setAlarm(Date.now() + WAIT_MS);
  }

  /** Called off from outside the room: by its host, or an admin. */
  async callOff() {
    const b = this.battle;
    if (b && (b.record.status === "waiting" || b.record.status === "live")) {
      b.record.status = "off";
      await this.settled();
    }
  }

  async fetch(request: Request): Promise<Response> {
    const username = request.headers.get(PLAYER_HEADER);
    if (!this.battle || !username) return new Response("No such battle.", { status: 404 });
    await this.know(username);
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [username]);
    this.leftAt.delete(username);
    this.battle.away(username, false);
    this.tell(server, { t: "room", room: this.view() });
    this.tellAll({ t: "room", room: this.view() });
    if (this.battle.record.status === "live") this.go();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const b = this.battle;
    const [username] = this.ctx.getTags(ws);
    if (!b || !username || typeof raw !== "string" || raw.length > 5_000) return;
    let m: BattleClientMessage;
    try {
      m = JSON.parse(raw) as BattleClientMessage;
    } catch {
      return;
    }
    let problem: string | null = null;
    switch (m?.t) {
      case "cmd":
        problem = b.command(username, m.cmd);
        if (problem) this.tell(ws, { t: "no", why: problem });
        return;
      case "sit":
        problem = b.sit(username, m.kingdom, m.pack);
        break;
      case "leave":
        b.leave(username);
        break;
      case "start":
        problem = b.start(
          username,
          m.computers,
          crypto.getRandomValues(new Uint32Array(1))[0] as number,
        );
        if (!problem) await this.ctx.storage.setAlarm(Date.now() + LOOK_IN_MS);
        break;
      default:
        return;
    }
    if (problem) return this.tell(ws, { t: "no", why: problem });
    await this.settled();
  }

  async webSocketClose(ws: WebSocket) {
    this.gone(ws);
  }
  async webSocketError(ws: WebSocket) {
    this.gone(ws);
  }

  private gone(ws: WebSocket) {
    const [username] = this.ctx.getTags(ws);
    // Another tab of theirs may still be open.
    const others = this.ctx.getWebSockets(username).filter((o) => o !== ws && o.readyState === 1);
    if (username && !others.length) this.leftAt.set(username, Date.now());
    this.tellAll({ t: "room", room: this.view() });
  }

  /**
   * Nobody started it in time; or, while it's on, a look in every so often. The alarm wakes a room
   * that was put away with nobody in it, so an abandoned battle never stays on the list.
   */
  async alarm() {
    const b = this.battle;
    if (!b) return;
    if (b.record.status === "live" && this.ctx.getWebSockets().length)
      return this.ctx.storage.setAlarm(Date.now() + LOOK_IN_MS);
    if (b.record.status !== "waiting" && b.record.status !== "live") return;
    b.record.status = "off";
    await this.settled();
  }

  /** After the seats or the state change: keep it, list it, tell everyone. */
  private async settled() {
    const b = this.battle;
    if (!b) return;
    const { record } = b;
    await this.ctx.storage.put("record", record);
    if (record.status === "live") this.go();
    else if (record.status !== "waiting") this.halt();
    this.tellAll({ t: "room", room: this.view() });
    await this.list();
  }

  private async list() {
    const b = this.battle;
    if (!b) return;
    const { id, status, seats } = b.record;
    const db = drizzle(this.env.DB);
    const over = status === "done" || status === "off";
    const update = db
      .update(arcadeBattles)
      .set({
        status,
        people: JSON.stringify(seats.map((s) => s.username)),
        ...(over ? { endedAt: Date.now(), seconds: Math.floor(b.world?.t ?? 0) } : {}),
      })
      .where(eq(arcadeBattles.id, id));
    const results = status === "done" ? b.results() : [];
    // Only a battle between people counts towards anyone's record.
    if (results.length < 2) return void (await update);
    await db.batch([
      update,
      db
        .insert(arcadeBattlePlayers)
        .values(results.map((r) => ({ battleId: id, ...r })))
        .onConflictDoNothing(),
    ]);
  }

  private go() {
    if (this.timer !== null) return;
    this.lastTick = Date.now();
    this.timer = setInterval(() => {
      this.tick().catch(() => console.error("a battle's tick failed"));
    }, TICK_MS);
  }

  private halt() {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  private async tick() {
    const b = this.battle;
    if (!b || b.record.status !== "live") return this.halt();
    const now = Date.now();
    if (!this.ctx.getWebSockets().length) {
      this.emptySince ||= now;
      if (now - this.emptySince < EMPTY_MS) return;
      b.record.status = "off";
      return this.settled();
    }
    this.emptySince = 0;
    for (const [username, at] of this.leftAt)
      if (now - at > AWAY_MS) {
        b.away(username, true);
        this.leftAt.delete(username);
      }
    // Catch up after a late tick, but never by more than a moment.
    this.owed = Math.min(500, this.owed + now - this.lastTick);
    this.lastTick = now;
    let over = false;
    while (this.owed >= TICK_MS && !over) {
      this.owed -= TICK_MS;
      over = b.run(STEPS);
    }
    const world = b.snapshot();
    if (world) this.tellAll({ t: "world", world });
    if (over) {
      await this.settled();
      await this.ctx.storage.delete("world");
    } else if (now - this.savedAt > SAVE_MS) {
      // A deploy restarts the room; it carries on from here.
      this.savedAt = now;
      await this.ctx.storage.put("world", JSON.stringify(b.world));
    }
  }

  private async know(username: string) {
    if (this.people[username]) return;
    const p = (await publicPlayers(this.env, [username]))[username];
    if (!p) return;
    this.people[username] = { displayName: p.displayName, avatar: p.avatar };
    await this.ctx.storage.put("people", this.people);
  }

  private view(): BattleView {
    const { record } = this.battle as Battle;
    const { id, host, max, status, seats, winner } = record;
    const here = new Set(
      this.ctx
        .getWebSockets()
        .filter((ws) => ws.readyState === 1)
        .flatMap((ws) => this.ctx.getTags(ws)),
    );
    return {
      id,
      host,
      max,
      status,
      winner,
      people: this.people,
      seats: seats.map((s) => ({ ...s, here: s.username === null || here.has(s.username) })),
    };
  }

  private tell(ws: WebSocket, m: BattleServerMessage) {
    this.sendText(ws, text(m));
  }
  private tellAll(m: BattleServerMessage) {
    const said = text(m);
    for (const ws of this.ctx.getWebSockets()) this.sendText(ws, said);
  }
  private sendText(ws: WebSocket, said: string) {
    try {
      ws.send(said);
    } catch {
      // Closing; `gone` hears about it.
    }
  }
}

/** Positions to a tenth are plenty, and a third of the size. */
const text = (m: BattleServerMessage) =>
  JSON.stringify(m, (_, v) =>
    typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v,
  );

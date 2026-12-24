/**
 * The practice table: a table of bots, for trying the game and checking its nuances without
 * gathering the group. One Durable Object per practice table, a separate class from the real
 * table (TableRoom) on its own binding (PRACTICE), so nothing here can reach a real game:
 *
 * - Its demos stack the deck (the dealer's `practice` module) so the hand they're about happens.
 *   Real tables never do: TableRoom's shuffle is the secure one, with no switch.
 * - The bots decide from their own view of the hand, like a person (`practice.botCommand`). In
 *   Hold'em they're the training package's players: a brain is handed a bot's own `HandView`, the
 *   hand's public log and that bot's profile, and nothing else.
 * - An arena (practice-arena.ts) is a table of players the owner picked. What a mystery one is
 *   stays in this object's storage until the owner guesses or asks.
 * - Only the player who opened it can join it, and nothing of it reaches the database: no
 *   results, stats, money or settle-up.
 * - It waits for its owner. With nobody connected no bot moves and no clock runs, so closing the
 *   tab costs no hands and an abandoned table stops for good.
 */
import {
  GAME_TYPES,
  handView,
  type LogEvent,
  practice,
  type Random,
  type TableState,
} from "@home-game/dealer";
import type {
  ArenaRange,
  ArenaReveal,
  ArenaSetup,
  PracticeInfo,
  ServerMessage,
} from "@home-game/protocol";
import type { PlayerType } from "@home-game/training";
import { decide, makeProfile, rangesByStreet, thinkTime } from "@home-game/training/bots";
import type { Env } from "./env";
import { publicPlayers } from "./players";
import {
  ArenaError,
  arenaInfo,
  arenaScenario,
  castArena,
  guess,
  known,
  profileOf,
  rangeStreet,
  reveal,
  type StoredArena,
} from "./practice-arena";
import { PLAYER_HEADER, TableRoom } from "./table-room";

/** How long a bot thinks before it acts. */
const BOT_DELAY_MS = 1_200;
// Allow the discard to land and everyone to read the public card before the bot decides.
const FACE_UP_DELAY_MS = 2_100;
/** An arena bot's housekeeping: a rebuy, a vote. */
const CHORE_DELAY_MS = 60;
/** A bot's move in a hand its owner has asked to skip. */
const SKIP_DELAY_MS = 110;
/** And how long a skipped hand's end stays up: a pot picked up, or cards to read. */
const SKIPPED_MS = 1_200;
const SKIPPED_SHOWDOWN_MS = 3_000;

/** An arena's whole session, so its numbers survive a dropped connection: about 250 hands. */
const ARENA_LOG = 8_000;

/** Who the bots are in free-play Hold'em, seat by seat: a normal table, and nobody says. */
const FREE_PLAY: PlayerType[] = [
  "rec",
  "reg",
  "station",
  "nit",
  "rec",
  "maniac",
  "whale",
  "reg",
  "unknown",
];

export class PracticeRoom extends TableRoom {
  private scenario: practice.Scenario | null = null;
  private owner: string | null = null;
  private cursor: practice.ScriptCursor = { hand: 0, used: {} };
  private botRandom: Random = practiceBotRandom();
  private arena: StoredArena | null = null;
  /** The hand its owner is out of and wants over with. */
  private skipping: number | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const id = await ctx.storage.get<string>("scenario");
      this.arena = (await ctx.storage.get<StoredArena>("arena")) ?? null;
      this.scenario = this.arena
        ? arenaScenario(this.arena)
        : id
          ? practice.scenarioById(id)
          : null;
      this.owner = (await ctx.storage.get<string>("owner")) ?? null;
      this.cursor = (await ctx.storage.get<practice.ScriptCursor>("cursor")) ?? this.cursor;
    });
  }

  /** Opens a practice table for one player, seated with the demo's bots. */
  async openPractice(input: { id: string; scenario: string; owner: string }) {
    if (this.table) throw new Error("This practice table is already open.");
    const scenario = practice.scenarioById(input.scenario);
    if (!scenario) throw new Error("No such demo.");
    await this.ctx.storage.put("scenario", scenario.id);
    await this.seat(input, scenario);
  }

  /** Opens an arena: `setup` has been through `parseArena`. */
  async openArena(input: { id: string; setup: Required<ArenaSetup>; owner: string }) {
    if (this.table) throw new Error("This practice table is already open.");
    this.arena = castArena(input.setup, this.botRandom);
    await this.ctx.storage.put("arena", this.arena);
    await this.seat(input, arenaScenario(this.arena));
  }

  private async seat(input: { id: string; owner: string }, scenario: practice.Scenario) {
    this.scenario = scenario;
    this.owner = input.owner;
    await this.ctx.storage.put("owner", input.owner);
    this.names = {
      ...(await publicPlayers(this.env, [input.owner])),
      ...practice.botPlayers(scenario),
    } as typeof this.names;
    await this.ctx.storage.put("names", this.names);
    await this.commit(practice.openPractice(input.id, scenario, input.owner, Date.now()));
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get(PLAYER_HEADER) !== this.owner) {
      return new Response("This practice table is someone else's.", { status: 403 });
    }
    // Your clock stopped while you were gone: you come back to all of it.
    const table = this.table;
    if (table && this.alone() && table.deadline && table.hand?.toAct === this.owner) {
      table.deadline = Date.now() + table.settings.turnSeconds * 1000;
    }
    return super.fetch(request);
  }

  /** Nobody's at the screen. */
  private alone(): boolean {
    return !this.ctx.getWebSockets().some((ws) => ws.readyState === WebSocket.OPEN);
  }

  protected helloLog(): number {
    return this.arena ? ARENA_LOG : super.helloLog();
  }

  // -------------------------------------------------------------------------------------------
  // The arena: only its owner may ask, and everything here answers null to anybody else
  // -------------------------------------------------------------------------------------------

  /** Your guess at what a bot is, and the answer. */
  async guess(viewer: string, player: unknown, type: unknown): Promise<ArenaReveal | null> {
    if (!this.arena || viewer !== this.owner) return null;
    const answer = guess(this.arena, player, type);
    await this.ctx.storage.put("arena", this.arena);
    return answer;
  }

  /** What everybody is. Asking spoils the ones you hadn't guessed. */
  async reveal(viewer: string): Promise<ArenaReveal[] | null> {
    if (!this.arena || viewer !== this.owner) return null;
    const answers = this.arena.bots.map(reveal);
    await this.ctx.storage.put("arena", this.arena);
    return answers;
  }

  /**
   * You're out of the hand (or it's over): the bots finish it quickly and the next one's dealt.
   * They play it as they would have. Only the waiting goes.
   */
  async skip(viewer: string): Promise<{ hand: number } | null> {
    const table = this.table;
    if (!this.arena || !table || viewer !== this.owner) return null;
    const hand = table.hand;
    if (!hand) throw new ArenaError("There's no hand to skip.");
    const you = hand.players[viewer];
    if (hand.phase !== "done" && you && !you.folded)
      throw new ArenaError("You're still in this hand.");
    // Over already: a moment for anybody who's rebuying, then deal.
    if (hand.phase === "done") await this.dealBy(Date.now() + 500);
    else {
      this.skipping = hand.number;
      await this.afterCommit();
    }
    return { hand: hand.number };
  }

  /** Brings the next deal forward, and tells the screen. */
  private async dealBy(at: number): Promise<boolean> {
    const table = this.table;
    if (!table?.nextDealAt || table.nextDealAt <= at) return false;
    await this.commit({ state: { ...table, nextDealAt: at }, events: [], whispers: [] });
    return true;
  }

  /**
   * What a bot had after what it did in a finished hand: worked out from the public log, its type
   * and your own cards. The bot's cards aren't read for it.
   */
  handRange(viewer: string, hand: number, player: string): ArenaRange | null {
    if (!this.arena || !this.table || viewer !== this.owner) return null;
    const bot = this.arena.bots.find((b) => b.player === player);
    if (!bot) throw new ArenaError("Nobody by that name is playing.");
    if (!known(this.arena, bot)) throw new ArenaError("Guess what they are first.");
    const log = this.handLog(hand);
    const start = log[0];
    if (start?.type !== "hand-start" || !start.players.some((p) => p.player === player)) {
      throw new ArenaError("They weren't in that hand.");
    }
    if (!log.some((e) => e.type === "hand-end")) {
      throw new ArenaError("Wait until the hand is over.");
    }
    const mine = this.replayData(viewer)?.mine[hand]?.find((e) => e.type === "hole");
    const streets = rangesByStreet({
      profile: profileOf(bot),
      player,
      log,
      dead: mine?.type === "hole" ? mine.cards : [],
    });
    return {
      hand,
      player,
      type: bot.type,
      folded: streets.at(-1)?.did.at(-1)?.did === "fold",
      streets: streets.map(rangeStreet),
    };
  }

  /** One hand's public log, from its `hand-start` to the next. The latest hand by default. */
  private handLog(hand?: number): LogEvent[] {
    const sql = this.ctx.storage.sql;
    const starts = `event LIKE '{"type":"hand-start"%'`;
    const from =
      hand === undefined
        ? sql.exec<{ seq: number | null }>(`SELECT MAX(seq) AS seq FROM log WHERE ${starts}`)
        : sql.exec<{ seq: number | null }>(
            `SELECT MIN(seq) AS seq FROM log WHERE ${starts} AND json_extract(event, '$.hand') = ?`,
            hand,
          );
    const seq = from.one().seq;
    if (seq === null) return [];
    const next = sql
      .exec<{ seq: number | null }>(
        `SELECT MIN(seq) AS seq FROM log WHERE seq > ? AND ${starts}`,
        seq,
      )
      .one().seq;
    return sql
      .exec<{ event: string }>(
        "SELECT event FROM log WHERE seq >= ? AND seq < ? ORDER BY seq",
        seq,
        next ?? Number.MAX_SAFE_INTEGER,
      )
      .toArray()
      .map((r) => JSON.parse(r.event) as LogEvent);
  }

  /** Whether the bots here know how to play. The demos keep to their scripts and styles. */
  private get clever(): boolean {
    return this.arena !== null || this.scenario?.id.startsWith("free-nlhe") === true;
  }

  private brain: practice.BotBrain = (player, view) => {
    const bot = this.arena?.bots.find((b) => b.player === player);
    const seat = practice.BOTS.findIndex((b) => b.id === player);
    const profile = bot
      ? profileOf(bot)
      : makeProfile({ type: FREE_PLAY[seat % FREE_PLAY.length] ?? "rec", seed: seat + 1 });
    return decide({ view, log: this.handLog(), profile, random: this.botRandom });
  };

  /** The demo's stacked deck for its hands; the secure shuffle otherwise. */
  protected random(): Random {
    const table = this.table as TableState;
    if (!this.scenario || !this.owner || !table) return super.random();
    return practice.practiceRandom(table, this.scenario, this.owner);
  }

  protected hello(player: string): ServerMessage {
    const hello = super.hello(player);
    const s = this.scenario;
    if (hello.t !== "hello" || !s) return hello;
    const info: PracticeInfo = {
      scenario: s.id,
      title: s.title,
      about: s.about,
      steps: s.steps,
      expect: s.expect,
      ...(this.arena ? { arena: arenaInfo(this.arena) } : {}),
    };
    return { ...hello, practice: info };
  }

  /** Practice never reaches the database: ending it just tells the screen. */
  protected async finish(): Promise<void> {
    await this.ctx.storage.delete("finishPending");
    for (const ws of this.ctx.getWebSockets())
      this.send(ws, { t: "ended", gameId: this.table?.id ?? "" });
  }

  /** After every change: if a bot has something to do, wake up shortly to do it. */
  protected async afterCommit() {
    if (!this.table || !this.scenario || this.table.status === "ended") return;
    const { hand } = this.table;
    if (hand && hand.number === this.skipping && hand.phase === "done") {
      const shown = Object.values(hand.shown).some((cards) => cards.length > 0);
      this.skipping = null;
      if (await this.dealBy(Date.now() + (shown ? SKIPPED_SHOWDOWN_MS : SKIPPED_MS))) return;
    }
    const next = practice.botCommand(this.table, this.scenario, this.cursor, practiceBotRandom());
    if (!next) return;
    const due = Date.now() + this.delay(this.table, next.command.type === "act");
    await this.ctx.storage.put("botDue", due);
    const current = await this.ctx.storage.getAlarm();
    if (current === null || current > due) await this.ctx.storage.setAlarm(due);
  }

  /** How long until the bot moves. Never from its cards: a clever bot hasn't looked yet. */
  private delay(table: TableState, deciding: boolean): number {
    const hand = table.hand;
    if (hand?.pendingFaceUp) return FACE_UP_DELAY_MS;
    if (hand && deciding && hand.number === this.skipping) return SKIP_DELAY_MS;
    const gameType = hand && GAME_TYPES[hand.plan.gameTypeId];
    if (!this.clever || !hand?.toAct || !gameType) {
      return this.arena && !deciding ? CHORE_DELAY_MS : BOT_DELAY_MS;
    }
    return deciding
      ? thinkTime(handView(hand, hand.toAct, gameType), this.botRandom)
      : CHORE_DELAY_MS;
  }

  async alarm() {
    // Whatever was due happens when they're back: connecting sets the clock again.
    if (this.alone()) return;
    const due = await this.ctx.storage.get<number>("botDue");
    if (this.table && this.scenario && due !== undefined && Date.now() >= due) {
      await this.ctx.storage.delete("botDue");
      const move = practice.botCommand(
        this.table,
        this.scenario,
        this.cursor,
        this.botRandom,
        this.clever ? this.brain : undefined,
      );
      if (move) {
        this.cursor = move.cursor;
        await this.ctx.storage.put("cursor", this.cursor);
        const result = practice.applyBot(this.table, move.command, {
          now: Date.now(),
          random: this.random(),
        });
        if (result) {
          await this.commit(result);
          return;
        }
      }
    }
    await super.alarm();
  }
}

/** The bots' own dice: the secure generator (their choices needn't be secret, just varied). */
function practiceBotRandom(): Random {
  return {
    nextUint32: () => crypto.getRandomValues(new Uint32Array(1))[0] as number,
  };
}

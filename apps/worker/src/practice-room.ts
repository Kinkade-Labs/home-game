/**
 * The practice table: a table of bots, for trying the game and checking its nuances without
 * gathering the group. One Durable Object per practice table, a separate class from the real
 * table (TableRoom) on its own binding (PRACTICE), so nothing here can reach a real game:
 *
 * - Its demos stack the deck (the dealer's `practice` module) so the hand they're about happens.
 *   Real tables never do: TableRoom's shuffle is the secure one, with no switch.
 * - The bots decide from their own view of the hand, like a person (`practice.botCommand`).
 * - Only the player who opened it can join it, and nothing of it reaches the database: no
 *   results, stats, money or settle-up.
 */
import { practice, type Random, type TableState } from "@home-game/dealer";
import type { PracticeInfo, ServerMessage } from "@home-game/protocol";
import type { Env } from "./env";
import { publicPlayers } from "./players";
import { PLAYER_HEADER, TableRoom } from "./table-room";

/** How long a bot thinks before it acts. */
const BOT_DELAY_MS = 1_200;
// Allow the discard to land and everyone to read the public card before the bot decides.
const FACE_UP_DELAY_MS = 2_100;

export class PracticeRoom extends TableRoom {
  private scenario: practice.Scenario | null = null;
  private owner: string | null = null;
  private cursor: practice.ScriptCursor = { hand: 0, used: {} };
  private botRandom: Random = practiceBotRandom();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const id = await ctx.storage.get<string>("scenario");
      this.scenario = id ? practice.scenarioById(id) : null;
      this.owner = (await ctx.storage.get<string>("owner")) ?? null;
      this.cursor = (await ctx.storage.get<practice.ScriptCursor>("cursor")) ?? this.cursor;
    });
  }

  /** Opens a practice table for one player, seated with the demo's bots. */
  async openPractice(input: { id: string; scenario: string; owner: string }) {
    if (this.table) throw new Error("This practice table is already open.");
    const scenario = practice.scenarioById(input.scenario);
    if (!scenario) throw new Error("No such demo.");
    this.scenario = scenario;
    this.owner = input.owner;
    await this.ctx.storage.put("scenario", scenario.id);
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
    return super.fetch(request);
  }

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
    if (!practice.botCommand(this.table, this.scenario, this.cursor, practiceBotRandom())) return;
    const due = Date.now() + (this.table.hand?.pendingFaceUp ? FACE_UP_DELAY_MS : BOT_DELAY_MS);
    await this.ctx.storage.put("botDue", due);
    const current = await this.ctx.storage.getAlarm();
    if (current === null || current > due) await this.ctx.storage.setAlarm(due);
  }

  async alarm() {
    const due = await this.ctx.storage.get<number>("botDue");
    if (this.table && this.scenario && due !== undefined && Date.now() >= due) {
      await this.ctx.storage.delete("botDue");
      const move = practice.botCommand(this.table, this.scenario, this.cursor, this.botRandom);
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

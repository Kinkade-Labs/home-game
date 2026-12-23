/**
 * A battle between friends, without the plumbing: who's in which seat, the battle itself, and how
 * it ended. battle-room.ts gives it sockets, a clock and storage.
 */
import { ratAndMan as g } from "@home-game/arcade";
import type { BattleView, BattleWorld } from "@home-game/protocol";

export interface BattleSeat {
  /** Null when the computer plays it. */
  username: string | null;
  kingdom: g.Kingdom;
  pack: string[];
}
export interface BattleRecord {
  id: string;
  host: string;
  max: number;
  status: BattleView["status"];
  seats: BattleSeat[];
  /** Seats in the order they went bust. */
  busted: number[];
  winner: number | null;
  createdAt: number;
}
export interface BattleResult {
  username: string;
  kingdom: g.Kingdom;
  place: number;
  points: number;
  kills: number;
  taken: number;
}
export const MOST_SEATS = 5;
/** How the computer plays an empty seat, or one whose player has dropped off. */
const STAND_IN = 5;

export class Battle {
  world: g.World | null = null;
  private news: g.Happening[] = [];

  constructor(
    readonly record: BattleRecord,
    /** Characters an admin has switched off. */
    private readonly off: ReadonlySet<string> = new Set(),
  ) {}

  static open(id: string, host: string, max: number, now: number, off?: ReadonlySet<string>) {
    const seats = Math.min(MOST_SEATS, Math.max(2, Math.floor(max)));
    return new Battle(
      {
        id,
        host,
        max: seats,
        status: "waiting",
        seats: [],
        busted: [],
        winner: null,
        createdAt: now,
      },
      off,
    );
  }

  seatOf = (username: string) => this.record.seats.findIndex((s) => s.username === username);

  /** Takes a seat, or changes what you're bringing. Returns why not, or null. */
  sit(username: string, kingdom: unknown, pack: unknown): string | null {
    const r = this.record;
    if (r.status !== "waiting") return "This battle has already started.";
    if (!g.ALL_KINGDOMS.includes(kingdom as g.Kingdom)) return "Pick a kingdom.";
    const mine = kingdom as g.Kingdom;
    const allowed = new Set(g.packable(mine, this.off).map((c) => c.id));
    const asked = Array.isArray(pack) ? [...new Set(pack)] : [];
    const chosen = asked.filter((id): id is string => typeof id === "string" && allowed.has(id));
    const seat = { username, kingdom: mine, pack: chosen.slice(0, g.PACK_SIZE) };
    const at = this.seatOf(username);
    if (at >= 0) r.seats[at] = seat;
    else if (r.seats.length >= r.max) return "Every seat is taken.";
    else r.seats.push(seat);
    return null;
  }

  /** Leaves before it starts; the host leaving calls it off. Mid-battle, it's giving up. */
  leave(username: string) {
    const r = this.record;
    const at = this.seatOf(username);
    if (r.status === "waiting") {
      if (username === r.host) r.status = "off";
      else if (at >= 0) r.seats.splice(at, 1);
    } else if (r.status === "live" && at >= 0 && this.world) {
      const side = at as g.Side;
      this.world.fighters = this.world.fighters.filter((f) => f.side !== side);
      g.sideOf(this.world, side).gold = 0;
    }
  }

  /** The host starts it, with the computer in as many more seats as they ask for. */
  start(username: string, computers: unknown, seed: number): string | null {
    const r = this.record;
    if (r.status !== "waiting") return "This battle has already started.";
    if (username !== r.host) return "The host starts it.";
    const room = r.max - r.seats.length;
    const extra = Math.min(room, Math.max(0, Math.floor(Number(computers) || 0)));
    if (r.seats.length + extra < 2) return "It takes two. Wait for a friend or add the computer.";
    for (let i = 0; i < extra; i++) {
      const kingdom = g.ALL_KINGDOMS[(seed + i) % g.ALL_KINGDOMS.length] as g.Kingdom;
      r.seats.push({ username: null, kingdom, pack: g.defaultPack(kingdom, this.off) });
    }
    this.world = g.newWorld({
      seed,
      seats: r.seats.map(({ username: who, kingdom, pack }) => ({
        kingdom,
        pack,
        style: who === null ? g.styleAt(STAND_IN) : undefined,
      })),
    });
    r.status = "live";
    return null;
  }

  command(username: string, c: unknown): string | null {
    const at = this.seatOf(username);
    if (!this.world || this.record.status !== "live" || at < 0) return null;
    const clean = cleanCommand(c);
    if (!clean) return "That's not something you can do.";
    const problem = g.command(this.world, clean, at as g.Side);
    this.gather();
    return problem;
  }

  /** The computer minds a seat while its player is away, and gives it straight back. */
  away(username: string, gone: boolean) {
    const at = this.seatOf(username);
    if (at < 0 || !this.world) return;
    const side = g.sideOf(this.world, at as g.Side);
    if (gone) side.mind ??= g.newMind(g.styleAt(STAND_IN));
    else side.mind = null;
  }

  private gather() {
    if (!this.world) return;
    for (const h of this.world.happened) {
      if (h.type === "bust") this.record.busted.push(h.side);
      this.news.push(h);
    }
    this.world.happened = [];
  }

  /** Runs the clock on by so many steps. True once it's over. */
  run(steps: number): boolean {
    const w = this.world;
    if (!w || this.record.status !== "live") return false;
    for (let i = 0; i < steps && w.winner === null; i++) {
      g.step(w);
      this.gather();
    }
    if (w.winner === null) return false;
    this.record.winner = w.winner;
    this.record.status = "done";
    return true;
  }

  /** The battle as every screen gets it, with what's happened since last time. */
  snapshot(): BattleWorld | null {
    const w = this.world;
    if (!w) return null;
    const { rng: _, nextId: __, ...rest } = w;
    const happened = this.news;
    this.news = [];
    return {
      ...rest,
      // How the computer thinks stays here.
      sides: w.sides.map((s) => ({ ...s, mind: null })),
      happened,
    };
  }

  /** Each person's result, winner first. The computer's seats aren't kept. */
  results(): BattleResult[] {
    const w = this.world;
    const { seats, busted, winner } = this.record;
    if (!w || winner === null) return [];
    const order = [winner, ...busted.filter((s) => s !== winner).reverse()];
    return seats.flatMap((seat, i) => {
      if (seat.username === null) return [];
      const { worth, taken, kills } = g.sideOf(w, i as g.Side).tally;
      return [
        {
          username: seat.username,
          kingdom: seat.kingdom,
          place: order.indexOf(i) + 1 || seats.length,
          points: Math.round(worth + taken),
          kills,
          taken: Math.round(taken),
        },
      ];
    });
  }
}

const point = (p: unknown): p is { x: number; y: number } => {
  const { x, y } = (p ?? {}) as Record<string, unknown>;
  return Number.isFinite(x) && Number.isFinite(y);
};

/** Only what a command may hold, from whatever a browser sent. */
export function cleanCommand(raw: unknown): g.Command | null {
  const c = (raw ?? {}) as Record<string, unknown>;
  switch (c.kind) {
    case "send":
      return g.isCharacter(c.character) && point(c.at)
        ? { kind: "send", character: c.character, at: { x: c.at.x, y: c.at.y } }
        : null;
    case "power":
      return Number.isInteger(c.id) ? { kind: "power", id: c.id as number } : null;
    case "order": {
      if (!Array.isArray(c.ids) || c.ids.length > 100 || !c.ids.every(Number.isInteger))
        return null;
      const order = cleanOrder(c.order);
      return order && { kind: "order", ids: c.ids as number[], order };
    }
    default:
      return null;
  }
}

function cleanOrder(raw: unknown): g.Order | null {
  const o = (raw ?? {}) as Record<string, unknown>;
  const side = g.SEATS.find((s) => s === o.side);
  switch (o.kind) {
    case "defend":
    case "mine":
      return { kind: o.kind };
    case "raid":
    case "siege":
      return { kind: o.kind, ...(side === undefined ? {} : { side }) };
    case "hold":
      return point(o) ? { kind: "hold", x: o.x, y: o.y } : null;
    case "attack":
    case "guard":
      return Number.isInteger(o.id) ? { kind: o.kind, id: o.id as number } : null;
    default:
      return null;
  }
}

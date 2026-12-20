/**
 * Fills a local Home Game (the Worker under `bun run dev`) with the group from the design
 * session's sample and real games played through the real table, so every screen has something
 * true to show. Talks only to a local Worker, through its API and sockets, like browsers do.
 *
 *   bun run seed:dev [--worker http://127.0.0.1:6210] [--hands 40]
 *
 * It signs up `hunter` first (an admin: put hunter in ADMINS in .dev.env), then the others with
 * the group passcode. Every password is "password123". Then it plays "Thursday Hold'em" to the end
 * (with a bounty and the 7-2 game), and leaves "Sunday Hold'em" live with five seated.
 */
import type { ClientMessage, ServerMessage } from "@home-game/protocol";

const argv = process.argv.slice(2);
const flag = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const worker = flag("worker") ?? "http://127.0.0.1:6210";
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(worker)) {
  throw new Error("seed:dev only talks to a local Worker (http://127.0.0.1:<port>).");
}
const HANDS = Number(flag("hands") ?? 40);
const PASSWORD = "password123";

const GROUP = [
  { username: "hunter", name: "Hunter Hopkins", venmo: "hunter-h", avatar: "shark" },
  { username: "marcus", name: "Marcus Bell", venmo: "marcus-bell", avatar: "cowboy" },
  { username: "sam", name: "Sam Reyes", venmo: "samreyes", avatar: "ghost" },
  { username: "chris", name: "Chris Lane", venmo: "chrislane", avatar: "tophat" },
  { username: "nate", name: "Nate Park", venmo: "nate-park", avatar: "fox" },
  { username: "jordan", name: "Jordan Ames", venmo: "james22", avatar: "octopus" },
  { username: "tyler", name: "Tyler Kim", venmo: "tkim", avatar: "robot" },
  { username: "alex", name: "Alex Cho", venmo: "alexcho", avatar: "alien" },
  { username: "dev", name: "Dev Shah", venmo: "dev-s", avatar: "fish" },
];

class Client {
  cookie = "";
  constructor(readonly username: string) {}
  async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${worker}${path}`, {
      method,
      headers: {
        ...(method === "GET" ? {} : { "Content-Type": "application/json" }),
        ...(this.cookie ? { Cookie: this.cookie } : {}),
      },
      body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
    });
    const set = response.headers.get("Set-Cookie");
    if (set) this.cookie = set.split(";")[0] as string;
    const data = (await response.json().catch(() => ({}))) as T & { error?: string };
    if (!response.ok) throw new Error(`${this.username} ${method} ${path}: ${data.error}`);
    return data;
  }
}

async function account(person: (typeof GROUP)[number], key: string | null): Promise<Client> {
  const c = new Client(person.username);
  try {
    await c.call("POST", "/api/auth/sign-up", {
      username: person.username,
      password: PASSWORD,
      key,
    });
  } catch {
    await c.call("POST", "/api/auth/sign-in", { username: person.username, password: PASSWORD });
  }
  await c.call("PUT", "/api/me", { name: person.name, venmo: person.venmo, avatar: person.avatar });
  return c;
}

/** A player at a table: a socket and the latest view. */
class Seat {
  ws!: WebSocket;
  last: Extract<ServerMessage, { t: "hello" | "update" }> | null = null;
  constructor(readonly client: Client) {}
  open(gameId: string) {
    return new Promise<void>((resolve, reject) => {
      this.ws = new WebSocket(`${worker.replace("http", "ws")}/api/games/${gameId}/ws`, {
        headers: { Cookie: this.client.cookie, Origin: worker },
      } as unknown as string[]);
      this.ws.onmessage = (e) => {
        const m = JSON.parse(String(e.data)) as ServerMessage;
        if (m.t === "hello" || m.t === "update") {
          this.last = m;
          resolve();
        }
      };
      this.ws.onerror = () => reject(new Error(`${this.client.username} couldn't connect`));
    });
  }
  send(m: ClientMessage) {
    this.ws.send(JSON.stringify(m));
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function play(gameId: string, seats: Seat[], hands: number, chat: [string, string][]) {
  let said = 0;
  for (let guard = 0; guard < hands * 40; guard++) {
    await sleep(40);
    const view = seats[0]?.last?.view;
    if (!view) continue;
    if (view.handNumber > hands) break;
    const hand = view.hand;
    if (hand && hand.phase !== "done" && hand.toAct) {
      const seat = seats.find((s) => s.client.username === hand.toAct);
      const opts = seat?.last?.view.hand?.options;
      if (seat && opts?.kind === "straddle") {
        seat.send({ t: "cmd", cmd: { type: "straddle", yes: Math.random() < 0.3 } });
        continue;
      }
      if (!seat || !opts || opts.kind !== "bet") continue;
      const roll = Math.random();
      const action =
        roll < 0.15 && !opts.canCheck
          ? { type: "fold" as const }
          : roll < 0.8 || !opts.canRaise
            ? opts.canCheck
              ? { type: "check" as const }
              : { type: "call" as const }
            : { type: opts.opening ? ("bet" as const) : ("raise" as const), to: opts.minTo };
      seat.send({ t: "cmd", cmd: { type: "act", action } });
      if (Math.random() < 0.05 && said < chat.length) {
        const [who, text] = chat[said++] as [string, string];
        seats.find((s) => s.client.username === who)?.send({ t: "chat", text });
      }
    } else {
      for (const seat of seats) {
        const me = seat.last?.view.seats.find((s) => s?.player === seat.client.username);
        if (me && me.stack === 0) seat.send({ t: "cmd", cmd: { type: "rebuy", amount: 20_000 } });
        const req = seat.last?.view.rebuyRequests ?? [];
        if (seat.client.username === "hunter") {
          for (const r of req)
            seat.send({ t: "cmd", cmd: { type: "approve-rebuy", player: r.player } });
        }
      }
      await sleep(400);
    }
  }
  void gameId;
}

const clients: Record<string, Client> = {};
const first = GROUP[0] as (typeof GROUP)[number];
// biome-ignore lint/suspicious/noUndeclaredEnvVars: seed:dev runs directly in Bun, outside Turbo.
clients.hunter = await account(first, process.env.INITIAL_PASSCODE ?? null);
const { key } = await clients.hunter.call<{ key: string }>("GET", "/api/admin/invite");
for (const person of GROUP.slice(1)) clients[person.username] = await account(person, key);
console.log(`Signed up ${GROUP.length} players. Password: ${PASSWORD}`);

// A finished game.
const thursday = await clients.hunter.call<{ id: string }>("POST", "/api/games", {
  name: "Thursday Hold'em",
  settings: {
    stakes: { smallBlind: 100, bigBlind: 200 },
    buyIn: { min: 10_000, max: 40_000 },
    seats: 7,
    sideGames: [
      { id: "bounty", config: { streak: 3, amount: 500 } },
      { id: "seven-deuce", config: { amount: 200 } },
      { id: "sb-bounty", config: { amount: 50 } },
    ],
    repeatingBombPots: [{ every: 8, gameType: null, boards: 1, ante: 500 }],
  },
});
const players = ["hunter", "marcus", "sam", "tyler", "nate", "dev"];
const seats = players.map((u) => new Seat(clients[u] as Client));
for (const [i, seat] of seats.entries()) {
  await seat.open(thursday.id);
  seat.send({ t: "cmd", cmd: { type: "sit", seat: i, buyIn: 20_000 } });
  await sleep(100);
}
await play(thursday.id, seats, HANDS, [
  ["tyler", "who invited Dev"],
  ["dev", "you'll miss me when I'm gone"],
  ["sam", "it was a good call at the time"],
  ["dev", "rat behaviour"],
]);
seats[0]?.send({ t: "cmd", cmd: { type: "end" } });
for (let i = 0; i < 200; i++) {
  await sleep(100);
  const view = seats[0]?.last?.view;
  if (view?.status === "ended") break;
  const hand = view?.hand;
  if (hand?.toAct) {
    const seat = seats.find((s) => s.client.username === hand.toAct);
    const opts = seat?.last?.view.hand?.options;
    if (seat && opts?.kind === "bet") {
      seat.send({
        t: "cmd",
        cmd: { type: "act", action: opts.canCheck ? { type: "check" } : { type: "fold" } },
      });
    }
  }
}
for (const s of seats) s.ws.close();
console.log(`Played and ended ${thursday.id}.`);

// A live game with five seated.
const sunday = await clients.hunter.call<{ id: string }>("POST", "/api/games", {
  name: "Sunday Hold'em",
  settings: {
    stakes: { smallBlind: 100, bigBlind: 200 },
    buyIn: { min: 10_000, max: 40_000 },
    seats: 7,
    sideGames: [{ id: "bounty", config: { streak: 3, amount: 500 } }],
    repeatingBombPots: [{ every: 8, gameType: null, boards: 2, ante: 500 }],
    straddles: 1,
  },
});
const live = ["hunter", "marcus", "dev", "tyler", "sam"].map((u) => new Seat(clients[u] as Client));
for (const [i, seat] of live.entries()) {
  await seat.open(sunday.id);
  seat.send({ t: "cmd", cmd: { type: "sit", seat: i, buyIn: 20_000 } });
  await sleep(100);
}
await play(sunday.id, live, 6, []);
for (const s of live) s.ws.close();
console.log(`Left ${sunday.id} live. Sign in as any of them with ${PASSWORD}.`);
process.exit(0);

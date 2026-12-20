import { games, pushSubscriptions as subscriptions } from "@home-game/db";
import type { LiveGame } from "@home-game/protocol";
import { and, eq, isNull, lte, ne, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono, type MiddlewareHandler } from "hono";
import type { AppEnv, Env } from "./env";
import { publicPlayers } from "./players";
import { authorization, encrypt, receiver, type Vapid } from "./web-push";

const cooldown = 30 * 60_000;
function settings(env: Env) {
  const {
    VAPID_PUBLIC_KEY: publicKey,
    VAPID_PRIVATE_KEY: privateKey,
    VAPID_SUBJECT: subject,
  } = env;
  return publicKey && privateKey && subject && /^(mailto:|https:\/\/)\S+$/.test(subject)
    ? { publicKey, privateKey, subject }
    : null;
}

// Only send to browser push services. Never follow a subscription to an arbitrary URL.
function validEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 2048 || !URL.canParse(endpoint))
    return false;
  const url = new URL(endpoint);
  return (
    url.protocol === "https:" &&
    !url.port &&
    !url.username &&
    !url.password &&
    !url.hash &&
    /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(
      url.hostname,
    )
  );
}

export const beacon = new Hono<AppEnv>();
const enabled: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!settings(c.env)) return c.json({ error: "The beacon isn’t set up." }, 404);
  await next();
};
beacon.use("/push", enabled);
beacon.use("/games/:id/beacon", enabled);
beacon.get("/push", (c) => c.json({ publicKey: c.env.VAPID_PUBLIC_KEY }));
beacon.post("/push", async (c) => {
  const { endpoint, keys } = (await c.req.json().catch(() => null)) ?? {};
  if (!validEndpoint(endpoint)) return c.json({ error: "Unknown push service." }, 400);
  const { p256dh, auth } = keys ?? {};
  if (
    typeof p256dh !== "string" ||
    typeof auth !== "string" ||
    !/^[\w-]{87}$/.test(p256dh) ||
    !/^[\w-]{22}$/.test(auth) ||
    !(await receiver(p256dh).catch(() => null))
  )
    return c.json({ error: "Invalid subscription." }, 400);
  const row = {
    id: crypto.randomUUID(),
    endpoint,
    playerId: c.get("user"),
    p256dh,
    auth,
    createdAt: Date.now(),
  };
  await drizzle(c.env.DB)
    .insert(subscriptions)
    .values(row)
    .onConflictDoUpdate({ target: subscriptions.endpoint, set: row });
  return c.json({ ok: true });
});
beacon.post("/push/status", enabled, async (c) => {
  const endpoint = (await c.req.json().catch(() => null))?.endpoint;
  if (typeof endpoint !== "string") return c.json({ error: "Missing endpoint." }, 400);
  const row = await drizzle(c.env.DB)
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(and(eq(subscriptions.endpoint, endpoint), eq(subscriptions.playerId, c.get("user"))))
    .get();
  return c.json({ enabled: !!row });
});
beacon.delete("/push", async (c) => {
  const endpoint = (await c.req.json().catch(() => null))?.endpoint;
  if (typeof endpoint !== "string") return c.json({ error: "Missing endpoint." }, 400);
  await drizzle(c.env.DB)
    .delete(subscriptions)
    .where(and(eq(subscriptions.endpoint, endpoint), eq(subscriptions.playerId, c.get("user"))));
  return c.json({ ok: true });
});

async function deliver(env: Env, config: Vapid, host: string, message: string) {
  const db = drizzle(env.DB);
  const queue = await db.select().from(subscriptions).where(ne(subscriptions.playerId, host));
  const notified = new Set<string>();
  async function send() {
    for (let device = queue.pop(); device; device = queue.pop()) {
      try {
        const { endpoint, p256dh, auth } = device;
        const response = await fetch(endpoint, {
          method: "POST",
          redirect: "manual",
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: await authorization(config, endpoint),
            "Content-Encoding": "aes128gcm",
            "Content-Type": "application/octet-stream",
            TTL: "1800",
          },
          body: await encrypt(p256dh, auth, message),
        });
        await response.body?.cancel();
        if (response.ok) notified.add(device.playerId);
        if (response.status === 404 || response.status === 410)
          await db.delete(subscriptions).where(eq(subscriptions.id, device.id));
      } catch {
        // Isolate failed devices. Fetch errors can contain private endpoints.
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, send));
  return notified.size;
}

beacon.get("/games/:id/beacon", async (c) => {
  const game = await drizzle(c.env.DB)
    .select()
    .from(games)
    .where(eq(games.id, c.req.param("id")))
    .get();
  if (!game || game.host !== c.get("user") || game.status !== "live")
    return c.json({ error: "Unavailable." }, 404);
  return c.json({ nextAt: game.lastBeaconAt === null ? 0 : game.lastBeaconAt + cooldown });
});

beacon.post("/games/:id/beacon", async (c) => {
  const config = settings(c.env);
  if (!config) return c.json({ error: "The beacon isn’t set up." }, 404);
  const input = await c.req.json().catch(() => null);
  const line = input?.line ?? "";
  if (!input || typeof line !== "string" || line.trim().length > 80 || /[\r\n]/.test(line.trim()))
    return c.json({ error: "Use one line of up to 80 characters." }, 400);
  const db = drizzle(c.env.DB);
  const host = c.get("user");
  const id = c.req.param("id");
  const current = await db
    .select({ host: games.host, status: games.status })
    .from(games)
    .where(eq(games.id, id))
    .get();
  if (!current) return c.json({ error: "No such game." }, 404);
  if (current.host !== host) return c.json({ error: "Host only." }, 403);
  // D1 stays live while the last hand finishes.
  if (
    current.status !== "live" ||
    ((await c.env.TABLES.get(c.env.TABLES.idFromName(id)).summary()) as LiveGame | null)?.status !==
      "open"
  )
    return c.json({ error: "The game is ending or has ended." }, 409);
  const now = Date.now();
  // Claim the window atomically, even if two host devices send at once.
  const claimed = await db
    .update(games)
    .set({ lastBeaconAt: now })
    .where(
      and(
        eq(games.id, id),
        eq(games.host, host),
        eq(games.status, "live"),
        or(isNull(games.lastBeaconAt), lte(games.lastBeaconAt, now - cooldown)),
      ),
    )
    .returning({ id: games.id })
    .get();
  if (!claimed) {
    const game = await db.select().from(games).where(eq(games.id, id)).get();
    if (!game) return c.json({ error: "No such game." }, 404);

    if (game.status !== "live") return c.json({ error: "The game has ended." }, 409);
    const nextAt = (game.lastBeaconAt ?? now) + cooldown;
    return c.json(
      { error: `Beacon sent. Try again at ${new Date(nextAt).toISOString()}.`, nextAt },
      429,
    );
  }
  const player = (await publicPlayers(c.env, [host]))[host];
  const message = JSON.stringify({
    gameId: id,
    title: `🦇 ${player?.displayName ?? host} lit the beacon`,
    body: line.trim() || "Game's on. Come sit down.",
  });
  const count = await deliver(c.env, config, host, message);
  return c.json({ count, nextAt: now + cooldown });
});

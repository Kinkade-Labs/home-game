/**
 * The arcade's little server side: best runs, and what the group has changed about the characters
 * (who claimed an open spot, and which an admin has switched off). The games themselves run in
 * the browser, so a run's numbers are taken on trust between friends, within sense.
 */

import { ratAndMan } from "@home-game/arcade";
import { arcadeBattlePlayers, arcadeBattles, arcadeRuns, arcadeSpots } from "@home-game/db";
import type { RatAndManLobby, RecentBattle } from "@home-game/protocol";
import { and, desc, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { MOST_SEATS } from "./battle";
import { type AppEnv, admins, type Env } from "./env";
import { publicPlayers } from "./players";
import { PLAYER_HEADER } from "./table-room";

const GAME = "rat-and-man";
/** Far past anything the waves allow. */
const MOST = { level: 500, points: 10_000_000, seconds: 86_400, kills: 50_000, taken: 5_000_000 };

export const arcade = new Hono<AppEnv>();

async function lobby(env: Env): Promise<RatAndManLobby> {
  const db = drizzle(env.DB);
  const [best, spots, people, open, versus, recent] = await Promise.all([
    // SQLite takes the other columns from the row that has the max: the highest level, then points.
    db
      .select({
        username: arcadeRuns.username,
        kingdom: arcadeRuns.kingdom,
        rank: sql<number>`max(${arcadeRuns.level} * 100000000 + ${arcadeRuns.points})`,
        level: arcadeRuns.level,
        points: arcadeRuns.points,
        seconds: arcadeRuns.seconds,
        kills: arcadeRuns.kills,
        taken: arcadeRuns.taken,
      })
      .from(arcadeRuns)
      .where(eq(arcadeRuns.game, GAME))
      .groupBy(arcadeRuns.username),
    db.select().from(arcadeSpots),
    publicPlayers(env),
    db
      .select()
      .from(arcadeBattles)
      // A live one nobody closed (its object was lost) drops off the list by itself.
      .where(
        and(
          inArray(arcadeBattles.status, ["waiting", "live"]),
          gt(arcadeBattles.createdAt, Date.now() - 2 * 3_600_000),
        ),
      )
      .orderBy(desc(arcadeBattles.createdAt)),
    db
      .select({
        username: arcadeBattlePlayers.username,
        wins: sql<number>`sum(${arcadeBattlePlayers.place} = 1)`,
        battles: sql<number>`count(*)`,
      })
      .from(arcadeBattlePlayers)
      .groupBy(arcadeBattlePlayers.username),
    db
      .select()
      .from(arcadeBattlePlayers)
      .innerJoin(arcadeBattles, eq(arcadeBattles.id, arcadeBattlePlayers.battleId))
      .where(
        sql`${arcadeBattles.id} IN (SELECT battle_id FROM arcade_battle_players p
          JOIN arcade_battles b ON b.id = p.battle_id
          GROUP BY battle_id ORDER BY max(b.ended_at) DESC LIMIT 12)`,
      )
      .orderBy(desc(arcadeBattles.endedAt), arcadeBattlePlayers.place),
  ]);
  const nameOf = (username: string) => people[username]?.displayName ?? username;
  const battles = new Map<string, RecentBattle>();
  for (const { arcade_battles: b, arcade_battle_players: p } of recent) {
    const found = battles.get(b.id) ?? {
      id: b.id,
      endedAt: b.endedAt ?? b.createdAt,
      seconds: b.seconds,
      people: [],
    };
    found.people.push({
      username: p.username,
      displayName: nameOf(p.username),
      kingdom: p.kingdom,
      points: p.points,
    });
    battles.set(b.id, found);
  }
  const face = (username: string) => {
    const p = people[username];
    return p && { username, displayName: p.displayName, avatar: p.avatar };
  };
  return {
    open: open.map(({ id, host, status, max, createdAt, people: who }) => ({
      id,
      host,
      status: status as "waiting" | "live",
      max,
      createdAt,
      people: (JSON.parse(who) as (string | null)[]).flatMap((u) => (u ? [nameOf(u)] : [])),
    })),
    versus: versus
      .flatMap((v) => {
        const who = face(v.username);
        return who ? [{ ...v, ...who }] : [];
      })
      .sort((a, b) => b.wins - a.wins || a.battles - b.battles),
    recent: [...battles.values()],
    best: best
      .sort((a, b) => b.rank - a.rank)
      .flatMap(({ rank: _, ...b }) => {
        const who = face(b.username);
        return who ? [{ ...b, ...who }] : [];
      }),
    spots: spots
      .filter((s) => ratAndMan.isCharacter(s.character))
      .map((s) => ({
        character: s.character,
        active: s.active,
        claimedBy: (s.claimedBy && face(s.claimedBy)) || null,
      })),
  };
}

arcade.get("/rat-and-man", async (c) => c.json(await lobby(c.env)));

arcade.post("/rat-and-man/runs", async (c) => {
  const body = ((await c.req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const { kingdom } = body;
  if (kingdom !== "men" && kingdom !== "rats" && kingdom !== "wild")
    return c.json({ error: "Which kingdom?" }, 400);
  const numbers = {} as Record<keyof typeof MOST, number>;
  for (const key of Object.keys(MOST) as (keyof typeof MOST)[]) {
    const n = body[key];
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0 || n > MOST[key])
      return c.json({ error: "That run doesn't add up." }, 400);
    numbers[key] = n;
  }
  await drizzle(c.env.DB)
    .insert(arcadeRuns)
    .values({
      id: crypto.randomUUID(),
      username: c.get("user"),
      game: GAME,
      kingdom,
      ...numbers,
      createdAt: Date.now(),
    });
  return c.json(await lobby(c.env), 201);
});

/** Claims an open spot, or lets go of it. Claiming another moves you: one spot each. */
arcade.put("/rat-and-man/spots/:id/claim", async (c) => {
  const id = c.req.param("id");
  if (!ratAndMan.isCharacter(id) || ratAndMan.character(id).face !== "open")
    return c.json({ error: "That one isn't up for grabs." }, 400);
  const { claim } = ((await c.req.json().catch(() => null)) ?? {}) as { claim?: unknown };
  if (typeof claim !== "boolean") return c.json({ error: "Claim it, or let it go?" }, 400);
  const db = drizzle(c.env.DB);
  const me = c.get("user");
  const taken = await db
    .select({ by: arcadeSpots.claimedBy })
    .from(arcadeSpots)
    .where(eq(arcadeSpots.character, id))
    .get();
  if (taken?.by && taken.by !== me) return c.json({ error: "Somebody beat you to that one." }, 409);
  const release = db
    .update(arcadeSpots)
    .set({ claimedBy: null })
    .where(eq(arcadeSpots.claimedBy, me));
  if (!claim) await release;
  else {
    await db.batch([
      db.insert(arcadeSpots).values({ character: id }).onConflictDoNothing(),
      release,
      db
        .update(arcadeSpots)
        .set({ claimedBy: me })
        .where(and(eq(arcadeSpots.character, id), isNull(arcadeSpots.claimedBy))),
    ]);
  }
  return c.json(await lobby(c.env));
});

/** An admin switches a character off (nobody can pack or meet them) or back on. */
arcade.patch("/rat-and-man/spots/:id", async (c) => {
  if (!admins(c.env).has(c.get("user"))) return c.json({ error: "Admins only." }, 403);
  const id = c.req.param("id");
  const { active } = ((await c.req.json().catch(() => null)) ?? {}) as { active?: unknown };
  if (typeof active !== "boolean") return c.json({ error: "On or off?" }, 400);
  const who = ratAndMan.isCharacter(id) ? ratAndMan.character(id) : null;
  if (!who || who.face === "none") return c.json({ error: "That one always plays." }, 400);
  await drizzle(c.env.DB)
    .insert(arcadeSpots)
    .values({ character: id, active })
    .onConflictDoUpdate({ target: arcadeSpots.character, set: { active } });
  return c.json(await lobby(c.env));
});

/** Opens a battle for friends to join. One open battle each: asking again gives you that one. */
arcade.post("/rat-and-man/battles", async (c) => {
  const { max = MOST_SEATS } = ((await c.req.json().catch(() => null)) ?? {}) as { max?: unknown };
  if (typeof max !== "number" || !Number.isInteger(max) || max < 2 || max > MOST_SEATS)
    return c.json({ error: "A battle is between two and five." }, 400);
  const db = drizzle(c.env.DB);
  const host = c.get("user");
  const waiting = await db
    .select({ id: arcadeBattles.id, max: arcadeBattles.max })
    .from(arcadeBattles)
    .where(
      and(
        eq(arcadeBattles.host, host),
        eq(arcadeBattles.status, "waiting"),
        gt(arcadeBattles.createdAt, Date.now() - 40 * 60_000),
      ),
    )
    .get();
  if (waiting?.max === max) return c.json({ id: waiting.id });
  if (waiting) await roomOf(c.env, waiting.id).callOff();
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const id = [...crypto.getRandomValues(new Uint8Array(8))]
    .map((b) => letters[b % letters.length])
    .join("");
  await db
    .insert(arcadeBattles)
    .values({ id, host, max, status: "waiting", createdAt: Date.now() });
  await roomOf(c.env, id).open(id, host, max);
  return c.json({ id }, 201);
});

const roomOf = (env: Env, id: string) => env.BATTLES.get(env.BATTLES.idFromName(id));

/** Calls a battle off: its host's to do while it's waiting, an admin's any time. */
arcade.delete("/rat-and-man/battles/:id", async (c) => {
  const id = c.req.param("id");
  const battle = await drizzle(c.env.DB)
    .select()
    .from(arcadeBattles)
    .where(eq(arcadeBattles.id, id))
    .get();
  if (!battle) return c.json({ error: "No such battle." }, 404);
  const admin = admins(c.env).has(c.get("user"));
  if (!admin && (battle.host !== c.get("user") || battle.status !== "waiting"))
    return c.json({ error: "Only its host can call it off, before it starts." }, 403);
  await roomOf(c.env, id).callOff();
  return c.json(await lobby(c.env));
});

/** The battle's socket. The player is the session's; the room trusts only this header. */
arcade.get("/rat-and-man/battles/:id/ws", async (c) => {
  if (c.req.header("Upgrade") !== "websocket")
    return c.json({ error: "Expected a WebSocket." }, 426);
  const origin = c.req.header("Origin");
  if (origin && origin !== new URL(c.req.url).origin)
    return c.json({ error: "Not from this site." }, 403);
  const id = c.req.param("id");
  if (!/^[a-z0-9]{8}$/.test(id)) return c.json({ error: "No such battle." }, 404);
  const headers = new Headers(c.req.raw.headers);
  headers.set(PLAYER_HEADER, c.get("user"));
  headers.delete("Cookie");
  return roomOf(c.env, id).fetch(new Request(c.req.raw.url, { method: "GET", headers }));
});

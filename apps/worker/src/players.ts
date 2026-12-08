import { players } from "@home-game/db";
import { AVATARS, type Avatar, type PublicPlayer } from "@home-game/protocol";
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { Env } from "./env";

/** What everyone may see of players: name, username, Venmo handle and avatar. */
export async function publicPlayers(
  env: Pick<Env, "DB">,
  usernames?: string[],
): Promise<Record<string, PublicPlayer>> {
  const db = drizzle(env.DB);
  const query = db
    .select({
      username: players.username,
      name: players.name,
      displayName: players.displayName,
      venmo: players.venmo,
      avatar: players.avatar,
    })
    .from(players);
  const rows = usernames
    ? usernames.length
      ? await query.where(inArray(players.username, usernames)).all()
      : []
    : await query.all();
  return Object.fromEntries(
    rows.map((r) => [
      r.username,
      {
        ...r,
        name: r.name || r.username,
        displayName: displayNameOf(r),
        avatar: (AVATARS as readonly string[]).includes(r.avatar) ? (r.avatar as Avatar) : "shark",
      },
    ]),
  );
}

/** A player's display name: their pick, or (for accounts from before it existed) their first name. */
export function displayNameOf(p: { username: string; name: string; displayName: string }): string {
  return p.displayName.trim() || p.name.trim().split(/\s+/)[0] || p.username;
}

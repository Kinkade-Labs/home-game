import type { BattleRoom } from "./battle-room";
import type { PracticeRoom } from "./practice-room";
import type { TableRoom } from "./table-room";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  TABLES: DurableObjectNamespace<TableRoom>;
  /** Practice tables: bots and demos, never a real game (practice-room.ts). */
  PRACTICE: DurableObjectNamespace<PracticeRoom>;
  /** Arcade battles between friends (battle-room.ts). */
  BATTLES: DurableObjectNamespace<BattleRoom>;
  /** Admins' usernames, comma-separated (.env.example). */
  ADMINS: string;
  GROUP_PASSCODE?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Cloudflare's TURN relay for voice (voice.ts); optional. */
  TURN_KEY_ID?: string;
  TURN_KEY_API_TOKEN?: string;
  DEPLOY_COMMIT?: string;
  DEPLOY_RUN_URL?: string;
  DEPLOY_REPO_URL?: string;
  DEPLOYED_AT?: string;
}

/** The admins: usernames in the ADMINS setting. Only they make reset links. */
export function admins(env: Pick<Env, "ADMINS">): Set<string> {
  return new Set(
    (env.ADMINS ?? "")
      .split(",")
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean),
  );
}

export type AppEnv = { Bindings: Env; Variables: { user: string; sessionHash: string } };

import type { PracticeRoom } from "./practice-room";
import type { TableRoom } from "./table-room";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  TABLES: DurableObjectNamespace<TableRoom>;
  /** Practice tables: bots and demos, never a real game (practice-room.ts). */
  PRACTICE: DurableObjectNamespace<PracticeRoom>;
  /** Admins' usernames, comma-separated (.env.example). */
  ADMINS: string;
  INITIAL_PASSCODE?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  DEPLOY_COMMIT?: string;
  DEPLOY_RUN_URL?: string;
  DEPLOY_REPO_URL?: string;
  DEPLOYED_AT?: string;
}

/** The admins: usernames in the ADMINS setting. Only they see the group passcode and make reset links. */
export function admins(env: Pick<Env, "ADMINS">): Set<string> {
  return new Set(
    (env.ADMINS ?? "")
      .split(",")
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean),
  );
}

export type AppEnv = { Bindings: Env; Variables: { user: string; sessionHash: string } };

/**
 * `bun run secrets:push` (`--dry-run`, `--check`, `--verify`): makes production's secrets match
 * Home Game's `.prod.env`, on its Worker(s) and in its GitHub environment, per `.env.example`,
 * printing names only. scripts/deploy/ does the work; this file says which Workers this app has,
 * its GitHub environment, and what production must refuse.
 */
import { secretsPush } from "./deploy/secrets-push";

await secretsPush({
  label: "Home Game",
  githubEnvironment: "home-game",
  root: new URL("..", import.meta.url).pathname,
  workers: { "home-game": "apps/worker" },
  refuse: {},
});

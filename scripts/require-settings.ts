/**
 * Stops the dev start while a setting .env.example marks required in dev is empty, naming each one
 * and where it comes from. `bun run dev` runs it first. scripts/deploy/ does the work.
 */
import { requireDevSettings } from "./deploy/dev-env";

requireDevSettings(new URL("..", import.meta.url).pathname, "Home Game");

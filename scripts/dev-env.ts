/**
 * Loads .dev.env, the local settings file (.env.example explains each setting), for every Bun
 * script run from this folder: bunfig.toml preloads this file. scripts/deploy/ does the work.
 */
import { loadDevEnv } from "./deploy/dev-env";

loadDevEnv(new URL("..", import.meta.url).pathname);

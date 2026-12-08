/**
 * An app's two settings files, beside its schema (`.env.example`, settings.ts): `.dev.env` holds
 * every value the laptop and previews run on, `.prod.env` every production secret. Both are
 * git-ignored and filled in by a person (or Command Center's Keys page, or a setup script such as
 * `email:setup`); nothing pulls them from anywhere else.
 *
 * `loadDevEnv` loads `.dev.env` into `process.env`: each app's `scripts/dev-env.ts` calls it, and
 * the app's `bunfig.toml` preloads that file for every Bun script run from the app's folder. Bun
 * only reads a file named `.env` on its own; package scripts pass `--env-file ../../.dev.env`, and
 * the Worker's `wrangler dev` gets it the same way. A value already in the environment (exported in
 * the shell, or set by the command) wins over the file.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { readEnvFile, readSettings, type Setting, setEnvValue } from "./settings";

/** The projects folder: the monorepo's root. */
export const WORKSPACE = new URL("../../../../", import.meta.url).pathname;

/** Which settings file: the laptop's and previews' (`.dev.env`) or production's (`.prod.env`). */
export type EnvFileKind = "dev" | "prod";

/** The path of an app's `.dev.env` or `.prod.env`. */
export function envFileOf(app: string, kind: EnvFileKind): string {
  return join(app, kind === "dev" ? ".dev.env" : ".prod.env");
}

/** The values in an app's `.dev.env` or `.prod.env`; none when the file isn't there yet. */
export function readEnvFileOf(app: string, kind: EnvFileKind): Map<string, string> {
  const file = envFileOf(app, kind);
  return existsSync(file) ? readEnvFile(readFileSync(file, "utf8")) : new Map();
}

/**
 * Sets one value in an app's `.dev.env` or `.prod.env`, making the file from `.env.example` (its
 * names, empty) when it isn't there yet. Readable by its owner only.
 */
export function writeEnvValue(app: string, kind: EnvFileKind, name: string, value: string): void {
  const file = envFileOf(app, kind);
  const text = existsSync(file) ? readFileSync(file, "utf8") : blankEnvFile(app, kind);
  writeFileSync(file, setEnvValue(text, name, value), { mode: 0o600 });
}

/**
 * A new `.dev.env` or `.prod.env`: every setting that file holds, empty, under its section. The
 * production file holds production's secrets and the plain settings the deploy job needs (`ci`).
 */
export function blankEnvFile(app: string, kind: EnvFileKind): string {
  const lines = [
    kind === "dev"
      ? "# The laptop's and previews' settings. The schema, what each is for and where to get it, is .env.example."
      : "# Production's secrets. `bun run secrets:push` puts them on the Workers. The schema is .env.example.",
  ];
  let section = "";
  for (const setting of settingsOf(app)) {
    const { production } = setting;
    const inProd = production.kind === "secret" || (production.kind === "var" && production.ci);
    if (kind === "prod" && !inProd) continue;
    if (setting.section !== section) {
      section = setting.section;
      lines.push("", `# ── ${section}`);
    }
    lines.push(`${setting.name}=`);
  }
  return `${lines.join("\n")}\n`;
}

/** Every setting in `<app>/.env.example`, or none when it has no schema. */
export function settingsOf(app: string): Setting[] {
  const list = join(app, ".env.example");
  return existsSync(list) ? readSettings(readFileSync(list, "utf8")) : [];
}

/** Every app's folder with a settings schema: `applications/*` and `tooling/*`. */
export function appFolders(): string[] {
  const folders: string[] = [];
  for (const parent of ["applications", "tooling"]) {
    for (const list of new Bun.Glob("*/.env.example").scanSync({
      cwd: join(WORKSPACE, parent),
      dot: true,
    })) {
      folders.push(join(WORKSPACE, parent, list.slice(0, -"/.env.example".length)));
    }
  }
  return folders.sort();
}

/** Loads `<app>/.dev.env` into `process.env` and returns its path. */
export function loadDevEnv(app: string): string {
  const file = envFileOf(app, "dev");
  for (const [name, value] of readEnvFileOf(app, "dev")) {
    if (process.env[name] === undefined && value !== "") process.env[name] = value;
  }
  return file;
}

/** What the app runs with on the laptop, setting by setting: the shell's value, else `.dev.env`'s. */
export function devValuesOf(app: string): Map<string, string> {
  const file = readEnvFileOf(app, "dev");
  const values = new Map<string, string>();
  for (const setting of settingsOf(app)) {
    const value = [process.env[setting.name], file.get(setting.name)].find(
      (v) => v !== undefined && v !== "",
    );
    values.set(setting.name, value ?? "");
  }
  return values;
}

/** The settings `.env.example` marks required in dev that are empty on the laptop. */
export function missingDevSettings(app: string): Setting[] {
  const values = devValuesOf(app);
  return settingsOf(app).filter((setting) => setting.dev.required && !values.get(setting.name));
}

/** Where to get a missing setting's value, in a line for the terminal. */
export function getHint(setting: Setting): string | undefined {
  if (!setting.get) return undefined;
  if (setting.get.stripeListen)
    return "Run `bun run stripe:secret` (the sandbox's `stripe listen` secret).";
  if (setting.get.generate) return "Any long random value (Generate in Command Center).";
  return `Get it: ${[setting.get.url, setting.get.how].filter(Boolean).join(" ")}`;
}

/**
 * Stops a dev start while a setting required in dev is empty, naming each one and where to get it.
 * Each app's dev start calls it (its `scripts/require-settings.ts`) before anything runs.
 */
export function requireDevSettings(app: string, label = basename(app.replace(/\/$/, ""))): void {
  const missing = missingDevSettings(app);
  if (!missing.length) return;
  const lines = [
    "",
    `${label} can't start: ${missing.length === 1 ? "1 required setting is" : `${missing.length} required settings are`} empty in .dev.env.`,
    "",
  ];
  for (const setting of missing) {
    lines.push(`  ${setting.name}`);
    const hint = getHint(setting);
    if (hint) lines.push(`    ${hint}`);
  }
  lines.push(
    "",
    `Fill them in ${envFileOf(app, "dev")} (Command Center's Keys page does it too); .env.example says what each is for.`,
    "",
  );
  console.error(lines.join("\n"));
  process.exit(1);
}

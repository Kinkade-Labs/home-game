/**
 * `bun run secrets:push`: makes production's secrets match the app's `.prod.env`, on each Worker
 * and in the deploy job's GitHub environment. It sets every value the file has and removes every
 * secret `.env.example` no longer lists, so what's deployed never drifts from the file. A listed
 * secret that's on a Worker but empty in the file is kept and named: Cloudflare never hands a value
 * back, so removing it could lose the only copy (an encryption key). `--prune` removes those too.
 * It prints names, never a value.
 *
 *   bun run secrets:push            check .prod.env, show what changes (names only), ask, push
 *   bun run secrets:push --yes      the same without asking
 *   bun run secrets:push --dry-run  check and show what would change; change nothing
 *   bun run secrets:push --prune    also remove listed secrets that are empty in .prod.env
 *   bun run secrets:push --check    every setting: in .dev.env, in .prod.env, on its Worker
 *   bun run secrets:push --check --json   the same, as JSON (Command Center's Keys page)
 *   bun run secrets:push --verify   stop (exit 1) while a setting required in production is missing
 *                                   on its Worker: each app's deploy runs it first, in CI
 *
 * What goes where comes from `.env.example` (settings.ts): a `# production:` secret goes on the
 * Worker(s) it names, or the app's one Worker, and in the GitHub environment when it says `ci`; a
 * `local` one stays in the file for the app's own scripts. A required secret that's empty in
 * `.prod.env` stops the push before anything changes. Cloudflare never hands a secret's value
 * back, so every value is written each time (one `wrangler secret bulk` per Worker, one new
 * version), and only names are compared.
 *
 * It runs on the laptop with your own Wrangler and `gh` logins (an exported CLOUDFLARE_API_TOKEN is
 * dropped). Each app's `scripts/secrets-push.ts` calls `secretsPush` with its folder, its Workers,
 * its GitHub environment and the values production must refuse.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { envFileOf, readEnvFileOf, settingsOf } from "./dev-env";
import { type Setting, workerFoldersOf } from "./settings";

export interface SecretsPushOptions {
  /** The app's folder: its `.env.example`, `.prod.env` and Worker folders are under it. */
  root: string;
  /** The app's name, for the terminal. */
  label?: string;
  /**
   * Each Worker by the name `.env.example` may give it, and its folder. With one Worker,
   * `.env.example` needn't name it (two Workers: `{ worker: "apps/worker", sandbox: "apps/sandbox" }`).
   */
  workers: Record<string, string>;
  /** The GitHub environment the app's deploy job reads (`kibbleandcanvas`), for `ci` secrets. */
  githubEnvironment?: string;
  /**
   * Values production must never take; a reason stops the push before anything is set. A store
   * refuses its sandbox key: `STRIPE_SECRET_KEY: (v) => v.includes("_test_") ? "a Stripe sandbox key" : undefined`.
   */
  refuse?: Record<string, (value: string) => string | undefined>;
}

interface Target {
  /** A Worker's folder, or `github` for the deploy job's environment. */
  where: string;
  label: string;
  set: Map<string, string>;
  remove: string[];
  /** Listed in `.env.example`, on the target, empty in `.prod.env`: kept unless `--prune`. */
  kept: string[];
  /** The Worker isn't deployed yet: the push makes it, with these secrets and no code. */
  undeployed?: boolean;
}

/** Runs `secrets:push` (or `--dry-run`, `--check`, `--verify`, from `process.argv`) for one app. */
export async function secretsPush(options: SecretsPushOptions): Promise<void> {
  const root = options.root.endsWith("/") ? options.root : `${options.root}/`;
  const label = options.label ?? "This app";
  const WORKERS = options.workers;
  const settings = settingsOf(root);
  if (!settings.length) throw new Error(`No settings in ${root}.env.example.`);
  const secrets = settings.filter((setting) => setting.production.kind === "secret");
  /** What `.prod.env` holds: every production secret, and each plain setting the deploy job needs. */
  const fromFile = settings.filter(
    (setting) =>
      setting.production.kind === "secret" ||
      (setting.production.kind === "var" && setting.production.ci),
  );
  const args = process.argv.slice(2);

  async function run(command: string[], cwd = ".", stdin?: string): Promise<string> {
    // On the laptop, Wrangler would use an exported token instead of your login, under its old
    // name too. In CI the deploy token is the only login there is.
    const env = { ...process.env };
    if (process.env.GITHUB_ACTIONS !== "true") {
      delete env.CLOUDFLARE_API_TOKEN;
      delete env.CF_API_TOKEN;
    }
    const child = Bun.spawn(command, {
      cwd: join(root, cwd),
      env,
      stdin: stdin === undefined ? "ignore" : new TextEncoder().encode(stdin),
      stdout: "pipe",
      stderr: "pipe",
    });
    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ]);
    if (exitCode !== 0) throw new Error(cleanError(stderr) || `${command[0]} failed.`);
    return stdout.trim();
  }

  /**
   * The names of a Worker's secrets, or null when it isn't deployed yet (Cloudflare has no Worker
   * by that name). Any other failure, a login or a network error, is thrown as it is.
   */
  async function secretNamesOf(folder: string): Promise<Set<string> | null> {
    try {
      const out = await run(["bunx", "wrangler", "secret", "list", "--format", "json"], folder);
      return new Set((JSON.parse(out) as Array<{ name: string }>).map((s) => s.name));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (/not found|does not exist|\[code: 10007\]/i.test(message)) return null;
      throw new Error(`wrangler secret list (${folder}): ${message}`);
    }
  }

  async function githubSecretNames(environment: string): Promise<Set<string>> {
    const out = await run(["gh", "secret", "list", "--env", environment, "--json", "name"]);
    return new Set((JSON.parse(out || "[]") as Array<{ name: string }>).map((s) => s.name));
  }

  /** Each Worker's plain settings with a value: its wrangler config's, and its deploy's `--var`s. */
  async function plainValuesOf(folder: string): Promise<Set<string>> {
    const config = Bun.JSONC.parse(await Bun.file(join(root, folder, "wrangler.jsonc")).text()) as {
      vars?: Record<string, unknown>;
    };
    const pkg = (await Bun.file(join(root, folder, "package.json")).json()) as {
      scripts?: Record<string, string>;
    };
    const set = new Set(
      Object.entries(config.vars ?? {})
        .filter(([, value]) => value !== "" && value !== null && value !== undefined)
        .map(([name]) => name),
    );
    for (const match of (pkg.scripts?.deploy ?? "").matchAll(/--var\s+([A-Za-z_]\w*):(\S+)/g)) {
      if (match[1]) set.add(match[1]);
    }
    return set;
  }

  const onWorker = (setting: Setting, folder: string) =>
    workerFoldersOf(setting, WORKERS).includes(folder);

  if (args.includes("--verify")) return verify();
  if (args.includes("--check")) return check();

  // ── Push ──────────────────────────────────────────────────────────────────────────────────
  const file = envFileOf(root, "prod");
  const values = readEnvFileOf(root, "prod");
  const listed = new Set(settings.map((setting) => setting.name));
  const strays = [...values.keys()].filter((name) => !listed.has(name));
  const prune = args.includes("--prune");
  /** What's on a target and not being set: removed when unlisted (or with --prune), else kept. */
  const split = (existing: Iterable<string>, set: Map<string, string>) => {
    const others = [...existing].filter((name) => !set.has(name)).sort();
    return {
      remove: others.filter((name) => prune || !listed.has(name)),
      kept: others.filter((name) => !prune && listed.has(name)),
    };
  };

  const targets: Target[] = [];
  for (const [name, folder] of Object.entries(WORKERS)) {
    const existing = await secretNamesOf(folder);
    const set = new Map(
      secrets
        .filter((setting) => onWorker(setting, folder) && values.get(setting.name))
        .map((setting) => [setting.name, values.get(setting.name) as string]),
    );
    targets.push({
      where: folder,
      label: `${name} (${folder})`,
      set,
      ...split(existing ?? [], set),
      undeployed: existing === null,
    });
  }
  const ciSecrets = settings.filter((s) => s.production.kind !== "none" && s.production.ci);
  if (ciSecrets.length) {
    if (!options.githubEnvironment)
      throw new Error("`ci` settings in .env.example need the app's githubEnvironment.");
    const existing = await githubSecretNames(options.githubEnvironment);
    const set = new Map(
      ciSecrets
        .filter((setting) => values.get(setting.name))
        .map((setting) => [setting.name, values.get(setting.name) as string]),
    );
    targets.push({
      where: "github",
      label: `GitHub environment ${options.githubEnvironment}`,
      set,
      ...split(existing, set),
    });
  }

  // A required setting that's empty in the file is a problem only when production would lack it: a
  // secret its Worker(s) or GitHub already hold is kept (unless --prune), and the plan says so.
  const keptOn = (where: string) => targets.find((target) => target.where === where)?.kept ?? [];
  const problems: string[] = [];
  for (const setting of fromFile) {
    const value = values.get(setting.name) ?? "";
    const { production } = setting;
    if (!value) {
      if (production.kind === "none" || !production.required) continue;
      const wheres = [
        ...(production.kind === "secret" ? workerFoldersOf(setting, WORKERS) : []),
        ...(production.ci ? ["github"] : []),
      ];
      const held =
        wheres.length > 0 && wheres.every((where) => keptOn(where).includes(setting.name));
      if (!held) problems.push(`  ${setting.name}: required, and empty`);
      continue;
    }
    const refused = options.refuse?.[setting.name]?.(value);
    if (refused) problems.push(`  ${setting.name}: refusing to publish ${refused}`);
  }
  const dryRun = args.includes("--dry-run");
  if (problems.length) {
    console.error(
      [
        `${label}'s ${file} isn't ready:`,
        ...problems,
        "",
        `Fill it in (.env.example says what each is for), then push again. Nothing changed.${dryRun ? " What the push would do once it's ready:\n" : ""}`,
      ].join("\n"),
    );
    if (!dryRun) process.exit(1);
  }

  console.log(`${label}'s production secrets, from ${file}:`);
  for (const target of targets) {
    console.log(`\n  ${target.label}${target.undeployed ? ", not deployed yet" : ""}`);
    console.log(`    set (${target.set.size}): ${[...target.set.keys()].join(", ") || "nothing"}`);
    if (target.remove.length)
      console.log(`    remove (${target.remove.length}): ${target.remove.join(", ")}`);
    if (target.kept.length)
      console.log(
        `    kept, empty in .prod.env (${target.kept.length}): ${target.kept.join(", ")}`,
      );
  }
  if (targets.some((target) => target.kept.length))
    console.log(
      "\n  A kept secret's only copy may be on Cloudflare. Put its value in .prod.env, or push with --prune to remove it.",
    );
  if (strays.length)
    console.log(`\n  In .prod.env but not .env.example, not pushed: ${strays.join(", ")}`);
  console.log("");

  if (dryRun) {
    if (problems.length) process.exit(1);
    return;
  }
  if (!args.includes("--yes")) {
    if (!process.stdin.isTTY) {
      console.error("Not a terminal to ask in: run it again with --yes to push.");
      process.exit(1);
    }
    const answer = prompt("Push these? [y/N]");
    if (!/^y(es)?$/i.test(answer?.trim() ?? "")) {
      console.log("Nothing changed.");
      return;
    }
  }

  for (const target of targets) {
    if (target.where === "github") {
      const environment = options.githubEnvironment as string;
      for (const [name, value] of target.set)
        await run(["gh", "secret", "set", name, "--env", environment], ".", value);
      for (const name of target.remove)
        await run(["gh", "secret", "delete", name, "--env", environment]);
    } else {
      if (target.set.size) {
        // A file rather than stdin: Wrangler reads stdin only when it isn't a terminal.
        const dir = mkdtempSync(join(tmpdir(), "secrets-push-"));
        try {
          const json = join(dir, "secrets.json");
          writeFileSync(json, JSON.stringify(Object.fromEntries(target.set)), { mode: 0o600 });
          await run(["bunx", "wrangler", "secret", "bulk", json], target.where);
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      }
      for (const name of target.remove)
        await run(["bunx", "wrangler", "secret", "delete", name], target.where, "y\n");
    }
    console.log(
      `Pushed to ${target.label}: set ${target.set.size}${target.remove.length ? `, removed ${target.remove.length}` : ""}.`,
    );
  }

  /**
   * Stops the deploy while a setting `.env.example` marks required in production is missing: a
   * secret not on its Worker, or a plain setting with no value in the wrangler config or the
   * deploy. Names only.
   */
  async function verify() {
    const missing: string[] = [];
    for (const folder of Object.values(WORKERS)) {
      const names = (await secretNamesOf(folder)) ?? new Set<string>();
      const plain = await plainValuesOf(folder);
      for (const setting of settings) {
        const { production } = setting;
        if (production.kind === "none" || !production.required) continue;
        if (!onWorker(setting, folder)) continue;
        const has =
          production.kind === "secret" ? names.has(setting.name) : plain.has(setting.name);
        if (!has) {
          missing.push(
            `  ${setting.name} (${folder}): ${production.kind === "secret" ? "a secret, from .prod.env" : "a plain setting, empty in wrangler.jsonc and the deploy"}`,
          );
        }
      }
    }
    if (!missing.length) {
      console.log("Every setting required in production is set.");
      return;
    }
    console.error(
      [
        `Production is missing ${missing.length === 1 ? "1 required setting" : `${missing.length} required settings`}:`,
        ...missing,
        "",
        "Fill each secret in the app's .prod.env and run `bun run secrets:push` from its folder,",
        "and give each plain setting its value in wrangler.jsonc. Then deploy again.",
      ].join("\n"),
    );
    process.exit(1);
  }

  /** One row per setting: whether .dev.env, .prod.env and each deployed Worker have it. */
  async function check() {
    const dev = readEnvFileOf(root, "dev");
    const prod = readEnvFileOf(root, "prod");
    const workers = await Promise.all(
      Object.values(WORKERS).map(async (folder) => {
        const names = await secretNamesOf(folder);
        return {
          folder,
          deployed: names !== null,
          secrets: names ?? new Set<string>(),
          plain: await plainValuesOf(folder),
        };
      }),
    );
    const several = workers.length > 1;
    const rows = settings.map((setting) => {
      const { production } = setting;
      const devValue = process.env[setting.name] || dev.get(setting.name) || "";
      const prodValue = prod.get(setting.name) ?? "";
      let onWorkers = "— (laptop only)";
      if (production.kind !== "none") {
        const folders = workerFoldersOf(setting, WORKERS);
        onWorkers = folders.length
          ? folders
              .map((folder) => {
                const worker = workers.find((w) => w.folder === folder);
                const has =
                  production.kind === "secret"
                    ? worker?.secrets.has(setting.name)
                    : worker?.plain.has(setting.name);
                const cell = has ? (production.kind === "var" ? "in code" : "set") : "missing";
                return several ? `${folder}: ${cell}` : cell;
              })
              .join(", ")
          : production.kind === "secret" && production.ci
            ? "GitHub (ci)"
            : "— (scripts only)";
      }
      return {
        name: setting.name,
        section: setting.section,
        devRequired: setting.dev.required,
        dev: devValue ? `set (${devValue.length})` : dev.has(setting.name) ? "empty" : "—",
        prodRequired: production.kind !== "none" && production.required,
        prodFile:
          production.kind === "secret" || (production.kind === "var" && production.ci)
            ? prodValue
              ? `set (${prodValue.length})`
              : prod.has(setting.name)
                ? "empty"
                : "—"
            : production.kind === "var"
              ? "in code"
              : "",
        production: onWorkers,
      };
    });
    const listed = new Set(settings.map((setting) => setting.name));
    const notes = {
      notDeployed: workers.filter((w) => !w.deployed).map((w) => w.folder),
      devExtras: [...dev.keys()].filter((name) => !listed.has(name)),
      prodExtras: [...prod.keys()].filter((name) => !listed.has(name)),
      productionExtras: workers.flatMap((w) =>
        [...w.secrets].filter((name) => !listed.has(name)).map((name) => `${name} (${w.folder})`),
      ),
    };
    if (args.includes("--json")) {
      console.log(JSON.stringify({ rows, ...notes }));
      return;
    }
    const table = [
      ["Setting", "Dev", ".prod.env", "Production"],
      ...rows.map((row) => [row.name, row.dev, row.prodFile, row.production]),
    ];
    const widths = table[0]?.map((_, column) =>
      Math.max(...table.map((row) => row[column]?.length ?? 0)),
    );
    for (const row of table)
      console.log(
        row
          .map((cell, column) => cell.padEnd(widths?.[column] ?? 0))
          .join("  ")
          .trimEnd(),
      );
    console.log("");
    if (notes.notDeployed.length) console.log(`Not deployed yet: ${notes.notDeployed.join(", ")}.`);
    if (notes.devExtras.length)
      console.log(`In .dev.env but not .env.example: ${notes.devExtras.join(", ")}.`);
    if (notes.prodExtras.length)
      console.log(`In .prod.env but not .env.example: ${notes.prodExtras.join(", ")}.`);
    if (notes.productionExtras.length)
      console.log(
        `On a Worker but not in .env.example (the next push removes them): ${notes.productionExtras.join(", ")}.`,
      );
  }
}

/** Wrangler's or gh's own words, without log-file lines and stacks. */
function cleanError(stderr: string): string {
  return stderr
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^(🪵|at |\^)/.test(line) && !line.includes("Logs were written"))
    .slice(0, 3)
    .join(" ");
}

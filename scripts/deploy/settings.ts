/**
 * Reads `.env.example`, the app's settings schema: every setting it runs on, with its section,
 * what it's for (the comment above it), where it goes in production and whether the laptop needs
 * it. Its values live in two git-ignored files beside it, `.dev.env` (the laptop and previews) and
 * `.prod.env` (production), which a person fills in; nothing else keeps a list.
 *
 *   # ── Section ──────            starts a section
 *   # What it's for.               comment lines above a setting describe it
 *   # production: [targets] [required]
 *                                  a production secret, its value in `.prod.env`. Targets: the
 *                                  Worker(s) it goes on by name (none named: the app's one Worker),
 *                                  `ci` (the deploy job's GitHub environment), `local` (only the
 *                                  app's own scripts read it, on the laptop: `email:setup`). A
 *                                  setting naming only `ci` or `local` goes on no Worker.
 *   # production: [workers] [ci] var [required]
 *                                  a plain setting, its value in code (the Worker's wrangler config,
 *                                  or its deploy's `--var`), the same for everyone; with `ci`, the
 *                                  deploy job needs it too, from `.prod.env`
 *   # dev: [required]              in `.dev.env`; `required` stops the dev start while it's empty
 *   # get: <url> <how>             where to get its value: a page and the steps there
 *   # get: generate                any long random value (Command Center makes one)
 *   # get: stripe-listen [<url> <how>]
 *                                  dev's is the secret `stripe listen` signs with for the app's
 *                                  sandbox (`bun run stripe:secret` saves it); the page and steps
 *                                  after it are for production's
 *   NAME=example                   the setting; no production line means laptop and previews only
 *
 * `required` means the app can't run without it: the dev start refuses while a setting required in
 * dev is empty (requireDevSettings in dev-env.ts), `secrets:push` refuses while one required in
 * production is in neither `.prod.env` nor on its Worker, and the deploy refuses while one is
 * missing on its Worker
 * (`secrets:push --verify`). Everything else is optional.
 */

export type Production =
  | {
      kind: "secret";
      /** The Workers it goes on, by name; empty with neither `ci` nor `local`: the one Worker. */
      workers: string[];
      ci: boolean;
      local: boolean;
      required: boolean;
    }
  | { kind: "var"; workers: string[]; ci: boolean; required: boolean }
  | { kind: "none" };

/** Whether the laptop needs it: `required` stops the dev start while it's empty in `.dev.env`. */
export interface Dev {
  required: boolean;
}

/**
 * Where to get a setting's value: a page and what to do there, a random value (`generate`), or the
 * webhook secret `stripe listen` signs with for the app's Stripe sandbox (`stripeListen`).
 */
export interface Get {
  url?: string;
  how: string;
  generate: boolean;
  stripeListen?: boolean;
}

export interface Setting {
  name: string;
  section: string;
  about: string;
  production: Production;
  dev: Dev;
  get?: Get;
}

const SECTION = /^#\s*──\s*(.+?)\s*─*$/;
const PRODUCTION = /^#\s*production:\s*(.*?)\s*$/;
const DEV = /^#\s*dev:\s*(.*?)\s*$/;
const GET = /^#\s*get:\s*(.*?)\s*$/;
const ASSIGNMENT = /^([A-Za-z_][A-Za-z0-9_]*)=/;
const WORD = /^[a-z][a-z0-9-]*$/;

function production(rest: string): Production {
  const words = rest.split(/\s+/).filter(Boolean);
  const required = words.at(-1) === "required";
  if (required) words.pop();
  if (words.some((word) => !WORD.test(word)))
    throw new Error(`Can't read "# production: ${rest}" in .env.example.`);
  if (words.at(-1) === "var") {
    const before = words.slice(0, -1);
    if (before.includes("local"))
      throw new Error(`"# production: ${rest}": a plain setting is in code, never \`local\`.`);
    return {
      kind: "var",
      workers: before.filter((word) => word !== "ci"),
      ci: before.includes("ci"),
      required,
    };
  }
  if (words.includes("var"))
    throw new Error(`"# production: ${rest}": \`var\` goes last, after its Workers.`);
  return {
    kind: "secret",
    workers: words.filter((word) => word !== "ci" && word !== "local"),
    ci: words.includes("ci"),
    local: words.includes("local"),
    required,
  };
}

function dev(rest: string): Dev {
  if (rest === "" || rest === "required") return { required: rest === "required" };
  throw new Error(
    `Can't read "# dev: ${rest}" in .env.example (it's \`# dev: required\` or nothing).`,
  );
}

function get(rest: string): Get {
  // Dev's from `stripe listen`; the rest, a page and steps, for production's.
  if (rest === "stripe-listen" || rest.startsWith("stripe-listen ")) {
    return { ...get(rest.slice("stripe-listen".length).trim()), stripeListen: true };
  }
  if (rest === "generate" || rest.startsWith("generate ")) {
    return { generate: true, how: rest.slice("generate".length).trim() };
  }
  const url = /^https?:\/\/\S+/.exec(rest)?.[0];
  return { url, how: (url ? rest.slice(url.length) : rest).trim(), generate: false };
}

/** Every setting in `.env.example`, in its order. */
export function readSettings(text: string): Setting[] {
  const settings: Setting[] = [];
  let section = "";
  let about: string[] = [];
  let pending: Production | undefined;
  let pendingDev: Dev | undefined;
  let pendingGet: Get | undefined;
  // A setting directly followed by another (or by its production line) shares its description;
  // a comment after a setting starts the next one's.
  let afterSetting = false;
  const reset = () => {
    about = [];
    pending = undefined;
    pendingDev = undefined;
    pendingGet = undefined;
    afterSetting = false;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const sectionMatch = SECTION.exec(line);
    if (!line || sectionMatch?.[1]) {
      if (sectionMatch?.[1]) section = sectionMatch[1];
      reset();
      continue;
    }
    const devMatch = DEV.exec(line);
    if (devMatch) {
      pendingDev = dev(devMatch[1] ?? "");
      afterSetting = false;
      continue;
    }
    const getMatch = GET.exec(line);
    if (getMatch) {
      pendingGet = get(getMatch[1] ?? "");
      afterSetting = false;
      continue;
    }
    const productionMatch = PRODUCTION.exec(line);
    if (productionMatch) {
      pending = production(productionMatch[1] ?? "");
      afterSetting = false;
      continue;
    }
    if (line.startsWith("#")) {
      if (afterSetting || pending || pendingDev || pendingGet) reset();
      about.push(line.replace(/^#\s?/, ""));
      continue;
    }
    const name = ASSIGNMENT.exec(line)?.[1];
    if (!name) continue;
    settings.push({
      name,
      section,
      about: about.join(" "),
      production: pending ?? { kind: "none" },
      dev: pendingDev ?? { required: false },
      ...(pendingGet && { get: pendingGet }),
    });
    pending = undefined;
    pendingDev = undefined;
    pendingGet = undefined;
    afterSetting = true;
  }
  return settings;
}

/**
 * The Worker folders a production setting goes on: those it names, or the app's one Worker when it
 * names none and isn't only for CI or the laptop's scripts. `workers` maps each Worker's name to
 * its folder.
 */
export function workerFoldersOf(setting: Setting, workers: Record<string, string>): string[] {
  const { production } = setting;
  if (production.kind === "none") return [];
  if (production.workers.length) {
    return production.workers.map((name) => {
      const folder = workers[name];
      if (!folder)
        throw new Error(`${setting.name} names Worker "${name}", which the app doesn't have.`);
      return folder;
    });
  }
  if (production.kind === "secret" && (production.ci || production.local)) return [];
  const all = Object.values(workers);
  if (all.length !== 1) throw new Error(`${setting.name} must name its Worker(s) in .env.example.`);
  return all;
}

/** The names and values in a dotenv file (`.dev.env`), quotes stripped. */
export function readEnvFile(text: string): Map<string, string> {
  const values = new Map<string, string>();
  for (const raw of text.split("\n")) {
    const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(raw.trim());
    if (!match) continue;
    const [, name = "", value = ""] = match;
    values.set(name, value.replace(/^(["'])(.*)\1$/, "$2"));
  }
  return values;
}

/** A dotenv line setting `name` to `value`, quoted when it holds spaces, `#` or quotes. */
export function envLine(name: string, value: string): string {
  if (/[\r\n]/.test(value)) throw new Error(`${name} can't hold a line break.`);
  if (!/[\s#"'`]/.test(value)) return `${name}=${value}`;
  return value.includes('"') ? `${name}='${value}'` : `${name}="${value}"`;
}

/** `text` (a dotenv file) with `name` set to `value`: its line replaced, or added at the end. */
export function setEnvValue(text: string, name: string, value: string): string {
  const line = envLine(name, value);
  const lines = text.split("\n");
  const at = lines.findIndex((raw) => raw.trim().startsWith(`${name}=`));
  if (at >= 0) {
    lines[at] = line;
    return lines.join("\n");
  }
  const body = text.length && !text.endsWith("\n") ? `${text}\n` : text;
  return `${body}${line}\n`;
}

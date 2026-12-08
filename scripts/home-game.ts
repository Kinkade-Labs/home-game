/**
 * `bun run home-game`: Home Game's own commands, for people and agents alike. Bare, it opens a
 * menu; every action is also a subcommand:
 *
 *   bun run home-game seed [--hands 30]     fill the local Worker with the sample group and games
 *   bun run home-game soak [--hands 5000]   play many random hands of every rules package and
 *                                           side game through the conformance suites
 *   bun run home-game migrate               apply the database migrations to the local D1
 *   bun run home-game check                 lint, typecheck, test and build, as CI does
 *
 * Production has no commands here: it deploys only from the repository's workflow.
 */
import * as prompts from "@clack/prompts";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const root = new URL("..", import.meta.url).pathname;

async function run(cmd: string[], env: Record<string, string> = {}, cwd = root) {
  const proc = Bun.spawn(cmd, {
    cwd,
    stdout: "inherit",
    stderr: "inherit",
    env: { ...process.env, ...env },
  });
  const code = await proc.exited;
  if (code !== 0) throw new Error(`${cmd.join(" ")} failed (${code}).`);
}

const commands: Record<string, () => Promise<void>> = {
  seed: () => run(["bun", "scripts/seed-dev.ts", "--hands", flag("hands") ?? "30"]),
  soak: () =>
    run(
      ["bun", "test", "test/conformance.test.ts"],
      { DEALER_SOAK_HANDS: flag("hands") ?? "5000" },
      `${root}packages/dealer`,
    ),
  migrate: () => run(["bun", "run", "db:migrate:dev"]),
  async check() {
    for (const step of ["lint", "typecheck", "test", "build"]) await run(["bun", "run", step]);
  },
};

async function menu() {
  prompts.intro("Home Game");
  const action = await prompts.select({
    message: "What do you want to do?",
    options: [
      { value: "seed", label: "Fill the local Worker with the sample group and games" },
      { value: "soak", label: "Soak the dealer: thousands of random hands" },
      { value: "migrate", label: "Migrate the local database" },
      { value: "check", label: "Lint, typecheck, test and build" },
    ],
  });
  if (prompts.isCancel(action)) return;
  await commands[action as string]?.();
  prompts.outro("Done");
}

const command = args[0];
try {
  if (!command) await menu();
  else if (commands[command]) await commands[command]();
  else throw new Error(`No command "${command}". Commands: ${Object.keys(commands).join(", ")}.`);
} catch (error) {
  console.error(`home-game: ${(error as Error).message}`);
  process.exit(1);
}

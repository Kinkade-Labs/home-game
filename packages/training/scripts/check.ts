/**
 * Proves the curriculum. From packages/training:
 *
 *   bun scripts/check.ts                    everything
 *   bun scripts/check.ts bet-sizing         one module (or one lesson: bet-sizing.elastic)
 *   bun scripts/check.ts glossary           the glossary
 *   bun scripts/check.ts bank               the drill bank (or one set of it: bank.limped)
 *   bun scripts/check.ts bet-sizing --warn  the things a person should look at, too
 */

import { BANK } from "../src/content/bank";
import { checkBank, checkContent, type Problem } from "../src/content/check";
import { GLOSSARY } from "../src/content/glossary";
import { load } from "./load";

const args = process.argv.slice(2);
const withWarnings = args.includes("--warn");
const only = args.find((a) => !a.startsWith("--"));

const { modules, broken: files } = await load();
const mine = (id: string) => !only || id === only || only.startsWith(`${id}.`);
// Another module's file, half written, is its author's to fix.
const broken = files.filter(({ file }) => mine(file.replace(/\.ts$/, "").split("/")[0] ?? ""));
const inBank = only === "bank" || BANK.some((set) => only === `bank.${set.id}`);
if (only && only !== "glossary" && !inBank && !modules.some((m) => mine(m.id)) && !broken.length) {
  console.error(`No module "${only}". There are: ${modules.map((m) => m.id).join(", ")}`);
  process.exit(2);
}
const inScope = (p: Problem) =>
  !only || p.path === only || p.path.startsWith(`${only}.`) || p.path.startsWith(`${only} `);
// One that won't load says so once, not also that it's empty.
const down = new Set(files.map(({ file }) => file.replace(/\.ts$/, "").split("/")[0]));
const lessonProblems = inBank
  ? []
  : checkContent(modules, GLOSSARY, only?.split(".")[0]).filter(
      (p) => inScope(p) && !down.has(p.path.split(/[ .]/)[0] ?? ""),
    );
const bankProblems = inBank || !only ? checkBank(BANK, modules, GLOSSARY, only?.split(".")[1]) : [];
const problems = [...lessonProblems, ...bankProblems];
const errors = problems.filter((p) => p.severity === "error");
const warnings = problems.filter((p) => p.severity === "warn");

for (const { file, why } of broken) console.log(`ERROR  modules/${file} won't load: ${why}`);
let last = "";
for (const p of withWarnings ? problems : errors) {
  if (p.path !== last) console.log(`\n${p.path}`);
  last = p.path;
  console.log(`  ${p.severity === "error" ? "ERROR" : "warn "}  ${p.message}`);
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const lessons = modules.filter((m) => mine(m.id)).flatMap((m) => m.lessons);
const drills = BANK.filter((set) => !only || only === "bank" || only === `bank.${set.id}`).flatMap(
  (set) => set.drills,
);
const checked = [
  ...(inBank ? [] : [count(lessons.length, "lesson")]),
  ...(drills.length ? [count(drills.length, "bank drill")] : []),
].join(", ");
console.log(
  `\n${only ?? "Everything"}: ${checked}, ${count(errors.length + broken.length, "error")}, ${count(warnings.length, "warning")}${warnings.length && !withWarnings ? " (--warn to see them)" : ""}`,
);
process.exit(errors.length + broken.length ? 1 : 0);

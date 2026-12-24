/**
 * Prints the curriculum's outline (src/content/outline.ts) as JSON, for the app's build. A module that
 * won't load stops a build; with --partial (the dev server, while people are writing) it's left out.
 */
import { outlineOf } from "../src/content/outline";
import { load } from "./load";

const { modules, broken } = await load();
if (broken.length) {
  for (const { file, why } of broken) console.error(`modules/${file} won't load: ${why}`);
  if (!process.argv.includes("--partial")) process.exit(1);
}
const { MODULE_LOADERS } = await import("../src/content/loaders");
const listed = new Set(MODULE_LOADERS.map((m) => m.id));
console.log(
  JSON.stringify(modules.filter((m) => listed.has(m.id) && m.lessons.length).map(outlineOf)),
);

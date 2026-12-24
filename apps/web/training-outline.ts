/**
 * `virtual:training-outline`: the curriculum's titles and counts, worked out from the lessons when
 * the app is built, so the path opens without fetching a single lesson. Bun runs the script that
 * reads them (packages/training/scripts/outline.ts); the dev server runs it again when one changes.
 */
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import type { Plugin } from "vite";

const ID = "virtual:training-outline";
const TRAINING = fileURLToPath(new URL("../../packages/training", import.meta.url));

export function trainingOutline(): Plugin {
  let building = false;
  return {
    name: "home-game:training-outline",
    configResolved(config) {
      building = config.command === "build";
    },
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    async load(id) {
      if (id !== `\0${ID}`) return;
      const { stdout } = await promisify(execFile)(
        "bun",
        ["scripts/outline.ts", ...(building ? [] : ["--partial"])],
        { cwd: TRAINING, maxBuffer: 16 * 1024 * 1024 },
      );
      // As a string: quicker to parse than the same thing as code.
      return `export default JSON.parse(${JSON.stringify(stdout.trim())});`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.includes("/training/src/content/modules/")) return;
      const outline = server.moduleGraph.getModuleById(`\0${ID}`);
      if (outline) server.moduleGraph.invalidateModule(outline);
    },
  };
}

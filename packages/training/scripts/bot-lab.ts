/**
 * The bot lab: `bun scripts/bot-lab.ts [hands] [seed] [stack in big blinds] [tendency]`.
 * Plays a table of nine bots through the real dealer and prints how each type played. With a
 * tendency, one rec has it, so you can see what it does.
 */
import { FRIDAY, runLab, summarize } from "../src/bots/lab";
import type { Tendency } from "../src/spot/types";

const [hands = "20000", seed = "1", stack = "100", tendency] = process.argv.slice(2);
const table = tendency
  ? FRIDAY.map((s, i) => (i === 6 ? { ...s, tendencies: [tendency as Tendency] } : s))
  : FRIDAY;

const started = performance.now();
const counts = runLab({ hands: Number(hands), seed: Number(seed), stack: Number(stack), table });
const seconds = (performance.now() - started) / 1000;

const columns: [string, keyof ReturnType<typeof summarize>, number][] = [
  ["hands", "hands", 0],
  ["VPIP", "vpip", 1],
  ["PFR", "pfr", 1],
  ["3bet", "threeBet", 1],
  ["cbet", "cbet", 0],
  ["f2cb", "foldToCbet", 0],
  ["AFq", "aggression", 0],
  ["flop", "flopAggression", 0],
  ["turn", "turnAggression", 0],
  ["riv", "riverAggression", 0],
  ["WTSD", "wentToShowdown", 0],
  ["W$SD", "wonAtShowdown", 0],
  ["rBluff", "riverBluffShare", 0],
  ["rRaise2p+", "riverRaiseStrong", 0],
  ["(n)", "riverRaises", 0],
  ["open", "openTo", 1],
  ["weak", "sizeWeak", 0],
  ["mid", "sizeMiddling", 0],
  ["strong", "sizeStrong", 0],
  ["bb/100", "winRate", 1],
];
const width = Math.max(...Object.keys(counts).map((k) => k.length), 8);
console.log(
  ["type".padEnd(width), ...columns.map(([h]) => h.padStart(Math.max(6, h.length)))].join(" "),
);
for (const [type, c] of Object.entries(counts).sort()) {
  const s = summarize(c);
  console.log(
    [
      type.padEnd(width),
      ...columns.map(([h, key, places]) => s[key].toFixed(places).padStart(Math.max(6, h.length))),
    ].join(" "),
  );
}
console.log(`\n${hands} hands, seed ${seed}, ${stack} big blinds deep, ${seconds.toFixed(1)}s`);

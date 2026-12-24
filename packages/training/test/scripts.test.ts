import { expect, test } from "bun:test";
import { join } from "node:path";

const run = (script: string, ...args: string[]) => {
  const out = Bun.spawnSync(["bun", join(import.meta.dir, "../scripts", script), ...args]);
  return { code: out.exitCode, text: out.stdout.toString() + out.stderr.toString() };
};

test("check says how it went, and knows its modules", () => {
  const { code, text } = run("check.ts", "example");
  expect(text).toContain("example: 1 lesson, 0 errors, 0 warnings");
  expect(code).toBe(0);
});

test("show prints a spot as the table deals it", () => {
  const { text } = run("show.ts", "example.ak-nit-raise", "--vs", "88, 55, 22, A8s", "--vs", "AQ");
  expect(text).toContain("You bet $35 (61% pot) · BTN raises to $110 · pot $202");
  expect(text).toContain("$75 to call, pot $202. You need 27.1%");
  expect(text).toContain("You have top pair, top kicker");
  expect(text).toMatch(
    /Against 88, 55, 22, A8s \(11 live combos.*1\.2% equity.*not enough for 27\.1%/,
  );
  expect(text).toMatch(/Against AQ \(8 live combos/);
});

test("show prints a lesson with real amounts and live combos", () => {
  const { text } = run("show.ts", "example.who-pays");
  expect(text).toContain("best   Bet $17 (80% pot)");
  expect(text).toContain(
    "Live combos: Beats you 12 (11%) · Pays you 61 (56%) · Folds 36 (33%) · all 109",
  );
});

test("show says what there is when it can't find one", () => {
  const { code, text } = run("show.ts", "example.nope");
  expect(code).toBe(2);
  expect(text).toContain("example.kq-top-pair");
});

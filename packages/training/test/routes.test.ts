import { expect, test } from "bun:test";
import { loadModules, MODULE_LOADERS } from "../src/content";
import { outlineOf } from "../src/content/outline";
import { DOORS, FRIDAY, PARTS } from "../src/content/routes";

test("every way in leads to a lesson, and every part to a module", async () => {
  const lessons = new Set((await loadModules()).flatMap((m) => m.lessons.map((l) => l.id)));
  const ids = [...FRIDAY.lessons, ...DOORS.flatMap((d) => d.lessons)];
  expect(ids.filter((id) => !lessons.has(id))).toEqual([]);
  const modules = new Set(MODULE_LOADERS.map((m) => m.id));
  expect(PARTS.filter((p) => !p.from.some((id) => modules.has(id)))).toEqual([]);
});

test("the outline has the counts and none of the lessons", async () => {
  const [first] = await loadModules();
  if (!first) throw new Error("No modules");
  const outline = outlineOf(first);
  expect(outline).toMatchObject({ id: first.id, checkpoint: first.checkpoint.length });
  expect(outline.lessons[0]).toMatchObject({ steps: first.lessons[0]?.steps.length });
  expect(JSON.stringify(outline).length).toBeLessThan(JSON.stringify(first).length / 20);
});

test("the module list says the ids the modules say", async () => {
  expect((await loadModules()).map((m) => m.id)).toEqual(MODULE_LOADERS.map((m) => m.id));
});

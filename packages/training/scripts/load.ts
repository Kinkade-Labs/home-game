/**
 * Loads the curriculum for the scripts: the modules in teaching order (src/content/loaders.ts), then
 * any module file in src/content/modules not in that list yet (so a module can be checked while it's
 * being written), then the example. A file that won't load, half saved by somebody else, takes
 * only its own module out.
 */
import { join } from "node:path";
import { Glob } from "bun";
import { EXAMPLE } from "../src/content/example";
import { MODULE_LOADERS } from "../src/content/loaders";
import type { DrillItem, Lesson, Module, Question, SpotAt, WhatIf } from "../src/content/types";
import type { Spot } from "../src/spot";

const FOLDER = join(import.meta.dir, "../src/content/modules");

export interface Loaded {
  /** In teaching order; the example last. */
  modules: Module[];
  /** Spots a module file exports, used in a lesson or not. */
  spots: Spot[];
  /** Files that wouldn't load, and why. */
  broken: { file: string; why: string }[];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const isModule = (v: unknown): v is Module =>
  isObject(v) && Array.isArray(v.lessons) && Array.isArray(v.checkpoint);
const isSpot = (v: unknown): v is Spot =>
  isObject(v) && typeof v.cards === "string" && typeof v.hero === "string" && isObject(v.line);

const reason = (error: unknown) => {
  const { message, position } = error as Error & { position?: { file: string; line: number } };
  const at = position ? ` (${position.file.split("/modules/").at(-1)}:${position.line})` : "";
  return `${message.split("\n")[0] ?? ""}${at}`;
};

export async function load(): Promise<Loaded> {
  const modules: Module[] = [];
  const spots: Spot[] = [];
  const broken: Loaded["broken"] = [];
  const files = [...new Glob("**/*.ts").scanSync(FOLDER)]
    .filter((f) => !f.includes(".test."))
    .sort();
  const folderOf = (file: string) => file.replace(/\.ts$/, "").split("/")[0] ?? "";
  // Bun never comes back from importing a file a second time once it has failed to parse, so after
  // one failure nothing more is asked of that folder. Its index goes first, as it imports the rest.
  const failed = new Set<string>();
  const fail = (folder: string, file: string, error: unknown) => {
    failed.add(folder);
    broken.push({ file, why: reason(error) });
  };
  for (const { id, load: fetch } of MODULE_LOADERS) {
    try {
      modules.push(await fetch());
    } catch (error) {
      fail(id, id, error);
      // Its place is kept, so what needs it doesn't look out of order.
      const words = { title: id, promise: "", intro: "" };
      modules.push({ id, ...words, needs: [], lessons: [], checkpoint: [] });
    }
  }
  const indexFirst = [...files].sort(
    (a, b) => Number(b.endsWith("/index.ts")) - Number(a.endsWith("/index.ts")),
  );
  for (const file of indexFirst) {
    const folder = folderOf(file);
    if (failed.has(folder)) continue;
    try {
      const all: unknown[] = Object.values(await import(join(FOLDER, file)));
      for (const value of all.flatMap((v) => (Array.isArray(v) ? v : [v]))) {
        if (isModule(value) && !modules.some((m) => m.id === value.id)) modules.push(value);
        if (isSpot(value)) spots.push(value);
        else if (isObject(value) && !isModule(value))
          spots.push(...Object.values(value).filter(isSpot));
      }
    } catch (error) {
      fail(folder, file, error);
    }
  }
  return { modules: [...modules, EXAMPLE], spots, broken };
}

/** One place in the curriculum with a spot, a question, or both. */
export interface Place {
  /** "bet-sizing.elastic step 3" */
  path: string;
  module: Module;
  lesson: Lesson | null;
  title?: string;
  table?: SpotAt;
  questions: Question[];
}

function whatIfPlaces(
  path: string,
  w: WhatIf,
): Pick<Place, "path" | "title" | "table" | "questions">[] {
  const at = `${path} what-if ${w.id}`;
  return [
    { path: `${at} start`, title: w.title, table: w.start.table, questions: [w.start.question] },
    ...w.twists.map((t) => ({
      path: `${at} twist ${t.id} (${t.next ? "next street" : t.changes})`,
      title: t.say,
      table: t.table,
      questions: [t.question],
    })),
  ];
}

/** Every step, what-if and drill in a module, in order. */
export function placesIn(module: Module): Place[] {
  const drills = (path: string, lesson: Lesson | null, list: DrillItem[]): Place[] =>
    list.flatMap((d) => {
      const at = `${path} ${d.id}`;
      return [
        ...(d.questions.length
          ? [{ path: at, module, lesson, table: d.table, questions: d.questions }]
          : []),
        ...(d.whatIf ? whatIfPlaces(at, d.whatIf).map((p) => ({ ...p, module, lesson })) : []),
      ];
    });
  return [
    ...module.lessons.flatMap((lesson) => [
      ...lesson.steps.flatMap((step, i): Place[] => {
        const path = `${lesson.id} step ${i + 1}`;
        const questions = step.blocks.flatMap((b) => (b.kind === "question" ? [b.question] : []));
        return [
          ...(step.table || questions.length || step.blocks.some((b) => b.kind === "range")
            ? [{ path, module, lesson, title: step.title, table: step.table, questions }]
            : []),
          ...step.blocks.flatMap((b) =>
            b.kind === "what-if"
              ? whatIfPlaces(path, b.whatIf).map((p) => ({ ...p, module, lesson }))
              : [],
          ),
        ];
      }),
      ...drills(`${lesson.id} drill`, lesson, lesson.drills),
    ]),
    ...drills(`${module.id} checkpoint`, null, module.checkpoint),
  ];
}

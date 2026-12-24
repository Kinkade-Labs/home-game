/**
 * Loads the curriculum for the scripts: MODULES, then any module file in src/content/modules not
 * in it yet (so a module can be checked while it's being written), then the example.
 */
import { join } from "node:path";
import { Glob } from "bun";
import { EXAMPLE, MODULES } from "../src/content";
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

export async function load(): Promise<Loaded> {
  const modules = [...MODULES];
  const spots: Spot[] = [];
  const broken: Loaded["broken"] = [];
  const files = [...new Glob("**/*.ts").scanSync(FOLDER)]
    .filter((f) => !f.includes(".test."))
    .sort();
  for (const file of files) {
    try {
      const all: unknown[] = Object.values(await import(join(FOLDER, file)));
      for (const value of all.flatMap((v) => (Array.isArray(v) ? v : [v]))) {
        if (isModule(value) && !modules.some((m) => m.id === value.id)) modules.push(value);
        if (isSpot(value)) spots.push(value);
        else if (isObject(value) && !isModule(value))
          spots.push(...Object.values(value).filter(isSpot));
      }
    } catch (error) {
      broken.push({ file, why: (error as Error).message.split("\n")[0] ?? "" });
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
      path: `${at} twist ${t.id} (${t.changes})`,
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

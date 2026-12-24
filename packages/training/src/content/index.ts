/**
 * The curriculum: finding things in it, and the glossary. The modules themselves load one at a time
 * (loaders.ts); nothing here pulls a lesson in.
 */
import type { DrillItem, Lesson, Module } from "./types";

export interface LessonAt {
  module: Module;
  lesson: Lesson;
}

/** Every lesson, in the order it's taught. */
export function allLessons(modules: Module[]): LessonAt[] {
  return modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));
}

export function lessonById(id: string, modules: Module[]): LessonAt | null {
  return allLessons(modules).find((l) => l.lesson.id === id) ?? null;
}

/** The lesson after this one, into the next module; null after the last. */
export function nextLesson(id: string, modules: Module[]): LessonAt | null {
  const all = allLessons(modules);
  const at = all.findIndex((l) => l.lesson.id === id);
  return at < 0 ? null : (all[at + 1] ?? null);
}

export interface DrillAt {
  module: Module;
  /** Null for a checkpoint's. */
  lesson: Lesson | null;
  drill: DrillItem;
}

/** Every drill: each lesson's, then its module's checkpoint. */
export function allDrills(modules: Module[]): DrillAt[] {
  return modules.flatMap((module) => [
    ...module.lessons.flatMap((lesson) =>
      lesson.drills.map((drill) => ({ module, lesson, drill })),
    ),
    ...module.checkpoint.map((drill) => ({ module, lesson: null, drill })),
  ]);
}

/**
 * What an answer to a drill is kept under. A drill's own id is only unique inside its lesson or
 * checkpoint, so `home` (the lesson's id, or the module's for its checkpoint) goes in front.
 */
export const drillKey = (home: string, drill: string) => `${home}/${drill}`;

/** Where each idea is taught: the first lesson that lists it. */
export function taughtIn(modules: { lessons: Pick<Lesson, "id" | "teaches">[] }[]) {
  const out = new Map<string, string>();
  for (const { lessons } of modules)
    for (const lesson of lessons)
      for (const id of lesson.teaches) if (!out.has(id)) out.set(id, lesson.id);
  return out;
}

export { GLOSSARY, glossaryEntry } from "./glossary";
export * from "./loaders";
export * from "./types";

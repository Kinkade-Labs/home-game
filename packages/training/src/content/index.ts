/** The curriculum: the modules in order, and finding things in them. */
import { GLOSSARY } from "./glossary";
import { BET_OR_CHECK } from "./modules/bet-or-check";
import { BET_SIZING } from "./modules/bet-sizing";
import { BLUFFING } from "./modules/bluffing";
import { BOARDS } from "./modules/boards";
import { DEPTH } from "./modules/depth";
import { FACING_BETS } from "./modules/facing-bets";
import { MATH } from "./modules/math";
import { MULTIWAY } from "./modules/multiway";
import { OUT_OF_POSITION } from "./modules/out-of-position";
import { PLAYERS_MODULE } from "./modules/players";
import { PREFLOP } from "./modules/preflop";
import { RANGING } from "./modules/ranging";
import { THINK } from "./modules/think";
import { WHOLE_HAND } from "./modules/whole-hand";
import { YOUR_HAND } from "./modules/your-hand";
import type { DrillItem, GlossaryEntry, Lesson, Module } from "./types";

/** In the order they're taught. */
export const MODULES: Module[] = [
  THINK,
  MATH,
  PREFLOP,
  RANGING,
  BOARDS,
  YOUR_HAND,
  BET_OR_CHECK,
  BET_SIZING,
  PLAYERS_MODULE,
  BLUFFING,
  FACING_BETS,
  OUT_OF_POSITION,
  MULTIWAY,
  DEPTH,
  WHOLE_HAND,
];

export interface LessonAt {
  module: Module;
  lesson: Lesson;
}

export function moduleById(id: string): Module | null {
  return MODULES.find((m) => m.id === id) ?? null;
}

/** Every lesson, in the order it's taught. */
export function allLessons(modules: Module[] = MODULES): LessonAt[] {
  return modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));
}

export function lessonById(id: string, modules: Module[] = MODULES): LessonAt | null {
  return allLessons(modules).find((l) => l.lesson.id === id) ?? null;
}

/** The lesson after this one, into the next module; null after the last. */
export function nextLesson(id: string, modules: Module[] = MODULES): LessonAt | null {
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
export function allDrills(modules: Module[] = MODULES): DrillAt[] {
  return modules.flatMap((module) => [
    ...module.lessons.flatMap((lesson) =>
      lesson.drills.map((drill) => ({ module, lesson, drill })),
    ),
    ...module.checkpoint.map((drill) => ({ module, lesson: null, drill })),
  ]);
}

export function term(id: string): GlossaryEntry | null {
  return GLOSSARY.find((e) => e.id === id) ?? null;
}

export { EXAMPLE } from "./example";
export { GLOSSARY } from "./glossary";
export * from "./types";

/**
 * What the path, the glossary and a module's page need to know about the curriculum: names, one-line
 * summaries and counts, and none of the lessons. scripts/outline.ts writes it out for the app's build.
 */
import type { ConceptId, Lesson, Module, Text } from "./types";

export interface LessonOutline extends Pick<Lesson, "id" | "title" | "asks" | "summary"> {
  teaches: ConceptId[];
  steps: number;
  drills: number;
  /** The first hand in it, "Jd Td", for the card that offers it. */
  hand?: string;
}

export interface ModuleOutline {
  id: string;
  title: string;
  promise: string;
  intro: Text;
  needs: string[];
  lessons: LessonOutline[];
  /** Hands in its checkpoint. */
  checkpoint: number;
}

export function outlineOf({ lessons, checkpoint, ...m }: Module): ModuleOutline {
  return {
    id: m.id,
    title: m.title,
    promise: m.promise,
    intro: m.intro,
    needs: m.needs,
    checkpoint: checkpoint.length,
    lessons: lessons.map((l) => {
      const hand = l.steps.find((s) => s.table)?.table?.spot.cards;
      return {
        id: l.id,
        title: l.title,
        asks: l.asks,
        summary: l.summary,
        teaches: l.teaches,
        steps: l.steps.length,
        drills: l.drills.length,
        ...(hand ? { hand } : {}),
      };
    }),
  };
}

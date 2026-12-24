/**
 * The curriculum, for the screens. It's its own chunk, fetched when Training opens; tests and the
 * gallery hand in their own.
 */
import type { GlossaryEntry, Lesson, Module } from "@home-game/training";
import { createContext, type ReactNode, use, useContext, useMemo } from "react";

export interface Content {
  modules: Module[];
  glossary: GlossaryEntry[];
}

const ContentContext = createContext<Content>({ modules: [], glossary: [] });
export const useContent = () => useContext(ContentContext);

let loading: Promise<Content> | null = null;
const load = () => {
  loading ??= import("@home-game/training/content").then(
    (c) => ({
      // The example lesson uses every block and question: handy while building, never shipped.
      modules: import.meta.env.DEV ? [...c.MODULES, c.EXAMPLE] : c.MODULES,
      glossary: c.GLOSSARY,
    }),
    (error) => {
      // Offline, or a deploy moved the chunk: try again next time instead of failing for good.
      loading = null;
      throw error;
    },
  );
  return loading;
};

/** Suspends until the curriculum is here. */
export function LoadedContent({ children }: { children: ReactNode }) {
  return <ContentProvider content={use(load())}>{children}</ContentProvider>;
}

export function ContentProvider({ content, children }: { content: Content; children: ReactNode }) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export interface Found {
  module: Module;
  lesson: Lesson;
}

/** A lesson's address is its module and the rest of its id: "bet-sizing.elastic" → /bet-sizing/elastic. */
export const lessonPath = (moduleId: string, lessonId: string) =>
  `/training/${moduleId}/${lessonId.startsWith(`${moduleId}.`) ? lessonId.slice(moduleId.length + 1) : lessonId}`;

export function useFound(
  moduleId = "",
  slug = "",
): { module: Module | null; lesson: Lesson | null } {
  const { modules } = useContent();
  return useMemo(() => {
    const module = modules.find((m) => m.id === moduleId) ?? null;
    const lesson =
      module?.lessons.find((l) => l.id === `${moduleId}.${slug}` || l.id === slug) ?? null;
    return { module, lesson };
  }, [modules, moduleId, slug]);
}

export const allLessons = (modules: Module[]): Found[] =>
  modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));

export function lessonAfter(modules: Module[], id: string): Found | null {
  const all = allLessons(modules);
  const at = all.findIndex((l) => l.lesson.id === id);
  return at < 0 ? null : (all[at + 1] ?? null);
}

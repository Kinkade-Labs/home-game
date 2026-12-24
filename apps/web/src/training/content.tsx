/**
 * The curriculum, for the screens. Its outline (titles and counts) and the glossary come when
 * Training opens; a module's lessons are their own chunk, fetched when one of them is opened. Tests
 * hand in a small curriculum of their own, whole.
 */
import type { ConceptId, GlossaryEntry, Lesson, Module } from "@home-game/training";
import type { BankSet } from "@home-game/training/bank";
import { GLOSSARY } from "@home-game/training/glossary";
import type { LessonOutline, ModuleOutline } from "@home-game/training/outline";
import { outlineOf } from "@home-game/training/outline";
import {
  createContext,
  type ReactNode,
  use,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface Content {
  modules: ModuleOutline[];
  glossary: GlossaryEntry[];
  /** A module with everything in it: at once if it's here already. */
  load: (id: string) => Module | Promise<Module>;
  /** The practice bank: extra drills that belong to no lesson, for the drills hub only. */
  bank?: () => BankComing;
}

/** The practice bank on its way, and here once it is. */
type BankComing = Promise<BankSet[]> & { value?: BankSet[] };

const ContentContext = createContext<Content>({
  modules: [],
  glossary: [],
  load: (id) => Promise.reject(new Error(`No module "${id}".`)),
});
export const useContent = () => useContext(ContentContext);

/** `status` and `value` are what `use` reads, so going back to a module that's here doesn't wait. */
type Coming = Promise<Module> & { status?: "fulfilled"; value?: Module };
const coming = new Map<string, Coming>();

function fetchModule(id: string): Promise<Module> {
  let load = coming.get(id);
  if (!load) {
    const fetched: Coming = (
      import.meta.env.DEV && id === "example"
        ? import("@home-game/training/example").then((e) => e.EXAMPLE)
        : import("@home-game/training/content").then((c) => c.loadModule(id))
    ).then((m) => {
      fetched.status = "fulfilled";
      fetched.value = m;
      return m;
    });
    load = fetched;
    coming.set(id, load);
    // Offline, or a deploy moved the chunk: try again next time instead of failing for good.
    load.catch(() => coming.delete(id));
  }
  return load;
}

let comingBank: BankComing | null = null;
function fetchBank(): BankComing {
  if (comingBank) return comingBank;
  const fetched: BankComing = import("@home-game/training/bank").then(({ BANK }) => {
    fetched.value = BANK;
    return BANK;
  });
  comingBank = fetched;
  fetched.catch(() => {
    comingBank = null;
  });
  return fetched;
}

let loading: Promise<Content> | null = null;
const loadOutline = () => {
  loading ??= (async () => {
    const outline = await import("virtual:training-outline");
    const modules = [...outline.default];
    // The example lesson uses every block and question: handy while building, never shipped. Only
    // when the address asks for it: /training?example.
    if (import.meta.env.DEV && new URLSearchParams(location.search).has("example"))
      modules.push(outlineOf((await import("@home-game/training/example")).EXAMPLE));
    return { modules, glossary: GLOSSARY, load: fetchModule, bank: fetchBank };
  })();
  loading.catch(() => {
    loading = null;
  });
  return loading;
};

/** Suspends until the outline and the glossary are here. */
export function LoadedContent({ children }: { children: ReactNode }) {
  return <ContentContext.Provider value={use(loadOutline())}>{children}</ContentContext.Provider>;
}

/** A curriculum handed in whole. */
export interface WholeContent {
  modules: Module[];
  glossary: GlossaryEntry[];
}

export function ContentProvider({
  content,
  children,
}: {
  content: WholeContent;
  children: ReactNode;
}) {
  const value = useMemo<Content>(
    () => ({
      modules: content.modules.map(outlineOf),
      glossary: content.glossary,
      load: (id) =>
        content.modules.find((m) => m.id === id) ?? Promise.reject(new Error(`No module "${id}".`)),
    }),
    [content],
  );
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

/** A module's lessons, drills and all. Suspends while they come. */
export function useModule(id: string): Module {
  const got = useContent().load(id);
  return got instanceof Promise ? use(got) : got;
}

/** Starts fetching a module you're about to need. */
export function usePreload(id: string | undefined) {
  const { load } = useContent();
  useEffect(() => {
    if (!id) return;
    const got = load(id);
    if (got instanceof Promise) got.catch(() => {});
  }, [load, id]);
}

export interface Everything {
  /** Null until they're all here, the bank too. */
  modules: Module[] | null;
  bank: BankSet[];
  arrived: number;
  of: number;
  failed: boolean;
}

const NO_BANK: BankSet[] = [];

/** Every module and the bank, for going over anything in the curriculum. Says how far along it is. */
export function useEverything(): Everything {
  const { modules, load, bank: loadBank } = useContent();
  const got = useMemo(() => modules.map((m) => load(m.id)), [modules, load]);
  const extra = useMemo(() => loadBank?.(), [loadBank]);
  const [state, setState] = useState<Everything>(() => {
    // What's here already, so coming back to the hub doesn't blink.
    const here = got.flatMap((m) => (m instanceof Promise ? ((m as Coming).value ?? []) : m));
    return {
      modules: here.length === got.length && (!extra || extra.value) ? here : null,
      bank: extra?.value ?? NO_BANK,
      arrived: here.length,
      of: got.length,
      failed: false,
    };
  });
  useEffect(() => {
    let live = true;
    let arrived = 0;
    for (const m of got)
      Promise.resolve(m).then(
        () => {
          arrived++;
          const now = arrived;
          if (live) setState((s) => ({ ...s, arrived: Math.max(s.arrived, now) }));
        },
        () => {},
      );
    Promise.all([Promise.all(got), extra ?? NO_BANK]).then(
      ([all, files]) =>
        live &&
        setState((s) =>
          s.modules
            ? s
            : { modules: all, bank: files, arrived: all.length, of: all.length, failed: false },
        ),
      () => live && setState((s) => ({ ...s, failed: true })),
    );
    return () => {
      live = false;
    };
  }, [got, extra]);
  return state;
}

/** What finding a lesson takes: an outline and a whole module both have it. */
export interface LessonRef {
  id: string;
  title: string;
  teaches: ConceptId[];
}
export interface ModuleRef {
  id: string;
  title: string;
  lessons: LessonRef[];
}
export interface Found<M extends ModuleRef = ModuleOutline> {
  module: M;
  lesson: M["lessons"][number];
}

/** A lesson's address is its module and the rest of its id: "bet-sizing.elastic" → /bet-sizing/elastic. */
export const lessonPath = (moduleId: string, lessonId: string) =>
  `/training/${moduleId}/${lessonId.startsWith(`${moduleId}.`) ? lessonId.slice(moduleId.length + 1) : lessonId}`;

export function useFound(
  moduleId = "",
  slug = "",
): { module: ModuleOutline | null; lesson: LessonOutline | null } {
  const { modules } = useContent();
  return useMemo(() => {
    const module = modules.find((m) => m.id === moduleId) ?? null;
    const lesson =
      module?.lessons.find((l) => l.id === `${moduleId}.${slug}` || l.id === slug) ?? null;
    return { module, lesson };
  }, [modules, moduleId, slug]);
}

export const allLessons = <M extends ModuleRef>(modules: readonly M[]): Found<M>[] =>
  modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));

export function lessonAfter<M extends ModuleRef>(
  modules: readonly M[],
  id: string,
): Found<M> | null {
  const all = allLessons(modules);
  const at = all.findIndex((l) => l.lesson.id === id);
  return at < 0 ? null : (all[at + 1] ?? null);
}

/** The first lesson that teaches an idea. */
export const lessonOn = (modules: readonly ModuleOutline[], concept: ConceptId): Found | null =>
  allLessons(modules).find((l) => l.lesson.teaches.includes(concept)) ?? null;

export type { Lesson, LessonOutline, Module, ModuleOutline };

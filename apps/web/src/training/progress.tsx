/**
 * Where you are in the training, kept by the Worker (/api/training) and moved on at once here.
 * A step or an answer that can't be sent waits in this browser's storage and goes with the next
 * one, or when you're back online. Half-finished lessons keep their answers in this browser too.
 */
import type {
  ConceptStrength,
  TrainingAnswer,
  TrainingAnswered,
  TrainingAnswers,
  TrainingHome,
  TrainingLesson,
  TrainingStep,
} from "@home-game/protocol";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ApiError, get, post } from "../api";
import type { Given, Mark } from "./marks";

export interface ProgressApi {
  home: () => Promise<TrainingHome>;
  step: (step: TrainingStep) => Promise<TrainingLesson>;
  answers: (answers: TrainingAnswers) => Promise<TrainingAnswered>;
}

export const WORKER: ProgressApi = {
  home: () => get("/api/training"),
  step: (s) => post("/api/training/step", s),
  answers: (a) => post("/api/training/answers", a),
};

export interface Progress {
  /** False until the first answer from the Worker (or its failure); before it, what's here is last time's. */
  ready: boolean;
  lessons: Record<string, TrainingLesson>;
  concepts: ConceptStrength[];
  due: number;
  home: TrainingHome | null;
  /** Got to a step of a lesson (or, by its module's id, a checkpoint), or finished it. */
  reach: (lesson: string, step: number, done?: boolean) => void;
  /** Answered something. */
  answer: (answer: TrainingAnswer, seconds?: number) => void;
}

type Waiting = { step: TrainingStep } | { answers: TrainingAnswers };

const nothing: Progress = {
  ready: true,
  lessons: {},
  concepts: [],
  due: 0,
  home: null,
  reach: () => {},
  answer: () => {},
};
const ProgressContext = createContext<Progress>(nothing);
export const useProgress = () => useContext(ProgressContext);

function read<T>(key: string, otherwise: T): T {
  try {
    const text = localStorage.getItem(key);
    return text ? (JSON.parse(text) as T) : otherwise;
  } catch {
    return otherwise;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: this visit still works.
  }
}

/** Today on this person's own calendar, "2026-12-24". */
const today = () => {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
const batchId = () =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function ProgressProvider({
  who,
  api = WORKER,
  children,
}: {
  /** Whose: what waits in this browser is kept by name. */
  who: string;
  api?: ProgressApi;
  children: ReactNode;
}) {
  const key = `training:waiting:${who}`;
  // What it said last time stands until it answers: offline, that's still where you are.
  const last = `training:home:${who}`;
  const [home, setHome] = useState<TrainingHome | null>(() => read(last, null));
  const [ready, setReady] = useState(false);
  const [mine, setMine] = useState<Record<string, TrainingLesson>>({});
  const waiting = useRef<Waiting[] | null>(null);
  waiting.current ??= read<Waiting[]>(key, []);
  const sending = useRef(false);

  const flush = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    const queue = waiting.current as Waiting[];
    try {
      while (queue.length) {
        const first = queue[0] as Waiting;
        try {
          if ("step" in first) await api.step(first.step);
          else {
            const { due } = await api.answers(first.answers);
            setHome((h) => (h ? { ...h, due } : h));
          }
        } catch (error) {
          // Refused outright: it'll never go, so don't let it hold up the rest. Otherwise wait.
          const refused = error instanceof ApiError && error.status >= 400 && error.status < 500;
          if (!refused || (error as ApiError).status === 401) break;
        }
        queue.shift();
        write(key, queue);
      }
    } finally {
      sending.current = false;
    }
  }, [api, key]);

  const send = useCallback(
    (item: Waiting) => {
      const queue = waiting.current as Waiting[];
      queue.push(item);
      write(key, queue);
      flush();
    },
    [flush, key],
  );

  useEffect(() => {
    let live = true;
    (async () => {
      await flush();
      try {
        const got = await api.home();
        if (live) setHome(got);
      } catch {
        // Offline: what's here still works, and catches up later.
      }
      if (live) setReady(true);
    })();
    addEventListener("online", flush);
    return () => {
      live = false;
      removeEventListener("online", flush);
    };
  }, [api, flush]);

  const reach = useCallback(
    (lesson: string, step: number, done = false) => {
      setMine((m) => {
        const was = m[lesson];
        return {
          ...m,
          [lesson]: {
            lesson,
            step: Math.max(step, was?.step ?? 0),
            doneAt: was?.doneAt ?? (done ? Date.now() : null),
            updatedAt: Date.now(),
          },
        };
      });
      send({ step: { lesson, step, ...(done ? { done } : {}), date: today() } });
    },
    [send],
  );
  const answer = useCallback(
    (a: TrainingAnswer, seconds?: number) =>
      send({
        answers: {
          id: batchId(),
          date: today(),
          ...(seconds ? { seconds: Math.round(seconds) } : {}),
          answers: [{ ...a, concepts: a.concepts.slice(0, 8) }],
        },
      }),
    [send],
  );

  const value = useMemo<Progress>(() => {
    const lessons = Object.fromEntries((home?.lessons ?? []).map((l) => [l.lesson, l]));
    for (const [id, l] of Object.entries(mine)) {
      const kept = lessons[id];
      lessons[id] = {
        ...l,
        step: Math.max(l.step, kept?.step ?? 0),
        doneAt: kept?.doneAt ?? l.doneAt,
      };
    }
    return {
      ready,
      home,
      lessons,
      concepts: home?.concepts ?? [],
      due: home?.due ?? 0,
      reach,
      answer,
    };
  }, [home, mine, ready, reach, answer]);
  const { lessons } = value;
  useEffect(() => {
    if (home) write(last, { ...home, lessons: Object.values(lessons) });
  }, [last, home, lessons]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

// ---- a run in progress: its answers, so leaving halfway loses nothing ----

export interface Kept {
  step: number;
  answers: Record<string, Given>;
  /** Blocks opened a bit at a time (the arithmetic, a what-if's run) that have been seen through. */
  seen?: string[];
  /** Which go at it this is: the answers come in this one's order. */
  go?: string;
}

const keptKey = (who: string, run: string) => `training:run:${who}:${run}`;
export const readRun = (who: string, run: string): Kept | null => read(keptKey(who, run), null);
export const keepRun = (who: string, run: string, kept: Kept | null) =>
  write(keptKey(who, run), kept);

/** Reps left halfway: the hands by their ids, and what's been said so far. */
export interface KeptDrills {
  /** Which run this was, when several share a name. */
  of?: string;
  items: string[];
  queue: string[];
  results: { id: string; marks: { concepts: string[]; mark: Mark }[] }[];
  round: number;
  at: number;
  q: number;
  answers: Record<string, Given | null>;
  marks: { concepts: string[]; mark: Mark }[];
  ran: boolean;
  go: string;
}
const drillsKey = (who: string, run: string) => `training:reps:${who}:${run}`;
export const readDrills = (who: string, run: string, of?: string): KeptDrills | null => {
  const kept = read<KeptDrills | null>(drillsKey(who, run), null);
  return kept && kept.of === of ? kept : null;
};
export const keepDrills = (who: string, run: string, kept: KeptDrills | null) =>
  write(drillsKey(who, run), kept);

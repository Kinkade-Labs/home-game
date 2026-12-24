/**
 * Asks the worker. One worker for the page, made the first time it's needed; where there isn't one
 * (a test, a very old browser, a worker that wouldn't load) the same functions run here.
 */
import { useEffect, useRef, useState } from "react";
import type { JobName, Jobs } from "./jobs";
import type { Answered, Asked } from "./worker";

type Waiting = { resolve: (value: unknown) => void; reject: (error: Error) => void; asked: Asked };
let worker: Worker | null | undefined;
let last = 0;
const waiting = new Map<number, Waiting>();

const here = async ({ job, args }: Asked) => {
  const { JOBS } = await import("./jobs");
  return (JOBS[job] as (...a: unknown[]) => unknown)(...args);
};

/** No worker after all: whatever was waiting on it is done here. */
function giveUp() {
  worker?.terminate();
  worker = null;
  for (const [id, w] of waiting) {
    waiting.delete(id);
    here(w.asked).then(w.resolve, w.reject);
  }
}

function theWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<Answered>) => {
      const w = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.ok) w?.resolve(data.value);
      else w?.reject(new Error(data.why));
    };
    worker.onerror = giveUp;
  } catch {
    worker = null;
  }
  return worker;
}

type Out<J extends JobName> = ReturnType<Jobs[J]>;

export function work<J extends JobName>(job: J, ...args: Parameters<Jobs[J]>): Promise<Out<J>> {
  const asked: Asked = { id: ++last, job, args };
  const w = theWorker();
  if (!w) return here(asked) as Promise<Out<J>>;
  return new Promise((resolve, reject) => {
    waiting.set(asked.id, { resolve: resolve as (v: unknown) => void, reject, asked });
    w.postMessage(asked);
  });
}

export interface Worked<T> {
  /** The latest answer; while a new one's being worked out, the one before. */
  value: T | null;
  busy: boolean;
  error: string | null;
}

/**
 * The answer to a job for as long as its arguments stay the same; null args asks nothing. While
 * you're still dragging, only the newest question is asked next, so a slow phone never queues up.
 */
export function useWork<J extends JobName>(
  job: J,
  args: Parameters<Jobs[J]> | null,
): Worked<Out<J>> {
  const key = args ? JSON.stringify(args) : "";
  const [state, setState] = useState<Worked<Out<J>> & { key: string }>({
    value: null,
    busy: args !== null,
    error: null,
    key: "",
  });
  const want = useRef({ key, args });
  want.current = { key, args };
  const running = useRef(false);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  useEffect(() => {
    if (!key || running.current) return;
    const run = async () => {
      running.current = true;
      for (let done = ""; live.current && want.current.key && want.current.key !== done; ) {
        const now = want.current;
        done = now.key;
        let next: Worked<Out<J>>;
        try {
          const value = await work(job, ...(now.args as Parameters<Jobs[J]>));
          next = { value, busy: false, error: null };
        } catch (error) {
          next = { value: null, busy: false, error: (error as Error).message };
        }
        if (live.current) setState({ ...next, key: done });
      }
      running.current = false;
    };
    run();
  }, [job, key]);
  if (!key) return { value: null, busy: false, error: null };
  return { value: state.value, error: state.error, busy: state.key !== key };
}

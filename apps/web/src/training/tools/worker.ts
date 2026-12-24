/// <reference lib="webworker" />
/** The other thread: runs a job (jobs.ts) and sends back what it came to. */
import { JOBS, type JobName } from "./jobs";

export interface Asked {
  id: number;
  job: JobName;
  args: unknown[];
}
export type Answered =
  | { id: number; ok: true; value: unknown }
  | { id: number; ok: false; why: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;
scope.onmessage = ({ data: { id, job, args } }: MessageEvent<Asked>) => {
  let answer: Answered;
  try {
    const run = JOBS[job] as (...args: unknown[]) => unknown;
    answer = { id, ok: true, value: run(...args) };
  } catch (error) {
    answer = { id, ok: false, why: (error as Error).message };
  }
  scope.postMessage(answer);
};

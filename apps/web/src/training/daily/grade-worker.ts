/// <reference lib="webworker" />
/** The other thread: grades a finished hand. Playing it out a few hundred times takes a moment. */
import { type Coach, type Graded, gradeHand, type StackPlay } from "@home-game/training/stack";

export interface GradeAsked {
  id: number;
  play: StackPlay;
  coach: Coach;
}
export type GradeAnswered = { id: number; graded: Graded[] | null };

const scope = self as unknown as DedicatedWorkerGlobalScope;
scope.onmessage = ({ data: { id, play, coach } }: MessageEvent<GradeAsked>) => {
  let graded: Graded[] | null = null;
  try {
    graded = gradeHand(play, coach);
  } catch (error) {
    console.error(error);
  }
  scope.postMessage({ id, graded } satisfies GradeAnswered);
};

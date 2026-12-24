/**
 * How each of your decisions was, worked out in this browser from the day's hands once they're
 * face up, and kept here so it's only done once. The first time round it also goes in your
 * practice record, as the concepts each hand was about.
 */
import type { StackReview, StackReviewHand, TrainingAnswers } from "@home-game/protocol";
import type { Graded } from "@home-game/training/stack";
import { gradeHand, scoreOfGrades } from "@home-game/training/stack";
import { useEffect, useState } from "react";
import { post } from "../../api";
import type { GradeAnswered, GradeAsked } from "./grade-worker";

let worker: Worker | null | undefined;
let last = 0;
const waiting = new Map<number, { done: (g: Graded[] | null) => void; asked: GradeAsked }>();

function theWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL("./grade-worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<GradeAnswered>) => {
      waiting.get(data.id)?.done(data.graded);
      waiting.delete(data.id);
    };
    // It wouldn't load: do what's waiting here instead.
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      for (const [id, w] of waiting) {
        waiting.delete(id);
        w.done(gradeHand(w.asked.play, w.asked.coach));
      }
    };
  } catch {
    worker = null;
  }
  return worker;
}

/** One hand's decisions, with the actions it carries. */
export function grade(hand: StackReviewHand): Promise<Graded[] | null> {
  const { deal, coach, dice, actions } = hand;
  if (!actions) return Promise.resolve(null);
  const play = { deal, dice, actions };
  const w = theWorker();
  // After the page has drawn.
  if (!w) return new Promise((done) => setTimeout(() => done(gradeHand(play, coach)), 30));
  const id = ++last;
  return new Promise((done) => {
    const asked = { id, play, coach };
    waiting.set(id, { done, asked });
    w.postMessage(asked);
  });
}

const keyOf = (who: string, date: string) => `training:stack:${who}:${date}`;
function kept(key: string): Graded[][] | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as Graded[][] | null;
  } catch {
    return null;
  }
}

/** By hand; a hand is null until it's been looked at. All null if you didn't play the day. */
export function useGrades(who: string, review: StackReview | null): (Graded[] | null)[] {
  const [grades, setGrades] = useState<(Graded[] | null)[]>([]);
  const date = review?.run?.date;
  useEffect(() => {
    if (!review || !date || review.run?.score === null) return;
    const key = keyOf(who, date);
    const before = kept(key);
    if (before) {
      setGrades(before);
      return;
    }
    let live = true;
    (async () => {
      const all: (Graded[] | null)[] = review.hands.map(() => null);
      for (const [i, hand] of review.hands.entries()) {
        all[i] = await grade(hand);
        if (!live) return;
        setGrades([...all]);
      }
      if (all.some((g) => g === null)) return;
      try {
        localStorage.setItem(key, JSON.stringify(all));
      } catch {
        // Full or blocked: it's worked out again next time.
      }
      const answers: TrainingAnswers = {
        // One a day: sent again from another device it still counts once.
        id: `stack-${date}`,
        date,
        answers: review.hands.map((h, i) => ({
          item: `stack.${date}.${i + 1}`,
          kind: "daily",
          concepts: h.tests,
          score: scoreOfGrades(all[i] ?? []),
        })),
      };
      post("/api/training/answers", answers).catch(() => {});
    })();
    return () => {
      live = false;
    };
  }, [who, review, date]);
  return grades;
}

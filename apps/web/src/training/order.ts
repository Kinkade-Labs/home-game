/**
 * The order answers are offered in. Lessons are written with the best one wherever the writer put it,
 * so a choice, a list and the hands to sort are shuffled: the same way each time you come back to
 * one go at a lesson, another way on the next go. A move at the table keeps the table's order: fold, check,
 * call, then small to big.
 */
import type { Question } from "@home-game/training";
import { createContext, useContext, useMemo } from "react";

/** Which go this is: part of the shuffle. Set round a lesson or a run of drills. */
export const GoContext = createContext("");
export const newGo = () => Math.random().toString(36).slice(2, 8);

/** Numbers from 0 to 1, the same ones for the same words (FNV-1a into mulberry32). */
function rolls(seed: string) {
  let a = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 0x01000193) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function shuffled<T>(list: readonly T[], seed: string): T[] {
  const roll = rolls(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

const ACTS = ["fold", "check", "call", "bet", "raise", "allin"];

/** The question with its answers in the order to offer them. `amounts`: an act's real dollars, by id. */
export function arranged(
  question: Question,
  go: string,
  amounts: Record<string, number | null> = {},
): Question {
  const seed = `${go}|${question.id}`;
  switch (question.kind) {
    case "choice":
      return { ...question, options: shuffled(question.options, seed) };
    case "pick":
      return { ...question, options: shuffled(question.options, seed) };
    case "sort":
      return { ...question, items: shuffled(question.items, seed) };
    case "act": {
      const size = (o: (typeof question.options)[number]) =>
        o.act === "allin" ? Number.POSITIVE_INFINITY : (amounts[o.id] ?? o.to ?? o.size ?? 0);
      const rank = (o: (typeof question.options)[number]) => Math.min(3, ACTS.indexOf(o.act));
      return {
        ...question,
        options: [...question.options].sort((a, b) => rank(a) - rank(b) || size(a) - size(b) || 0),
      };
    }
    default:
      return question;
  }
}

export function useArranged(question: Question, amounts: Record<string, number | null>): Question {
  const go = useContext(GoContext);
  return useMemo(() => arranged(question, go, amounts), [question, go, amounts]);
}

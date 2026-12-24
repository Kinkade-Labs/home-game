/** How somebody's doing at each concept, from their last answer on every item that's about it. */
import type { ConceptId } from "../content/types";
import { DAY } from "./schedule";
import type { ConceptStrength } from "./types";

/** An answer this many days older than another counts for half as much. */
const HALF_LIFE = 14;

export interface ConceptAnswer {
  /** 0 to 1. */
  score: number;
  at: number;
  /** Times that item's been answered. Default 1. */
  seen?: number;
}

/** One concept's answers as a strength: the average, recent ones counting for more. */
export function strength(answers: ConceptAnswer[]): Omit<ConceptStrength, "concept"> {
  const lastAt = Math.max(0, ...answers.map((a) => a.at));
  let sum = 0;
  let weights = 0;
  let seen = 0;
  for (const a of answers) {
    // Counted back from the latest answer, not from today: a month off doesn't change the score.
    const weight = 0.5 ** ((lastAt - a.at) / DAY / HALF_LIFE);
    sum += weight * a.score;
    weights += weight;
    seen += a.seen ?? 1;
  }
  return { seen, score: weights ? sum / weights : 0, lastAt };
}

/** Every concept in some answers, weakest first. */
export function strengths(
  answers: (ConceptAnswer & { concepts: ConceptId[] })[],
): ConceptStrength[] {
  const by = new Map<ConceptId, ConceptAnswer[]>();
  for (const a of answers)
    for (const concept of new Set(a.concepts)) {
      const list = by.get(concept);
      if (list) list.push(a);
      else by.set(concept, [a]);
    }
  return [...by]
    .map(([concept, list]) => ({ concept, ...strength(list) }))
    .sort((a, b) => weakness(b) - weakness(a) || (a.concept < b.concept ? -1 : 1));
}

/**
 * How much a concept needs work, 0 to 1. Pulled towards a half until there are a few answers, so one
 * lucky guess isn't strong and one slip isn't weaker than ten.
 */
export function weakness({ score, seen }: Pick<ConceptStrength, "score" | "seen">): number {
  const doubt = 2;
  return 1 - (score * seen + 0.5 * doubt) / (seen + doubt);
}

/** Weak enough to go looking for more of it. */
export const WEAK = 0.35;

/** What's kept about a player's drilling, and what a drill session is asked for. */
import type { ConceptId, DrillItem, DrillTags, PlayerType } from "../content/types";

/** lesson: a question inside a lesson. drill: the reps after it. daily: the daily Stack Builder. */
export type ItemKind = "lesson" | "drill" | "daily";

/** How one item has gone for one player. An item they've never answered has none. */
export interface ItemProgress {
  item: string;
  kind: ItemKind;
  /** Their last answer, 0 to 1. */
  score: number;
  /** Times answered, and times right. */
  seen: number;
  right: number;
  /** 0 after a miss, then 1 to 5 as it's got right again (`WAITS`). */
  box: number;
  /** When it comes back, in milliseconds. Null: never (a daily hand isn't asked again). */
  dueAt: number | null;
  lastAt: number;
}

/** How a player is doing at one concept, over everything they've answered on it. */
export interface ConceptStrength {
  concept: ConceptId;
  /** Answers given. */
  seen: number;
  /** 0 to 1, recent answers counting for more. */
  score: number;
  lastAt: number;
}

/** Any of the values under one heading, and every heading given. Empty or missing: anything. */
export interface DrillFilters {
  concepts?: ConceptId[];
  /** Player types. */
  players?: PlayerType[];
  depth?: NonNullable<DrillTags["depth"]>[];
  position?: NonNullable<DrillTags["position"]>[];
  street?: NonNullable<DrillTags["street"]>[];
  pot?: NonNullable<DrillTags["pot"]>[];
  level?: DrillTags["level"][];
  /** true: three or more in the pot. false: heads up. */
  multiway?: boolean;
}

/** One choice in the drill picker, and how many drills have it. */
export interface FilterOption<T> {
  value: T;
  count: number;
}

/** What the drill picker can offer: only what some drill has. */
export interface FilterOptions {
  concepts: FilterOption<ConceptId>[];
  players: FilterOption<PlayerType>[];
  depth: FilterOption<NonNullable<DrillTags["depth"]>>[];
  position: FilterOption<NonNullable<DrillTags["position"]>>[];
  street: FilterOption<NonNullable<DrillTags["street"]>>[];
  pot: FilterOption<NonNullable<DrillTags["pot"]>>[];
  level: FilterOption<DrillTags["level"]>[];
  multiway: FilterOption<boolean>[];
}

export interface SessionRequest {
  /** Everything that could be asked. */
  items: DrillItem[];
  progress: ItemProgress[];
  /** From the server, over everything they've done. Without it, worked out from `items`. */
  concepts?: ConceptStrength[];
  filters?: DrillFilters;
  size: number;
  /** The same seed picks the same session. */
  seed: number;
  now: number;
}

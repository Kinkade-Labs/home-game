/**
 * What the curriculum is made of. Modules hold lessons; a lesson is a run of screens (steps) that
 * explain, show it on the table and ask; drills are the reps after it. All of it is data: the
 * screens draw it, `content/check.ts` proves it (every spot deals, every number adds up).
 */
import type { PlayerType, Position, SpotAt, SpotPoint } from "../spot/types";

/**
 * Words on a screen. A small Markdown: blank-line paragraphs, **bold**, *italic*, "- " lists,
 * "1. " lists and "### " headings. Cards in square brackets are drawn: [Ah], [Jd Td].
 * {polar} or {polar|polarized} is a glossary word (glossary.ts): tap for its meaning.
 */
export type Text = string;

/** The four questions, in order. Every question in the curriculum serves one. */
export type Think = "read" | "goal" | "predict" | "choose";

/** A glossary id (glossary.ts). Also what progress is kept by. */
export type ConceptId = string;

export interface Module {
  /** "bet-sizing": never changes once people have progress. */
  id: string;
  title: string;
  /** One line: what you'll be able to do. */
  promise: string;
  /** A short opening: why this matters and how it leans on what came before. */
  intro: Text;
  /** Modules to do first. */
  needs: string[];
  lessons: Lesson[];
  /** The module's last test: whole spots, mixed, no labels saying which idea they're about. */
  checkpoint: DrillItem[];
}

export interface Lesson {
  /** "bet-sizing.elastic". */
  id: string;
  title: string;
  /** The question at the table that this answers: "Does the size change his answer?" */
  asks: string;
  /** One line for the list. */
  summary: string;
  teaches: ConceptId[];
  needs?: string[];
  steps: Step[];
  /** Two to four lines to carry to the table. */
  takeaways: Text[];
  drills: DrillItem[];
}

/** One screen. With a `table` the spot is drawn above the blocks and stays while you read. */
export interface Step {
  id: string;
  title?: string;
  table?: SpotAt;
  blocks: Block[];
}

export type Block =
  | { kind: "text"; text: Text }
  /** key: the idea to keep. trap: the mistake people make. table: how it sounds at a live table. */
  | { kind: "callout"; tone: "key" | "trap" | "table"; title: string; text: Text }
  /** The four questions answered out loud for the spot above. Use the ones that matter. */
  | { kind: "thinking"; lines: { think: Think; text: Text }[] }
  /** 13×13 grid. Layers paint in order (later wins). Notation: "TT+, AQs+, KQo, 76s:0.5". */
  /**
   * `board` and `dead` (your own cards, "Jd Td") come out of the count, as they do in a `sort`.
   */
  | {
      kind: "range";
      title: string;
      layers: RangeLayer[];
      board?: string;
      dead?: string;
      note?: Text;
    }
  /** A range as a strip from strongest to weakest, cut into parts: for shape, caps, elasticity. */
  | { kind: "spectrum"; title: string; rows: SpectrumRow[]; note?: Text }
  | { kind: "compare"; head: string[]; rows: string[][]; note?: Text }
  /** Arithmetic, a line at a time. The checker evaluates `sum` ("112 / (335 + 112)") against `is`. */
  | {
      kind: "math";
      title: string;
      lines: { say: Text; sum?: string; is?: number; unit?: "%" | "$" | ":1" | "" }[];
    }
  | { kind: "question"; question: Question }
  | { kind: "what-if"; whatIf: WhatIf }
  /** A tool on the page, already filled in. */
  | {
      kind: "tool";
      tool: "odds" | "equity" | "outs" | "spr" | "combos";
      title: string;
      preset: Record<string, string | number>;
    };

export interface RangeLayer {
  label: string;
  range: string;
  tone: "value" | "medium" | "draw" | "air" | "gone" | "accent";
}

export interface SpectrumRow {
  label: string;
  /** Shares add to 100. */
  parts: { label: string; share: number; tone: RangeLayer["tone"]; does?: string }[];
}

interface QuestionBase {
  /** Unique within its lesson or drill. */
  id: string;
  think: Think;
  concepts: ConceptId[];
  /**
   * Where in the table's hand this is asked: { street: "flop", acts: 1 }. The table stops there and
   * plays on to the next question's stop, so one line can ask about the flop, the turn and the
   * river. Stops go forward. Without it, the table as it's given. Not inside a what-if.
   */
  at?: SpotPoint;
  /** Must not give the answer away. */
  prompt: Text;
  hint?: Text;
  /** Shown after answering, right or wrong: the reasoning, leading with the fact that decides it. */
  explain: Text;
}

/** best: full marks. fine: reasonable, not the best (half). wrong: none. */
export type Verdict = "best" | "fine" | "wrong";

export type Question =
  | (QuestionBase & {
      kind: "choice";
      options: { id: string; label: Text; verdict: Verdict; why: Text }[];
    })
  /** Several may be right. */
  | (QuestionBase & {
      kind: "pick";
      options: { id: string; label: Text; right: boolean; why?: Text }[];
    })
  /**
   * Your move at the table above. `size` is a share of the pot (after calling, for a raise). Or
   * `to`: an exact total for the street in dollars, for preflop raises people think of that way.
   */
  | (QuestionBase & {
      kind: "act";
      options: {
        id: string;
        act: "fold" | "check" | "call" | "bet" | "raise" | "allin";
        size?: number;
        to?: number;
        verdict: Verdict;
        why: Text;
      }[];
    })
  /** Slide to a bet size, as a share of the pot. Bands cover the whole slider, in order. */
  | (QuestionBase & {
      kind: "size";
      from: number;
      to: number;
      bands: { upTo: number; verdict: Verdict; why: Text }[];
    })
  | (QuestionBase & {
      kind: "number";
      answer: number;
      within: number;
      unit: "%" | "$" | ":1" | "combos" | "outs" | "bb" | "";
    })
  /** Put hands (or ideas) in buckets. With `hands` the combos are counted from the notation, live cards only. */
  | (QuestionBase & {
      kind: "sort";
      buckets: { id: string; label: string }[];
      items: { id: string; label: Text; hands?: string; in: string | string[]; why?: Text }[];
    })
  /** Paint a range on the grid. In `must`: needed. In neither: free. In `not`: a mistake. */
  | (QuestionBase & {
      kind: "range";
      start?: string;
      must: string;
      not: string;
      /** Cards that can't be in it ("Jd Td Qs 9h 2c"): taken out of the count. */
      dead?: string;
    })
  /** Say it in your own words, then mark yourself against the points. */
  | (QuestionBase & { kind: "say"; model: Text; points: Text[] });

/**
 * The same spot with one thing changed. You answer the first one, then something changes and you
 * think again. Each twist changes exactly one thing from the spot it names (the one before, or the
 * first), so you can feel what that one thing does.
 */
export interface WhatIf {
  id: string;
  title: string;
  start: { table: SpotAt; question: Question };
  twists: Twist[];
  /** What the whole run taught. */
  lesson: Text;
}

export interface Twist {
  id: string;
  changes: "cards" | "depth" | "player" | "board" | "size" | "position" | "players" | "action";
  /**
   * With `changes: "action"`: not a change at all, just the same hand a street later. The player
   * says "Next street", and the run reads as a hand.
   */
  next?: true;
  /** "Now you have 6♥5♥." */
  say: Text;
  from: "start" | "last";
  table: SpotAt;
  question: Question;
  /** What moved in your thinking, and what didn't. */
  shift: Text;
}

export interface DrillItem {
  id: string;
  table?: SpotAt;
  /** One question, or several asked in turn about the same spot (early street to late). */
  questions: Question[];
  whatIf?: WhatIf;
  tags: DrillTags;
}

export interface DrillTags {
  level: 1 | 2 | 3;
  players?: PlayerType[];
  street?: "pre" | "flop" | "turn" | "river";
  depth?: "short" | "normal" | "deep";
  position?: "in" | "out" | "middle";
  pot?: "limped" | "single" | "3bet" | "4bet" | "bomb";
  multiway?: boolean;
}

export interface GlossaryEntry {
  id: ConceptId;
  term: string;
  /** One or two plain sentences. */
  short: Text;
  /** An example at the table. */
  example?: Text;
  /** Other words for the same thing, each with an id a `{link}` can use: "protection". */
  aka?: { id: ConceptId; term: string }[];
}

export type { PlayerType, Position, SpotAt, SpotPoint };

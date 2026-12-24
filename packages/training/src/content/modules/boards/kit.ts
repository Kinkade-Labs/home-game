/** Short ways to write this module's options, blocks and tags. Plain data comes out. */
import type { PlayerType, SpotAt } from "../../../spot/types";
import type { Block, DrillItem, DrillTags, Question, Text, Think } from "../../types";

type Act = "fold" | "check" | "call" | "bet" | "raise" | "allin";
type Verdict = "best" | "fine" | "wrong";

const option = (verdict: Verdict) => (id: string, label: Text, why: Text) => ({
  id,
  label,
  verdict,
  why,
});
export const best = option("best");
export const fine = option("fine");
export const wrong = option("wrong");

/** A move, with a share of the pot when it's a bet or a raise. */
export const move = (id: string, act: Act, verdict: Verdict, why: Text, size?: number) =>
  size === undefined ? { id, act, verdict, why } : { id, act, size, verdict, why };

export const yes = (id: string, label: Text, why?: Text) =>
  why === undefined ? { id, label, right: true } : { id, label, right: true, why };
export const no = (id: string, label: Text, why: Text) => ({ id, label, right: false, why });

export const text = (words: Text): Block => ({ kind: "text", text: words });
export const ask = (question: Question): Block => ({ kind: "question", question });
export const key = (title: string, words: Text): Block => ({
  kind: "callout",
  tone: "key",
  title,
  text: words,
});
export const trap = (title: string, words: Text): Block => ({
  kind: "callout",
  tone: "trap",
  title,
  text: words,
});
export const atTheTable = (title: string, words: Text): Block => ({
  kind: "callout",
  tone: "table",
  title,
  text: words,
});
export const thinking = (...lines: [Think, Text][]): Block => ({
  kind: "thinking",
  lines: lines.map(([think, words]) => ({ think, text: words })),
});

/** Tags for the usual pot here: one raise, two people, normal stacks unless it says. */
export const tags = (
  level: 1 | 2 | 3,
  street: "flop" | "turn" | "river",
  position: "in" | "out" | "middle",
  player: PlayerType,
  more: Partial<DrillTags> = {},
): DrillTags => ({
  level,
  street,
  position,
  players: [player],
  pot: "single",
  multiway: false,
  ...more,
});

export const drill = (
  id: string,
  table: SpotAt | undefined,
  about: DrillTags,
  ...questions: Question[]
): DrillItem => (table ? { id, table, tags: about, questions } : { id, tags: about, questions });

/** The flop, checked to you. */
export const FLOP = { street: "flop", acts: 1 } as const;
/**
 * Your flop bet is in and they're about to call it. Stopped before the call and not after, because
 * a call that closes the street brings the turn card with it. The words say they called.
 */
export const CALLED = { street: "flop", acts: 2 } as const;
export const TURN = { street: "turn", acts: 1 } as const;

/**
 * The draw bar's logic (Celestial's draw round, and any draw game): tap your cards to mark the
 * ones to throw away, up to `maxDiscard`; one button names itself ("Stand pat", "Draw 1",
 * "Draw 3") and sends the draw. When the replacement comes face up, Keep or Reject.
 * Pure, so it's tested on its own (draw.test.ts).
 */
import type { Action, Card, Options } from "@home-game/dealer";

export type DrawOptions = Extract<Options, { kind: "draw" }>;

/** Marks or unmarks a card; past the cap, a new mark is ignored. Keeps your cards' order. */
export function toggleMark(marked: Card[], card: Card, hand: Card[], maxDiscard: number): Card[] {
  if (marked.includes(card)) return marked.filter((c) => c !== card);
  if (marked.length >= maxDiscard || !hand.includes(card)) return marked;
  return hand.filter((c) => c === card || marked.includes(c));
}

export interface DrawFace {
  verb: string;
  action: Action;
  /** What happens next, under the button. */
  note: string;
}

/**
 * The button. In a game where one card thrown comes back face up (Celestial), it says so.
 * `faceUpSingle`: whether this draw deals a single replacement face up.
 */
export function drawFace(marked: Card[], options: DrawOptions, faceUpSingle: boolean): DrawFace {
  const discard = marked.slice(0, options.maxDiscard);
  if (discard.length === 0) {
    return {
      verb: "Stand pat",
      action: { type: "draw", discard: [] },
      note: `Tap the cards to throw away, up to ${options.maxDiscard}`,
    };
  }
  return {
    verb: `Draw ${discard.length}`,
    action: { type: "draw", discard },
    note:
      faceUpSingle && discard.length === 1
        ? "One card: its replacement comes face up, to keep or reject"
        : `${discard.length} new card${discard.length === 1 ? "" : "s"}, face down`,
  };
}

/** Keep or reject the face-up replacement. */
export const KEEP: Action = { type: "keep" };
export const REJECT: Action = { type: "reject" };

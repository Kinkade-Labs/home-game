/**
 * PRACTICE ONLY: bots for the practice table. A bot decides from its own view of the hand
 * (`handView(state, bot)`), the same view a person gets: its own cards and what's public. It
 * never sees anyone else's cards.
 */
import { rankOf } from "../cards";
import type { Action } from "../hand";
import { type Random, randomBelow } from "../shuffle";
import type { HandView } from "../view";

/** How a bot plays when its script runs out. */
export type BotStyle = "loose" | "fold-to-bets" | "check-call";

export interface Bot {
  id: string;
  name: string;
  avatar: string;
  style: BotStyle;
}

/** The practice table's bots. Ids can't be usernames (they have a colon). */
export const BOTS: Bot[] = [
  { id: "bot:ace", name: "Ace", avatar: "robot", style: "loose" },
  { id: "bot:brick", name: "Brick", avatar: "octopus", style: "loose" },
  { id: "bot:chip", name: "Chip", avatar: "fox", style: "loose" },
  { id: "bot:dice", name: "Dice", avatar: "alien", style: "loose" },
  { id: "bot:gus", name: "Gus", avatar: "fish", style: "loose" },
  { id: "bot:nuts", name: "Nuts", avatar: "cowboy", style: "loose" },
  { id: "bot:river", name: "River", avatar: "ghost", style: "loose" },
  { id: "bot:tilt", name: "Tilt", avatar: "tophat", style: "loose" },
  { id: "bot:dot", name: "Dot", avatar: "shark", style: "loose" },
];

export const isBot = (player: string) => player.startsWith("bot:");

/** A bot's move, from its own view. */
export function botAction(view: HandView, style: BotStyle, random: Random): Action | null {
  const opts = view.options;
  if (!opts) return null;
  const roll = randomBelow(random, 100);
  // Destino: turn the next card over.
  if (opts.kind === "flip") return { type: "flip" };
  // Stud's low card: a loose bot completes now and then.
  if (opts.kind === "bring-in") {
    return style === "loose" && opts.canComplete && roll < 25
      ? { type: "bet", to: opts.completeTo }
      : { type: "bring-in" };
  }
  if (opts.kind === "draw") {
    const mine = view.you?.cards ?? [];
    if (opts.pendingFaceUp)
      return rankOf(opts.pendingFaceUp) >= 10 ? { type: "keep" } : { type: "reject" };
    if (view.game === "27td") {
      // Lowball: throw away pairs and anything above a nine.
      const seen = new Set<number>();
      const discard = mine.filter((c) => {
        const r = rankOf(c);
        const out = r > 9 || seen.has(r);
        seen.add(r);
        return out;
      });
      return { type: "draw", discard: discard.slice(0, opts.maxDiscard) };
    }
    if (roll < 50 || mine.length === 0) return { type: "draw", discard: [] };
    const lowest = [...mine].sort((a, b) => rankOf(a) - rankOf(b));
    const count = Math.min(opts.maxDiscard, roll < 80 ? 1 : 2);
    return { type: "draw", discard: lowest.slice(0, count) };
  }
  // A loose bot straddles now and then; the others never do.
  if (opts.kind === "straddle") {
    return style === "loose" && roll < 25 ? { type: "straddle" } : { type: "no-straddle" };
  }
  const facing = !opts.canCheck;
  if (style === "fold-to-bets") return facing ? { type: "fold" } : { type: "check" };
  if (style === "check-call") return facing ? { type: "call" } : { type: "check" };
  if (facing) {
    if (roll < 20) return { type: "fold" };
    if (roll < 88 || !opts.canRaise) return { type: "call" };
    return { type: "raise", to: opts.minTo };
  }
  if (roll < 75 || !opts.canRaise) return { type: "check" };
  const pot = view.potTotal;
  const to = Math.min(opts.maxTo, Math.max(opts.minTo, Math.round(pot / 2 / 100) * 100));
  return { type: opts.opening ? "bet" : "raise", to };
}

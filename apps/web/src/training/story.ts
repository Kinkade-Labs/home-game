/** Working with a played spot: where to pause in it, how much two share, and what a what-if changed. */
import type { Twist } from "@home-game/training";
import { PLAYERS } from "@home-game/training/players";
import { money, type PlayedSpot, type SpotFrame } from "./kit/spot";
import { sizeText } from "./words";

/** The frames worth stopping at going through by hand: the deal, each written act and the decision. */
export function stopsOf(frames: SpotFrame[]): number[] {
  const last = frames.length - 1;
  return frames.flatMap((f, i) =>
    i === Math.min(1, last) || i === last || (i > 1 && !f.auto) ? [i] : [],
  );
}

const seatsKey = (p: PlayedSpot) =>
  JSON.stringify([
    p.heroCards,
    p.frames[0]?.view.seats.map((s) => [s?.player, s?.stack]),
    p.spot.blinds,
    Object.values(p.players).map((x) => [x.position, x.type]),
  ]);

/** The last frame `next` shares with `before`: a spot carrying on needn't be played from the deal. */
export function sharedFrame(before: PlayedSpot | null, next: PlayedSpot): number {
  if (!before || seatsKey(before) !== seatsKey(next)) return 0;
  let at = 0;
  for (let i = 1; i < next.frames.length; i++) {
    const a = before.frames[i];
    const b = next.frames[i];
    if (!a || !b || a.text !== b.text) break;
    if (a.view.hand?.boards[0]?.join() !== b.view.hand?.boards[0]?.join()) break;
    at = i;
  }
  return at;
}

/** How long a frame holds, playing through. Folds nobody wrote down fly by. */
export function holdFor(frame: SpotFrame, next: SpotFrame | undefined): number {
  if (frame.auto && next?.auto) return 110;
  const cards = frame.events.some((e) => e.type === "board");
  const deal = frame.events.some((e) => e.type === "hand-start");
  return deal ? 900 : cards ? 1500 : frame.auto ? 260 : 820;
}

const NEXT_CARD = { pre: "flop", flop: "turn", turn: "river", river: "cards" };

/** Under the table at the decision: "You: $15 to call, $45 in the middle". */
export function decisionText(p: PlayedSpot): string {
  if (p.closed) return `${money(p.pot)} in the middle, waiting on the ${NEXT_CARD[p.street]}`;
  const who = p.heroToAct ? "You" : p.toAct;
  if (p.toCall > 0) return `${who}: ${money(p.toCall)} to call, ${money(p.pot)} in the middle`;
  return p.heroToAct ? "Your move" : `${p.toAct} to act`;
}

export type Moved = Twist["changes"];

/** Over what changed, before and after. */
export const MOVED: Record<Moved, string> = {
  cards: "Only your cards",
  depth: "Only the stacks",
  player: "Only the player",
  board: "Only the board",
  size: "Only the bet",
  position: "Only your seat",
  players: "Only who's in",
  action: "Only the action",
};

export interface Change {
  moved: Moved;
  /** Before and after, drawn: cards are `Text` ("[Ac Td]"). */
  from: string;
  to: string;
  /** What to light up on the table, as a selector within it. */
  spots: string[];
}

const cardsText = (cards: readonly string[]) =>
  cards.length ? `[${cards.join(" ")}]` : "no cards";
const lastBet = (p: PlayedSpot) =>
  [...p.frames].reverse().find((f) => f.act && ["bet", "raise", "allin"].includes(f.act.verb));

/** The one thing a twist changed, worked out from the two spots, for the callout and the table. */
export function changeOf(before: PlayedSpot, after: PlayedSpot, moved: Moved): Change {
  const seat = (id: string) => (id === "you" ? ".me .plate" : `.seat[data-p="${id}"]`);
  switch (moved) {
    case "cards":
      return {
        moved,
        from: cardsText(before.heroCards),
        to: cardsText(after.heroCards),
        spots: [".me .hole"],
      };
    case "board": {
      const changed = after.board.flatMap((c, i) => (before.board[i] === c ? [] : [i]));
      const pick = (p: PlayedSpot) => changed.flatMap((i) => (p.board[i] ? [p.board[i]] : []));
      return {
        moved,
        from: cardsText(changed.length ? pick(before) : before.board),
        to: cardsText(changed.length ? pick(after) : after.board),
        spots: changed.map((i) => `.board .pc:nth-child(${i + 1})`),
      };
    }
    case "depth": {
      const deep = (p: PlayedSpot) => p.frames[0]?.view.seats.map((s) => s?.stack ?? 0) ?? [];
      const a = deep(before);
      const b = deep(after);
      const ids = after.frames[0]?.view.seats.flatMap((s, i) =>
        s && a[i] !== b[i] ? [s.player] : [],
      );
      return {
        moved,
        from: `${money(before.effective)} to play for`,
        to: `${money(after.effective)} to play for`,
        spots: (ids ?? []).map((id) => (id === "you" ? ".me .plate .fig" : `${seat(id)} .stk`)),
      };
    }
    case "player": {
      const id = Object.keys(after.players).find(
        (k) =>
          after.players[k]?.type !== before.players[k]?.type ||
          after.players[k]?.notes !== before.players[k]?.notes ||
          after.players[k]?.tendencies.join() !== before.players[k]?.tendencies.join(),
      );
      const name = (p: PlayedSpot) => {
        const x = id ? p.players[id] : undefined;
        if (!x) return "Nobody in particular";
        return x.type === "unknown"
          ? `${x.position}: someone new`
          : `${x.position}: ${PLAYERS[x.type].name}`;
      };
      return { moved, from: name(before), to: name(after), spots: id ? [seat(id)] : [] };
    }
    case "size": {
      const a = lastBet(before);
      const b = lastBet(after);
      return {
        moved,
        from: a ? sizeText(a.text) : "no bet",
        to: b ? sizeText(b.text) : "no bet",
        spots: [".bet:not(.off)"],
      };
    }
    case "position":
      return {
        moved,
        from: `You're ${before.spot.hero}`,
        to: `You're ${after.spot.hero}`,
        spots: [".me .plate", ".dbtn"],
      };
    case "players":
      return {
        moved,
        from: `${before.live.length} in the pot`,
        to: `${after.live.length} in the pot`,
        spots: after.live
          .filter((p) => !before.live.includes(p))
          .map((p) => seat(p === after.spot.hero ? "you" : `seat:${p}`)),
      };
    case "action": {
      const line = (p: PlayedSpot) =>
        p.history.at(-1)?.lines.slice(0, -1).map(sizeText).join(", ") || "first to act";
      return { moved, from: line(before), to: line(after), spots: [".bet:not(.off)"] };
    }
  }
}

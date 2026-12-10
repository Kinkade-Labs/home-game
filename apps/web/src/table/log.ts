/**
 * The game log, grouped as 2G's log sheet shows it: newest hand first; inside a hand its streets
 * in order, each a row of actions; and "Between hands" for what happened between them (sitting
 * down, rebuys, side-game payouts, picks).
 *
 * The only cards it carries are the ones the log carries (boards, shown hands, face-up cards) and
 * your own, from `mine` (your private record, which only you are sent), placed where you were dealt.
 */
import { GAME_TYPES, type LogEvent, type PrivateEvent } from "@home-game/dealer";
import type { LogEntry } from "@home-game/protocol";

export type Item =
  | { kind: "event"; entry: LogEntry }
  /** Your own cards, from your private record. */
  | { kind: "mine"; event: PrivateEvent };

export interface Row {
  label: string;
  items: Item[];
}

export interface HandGroup {
  kind: "hand";
  hand: number;
  game: string;
  modifiers: string[];
  /** One board, or two (a double-board bomb pot). */
  boards: number;
  /** Ran twice: the second board is the second run. */
  runs: 1 | 2;
  rows: Row[];
  /** Other things during the hand (a rat, someone sitting down). */
  events: LogEntry[];
  ended: boolean;
}

export interface BetweenGroup {
  kind: "between";
  events: LogEntry[];
}

export type Group = HandGroup | BetweenGroup;

/** Events that belong in a hand's rows of actions. */
const ACTIONS = new Set<LogEvent["type"]>([
  "post",
  "deal",
  "fold",
  "check",
  "call",
  "bet",
  "raise",
  "board",
  "draw",
  "face-up",
  "keep",
  "reject",
  "reshuffle",
  "return",
  "show",
  "muck",
  "award",
  "timeout",
  "run-twice-ask",
  "run-twice-answer",
  "runs",
  "no-straddle",
]);

/** After a hand ends: showing (by choice) and what the pots paid still belong to it. */
const AFTER = new Set<LogEvent["type"]>(["show", "muck", "award", "return"]);

/** Groups the log, oldest first. `logView` reverses it for the sheet. */
export function groupLog(
  entries: LogEntry[],
  you: string | null,
  mine: Record<number, PrivateEvent[]>,
): Group[] {
  const groups: Group[] = [];
  let hand: HandGroup | null = null;
  let between: BetweenGroup | null = null;
  let drewIndex = 0;

  const row = (h: HandGroup) => h.rows[h.rows.length - 1] as Row;
  const toBetween = (entry: LogEntry) => {
    if (!between) {
      between = { kind: "between", events: [] };
      groups.push(between);
    }
    between.events.push(entry);
  };

  for (const [index, entry] of entries.entries()) {
    const e = entry.event;
    if (e.type === "hand-start") {
      const antes = e.modifiers.includes("bomb-pot") || GAME_TYPES[e.game]?.forced === "antes";
      hand = {
        kind: "hand",
        hand: e.hand,
        game: e.game,
        modifiers: e.modifiers,
        boards: e.boards,
        runs: 1,
        rows: [{ label: antes ? "Antes" : "", items: [] }],
        events: [],
        ended: false,
      };
      groups.push(hand);
      between = null;
      drewIndex = 0;
      continue;
    }
    if (!hand) {
      toBetween(entry);
      continue;
    }
    if (e.type === "hand-end") {
      hand.ended = true;
      continue;
    }
    if (hand.ended) {
      if (AFTER.has(e.type) && !between) row(hand).items.push({ kind: "event", entry });
      else toBetween(entry);
      continue;
    }
    if (e.type === "runs") hand.runs = e.runs;
    if (e.type === "street") {
      const r = row(hand);
      if (!r.label) r.label = e.street;
      else if (r.label !== e.street) hand.rows.push({ label: e.street, items: [] });
      continue;
    }
    if (e.type === "board") {
      const r = row(hand);
      if (r.label === e.street) r.items.push({ kind: "event", entry });
      else if (!r.label && !r.items.some((i) => i.kind === "event")) {
        r.label = e.street;
        r.items.push({ kind: "event", entry });
      } else hand.rows.push({ label: e.street, items: [{ kind: "event", entry }] });
      continue;
    }
    if (ACTIONS.has(e.type)) {
      const r = row(hand);
      if (e.type === "deal") {
        // Only your own deal shows: as your cards.
        if (e.player === you) {
          const hole = (mine[hand.hand] ?? []).find((m) => m.type === "hole");
          if (hole) r.items.push({ kind: "mine", event: hole });
        }
        continue;
      }
      r.items.push({ kind: "event", entry });
      // What you drew, from your own record: after your draw (unless its one replacement came
      // face up, which the log shows itself), or after you rejected a face-up card.
      const next = entries[index + 1]?.event;
      const faceUpNext = next?.type === "face-up" && next.player === you;
      if (
        (e.type === "draw" && e.player === you && e.count > 0 && !faceUpNext) ||
        (e.type === "reject" && e.player === you)
      ) {
        const drew = (mine[hand.hand] ?? []).filter((m) => m.type === "drew")[drewIndex++];
        if (drew) r.items.push({ kind: "mine", event: drew });
      }
      continue;
    }
    hand.events.push(entry);
  }
  // Rows before the first street named (a game whose first round isn't called anything).
  for (const g of groups) {
    if (g.kind !== "hand") continue;
    const first = g.rows[0];
    if (first && !first.label) first.label = "Preflop";
  }
  return groups;
}

/** Newest first, as the sheet shows it. Empty rows dropped. */
export function logView(
  entries: LogEntry[],
  you: string | null,
  mine: Record<number, PrivateEvent[]>,
): Group[] {
  return groupLog(entries, you, mine)
    .map((g) => (g.kind === "hand" ? { ...g, rows: g.rows.filter((r) => r.items.length) } : g))
    .filter((g) => (g.kind === "hand" ? true : g.events.length > 0))
    .reverse();
}

/**
 * The game log, grouped as 2G's log sheet shows it: newest hand first; inside a hand its streets
 * in order, each a row of actions; and "Between hands" for what happened between them (sitting
 * down, rebuys, side-game payouts, picks).
 *
 * The only cards it carries are the ones the log carries (boards, shown hands, face-up cards, stud's
 * up cards and Destino's turned cards) and your own, from `mine` (your private record, which only
 * you are sent), placed where you were dealt.
 *
 * Stud deals each street's cards before the street is named: a burst of cards (`deal`, `up`)
 * opens the next street's row, and its `street` event names it. Your stud down cards are the ones
 * each `hole` whisper adds that never went up. ¡Destino!'s face-down cards stay out of the log,
 * yours too: only what's turned over shows.
 */
import { DESTINO, GAME_TYPES, type LogEvent, type PrivateEvent } from "@home-game/dealer";
import type { LogEntry } from "@home-game/protocol";

export type Item =
  /** `complete`: stud's completion, a bet over the bring-in ("completes to $2"). */
  | { kind: "event"; entry: LogEntry; complete?: boolean }
  /** Your own cards, from your private record (`down`: stud's cards dealt face down). */
  | { kind: "mine"; event: PrivateEvent; down?: boolean };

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
  "up",
  "lead",
  "out",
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
  // Stud: how many times you've been dealt down cards this hand, the streets named so far, whether
  // the bring-in has been completed, and the row a burst of dealt cards opened.
  let yourDeals = 0;
  let streets = 0;
  let completed = false;
  let burst: Row | null = null;
  let stud = false;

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
        // ¡Destino!'s stake goes in like an ante: "In".
        rows: [{ label: e.game === DESTINO.id ? "In" : antes ? "Antes" : "", items: [] }],
        events: [],
        ended: false,
      };
      groups.push(hand);
      between = null;
      drewIndex = 0;
      yourDeals = 0;
      streets = 0;
      completed = false;
      burst = null;
      stud = GAME_TYPES[e.game]?.steps.some((st) => st.kind === "deal") ?? false;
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
    if (e.type === "rabbit") {
      hand.rows.push({ label: "Rabbit", items: [{ kind: "event", entry }] });
      continue;
    }
    if (hand.ended) {
      if (AFTER.has(e.type) && !between) {
        if (row(hand).label === "Rabbit") hand.rows.push({ label: "Show", items: [] });
        row(hand).items.push({ kind: "event", entry });
      } else toBetween(entry);
      continue;
    }
    if (e.type === "runs") hand.runs = e.runs;
    // Stud: a street's cards come before its name. The first of them opens the street's row.
    const dealing = e.type === "deal" || e.type === "up";
    if (stud && dealing && !burst) {
      const r = row(hand);
      if (r.label || r.items.length) hand.rows.push({ label: "", items: [] });
      burst = row(hand);
    } else if (!dealing && (e.type === "street" || (ACTIONS.has(e.type) && e.type !== "board")))
      burst = null;
    if (e.type === "street") {
      streets += 1;
      const r = row(hand);
      if (!r.label) r.label = e.street;
      else if (r.label !== e.street) hand.rows.push({ label: e.street, items: [] });
      continue;
    }
    if (e.type === "board") {
      const r = row(hand);
      if (r.label === e.street) r.items.push({ kind: "event", entry });
      else if (!r.label && (r === burst || !r.items.some((i) => i.kind === "event"))) {
        r.label = e.street;
        r.items.push({ kind: "event", entry });
      } else hand.rows.push({ label: e.street, items: [{ kind: "event", entry }] });
      continue;
    }
    if (ACTIONS.has(e.type)) {
      const r = row(hand);
      if (e.type === "deal") {
        // Only your own deal shows: as your cards (in stud, the ones dealt down this street).
        if (e.player === you && hand.game !== DESTINO.id) {
          const mineCards = yourCards(entries, index, hand, you, mine, yourDeals++, stud);
          if (mineCards) r.items.push(mineCards);
        }
        continue;
      }
      // Stud's first bet on 3rd street completes the bring-in.
      const complete = stud && e.type === "bet" && streets === 1 && !completed;
      if (complete) completed = true;
      r.items.push(complete ? { kind: "event", entry, complete } : { kind: "event", entry });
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

/**
 * Your cards for your `n`th deal of the hand: the `n`th `hole` whisper. In stud only what it adds
 * that never went up (your down cards); elsewhere the whole hand as dealt.
 */
function yourCards(
  entries: LogEntry[],
  index: number,
  hand: HandGroup,
  you: string,
  mine: Record<number, PrivateEvent[]>,
  n: number,
  stud: boolean,
): Item | null {
  const holes = (mine[hand.hand] ?? []).filter((m) => m.type === "hole");
  const hole = holes[n];
  if (!hole) return null;
  if (!stud) return { kind: "mine", event: hole };
  // Up cards dealt to you anywhere in this hand (they're public; the rest stayed down).
  const ups = new Set<string>();
  let from = index;
  while (from > 0 && entries[from]?.event.type !== "hand-start") from--;
  for (const x of entries.slice(from + 1)) {
    if (x.event.type === "hand-end" || x.event.type === "hand-start") break;
    if (x.event.type === "up" && x.event.player === you) for (const c of x.event.cards) ups.add(c);
  }
  const before = new Set(holes[n - 1]?.cards ?? []);
  const down = hole.cards.filter((c) => !before.has(c) && !ups.has(c));
  return down.length
    ? { kind: "mine", event: { type: "hole", hand: hole.hand, cards: down }, down: true }
    : null;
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

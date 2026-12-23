import {
  type Card,
  GAME_TYPES,
  type HandView,
  type LogEvent,
  showingName,
} from "@home-game/dealer";

type Award = Extract<LogEvent, { type: "award" }>;

export const awardKey = (a: Award) => `${a.board}:${a.pot}:${a.way}`;

// The dealer emits each pot in scoring order (Omaha before own five). Play one board at a time.
export const orderedAwards = (awards: Award[]) =>
  awards.sort(
    (a, b) =>
      a.board - b.board || a.pot - b.pot || Number(a.way === "own") - Number(b.way === "own"),
  );

function values(hand: HandView, cards: Card[], board: number) {
  return (GAME_TYPES[hand.game]?.ways ?? []).map((way) => ({
    way: way.id,
    value: way.best(cards, hand.boards[board] ?? []),
  }));
}

function partialName(hand: HandView, cards: Card[], board: Card[]) {
  return cards.length + board.length < 5 && (hand.game === "stud" || hand.game === "nlhe")
    ? showingName([...cards, ...board])
    : "";
}

function boardLabel(hand: HandView, board: number) {
  return hand.boards.length > 1 ? `${hand.runs === 2 ? "Run" : "Board"} ${board + 1}` : "";
}

/** For the viewer only. Before five cards, Hold'em and stud can already have pairs or trips. */
export function strength(hand: HandView) {
  const cards = hand.you?.cards;
  if (!cards?.length || hand.phase === "done" || hand.flip) return "";
  return (hand.boards.length ? hand.boards : [[]])
    .flatMap((board, i) => {
      const parts = values(hand, cards, i);
      if (parts.length > 1) {
        return parts.flatMap(({ way, value }) =>
          value && (way !== "own" || i === 0)
            ? [
                `${way === "own" ? "Hand" : boardLabel(hand, i) || "Board"}: ${value.name.split(",")[0]}`,
              ]
            : [],
        );
      }
      const name = parts[0]?.value?.name ?? partialName(hand, cards, board);
      return name
        ? [boardLabel(hand, i) ? `${boardLabel(hand, i)}: ${name.split(",")[0]}` : name]
        : [];
    })
    .join(" · ");
}

export interface Result {
  step: string;
  player: string;
  amount: number;
  label: string;
  name: string;
  board: number;
  cards: Card[];
}

/** Awards decide the winners, including odd chips and side pots. Only shown cards can explain them. */
export function results(hand: HandView | null, log: readonly { event: LogEvent }[]): Result[] {
  if (hand?.phase !== "done" || hand.flip) return [];
  const awards: Award[] = [];
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i]?.event;
    if (e?.type === "hand-start") {
      if (e.hand !== hand.number) return [];
      break;
    }
    if (e?.type === "award") awards.push(e);
  }
  const sides = awards.some((a) => a.pot > 0);
  return orderedAwards(awards.reverse()).map((a) => {
    const seat = hand.seats.find((s) => s.id === a.player);
    // One card shown of several says nothing about the hand.
    const shown = seat && (seat.shown?.length ?? 0) >= seat.cardCount ? seat.shown : null;
    const parts = shown ? values(hand, shown, a.board) : [];
    const made = a.way === "uncontested" ? parts : parts.filter((p) => p.way === a.way);
    const split = awards.some(
      (b) => b.player !== a.player && b.pot === a.pot && b.board === a.board && b.way === a.way,
    );
    const label = [
      sides && (a.pot ? `Side pot ${a.pot}` : "Main pot"),
      boardLabel(hand, a.board),
      hand.game === "celestial" &&
        a.way !== "uncontested" &&
        (a.way === "own" ? "Hand half" : "Board half · Omaha"),
      split && "Split",
    ]
      .filter(Boolean)
      .join(" · ");
    const partial = shown ? partialName(hand, shown, hand.boards[a.board] ?? []) : "";
    return {
      step: awardKey(a),
      player: a.player,
      board: a.board,
      amount: a.amount,
      label,
      name:
        made
          .flatMap(({ value, way }) =>
            value
              ? [(made.length > 1 ? (way === "own" ? "Hand: " : "Board: ") : "") + value.name]
              : [],
          )
          .join(" · ") || partial,
      cards: made.length === 1 ? (made[0]?.value?.cards ?? []) : [],
    };
  });
}

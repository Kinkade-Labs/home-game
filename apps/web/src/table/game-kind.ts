/**
 * Which table a game is played at: a board game (Hold'em, PLO, Celestial) on the oval with the
 * board in the middle; seven-card stud (3A) with each seat's cards in a row and the street in the
 * middle; a draw game (2-7 triple draw, 4A) with the round's track in the middle and draw counts
 * at the seats; or ¡Destino! (5A), lanes of cards instead of the oval.
 */
import { GAME_TYPES, type GameType } from "@home-game/dealer";

export type GameKind = "board" | "stud" | "draw" | "destino";

export function gameKind(id: string | null | undefined): GameKind {
  const g = id ? GAME_TYPES[id] : undefined;
  if (!g) return "board";
  if (g.special) return "destino";
  if (g.actsFirst === "stud") return "stud";
  if (!g.steps.some((s) => s.kind === "deal-board")) return "draw";
  return "board";
}

/** Stud's streets ("3rd street" … "7th street"): the streets its cards are dealt on. */
export function studStreets(game: GameType | undefined): string[] {
  return (game?.steps ?? []).flatMap((s) => (s.kind === "deal" ? [s.street] : []));
}

/** The fixed-limit size of a street's betting round: "small" or "big" (null: no such round). */
export function streetBet(game: GameType | undefined, street: string): "small" | "big" | null {
  const step = game?.steps.find((s) => s.kind === "bet" && s.street === street);
  return step?.kind === "bet" ? (step.size ?? "small") : null;
}

/**
 * A draw game's rounds, betting and drawing in turn, for the track in the middle (4A): each with
 * its street and whether it's a draw (numbered: "Draw 1 of 3").
 */
export function drawRounds(game: GameType | undefined): { street: string; draw: number | null }[] {
  let draws = 0;
  const out: { street: string; draw: number | null }[] = [];
  for (const s of game?.steps ?? []) {
    if (s.kind === "bet") out.push({ street: s.street, draw: null });
    else if (s.kind === "draw") out.push({ street: s.street, draw: ++draws });
  }
  return out;
}

/** The hand's 2-7 low, as 4A names it: "7-5-4-3-2" (high card first), or "" with fewer than five. */
export function lowName(cards: string[]): string {
  const order = "23456789TJQKA";
  return [...cards]
    .sort((a, b) => order.indexOf(b[0] as string) - order.indexOf(a[0] as string))
    .map((c) => (c[0] === "T" ? "10" : c[0]))
    .join("-");
}

/** Small wording shared by the screens. */
import type { Position, Think } from "@home-game/training";

export const THINKS: { id: Think; name: string; asks: string }[] = [
  { id: "read", name: "Read", asks: "What can they have?" },
  { id: "goal", name: "Goal", asks: "What am I trying to do?" },
  { id: "predict", name: "Predict", asks: "What happens if I do each thing?" },
  { id: "choose", name: "Choose", asks: "So what's my play?" },
];

/** "BB bets $15 (half pot)" as "BB bets $15, half pot". */
export const sizeText = (line: string) => line.replace(/ \(([^)]+)\)/, ", $1");

export const SEAT_WORDS: Record<Position, string> = {
  UTG: "Under the gun",
  UTG1: "Under the gun plus one",
  UTG2: "Under the gun plus two",
  MP: "Middle position",
  LJ: "Lojack",
  HJ: "Hijack",
  CO: "Cutoff",
  BTN: "Button",
  SB: "Small blind",
  BB: "Big blind",
};

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const percent = (share: number) => `${Math.round(share * 100)}%`;

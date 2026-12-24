/** Seats: what they're called at each table size, and who acts when. */
import type { Position } from "./types";

/** Clockwise from the button's seat to the last seat to act before it, at the most seats. */
const BY_SIZE: Record<number, Position[]> = {
  // Heads-up the button posts the small blind.
  2: ["BTN", "BB"],
  3: ["BTN", "SB", "BB"],
  4: ["BTN", "SB", "BB", "CO"],
  5: ["BTN", "SB", "BB", "HJ", "CO"],
  6: ["BTN", "SB", "BB", "UTG", "HJ", "CO"],
  7: ["BTN", "SB", "BB", "UTG", "LJ", "HJ", "CO"],
  8: ["BTN", "SB", "BB", "UTG", "UTG1", "LJ", "HJ", "CO"],
  9: ["BTN", "SB", "BB", "UTG", "UTG1", "MP", "LJ", "HJ", "CO"],
};

/** After the flop the first seat left of the button acts first and the button last. */
const POSTFLOP: Position[] = ["SB", "BB", "UTG", "UTG1", "UTG2", "MP", "LJ", "HJ", "CO", "BTN"];

export const POSITION_NAMES: Record<Position, string> = {
  UTG: "under the gun",
  UTG1: "under the gun plus one",
  UTG2: "under the gun plus two",
  MP: "middle position",
  LJ: "lojack",
  HJ: "hijack",
  CO: "cutoff",
  BTN: "button",
  SB: "small blind",
  BB: "big blind",
};

/** The seats at a table of `players`, clockwise, the button first. */
export function seatsFor(players: number): Position[] {
  const seats = BY_SIZE[players];
  if (!seats) throw new Error(`A table has 2 to 9 players, not ${players}`);
  return [...seats];
}

/** Everyone in the order they act before the flop: left of the big blind first, big blind last. */
export function preflopOrder(players: number): Position[] {
  const seats = seatsFor(players);
  const first = seats.indexOf("BB") + 1;
  return [...seats.slice(first), ...seats.slice(0, first)];
}

/** Everyone in the order they act after the flop, the button last. */
export function postflopOrder(players: number): Position[] {
  const seats = seatsFor(players);
  return POSTFLOP.filter((p) => seats.includes(p));
}

export const firstToActPreflop = (players: number): Position =>
  preflopOrder(players)[0] as Position;
export const firstToActPostflop = (players: number): Position =>
  postflopOrder(players)[0] as Position;

/** Who posts: heads-up the button is the small blind. */
export function blindsAt(players: number): { small: Position; big: Position } {
  return { small: players === 2 ? "BTN" : "SB", big: "BB" };
}

/** Whether `a` acts after `b` on the flop, turn and river. */
export function inPosition(a: Position, b: Position): boolean {
  return POSTFLOP.indexOf(a) > POSTFLOP.indexOf(b);
}

export function isPosition(value: string): value is Position {
  return (POSTFLOP as string[]).includes(value);
}

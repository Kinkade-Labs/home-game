/** Reads a spot's line: "HJ raise 10, BB call" into acts. Says what's wrong when it can't. */
import { isPosition } from "./positions";
import type { Position, Spot, SpotLine } from "./types";

export type Street = "pre" | "flop" | "turn" | "river";
export const STREETS: Street[] = ["pre", "flop", "turn", "river"];

export type ActVerb = "straddle" | "fold" | "check" | "call" | "bet" | "raise" | "allin";
const VERBS: ActVerb[] = ["straddle", "fold", "check", "call", "bet", "raise", "allin"];

/** One written act: "HJ raise 10". `amount` is their total for the street, in dollars. */
export interface SpotAct {
  position: Position;
  verb: ActVerb;
  amount?: number;
}

/** A line that couldn't happen, said so the author can fix it. */
export class SpotError extends Error {
  constructor(
    readonly spot: string,
    readonly street: Street | null,
    readonly why: string,
    readonly act?: string,
  ) {
    super(`${spot}${street ? `, ${street}` : ""}${act ? `, "${act}"` : ""}: ${why}`);
  }
}

export const actText = (a: SpotAct): string =>
  `${a.position} ${a.verb}${a.amount === undefined ? "" : ` ${a.amount}`}`;

function parseAct(text: string, spot: string, street: Street): SpotAct {
  const fail = (why: string): never => {
    throw new SpotError(spot, street, why, text);
  };
  const [position = "", verb = "", amount, ...rest] = text.split(/\s+/);
  if (!isPosition(position)) {
    return fail(`start with a seat (UTG, HJ, CO, BTN, SB, BB…), not "${position}"`);
  }
  if (!(VERBS as string[]).includes(verb)) {
    return fail(`"${verb}" isn't an act: use ${VERBS.join(", ")}`);
  }
  if (rest.length) return fail("write one act between commas, like HJ raise 10");
  const sized = verb === "bet" || verb === "raise";
  if (!sized) {
    if (amount !== undefined) return fail(`"${verb}" takes no amount`);
    return { position, verb: verb as ActVerb };
  }
  if (amount === undefined || !/^\d+(\.\d{1,2})?$/.test(amount)) {
    return fail(`"${verb}" needs their total for the street in dollars, like ${verb} 25`);
  }
  return { position, verb: verb as ActVerb, amount: Number(amount) };
}

/** The acts written for a street; none for a street that isn't there. */
export function streetActs(spot: Spot, street: Street): SpotAct[] {
  const text = street === "pre" ? spot.line.pre : spot.line[street]?.acts;
  return (text ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => parseAct(t, spot.id, street));
}

/** The cards a street is written with, as text. */
export function streetCards(line: SpotLine, street: Street): string {
  if (street === "pre") return "";
  return street === "flop" ? (line.flop?.cards ?? "") : (line[street]?.card ?? "");
}

export const hasStreet = (line: SpotLine, street: Street): boolean =>
  street === "pre" || !!line[street];

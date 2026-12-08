/** The ways a pot is won, for rules packages to list. */

import { bestDeuceSeven } from "./deuce-seven";
import { bestHigh, omahaHigh } from "./high";
import { omahaLow8 } from "./low";
import type { Way } from "./types";

/** Hold'em (and stud) high: the best five of hole and board together. */
export const HOLDEM_HIGH: Way = {
  id: "hi",
  name: "High",
  best: (hole, board) => (hole.length + board.length >= 5 ? bestHigh([...hole, ...board]) : null),
};

/** Omaha high: exactly two from the hole and three from the board. */
export const OMAHA_HIGH: Way = { id: "hi", name: "High", best: omahaHigh };

/** Omaha eight-or-better low: exactly two from the hole and three from the board. */
export const OMAHA_LOW8: Way = { id: "lo", name: "Low", best: omahaLow8 };

/** 2-7 lowball from the hole alone; the board is ignored. */
export const DEUCE_SEVEN_LOW: Way = {
  id: "lo27",
  name: "2-7 low",
  best: (hole) => (hole.length >= 5 ? bestDeuceSeven(hole) : null),
};

/** Celestial's second way: the best five-card hand from your own hand alone. */
export const OWN_FIVE_HIGH: Way = {
  id: "own",
  name: "Your own five",
  best: (hole) => (hole.length >= 5 ? bestHigh(hole) : null),
};

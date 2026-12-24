/**
 * When they bet: folding good hands to people who have it, calling people who don't, and knowing
 * which is which. Split by the street you take over on.
 */
import type { StackSetup } from "../types";
import { DEFENCE_FLOP } from "./defence-flop";
import { DEFENCE_LATE } from "./defence-late";
import { DEFENCE_PREFLOP } from "./defence-preflop";

export const DEFENCE: readonly StackSetup[] = [
  ...DEFENCE_PREFLOP,
  ...DEFENCE_FLOP,
  ...DEFENCE_LATE,
];

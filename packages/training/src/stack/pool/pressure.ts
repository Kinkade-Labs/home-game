/**
 * Thirty hands about pressure and patience: when to push, when to stop, and how to tell. In about
 * a third of them the best plan is the quiet one.
 */
import type { StackSetup } from "../types";
import { PRESSURE_FLOP } from "./pressure-flop";
import { PRESSURE_PREFLOP } from "./pressure-preflop";
import { PRESSURE_TURN } from "./pressure-turn";

export const PRESSURE: readonly StackSetup[] = [
  ...PRESSURE_PREFLOP,
  ...PRESSURE_FLOP,
  ...PRESSURE_TURN,
];

/**
 * The daily Stack Builder. The setups themselves aren't here: they hold everybody's cards, so only
 * the Worker and the scripts import them (`@home-game/training/stack/pool`), never the browser.
 */
export * from "./day";
export { coachFor, dealSetup, timesFor } from "./deal";
export { estimate, type OptionValue } from "./estimate";
export {
  type Graded,
  gradeDecision,
  gradeHand,
  highlights,
  scoreOfGrades,
} from "./grade";
export {
  diceKey,
  playDeal,
  profilesOf,
  runDeal,
  type StackDecision,
  StackMoveError,
  type StackOver,
  type StackPlay,
  type StackPlayed,
} from "./play";
export { type DaySetup, dailySetups } from "./rotation";
export * from "./types";

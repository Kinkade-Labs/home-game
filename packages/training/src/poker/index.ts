/**
 * Poker math for the training: ranges, equity, reading a hand and a board, the arithmetic, and
 * endless drills on it. Pure, and the same answer every time for the same seed. All shares, odds
 * and equities are 0..1.
 */

export { boardTexture, cardsThatChange, TYPICAL_RANGE } from "./board";
export { comboKey, toCards } from "./cards";
export { equity, equityBuckets, outsAgainst, rangeVsRange } from "./equity";
export { handScore, scoreCategory } from "./evaluator";
export * from "./generate";
export * from "./math";
export {
  countCombos,
  HAND_NAMES,
  handName,
  liveCombos,
  parseRange,
  rangeCells,
  rangeFromCells,
  rangeNotation,
  rangePercent,
  toRange,
} from "./ranges";
export { readHand } from "./read-hand";
export { strengthBucket } from "./strength";
export * from "./types";

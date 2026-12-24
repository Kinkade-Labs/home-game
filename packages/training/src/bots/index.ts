/** Bots that play like people at $1/$2, and what a line of theirs says about their hand. */
export type { Choice, Why } from "./choice";
export { BOT_NAMES, type BotName, type CastBot, type CastSeat, castBots } from "./names";
export {
  type DecideInput,
  decide,
  policy,
  type RangeAfterInput,
  rangeAfter,
  rangesByStreet,
  type StreetRange,
} from "./policy";
export { PREFLOP, type PreflopRanges } from "./preflop-ranges";
export { type Dials, makeProfile, type Profile, type ProfileInput } from "./profile";
export { type HoldKind, type RangeShape, rangeShape } from "./shape";
export {
  type Decision,
  decisionsOf,
  type SeatGroup,
  type Situation,
  type StreetIndex,
  situationOf,
} from "./situation";
export { thinkTime } from "./think";
export { whyLine } from "./why";

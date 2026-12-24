/**
 * The ranges this module counts from, stated once so every number in the lessons can be checked.
 * They're rounded versions of what players.ts and bots/preflop-ranges.ts say these people do.
 */

/** A nit facing a raise from the hijack: 34 combos re-raise (QQ+, AK), 84 call. */
export const NIT_CALL = "22-JJ, AJs-AQs, KQs, AQo";

/** Everything a reg on the button side doesn't fold to a middle-seat raise: 214 combos. */
export const REG_PLAYS = "22+, A2s+, KTs+, QTs+, JTs, T9s, 98s, 87s, 76s, AJo+, KQo";

/** A rec in the big blind against a raise who just calls with everything, aces included: 398 combos. */
export const REC_CALLS_ALL =
  "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 64s+, 54s, A7o+, KTo+, QTo+, JTo, T9o";

/** The module's usual rec: calls a late raise from the big blind, re-raises QQ+ and AK. 356 combos. */
export const REC_BLIND =
  "22-JJ, A2s-AQs, K7s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 64s+, 54s, A8o-AQo, KTo+, QTo+, JTo, T9o, 98o";

/** A rec who raised, got re-raised and called. Aces and kings raise again. 150 combos. */
export const REC_CALLS_THREE_BET = "44-QQ, A9s+, KTs+, QTs+, JTs, T9s, AJo+, KQo";

/** A reg in the big blind against a button raise: re-raises TT+, AQ and AK. 308 combos. */
export const REG_BLIND =
  "22-99, A2s-AJs, K8s-KQs, Q8s+, J8s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A9o-AJo, KTo-KQo, QTo+, JTo, T9o";

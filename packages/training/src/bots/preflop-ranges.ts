/**
 * What each kind of player plays before the flop, seat by seat, at a full $1/$2 table about 100
 * big blinds deep. Written out in range notation so a person can read and argue with it; the edges
 * are softened, and each player's quirks applied, in preflop.ts.
 */
import type { PlayerType } from "../spot/types";
import type { SeatGroup } from "./situation";

type BySeat = Record<SeatGroup, string>;

export interface PreflopRanges {
  /** Nobody in yet: raise it. */
  open: BySeat;
  /** Nobody in yet (or people have limped): just call. Hands also in `open` mostly raise. */
  limp: BySeat;
  /** People have limped: raise them. */
  iso: BySeat;
  /** Somebody raised: raise again. `late` is against a raise from the late seats or the blinds. */
  threeBet: { early: string; late: string };
  /** Somebody raised: call. From the blinds and in position. */
  call: { early: string; late: string; big: string };
  /** You raised and got raised. */
  fourBet: string;
  callThreeBet: string;
  /** You limped and somebody raised: how much of the limping range calls, and what raises back. */
  limpCalls: number;
  limpRaise: string;
  /** With about twenty big blinds, somebody has raised: what they push in with. */
  jam: string;
}

/**
 * Two players, so everyone's in a blind every hand: what they play at all, by how loose they are.
 * Even a nit works out that folding three in four means paying the blinds all night.
 */
export const HEADS_UP: Record<PlayerType, { raise: string; play: string }> = {
  nit: {
    raise: "22+, A5s+, K9s+, Q9s+, J9s+, T9s, A8o+, KTo+, QJo",
    play: "22+, A2s+, K4s+, Q7s+, J8s+, T8s+, 97s+, 86s+, 76s, 65s, A2o+, K8o+, Q9o+, J9o+, T9o",
  },
  reg: {
    raise:
      "22+, A2s+, K2s+, Q2s+, J2s+, T3s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K2o+, Q2o+, J5o+, T6o+, 96o+, 86o+, 75o+, 65o, 54o",
    play: "22+, A2s+, K2s+, Q2s+, J2s+, T4s+, 94s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K2o+, Q5o+, J7o+, T7o+, 97o+, 86o+, 76o",
  },
  rec: {
    raise: "44+, A7s+, K9s+, QTs+, JTs, A8o+, KTo+, QJo",
    play: "22+, A2s+, K2s+, Q2s+, J2s+, T4s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K2o+, Q5o+, J7o+, T7o+, 96o+, 86o+, 75o+, 65o",
  },
  station: {
    raise: "88+, ATs+, AJo+, KQs, KJs:0.5, KQo:0.5",
    play: "22+, A2s+, K2s+, Q2s+, J2s+, T3s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q4o+, J6o+, T7o+, 96o+, 86o+, 75o+, 65o",
  },
  whale: {
    raise: "44+, A7s+, K9s+, QTs+, JTs, A8o+, KTo+, QJo, 98s:0.4, 76s:0.4",
    play: "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 92s+, 82s+, 72s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q2o+, J3o+, T5o+, 95o+, 85o+, 74o+, 64o+, 54o",
  },
  maniac: {
    raise:
      "22+, A2s+, K2s+, Q2s+, J2s+, T4s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q4o+, J6o+, T7o+, 96o+, 86o+, 75o+, 65o",
    play: "22+, A2s+, K2s+, Q2s+, J2s+, T3s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q4o+, J6o+, T7o+, 96o+, 86o+, 75o+, 65o",
  },
  unknown: {
    raise: "33+, A5s+, K8s+, Q9s+, J9s+, T9s, A7o+, KTo+, QTo+",
    play: "22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 96s+, 85s+, 75s+, 64s+, 54s, A2o+, K5o+, Q8o+, J8o+, T8o+, 98o",
  },
};

const same = (range: string): BySeat => ({
  early: range,
  middle: range,
  late: range,
  button: range,
  small: range,
  big: range,
});

export const PREFLOP: Record<PlayerType, PreflopRanges> = {
  nit: {
    open: {
      early: "88+, 77:0.5, ATs+, KQs, KJs:0.6, AQo+, AJo:0.8, KQo:0.4",
      middle: "77+, 66:0.5, A9s+, KTs+, QJs, JTs:0.5, AJo+, ATo:0.5, KQo",
      late: "55+, A8s+, A5s, K9s+, QTs+, JTs, T9s:0.5, ATo+, KJo+, QJo:0.4",
      button: "22+, A5s+, A2s-A4s:0.4, K9s+, Q9s+, J9s+, T9s, 98s:0.5, A9o+, KTo+, QJo",
      small: "88+, ATs+, KQs, AJo+",
      big: "TT+, AQs+, AKo",
    },
    limp: {
      early: "22-99, ATs-AJs, A9s:0.5, KJs+, KTs:0.5, QJs, JTs:0.5, AJo:0.6, KQo:0.5",
      middle: "22-88, A8s-ATs, A5s, KTs-KJs, QTs+, JTs, T9s:0.5, AJo, ATo:0.5, KQo",
      late: "22-77, A2s-A9s, K9s-KTs, QTs+, J9s+, T9s, 98s, ATo, KJo, QJo:0.5",
      button: "22-66, A2s-A8s, K8s-K9s, Q9s+, J9s+, T8s+, 98s, 87s, 76s, A8o-A9o, KTo, QTo+, JTo",
      small:
        "22-77, A2s-A9s, K9s-KJs, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A9o-ATo, KTo+, QTo+, JTo",
      big: "any",
    },
    iso: {
      early: "77+, ATs+, KQs, KJs:0.4, AJo+, KQo:0.4",
      middle: "77+, 66:0.5, A9s+, KTs+, QJs:0.6, AJo+, ATo:0.5, KQo",
      late: "66+, 55:0.5, A8s+, KTs+, QTs+, JTs:0.6, ATo+, KJo+",
      button: "55+, A7s+, A5s, K9s+, QTs+, JTs, T9s:0.4, A9o+, KTo+, QJo",
      small: "77+, ATs+, KJs+, AJo+, KQo:0.5",
      big: "77+, ATs+, KJs+, AJo+, KQo:0.5",
    },
    threeBet: {
      early: "KK+, QQ:0.8, AKs:0.7, AKo:0.4",
      late: "QQ+, JJ:0.5, AKs, AKo:0.8, AQs:0.3",
    },
    call: {
      early: "22-QQ, AJs+, ATs:0.5, KQs, KJs:0.4, AQo+",
      late: "22-JJ, ATs+, A5s:0.4, KTs+, QJs, JTs, T9s, 98s:0.5, AJo+, KQo",
      big: "22-JJ, A8s+, A4s-A5s, K9s+, QTs+, J9s+, T9s, 98s, 87s, 76s:0.6, ATo+, KJo+, QJo:0.5",
    },
    fourBet: "KK+, QQ:0.15",
    callThreeBet: "99-QQ, 88:0.8, 55-77:0.5, AQs+, AJs:0.6, ATs:0.3, AKo, AQo:0.6, KQs:0.5",
    limpCalls: 0.62,
    limpRaise: "KK+:0.5",
    jam: "TT+, AQs+, AQo+",
  },
  reg: {
    open: {
      early:
        "22+, A5s+, A2s-A4s:0.7, K9s+, Q9s+, J9s+, T9s, 98s, 87s:0.7, 76s:0.6, ATo+, KJo+, KTo:0.4, QJo:0.6",
      middle:
        "22+, A2s+, K7s+, Q9s+, J8s+, T8s+, 97s+, 87s, 76s, 65s, A9o+, A8o:0.5, KTo+, QTo+, JTo:0.7",
      late: "22+, A2s+, K7s+, Q8s+, J8s+, T8s+, 97s+, 87s, 76s, 65s, 54s:0.6, A9o+, A7o-A8o:0.5, KTo+, QTo+, JTo",
      button:
        "22+, A2s+, K2s+, Q6s+, J7s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A2o+, K9o+, K8o:0.5, Q9o+, J9o+, T9o, 98o:0.5",
      small: "22+, A2s+, K7s+, Q8s+, J8s+, T8s+, 98s, 87s, 76s, A7o+, KTo+, QTo+, JTo",
      big: "88+, ATs+, KJs+, QJs:0.5, AJo+, KQo, A4s-A5s:0.5",
    },
    limp: {
      early: "22-44:0.1",
      middle: "22-55:0.3, 76s:0.3, 65s:0.3",
      late: "22-66:0.6, A2s-A8s:0.6, 54s:0.6, 65s:0.8, 76s:0.8, 87s:0.6, 98s:0.5, T9s:0.5, J9s:0.5",
      button:
        "22-55, A2s-A7s, K5s-K8s:0.7, Q8s:0.8, J8s:0.8, T8s:0.8, T9s:0.6, 97s:0.8, 86s:0.8, 98s, 54s, 65s, 76s, 87s, A8o:0.5, QTo:0.5, JTo:0.6",
      small:
        "22-66, A2s-A8s, K5s-K9s, Q8s-Q9s, J8s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A5o-A9o, K9o-KTo, Q9o+, JTo, T9o",
      big: "any",
    },
    iso: {
      early: "55+, A7s+, A4s-A5s, K9s+, QTs+, JTs, T9s:0.6, ATo+, KJo+, KTo:0.5, QJo:0.5",
      middle: "44+, 22-33:0.5, A2s+, K8s+, Q9s+, J9s+, T9s, 98s, 87s:0.6, A8o+, KTo+, QJo, QTo:0.5",
      late: "22+, A2s+, K6s+, Q8s+, J8s+, T8s+, 97s+:0.6, 87s, 76s, 65s:0.6, A7o+, KTo+, K9o:0.5, QTo+, JTo",
      button:
        "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 87s, 76s, 65s:0.6, A5o+, K9o+, Q9o+, J9o+, T9o:0.6",
      small: "77+, A8s+, A5s, KTs+, QTs+, JTs, ATo+, KJo+, KTo:0.5",
      big: "77+, A9s+, A5s:0.6, KTs+, QTs+, JTs:0.7, ATo+, KJo+",
    },
    threeBet: {
      early:
        "TT+, 88-99:0.4, AJs+, ATs:0.5, AQo+, A2s-A5s:0.6, KQs, KJs:0.6, QJs:0.4, JTs:0.4, 76s:0.35, 87s:0.35, KQo:0.3",
      late: "77+, 55-66:0.4, A8s+, A2s-A5s:0.8, ATo+, KTs+, K9s:0.5, QTs+:0.7, JTs:0.7, T9s:0.5, 98s:0.4, 87s:0.5, 76s:0.5, 65s:0.5, KQo, KJo:0.6",
    },
    call: {
      early:
        "22-JJ, A7s-AQs, A2s-A6s:0.6, K9s+, Q9s+, J9s+, T8s+, 98s, 87s, 76s, 65s:0.7, AJo-AQo, ATo:0.6, KQo, KJo:0.6, QJo:0.4",
      late: "22-99, A2s-AJs, K8s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 76s, 65s, 54s, A9o+, KTo+, QTo+, JTo",
      big: "22-99, A2s-AJs, K5s+, Q7s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 53s+, 43s:0.6, A8o+, A5o-A7o:0.5, K9o+, Q9o+, J9o+, T9o, 98o:0.5",
    },
    fourBet: "KK+, QQ:0.4, AKs:0.6, AKo:0.4, A5s:0.25",
    callThreeBet:
      "88-QQ, 66-77:0.4, AQs+, AJs:0.7, KQs:0.8, KJs:0.4, AKo, AQo:0.4, JTs:0.6, T9s:0.5, 98s:0.3, A5s:0.3",
    limpCalls: 0.7,
    limpRaise: "AA:0",
    jam: "66+, A8s+, A5s:0.6, KTs+, QJs:0.5, ATo+, KQo",
  },
  rec: {
    open: {
      early: "88+, 77:0.6, ATs+, KJs+, QJs:0.5, AJo+, ATo:0.4, KQo",
      middle: "77+, 66:0.5, A9s+, KTs+, QJs, JTs:0.5, ATo+, KJo+:0.8",
      late: "66+, 22-55:0.4, A8s+, K9s+, QTs+, JTs, T9s:0.5, A9o+, KTo+, QJo",
      button:
        "55+, 22-44:0.4, A7s+, A2s-A6s:0.4, K9s+, Q9s+, J9s+, T9s, 98s:0.5, A8o+, KTo+, QTo+, JTo",
      small: "88+, ATs+, KQs, KJs:0.5, AJo+, KQo",
      big: "99+, AJs+, KQs:0.6, AQo+",
    },
    limp: {
      early:
        "22+, A2s+, K4s+, Q7s+, J7s+, T7s+, 96s+, 86s+, 75s+, 65s, 54s, A5o+, A2o-A4o:0.5, K9o+, Q9o+, J9o+, T9o",
      middle:
        "22+, A2s+, K2s+, Q6s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, A2o+, K9o+, K8o:0.6, Q9o+, J9o+, T9o, 98o:0.6",
      late: "22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K7o+, Q8o+, J8o+, T8o+, 98o, 87o:0.6",
      button:
        "22+, A2s+, K2s+, Q2s+, J4s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K5o+, Q8o+, J8o+, T8o+, 97o+, 87o, 76o:0.6",
      small:
        "22+, A2s+, K2s+, Q2s+, J4s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K4o+, Q6o+, J7o+, T7o+, 97o+, 87o, 76o, 65o:0.6",
      big: "any",
    },
    iso: {
      early: "99+, 88:0.5, AJs+, ATs:0.4, KQs, AQo+, AJo:0.6",
      middle: "88+, ATs+, KQs, KJs:0.6, AJo+, KQo:0.6",
      late: "77+, A9s+, KTs+, QJs:0.6, AJo+, ATo:0.6, KQo, KJo:0.5",
      button: "66+, A8s+, KTs+, QTs+, JTs:0.6, ATo+, KJo+, QJo:0.4",
      small: "99+, ATs+, KQs, AJo+, KQo:0.6",
      big: "88+, ATs+, KJs+, AJo+, KQo:0.7",
    },
    threeBet: {
      early: "QQ+, JJ:0.4, AKs:0.8, AKo:0.6, AQs:0.3",
      late: "JJ+, TT:0.6, AQs+, AKo, AQo:0.4, A5s:0.12, KQs:0.2",
    },
    call: {
      early:
        "22-JJ, A2s+, K5s+, Q7s+, J7s+, T7s+, 97s+, 86s+, 75s+, 65s, 54s, A7o+, A2o-A6o:0.5, KTo+, QTo+, JTo, K9o, T9o:0.6",
      late: "22-JJ, A2s+, K5s+, Q7s+, J7s+, T7s+, 96s+, 86s+, 75s+, 65s, 54s, A6o+, A2o-A5o:0.6, K9o+, Q9o+, J9o+, T9o, 98o:0.5",
      big: "22-JJ, A2s+, K2s+, Q5s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K8o+, Q8o+, J8o+, T8o+, 98o, 87o:0.7",
    },
    fourBet: "KK+, QQ:0.25, AKs:0.15",
    callThreeBet:
      "55-QQ, 22-44:0.6, ATs+, KTs+, QJs, JTs, AJo+, KQo:0.8, A9s:0.6, ATo:0.5, KJo:0.4, T9s:0.6",
    limpCalls: 0.84,
    limpRaise: "KK+:0.7, QQ:0.3, AKs:0.15",
    jam: "77+, A9s+, ATo+, KQs",
  },
  station: {
    open: {
      ...same("TT+, AQs+, AKo, AJs:0.4, AQo:0.5"),
      late: "99+, AJs+, AQo+, KQs, ATs:0.5, AJo:0.5",
      button: "88+, ATs+, AJo+, KQs, KJs:0.5, KQo:0.5",
    },
    limp: {
      early:
        "22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, A2o+, K8o+, Q8o+, J8o+, T8o+, 98o",
      middle:
        "22+, A2s+, K2s+, Q2s+, J5s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K6o+, Q8o+, J8o+, T8o+, 97o+, 87o, 76o:0.5",
      late: "22+, A2s+, K2s+, Q2s+, J2s+, T4s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K4o+, Q6o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o:0.6",
      button:
        "22+, A2s+, K2s+, Q2s+, J2s+, T3s+, 94s+, 83s+, 73s+, 63s+, 52s+, 42s+, 32s, A2o+, K2o+, Q6o+, J7o+, T7o+, 96o+, 86o+, 75o+, 65o, 54o:0.6",
      small:
        "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 93s+, 83s+, 73s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q4o+, J6o+, T6o+, 96o+, 85o+, 75o+, 64o+, 54o",
      big: "any",
    },
    iso: same("TT+, 99:0.5, AJs+, AQo+, KQs:0.4"),
    threeBet: { early: "KK+, QQ:0.5, AKs:0.2", late: "QQ+, JJ:0.4, AKs:0.6, AKo:0.3" },
    call: {
      early:
        "22+, A2s+, K4s+, Q6s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, A3o+, K9o+, Q9o+, J9o+, T9o, 98o:0.5, K8o:0.5",
      late: "22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K7o+, Q8o+, J8o+, T8o+, 98o, 87o",
      big: "22+, A2s+, K2s+, Q2s+, J3s+, T5s+, 95s+, 84s+, 73s+, 63s+, 52s+, 43s, A2o+, K4o+, Q6o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o",
    },
    fourBet: "KK+",
    callThreeBet: "22+, A7s+, KTs+, QTs+, JTs, T9s, ATo+, KJo+",
    limpCalls: 0.92,
    limpRaise: "AA:0.6, KK:0.4",
    jam: "99+, AJs+, AQo+, AJo:0.5, KQs:0.4",
  },
  whale: {
    open: {
      ...same(
        "77+, 55-66:0.4, A9s+, A2s-A8s:0.25, KTs+, QJs:0.6, JTs:0.4, T9s:0.3, 87s:0.3, ATo+, KJo+, QJo:0.3",
      ),
      late: "66+, 22-55:0.3, A8s+, A2s-A7s:0.35, KTs+, QTs+, JTs:0.6, T9s:0.4, 98s:0.4, 76s:0.3, A9o+, KJo+, KTo:0.5, QJo:0.5",
      button:
        "55+, 22-44:0.4, A7s+, A2s-A6s:0.4, K9s+, QTs+, JTs:0.6, T9s:0.5, 98s:0.4, 76s:0.4, 54s:0.3, A8o+, KTo+, QJo:0.5, JTo:0.3",
    },
    limp: {
      early:
        "22+, A2s+, K2s+, Q2s+, J3s+, T4s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q6o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o",
      middle:
        "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 93s+, 83s+, 73s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q4o+, J6o+, T6o+, 96o+, 85o+, 75o+, 64o+, 54o",
      late: "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 92s+, 82s+, 72s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q2o+, J4o+, T6o+, 95o+, 85o+, 74o+, 64o+, 53o+",
      button:
        "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 92s+, 82s+, 72s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q2o+, J2o+, T4o+, 95o+, 84o+, 74o+, 63o+, 53o+, 43o",
      small:
        "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 92s+, 82s+, 72s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q2o+, J2o+, T2o+, 94o+, 84o+, 73o+, 63o+, 53o+, 43o",
      big: "any",
    },
    iso: same(
      "77+, 55-66:0.4, A9s+, A5s:0.4, KTs+, QJs, JTs:0.4, 98s:0.3, 76s:0.3, AJo+, ATo:0.6, KQo, KJo:0.5, QJo:0.2",
    ),
    threeBet: {
      early: "QQ+, JJ:0.5, AKs, AKo:0.5, AQs:0.3, 76s:0.06, A5s:0.08",
      late: "TT+, AQs+, AKo, AQo:0.4, AJs:0.3, KQs:0.25, 87s:0.08, A5s:0.12",
    },
    call: {
      early:
        "22+, A2s+, K2s+, Q3s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K6o+, Q8o+, J8o+, T8o+, 97o+, 87o, 76o",
      late: "22+, A2s+, K2s+, Q2s+, J3s+, T5s+, 95s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q6o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o",
      big: "22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 92s+, 82s+, 72s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q2o+, J4o+, T5o+, 95o+, 85o+, 74o+, 64o+, 53o+",
    },
    fourBet: "KK+, QQ:0.5, AKs:0.4",
    callThreeBet: "22+, A2s+, K8s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A8o+, KTo+, QTo+, JTo",
    limpCalls: 0.95,
    limpRaise: "QQ+:0.5, AKs:0.3, JTs:0.05",
    jam: "55+, A7s+, A2s-A6s:0.5, KTs+, QTs+, JTs, A9o+, KJo+, A7o-A8o:0.5",
  },
  maniac: {
    open: {
      early:
        "22+, A2s+, K2s+, Q6s+, J7s+, T7s+, 96s+, 86s+, 75s+, 65s, 54s, A2o+, K8o+, Q9o+, J9o+, T9o, 98o:0.5",
      middle:
        "22+, A2s+, K2s+, Q3s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s:0.6, A2o+, K6o+, Q8o+, J8o+, T8o+, 97o+:0.6, 87o",
      late: "22+, A2s+, K2s+, Q2s+, J4s+, T5s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K3o+, Q6o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o:0.6",
      button:
        "22+, A2s+, K2s+, Q2s+, J2s+, T4s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q5o+, J7o+, T7o+, 96o+, 86o+, 75o+, 65o",
      small:
        "22+, A2s+, K2s+, Q2s+, J5s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K6o+, Q8o+, J8o+, T8o+, 97o+, 87o",
      big: "55+, A5s+, A2s-A4s:0.6, K9s+, QTs+, JTs, T9s, 98s:0.6, 87s:0.6, A9o+, KTo+, QJo",
    },
    limp: {
      early:
        "Q2s-Q5s:0.6, J4s-J6s:0.6, 95s:0.6, 64s, 53s, K5o-K7o:0.6, Q8o:0.6, J8o:0.6, T8o:0.6, 98o:0.6, 87o:0.6",
      middle:
        "Q2s, J3s-J5s:0.7, T5s:0.6, 84s, 63s, 43s, K3o-K5o:0.7, Q7o:0.6, J7o:0.6, T7o:0.6, 97o:0.6, 76o:0.6",
      late: "J2s-J3s, T3s-T4s:0.7, 52s, 42s, K2o, Q4o-Q5o:0.6, J6o:0.6, 96o:0.5, 65o:0.6, 54o:0.6",
      button: "T2s-T3s:0.5, 92s-93s:0.4, Q2o-Q4o:0.5, J5o-J6o:0.4, 54o:0.6",
      small: "J2s-J4s, T3s-T5s, 94s, 52s, 42s, K2o-K5o, Q4o-Q7o, J6o-J7o, T7o, 96o, 86o, 76o, 65o",
      big: "any",
    },
    iso: {
      early:
        "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 76s, 65s, A5o+, A2o-A4o:0.6, K9o+, Q9o+, J9o+, T9o",
      middle:
        "22+, A2s+, K2s+, Q6s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, A2o+, K7o+, Q8o+, J8o+, T8o+, 98o",
      late: "22+, A2s+, K2s+, Q2s+, J5s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K5o+, Q7o+, J8o+, T7o+, 97o+, 87o, 76o",
      button:
        "22+, A2s+, K2s+, Q2s+, J3s+, T4s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o+, K2o+, Q5o+, J7o+, T7o+, 96o+, 86o+, 76o, 65o",
      small: "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 87s, 76s, A5o+, K9o+, Q9o+, J9o+, T9o",
      big: "22+, A2s+, K7s+, Q9s+, J9s+, T8s+, 98s, 87s, 76s, A7o+, A2o-A6o:0.4, K9o+, QTo+, JTo",
    },
    threeBet: {
      early:
        "66+, 22-55:0.3, A8s+, A2s-A7s:0.5, K9s+, QTs+, J9s+, T9s, 98s:0.5, 87s:0.5, 76s:0.5, A9o+, KTo+, QJo:0.6",
      late: "44+, 22-33:0.4, A2s+, K7s+, Q9s+, J9s+, T8s+, 97s+:0.6, 87s, 76s, 65s, A7o+, A2o-A6o:0.4, K9o+, QTo+, JTo:0.6",
    },
    call: {
      early:
        "22-88, A2s-ATs, K2s+, Q4s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o-AJo, K7o+, Q8o+, J8o+, T8o+, 98o, 87o",
      late: "22-66, A2s-A8s, K2s+, Q2s+, J4s+, T5s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o-A9o, K3o+, Q6o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o",
      big: "22-66, A2s-A8s, K2s+, Q2s+, J2s+, T4s+, 94s+, 84s+, 73s+, 63s+, 52s+, 42s+, A2o-A9o, K2o+, Q5o+, J7o+, T7o+, 97o+, 86o+, 76o, 65o",
    },
    fourBet: "TT+, AQs+, AKo, AQo:0.4, A5s:0.6, A4s:0.5, KQs:0.3, AJs:0.3, 76s:0.15",
    callThreeBet:
      "22+, A2s+, K9s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A9o+, KTo+, QJo, JTo:0.5",
    limpCalls: 0.75,
    limpRaise: "TT+:0.4, AJs+:0.4, AQo+:0.4",
    jam: "22+, A2s+, A5o+, KTs+, KTo+, QTs+, QJo, JTs",
  },
  unknown: {
    open: {
      early: "77+, 66:0.5, A9s+, KJs+, QJs:0.6, AJo+, ATo:0.5, KQo",
      middle: "66+, 22-55:0.4, A8s+, KTs+, QTs+, JTs, T9s:0.5, ATo+, KJo+, QJo:0.5",
      late: "66+, 22-55:0.5, A7s+, A4s-A5s, K9s+, QTs+, JTs, T9s, ATo+, KTo+, QJo",
      button: "22+, A2s+, K9s+, Q9s+, J9s+, T9s, 98s, 87s:0.6, A8o+, KTo+, QTo+, JTo:0.6",
      small: "77+, A9s+, KTs+, QJs, ATo+, KQo",
      big: "99+, AJs+, KQs, AQo+",
    },
    limp: {
      early: "22-88, A2s-ATs, K8s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A8o+, KTo+, QTo+, JTo",
      middle:
        "22-77, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 76s, 65s, 54s, A5o+, K9o+, QTo+, J9o+, T9o:0.6",
      late: "22-77, A2s+, K3s+, Q6s+, J7s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A2o+, K9o+, Q9o+, J9o+, T9o",
      button:
        "22-66, A2s+, K2s+, Q5s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 53s+, 43s, A2o+, K8o+, Q9o+, J9o+, T8o+, 98o, 87o:0.6",
      small:
        "22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 96s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K7o+, Q8o+, J8o+, T8o+, 98o, 87o",
      big: "any",
    },
    iso: {
      early: "88+, ATs+, KQs, AJo+, KQo:0.5",
      middle: "77+, A9s+, KJs+, QJs:0.5, AJo+, ATo:0.5, KQo",
      late: "66+, A8s+, KTs+, QTs+, JTs:0.6, ATo+, KJo+",
      button: "55+, A7s+, A5s, K9s+, QTs+, J9s+, T9s:0.6, A9o+, KTo+, QJo",
      small: "99+, ATs+, KQs, AJo+, KQo:0.5",
      big: "99+, AJs+, KQs, AQo+, AJo:0.6",
    },
    threeBet: {
      early: "QQ+, JJ:0.6, AKs, AKo:0.8, AQs:0.4, A5s:0.15",
      late: "TT+, 99:0.4, AQs+, AJs:0.5, AQo+, A4s-A5s:0.3, KQs:0.3",
    },
    call: {
      early:
        "22-JJ, A2s+, K7s+, Q8s+, J8s+, T8s+, 97s+, 87s, 76s, 65s, 54s:0.6, A9o+, A5o-A8o:0.4, KTo+, QTo+, JTo:0.7",
      late: "22-TT, A2s+, K6s+, Q8s+, J8s+, T7s+, 97s+, 86s+, 75s+, 65s, 54s, A7o+, A2o-A6o:0.5, K9o+, Q9o+, J9o+, T9o",
      big: "22-TT, A2s+, K4s+, Q6s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, A5o+, A2o-A4o:0.6, K9o+, Q9o+, J9o+, T9o, 98o",
    },
    fourBet: "KK+, QQ:0.3, AKs:0.3, AKo:0.15",
    callThreeBet: "77-QQ, 22-66:0.5, AJs+, KQs, KJs:0.6, QJs:0.4, JTs:0.6, AQo+, AJo:0.4",
    limpCalls: 0.8,
    limpRaise: "KK+:0.6",
    jam: "77+, A9s+, ATs+, AJo+, ATo:0.5, KQs",
  },
};

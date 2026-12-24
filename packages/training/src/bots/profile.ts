/**
 * How one person plays: a bucket's dials, nudged by who they are (a seed) and by anything we've
 * noticed about them (tendencies). The policy (preflop.ts, postflop.ts) reads only these, so two
 * nits are both nits and still aren't the same nit. The bot lab (scripts/bot-lab.ts) shows what the
 * dials add up to over thousands of hands; test/bots/bands.test.ts keeps them there.
 */
import { randomBelow, seededRandom } from "@home-game/dealer";
import type { PlayerType, Tendency } from "../spot/types";

/** Flop, turn, river. */
export type ByStreet = readonly [flop: number, turn: number, river: number];

/**
 * Hand strength is on the scale `power` (postflop.ts) makes: about 1 for a small pair, 1.6 for
 * second pair, 2.5 for a good top pair, 4 for two pair, 5 and up for sets and better.
 */
export interface Dials {
  /** The hand they need to call half a pot, heads-up. */
  call: ByStreet;
  /** How much a bigger bet raises that. 0: the size doesn't matter to them. */
  priceSense: number;
  /** How much a raise, or a second raise, raises it. */
  fearsRaises: number;
  /** How much each extra player raises it, for calling and for betting. */
  crowd: number;
  /** Draws: 1 calls when the price is about right, 2 calls when it's twice too much. */
  chases: number;

  /** The hand they need to bet for value. */
  value: ByStreet;
  /** How often they bet once they have it. */
  valueOften: number;
  /** How often they check a huge hand instead. */
  slowplays: number;
  /** How often they bet with nothing: after they bet or raised the street before. */
  bluff: ByStreet;
  /** ... and when it's checked to them and nobody has claimed the pot. */
  stab: number;
  /** ... and into the person who raised last street. */
  donk: number;

  /** The hand they need to raise a bet. */
  raise: ByStreet;
  raiseOften: number;
  /** How often they raise a good draw or, on the river, nothing. */
  bluffRaise: ByStreet;

  /** Their usual bet, as a share of the pot. */
  size: ByStreet;
  /** How far they stray from it. */
  sizeSpread: number;
  /** Bigger with better hands: 0 tells you nothing, 1 tells you a lot. */
  sizeTell: number;
  /** A raise after the flop, times the bet. */
  raiseTimes: number;

  /** Opening raise, in big blinds, and how much bigger with the hands they'd rather not play a flop with. */
  open: number;
  openSpread: number;
  openTell: number;
  /** How much of the edge of each preflop range they add (+) or leave out (-). */
  loose: number;
  /** The same for the hands they raise. */
  raisy: number;
  /** For big preflop calls: the share of hands good enough, times the usual. */
  callsJams: number;
  /** How often they put out a straddle when it's offered. */
  straddles: number;
}

export interface Profile {
  type: PlayerType;
  seed: number;
  tendencies: Tendency[];
  dials: Dials;
}

const BASE: Record<PlayerType, Dials> = {
  nit: {
    call: [1.5, 1.95, 2.2],
    priceSense: 0.55,
    fearsRaises: 1.35,
    crowd: 0.3,
    chases: 0.95,
    value: [1.85, 2.25, 2.5],
    valueOften: 0.82,
    slowplays: 0.12,
    bluff: [0.36, 0.07, 0.02],
    stab: 0.12,
    donk: 0.03,
    raise: [3.5, 3.8, 4.0],
    raiseOften: 0.6,
    bluffRaise: [0.015, 0.005, 0],
    size: [0.55, 0.6, 0.6],
    sizeSpread: 0.25,
    sizeTell: 0.45,
    raiseTimes: 3,
    open: 5,
    openSpread: 0.12,
    openTell: 0.2,
    loose: 0,
    raisy: 0.12,
    callsJams: 0.7,
    straddles: 0,
  },
  reg: {
    call: [1.02, 1.32, 1.5],
    priceSense: 0.5,
    fearsRaises: 0.95,
    crowd: 0.25,
    chases: 1.05,
    value: [1.5, 1.7, 1.75],
    valueOften: 0.86,
    slowplays: 0.14,
    bluff: [0.55, 0.42, 0.38],
    stab: 0.42,
    donk: 0.02,
    raise: [3.1, 3.4, 3.5],
    raiseOften: 0.62,
    bluffRaise: [0.18, 0.09, 0.025],
    size: [0.5, 0.72, 0.8],
    sizeSpread: 0.22,
    sizeTell: 0.1,
    raiseTimes: 3,
    open: 4.5,
    openSpread: 0.06,
    openTell: 0,
    loose: 0,
    raisy: 0,
    callsJams: 1,
    straddles: 0.1,
  },
  rec: {
    call: [0.8, 1.02, 1.12],
    priceSense: 0.24,
    fearsRaises: 0.45,
    crowd: 0.16,
    chases: 2.1,
    value: [1.75, 1.95, 2.15],
    valueOften: 0.64,
    slowplays: 0.1,
    bluff: [0.33, 0.13, 0.12],
    stab: 0.24,
    donk: 0.07,
    raise: [3.0, 3.4, 3.6],
    raiseOften: 0.74,
    bluffRaise: [0.05, 0.02, 0.006],
    size: [0.55, 0.55, 0.55],
    sizeSpread: 0.38,
    sizeTell: 0.75,
    raiseTimes: 2.9,
    open: 5.5,
    openSpread: 0.2,
    openTell: 0.35,
    loose: 0,
    raisy: 0,
    callsJams: 1.6,
    straddles: 0.2,
  },
  station: {
    call: [0.72, 0.86, 0.9],
    priceSense: 0.08,
    fearsRaises: 0.35,
    crowd: 0.06,
    chases: 2.2,
    value: [2.2, 2.4, 2.5],
    valueOften: 0.62,
    slowplays: 0.3,
    bluff: [0.07, 0.02, 0.006],
    stab: 0.035,
    donk: 0.05,
    raise: [3.9, 4.0, 4.0],
    raiseOften: 0.42,
    bluffRaise: [0.01, 0.003, 0],
    size: [0.45, 0.45, 0.5],
    sizeSpread: 0.35,
    sizeTell: 0.4,
    raiseTimes: 2.5,
    open: 4.5,
    openSpread: 0.2,
    openTell: 0.3,
    loose: 0.05,
    raisy: 0.2,
    callsJams: 2.1,
    straddles: 0.1,
  },
  whale: {
    call: [0.6, 0.85, 0.98],
    priceSense: 0.05,
    fearsRaises: 0.3,
    crowd: 0.03,
    chases: 2.3,
    value: [1.5, 1.65, 1.8],
    valueOften: 0.62,
    slowplays: 0.18,
    bluff: [0.3, 0.2, 0.17],
    stab: 0.3,
    donk: 0.2,
    raise: [3.0, 3.3, 3.3],
    raiseOften: 0.5,
    bluffRaise: [0.07, 0.04, 0.013],
    size: [0.6, 0.6, 0.65],
    sizeSpread: 0.5,
    sizeTell: 0.4,
    raiseTimes: 3,
    open: 6,
    openSpread: 0.3,
    openTell: 0.15,
    loose: 0,
    raisy: 0,
    callsJams: 3,
    straddles: 0.5,
  },
  maniac: {
    call: [0.85, 1.05, 1.15],
    priceSense: 0.18,
    fearsRaises: 0.5,
    crowd: 0.08,
    chases: 1.8,
    value: [1.25, 1.4, 1.5],
    valueOften: 0.9,
    slowplays: 0.08,
    bluff: [0.76, 0.66, 0.55],
    stab: 0.66,
    donk: 0.3,
    raise: [2.5, 2.8, 3.0],
    raiseOften: 0.72,
    bluffRaise: [0.26, 0.15, 0.055],
    size: [0.75, 0.8, 0.95],
    sizeSpread: 0.45,
    sizeTell: 0.1,
    raiseTimes: 3.3,
    open: 6.5,
    openSpread: 0.3,
    openTell: 0,
    loose: 0.3,
    raisy: 0,
    callsJams: 1.9,
    straddles: 0.6,
  },
  unknown: {
    call: [0.92, 1.2, 1.35],
    priceSense: 0.32,
    fearsRaises: 0.65,
    crowd: 0.18,
    chases: 1.7,
    value: [1.7, 1.85, 2.0],
    valueOften: 0.68,
    slowplays: 0.12,
    bluff: [0.38, 0.17, 0.12],
    stab: 0.25,
    donk: 0.06,
    raise: [3.1, 3.5, 3.6],
    raiseOften: 0.64,
    bluffRaise: [0.05, 0.02, 0.006],
    size: [0.55, 0.58, 0.6],
    sizeSpread: 0.33,
    sizeTell: 0.55,
    raiseTimes: 2.9,
    open: 5.2,
    openSpread: 0.17,
    openTell: 0.25,
    loose: 0.25,
    raisy: 0,
    callsJams: 1.25,
    straddles: 0.15,
  },
};

const times = (d: ByStreet, f: number): ByStreet => [d[0] * f, d[1] * f, d[2] * f];
const plus = (d: ByStreet, n: number): ByStreet => [d[0] + n, d[1] + n, d[2] + n];
const cap = (n: number, max: number) => Math.min(n, max);

/** What a tendency does to the dials. */
const TENDENCY: Record<Tendency, (d: Dials) => void> = {
  "underbluffs-rivers": (d) => {
    d.bluff = [d.bluff[0], d.bluff[1], d.bluff[2] * 0.15];
    d.bluffRaise = [d.bluffRaise[0], d.bluffRaise[1], 0];
  },
  "overfolds-to-big-bets": (d) => {
    d.priceSense = Math.max(1.15, d.priceSense * 2.4);
  },
  "calls-any-size": (d) => {
    d.priceSense *= 0.1;
    d.call = plus(d.call, -0.15);
  },
  "stabs-when-checked-to": (d) => {
    d.stab = Math.max(0.6, cap(d.stab * 2, 0.85));
  },
  slowplays: (d) => {
    d.slowplays = 0.68;
    d.raiseOften *= 0.45;
  },
  "raises-only-the-nuts": (d) => {
    d.raise = [5.1, 5.4, 6];
    d.bluffRaise = [0, 0, 0];
  },
  "barrels-too-much": (d) => {
    d.stab = Math.max(0.42, d.stab);
    d.bluff = [
      Math.max(0.7, cap(d.bluff[0] * 1.3, 0.9)),
      Math.max(0.62, cap(d.bluff[1] * 1.8, 0.85)),
      Math.max(0.52, cap(d.bluff[2] * 2, 0.8)),
    ];
  },
  "gives-up-turns": (d) => {
    d.bluff = [Math.max(0.5, d.bluff[0]), d.bluff[1] * 0.12, d.bluff[2] * 0.3];
    d.value = [d.value[0], d.value[1] + 0.35, d.value[2] + 0.2];
  },
};

export interface ProfileInput {
  type: PlayerType;
  /** Which person of that type. 0 (the default) is the bucket itself, with no quirks. */
  seed?: number;
  tendencies?: readonly Tendency[];
}

export function makeProfile({ type, seed = 0, tendencies = [] }: ProfileInput): Profile {
  const d: Dials = { ...BASE[type] };
  if (seed !== 0) {
    const random = seededRandom(seed);
    /** -1..1, mostly near the middle. */
    const quirk = () => (randomBelow(random, 1001) + randomBelow(random, 1001)) / 1000 - 1;
    d.call = plus(d.call, quirk() * 0.18);
    d.priceSense *= 1 + quirk() * 0.35;
    d.fearsRaises *= 1 + quirk() * 0.25;
    d.chases *= 1 + quirk() * 0.2;
    d.value = plus(d.value, quirk() * 0.22);
    d.valueOften = cap(d.valueOften * (1 + quirk() * 0.12), 0.96);
    d.slowplays = cap(d.slowplays * (1 + quirk() * 0.8), 0.6);
    d.bluff = times(d.bluff, 1 + quirk() * 0.28).map((x) => cap(x, 0.88)) as unknown as ByStreet;
    d.stab *= 1 + quirk() * 0.35;
    d.donk *= 1 + quirk() * 0.7;
    d.raise = plus(d.raise, quirk() * 0.25);
    d.bluffRaise = times(d.bluffRaise, 1 + quirk() * 0.5);
    d.size = times(d.size, 1 + quirk() * 0.16);
    d.sizeTell *= 1 + quirk() * 0.5;
    d.raiseTimes *= 1 + quirk() * 0.12;
    d.open *= 1 + quirk() * 0.16;
    d.loose += quirk() * 0.16;
    d.raisy += quirk() * 0.16;
    d.callsJams *= 1 + quirk() * 0.25;
    d.straddles = cap(d.straddles * (1 + quirk()), 0.9);
  }
  for (const t of tendencies) TENDENCY[t](d);
  return { type, seed, tendencies: [...tendencies], dials: d };
}

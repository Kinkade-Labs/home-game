/**
 * After the flop. Everything is a comparison between two numbers on one scale: how strong the hand
 * is on this board (`power`) and how strong this person needs it to be, given the street, the size
 * they're facing, how many people are in and what's happened so far. The dials (profile.ts) set the
 * second number; the crossing is soft, so people near the line do one thing sometimes and the
 * other thing the rest.
 */
import { type BoardTable, boardTable, PART } from "./board";
import { addSizes, type Choice, clamp, ease, type Why } from "./choice";
import type { Profile } from "./profile";
import type { Situation } from "./situation";

/**
 * Hand strength on a scale that spreads out the top: about 0.7 for an average hand, 1.6 for second
 * pair, 2.5 for a good top pair, 4 for two pair, 7.5 for the nuts.
 */
export function power(strength: number): number {
  return -Math.log(1 - strength + 0.0005);
}

/** What a hand feels like to the person holding it, before they've looked hard at the board. */
const PRIDE: Partial<Record<number, number>> = {
  [PART.twoPair]: 3.7,
  [PART.trips]: 4.2,
  [PART.straight]: 4.4,
  [PART.flush]: 4.4,
  [PART.fullHouse]: 5.5,
};

/**
 * How strong a hand is to somebody deciding whether to fold it. Two pair and better is a big hand
 * first and a share of the deck second, so a small full house or bottom set counts for more than
 * its rank. The more hands on the board that beat it, the less that's worth: on four hearts a set
 * is just a set, and by one hand in seven there's nothing left of it.
 */
export function pride(strength: number, part: number, beaten: number, scary: number): number {
  const feels = PRIDE[part];
  if (feels === undefined || feels <= strength) return strength;
  // A flush or a straight already possible: a set knows it might only be a set.
  const sure = clamp(1 - beaten / 0.15, 0, 1) * (part < PART.flush ? 1 - scary : 1);
  return strength + (feels - strength) * sure;
}

/** With two or three dealt in, everybody's hands are worse and everybody knows it. */
const fewer = (players: number) => (players === 2 ? 0.22 : players === 3 ? 0.1 : 0);

/** Around here a bet stops being chips and starts being money, at $1/$2. In cents. */
const REAL_MONEY = 10_000;

/**
 * 0 for small change, 0.35 at about $100, 0.8 at $200. At $2/$5 people are used to a bit more, not
 * two and a half times more. Past that they sat down knowing what the blinds were, so it goes up
 * with them.
 */
const sting = (toCall: number, bb: number) => {
  const line = REAL_MONEY * Math.sqrt(Math.min(bb, 500) / 200) * Math.max(1, bb / 500);
  return 0.5 * Math.log(1 + (toCall / line) ** 2);
};

/** Bet sizes people use, as shares of the pot. */
const SIZES = [0.25, 0.33, 0.5, 0.67, 0.8, 1, 1.3, 1.7];
const LOG_SIZES = SIZES.map(Math.log);

/** What this street's decision looks like for everybody, worked out once and used for each combo. */
export interface PostflopSpot {
  s: Situation;
  table: BoardTable;
  /** The board a card ago, to know who just improved and who just missed. */
  before: BoardTable | null;
  st: 0 | 1 | 2;
  /** Opponents past the first. */
  extra: number;
  /** The one they'd have to get through already checked. */
  checkedToMe: boolean;
}

export function postflopSpot(s: Situation): PostflopSpot {
  const board = s.board.slice(0, s.street + 2);
  return {
    s,
    table: boardTable(board),
    before: s.street > 1 ? boardTable(board.slice(0, -1)) : null,
    st: (s.street - 1) as 0 | 1 | 2,
    extra: Math.max(0, s.opponents - 1),
    checkedToMe: s.inPosition || (s.theirs[s.street] ?? []).includes("check"),
  };
}

/** Cards that finish a draw, roughly: half-price for overcards and backdoors. */
export function outsOf(table: BoardTable, i: number, st: number): number {
  const flush = table.flushDraw[i] as number;
  const straight = table.straightOuts[i] as number;
  let outs = flush ? 9 : 0;
  if (straight) outs += (straight >= 2 ? 8 : 4) - (flush ? 1.5 : 0);
  if (st === 0 && (table.part[i] as number) <= PART.aceHigh) {
    outs += (table.overcards[i] as number) * 1.2 + (table.backdoor[i] as number);
  }
  return outs;
}

export function postflop(spot: PostflopSpot, i: number, profile: Profile): Choice[] {
  return spot.s.canCheck ? unbet(spot, i, profile) : facing(spot, i, profile);
}

/** What a hand looks like to someone deciding whether to bet it as a bluff. 1 is an average miss. */
function bluffAppeal(spot: PostflopSpot, i: number, outs: number): number {
  const { table, before, st } = spot;
  const part = table.part[i] as number;
  if (part >= PART.topPair) return 0;
  if (part === PART.middlePair) return st === 2 ? 0.06 : 0.3;
  if (part === PART.weakPair) return st === 2 ? 0.14 : 0.45;
  if (st === 2) {
    const missed = before
      ? (before.flushDraw[i] as number) > 0 || (before.straightOuts[i] as number) >= 1
      : false;
    if (part === PART.aceHigh) return missed ? 0.8 : 0.35;
    return missed ? 1.45 : 0.8;
  }
  if (outs >= 8) return 1.5;
  if (outs >= 4) return 1.25;
  if (part === PART.aceHigh) return st === 0 ? 0.95 : 0.7;
  return st === 0 ? 0.85 : 0.6;
}

function unbet(spot: PostflopSpot, i: number, profile: Profile): Choice[] {
  const { s, table, before, st, extra } = spot;
  const d = profile.dials;
  const strength = power(table.strength[i] as number);
  const part = table.part[i] as number;
  const outs = st === 2 ? 0 : outsOf(table, i, st);
  const texture = table.texture;

  let need = d.value[st] + 0.65 * d.crowd * extra - fewer(s.players);
  if (s.initiative && st === 0) need -= 0.2;
  if (!s.inPosition && !s.initiative) need += 0.1;
  // Four to a flush: one pair isn't a value bet for anyone with eyes.
  if (part < PART.straight) need += texture.scary * 0.5;
  let value = ease(strength, need, 0.27) * d.valueOften;

  // Checking to the person who raised is a habit. Hands that just got there break it.
  const checksToRaiser = s.facesInitiative && !spot.checkedToMe;
  if (checksToRaiser) {
    const arrived =
      before !== null && part >= PART.trips && part > (before.part[i] as number) && strength > 3.2;
    value *= Math.min(1, arrived ? Math.max(0.25, d.donk * 4 + 0.15) : d.donk * 3);
  }
  const huge = strength > 4 && st < 2;
  if (huge) {
    // On a board that's about to change, big hands get bet by people who'd dawdle elsewhere.
    value += (ease(strength, need, 0.27) - value) * 0.5 * moving(texture.wet);
    value *= 1 - d.slowplays * (1 - 0.8 * texture.wet);
  }

  let rate: number;
  let why: Why;
  if (s.initiative) {
    rate = d.bluff[st] * (1.08 - 0.3 * texture.wet * (1 - d.bluff[st]));
    why = outs >= 8 ? "semi-bluff" : "bluff";
  } else if (checksToRaiser) {
    rate = d.donk * 0.5;
    why = "lead";
  } else {
    rate = d.stab * (s.inPosition ? 1 : 0.55) * (st === 2 ? 0.75 : 1);
    why = outs >= 8 ? "semi-bluff" : "stab";
  }
  // Running a bluff through three people: only for the brave.
  rate *= Math.exp(-extra * (0.35 + 2 * d.crowd));
  const bluff = (1 - value) * clamp(rate * bluffAppeal(spot, i, outs), 0, 0.93);

  const out: Choice[] = [];
  if (s.canRaise) {
    if (value > 0) {
      const thin = strength < need + 0.35 && part <= PART.bigPair;
      const nervous = part >= PART.topPair && part <= PART.trips && texture.wet > 0.6 && st < 2;
      const valueWhy: Why = checksToRaiser
        ? "lead"
        : thin
          ? "thin-value"
          : nervous && d.sizeTell > 0.3
            ? "protect"
            : "value";
      betSizes(out, spot, value, strength, false, profile, valueWhy);
    }
    if (bluff > 0) betSizes(out, spot, bluff, strength, true, profile, why);
  }
  let bet = 0;
  for (const c of out) bet += c.p;
  if (bet < 1) {
    out.push({
      act: "check",
      p: 1 - bet,
      why:
        checksToRaiser && strength > 1.6
          ? "check-to-raiser"
          : huge
            ? "slowplay"
            : strength > 1.25
              ? "medium"
              : s.initiative && st > 0
                ? "give-up"
                : "nothing",
    });
  }
  return out;
}

function betSizes(
  out: Choice[],
  spot: PostflopSpot,
  p: number,
  strength: number,
  bluffing: boolean,
  profile: Profile,
  why: Why,
) {
  const { s, st, table } = spot;
  const d = profile.dials;
  // How the hand feels, from a hopeful -1 to a proud +1.4. A decent top pair is where it turns, and
  // on a board that can change people get there sooner: a good hand wants paying now.
  const feels = clamp((strength - 2.3 + 0.4 * table.texture.wet) / 1.3, -1, 1.4);
  const usual = d.size[st];
  let middle = Math.log(usual);
  // People who think about the board bet more when it's wet and less when it's dry.
  if (d.sizeTell < 0.15) middle += (table.texture.wet - 0.35) * 0.45;
  if (st === 2 && d.sizeTell < 0.15 && (bluffing || strength > 4)) middle += 0.18;
  if (s.pot > 60 * s.bb) middle -= 0.12;
  const tell = d.sizeTell * feels;
  const sizes: { to: number; weight: number }[] = [];
  // Nearly twice the pot is a turn and river idea.
  const most = st === 0 ? SIZES.length - 1 : SIZES.length;
  for (let k = 0; k < most; k++) {
    const near = (at: number) =>
      Math.exp(-0.5 * (((LOG_SIZES[k] as number) - at) / d.sizeSpread) ** 2);
    const weight = (1 - d.sizeOdd) * near(middle + tell) + d.sizeOdd * near(middle - tell);
    if (weight > 0.02) sizes.push({ to: (SIZES[k] as number) * s.pot, weight });
  }
  if (!sizes.length) sizes.push({ to: Math.exp(middle + tell) * s.pot, weight: 1 });
  addSizes(
    out,
    "bet",
    p,
    sizes,
    {
      minTo: s.minTo,
      maxTo: s.maxTo,
      cap: s.committed + s.effective,
      bb: s.bb,
      // With a pot-sized bet or less behind, a big bet may as well be all of it.
      jamAt: s.spr <= 1.15 ? 0.58 : s.spr <= 1.8 ? 0.72 : 0.85,
    },
    why,
  );
}

function facing(spot: PostflopSpot, i: number, profile: Profile): Choice[] {
  const { s, table, before, st, extra } = spot;
  const d = profile.dials;
  const strength = power(table.strength[i] as number);
  const part = table.part[i] as number;
  const nuts = table.beaten[i] === 0;
  const outs = st === 2 ? 0 : outsOf(table, i, st);
  const texture = table.texture;
  /** What's in the middle and could be theirs. */
  const pot = Math.max(1, s.pot - s.uncallable);
  const price = s.toCall / (pot + s.toCall);
  const spr = s.effective / pot;
  const reraised = Math.max(0, s.raises - 1);
  const allIn = s.toCall >= s.effective;
  const risked = s.toCall / s.bb;
  // A shove for $190 into somebody's last $60 is a bet of $60.
  const potBefore = s.pot / (1 + s.betShare);
  const share = clamp(s.betShare - s.uncallable / Math.max(1, potBefore), 0.1, 25);
  const stung = sting(s.toCall, s.bb);

  // ---- What they'd need to call
  let need = d.call[st] + d.priceSense * Math.log(share / 0.5);
  // Past the pot everybody notices, however sticky, and some people notice the dollars first.
  // Hands are further apart on the early streets, so it takes more to mean the same.
  const apart = st === 0 ? 1.6 : st === 1 ? 1.4 : 1;
  if (share > 1) need += apart * d.balks * Math.log(share);
  need += apart * d.winces * stung - fewer(s.players);
  need += d.crowd * (extra + 0.5 * s.callers);
  need += reraised * d.fearsRaises * (st === 0 ? 1 : st === 1 ? 1.15 : 1.3);
  // Nearly free is nearly free.
  if (price < 0.16) need -= (0.16 - price) * 6;
  // Little behind compared with the pot: a good pair isn't getting away.
  if (spr < 1 && part >= PART.middlePair) need -= 0.45 * (1 - spr);
  // Down to their last thirty big blinds, any pair will do.
  const last = clamp((32 - (s.effective + s.committed) / s.bb) / 16, 0, 1);
  if (part >= PART.weakPair) need -= d.commits * last;
  // They checked last street, so this bet means less.
  if (s.checkedThrough && reraised === 0) need -= 0.2;
  if (part < PART.straight) need += texture.scary * (0.15 + 0.5 * d.priceSense);

  // There's a hand each of them won't put down for one bet, whatever the price. A raise moves it.
  // Several times the pot is another matter for one pair: that's not a bet, it's an accusation.
  const absurd = part < PART.twoPair ? 0.5 * Math.log(Math.max(1, share / 3)) : 0;
  need = Math.min(
    need,
    d.holds[st] + absurd + 0.6 * reraised * d.fearsRaises + 0.4 * d.crowd * extra,
  );
  // Two bets' worth behind, or less, was always going in with an overpair or a good top pair.
  const room = (s.effective + s.committed) / Math.max(1, pot - s.toCall);
  if (st < 2 && part >= PART.bigPair) need -= 0.4 * clamp((3.2 - room) / 2, 0, 1);

  const felt =
    strength +
    d.proud * (pride(strength, part, table.beaten[i] as number, texture.scary) - strength);
  let made = ease(felt, need, 0.24);
  if (part === PART.air) {
    // King-high isn't a call because it feels like one. A cheap one on a whim, at most.
    const whim = st === 2 ? 0.12 : 0.5;
    made *= risked > 12 ? 0 : whim;
    // Two big cards and a bit of everything: one look, for a normal price. The turn is another
    // question, and by then it's usually "no".
    if (st === 0 && reraised === 0) {
      const hopes = (table.overcards[i] as number) * 0.32 + (table.backdoor[i] as number) * 0.36;
      const cheap = ease(-Math.log(share), -Math.log(0.62), 0.22) * (risked > 12 ? 0.4 : 1);
      made = Math.max(made, d.peels * hopes * cheap * Math.exp(-0.5 * extra));
    }
  } else if (part === PART.aceHigh) {
    if (reraised > 0 || risked > 45) made *= 0.12;
  } else {
    // Some of the time somebody with a pair just doesn't believe it.
    made = Math.max(
      made,
      (d.curious * Math.exp(-1.2 * reraised - 0.7 * extra)) / Math.max(1, share),
    );
  }

  let draw = 0;
  if (outs >= 3.5) {
    const next = outs / 47;
    // One card, or both when it's all-in and there's nothing left to pay on the turn.
    const hits = st === 0 ? (allIn ? 1.95 * next : 1.4 * next) : next;
    const left = allIn ? 0 : (s.effective - s.toCall) / (pot + s.toCall);
    const pays = 1 + Math.min(0.9, left * 0.28);
    let fair = (hits * pays * d.chases * (extra > 0 ? 1.08 : 1)) / Math.max(0.02, price);
    // Drawing to a flush when somebody may be full already: a small bet, sure.
    if (texture.paired) fair *= 1 - d.fussy;
    // Sticky people don't work the price out, but they do blink at a stack with one card to come.
    if (share > 1 && !allIn) fair *= share ** -(0.6 * d.balks);
    fair *= Math.exp(-0.7 * d.winces * stung);
    draw = ease(Math.log(fair), 0, 0.16);
    if (risked > 60 && st === 1) draw *= ease(hits * d.chases, price * 0.8, 0.04);
  }
  const continues = nuts ? 1 : 1 - (1 - made) * (1 - draw);

  // ---- Raising
  let raise = 0;
  let bluff = 0;
  if (s.canRaise) {
    let raiseNeed = d.raise[st] + reraised * 1.25 + d.crowd * 0.5 * extra;
    // Afraid of the next card, so they put a stop to it.
    if (st < 2) raiseNeed -= 0.35 * texture.wet;
    if (spr < 1.3 && st < 2) raiseNeed -= 0.9 * (1.3 - spr);
    // With a street's worth of betting left, top pair isn't raising. It's putting in the rest.
    if (st < 2 && part >= PART.topPair) {
      const rest = Math.max(last, clamp((3 - room) / 1.2, 0, 1));
      raiseNeed -= rest * d.commits * (1.2 + 2.6 * reraised);
    }
    if (part < PART.straight) raiseNeed += texture.scary * 0.8;
    // With cards to come a set is a set. On the river people look at what beats it first.
    const mine = st < 2 ? (strength + felt) / 2 : strength;
    raise = ease(mine, raiseNeed, st === 2 ? 0.17 : 0.25) * d.raiseOften;
    const haste = st < 2 ? hurry(texture.wet, d.calm, st, s.inPosition) : 1;
    raise *= haste;
    // Last chance to get paid.
    if (st === 2 && strength > 6) raise = Math.max(raise, 0.9);
    if (st === 2 && nuts) raise = 0.97;

    const appeal =
      part >= PART.middlePair && outs < 8
        ? 0
        : outs >= 11
          ? 1.7
          : outs >= 8
            ? 1.25
            : outs >= 4
              ? 0.5
              : st === 2 && part <= PART.weakPair
                ? before && ((before.flushDraw[i] as number) || (before.straightOuts[i] as number))
                  ? 1.3
                  : 0.6
                : 0.12;
    bluff = d.bluffRaise[st] * appeal * haste * Math.exp(-0.8 * extra);
    if (reraised > 0) bluff *= 0.22;
    if (s.toCall > 0.3 * s.effective) bluff *= 0.35;
    bluff = clamp(bluff * (1 - raise), 0, 0.6);
  }

  const out: Choice[] = [];
  if (raise + bluff > 0) {
    if (raise > 0) raiseSizes(out, spot, raise, strength, profile, "raise-value");
    if (bluff > 0) {
      raiseSizes(out, spot, bluff, strength, profile, outs >= 4 ? "raise-draw" : "raise-bluff");
    }
  }
  const rest = 1 - raise - bluff;
  const call = rest * continues;
  if (call > 0) {
    out.push({
      act: "call",
      p: call,
      why:
        strength > 4 && st < 2
          ? "slowplay"
          : draw > made
            ? "draw-call"
            : strength < 1.2
              ? "curious"
              : "made-call",
    });
  }
  const fold = rest - call;
  if (fold > 1e-6) {
    out.push({
      act: "fold",
      p: fold,
      why:
        outs >= 3.5
          ? "price-wrong"
          : strength < 1
            ? "nothing"
            : share > 0.75
              ? "too-dear"
              : "beaten",
    });
  }
  return out;
}

/** 0 on a board where the next card changes nothing (A-7-2), 1 where half the deck does (T-8-4, two suited). */
const moving = (wet: number) => clamp((wet - 0.15) / 0.5, 0, 1);

/**
 * How much of their raising is left on this board. When half the deck can beat a set, people can't
 * get the money in fast enough; when none of it can, waiting costs nothing and plenty of them do.
 * Acting last helps them wait, and so does having another street to do it on.
 */
export function hurry(wet: number, calm: number, st: number, inPosition: boolean): number {
  const still = calm + (st === 1 ? 0.3 * (1 - calm) : inPosition ? -0.12 * calm : 0);
  return still + (1 - still) * moving(wet);
}

function raiseSizes(
  out: Choice[],
  spot: PostflopSpot,
  p: number,
  strength: number,
  profile: Profile,
  why: Why,
) {
  const { s } = spot;
  const d = profile.dials;
  const times = (s.raises >= 2 ? 0.8 : 1) * d.raiseTimes;
  // A tiny bet gets raised to something real, not to three times nothing.
  const from = Math.max(s.currentBet, 0.28 * (s.pot - s.currentBet));
  const feels = clamp((strength - 3.5) / 3, -0.4, 0.8);
  const to = from * times * Math.exp(d.sizeTell * 0.55 * feels) + s.callers * s.currentBet;
  const spread = d.sizeSpread * 0.55;
  addSizes(
    out,
    "raise",
    p,
    [
      { to: to * (1 - spread), weight: 0.28 },
      { to, weight: 0.44 },
      { to: to * (1 + spread), weight: 0.28 },
    ],
    {
      minTo: s.minTo,
      maxTo: s.maxTo,
      cap: s.committed + s.effective,
      bb: s.bb,
      jamAt: 0.55,
    },
    why,
  );
}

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

  let need = d.value[st] + 0.65 * d.crowd * extra;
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
  if (huge) value *= 1 - d.slowplays * (1 - 0.6 * texture.wet);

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
          : nervous && d.sizeTell > 0.5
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
  // How good the hand feels, from a scared -0.6 to a proud +0.9.
  const feels = clamp((strength - 2.3) / 2.4, -0.6, 0.9);
  let middle = Math.log(d.size[st]) + d.sizeTell * feels;
  // People who think about the board bet more when it's wet and less when it's dry.
  if (d.sizeTell < 0.3) middle += (table.texture.wet - 0.35) * 0.45;
  if (st === 2 && d.sizeTell < 0.3 && (bluffing || strength > 4)) middle += 0.18;
  if (s.pot > 60 * s.bb) middle -= 0.12;
  const sizes: { to: number; weight: number }[] = [];
  // Nearly twice the pot is a turn and river idea.
  const most = st === 0 ? SIZES.length - 1 : SIZES.length;
  for (let k = 0; k < most; k++) {
    const away = ((LOG_SIZES[k] as number) - middle) / d.sizeSpread;
    const weight = Math.exp(-0.5 * away * away);
    if (weight > 0.02) sizes.push({ to: (SIZES[k] as number) * s.pot, weight });
  }
  if (!sizes.length) sizes.push({ to: Math.exp(middle) * s.pot, weight: 1 });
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
  const price = s.toCall / Math.max(1, s.pot + s.toCall);
  const reraised = Math.max(0, s.raises - 1);
  const allIn = s.toCall >= s.effective;
  const risked = s.toCall / s.bb;

  // ---- What they'd need to call
  let need = d.call[st] + d.priceSense * Math.log(clamp(s.betShare, 0.1, 6) / 0.5);
  need += d.crowd * (extra + 0.5 * s.callers);
  need += reraised * d.fearsRaises * (st === 0 ? 1 : st === 1 ? 1.15 : 1.3);
  // Everybody, however sticky, notices when it's a lot of money.
  if (risked > 30) need += (0.18 + 0.3 * d.priceSense) * Math.log(risked / 30);
  // ... and when it's nothing.
  if (price < 0.16) need -= (0.16 - price) * 6;
  // Little behind compared with the pot: a good pair isn't getting away.
  if (s.spr < 1 && part >= PART.middlePair) need -= 0.45 * (1 - s.spr);
  // They checked last street, so this bet means less.
  if (s.checkedThrough && reraised === 0) need -= 0.2;
  if (part < PART.straight) need += texture.scary * (0.15 + 0.5 * d.priceSense);

  let made = ease(strength, need, 0.24);
  if (part === PART.air) {
    // King-high isn't a call because it feels like one. A cheap one on a whim, at most.
    const whim = st === 2 ? 0.12 : 0.5;
    made *= risked > 12 ? 0 : whim;
  } else if (part === PART.aceHigh && (reraised > 0 || risked > 45)) made *= 0.12;

  let draw = 0;
  if (outs >= 3.5) {
    const next = outs / 47;
    // One card, or both when it's all-in and there's nothing left to pay on the turn.
    const hits = st === 0 ? (allIn ? 1.95 * next : 1.4 * next) : next;
    const left = allIn ? 0 : (s.effective - s.toCall) / Math.max(1, s.pot + s.toCall);
    const pays = 1 + Math.min(0.9, left * 0.28);
    const fair = (hits * pays * d.chases * (extra > 0 ? 1.08 : 1)) / Math.max(0.02, price);
    draw = ease(Math.log(fair), 0, 0.16);
    // A good price isn't the only thing: sticky people don't work it out, but they do blink at stacks.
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
    if (s.spr < 1.3 && st < 2) raiseNeed -= 0.9 * (1.3 - s.spr);
    if (part < PART.straight) raiseNeed += texture.scary * 0.8;
    raise = ease(strength, raiseNeed, st === 2 ? 0.17 : 0.25) * d.raiseOften;
    const dry = 1 - 0.6 * texture.wet;
    if (strength > 4 && st < 2) raise *= 1 - d.slowplays * dry;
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
    bluff = d.bluffRaise[st] * appeal * Math.exp(-0.8 * extra);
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
            : s.betShare > 0.75
              ? "too-dear"
              : "beaten",
    });
  }
  return out;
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
  const to = from * times * Math.exp(d.sizeTell * 0.35 * feels) + s.callers * s.currentBet;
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

/** Before the flop: the ranges in preflop-ranges.ts, with soft edges, quirks, prices and sizes. */
import { handName, toRange } from "../poker/ranges";
import { COMBOS, comboAt, HIGH, indexOf, LOW } from "./board";
import { addSizes, type Choice, clamp, ease } from "./choice";
import { HEADS_UP, PREFLOP } from "./preflop-ranges";
import type { Profile } from "./profile";
import type { Situation } from "./situation";

/** Hands by how well they do when all the money goes in, best first. The rest are worse than these. */
const ALL_IN_ORDER =
  "AA KK QQ AKs JJ AKo TT AQs AQo 99 AJs AJo KQs 88 ATs KQo 77 ATo KJs A9s KTs 66 QJs KJo A8s A9o A7s QTs A5s KTo 55 A6s A8o A4s K9s QJo JTs A7o A3s A5o A2s 44 K8s Q9s QTo A6o A4o K7s K9o J9s JTo T9s A3o 33 K6s A2o Q8s K5s K8o Q9o J8s T8s 98s K4s 22 K7o J9o T9o K3s Q7s K6o K2s Q8o 87s Q6s K5o J7s Q5s T7s 97s J8o T8o 76s K4o 98o Q4s 86s";

/** For each combo, the share of all hands at least as good as it, all-in. */
const ALL_IN_SHARE = new Float32Array(COMBOS).fill(1);
{
  const byName = new Map<string, number>();
  let sum = 0;
  for (const name of ALL_IN_ORDER.split(" ")) {
    sum += name.length === 2 ? 6 : name.endsWith("s") ? 4 : 12;
    byName.set(name, sum / COMBOS);
  }
  for (let i = 0; i < COMBOS; i++) ALL_IN_SHARE[i] = byName.get(handName(comboAt(i))) ?? 1;
}

interface Layer {
  /** How often each combo is in the range as written. */
  weight: Float32Array;
  /** For hands in it: how close to the bottom they are. For hands out of it: how close to getting in. */
  edge: Float32Array;
}

const layers = new Map<string, Layer>();

function layer(notation: string): Layer {
  const known = layers.get(notation);
  if (known) return known;
  const weight = new Float32Array(COMBOS);
  for (const { cards, weight: w } of toRange(notation).combos) weight[indexOf(cards)] = w;
  const cell = (hi: number, lo: number, suited: boolean) => {
    if (hi > 12 || lo < 0 || hi < lo) return -1;
    const a = hi * 4 + 3;
    const b = hi === lo ? lo * 4 : suited ? lo * 4 + 3 : lo * 4;
    return weight[indexOfIds(a, b)] as number;
  };
  const edge = new Float32Array(COMBOS);
  for (let i = 0; i < COMBOS; i++) {
    const hi = (HIGH[i] as number) >> 2;
    const lo = (LOW[i] as number) >> 2;
    const suited = hi !== lo && ((HIGH[i] as number) & 3) === ((LOW[i] as number) & 3);
    const inRange = (weight[i] as number) > 0;
    const step = inRange ? -1 : 1;
    // The hands just below (for one that's in) or just above (for one that's out).
    const near =
      hi === lo
        ? [cell(hi + step, lo + step, false)]
        : [
            lo + step === hi ? -1 : cell(hi, lo + step, suited),
            cell(hi + step, lo + step, suited),
            suited === inRange ? cell(hi, lo, !suited) : -1,
          ];
    const known = near.filter((w) => w >= 0);
    const share = known.length ? known.reduce((a, b) => a + b, 0) / known.length : inRange ? 1 : 0;
    edge[i] = inRange ? 1 - share : share;
  }
  const made = { weight, edge };
  layers.set(notation, made);
  return made;
}

function indexOfIds(a: number, b: number): number {
  return a > b ? (a * (a - 1)) / 2 + b : (b * (b - 1)) / 2 + a;
}

/** How often this combo is in the range for someone this loose. */
function often(notation: string, combo: number, loose: number): number {
  const { weight, edge } = layer(notation);
  const w = weight[combo] as number;
  const e = edge[combo] as number;
  if (w > 0) return w * (1 - clamp(0.1 - loose, 0, 0.9) * e);
  return clamp(0.08 + loose, 0, 0.8) * e * e;
}

/** Hands people raise bigger because they'd rather not see a flop with them. */
const NERVOUS = layer("JJ, TT, QQ:0.8, 99:0.7, AKo, AKs:0.8, KK:0.5, AA:0.4, AQo:0.4").weight;

export function preflop(s: Situation, combo: number, profile: Profile): Choice[] {
  const d = profile.dials;
  const r = PREFLOP[profile.type];
  const out: Choice[] = [];
  const bb = s.bb;
  const did = s.mine[0] ?? [];
  const limped = did.includes("limp");
  const raised = did.includes("raise");
  const called = did.includes("call");

  /** How much of the hands someone calls with can stand this price. 1 at normal ones. */
  const price = s.toCall / Math.max(1, s.pot - s.uncallable + s.toCall);
  const cost = (s.toCall / bb) * (price / 0.42);
  const share = ALL_IN_SHARE[combo] as number;
  const good = clamp((2.7 / Math.max(1, cost)) * d.callsJams, 0.012, 1);
  const deep = (s.effective - s.toCall) / Math.max(1, s.toCall) > 7;
  const stands = ease(Math.log(good / share), 0, 0.2);
  const affordable = (p: number) =>
    cost <= 9 ? p : p * Math.max(stands, deep && cost < 15 ? 0.55 : 0);
  // The nuts never fold, whatever the price.
  const aces = share <= 6 / COMBOS + 1e-6;

  /** 0 with a normal stack, 1 with about twenty-five big blinds or less: push or fold country. */
  const short = clamp((42 - (s.effective + s.committed) / bb) / 16, 0, 1);
  const last = (s.effective + s.committed) / bb < 14 ? 0.3 : 0;
  const pushes = short > 0 ? short * often(r.jam, combo, d.loose * 0.5 + last) : 0;
  /** What's left of the calling when there's nothing behind to win with it. */
  const patience = 1 - short * (1 - d.flatsShort);
  /** Calls are worked out for about $10 at $1/$2: more puts the fringe off, less brings it in. */
  const size = (s.committed + s.toCall) / bb;
  const range = (notation: string, extra = 0) =>
    often(notation, combo, d.loose + extra - clamp(0.22 * Math.log(size / 5), -0.12, 0.3)) *
    (size > 5.5 ? Math.exp(-0.5 * d.priceSense * Math.log(size / 5.5)) : 1);

  let raise = 0;
  let call = 0;
  let raiseWhy: Choice["why"] = "open";
  let callWhy: Choice["why"] = "flat";

  if (s.raises === 0) {
    const free = s.canCheck;
    const list = s.limpers > 0 || free ? r.iso : r.open;
    const seat = s.seat === "big" && !free ? "small" : s.seat;
    raise = often(list[free ? "big" : seat], combo, d.raisy + d.loose * 0.5);
    raiseWhy = s.limpers > 0 ? "iso" : "open";
    if (free) {
      call = 1 - raise;
      callWhy = "free-look";
    } else {
      // More limpers, better price: everybody loosens up a touch.
      call = (1 - raise) * often(r.limp[seat], combo, d.loose + Math.min(3, s.limpers) * 0.04);
      callWhy = s.limpers > 0 ? "peek" : "limp";
    }
    // With a short stack there's no point limping a hand you'd push over a raise.
    if (!free && pushes > 0) {
      raise = Math.max(raise, 0.85 * pushes);
      call = Math.min(call * (0.4 + 0.6 * patience), 1 - raise);
    }
    // Heads-up the button plays most hands: the raisers raise them, the rest come along.
    if (s.players === 2) {
      const duel = HEADS_UP[profile.type];
      raise = Math.max(raise, (free ? 0.6 : 0.9) * often(duel.raise, combo, d.raisy));
      call = free
        ? 1 - raise
        : Math.max(Math.min(call, 1 - raise), (1 - raise) * often(duel.play, combo, d.loose));
    }
  } else if (s.raises === 1 && limped) {
    raise = Math.max(often(r.limpRaise, combo, 0), 0.8 * pushes);
    raiseWhy = pushes > 0 ? "jam" : "trap-raise";
    call = affordable((1 - raise) * d2(r.limpCalls, s, d.priceSense));
    callWhy = "peek";
  } else if (s.raises === 1) {
    const from =
      s.aggressorSeat === "early" || s.aggressorSeat === "middle" || s.callers > 1
        ? "early"
        : "late";
    raise = often(r.threeBet[from], combo, d.raisy);
    raiseWhy = share > 0.09 ? "three-bet-light" : "three-bet";
    // A very big raise takes the light ones out.
    if (cost > 11 && share > 0.09) raise *= 0.25;
    // Short, the big hands and the pretty good ones go in now. The rest mostly wait for one.
    if (pushes > raise) {
      raise = pushes;
      raiseWhy = "jam";
    }
    // Their own straddle is a blind: most of the price is paid and nobody acts behind them. The
    // people who like to put one out also hate to see it go.
    const straddled = s.seat !== "big" && !did.length && s.committed >= bb;
    const flat = straddled || s.seat === "big" ? r.call.big : r.call[from];
    call = affordable((1 - raise) * range(flat, straddled ? 0.3 * d.straddles : 0) * patience);
    if (s.players === 2) {
      const duel = HEADS_UP[profile.type];
      raise = Math.max(raise, 0.7 * often(r.threeBet.late, combo, d.raisy + 0.15));
      call = Math.max(call, affordable((1 - raise) * 0.85 * range(duel.play) * patience));
    }
    // The small blind has the worst seat and people half know it.
    if (s.seat === "small") call *= 1 - Math.min(0.5, d.priceSense * 0.7);
  } else if (s.raises === 2) {
    const cold = !raised && !limped && !called;
    raise = often(r.fourBet, combo, d.raisy) * (cold && share > 0.02 ? 0.3 : 1);
    raiseWhy = share > 0.05 ? "three-bet-light" : "three-bet";
    // Acting last makes the fringe worth a look.
    const base = often(r.callThreeBet, combo, d.loose + (raised && s.inPosition ? 0.12 : 0));
    // About $32 over their $10 is the usual price. The more it is past that, the fewer come.
    const dear = Math.min(1, ((16 * bb) / (s.committed + s.toCall)) ** (1.2 * d.priceSense));
    call = affordable(
      (1 - raise) * base * dear * (raised ? 1 : cold ? 0.35 + 0.15 * d.callsJams : 0.6),
    );
    // A short stack's shove over their own raise: there's no more betting, so it's a price.
    if (raised && s.aggressorAllIn && s.callers === 0) call = Math.max(call, (1 - raise) * stands);
  } else {
    raise = share <= 12 / COMBOS + 1e-6 ? 0.85 : stands * (share < 0.04 ? 0.3 : 0);
    raiseWhy = "three-bet";
    call = (1 - raise) * stands;
  }

  if (aces && s.raises > 0) call = 1 - raise;
  // A hand this good isn't folding to a normal raise.
  else if (share <= 0.0165 && s.raises <= 2 && s.toCall < 45 * bb)
    call = Math.max(call, 0.97 * (1 - raise));
  raise = clamp(raise, 0, 1);
  call = clamp(call, 0, 1 - raise);
  if (!s.canRaise) {
    call = Math.min(1, call + raise);
    raise = 0;
  }

  // Most of the stack is going in anyway.
  const jamming = s.toCall > 0.33 * (s.stack + s.committed);
  if (raise > 0) {
    const tell = Math.exp(d.openTell * (NERVOUS[combo] as number));
    let to: number;
    if (s.raises === 0) {
      const early = s.seat === "early" ? 0.4 : s.seat === "button" || s.seat === "late" ? -0.4 : 0;
      to = (d.open + early + s.limpers + (s.seat === "small" || s.seat === "big" ? 1 : 0)) * bb;
      // Nobody opens a straddled pot to five straddles.
      if (s.bb > 0 && s.effective < 40 * bb) to = Math.min(to, 4 * bb + s.limpers * bb);
    } else if (s.raises === 1) {
      to = s.currentBet * (s.inPosition ? 3.1 : 3.8) + s.callers * s.currentBet * 0.9;
    } else to = s.currentBet * 2.4;
    to *= tell;
    const spread = s.raises === 0 ? d.openSpread : d.openSpread * 0.6;
    addSizes(
      out,
      "raise",
      raise,
      jamming
        ? [{ to: s.maxTo, weight: 1 }]
        : [
            { to: to * (1 - spread), weight: 0.27 },
            { to, weight: 0.46 },
            { to: to * (1 + spread * 1.3), weight: 0.27 },
          ],
      {
        minTo: s.minTo,
        maxTo: s.maxTo,
        cap: s.committed + s.effective,
        bb,
        jamAt: s.raises === 0 ? 0.5 : 0.42,
      },
      jamming ? "jam" : raiseWhy,
    );
  }
  if (call > 0) out.push({ act: s.canCheck ? "check" : "call", p: call, why: callWhy });
  const fold = 1 - raise - call;
  if (fold > 1e-6) {
    out.push(
      s.canCheck
        ? { act: "check", p: fold, why: "free-look" }
        : { act: "fold", p: fold, why: cost > 7 && share < 0.2 ? "price-wrong" : "no-hand" },
    );
  }
  return out;
}

/** The share of a limping range that calls a raise, less when the raise is big and they mind. */
function d2(share: number, s: Situation, priceSense: number): number {
  const size = (s.committed + s.toCall) / s.bb;
  return share * Math.exp(-priceSense * 0.5 * Math.max(0, Math.log(size / 5)));
}

/** The 169-hand share a combo belongs to when it all goes in: for tests and explanations. */
export function allInShare(cards: readonly string[]): number {
  return ALL_IN_SHARE[indexOf(cards)] as number;
}

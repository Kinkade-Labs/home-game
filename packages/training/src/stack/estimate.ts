/**
 * What each thing you could have done is worth, on average, against everything they could have had:
 * their range from the bots' own policy, the cards to come dealt over and over, and the hand played
 * to the end each time. It's an estimate. The opponents are our bots, and your half of the rest of
 * the hand is the best of a few simple plans, not perfect play, so small differences mean nothing.
 *
 * It needs the hidden half of a hand (`runDeal`), so it only looks at hands that are over.
 */
import {
  type Action,
  act,
  type Card,
  type HandState,
  handView,
  type LogEvent,
  NLHE,
  type Options,
  type Random,
  randomBelow,
  seededRandom,
} from "@home-game/dealer";
import { decide, makeProfile, type Profile, rangeAfter } from "../bots";
import { cardId, cardOf } from "../poker/cards";
import type { WeightedCombo } from "../poker/types";
import { HERO_ID } from "../spot/play";
import { money, sizeWords } from "../spot/words";
import type { StackDecision } from "./play";

type BetOptions = Extract<Options, { kind: "bet" }>;

/** One street of a simple plan: bet this share of the pot if you can, or check. */
export type Step = number | "check";

/** How you'd play the streets after this one. */
export interface Plan {
  /** The next street, then the one after. */
  steps: Step[];
  /** What you do when somebody bets or raises. */
  facing: "call" | "fold";
}
/** `Plan`, or leave it to a decent regular. */
export type Follow = Plan | "reg";

export interface OptionValue {
  action: Action;
  /** "Check", "Call $40", "Bet $70 (two-thirds pot)". */
  label: string;
  /** Chips you end up with, on average, over folding now. In cents. */
  ev: number;
  /** How far off that could easily be. */
  give: number;
  /** The best way we found to carry on. */
  follow: Follow;
}

const REG: Profile = makeProfile({ type: "reg", seed: 7, tendencies: [] });
const CARD_COUNT = 52;

const optionsAt = (state: HandState): BetOptions | null => {
  const o = handView(state, HERO_ID, NLHE).options;
  return o?.kind === "bet" ? o : null;
};
const potOf = (state: HandState) =>
  Object.values(state.players).reduce((sum, p) => sum + p.total, 0);

/** Whole dollars, and fives from $100: the way people bet. */
export function roundBet(cents: number): number {
  const step = cents >= 10_000 ? 500 : 100;
  return Math.round(cents / step) * step;
}

/** A bet (or raise) of this share of the pot, kept legal. Null when they can't. */
export function betOf(state: HandState, share: number): Action | null {
  const o = optionsAt(state);
  if (!o?.canRaise) return null;
  const p = state.players[HERO_ID];
  const called = (p?.committed ?? 0) + o.toCall;
  const most = reach(state);
  const wanted = roundBet(called + share * (potOf(state) + o.toCall));
  // Nearly everything they can call is everything.
  const to = wanted >= most * 0.85 ? most : wanted;
  return {
    type: o.opening ? "bet" : "raise",
    to: Math.max(o.minTo, Math.min(o.maxTo, to)),
  };
}

/** The most anybody still in could put in against you this round: betting more is the same bet. */
function reach(state: HandState): number {
  return Math.max(
    0,
    ...Object.values(state.players)
      .filter((p) => p.id !== HERO_ID && !p.folded)
      .map((p) => p.committed + p.stack),
  );
}

/** What's worth comparing at a decision, with the one they made in it. */
export function sensible(state: HandState, made?: Action): Action[] {
  const o = optionsAt(state);
  if (!o) return [];
  const out: Action[] = o.canCheck ? [{ type: "check" }] : [{ type: "fold" }, { type: "call" }];
  const preflop = boardSize(state) === 0;
  const shares = o.opening ? [1 / 3, 2 / 3, 1, 1.6] : preflop ? [1, 1.8] : [0.6, 1.1];
  const stackInPots = reach(state) / Math.max(1, potOf(state));
  if (o.canRaise) {
    for (const share of [...shares, ...(stackInPots <= 4 ? [100] : [])]) {
      const bet = betOf(state, share);
      if (bet && !out.some((a) => same(a, bet))) out.push(bet);
    }
  }
  if (made && !out.some((a) => same(a, made))) {
    // Near enough to one of ours that ours would only blur it.
    const near = out.findIndex(
      (a) => "to" in a && "to" in made && Math.abs(a.to - made.to) <= made.to * 0.12,
    );
    if (near >= 0) out.splice(near, 1, made);
    else out.push(made);
  }
  return out;
}

export const same = (a: Action, b: Action): boolean =>
  a.type === b.type && ("to" in a ? a.to : 0) === ("to" in b ? b.to : 0);

/** Said as a choice, not as something that happened. */
export function labelFor(state: HandState, action: Action): string {
  const o = optionsAt(state);
  if (action.type === "check") return "Check";
  if (action.type === "fold") return "Fold";
  if (action.type === "call") return `Call ${money((o?.toCall ?? 0) / 100)}`;
  if (!("to" in action) || !o) return action.type;
  if (action.to >= Math.min(o.allInTo, reach(state))) return "All in";
  const amount = money(action.to / 100);
  return action.type === "bet"
    ? `Bet ${amount} (${sizeWords(action.to / Math.max(1, potOf(state)))})`
    : `Raise to ${amount}`;
}

/** The plans to try for the streets left after this one. */
function follows(streetsLeft: number): Follow[] {
  const calls: Plan["facing"][] = ["call", "fold"];
  if (streetsLeft === 0) return calls.map((facing) => ({ steps: [], facing }));
  const step: Step[] = ["check", 0.67];
  const steps: Step[][] =
    streetsLeft === 1 ? step.map((a) => [a]) : step.flatMap((a) => step.map((b) => [a, b]));
  return [...steps.flatMap((s) => calls.map((facing) => ({ steps: s, facing }))), "reg"];
}

const boardSize = (state: HandState) => state.boards[0]?.length ?? 0;
const streetOf = (size: number) => (size === 0 ? 0 : size - 2);

/** One deal of what can't be seen: their hands and the cards to come. */
interface Unseen {
  holes: Record<string, readonly Card[]>;
  /** The rest of the board, in the order it comes. */
  board: Card[];
  dice: number;
}

/** Plays the hand out from the decision, and says what you ended up with. */
function playOut(input: {
  state: HandState;
  log: readonly LogEvent[];
  unseen: Unseen;
  profiles: Record<string, Profile>;
  first: Action;
  follow: Follow;
}): number {
  const { unseen, profiles, first, follow } = input;
  const { state: from } = input;
  const at = streetOf(boardSize(from));
  const dice = seededRandom(unseen.dice);
  const known = new Set<Card>([
    ...unseen.board,
    ...(from.boards[0] ?? []),
    ...Object.values(unseen.holes).flat(),
    ...(from.players[HERO_ID]?.hole ?? []),
  ]);
  const filler = Array.from({ length: CARD_COUNT }, (_, i) => cardOf(i)).filter(
    (c) => !known.has(c),
  );
  let state: HandState = {
    ...from,
    // The top of the deck is its end.
    deck: [...filler, ...[...unseen.board].reverse()],
    players: Object.fromEntries(
      Object.entries(from.players).map(([id, p]) => {
        const hole = unseen.holes[id];
        return [id, hole ? { ...p, hole: [...hole] } : p];
      }),
    ),
  };
  const log = [...input.log];
  const step = (id: string, action: Action) => {
    const out = act(state, id, action, NLHE, dice);
    state = out.state;
    log.push(...out.events);
  };
  step(HERO_ID, first);
  for (let guard = 0; state.phase !== "done" && guard < 60; guard++) {
    // Folded: whatever happens now isn't ours.
    if (state.players[HERO_ID]?.folded) break;
    const id = state.toAct;
    if (!id) throw new Error("The hand got stuck.");
    if (id !== HERO_ID) {
      const profile = profiles[id];
      const view = handView(state, id, NLHE);
      const can = view.options?.kind === "bet" && view.options.canCheck;
      const move = profile && unseen.holes[id] && decide({ view, log, profile, random: dice });
      step(id, move || { type: can ? "check" : "fold" });
      continue;
    }
    step(HERO_ID, carryOn(state, log, follow, streetOf(boardSize(state)) - at, dice));
  }
  const me = state.players[HERO_ID];
  return me?.stack ?? 0;
}

function carryOn(
  state: HandState,
  log: readonly LogEvent[],
  follow: Follow,
  later: number,
  dice: Random,
): Action {
  const o = optionsAt(state) as BetOptions;
  if (follow === "reg") {
    const view = handView(state, HERO_ID, NLHE);
    return decide({ view, log, profile: REG, random: dice }) ?? { type: "check" };
  }
  if (!o.canCheck) return { type: follow.facing };
  const step = later > 0 ? follow.steps[later - 1] : "check";
  if (step === undefined || step === "check") return { type: "check" };
  return betOf(state, step) ?? { type: "check" };
}

/** Deals their hands from what they could have, spread evenly over it, and the rest of the board. */
function deals(
  decision: StackDecision,
  profiles: Record<string, Profile>,
  count: number,
  seed: number,
  actual?: { holes: Record<string, readonly Card[]>; board?: Card[] },
): Unseen[] {
  const { state, log } = decision;
  const random = seededRandom(seed);
  const board = state.boards[0] ?? [];
  const mine = state.players[HERO_ID]?.hole ?? [];
  const others = Object.values(state.players).filter(
    (p) => p.id !== HERO_ID && !p.folded && profiles[p.id],
  );
  const ranges = others.map((p) => ({
    id: p.id,
    pick: spread(
      rangeAfter({ profile: profiles[p.id] as Profile, player: p.id, log, dead: mine }).combos,
      count,
      random,
    ),
  }));
  const out: Unseen[] = [];
  for (let i = 0; i < count; i++) {
    const gone = new Set<number>([...board, ...mine].map(cardId));
    const holes: Record<string, readonly Card[]> = {};
    let clash = false;
    for (const { id, pick } of ranges) {
      const cards = actual?.holes[id] ?? pick(i, gone);
      if (!cards) {
        clash = true;
        break;
      }
      holes[id] = cards;
      for (const c of cards) gone.add(cardId(c));
    }
    if (clash) continue;
    const rest: Card[] = actual?.board ? actual.board.slice(board.length) : [];
    while (board.length + rest.length < 5) {
      const id = randomBelow(random, CARD_COUNT);
      if (gone.has(id)) continue;
      gone.add(id);
      rest.push(cardOf(id));
    }
    out.push({ holes, board: rest, dice: random.nextUint32() });
  }
  return out;
}

/** Picks hands by weight, evenly spaced through the range, so a few hundred cover it well. */
function spread(combos: readonly WeightedCombo[], count: number, random: Random) {
  const total = combos.reduce((sum, c) => sum + c.weight, 0);
  const upTo: number[] = [];
  let sum = 0;
  for (const c of combos) {
    sum += c.weight;
    upTo.push(sum);
  }
  const at = (x: number): readonly Card[] | undefined => {
    let low = 0;
    let high = upTo.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if ((upTo[mid] as number) > x) high = mid;
      else low = mid + 1;
    }
    return combos[low]?.cards;
  };
  const places = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = randomBelow(random, i + 1);
    [places[i], places[j]] = [places[j] as number, places[i] as number];
  }
  const roll = () => randomBelow(random, 1_000_000) / 1_000_000;
  return (i: number, gone: ReadonlySet<number>): readonly Card[] | null => {
    if (!total) return null;
    let cards = at((((places[i] as number) + roll()) / count) * total);
    for (let tries = 0; tries < 30; tries++) {
      if (cards && !cards.some((c) => gone.has(cardId(c)))) return cards;
      cards = at(roll() * total);
    }
    return null;
  };
}

export interface EstimateInput {
  decision: StackDecision;
  profiles: Record<string, Profile>;
  /** What to compare. Default: the sensible ones and the one they made. */
  options?: Action[];
  /** Hands dealt. More is steadier and slower. */
  count?: number;
  seed?: number;
  /** For authors: the cards they really had, and the board that really came. */
  actual?: { holes: Record<string, readonly Card[]>; board?: Card[] };
}

/** Every option's worth, best first. */
export function estimate(input: EstimateInput): OptionValue[] {
  const { decision, profiles, count = 260, seed = 11, actual } = input;
  const { state, log } = decision;
  const options = input.options ?? sensible(state, decision.action);
  const now = state.players[HERO_ID]?.stack ?? 0;
  const left = Math.max(0, 3 - streetOf(boardSize(state)));
  const unseen = deals(decision, profiles, count, seed, actual);
  const tries = options.map((action) => ({
    action,
    plans: (action.type === "fold" ? [{ steps: [], facing: "fold" } as Plan] : follows(left)).map(
      (follow) => ({ follow, sum: 0, squares: 0, n: 0 }),
    ),
  }));
  // Everything gets a look; only each option's best few ways of carrying on get the whole run.
  const look = Math.min(70, unseen.length);
  unseen.forEach((u, i) => {
    if (i === look) {
      for (const t of tries)
        t.plans = t.plans.sort((a, b) => b.sum / b.n - a.sum / a.n).slice(0, 2);
    }
    for (const { action, plans } of tries) {
      if (action.type === "fold") {
        for (const p of plans) p.n++;
        continue;
      }
      for (const p of plans) {
        const got = playOut({ state, log, unseen: u, profiles, first: action, follow: p.follow });
        p.sum += got - now;
        p.squares += (got - now) ** 2;
        p.n++;
      }
    }
  });
  return tries
    .map(({ action, plans }) => {
      const best = [...plans].sort((a, b) => b.sum / b.n - a.sum / a.n)[0];
      if (!best?.n) throw new Error("Nobody can have anything here.");
      const ev = best.sum / best.n;
      return {
        action,
        label: labelFor(state, action),
        ev,
        give: Math.sqrt(Math.max(0, best.squares / best.n - ev ** 2) / best.n),
        follow: best.follow,
      };
    })
    .sort((a, b) => b.ev - a.ev);
}

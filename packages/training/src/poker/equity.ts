/**
 * Equity: how often a hand, or a whole range, wins from here if every card is dealt and nobody
 * folds. Counted exactly when there are few enough deals to count (from the flop on, heads up, and
 * one hand against one hand before it), otherwise sampled with a seed so the answer never wobbles.
 */
import { type Random, seededRandom } from "@home-game/dealer";
import { cardId, cardOf, comboIndex, noOverlap, toBoard, toCards, toCombo, unseen } from "./cards";
import { masksOf, scoreMasks } from "./evaluator";
import { handName, liveCombos } from "./ranges";
import type {
  CardsLike,
  Combo,
  ComboEquity,
  Equity,
  EquityBuckets,
  EquityInput,
  RangeEquity,
  RangeLike,
  RangeOptions,
  WeightedCombo,
} from "./types";

/** Count every deal up to this many; sample beyond it. About a tenth of a second. */
const COUNT_UP_TO = 2_000_000;
const DEALS = 50_000;
const BOARDS = 1_500;

/** A range's live combos laid out in typed arrays, with the board's masks filled in per runout. */
interface Packed {
  size: number;
  hi: Uint8Array;
  lo: Uint8Array;
  weight: Float64Array;
  /** Running total of the weights, for sampling. */
  upTo: Float64Array;
  masks: [Int32Array, Int32Array, Int32Array, Int32Array];
}

function pack(combos: readonly WeightedCombo[]): Packed {
  const size = combos.length;
  const packed: Packed = {
    size,
    hi: new Uint8Array(size),
    lo: new Uint8Array(size),
    weight: new Float64Array(size),
    upTo: new Float64Array(size),
    masks: [new Int32Array(size), new Int32Array(size), new Int32Array(size), new Int32Array(size)],
  };
  let sum = 0;
  for (let i = 0; i < size; i++) {
    const { cards, weight } = combos[i] as WeightedCombo;
    const hi = cardId(cards[0]);
    const lo = cardId(cards[1]);
    packed.hi[i] = hi;
    packed.lo[i] = lo;
    packed.weight[i] = weight;
    sum += weight;
    packed.upTo[i] = sum;
    const into = (id: number) => {
      const masks = packed.masks[(id & 3) as 0 | 1 | 2 | 3];
      masks[i] = (masks[i] as number) | (1 << (id >> 2));
    };
    into(hi);
    into(lo);
  }
  return packed;
}

function scoreOf(range: Packed, i: number, board: Int32Array): number {
  return scoreMasks(
    (board[0] as number) | (range.masks[0][i] as number),
    (board[1] as number) | (range.masks[1][i] as number),
    (board[2] as number) | (range.masks[2][i] as number),
    (board[3] as number) | (range.masks[3][i] as number),
  );
}

function choose(n: number, k: number): number {
  let out = 1;
  for (let i = 0; i < k; i++) out = (out * (n - i)) / (i + 1);
  return Math.round(out);
}

/**
 * Calls `each` with every way to deal `need` more cards from `deck`: `masks` starts as the known
 * board and holds each full board in turn, and `used` marks the cards just dealt. No allocation, so
 * a million boards is nothing.
 */
function runouts(
  deck: readonly number[],
  need: number,
  masks: Int32Array,
  used: Uint8Array,
  each: () => void,
) {
  const walk = (start: number, left: number) => {
    if (left === 0) {
      each();
      return;
    }
    for (let i = start; i <= deck.length - left; i++) {
      const id = deck[i] as number;
      const suit = id & 3;
      const bit = 1 << (id >> 2);
      masks[suit] = (masks[suit] as number) | bit;
      used[id] = 1;
      walk(i + 1, left - 1);
      masks[suit] = (masks[suit] as number) ^ bit;
      used[id] = 0;
    }
  };
  walk(0, need);
}

function below(random: Random, n: number): number {
  return Math.floor((random.nextUint32() / 0x1_0000_0000) * n);
}

/** `need` different cards from `deck`, by a partial shuffle in place. */
function dealSome(deck: number[], need: number, random: Random, into: number[]) {
  for (let i = 0; i < need; i++) {
    const j = i + below(random, deck.length - i);
    const card = deck[j] as number;
    deck[j] = deck[i] as number;
    deck[i] = card;
    into[i] = card;
  }
}

/**
 * How a hand does against one opponent's range or several. `win`, `tie` and `equity` are 0..1;
 * equity is your share of the pot, ties split.
 */
export function equity(input: EquityInput): Equity {
  const hand = toCombo(input.hand);
  const board = toBoard(input.board ?? []);
  const dead = toCards(input.dead ?? []);
  noOverlap(hand, board, dead);
  const ranges = input.ranges ?? (input.range === undefined ? [] : [input.range]);
  if (ranges.length === 0) throw new RangeError("Equity needs at least one range to be against");
  const gone = [...hand, ...board, ...dead];
  const them = ranges.map((range, i) => {
    const live = liveCombos(range, gone);
    if (live.length === 0) {
      throw new RangeError(`Range ${i + 1} has no hands left once the cards you can see are out`);
    }
    return pack(live);
  });

  const need = 5 - board.length;
  const deck = unseen(gone.map(cardId));
  let holdings = 1;
  for (const range of them) holdings *= range.size;
  const deals = holdings * choose(deck.length - 2 * them.length, need);
  const known = board.map(cardId);
  const hero = pack([{ cards: hand, weight: 1 }]);
  if (deals <= COUNT_UP_TO) return countDeals(hero, them, known, deck, need);
  return sampleDeals(hero, them, known, deck, need, input.samples ?? DEALS, input.seed ?? 1);
}

function countDeals(
  hero: Packed,
  them: readonly Packed[],
  known: readonly number[],
  deck: readonly number[],
  need: number,
): Equity {
  let total = 0;
  let win = 0;
  let tie = 0;
  let share = 0;
  let trials = 0;
  const used = new Uint8Array(52);
  const base = masksOf(known);
  const scores = them.map((range) => new Int32Array(range.size));

  runouts(deck, need, base, used, () => {
    const mine = scoreOf(hero, 0, base);
    // One opponent is nearly every call, so it gets the straight loop.
    if (them.length === 1) {
      const range = them[0] as Packed;
      for (let i = 0; i < range.size; i++) {
        if (used[range.hi[i] as number] || used[range.lo[i] as number]) continue;
        const weight = range.weight[i] as number;
        const theirs = scoreOf(range, i, base);
        total += weight;
        trials++;
        if (mine > theirs) win += weight;
        else if (mine === theirs) tie += weight;
      }
    } else {
      them.forEach((range, r) => {
        const into = scores[r] as Int32Array;
        for (let i = 0; i < range.size; i++) into[i] = scoreOf(range, i, base);
      });
      const seat = (r: number, weight: number, best: number, tied: number) => {
        if (r === them.length) {
          total += weight;
          trials++;
          if (best > mine) return;
          if (tied === 0) win += weight;
          else tie += weight;
          share += weight / (tied + 1);
          return;
        }
        const range = them[r] as Packed;
        for (let i = 0; i < range.size; i++) {
          const hi = range.hi[i] as number;
          const lo = range.lo[i] as number;
          if (used[hi] || used[lo]) continue;
          used[hi] = 1;
          used[lo] = 1;
          const theirs = (scores[r] as Int32Array)[i] as number;
          seat(
            r + 1,
            weight * (range.weight[i] as number),
            theirs > best ? theirs : best,
            tied + (theirs === mine ? 1 : 0),
          );
          used[hi] = 0;
          used[lo] = 0;
        }
      };
      seat(0, 1, 0, 0);
    }
  });
  if (total === 0) throw new RangeError("Those ranges can't all be dealt at once");
  if (them.length === 1) share = win + tie / 2;
  return { win: win / total, tie: tie / total, equity: share / total, exact: true, trials };
}

function sampleDeals(
  hero: Packed,
  them: readonly Packed[],
  known: readonly number[],
  deck: number[],
  need: number,
  samples: number,
  seed: number,
): Equity {
  const random = seededRandom(seed);
  const used = new Uint8Array(52);
  const base = new Int32Array(4);
  const start = masksOf(known);
  const at = new Int32Array(them.length);
  let win = 0;
  let tie = 0;
  let share = 0;
  let trials = 0;
  let misses = 0;
  while (trials < samples) {
    // Everyone draws a hand from their range on their own; a clash throws the whole deal back,
    // which keeps the hands that do come out in the right proportions.
    let dealt = 0;
    for (; dealt < them.length; dealt++) {
      const range = them[dealt] as Packed;
      const i = pick(range, random);
      const hi = range.hi[i] as number;
      const lo = range.lo[i] as number;
      if (used[hi] || used[lo]) break;
      at[dealt] = i;
      used[hi] = 1;
      used[lo] = 1;
    }
    if (dealt === them.length) {
      base.set(start);
      for (let left = need; left > 0; ) {
        const id = deck[below(random, deck.length)] as number;
        if (used[id]) continue;
        used[id] = 1;
        base[id & 3] = (base[id & 3] as number) | (1 << (id >> 2));
        left--;
      }
      const mine = scoreOf(hero, 0, base);
      let best = 0;
      let tied = 0;
      for (let r = 0; r < them.length; r++) {
        const theirs = scoreOf(them[r] as Packed, at[r] as number, base);
        if (theirs > best) best = theirs;
        if (theirs === mine) tied++;
      }
      trials++;
      if (best <= mine) {
        if (tied === 0) win++;
        else tie++;
        share += 1 / (tied + 1);
      }
    } else if (++misses > 20_000 && trials === 0) {
      throw new RangeError("Those ranges can't all be dealt at once");
    }
    used.fill(0);
  }
  return {
    win: win / trials,
    tie: tie / trials,
    equity: share / trials,
    exact: false,
    trials,
  };
}

function pick(range: Packed, random: Random): number {
  const total = range.upTo[range.size - 1] as number;
  const want = (random.nextUint32() / 0x1_0000_0000) * total;
  let low = 0;
  let high = range.size - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((range.upTo[middle] as number) > want) high = middle;
    else low = middle + 1;
  }
  return low;
}

/** A range's live combos in order of strength on one full board. */
class Ladder {
  private readonly keys: Float64Array;
  readonly order: Int32Array;
  readonly score: Int32Array;
  size = 0;

  constructor(readonly range: Packed) {
    this.keys = new Float64Array(range.size);
    this.order = new Int32Array(range.size);
    this.score = new Int32Array(range.size);
  }

  deal(board: Int32Array, used: Uint8Array) {
    const { range, keys } = this;
    let n = 0;
    for (let i = 0; i < range.size; i++) {
      if (used[range.hi[i] as number] || used[range.lo[i] as number]) continue;
      // The score in front, the place in the range behind: sorting the number sorts both.
      keys[n++] = scoreOf(range, i, board) * 2048 + i;
    }
    keys.subarray(0, n).sort();
    for (let k = 0; k < n; k++) {
      const key = keys[k] as number;
      const score = Math.floor(key / 2048);
      this.score[k] = score;
      this.order[k] = key - score * 2048;
    }
    this.size = n;
  }
}

/**
 * How every combo of `a` does against all of `b`. On each full board both ranges are sorted and
 * walked together once; hands sharing a card are taken back out with per-card totals.
 */
export function rangeVsRange(
  a: RangeLike,
  b: RangeLike,
  board: CardsLike = [],
  options: RangeOptions = {},
): RangeEquity {
  const flop = toBoard(board);
  const dead = toCards(options.dead ?? []);
  noOverlap(flop, dead);
  const gone = [...flop, ...dead];
  const ours = liveCombos(a, gone);
  const theirs = liveCombos(b, gone);
  if (ours.length === 0 || theirs.length === 0) {
    throw new RangeError("One of those ranges has no hands left on this board");
  }
  const us = new Ladder(pack(ours));
  const them = new Ladder(pack(theirs));
  const known = flop.map(cardId);
  const deck = unseen(gone.map(cardId));
  const need = 5 - flop.length;

  const wins = new Float64Array(ours.length);
  const ties = new Float64Array(ours.length);
  const totals = new Float64Array(ours.length);
  const used = new Uint8Array(52);
  const base = masksOf(known);
  const allBy = new Float64Array(52);
  const lessBy = new Float64Array(52);
  const sameBy = new Float64Array(52);
  // The weight of our exact combo in their range: taken out twice below, so put back once.
  const twin = new Float64Array(ours.length);
  const place = new Map<number, number>();
  for (let i = 0; i < them.range.size; i++) {
    const { hi, lo, weight } = them.range;
    place.set(comboIndex(hi[i] as number, lo[i] as number), weight[i] as number);
  }
  for (let i = 0; i < us.range.size; i++) {
    const { hi, lo } = us.range;
    twin[i] = place.get(comboIndex(hi[i] as number, lo[i] as number)) ?? 0;
  }

  let boards = 0;
  const showdown = () => {
    boards++;
    us.deal(base, used);
    them.deal(base, used);
    allBy.fill(0);
    lessBy.fill(0);
    let all = 0;
    const theirRange = them.range;
    const add = (by: Float64Array, i: number, weight: number) => {
      const hi = theirRange.hi[i] as number;
      const lo = theirRange.lo[i] as number;
      by[hi] = (by[hi] as number) + weight;
      by[lo] = (by[lo] as number) + weight;
    };
    for (let k = 0; k < them.size; k++) {
      const i = them.order[k] as number;
      const weight = theirRange.weight[i] as number;
      all += weight;
      add(allBy, i, weight);
    }
    let less = 0;
    let next = 0;
    for (let k = 0; k < us.size; ) {
      const score = us.score[k] as number;
      while (next < them.size && (them.score[next] as number) < score) {
        const i = them.order[next++] as number;
        const weight = theirRange.weight[i] as number;
        less += weight;
        add(lessBy, i, weight);
      }
      let same = 0;
      sameBy.fill(0);
      while (next < them.size && them.score[next] === score) {
        const i = them.order[next++] as number;
        const weight = theirRange.weight[i] as number;
        same += weight;
        add(sameBy, i, weight);
      }
      for (; k < us.size && us.score[k] === score; k++) {
        const i = us.order[k] as number;
        const hi = us.range.hi[i] as number;
        const lo = us.range.lo[i] as number;
        const mine = twin[i] as number;
        wins[i] = (wins[i] as number) + less - (lessBy[hi] as number) - (lessBy[lo] as number);
        ties[i] =
          (ties[i] as number) + same - (sameBy[hi] as number) - (sameBy[lo] as number) + mine;
        totals[i] =
          (totals[i] as number) + all - (allBy[hi] as number) - (allBy[lo] as number) + mine;
      }
      // Those equal to us are below whoever comes next.
      less += same;
      for (let id = 0; id < 52; id++) {
        lessBy[id] = (lessBy[id] as number) + (sameBy[id] as number);
      }
    }
  };

  const samples = options.samples ?? (need > 2 ? BOARDS : Number.POSITIVE_INFINITY);
  const exact = choose(deck.length, need) <= samples;
  if (exact) runouts(deck, need, base, used, showdown);
  else {
    const random = seededRandom(options.seed ?? 1);
    const dealt = new Array<number>(need).fill(0);
    for (let i = 0; i < samples; i++) {
      dealSome(deck, need, random, dealt);
      masksOf([...known, ...dealt], base);
      for (const id of dealt) used[id] = 1;
      showdown();
      for (const id of dealt) used[id] = 0;
    }
  }

  let total = 0;
  let win = 0;
  let tie = 0;
  const combos: ComboEquity[] = [];
  ours.forEach(({ cards, weight }, i) => {
    const of = totals[i] as number;
    if (of <= 1e-9) return;
    total += weight * of;
    win += weight * (wins[i] as number);
    tie += weight * (ties[i] as number);
    const share = ((wins[i] as number) + (ties[i] as number) / 2) / of;
    combos.push({ cards, name: handName(cards), weight, equity: Math.min(1, Math.max(0, share)) });
  });
  if (total === 0) throw new RangeError("Those ranges can't both be dealt at once");
  combos.sort((x, y) => y.equity - x.equity);
  return {
    win: win / total,
    tie: tie / total,
    equity: (win + tie / 2) / total,
    exact,
    trials: boards,
    combos,
  };
}

/**
 * How each hand in a range does against another range, best first, with the range cut into bands of
 * equity (five by default: 80-100%, 60-80%, ...). What a spectrum strip is drawn from.
 */
export function equityBuckets(
  range: RangeLike,
  board: CardsLike,
  vsRange: RangeLike,
  options: RangeOptions & { bands?: number } = {},
): EquityBuckets {
  const { bands = 5, ...rest } = options;
  const result = rangeVsRange(range, vsRange, board, rest);
  const counts = new Array<number>(bands).fill(0);
  let all = 0;
  for (const combo of result.combos) {
    const band = Math.min(bands - 1, Math.floor((1 - combo.equity) * bands + 1e-9));
    counts[band] = (counts[band] as number) + combo.weight;
    all += combo.weight;
  }
  return {
    combos: result.combos,
    average: result.equity,
    exact: result.exact,
    buckets: counts.map((combos, i) => ({
      from: (bands - 1 - i) / bands,
      to: (bands - i) / bands,
      combos,
      share: combos / all,
    })),
  };
}

/**
 * The next cards that put your hand in front of one you can see, and those that make it a tie.
 * Before the river only, and only the next card: an ace that comes and then gets run down counts.
 */
export function outsAgainst(
  hand: CardsLike,
  villain: CardsLike,
  board: CardsLike,
): { wins: string[]; ties: string[] } {
  const us = toCombo(hand);
  const them: Combo = toCombo(villain);
  const known = toBoard(board);
  if (known.length < 3 || known.length > 4) throw new RangeError("Outs need a flop or a turn");
  noOverlap(us, them, known);
  const hero = pack([{ cards: us, weight: 1 }]);
  const other = pack([{ cards: them, weight: 1 }]);
  const wins: string[] = [];
  const ties: string[] = [];
  for (const id of unseen([...us, ...them, ...known].map(cardId)).reverse()) {
    const masks = masksOf([...known.map(cardId), id]);
    const difference = scoreOf(hero, 0, masks) - scoreOf(other, 0, masks);
    if (difference > 0) wins.push(cardOf(id));
    else if (difference === 0) ties.push(cardOf(id));
  }
  return { wins, ties };
}

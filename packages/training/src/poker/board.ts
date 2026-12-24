/**
 * Boards: what they make possible, how wet they are, and how much the next card moves things.
 *
 * "Wet" and "dynamic" have no official formula. Ours are measured, not looked up, and are here so
 * two boards can be compared; the label matters more than the second decimal.
 *
 * - **Wetness** adds up flushes and straights. The suits give 0.35 for two of a suit, 0.5 for three
 *   and 0.6 for four. The ranks give up to 0.6, from how many different holdings make a straight, an
 *   open-ender or (at half) a gutshot. A paired board loses a fifth: some of its cards are doubles.
 * - **Dynamic** takes a normal calling range (`TYPICAL_RANGE`), ranks it now, deals every next card
 *   and ranks it again. The score is how many places, on average, the best 30% of it moves. A-8-3
 *   hardly stirs them; T-9-7 throws them about.
 */
import {
  cardId,
  cardOf,
  list,
  noOverlap,
  rankChar,
  rankName,
  ranksName,
  toBoard,
  toCombo,
  unseen,
} from "./cards";
import { countBits, masksOf, ranksIn, scoreMasks, straightTop } from "./evaluator";
import { parseRange } from "./ranges";
import { madeHand } from "./read-hand";
import type { BoardTexture, CardChange, CardsLike, Combo } from "./types";

/** Roughly what people see a flop with in a live game: about a third of hands. */
export const TYPICAL_RANGE =
  "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 64s+, 54s, A8o+, KTo+, QTo+, JTo, T9o";

const TOP_SHARE = 0.3;
/** Moves in rank, 0..1, that count as nothing and as everything: averaged over a board's next cards. */
const BOARD_MOVES = [0.025, 0.105] as const;
/** The same for one card, which can do far more (or nothing). */
const CARD_MOVES = [0.02, 0.16] as const;

const rankOfId = (id: number) => (id >> 2) + 2;

function suitCounts(ids: readonly number[]): number[] {
  const counts = [0, 0, 0, 0];
  for (const id of ids) counts[id & 3] = (counts[id & 3] as number) + 1;
  return counts.sort((a, b) => b - a);
}

function rankMask(ids: readonly number[]): number {
  let mask = 0;
  for (const id of ids) mask |= 1 << (id >> 2);
  return mask;
}

/** Holdings by rank that make a straight here: "JT", or "Jx" when one card is enough. */
export function straightsOn(ids: readonly number[]): string[] {
  const board = rankMask(ids);
  const already = straightTop(board);
  const found: { name: string; top: number }[] = [];
  const single = new Map<number, number>();
  for (let r = 12; r >= 0; r--) {
    const top = straightTop(board | (1 << r));
    if (top > already) {
      single.set(r, top);
      found.push({ name: `${rankChar(r + 2)}x`, top });
    }
  }
  for (let a = 12; a >= 0; a--) {
    for (let b = a - 1; b >= 0; b--) {
      const top = straightTop(board | (1 << a) | (1 << b));
      if (top <= already) continue;
      // With one card enough, two only count when together they do better.
      if (top <= Math.max(single.get(a) ?? 0, single.get(b) ?? 0)) continue;
      found.push({ name: rankChar(a + 2) + rankChar(b + 2), top });
    }
  }
  return found.sort((x, y) => y.top - x.top).map(({ name }) => name);
}

/** How many two-rank holdings make a straight, an open-ender (or better), and a gutshot with both. */
function straightPressure(ids: readonly number[]): { made: number; open: number; gut: number } {
  const board = rankMask(ids);
  const already = straightTop(board);
  const count = { made: 0, open: 0, gut: 0 };
  for (let a = 1; a < 13; a++) {
    for (let b = 0; b < a; b++) {
      const mask = board | (1 << a) | (1 << b);
      if (straightTop(mask) > already) {
        count.made++;
        continue;
      }
      if (ids.length === 5) continue;
      let ways = 0;
      let needsBoth = false;
      for (let r = 0; r < 13; r++) {
        const bit = 1 << r;
        if (mask & bit || straightTop(mask | bit) <= straightTop(board | bit)) continue;
        ways++;
        needsBoth =
          straightTop(board | (1 << a) | bit) === 0 && straightTop(board | (1 << b) | bit) === 0;
      }
      if (ways >= 2) count.open++;
      // A gutshot that only needs one of the two is any old card with one in it: worth little.
      else if (ways === 1) count.gut += needsBoth ? 1 : 0.2;
    }
  }
  return count;
}

const FLUSH_WET = [0, 0, 0.35, 0.5, 0.6, 0.6];

/** 0..1 for a board by card id: see the top of the file. */
export function wetnessOf(ids: readonly number[]): number {
  const paired = countBits(rankMask(ids)) < ids.length;
  const most = suitCounts(ids)[0] as number;
  // Two of a suit on the river is just a draw that missed.
  const flush = ids.length === 5 && most === 2 ? 0 : (FLUSH_WET[most] as number);
  const { made, open, gut } = straightPressure(ids);
  const straight = 0.6 * Math.min(1, Math.sqrt((2 * made + open + gut / 2) / 24));
  return Math.min(1, (flush + straight) * (paired ? 0.8 : 1));
}

/** A normal range on a board, by strength: scores to sort, and who is still possible. */
const TYPICAL: { hi: number; lo: number }[] = parseRange(TYPICAL_RANGE).combos.map(({ cards }) => ({
  hi: cardId(cards[0]),
  lo: cardId(cards[1]),
}));

const NONE = -1;

function scoresOn(ids: readonly number[], gone: readonly number[] = []): Int32Array {
  const dead = new Uint8Array(52);
  for (const id of ids) dead[id] = 1;
  for (const id of gone) dead[id] = 1;
  const base = masksOf(ids);
  const m = new Int32Array(4);
  const scores = new Int32Array(TYPICAL.length);
  TYPICAL.forEach(({ hi, lo }, i) => {
    if (dead[hi] || dead[lo]) {
      scores[i] = NONE;
      return;
    }
    m.set(base);
    m[hi & 3] = (m[hi & 3] as number) | (1 << (hi >> 2));
    m[lo & 3] = (m[lo & 3] as number) | (1 << (lo >> 2));
    scores[i] = scoreMasks(m[0] as number, m[1] as number, m[2] as number, m[3] as number);
  });
  return scores;
}

const sortKeys = new Float64Array(2048);

/** Each hand's place among those still possible, 0 the worst to 1 the best; ties share a place. */
function places(scores: Int32Array): Float64Array {
  let count = 0;
  for (let i = 0; i < scores.length; i++) {
    const score = scores[i] as number;
    if (score !== NONE) sortKeys[count++] = score * 2048 + i;
  }
  const sorted = sortKeys.subarray(0, count).sort();
  const out = new Float64Array(scores.length).fill(NONE);
  for (let from = 0; from < count; ) {
    const score = Math.floor((sorted[from] as number) / 2048);
    let to = from + 1;
    while (to < count && Math.floor((sorted[to] as number) / 2048) === score) to++;
    for (let k = from; k < to; k++) {
      out[(sorted[k] as number) - score * 2048] = (from + to) / 2 / count;
    }
    from = to;
  }
  return out;
}

/** How far the best hands move, up or down the range, when one card comes. */
function movement(before: Float64Array, after: Float64Array): number {
  let moved = 0;
  let count = 0;
  for (let i = 0; i < before.length; i++) {
    const [was, is] = [before[i] as number, after[i] as number];
    if (is === NONE || was < 1 - TOP_SHARE) continue;
    moved += Math.abs(is - was);
    count++;
  }
  return count === 0 ? 0 : moved / count;
}

const known = new Map<string, number>();

/** How dynamic a board is, 0..1. Remembered, as it's the slow part of a reading. */
function dynamicOf(ids: readonly number[]): number {
  if (ids.length >= 5) return 0;
  const key = [...ids].sort((a, b) => a - b).join();
  const found = known.get(key);
  if (found !== undefined) return found;
  const before = places(scoresOn(ids));
  const next = unseen(ids);
  let sum = 0;
  for (const id of next) sum += movement(before, places(scoresOn([...ids, id])));
  const dynamic = scale(sum / next.length, BOARD_MOVES);
  if (known.size >= 500) known.delete(known.keys().next().value as string);
  known.set(key, dynamic);
  return dynamic;
}

function scale(value: number, [low, high]: readonly [number, number]): number {
  return Math.max(0, Math.min(1, (value - low) / (high - low)));
}

function pairing(ids: readonly number[]): BoardTexture["paired"] {
  const counts = ranksIn(rankMask(ids))
    .map((rank) => ids.filter((id) => rankOfId(id) === rank).length)
    .sort((a, b) => b - a);
  const [a = 0, b = 0] = counts;
  if (a === 4) return "quads";
  if (a === 3) return b >= 2 ? "full-house" : "trips";
  if (a === 2) return b === 2 ? "two-pair" : "paired";
  return "unpaired";
}

/** The best holdings on a board, and what they make. */
function nutsOn(ids: readonly number[]): BoardTexture["nuts"] {
  const deck = unseen(ids);
  const base = masksOf(ids);
  const m = new Int32Array(4);
  let best = 0;
  let hands: [number, number][] = [];
  for (let i = deck.length - 1; i > 0; i--) {
    for (let j = i - 1; j >= 0; j--) {
      const hi = deck[i] as number;
      const lo = deck[j] as number;
      m.set(base);
      m[hi & 3] = (m[hi & 3] as number) | (1 << (hi >> 2));
      m[lo & 3] = (m[lo & 3] as number) | (1 << (lo >> 2));
      const score = scoreMasks(m[0] as number, m[1] as number, m[2] as number, m[3] as number);
      if (score > best) {
        best = score;
        hands = [];
      }
      if (score === best) hands.push([hi, lo]);
    }
  }
  return {
    label: madeHand(hands[0] as [number, number], ids).label,
    hands: hands.map(([hi, lo]) => [cardOf(hi), cardOf(lo)] as Combo),
  };
}

/** What a flop, turn or river looks like. */
export function boardTexture(board: CardsLike): BoardTexture {
  const cards = toBoard(board);
  if (cards.length === 0) throw new RangeError("There's no board yet");
  const ids = cards.map(cardId);
  const most = suitCounts(ids)[0] as number;
  const paired = pairing(ids);
  const straightsPossible = straightsOn(ids);
  const pressure = straightPressure(ids);
  const wetness = wetnessOf(ids);
  const dynamic = dynamicOf(ids);
  const texture = {
    board: cards,
    suits:
      most === 1
        ? "rainbow"
        : most === 2
          ? "two-tone"
          : most === 3
            ? cards.length === 3
              ? "monotone"
              : "three-flush"
            : most === 4
              ? "four-flush"
              : "five-flush",
    paired,
    connected:
      straightsPossible.length > 0 || straightTop(rankMask(ids)) > 0
        ? "connected"
        : pressure.open > 0
          ? "semi-connected"
          : "disconnected",
    highCard: Math.max(...ids.map(rankOfId)),
    wetness,
    wetnessLabel: wetness < 0.3 ? "dry" : wetness < 0.6 ? "medium" : "wet",
    dynamic,
    dynamicLabel: dynamic < 0.35 ? "static" : dynamic < 0.7 ? "in between" : "dynamic",
    straightsPossible,
    flushPossible: most >= 3,
    nuts: nutsOn(ids),
  } satisfies Omit<BoardTexture, "summary">;
  const pairWords = {
    unpaired: "",
    paired: "paired",
    "two-pair": "double-paired",
    trips: "three of a kind",
    "full-house": "a full house on board",
    quads: "four of a kind",
  }[paired];
  const summary = list(
    [
      `${rankName(texture.highCard)}-high`,
      texture.suits,
      pairWords,
      texture.connected,
      texture.wetnessLabel === "medium" ? "" : texture.wetnessLabel,
      cards.length === 5 || texture.dynamicLabel === "in between" ? "" : texture.dynamicLabel,
    ].filter(Boolean),
  );
  return { ...texture, summary };
}

/** Where a hand sits in a normal range on this board, 0 (bottom) to 1 (top), ties counting half. */
function standing(hole: readonly [number, number], ids: readonly number[]): number {
  const scores = scoresOn(ids, hole);
  const m = masksOf([...hole, ...ids]);
  const mine = scoreMasks(m[0] as number, m[1] as number, m[2] as number, m[3] as number);
  let live = 0;
  let below = 0;
  for (const score of scores) {
    if (score === NONE) continue;
    live++;
    if (score < mine) below++;
    else if (score === mine) below += 0.5;
  }
  return live === 0 ? 0 : below / live;
}

/**
 * Every next card, biggest change first: how far it moves the best hands in a normal range, and
 * why. With a hand, also whether that hand moves up or down the range (made hands only: a draw's
 * equity isn't counted until it gets there).
 */
export function cardsThatChange(board: CardsLike, hand?: CardsLike): CardChange[] {
  const cards = toBoard(board);
  if (cards.length < 3 || cards.length > 4)
    throw new RangeError("Next cards need a flop or a turn");
  const ids = cards.map(cardId);
  const combo = hand === undefined ? undefined : toCombo(hand);
  if (combo) noOverlap(combo, cards);
  const hole = combo && ([cardId(combo[0]), cardId(combo[1])] as [number, number]);
  const before = places(scoresOn(ids));
  const standingNow = hole ? standing(hole, ids) : 0;
  return unseen([...ids, ...(hole ?? [])])
    .reverse()
    .map((id): CardChange => {
      const next = [...ids, id];
      const change = scale(movement(before, places(scoresOn(next))), CARD_MOVES);
      const result: CardChange = { card: cardOf(id), change, why: reasons(ids, id) };
      if (hole) {
        const after = standing(hole, next);
        const moved = after - standingNow;
        result.hand = {
          before: standingNow,
          after,
          effect: moved > 0.08 ? "helps" : moved < -0.08 ? "hurts" : "neutral",
          label: madeHand(hole, next).label,
        };
      }
      return result;
    })
    .sort((a, b) => b.change - a.change);
}

function reasons(ids: readonly number[], id: number): string[] {
  const why: string[] = [];
  const rank = rankOfId(id);
  const suited = ids.filter((other) => (other & 3) === (id & 3)).length + 1;
  const same = ids.filter((other) => rankOfId(other) === rank).length;
  if (suited === 3) why.push("the flush gets there");
  else if (suited >= 4) why.push(suited === 4 ? "four to a flush" : "a flush on the board");
  else if (suited === 2 && ids.length === 3 && (suitCounts(ids)[0] as number) === 1) {
    why.push("a flush draw appears");
  }
  if (same === 1) why.push(`pairs the ${rankName(rank)}`);
  else if (same >= 2) why.push(`${same === 2 ? "three" : "four"} ${ranksName(rank)} on board`);
  else {
    if (rank > Math.max(...ids.map(rankOfId)))
      why.push(`${rank === 14 || rank === 8 ? "an" : "a"} ${rankName(rank)} over the board`);
    const before = straightsOn(ids);
    const after = straightsOn([...ids, id]);
    const oneCard = (names: readonly string[]) => names.some((name) => name.endsWith("x"));
    if (straightTop(rankMask([...ids, id])) > straightTop(rankMask(ids)))
      why.push("a straight on the board");
    else if (oneCard(after) && !oneCard(before)) why.push("four to a straight");
    else if (after.length > 0 && before.length === 0) why.push("straights become possible");
    else if (after.some((name) => !before.includes(name))) why.push("new straights get there");
  }
  return why.length > 0 ? why : ["changes little"];
}

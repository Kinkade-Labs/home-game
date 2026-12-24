/**
 * Every combo on a board at once: how strong it is, which part of the board it hit and what it's
 * drawing to. A bot asks about one hand, `rangeAfter` about all 1,326 on every street, so this is
 * the quick reading of a hand; `readHand` (../poker) is the full one, and the tests hold this to it.
 */
import type { Card } from "@home-game/dealer";
import { cardId, cardOf, comboIndex } from "../poker/cards";
import { countBits, scoreMasks, straightTop } from "../poker/evaluator";
import type { Combo } from "../poker/types";

export const COMBOS = 1326;

/** The two card ids of each combo, higher first, by its index. */
export const HIGH = new Uint8Array(COMBOS);
export const LOW = new Uint8Array(COMBOS);
for (let hi = 1; hi < 52; hi++) {
  for (let lo = 0; lo < hi; lo++) {
    HIGH[comboIndex(hi, lo)] = hi;
    LOW[comboIndex(hi, lo)] = lo;
  }
}

export function indexOf(cards: readonly Card[]): number {
  const [a, b] = cards;
  if (cards.length !== 2 || !a || !b || a === b) throw new RangeError("A hand is two cards.");
  return comboIndex(cardId(a), cardId(b));
}

export function comboAt(index: number): Combo {
  return [cardOf(HIGH[index] as number), cardOf(LOW[index] as number)];
}

/** What your own cards make, in order of how people feel about it. */
export const PART = {
  air: 0,
  aceHigh: 1,
  weakPair: 2,
  middlePair: 3,
  topPair: 4,
  /** Top pair with a good kicker, or a pair over the board. */
  bigPair: 5,
  twoPair: 6,
  trips: 7,
  straight: 8,
  flush: 9,
  fullHouse: 10,
} as const;

export interface BoardTable {
  board: readonly Card[];
  /** The combo shares a card with the board, so nobody holds it. */
  dead: Uint8Array;
  /** 0..1: the share of random hands it beats right now (ties count half). */
  strength: Float32Array;
  /** 0..1: the share of random hands that beat it. 0 is the nuts. */
  beaten: Float32Array;
  part: Uint8Array;
  /** 0 none, 1 a flush draw, 2 the nut flush draw. None on the river. */
  flushDraw: Uint8Array;
  /** How many different ranks make a straight that uses your cards. */
  straightOuts: Uint8Array;
  /** Cards higher than the board, with no pair. */
  overcards: Uint8Array;
  /** Two cards short of a flush, on the flop. */
  backdoor: Uint8Array;
  texture: Texture;
}

/** What the board does to everybody, 0..1 each. */
export interface Texture {
  /** Flush and straight draws about. 0 on the river. */
  wet: number;
  /** One card, or two, already make a flush or a straight. */
  scary: number;
  paired: boolean;
  /** 2..14. */
  high: number;
}

const tables = new Map<string, BoardTable>();
const KEEP = 48;

export function boardTable(board: readonly Card[]): BoardTable {
  const ids = board.map(cardId).sort((a, b) => a - b);
  const key = ids.join(" ");
  const known = tables.get(key);
  if (known) {
    tables.delete(key);
    tables.set(key, known);
    return known;
  }
  const table = build(board, ids);
  if (tables.size >= KEEP) tables.delete(tables.keys().next().value as string);
  tables.set(key, table);
  return table;
}

function build(board: readonly Card[], ids: readonly number[]): BoardTable {
  const suits = [0, 0, 0, 0];
  const counts = new Array<number>(13).fill(0);
  for (const id of ids) {
    suits[id & 3] = (suits[id & 3] as number) | (1 << (id >> 2));
    counts[id >> 2] = (counts[id >> 2] as number) + 1;
  }
  const [s0, s1, s2, s3] = suits as [number, number, number, number];
  const boardRanks = s0 | s1 | s2 | s3;
  const boardStraight = straightTop(boardRanks);
  const boardScore = ids.length >= 5 ? scoreMasks(s0, s1, s2, s3) : -1;
  /** Board ranks, high to low, each once. */
  const ranks: number[] = [];
  for (let r = 12; r >= 0; r--) if (counts[r]) ranks.push(r);
  const top = ranks[0] as number;
  const second = ranks[1] ?? -1;
  const river = ids.length === 5;

  const dead = new Uint8Array(COMBOS);
  const strength = new Float32Array(COMBOS);
  const beaten = new Float32Array(COMBOS);
  const part = new Uint8Array(COMBOS);
  const flushDraw = new Uint8Array(COMBOS);
  const straightOuts = new Uint8Array(COMBOS);
  const overcards = new Uint8Array(COMBOS);
  const backdoor = new Uint8Array(COMBOS);
  const scores = new Int32Array(COMBOS);
  const live: number[] = [];

  /** For a one-rank hit: the ranks that make a straight with the board alone. */
  const straightWith = new Uint8Array(13);
  for (let r = 0; r < 13; r++) straightWith[r] = straightTop(boardRanks | (1 << r));

  const onBoard = new Uint8Array(52);
  for (const id of ids) onBoard[id] = 1;

  for (let i = 0; i < COMBOS; i++) {
    const a = HIGH[i] as number;
    const b = LOW[i] as number;
    if (onBoard[a] || onBoard[b]) {
      dead[i] = 1;
      continue;
    }
    live.push(i);
    const ra = a >> 2;
    const rb = b >> 2;
    const sa = a & 3;
    const sb = b & 3;
    const bitA = 1 << ra;
    const bitB = 1 << rb;
    const m0 = s0 | (sa === 0 ? bitA : 0) | (sb === 0 ? bitB : 0);
    const m1 = s1 | (sa === 1 ? bitA : 0) | (sb === 1 ? bitB : 0);
    const m2 = s2 | (sa === 2 ? bitA : 0) | (sb === 2 ? bitB : 0);
    const m3 = s3 | (sa === 3 ? bitA : 0) | (sb === 3 ? bitB : 0);
    const score = scoreMasks(m0, m1, m2, m3);
    scores[i] = score;

    const category = score >> 26;
    /** The ranks that make the pairs, when it's one or two pair. */
    const pairs = (score >> 13) & 0x1fff;
    const ca = counts[ra] as number;
    const cb = counts[rb] as number;
    const pocket = ra === rb;
    let p: number = ra === 12 ? PART.aceHigh : PART.air;
    if (score === boardScore) p = PART.air;
    else if (category >= 6) {
      // A full house or quads that needs one of your cards; on a board of trips with only a
      // kicker you still just have a kicker.
      if (category === 8 || ca > 0 || cb > 0 || pocket) p = PART.fullHouse;
    } else if (category === 5) p = PART.flush;
    else if (category === 4) p = straightTop(boardRanks) === (score & 15) ? p : PART.straight;
    else if (category === 3) {
      if (pocket || ca === 2 || cb === 2) p = PART.trips;
    } else if (category === 2 && !(pairs & bitA) && !(pairs & bitB)) {
      // The board's two pair beats the pair you made: it's only a kicker now.
    } else if (pocket) {
      if (ra > top) p = PART.bigPair;
      else p = ra > second ? PART.middlePair : PART.weakPair;
    } else if (ca && cb && pairs & bitA && pairs & bitB) p = PART.twoPair;
    else if (ca || cb) {
      const hit = ca ? ra : rb;
      const kicker = ca ? rb : ra;
      if (hit === top) p = kicker >= (top === 12 ? 8 : 10) ? PART.bigPair : PART.topPair;
      else p = hit === second ? PART.middlePair : PART.weakPair;
    }
    part[i] = p;

    if (!pocket && !ca && !cb && category <= 2) {
      overcards[i] = (ra > top ? 1 : 0) + (rb > top ? 1 : 0);
    }
    if (river) continue;
    if (category < 5) {
      for (let suit = 0; suit < 4; suit++) {
        const mask = suit === 0 ? m0 : suit === 1 ? m1 : suit === 2 ? m2 : m3;
        const mine = (sa === suit ? 1 : 0) + (sb === suit ? 1 : 0);
        if (mine === 0) continue;
        const n = countBits(mask);
        if (n === 4) {
          // The nut draw: every card of the suit above your best one is already on the board.
          const best = sa === suit ? ra : rb;
          const above = 0x1fff & ~((1 << (best + 1)) - 1);
          const missing = above & ~(suits[suit] as number);
          // One low card of a suit that has three on the board isn't much of a draw.
          flushDraw[i] = missing === 0 ? 2 : mine === 2 || best >= 9 ? 1 : 0;
        } else if (n === 3 && mine === 2 && ids.length === 3) backdoor[i] = 1;
      }
    }
    if (category < 4) {
      const all = boardRanks | bitA | bitB;
      let outs = 0;
      for (let r = 0; r < 13; r++) {
        if (all & (1 << r)) continue;
        const made = straightTop(all | (1 << r));
        if (made && made > (straightWith[r] as number) && made > boardStraight) outs++;
      }
      straightOuts[i] = outs;
    }
  }

  live.sort((x, y) => (scores[x] as number) - (scores[y] as number));
  for (let from = 0; from < live.length; ) {
    let to = from + 1;
    const score = scores[live[from] as number];
    while (to < live.length && scores[live[to] as number] === score) to++;
    const share = (from + (to - from) / 2) / live.length;
    for (let k = from; k < to; k++) {
      strength[live[k] as number] = share;
      beaten[live[k] as number] = (live.length - to) / live.length;
    }
    from = to;
  }

  return {
    board: [...board],
    dead,
    strength,
    beaten,
    part,
    flushDraw,
    straightOuts,
    overcards,
    backdoor,
    texture: textureOf(suits, boardRanks, ranks, ids.length),
  };
}

function textureOf(
  suits: readonly number[],
  boardRanks: number,
  ranks: readonly number[],
  size: number,
): Texture {
  const flushy = Math.max(...suits.map(countBits));
  /** The most board ranks inside any five in a row (the ace low as well). */
  let close = 0;
  const line = (boardRanks << 1) | (boardRanks >> 12);
  for (let low = 0; low <= 9; low++) close = Math.max(close, countBits((line >> low) & 31));
  const flushDraws =
    size === 5 ? 0 : flushy === 2 ? (size === 3 ? 0.5 : 0.4) : flushy >= 3 ? 0.4 : 0;
  const straightDraws = size === 5 ? 0 : close >= 3 ? 0.5 : close === 2 && size === 3 ? 0.2 : 0.1;
  const flushThere = flushy >= 4 ? 0.8 : flushy === 3 ? 0.35 : 0;
  const straightThere = close >= 4 ? 0.6 : close === 3 ? 0.15 : 0;
  return {
    wet: Math.min(1, flushDraws + straightDraws),
    scary: Math.min(1, flushThere + straightThere),
    paired: ranks.length < size,
    high: (ranks[0] as number) + 2,
  };
}

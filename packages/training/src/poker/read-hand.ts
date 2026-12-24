/**
 * Reading two cards on a board the way a person at the table would: what YOUR cards make, what
 * they're drawing to, and which cards help. The five-card name isn't enough for that (A-Q on Q-7-7
 * is "two pair" to a showdown and top pair to you), so this looks at which part is yours.
 */
import type { Card } from "@home-game/dealer";
import {
  cardId,
  cardOf,
  list,
  noOverlap,
  rankName,
  ranksName,
  toBoard,
  toCombo,
  unseen,
} from "./cards";
import {
  countBits,
  masksOf,
  ranksIn,
  scoreCategory,
  scoreIds,
  scoreMasks,
  scoreRanks,
  straightTop,
} from "./evaluator";
import type { CardsLike, Draw, DrawKind, HandReading, Made, MadeKind, OutGroup } from "./types";

/** Rank 2..14 of a card id. */
const rankOfId = (id: number) => (id >> 2) + 2;

function rankMask(ids: readonly number[]): number {
  let mask = 0;
  for (const id of ids) mask |= 1 << (id >> 2);
  return mask;
}

/** What two cards make with a board of three to five, by card id. */
export function madeHand(hole: readonly [number, number], board: readonly number[]): Made {
  const all = [...hole, ...board];
  const score = scoreIds(all);
  const category = scoreCategory(score);
  const { first, kickers } = scoreRanks(score);
  const [high, low] = [rankOfId(hole[0]), rankOfId(hole[1])].sort((a, b) => b - a) as [
    number,
    number,
  ];
  const pocket = high === low;
  const boardRanks = ranksIn(rankMask(board));
  const on = (rank: number) => board.filter((id) => rankOfId(id) === rank).length;

  let holeCardsUsed: 0 | 1 | 2 = 2;
  if (board.length === 5 && scoreIds(board) === score) holeCardsUsed = 0;
  else if (board.length >= 4 && hole.some((id) => scoreIds([id, ...board]) === score)) {
    holeCardsUsed = 1;
  }

  const make = (kind: MadeKind, label: string, rank: number, more: Partial<Made> = {}): Made => ({
    kind,
    category,
    label,
    rank,
    counterfeited: false,
    holeCardsUsed,
    ...more,
  });

  /** A pair (or pocket pair) of yours that the best five leaves out. */
  const wasted = (used: readonly number[]) =>
    pocket ? !used.includes(high) : [high, low].some((r) => on(r) > 0 && !used.includes(r));
  const kickerWords = (kicker: number, plays: boolean) => {
    if (!plays) return "kicker doesn't play";
    const best = [14, 13, 12, 11, 10, 9, 8, 7].find((r) => on(r) === 0);
    return kicker === best ? "top kicker" : `${rankName(kicker)} kicker`;
  };

  if (holeCardsUsed === 0) {
    const straight = category === "straight" || category === "straight-flush";
    const rank = straight ? score & 31 : (first[0] ?? (kickers[0] as number));
    return make("plays-board", `playing the board: ${plainName(score)}`, rank, {
      counterfeited: category === "two-pair" && wasted(first),
    });
  }

  switch (category) {
    case "straight-flush": {
      const top = score & 31;
      const label = top === 14 ? "a royal flush" : `${rankName(top)}-high straight flush`;
      return make("straight-flush", label, top);
    }
    case "quads": {
      const rank = first[0] as number;
      if (on(rank) === 4) {
        return make(
          "board-quads-only",
          `the board's four ${ranksName(rank)}, ${rankName(high)} kicker`,
          rank,
          {
            kicker: high,
            kickerPlays: true,
          },
        );
      }
      return make("quads", `quad ${ranksName(rank)}`, rank);
    }
    case "full-house": {
      const [trips, pair] = [first[0] as number, kickers[0] as number];
      return make(
        "full-house",
        `full house, ${ranksName(trips)} full of ${ranksName(pair)}`,
        trips,
      );
    }
    case "flush":
      return flush(hole, board, make);
    case "straight": {
      const top = score & 31;
      const best = bestStraight(rankMask(board));
      const label =
        top === best ? `the nut straight, ${rankName(top)} high` : `${rankName(top)}-high straight`;
      return make("straight", label, top);
    }
    case "trips": {
      const rank = first[0] as number;
      if (pocket) {
        const place = boardRanks.indexOf(rank);
        const kind =
          place === 0 ? "top-set" : place === boardRanks.length - 1 ? "bottom-set" : "middle-set";
        return make(kind, `${kind.replace("-", " ")}, ${ranksName(rank)}`, rank);
      }
      const mine = on(rank) === 3 ? high : high === rank ? low : high;
      const plays = kickers.includes(mine) && on(mine) === 0;
      const kicker = { kicker: mine, kickerPlays: plays };
      if (on(rank) === 3) {
        return make(
          "board-trips-only",
          `just the board's trip ${ranksName(rank)}, ${kickerWords(mine, plays)}`,
          rank,
          kicker,
        );
      }
      return make("trips", `trip ${ranksName(rank)}, ${kickerWords(mine, plays)}`, rank, kicker);
    }
    case "two-pair":
    case "pair": {
      const yours = pocket
        ? first.includes(high)
          ? [high]
          : []
        : [high, low].filter((r) => first.includes(r) && on(r) === 1);
      const counterfeited = wasted(first);
      if (yours.length === 2) {
        const [a, b] = yours as [number, number];
        const [top, bottom] = [boardRanks.indexOf(a), boardRanks.indexOf(b)];
        const which =
          top === 0 && bottom === 1
            ? "top two pair"
            : top === boardRanks.length - 2
              ? "bottom two pair"
              : "two pair";
        return make("two-pair", `${which}, ${ranksName(a)} and ${ranksName(b)}`, a);
      }
      if (yours.length === 1) {
        return onePair(yours[0] as number, counterfeited);
      }
      const plays = kickers.includes(high) && on(high) === 0;
      const kicker = { kicker: high, kickerPlays: plays, counterfeited };
      if (category === "two-pair") {
        const [a, b] = first as [number, number];
        const label = counterfeited
          ? `just the board's ${ranksName(a)} and ${ranksName(b)} (counterfeited), ${kickerWords(high, plays)}`
          : `just the board's two pair, ${kickerWords(high, plays)}`;
        return make("board-two-pair-only", label, a, kicker);
      }
      const rank = first[0] as number;
      return make(
        "board-pair-only",
        `just the board's pair of ${ranksName(rank)}, ${rankName(high)} high`,
        rank,
        kicker,
      );
    }
    default:
      return make(high === 14 ? "ace-high" : "high-card", `${rankName(high)} high`, high);
  }

  function onePair(rank: number, counterfeited: boolean): Made {
    if (pocket) {
      const over = boardRanks.filter((r) => r > rank);
      const words = `pocket ${ranksName(rank)}`;
      if (over.length === 0) return make("overpair", `overpair, ${words}`, rank);
      if (over.length === boardRanks.length)
        return make("under-pair", `under-pair, ${words}`, rank);
      return make("middle-pocket-pair", `${words}, under the ${list(over.map(rankName))}`, rank);
    }
    const kicker = rank === high ? low : high;
    const plays = kickers.includes(kicker) && on(kicker) === 0;
    const place = boardRanks.indexOf(rank);
    const kind = (["top-pair", "second-pair", "third-pair"] as const)[place] ?? "low-pair";
    const words =
      place === 0
        ? "top pair"
        : place === boardRanks.length - 1
          ? "bottom pair"
          : place === 1
            ? "second pair"
            : place === 2
              ? "third pair"
              : "a low pair";
    const tail = counterfeited ? "other pair counterfeited" : kickerWords(kicker, plays);
    return make(kind, `${words}, ${tail}`, rank, { kicker, kickerPlays: plays, counterfeited });
  }
}

function flush(
  hole: readonly [number, number],
  board: readonly number[],
  make: (kind: MadeKind, label: string, rank: number) => Made,
): Made {
  const suit = [0, 1, 2, 3].find(
    (s) => [...hole, ...board].filter((id) => (id & 3) === s).length >= 5,
  ) as number;
  const mine = Math.max(...hole.filter((id) => (id & 3) === suit).map(rankOfId));
  const boardSuited = board.filter((id) => (id & 3) === suit).map(rankOfId);
  const better = higherUnseen(mine, boardSuited);
  if (better === 0) return make("nut-flush", "the nut flush", mine);
  if (better === 1) return make("flush", `second-nut flush, with the ${rankName(mine)}`, mine);
  const topIsMine = boardSuited.every((r) => r < mine);
  return make(
    "flush",
    topIsMine ? `${rankName(mine)}-high flush` : `flush, with the ${rankName(mine)}`,
    mine,
  );
}

/** How many higher cards of the suit aren't on the board. */
function higherUnseen(mine: number, boardSuited: readonly number[]): number {
  let count = 0;
  for (let r = mine + 1; r <= 14; r++) if (!boardSuited.includes(r)) count++;
  return count;
}

/** The highest straight anyone could have on these board ranks, 0 for none. */
export function bestStraight(boardMask: number): number {
  let best = 0;
  for (let a = 0; a < 13; a++) {
    for (let b = 0; b <= a; b++)
      best = Math.max(best, straightTop(boardMask | (1 << a) | (1 << b)));
  }
  return best;
}

/** The showdown's name for a score, in our words: "kings and nines", "a queen-high straight". */
export function plainName(score: number): string {
  const { first, kickers } = scoreRanks(score);
  const a = first[0] as number;
  switch (scoreCategory(score)) {
    case "straight-flush":
      return (score & 31) === 14
        ? "a royal flush"
        : `a ${rankName(score & 31)}-high straight flush`;
    case "quads":
      return `quad ${ranksName(a)}`;
    case "full-house":
      return `${ranksName(a)} full of ${ranksName(kickers[0] as number)}`;
    case "flush":
      return `${article(kickers[0] as number)}-high flush`;
    case "straight":
      return `${article(score & 31)}-high straight`;
    case "trips":
      return `three ${ranksName(a)}`;
    case "two-pair":
      return `${ranksName(a)} and ${ranksName(first[1] as number)}`;
    case "pair":
      return `a pair of ${ranksName(a)}`;
    default:
      return `${rankName(kickers[0] as number)} high`;
  }
}

/** A label in the middle of a sentence: "an overpair, pocket queens", "a flush draw". */
export function withArticle(label: string): string {
  if (/^(overpair|under-pair|open-ended|eight-high|ace-high)/.test(label)) return `an ${label}`;
  const counted = /^(flush|full house|one-card|nut|gutshot|double gutshot|backdoor)/;
  return counted.test(label) || /-high (straight|flush)/.test(label) ? `a ${label}` : label;
}

function article(rank: number): string {
  return `${rank === 14 || rank === 8 ? "an" : "a"} ${rankName(rank)}`;
}

/** How big a step up a hand is, for telling whether a card improved it. 0: nothing of yours. */
const CLASS: Record<MadeKind, number> = {
  "straight-flush": 9,
  quads: 8,
  "full-house": 7,
  "nut-flush": 6,
  flush: 6,
  straight: 5,
  "top-set": 4,
  "middle-set": 4,
  "bottom-set": 4,
  trips: 3,
  "two-pair": 2,
  overpair: 1,
  "top-pair": 1,
  "middle-pocket-pair": 1,
  "second-pair": 1,
  "third-pair": 1,
  "low-pair": 1,
  "under-pair": 1,
  "pocket-pair": 1,
  "board-quads-only": 0,
  "board-trips-only": 0,
  "board-two-pair-only": 0,
  "board-pair-only": 0,
  "plays-board": 0,
  "ace-high": 0,
  "high-card": 0,
  unpaired: 0,
};
const STRAIGHT_CLASS = CLASS.straight;
const MAKES: OutGroup["makes"][] = [
  "pair",
  "two-pair",
  "trips",
  "set",
  "straight",
  "flush",
  "full-house",
  "quads",
  "straight-flush",
];

/** True when a made hand is yours to be proud of: a straight or better using your cards. */
export function isStraightOrBetter(kind: MadeKind): boolean {
  return CLASS[kind] >= STRAIGHT_CLASS;
}

/** False for ace high, nothing, and hands that are only the board's. */
export function hasSomething(kind: MadeKind): boolean {
  return CLASS[kind] > 0;
}

export function drawsOf(
  hole: readonly [number, number],
  board: readonly number[],
  made: Made = madeHand(hole, board),
): Draw[] {
  if (board.length < 3 || board.length > 4) return [];
  const draws: Draw[] = [];
  const all = [...hole, ...board];
  const left = unseen(all).reverse();
  const have = CLASS[made.kind];
  const flop = board.length === 3;
  const add = (kind: DrawKind, label: string, holeCardsUsed: 1 | 2, outs: number[] = []) =>
    draws.push({ kind, label, outs: outs.map(cardOf), holeCardsUsed });

  // Flushes.
  if (have < CLASS.flush) {
    for (let suit = 0; suit < 4; suit++) {
      const mine = hole.filter((id) => (id & 3) === suit).map(rankOfId);
      const boardSuited = board.filter((id) => (id & 3) === suit).map(rankOfId);
      if (mine.length === 0) continue;
      const nut = higherUnseen(Math.max(...mine), boardSuited) === 0;
      const count = mine.length + boardSuited.length;
      const used = mine.length as 1 | 2;
      if (count === 4) {
        const label = `${used === 1 ? "one-card " : ""}${nut ? "nut " : ""}flush draw`;
        add(
          nut ? "nut-flush-draw" : "flush-draw",
          label,
          used,
          left.filter((id) => (id & 3) === suit),
        );
      } else if (flop && count === 3 && (used === 2 || nut)) {
        // One card of yours and two on the board only counts when it's the best one.
        add("backdoor-flush-draw", `backdoor ${nut ? "nut " : ""}flush draw`, used);
      }
    }
  }

  // Straights.
  if (have < STRAIGHT_CLASS) {
    const holeMask = rankMask(hole);
    const boardMask = rankMask(board);
    const mask = holeMask | boardMask;
    const ranks: number[] = [];
    let oneCard = false;
    for (let r = 12; r >= 0; r--) {
      const bit = 1 << r;
      if (mask & bit) continue;
      const top = straightTop(mask | bit);
      if (top <= straightTop(boardMask | bit)) continue;
      ranks.push(r);
      if (hole.some((id) => straightTop(boardMask | bit | (1 << (id >> 2))) === top))
        oneCard = true;
    }
    if (ranks.length > 0) {
      const outs = left.filter((id) => ranks.includes(id >> 2));
      const used = oneCard ? 1 : 2;
      if (ranks.length === 1) add("gutshot", "gutshot", used, outs);
      else if (openEnded(mask, ranks)) add("open-ender", "open-ended straight draw", used, outs);
      else add("double-gutshot", "double gutshot", used, outs);
    } else if (flop && backdoorStraight(holeMask, boardMask)) {
      add("backdoor-straight-draw", "backdoor straight draw", 2);
    }
  }

  const boardHasTrips = made.kind === "board-trips-only" || made.kind === "board-quads-only";
  if (have === 0 && !boardHasTrips) overcards();
  return draws.sort((a, b) => DRAW_ORDER.indexOf(a.kind) - DRAW_ORDER.indexOf(b.kind));

  function overcards() {
    const top = Math.max(...board.map(rankOfId));
    const over = hole.filter((id) => rankOfId(id) > top).map(rankOfId);
    if (over.length === 0 || over[0] === over[1]) return;
    const outs = left.filter((id) => over.includes(rankOfId(id)));
    if (over.length === 2) add("overcards", "two overcards", 2, outs);
    else add("overcard", `${rankName(over[0] as number)} overcard`, 1, outs);
  }
}

const DRAW_ORDER: DrawKind[] = [
  "nut-flush-draw",
  "flush-draw",
  "open-ender",
  "double-gutshot",
  "gutshot",
  "overcards",
  "overcard",
  "backdoor-flush-draw",
  "backdoor-straight-draw",
];

/** Four ranks in a row with a live card at both ends (A-2-3-4 and J-Q-K-A have one end). */
function openEnded(mask: number, completing: readonly number[]): boolean {
  for (let low = 1; low <= 8; low++) {
    const four = 15 << low;
    if ((mask & four) === four && completing.includes(low - 1) && completing.includes(low + 4)) {
      return true;
    }
  }
  return false;
}

/** Three cards inside one straight, both of yours among them. The ace counts at both ends. */
function backdoorStraight(holeMask: number, boardMask: number): boolean {
  const line = (mask: number) => (mask << 1) | (mask >> 12);
  if (countBits(holeMask) < 2) return false;
  for (let low = 0; low <= 9; low++) {
    const window = 31 << low;
    const mine = countBits((line(holeMask) & window) >> 1) + (line(holeMask) & window & 1);
    const total =
      countBits((line(holeMask | boardMask) & window) >> 1) +
      (line(holeMask | boardMask) & window & 1);
    if (mine === 2 && total >= 3) return true;
  }
  return false;
}

export function outGroupsOf(
  hole: readonly [number, number],
  board: readonly number[],
  made: Made = madeHand(hole, board),
): OutGroup[] {
  if (board.length < 3 || board.length > 4) return [];
  const have = CLASS[made.kind];
  const groups = new Map<number, Card[]>();
  for (const id of unseen([...hole, ...board]).reverse()) {
    const next = CLASS[madeHand(hole, [...board, id]).kind];
    if (next <= have) continue;
    const cards = groups.get(next) ?? [];
    cards.push(cardOf(id));
    groups.set(next, cards);
  }
  return [...groups]
    .sort(([a], [b]) => b - a)
    .map(([level, cards]) => ({ makes: MAKES[level - 1] as OutGroup["makes"], cards }));
}

/** Everything about two cards on a board (or before the flop, with no board). */
export function readHand(hole: CardsLike, board: CardsLike = []): HandReading {
  const cards = toCombo(hole);
  const table = toBoard(board);
  noOverlap(cards, table);
  const mine = [cardId(cards[0]), cardId(cards[1])] as [number, number];
  const ids = table.map(cardId);
  if (ids.length === 0) return beforeTheFlop(mine);

  const made = madeHand(mine, ids);
  const draws = drawsOf(mine, ids, made);
  const outGroups = outGroupsOf(mine, ids, made);
  const strong = new Set(["straight", "flush", "full-house", "quads", "straight-flush"]);
  const outs = isStraightOrBetter(made.kind)
    ? []
    : outGroups.filter((group) => strong.has(group.makes)).flatMap((group) => group.cards);

  // Every hand someone else could have, against ours.
  const base = masksOf(ids);
  const score = scoreIds([...mine, ...ids]);
  const deck = unseen([...mine, ...ids]);
  const better = new Set<number>();
  let beatenBy = 0;
  let tiedWith = 0;
  const m = new Int32Array(4);
  for (let i = 1; i < deck.length; i++) {
    for (let j = 0; j < i; j++) {
      const a = deck[i] as number;
      const b = deck[j] as number;
      m.set(base);
      m[a & 3] = (m[a & 3] as number) | (1 << (a >> 2));
      m[b & 3] = (m[b & 3] as number) | (1 << (b >> 2));
      const theirs = scoreMasks(m[0] as number, m[1] as number, m[2] as number, m[3] as number);
      if (theirs > score) {
        beatenBy++;
        better.add(theirs);
      } else if (theirs === score) tiedWith++;
    }
  }

  return {
    hole: cards,
    board: table,
    made,
    draws,
    outs,
    outGroups,
    isNuts: beatenBy === 0,
    nutRank: better.size + 1,
    beatenBy,
    tiedWith,
    summary: summary(made, draws),
  };
}

function summary(made: Made, draws: readonly Draw[]): string {
  // "Ace high, with an ace overcard" says it twice, and backdoors aren't worth a mention.
  const real = draws.filter((d) => !d.kind.startsWith("backdoor") && d.kind !== "overcard");
  if (real.length === 0) return made.label;
  const words = real.map((draw) => withArticle(draw.label));
  return `${made.label}, with ${list(words)}`;
}

function beforeTheFlop(hole: [number, number]): HandReading {
  const [a, b] = [rankOfId(hole[0]), rankOfId(hole[1])];
  const pair = a === b;
  const suited = (hole[0] & 3) === (hole[1] & 3);
  const label = pair
    ? `pocket ${ranksName(a)}`
    : `${rankName(a)}-${rankName(b)} ${suited ? "suited" : "offsuit"}`;
  return {
    hole: [cardOf(hole[0]), cardOf(hole[1])],
    board: [],
    made: {
      kind: pair ? "pocket-pair" : "unpaired",
      category: pair ? "pair" : "high-card",
      label,
      rank: a,
      ...(pair ? {} : { kicker: b, kickerPlays: true }),
      counterfeited: false,
      holeCardsUsed: 2,
    },
    draws: [],
    outs: [],
    outGroups: [],
    isNuts: pair && a === 14,
    nutRank: 0,
    beatenBy: 0,
    tiedWith: 0,
    summary: label,
  };
}

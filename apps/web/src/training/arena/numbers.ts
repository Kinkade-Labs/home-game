/**
 * What a session's hands say about somebody: how often they put money in, raise and bet, what
 * they've turned over, and who has paid whom. All of it from the public log.
 */
import type { Card } from "@home-game/dealer";
import type { PlayerType } from "@home-game/training";
import { type Band, PLAYERS } from "@home-game/training/players";
import { readHand } from "../kit/poker";
import { type HandStory, ON_STREET, type Street } from "./story";
import { holding } from "./words";

export interface Numbers {
  hands: number;
  /** Hands they put money in by choice, and hands they raised, before the flop. */
  vpip: number;
  pfr: number;
  limps: number;
  /** After the flop. */
  bets: number;
  calls: number;
  /** People at the table, on average, over those hands. */
  around: number;
}

export function numbersOf(hands: readonly HandStory[], player: string): Numbers {
  const n: Numbers = { hands: 0, vpip: 0, pfr: 0, limps: 0, bets: 0, calls: 0, around: 0 };
  let seats = 0;
  for (const hand of hands) {
    if (!hand.done || !hand.players.some((p) => p.player === player)) continue;
    n.hands += 1;
    seats += hand.players.length;
    const [pre, ...later] = hand.streets.map((s) => s.acts.filter((a) => a.player === player));
    const chose = (pre ?? []).map((a) => a.did);
    if (chose.some((d) => d === "limp" || d === "call" || d === "bet" || d === "raise"))
      n.vpip += 1;
    if (chose.some((d) => d === "bet" || d === "raise")) n.pfr += 1;
    if (chose[0] === "limp") n.limps += 1;
    for (const { did } of later.flat()) {
      if (did === "bet" || did === "raise") n.bets += 1;
      if (did === "call") n.calls += 1;
    }
  }
  n.around = n.hands ? seats / n.hands : 0;
  return n;
}

export type MeterId = "vpip" | "pfr" | "aggression";
export interface Meter {
  id: MeterId;
  name: string;
  times: number;
  of: number;
  /** What one of `of` is: "hands", "bets and calls". */
  unit: string;
}

export const metersOf = (n: Numbers): Meter[] => [
  { id: "vpip", name: "Puts money in", times: n.vpip, of: n.hands, unit: "hands" },
  { id: "pfr", name: "Raises before the flop", times: n.pfr, of: n.hands, unit: "hands" },
  {
    id: "aggression",
    name: "Bets instead of calling",
    times: n.bets,
    of: n.bets + n.calls,
    unit: "bets and calls",
  },
];

export const bandOf = (type: PlayerType, id: MeterId): Band =>
  id === "aggression" ? PLAYERS[type].spot.aggression.band : PLAYERS[type].spot[id];

/** The usual numbers before the flop are a full table's: with two or three in, everybody plays more. */
export const shortHanded = (n: Numbers): boolean => n.hands > 0 && n.around < 4.5;

/** What's usual for a type at the table these numbers came from, where we can say. */
export const usualAt = (type: PlayerType, id: MeterId, n: Numbers): Band | null =>
  id !== "aggression" && shortHanded(n) ? null : bandOf(type, id);

/**
 * Where their real number could be, given how little you've seen: in percent, right about four
 * times in five (a Wilson interval). It's wide at first, and that's the point of drawing it.
 */
export function couldBe(times: number, of: number): [from: number, to: number] {
  if (of === 0) return [0, 100];
  const z = 1.2816;
  const p = times / of;
  const mid = (p + (z * z) / (2 * of)) / (1 + (z * z) / of);
  const half = (z / (1 + (z * z) / of)) * Math.sqrt((p * (1 - p)) / of + (z * z) / (4 * of * of));
  return [Math.max(0, 100 * (mid - half)), Math.min(100, 100 * (mid + half))];
}

// ---- what they've turned over ----

export interface Turned {
  hand: number;
  cards: Card[];
  board: Card[];
  /** What it was at the end, in table words. */
  made: string;
  /** Less than top pair: worth remembering if they put money in with it. */
  thin: boolean;
  /** Nothing at all, not even a pair of their own. */
  air: boolean;
  /** The last thing they did with it, and where. */
  did: "bet" | "raise" | "call" | "check" | "none";
  street: Street;
}

const NOTHING = new Set([
  "high-card",
  "ace-high",
  "plays-board",
  "board-pair-only",
  "board-two-pair-only",
]);
const THIN = new Set(["second-pair", "third-pair", "low-pair", "middle-pocket-pair", "under-pair"]);

/** The showdowns you've seen from them, newest first. */
export function turnedOver(hands: readonly HandStory[], player: string): Turned[] {
  return hands
    .flatMap((hand): Turned[] => {
      const cards = hand.shown[player];
      const last = hand.streets.at(-1);
      if (!hand.done || cards?.length !== 2 || !last) return [];
      const read = last.board.length >= 3 ? readHand(cards, last.board).made : null;
      const mine = hand.streets
        .flatMap((s) => s.acts.map((a) => ({ ...a, street: s.street })))
        .filter((a) => a.player === player)
        .at(-1);
      const did = mine?.did ?? "none";
      const nothing = !!read && NOTHING.has(read.kind);
      return [
        {
          hand: hand.number,
          cards,
          board: last.board,
          made: read ? holding(read.label) : "",
          thin: !!read && (nothing || THIN.has(read.kind)),
          air: nothing,
          did: did === "limp" ? "call" : did === "fold" ? "none" : did,
          street: mine?.street ?? "pre",
        },
      ];
    })
    .reverse();
}

const DID = { bet: "bet", raise: "raised", call: "called", check: "checked", none: "showed" };
/** "Called on the river with second pair, nine kicker." */
export function turnedText(t: Turned): string {
  const did = DID[t.did];
  const start = did.charAt(0).toUpperCase() + did.slice(1);
  if (!t.board.length) return `${start} before the flop, and never saw one.`;
  return t.did === "none" ? `Had ${t.made}.` : `${start} ${ON_STREET[t.street]} with ${t.made}.`;
}

// ---- who paid whom ----

/**
 * Your result split between the others, in cents: positive for what came to you from them. A pot
 * several people lost is shared by what each of them put into it.
 */
export function flowsOf(hands: readonly HandStory[], you: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const hand of hands) {
    const mine = hand.net[you] ?? 0;
    if (!hand.done || mine === 0) continue;
    const others = Object.entries(hand.net).filter(([p, n]) => p !== you && n * mine < 0);
    const total = others.reduce((sum, [, n]) => sum + n, 0);
    for (const [p, n] of others) out[p] = (out[p] ?? 0) + mine * (n / total);
  }
  return out;
}

export const netOf = (hands: readonly HandStory[], you: string): number =>
  hands.reduce((sum, h) => sum + (h.done ? (h.net[you] ?? 0) : 0), 0);

// ---- what gave them away ----

const share = (times: number, of: number) => `${times} of ${of}`;
const inBand = (pct: number, [from, to]: Band) => pct >= from && pct <= to;
const middle = ([from, to]: Band) => (from + to) / 2;

/**
 * Once you've been told: the things you could have gone on. The numbers that fit their type, the
 * showdowns that did, and what tells them from what you said.
 */
export function gaveAway(
  type: PlayerType,
  guess: PlayerType | null,
  n: Numbers,
  shows: readonly Turned[],
): string[] {
  const out: string[] = [];
  const who = PLAYERS[type].name.toLowerCase();
  const [vpip, pfr, aggression] = metersOf(n) as [Meter, Meter, Meter];
  const pct = (m: Meter) => (100 * m.times) / Math.max(1, m.of);
  const usual = (id: MeterId) => bandOf(type, id).join("–");

  const full = !shortHanded(n);
  if (full && n.hands >= 8 && inBand(pct(vpip), bandOf(type, "vpip")))
    out.push(
      `Put money in ${share(vpip.times, vpip.of)} hands. A ${who} usually plays ${usual("vpip")}%.`,
    );
  if (full && n.hands >= 12 && inBand(pct(pfr), bandOf(type, "pfr")))
    out.push(
      pfr.times === 0
        ? `Never raised before the flop in ${pfr.of} hands.`
        : `Raised before the flop ${share(pfr.times, pfr.of)} hands. For a ${who} that's normal.`,
    );
  if (aggression.of >= 6 && inBand(pct(aggression), bandOf(type, "aggression")))
    out.push(
      `After the flop: ${plural(n.bets, "bet")}, ${plural(n.calls, "call")}. ${PLAYERS[type].spot.aggression.words}.`,
    );

  const calls = shows.find((s) => s.did === "call" && s.thin && s.street === "river");
  const bluff = shows.find((s) => (s.did === "bet" || s.did === "raise") && s.air);
  const real = shows.find((s) => (s.did === "bet" || s.did === "raise") && !s.thin);
  if (calls && (type === "station" || type === "whale" || type === "rec"))
    out.push(`Hand ${calls.hand}: called on the river with ${calls.made}.`);
  if (bluff && (type === "maniac" || type === "whale" || type === "reg"))
    out.push(`Hand ${bluff.hand}: bet ${ON_STREET[bluff.street]} with ${bluff.made}.`);
  if (real && (type === "nit" || type === "station"))
    out.push(`Hand ${real.hand}: when they bet, they turned over ${real.made}.`);

  if (!out.length)
    out.push(
      n.hands < 12
        ? `Not much, yet. ${plural(n.hands, "hand")} is a first impression.`
        : `Not the numbers. Over ${n.hands} hands this ${who} didn't play like one, and that happens.`,
    );

  if (guess && guess !== type) {
    // The number that's furthest apart between what you said and what they are.
    const ids: MeterId[] = full ? ["vpip", "pfr", "aggression"] : ["aggression"];
    const id = ids.sort(
      (a, b) =>
        Math.abs(middle(bandOf(type, b)) - middle(bandOf(guess, b))) -
        Math.abs(middle(bandOf(type, a)) - middle(bandOf(guess, a))),
    )[0] as MeterId;
    const what = {
      vpip: "how many hands they play",
      pfr: "how often they raise before the flop",
      aggression: "how often they bet instead of calling",
    }[id];
    // Said straight when tonight's number would have sent you the wrong way.
    const seen = metersOf(n).find((m) => m.id === id);
    const misled =
      seen && seen.of > 0 && !inBand(pct(seen), bandOf(type, id))
        ? ` Tonight's ${share(seen.times, seen.of)} was no help: a few hands can lie.`
        : "";
    out.push(
      `To tell a ${who} from a ${PLAYERS[guess].name.toLowerCase()}, watch ${what}: about ${usual(id)}% against ${bandOf(guess, id).join("–")}%.${misled}`,
    );
  }
  return out;
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

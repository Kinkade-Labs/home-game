/**
 * The facts of the decision in front of you, worked out: the price, the pot, how deep it is, what
 * the board allows. No opinions. And what you think they have, kept so the hand's review can put
 * it beside what they had.
 */
import type { Card, HandView, TableView } from "@home-game/dealer";
import { boardTexture, foldsNeeded, potOdds, readHand } from "../kit/poker";
import { cellCombos } from "../marks";
import { type Act, actText, type HandStory, STREETS, type Street } from "./story";

export interface Rival {
  player: string;
  /** Behind. */
  stack: number;
  /** What they've done, by street: "Preflop: limps, calls $12". */
  line: { street: Street; text: string }[];
  /** Theirs is the bet you're facing. */
  bet: boolean;
}

export interface Facts {
  hand: number;
  street: Street;
  board: Card[];
  mine: Card[];
  /** Your hand in words; null before the flop. */
  have: string | null;
  rivals: Rival[];
  /** Who the question's mostly about: the one who bet, else the last to act of those left. */
  focus: string;
  /** Everything in the middle, bets in front of people included. */
  pot: number;
  toCall: number;
  /** The share of the time a call has to win. */
  price: number | null;
  /** The most you and the focus can still put in after a call. */
  behind: number;
  /** The pot after a call. */
  potThen: number;
  big: number;
  /** Still to act after you this round if you don't raise. */
  after: string[];
  sizes: Size[];
}

export interface Size {
  /** "Half pot", "Three times". */
  name: string;
  /** Your total this street. */
  to: number;
  /** How often it has to win at once, with nothing. */
  folds: number;
  /** The equity it asks them for. */
  asks: number;
}

export function factsOf(view: TableView, hand: HandStory, you: string): Facts | null {
  const v = view.hand;
  const o = v?.options;
  if (!v || o?.kind !== "bet" || !v.you || v.number !== hand.number) return null;
  const now = hand.streets.at(-1);
  const me = v.seats.find((s) => s.id === you);
  if (!now || !me) return null;
  const left = v.seats.filter((s) => s.id !== you && !s.folded);
  if (!left.length) return null;
  const bettor = [...now.acts].reverse().find((a) => a.did === "bet" || a.did === "raise")?.player;
  const facing = left.find((s) => s.id === bettor);
  // Whoever has shown the most interest: the last of them to have put money in.
  const active = hand.streets
    .flatMap((s) => s.acts)
    .reverse()
    .find((a) => a.did !== "check" && a.did !== "fold" && left.some((s) => s.id === a.player));
  const focus =
    facing ?? left.find((s) => s.id === active?.player) ?? (left[0] as (typeof left)[0]);
  const call = Math.max(0, Math.min(o.toCall, me.stack));
  // A bet for more than you (or anyone else) can match comes back to them: it isn't in this pot.
  const matched = Math.max(
    me.committed + call,
    ...v.seats.filter((s) => s.id !== facing?.id).map((s) => s.committed),
  );
  const pot = v.potTotal - Math.max(0, (facing?.committed ?? 0) - matched);
  const board = v.boards[0] ?? [];
  const mine = v.you.cards;
  return {
    hand: v.number,
    street: STREETS[board.length < 3 ? 0 : board.length - 2] as Street,
    board,
    mine,
    have: board.length >= 3 ? readHand(mine, board).summary : null,
    rivals: left.map((s) => ({
      player: s.id,
      stack: s.stack,
      line: lineOf(hand, s.id),
      bet: s.id === facing?.id,
    })),
    focus: focus.id,
    pot,
    toCall: call,
    price: call > 0 ? potOdds(call, pot) : null,
    behind: Math.max(0, Math.min(me.stack - call, focus.stack)),
    potThen: pot + call,
    big: hand.big || view.settings.stakes.bigBlind,
    after: afterYou(v, now.acts, you),
    sizes: o.canRaise ? sizesOf(v, pot, me.committed, call, o, hand.big, board.length === 0) : [],
  };
}

const lineOf = (hand: HandStory, player: string): Rival["line"] =>
  hand.streets.flatMap((s) => {
    const acts = s.acts.filter((a) => a.player === player).map((a) => actText(a));
    return acts.length ? [{ street: s.street, text: acts.join(", ") }] : [];
  });

/** Who acts after you before the round could end, if you don't raise. */
function afterYou(v: HandView, acts: readonly Act[], you: string): string[] {
  const from = acts.findLastIndex((a) => a.did === "bet" || a.did === "raise");
  const done = new Set(acts.slice(Math.max(0, from)).map((a) => a.player));
  const at = v.seats.findIndex((s) => s.id === you);
  return [...v.seats.slice(at + 1), ...v.seats.slice(0, at)]
    .filter((s) => !s.folded && !s.allIn && !done.has(s.id))
    .map((s) => s.id);
}

function sizesOf(
  v: HandView,
  pot: number,
  committed: number,
  call: number,
  o: { minTo: number; maxTo: number },
  big: number,
  preflop: boolean,
): Size[] {
  const wants: [string, number][] =
    call > 0 || preflop
      ? preflop && v.currentBet <= big
        ? [
            ["Four big blinds", big * 4],
            ["Six big blinds", big * 6],
          ]
        : [
            ["Three times theirs", v.currentBet * 3],
            ["Four times", v.currentBet * 4],
          ]
      : [
          ["A third of the pot", pot / 3],
          ["Half pot", pot / 2],
          ["Pot", pot],
        ];
  const round = (n: number) => (n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n / 25) * 25);
  const out: Size[] = [];
  for (const [name, want] of wants) {
    const to = Math.max(o.minTo, Math.min(o.maxTo, round(want)));
    if (out.some((s) => s.to === to)) continue;
    const risk = to - committed;
    const more = to - v.currentBet;
    out.push({
      name: to === o.maxTo && want > o.maxTo ? "All in" : name,
      to,
      folds: foldsNeeded(risk, pot),
      asks: more > 0 ? potOdds(more, pot + risk) : 0,
    });
  }
  return out;
}

/** How many pot-sized bets, each called, are left behind: 1 at one times the pot, 2 at four. */
export function betsLeft(behind: number, pot: number): number {
  return behind <= 0 || pot <= 0 ? 0 : Math.log(1 + (2 * behind) / pot) / Math.log(3);
}

export function betsText(behind: number, pot: number): string {
  const n = betsLeft(behind, pot);
  if (n === 0) return "nothing left to bet";
  if (n < 0.75) return "less than one pot-sized bet";
  const half = Math.round(n * 2) / 2;
  const words: Record<number, string> = {
    1: "one pot-sized bet",
    1.5: "one and a half pot-sized bets",
    2: "two pot-sized bets",
    2.5: "two and a half pot-sized bets",
    3: "three pot-sized bets",
    3.5: "three and a half pot-sized bets",
    4: "four pot-sized bets",
  };
  return `about ${words[half] ?? `${Math.round(n)} pot-sized bets`}`;
}

const SUITS: Record<string, string> = { s: "spades", h: "hearts", d: "diamonds", c: "clubs" };
const COUNT = ["no", "one", "two", "three", "four", "five"];

/** What the board allows, in sentences. */
export function boardText(board: readonly Card[]): string[] {
  if (board.length < 3) return [];
  const t = boardTexture(board);
  const river = board.length === 5;
  const bySuit = new Map<string, number>();
  for (const c of board) bySuit.set(c[1] as string, (bySuit.get(c[1] as string) ?? 0) + 1);
  const [suit, most] = [...bySuit].sort((a, b) => b[1] - a[1])[0] as [string, number];
  const out: string[] = [];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (most >= 3) out.push(`${cap(COUNT[most] as string)} ${SUITS[suit]}: a flush is possible.`);
  else if (most === 2 && !river) {
    const pairs = [...bySuit].filter(([, n]) => n === 2).map(([s]) => SUITS[s]);
    out.push(`Two ${pairs.join(" and two ")}: flush draws are possible.`);
  } else if (!river)
    out.push(board.length === 3 ? "Three suits: no flush draw yet." : "No flush draw.");
  else out.push("No flush.");
  const s = t.straightsPossible;
  if (s.length)
    out.push(
      `${s
        .slice(0, 3)
        .map((x) => (x.endsWith("x") ? `Any ${x[0] === "T" ? "ten" : x[0]}` : `${x[0]}-${x[1]}`))
        .join(
          ", ",
        )}${s.length > 3 ? " and others make" : s.length > 1 ? " make" : " makes"} a straight.`,
    );
  else if (!river && t.connected === "semi-connected")
    out.push("No straight yet, but there are open-enders.");
  else out.push(river ? "No straight." : "No straight close.");
  if (t.paired !== "unpaired") out.push("It's paired: a full house is possible.");
  return out;
}

/** How a board plays, in a line: how much is out there, and how much the next card moves it. */
export function wetText(board: readonly Card[]): string {
  const t = boardTexture(board);
  const wet = { dry: "{dry|Dry}", medium: "Neither wet nor dry", wet: "{wet|Wet}" }[t.wetnessLabel];
  if (board.length === 5) return `${wet}.`;
  return `${wet}${
    {
      static: ", and {static|still}: the next card changes little.",
      "in between": ". Some cards change it.",
      dynamic: ", and {dynamic|moving}: the next card can change everything.",
    }[t.dynamicLabel]
  }`;
}

// ---- what you think they have ----

export interface PickKind {
  id: string;
  label: string;
}

/** Before the flop, by the kind of cards; after it, by what they are on the board. */
export const PRE_PICKS: PickKind[] = [
  { id: "premium", label: "Jacks or better, ace-king" },
  { id: "strong", label: "Tens to eights, big aces, king-queen" },
  { id: "pretty", label: "Small pairs, suited cards" },
  { id: "rest", label: "Something worse" },
];
export const POST_PICKS: PickKind[] = [
  { id: "big", label: "Two pair or better" },
  { id: "top", label: "Top pair or an overpair" },
  { id: "small", label: "A smaller pair" },
  { id: "draw", label: "A draw" },
  { id: "none", label: "Nothing much" },
];
export const picksFor = (street: Street): PickKind[] =>
  street === "pre"
    ? PRE_PICKS
    : street === "river"
      ? POST_PICKS.filter((p) => p.id !== "draw")
      : POST_PICKS;

const HOLDS: Record<string, string> = {
  "full house or better": "big",
  flush: "big",
  straight: "big",
  "set or trips": "big",
  "two pair": "big",
  "overpair or top pair, good kicker": "top",
  "top pair, weaker kicker": "top",
  "middle pair": "small",
  "small pair": "small",
  "a draw": "draw",
};

const PREMIUM = new Set(["AA", "KK", "QQ", "JJ", "AKs", "AKo"]);
const STRONG = new Set(["TT", "99", "88", "AQs", "AQo", "AJs", "AJo", "ATs", "KQs", "KQo"]);
export function preKind(name: string): string {
  if (PREMIUM.has(name)) return "premium";
  if (STRONG.has(name)) return "strong";
  return name.length === 2 || name.endsWith("s") ? "pretty" : "rest";
}

/** How much of a street's range each pick covers, 0 to 1. */
export function coverOf(range: {
  street: Street;
  cells: Record<string, number>;
  holds: { label: string; share: number }[];
}): Record<string, number> {
  const out: Record<string, number> = {};
  if (range.street === "pre") {
    let total = 0;
    for (const [name, share] of Object.entries(range.cells)) {
      const n = share * cellCombos(name);
      const kind = preKind(name);
      out[kind] = (out[kind] ?? 0) + n;
      total += n;
    }
    for (const k of Object.keys(out)) out[k] = (out[k] ?? 0) / Math.max(1e-9, total);
  } else {
    for (const { label, share } of range.holds) {
      const kind = HOLDS[label] ?? "none";
      out[kind] = (out[kind] ?? 0) + share;
    }
  }
  return out;
}

export interface Read {
  hand: number;
  street: Street;
  player: string;
  picks: string[];
}

const KEY = "home-game:arena-reads";
/** Kept on this device, for the table you're at. */
export function readsFor(table: string): Read[] {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as {
      table: string;
      reads: Read[];
    } | null;
    return kept?.table === table ? kept.reads : [];
  } catch {
    return [];
  }
}
export function keepRead(table: string, read: Read): Read[] {
  const rest = readsFor(table).filter(
    (r) => r.hand !== read.hand || r.street !== read.street || r.player !== read.player,
  );
  const reads = read.picks.length ? [...rest, read].slice(-200) : rest;
  try {
    localStorage.setItem(KEY, JSON.stringify({ table, reads }));
  } catch {
    // Private browsing: it lasts as long as the page.
  }
  return reads;
}

export const pickLabel = (street: Street, id: string): string =>
  (street === "pre" ? PRE_PICKS : POST_PICKS).find((p) => p.id === id)?.label ?? id;

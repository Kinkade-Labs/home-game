/**
 * One hand from the table's public log, told street by street: who did what, into how much. The
 * arena's panels all read this, a finished hand or the one being played.
 */
import { type Card, handResult, handsOf, type LogEvent, type LoggedHand } from "@home-game/dealer";
import { dollars } from "../../money";
import { sizeWords } from "../kit/spot";

export const STREETS = ["pre", "flop", "turn", "river"] as const;
export type Street = (typeof STREETS)[number];
export const STREET_NAMES: Record<Street, string> = {
  pre: "Preflop",
  flop: "Flop",
  turn: "Turn",
  river: "River",
};
/** In a sentence: "on the flop". */
export const ON_STREET: Record<Street, string> = {
  pre: "before the flop",
  flop: "on the flop",
  turn: "on the turn",
  river: "on the river",
};

export interface Act {
  player: string;
  did: "fold" | "check" | "limp" | "call" | "bet" | "raise";
  /** What they put in, in cents. */
  amount: number;
  /** Their total this street, for a bet or raise. */
  to: number;
  /** A bet or raise after the flop, as a share of the pot it went into. */
  share: number | null;
  allIn: boolean;
}

export interface StreetStory {
  street: Street;
  /** Dealt on this street. */
  cards: Card[];
  board: Card[];
  /** In the middle as it starts (the blinds, before the flop). */
  pot: number;
  acts: Act[];
}

export interface HandStory {
  number: number;
  button: string;
  players: { player: string; stack: number }[];
  /** The big blind, or the straddle. */
  big: number;
  streets: StreetStory[];
  shown: Record<string, Card[]>;
  /** Taken from the pots, and won less put in. */
  won: Record<string, number>;
  net: Record<string, number>;
  done: boolean;
  showdown: boolean;
}

/** Every hand in the log, the one being played last. */
export const storiesOf = (log: LogEvent[]): HandStory[] => handsOf(log).map(tell);

function tell(hand: LoggedHand): HandStory {
  const start = hand.events[0];
  if (start?.type !== "hand-start") throw new Error("A hand's log opens with its start.");
  const { net, won, showdown } = handResult(hand);
  const out: HandStory = {
    number: hand.number,
    button: start.button,
    players: start.players,
    big: 0,
    streets: [{ street: "pre", cards: [], board: [], pot: 0, acts: [] }],
    shown: {},
    won,
    net,
    done: false,
    showdown,
  };
  let pot = 0;
  let bet = 0;
  let raises = 0;
  let inFront: Record<string, number> = {};
  const put = (player: string, amount: number) => {
    pot += amount;
    inFront[player] = (inFront[player] ?? 0) + amount;
  };
  for (const e of hand.events) {
    const now = out.streets.at(-1) as StreetStory;
    const act = (a: Partial<Act> & Pick<Act, "player" | "did">) =>
      now.acts.push({ amount: 0, to: 0, share: null, allIn: false, ...a });
    switch (e.type) {
      case "post":
        if (e.blind === "ante") pot += e.amount;
        else put(e.player, e.amount);
        now.pot = pot;
        bet = Math.max(bet, e.amount);
        if (e.blind === "big" || e.blind === "straddle") out.big = Math.max(out.big, e.amount);
        break;
      case "board": {
        // A second run shares this one's streets; the reading is about the first.
        if (e.board !== 0) break;
        const board = [...now.board, ...e.cards];
        const street = STREETS[Math.max(1, board.length - 2)] as Street;
        out.streets.push({ street, cards: e.cards, board, pot, acts: [] });
        bet = 0;
        raises = 0;
        inFront = {};
        break;
      }
      case "fold":
      case "check":
        act({ player: e.player, did: e.type });
        break;
      case "call": {
        const limp = now.street === "pre" && raises === 0;
        put(e.player, e.amount);
        act({
          player: e.player,
          did: limp ? "limp" : "call",
          amount: e.amount,
          to: inFront[e.player] ?? 0,
          allIn: e.allIn,
        });
        break;
      }
      case "bet":
      case "raise": {
        const mine = inFront[e.player] ?? 0;
        const call = Math.max(0, bet - mine);
        const amount = e.to - mine;
        const share = now.street === "pre" ? null : (amount - call) / Math.max(1, pot + call);
        put(e.player, amount);
        bet = e.to;
        raises += 1;
        act({ player: e.player, did: e.type, amount, to: e.to, share, allIn: e.allIn });
        break;
      }
      case "return":
        pot -= e.amount;
        break;
      case "show":
        out.shown[e.player] = [...new Set([...(out.shown[e.player] ?? []), ...e.cards])];
        break;
      case "hand-end":
        out.done = true;
        break;
    }
  }
  return out;
}

/** "bets $15 (half pot)", after a name. With `you`: "bet $15". */
export function actText(a: Act, you = false): string {
  const s = you ? "" : "s";
  const size = a.share !== null && !a.allIn ? ` (${sizeWords(a.share)})` : "";
  const all = a.allIn ? ", all in" : "";
  switch (a.did) {
    case "fold":
      return `fold${s}`;
    case "check":
      return `check${s}`;
    case "limp":
      return `limp${s}${a.allIn ? ", all in" : ""}`;
    case "call":
      return `call${s} ${dollars(a.amount)}${all}`;
    case "bet":
      return `bet${s} ${dollars(a.to)}${size}${all}`;
    case "raise":
      return `raise${s} to ${dollars(a.to)}${all}`;
  }
}

/** The street somebody folded on, or null. */
export function foldedOn(hand: HandStory, player: string): Street | null {
  return (
    hand.streets.find((s) => s.acts.some((a) => a.player === player && a.did === "fold"))?.street ??
    null
  );
}

/**
 * The people a finished hand is worth asking about: everybody but you who chose to put money in or
 * saw a flop, the ones who lasted longest first.
 */
export function worthAsking(hand: HandStory, you: string | null): string[] {
  const reached = (p: string) => {
    const at = foldedOn(hand, p);
    return at === null ? 9 : STREETS.indexOf(at);
  };
  return hand.players
    .map((p) => p.player)
    .filter(
      (p) =>
        p !== you &&
        (reached(p) > 0 ||
          hand.streets[0]?.acts.some(
            (a) => a.player === p && a.did !== "fold" && a.did !== "check",
          )),
    )
    .filter((p) => hand.streets.some((s) => s.acts.some((a) => a.player === p)))
    .sort((a, b) => reached(b) - reached(a) || (hand.won[b] ?? 0) - (hand.won[a] ?? 0));
}

/** How a hand came out for you, in a line. */
export function resultText(hand: HandStory, you: string, name: (player: string) => string): string {
  const took = Object.entries(hand.won)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const folded = foldedOn(hand, you);
  const mine = hand.net[you];
  const who = took.map(([p]) => (p === you ? "You" : name(p)));
  const pot = took.reduce((sum, [, n]) => sum + n, 0);
  const win =
    took.length > 1
      ? `${who.slice(0, -1).join(", ")} and ${who.at(-1)} split ${dollars(pot)}`
      : took[0]?.[0] === you
        ? `You won ${dollars(mine ?? 0)}`
        : `${who[0] ?? "Nobody"} won ${dollars(pot)}`;
  if (folded) return `You folded ${ON_STREET[folded]}. ${win}.`;
  if (mine !== undefined && mine < 0) return `You lost ${dollars(-mine)}. ${win}.`;
  return `${win}.`;
}

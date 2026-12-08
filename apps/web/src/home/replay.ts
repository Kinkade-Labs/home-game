/**
 * One hand, street by street, worked out from its public events and my own cards. Every card in
 * here comes from a board, a show, a face-up/keep/reject, or my own record (`mine`), so nothing a
 * player didn't show can reach the page. A muck is only a count of cards, drawn face down.
 */
import { type Card, handResult, type LoggedHand, type PrivateEvent } from "@home-game/dealer";
import { dollars, signed } from "../money";

export interface ReplayAct {
  player: string;
  you: boolean;
  /** "posts $1", "raises to $7", or the "You" form: "post $1", "raise to $7". */
  text: string;
  fold: boolean;
  /** A card dealt face up (Celestial), kept or rejected: public. */
  card?: Card;
}

export interface ReplayShow {
  player: string;
  you: boolean;
  /** The shown cards, or null for a muck. */
  cards: Card[] | null;
  /** How many cards a muck hides. */
  hidden: number;
  /** "Flush, ace high". */
  name: string;
}

export interface ReplayWin {
  username: string;
  player: string;
  you: boolean;
  amount: number;
  net: number;
}

export interface ReplayRow {
  name: string;
  boards: { board: number; cards: Card[] }[];
  lines: ReplayAct[][];
  shows: ReplayShow[];
  wins: ReplayWin[];
}

export interface Replay {
  number: number;
  game: string;
  bomb: boolean;
  boards: number;
  /** "you", or the button's first name. */
  button: string;
  pot: number;
  /** Each board's cards with the row they came on, for stepping. */
  board: { card: Card; at: number }[][];
  rows: ReplayRow[];
  /** My cards, from my own record; null when I wasn't dealt in. */
  mine: Card[] | null;
  /** Whether I was dealt in. */
  dealtIn: boolean;
}

type Name = (username: string) => string;

function act(
  player: string,
  me: string,
  name: Name,
  third: string,
  second: string,
  fold = false,
): ReplayAct {
  const you = player === me;
  return { player: you ? "You" : name(player), you, text: you ? second : third, fold };
}

export function buildReplay(
  hand: LoggedHand,
  me: string,
  name: Name,
  mine: PrivateEvent[] | undefined,
): Replay {
  const result = handResult(hand);
  const rows: ReplayRow[] = [];
  const preamble: ReplayAct[] = [];
  const dealt: Record<string, number> = {};
  const boards: { card: Card; at: number }[][] = [];
  let button = "";
  let boardCount = 1;
  let current = null as ReplayRow | null;
  // Rows whose first line is the button and the blinds: their actions start a second line.
  const withPreamble = new Set<ReplayRow>();

  const newRow = (rowName: string): ReplayRow => {
    const row: ReplayRow = { name: rowName, boards: [], lines: [], shows: [], wins: [] };
    if (preamble.length) {
      row.lines.push([...preamble]);
      preamble.length = 0;
      withPreamble.add(row);
    }
    rows.push(row);
    current = row;
    return row;
  };
  const here = (): ReplayRow => current ?? newRow("Preflop");
  const line = (): ReplayAct[] => {
    const row = here();
    const last = row.lines.at(-1);
    if (last && !(withPreamble.has(row) && row.lines.length === 1)) return last;
    const fresh: ReplayAct[] = [];
    row.lines.push(fresh);
    return fresh;
  };
  const showdown = (): ReplayRow => {
    const row = here();
    return row.name === "Showdown" ? row : newRow("Showdown");
  };
  const amt = (cents: number) => dollars(cents);
  const allIn = (yes: boolean) => (yes ? ", all in" : "");

  for (const e of hand.events) {
    switch (e.type) {
      case "hand-start":
        button = e.button;
        boardCount = e.boards;
        preamble.push(act(e.button, me, name, "on the button", "on the button"));
        break;
      case "post":
        preamble.push(
          e.blind === "ante"
            ? act(e.player, me, name, `antes ${amt(e.amount)}`, `ante ${amt(e.amount)}`)
            : act(
                e.player,
                me,
                name,
                `posts ${amt(e.amount)}${allIn(e.allIn)}`,
                `post ${amt(e.amount)}${allIn(e.allIn)}`,
              ),
        );
        break;
      case "deal":
        dealt[e.player] = (dealt[e.player] ?? 0) + e.count;
        break;
      case "board": {
        const row = current?.name === e.street ? current : newRow(e.street);
        row.boards.push({ board: e.board, cards: e.cards });
        boards[e.board] ??= [];
        for (const card of e.cards) boards[e.board]?.push({ card, at: rows.length - 1 });
        break;
      }
      case "street":
        if (current?.name !== e.street) newRow(e.street);
        break;
      case "fold":
        line().push(act(e.player, me, name, "folds", "fold", true));
        break;
      case "check":
        line().push(act(e.player, me, name, "checks", "check"));
        break;
      case "call":
        line().push(act(e.player, me, name, `calls${allIn(e.allIn)}`, `call${allIn(e.allIn)}`));
        break;
      case "bet":
        line().push(
          act(
            e.player,
            me,
            name,
            `bets ${amt(e.to)}${allIn(e.allIn)}`,
            `bet ${amt(e.to)}${allIn(e.allIn)}`,
          ),
        );
        break;
      case "raise":
        line().push(
          act(
            e.player,
            me,
            name,
            `raises to ${amt(e.to)}${allIn(e.allIn)}`,
            `raise to ${amt(e.to)}${allIn(e.allIn)}`,
          ),
        );
        break;
      case "draw":
        line().push(
          act(
            e.player,
            me,
            name,
            e.count ? `draws ${e.count}` : "stands pat",
            e.count ? `draw ${e.count}` : "stand pat",
          ),
        );
        break;
      case "face-up":
        line().push({ ...act(e.player, me, name, "is dealt", "are dealt"), card: e.card });
        break;
      case "keep":
        line().push({ ...act(e.player, me, name, "keeps", "keep"), card: e.card });
        break;
      case "reject":
        line().push({ ...act(e.player, me, name, "rejects", "reject"), card: e.card });
        break;
      case "return":
        line().push(
          act(e.player, me, name, `gets ${amt(e.amount)} back`, `get ${amt(e.amount)} back`),
        );
        break;
      case "show":
        showdown().shows.push({
          player: e.player === me ? "You" : name(e.player),
          you: e.player === me,
          cards: e.cards,
          hidden: 0,
          name: [...new Set(e.hands.map((h) => h.name))].join(" / "),
        });
        break;
      case "muck":
        showdown().shows.push({
          player: e.player === me ? "You" : name(e.player),
          you: e.player === me,
          cards: null,
          hidden: dealt[e.player] ?? 2,
          name: "",
        });
        break;
      case "award": {
        const row = here();
        const win = row.wins.find((w) => w.username === e.player);
        if (win) win.amount += e.amount;
        else
          row.wins.push({
            username: e.player,
            player: e.player === me ? "You" : name(e.player),
            you: e.player === me,
            amount: e.amount,
            net: result.net[e.player] ?? 0,
          });
        break;
      }
      default:
        break;
    }
  }
  if (preamble.length) newRow("Preflop");

  return {
    number: hand.number,
    game: hand.game,
    bomb: hand.modifiers.includes("bomb-pot"),
    boards: boardCount,
    button: button === me ? "you" : button ? name(button) : "",
    pot: result.pot,
    board: Array.from({ length: Math.max(boardCount, boards.length) }, (_, i) => boards[i] ?? []),
    rows,
    mine: myCards(mine),
    dealtIn: me in result.net,
  };
}

/** My hand at the end: the hole cards, with any draws swapped in. Mine only. */
export function myCards(mine: PrivateEvent[] | undefined): Card[] | null {
  if (!mine?.length) return null;
  let cards: Card[] = [];
  for (const e of mine) {
    if (e.type === "hole") cards = [...e.cards];
    else {
      cards = cards.filter((c) => !e.discarded.includes(c));
      cards.push(...e.received);
    }
  }
  return cards;
}

/** A hand's line in the list: "Marcus +$96", "Bomb pot · split". */
export function handLine(
  hand: LoggedHand,
  name: Name,
): { who: string | null; text: string; bomb: boolean } {
  const r = handResult(hand);
  const bomb = hand.modifiers.includes("bomb-pot");
  const winners = Object.entries(r.won).filter(([, amount]) => amount > 0);
  if (winners.length === 1) {
    const [player] = winners[0] as [string, number];
    return { who: name(player), text: signed(r.net[player] ?? 0), bomb };
  }
  return { who: null, text: winners.length ? "split" : "no winner", bomb };
}

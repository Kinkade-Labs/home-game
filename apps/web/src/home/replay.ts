/**
 * One hand, street by street, worked out from its public events and my own cards. Every card in
 * here comes from a board, a show, a face-up/keep/reject, or my own record (`mine`), so nothing a
 * player didn't show can reach the page. A muck is only a count of cards, drawn face down.
 */
import {
  type Card,
  GAME_TYPES,
  handResult,
  type LoggedHand,
  type PrivateEvent,
} from "@home-game/dealer";
import { dollars, signed } from "../money";

export interface ReplayAct {
  player: string;
  you: boolean;
  /** "posts $1", "raises to $7", or the "You" form: "post $1", "raise to $7". */
  text: string;
  fold: boolean;
  /**
   * Cards drawn after the text: a card dealt face up (Celestial), kept or rejected, which
   * everyone saw; or, on my own lines only, the cards I drew, from my own record.
   */
  cards?: Card[];
  /** More words, and more cards: "drew [9♣ 4♦] for [J♠ 2♥]". */
  text2?: string;
  cards2?: Card[];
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
  key: string;
  username: string;
  player: string;
  you: boolean;
  amount: number;
  /** Which way, which board: "Omaha high", "own five", "board 2". */
  label: string | null;
  /** Their result on the hand, on their last line. */
  net: number | null;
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
  /** Ran twice: the boards are the two runs. */
  twice: boolean;
  /** "you", or the button's first name. */
  button: string;
  pot: number;
  /** Each board's cards with the row they came on, for stepping. */
  board: { card: Card; at: number }[][];
  rows: ReplayRow[];
  /** My cards as dealt, from my own record; null when I wasn't dealt in. */
  mine: Card[] | null;
  /** My cards after the draw, when my record says (null with no draw, or a kept face-up card). */
  after: Card[] | null;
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
  // The draw and the betting after it go on separate lines.
  const kinds = new Map<ReplayAct[], "draw" | "bet">();
  const line = (kind: "draw" | "bet" = "bet"): ReplayAct[] => {
    const row = here();
    const last = row.lines.at(-1);
    const fresh = !last || (withPreamble.has(row) && row.lines.length === 1);
    if (!fresh && kinds.get(last) === kind) return last;
    const next: ReplayAct[] = [];
    row.lines.push(next);
    kinds.set(next, kind);
    return next;
  };
  const showdown = (): ReplayRow => {
    const row = here();
    return row.name === "Showdown" ? row : newRow("Showdown");
  };
  const amt = (cents: number) => dollars(cents);
  const allIn = (yes: boolean) => (yes ? ", all in" : "");
  // My own draws, in order, from my own record: matched to my public draw events as they come.
  const myDraws = (mine ?? []).filter((e) => e.type === "drew");
  const nextMine = () => myDraws.shift() as Extract<PrivateEvent, { type: "drew" }> | undefined;
  const events = hand.events;
  /** The next event for this player after index i: a draw's face-up card follows straight on. */
  const nextFor = (i: number, player: string) =>
    events.slice(i + 1).find((x) => "player" in x && x.player === player);
  const ways = new Set(
    events.flatMap((e) => (e.type === "award" && e.way !== "uncontested" ? [e.way] : [])),
  );
  // A hand run twice starts with one board and gets a second: its boards are runs.
  const twice = events.some((e) => e.type === "runs" && e.runs === 2);
  const label = (way: string, board: number) =>
    [
      ways.size > 1 ? wayName(way, hand.game) : null,
      twice ? `run ${board + 1}` : boardCount > 1 ? `board ${board + 1}` : null,
    ]
      .filter(Boolean)
      .join(", ") || null;
  let after: Card[] | null = null;
  let afterKnown = true;
  const hole = (mine ?? []).find((e) => e.type === "hole")?.cards ?? null;

  for (const [i, e] of events.entries()) {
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
      case "draw": {
        const faceUp = nextFor(i, e.player)?.type === "face-up";
        if (e.player === me && e.count > 0 && !faceUp) {
          const drew = nextMine();
          if (drew) {
            line("draw").push({
              ...act(e.player, me, name, "drew", "drew"),
              cards: drew.received,
              text2: "for",
              cards2: drew.discarded,
            });
            after = swap(after ?? hole ?? [], drew.discarded, drew.received);
            break;
          }
        }
        if (e.player === me && faceUp) afterKnown = false;
        line("draw").push(
          act(
            e.player,
            me,
            name,
            faceUp ? "throws one away" : e.count ? `draws ${e.count}` : "stands pat",
            faceUp ? "throw one away" : e.count ? `draw ${e.count}` : "stand pat",
          ),
        );
        break;
      }
      case "face-up":
        line("draw").push({
          ...act(e.player, me, name, "gets", "get"),
          cards: [e.card],
          text2: "face up",
        });
        break;
      case "keep":
        line("draw").push({ ...act(e.player, me, name, "keeps", "keep"), cards: [e.card] });
        break;
      case "reject": {
        line("draw").push({ ...act(e.player, me, name, "rejects", "reject"), cards: [e.card] });
        if (nextFor(i, e.player)?.type === "face-up") break;
        // The replacement comes face down: only its owner's record says what it was.
        const drew = e.player === me ? nextMine() : undefined;
        line("draw").push(
          drew
            ? { ...act(e.player, me, name, "", "get"), cards: drew.received, text2: "face down" }
            : act(e.player, me, name, "gets a card face down", "get a card face down"),
        );
        break;
      }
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
          name: e.hands
            .map((h) => {
              const l = label(h.way, h.board);
              return l ? `${h.name.toLowerCase()} (${l})` : h.name.toLowerCase();
            })
            .filter((v, n, all) => all.indexOf(v) === n)
            .join(" · "),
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
        const l = e.way === "uncontested" ? null : label(e.way, e.board);
        const key = `${e.player}|${l ?? ""}`;
        const win = row.wins.find((w) => w.key === key);
        if (win) win.amount += e.amount;
        else
          row.wins.push({
            key,
            username: e.player,
            player: e.player === me ? "You" : name(e.player),
            you: e.player === me,
            amount: e.amount,
            label: l,
            net: null,
          });
        break;
      }
      default:
        break;
    }
  }
  if (preamble.length) newRow("Preflop");
  // Each winner's result on the hand goes on their last line.
  const lastWin = new Map<string, ReplayWin>();
  for (const row of rows) for (const w of row.wins) lastWin.set(w.username, w);
  for (const [player, w] of lastWin) w.net = result.net[player] ?? 0;

  return {
    number: hand.number,
    game: hand.game,
    bomb: hand.modifiers.includes("bomb-pot"),
    boards: boardCount,
    twice,
    button: button === me ? "you" : button ? name(button) : "",
    pot: result.pot,
    board: Array.from({ length: Math.max(boardCount, boards.length) }, (_, i) => boards[i] ?? []),
    rows,
    mine: hole ? [...hole] : null,
    after: afterKnown && after ? after : null,
    dealtIn: me in result.net,
  };
}

function swap(cards: Card[], out: Card[], into: Card[]): Card[] {
  return [...cards.filter((c) => !out.includes(c)), ...into];
}

/** A way to win, for people: "Omaha high", "own five". */
export function wayName(way: string, game: string): string {
  if (way === "hi") return game === "nlhe" ? "high" : "Omaha high";
  if (way === "own") return "own five";
  if (way === "lo") return "low";
  if (way === "lo27") return "2-7 low";
  return way;
}

/**
 * A hand's line in the list: "Marcus +$96", "Bomb pot · split", "PLO bomb pot · Sam +$40", and
 * in dealer's choice "Celestial · Dev +$12". `tableGame` is the game's fixed game type, if any.
 */
export function handLine(
  hand: LoggedHand,
  name: Name,
  tableGame: string | null = null,
): { label: string | null; who: string | null; text: string } {
  const r = handResult(hand);
  const bomb = hand.modifiers.includes("bomb-pot");
  const other = hand.game !== tableGame;
  const short = GAME_TYPES[hand.game]?.short ?? hand.game;
  const label = bomb ? (other ? `${short} bomb pot` : "Bomb pot") : other ? short : null;
  const winners = Object.entries(r.won).filter(([, amount]) => amount > 0);
  if (winners.length === 1) {
    const [player] = winners[0] as [string, number];
    return { label, who: name(player), text: signed(r.net[player] ?? 0) };
  }
  return { label, who: null, text: winners.length ? "split" : "no winner" };
}

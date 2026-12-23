/**
 * One hand, street by street, worked out from its public events and my own cards. Every card in
 * here comes from a board, a show, a face-up/keep/reject, a card dealt or turned face up (stud's up
 * cards, ¡Destino!'s flips), or my own record (`mine`), so nothing a player didn't show can reach
 * the page. A muck is only a count of cards, drawn face down.
 *
 * Stud deals a street's cards before naming it: a burst of dealt cards opens the street's row.
 * My stud hand is my last `hole` whisper (each holds every card so far). ¡Destino!'s cards still
 * face down never show, mine included: only what was turned over.
 */
import {
  type Card,
  GAME_TYPES,
  handResult,
  type LoggedHand,
  type PrivateEvent,
} from "@home-game/dealer";
import { signedAmount, tableAmount } from "../money";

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

/** One seat's cards face up for everyone (stud's up cards, ¡Destino!'s turned cards). */
export interface ReplayUp {
  username: string;
  player: string;
  you: boolean;
  /** Each card with the row it came on, for stepping. */
  cards: { card: Card; at: number }[];
  /** ¡Destino!: the last hand they led with ("Straight, eight high"), or "out". */
  note: string | null;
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
  /** Each seat's face-up cards, in the order they first got one (stud, ¡Destino!); else empty. */
  up: ReplayUp[];
  /** The game has a board (or the hand had one: stud's rare community card). */
  hasBoard: boolean;
  /** A special hand (¡Destino!): no cards of mine to show but those turned over. */
  special: boolean;
  /** More than one draw (triple draw): "After the draws". */
  draws: number;
  /** My cards as dealt (in stud, all seven), from my own record; null when I wasn't dealt in. */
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
  const gameType = GAME_TYPES[hand.game];
  const stud = gameType?.steps.some((st) => st.kind === "deal") ?? false;
  const special = gameType?.special === true;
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
  // The draw, the cards dealt and the betting after them go on separate lines.
  const kinds = new Map<ReplayAct[], "draw" | "bet" | "deal">();
  const line = (kind: "draw" | "bet" | "deal" = "bet"): ReplayAct[] => {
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
  const amt = (cents: number) => tableAmount(cents);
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
  const holes = (mine ?? []).flatMap((e) => (e.type === "hole" ? [e.cards] : []));
  // My hand as dealt: the first whisper; in stud the last (every card so far, in deal order).
  const hole = special ? null : ((stud ? holes.at(-1) : holes[0]) ?? null);
  // Stud: the row a burst of dealt cards opened (its street is named after), my deals so far,
  // the streets named, and whether the bring-in was completed.
  let burst: ReplayRow | null = null;
  let myDeals = 0;
  let streets = 0;
  let completed = false;
  const up = new Map<string, ReplayUp>();
  const myUps = new Set(events.flatMap((e) => (e.type === "up" && e.player === me ? e.cards : [])));
  let draws = 0;

  for (const [i, e] of events.entries()) {
    const dealing = e.type === "deal" || e.type === "up";
    if (stud && dealing && !burst) {
      // A street's cards: they open its row (named by the street that follows).
      burst = current && current.name === "" ? current : newRow("");
    } else if (!dealing && e.type !== "board" && e.type !== "post") burst = null;
    switch (e.type) {
      case "hand-start":
        button = e.button;
        boardCount = e.boards;
        preamble.push(act(e.button, me, name, "on the button", "on the button"));
        break;
      case "post":
        if (e.blind === "bring-in") {
          line().push(
            act(
              e.player,
              me,
              name,
              `brings in ${amt(e.amount)}${allIn(e.allIn)}`,
              `bring in ${amt(e.amount)}${allIn(e.allIn)}`,
            ),
          );
          break;
        }
        if (special && e.blind === "ante") {
          preamble.push(
            act(e.player, me, name, `puts in ${amt(e.amount)}`, `put in ${amt(e.amount)}`),
          );
          break;
        }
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
      case "deal": {
        dealt[e.player] = (dealt[e.player] ?? 0) + e.count;
        if (!stud || e.player !== me) break;
        // My stud down cards this street, from my own record.
        const now = holes[myDeals];
        const before = new Set(holes[myDeals - 1] ?? []);
        myDeals += 1;
        const down = (now ?? []).filter((c) => !before.has(c) && !myUps.has(c));
        if (down.length)
          line("deal").push({ ...act(e.player, me, name, "", "get"), cards: down, text2: "down" });
        break;
      }
      case "up": {
        const at = rows.length - 1;
        const seat = up.get(e.player) ?? {
          username: e.player,
          player: e.player === me ? "You" : name(e.player),
          you: e.player === me,
          cards: [],
          note: null,
        };
        up.set(e.player, seat);
        for (const card of e.cards) seat.cards.push({ card, at });
        line("deal").push(
          special
            ? {
                ...act(
                  e.player,
                  me,
                  name,
                  e.cards.length > 1 ? "turns over" : "flips",
                  e.cards.length > 1 ? "turn over" : "flip",
                ),
                cards: e.cards,
              }
            : { ...act(e.player, me, name, "", ""), cards: e.cards, text2: "up" },
        );
        break;
      }
      case "lead": {
        const seat = up.get(e.player);
        if (seat) seat.note = e.hand;
        line("deal").push(act(e.player, me, name, `leads: ${e.hand}`, `lead: ${e.hand}`));
        break;
      }
      case "out": {
        const seat = up.get(e.player);
        if (seat) seat.note = "out";
        line("deal").push(act(e.player, me, name, "is out", "are out", true));
        break;
      }
      case "board": {
        const row =
          current?.name === e.street
            ? current
            : current && current === burst && current.name === ""
              ? Object.assign(current, { name: e.street })
              : newRow(e.street);
        row.boards.push({ board: e.board, cards: e.cards });
        boards[e.board] ??= [];
        for (const card of e.cards) boards[e.board]?.push({ card, at: rows.length - 1 });
        break;
      }
      case "street":
        streets += 1;
        if (e.street.startsWith("Draw")) draws += 1;
        if (current && current.name === "") current.name = e.street;
        else if (current?.name !== e.street) newRow(e.street);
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
      case "bet": {
        // Stud's first bet on 3rd street completes the bring-in.
        const complete = stud && streets === 1 && !completed;
        if (complete) completed = true;
        const verb = complete ? ["completes to", "complete to"] : ["bets", "bet"];
        line().push(
          act(
            e.player,
            me,
            name,
            `${verb[0]} ${amt(e.to)}${allIn(e.allIn)}`,
            `${verb[1]} ${amt(e.to)}${allIn(e.allIn)}`,
          ),
        );
        break;
      }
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
        // Shown a card at a time after the hand: each time carries all of them so far.
        if (!e.hands.length) {
          const { shows } = showdown();
          const who = e.player === me ? "You" : name(e.player);
          const earlier = shows.findIndex(
            (x) => x.player === who && x.cards && x.cards.length < e.cards.length,
          );
          if (earlier >= 0) shows.splice(earlier, 1);
        }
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

  const bomb = hand.modifiers.includes("bomb-pot");
  // A game with no board (stud, draw, ¡Destino!) shows one only if the hand had one.
  const hasBoard =
    bomb || boards.length > 0 || (gameType?.steps.some((st) => st.kind === "deal-board") ?? true);
  return {
    number: hand.number,
    game: hand.game,
    bomb,
    boards: boardCount,
    twice,
    button: button === me ? "you" : button ? name(button) : "",
    pot: result.pot,
    board: hasBoard
      ? Array.from({ length: Math.max(boardCount, boards.length) }, (_, i) => boards[i] ?? [])
      : [],
    rows,
    up: [...up.values()],
    hasBoard,
    special,
    draws,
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
  if (way === "destino") return "¡Destino!";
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
  const type = GAME_TYPES[hand.game];
  // A special hand by its full name: "¡Destino!".
  const short = (type?.special ? type.name : type?.short) ?? hand.game;
  const label = bomb ? (other ? `${short} bomb pot` : "Bomb pot") : other ? short : null;
  const winners = Object.entries(r.won).filter(([, amount]) => amount > 0);
  if (winners.length === 1) {
    const [player] = winners[0] as [string, number];
    return { label, who: name(player), text: signedAmount(r.net[player] ?? 0) };
  }
  return { label, who: null, text: winners.length ? "split" : "no winner" };
}

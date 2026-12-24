/**
 * "The station called the flop and the turn: what's left?" A line told from their side, turned into
 * the hand's public log, which is what the range reader works from. Two players at a full $1/$2
 * table; you do whatever makes their part make sense (bet when they call, call when they bet).
 */
import type { Card, LogEvent } from "@home-game/dealer";
import type { Position } from "@home-game/training";

export type Start = "called" | "raised" | "limped" | "reraised" | "calledReraise";
export type Did = "call" | "check" | "bet" | "raise";
export type Seat = Extract<Position, "UTG" | "HJ" | "CO" | "BTN" | "SB" | "BB">;

export interface StreetAct {
  /** Null: the card's out and they haven't done anything yet. */
  did: Did | null;
  /** The bet they called, raised or made, as a share of the pot. */
  size: number;
}

export interface Line {
  start: Start;
  seat: Seat;
  /** Everyone's stack before the hand, in dollars. */
  stack: number;
  /** Yours, when you want them counted out. */
  hand: Card[];
  board: Card[];
  /** Flop, turn, river. */
  acts: StreetAct[];
}

/** What a step says: "Called $15 into $21". */
export interface Told {
  street: "pre" | "flop" | "turn" | "river";
  did: string;
  /** In the middle once the street's done, and behind for each of you. Dollars. */
  pot: number;
  behind: number;
  /** Everything's in: nothing more to choose. */
  allIn: boolean;
}

const SEATS: Position[] = ["BTN", "SB", "BB", "UTG", "UTG1", "MP", "LJ", "HJ", "CO"];
/** The order seats act in before the flop. */
const FIRST: Position[] = ["UTG", "UTG1", "MP", "LJ", "HJ", "CO", "BTN", "SB", "BB"];
/** ... and after it. */
const AFTER: Position[] = ["SB", "BB", "UTG", "UTG1", "MP", "LJ", "HJ", "CO", "BTN"];

export const STARTS: { id: Start; label: string; seats: Seat[] }[] = [
  { id: "called", label: "called my raise", seats: ["BB", "SB", "BTN", "CO", "HJ"] },
  { id: "raised", label: "raised, I called", seats: ["UTG", "HJ", "CO", "BTN", "SB"] },
  { id: "limped", label: "limped, then called my raise", seats: ["UTG", "HJ", "CO", "BTN", "SB"] },
  { id: "reraised", label: "re-raised me", seats: ["BB", "SB", "BTN", "CO", "HJ"] },
  {
    id: "calledReraise",
    label: "raised, then called my re-raise",
    seats: ["UTG", "HJ", "CO", "BTN", "SB"],
  },
];

/** Where you are: somewhere that makes their seat and start possible. */
export function yourSeat(start: Start, seat: Seat): Position {
  if (start === "called" || start === "reraised") return seat === "HJ" ? "UTG" : "HJ";
  return seat === "BTN" || seat === "SB" ? "BB" : "BTN";
}

export const theyActLast = (line: Pick<Line, "start" | "seat">) =>
  AFTER.indexOf(line.seat) > AFTER.indexOf(yourSeat(line.start, line.seat));

const cents = (dollars: number) => Math.round(dollars * 100);
const money = (c: number) => `$${Math.round(c / 100).toLocaleString("en-US")}`;
const YOU = "you";
const THEM = "them";

interface Stepped extends Told {
  board: Card[];
  log: Partial<LogEvent>[];
}

/** The log after each step, cut off at their last act on the street. */
export function logOf(line: Line): Stepped[] {
  const { start, seat } = line;
  const mine = yourSeat(start, seat);
  const who = (p: Position) => (p === seat ? THEM : p === mine ? YOU : p);
  const log: Partial<LogEvent>[] = [
    {
      type: "hand-start",
      hand: 1,
      game: "nlhe",
      button: who("BTN"),
      players: SEATS.map((p) => ({ player: who(p), stack: cents(line.stack) })),
      boards: 1,
      modifiers: [],
    },
    { type: "post", player: who("SB"), blind: "small", amount: 100, allIn: false },
    { type: "post", player: who("BB"), blind: "big", amount: 200, allIn: false },
  ];
  const inFor: Record<string, number> = { [who("SB")]: 100, [who("BB")]: 200 };
  const behind: Record<string, number> = { [YOU]: cents(line.stack), [THEM]: cents(line.stack) };
  for (const p of [YOU, THEM]) behind[p] = (behind[p] as number) - (inFor[p] ?? 0);
  let pot = 300;
  let bet = 200;
  const out: Stepped[] = [];

  const put = (player: string, to: number) => {
    const add = Math.min(to - (inFor[player] ?? 0), behind[player] as number);
    inFor[player] = (inFor[player] ?? 0) + add;
    behind[player] = (behind[player] as number) - add;
    pot += add;
    return { add, allIn: behind[player] === 0 };
  };
  const call = (player: string) => {
    const { add, allIn } = put(player, bet);
    log.push({ type: "call", player, amount: add, allIn });
    return add;
  };
  const raise = (player: string, to: number, opening = false) => {
    const { allIn } = put(player, to);
    bet = inFor[player] as number;
    log.push({ type: opening ? "bet" : "raise", player, to: bet, allIn });
    return bet;
  };
  /** Their step ends where they last acted: what you did after it says nothing about their hand. */
  const step = (street: Told["street"], did: string, cut: number, board: Card[]) =>
    out.push({
      street,
      did,
      board,
      log: log.slice(0, cut),
      pot: pot / 100,
      behind: Math.min(behind[YOU] as number, behind[THEM] as number) / 100,
      allIn: behind[YOU] === 0 || behind[THEM] === 0,
    });

  // Before the flop, everyone in turn; whoever isn't you or them folds.
  const plan: Record<Start, [string, "call" | number][]> = {
    called: [
      [YOU, 1000],
      [THEM, "call"],
    ],
    raised: [
      [THEM, 1000],
      [YOU, "call"],
    ],
    limped: [
      [THEM, "call"],
      [YOU, 1200],
      [THEM, "call"],
    ],
    reraised: [
      [YOU, 1000],
      [THEM, seat === "SB" || seat === "BB" ? 4000 : 3500],
      [YOU, "call"],
    ],
    calledReraise: [
      [THEM, 1000],
      [YOU, mine === "BB" ? 4000 : 3500],
      [THEM, "call"],
    ],
  };
  const todo = [...plan[start]];
  const folded = new Set<Position>();
  let cut = 0;
  let did = "";
  for (let i = 0; todo.length; i = (i + 1) % FIRST.length) {
    const p = FIRST[i] as Position;
    const player = who(p);
    if (folded.has(p)) continue;
    if (player !== YOU && player !== THEM) {
      folded.add(p);
      log.push({ type: "fold", player });
      continue;
    }
    if (todo[0]?.[0] !== player) continue;
    const [, what] = todo.shift() as [string, "call" | number];
    const limp = what === "call" && bet === 200;
    if (what === "call") call(player);
    else raise(player, what);
    if (player !== THEM) continue;
    cut = log.length;
    did =
      what === "call"
        ? limp
          ? "Limped"
          : `${did === "Limped" ? "Limped, called" : did ? "Raised, called" : "Called"} ${money(bet)}`
        : `Made it ${money(bet)}`;
  }
  step("pre", did, cut, []);

  const last = theyActLast(line);
  for (const [i, street] of (["flop", "turn", "river"] as const).entries()) {
    const board = line.board.slice(0, i + 3);
    if (line.board.length < i + 3) break;
    log.push({
      type: "board",
      board: 0,
      street,
      cards: i === 0 ? line.board.slice(0, 3) : [line.board[i + 2] as Card],
    });
    for (const player of Object.keys(inFor)) inFor[player] = 0;
    bet = 0;
    const act = line.acts[i];
    const over = behind[YOU] === 0 || behind[THEM] === 0;
    if (over || !act?.did) {
      step(street, over ? "All in already" : "", log.length, board);
      if (!over) break;
      continue;
    }
    const before = pot;
    // Whole dollars, never under the big blind.
    const size = Math.max(200, Math.round((before * act.size) / 100) * 100);
    const check = (player: string) => log.push({ type: "check", player });
    let said = "";
    if (act.did === "check") {
      if (last) check(YOU);
      check(THEM);
      said = "Checked";
      cut = log.length;
      if (!last) check(YOU);
    } else if (act.did === "bet") {
      if (last) check(YOU);
      const to = raise(THEM, size, true);
      said = `${behind[THEM] === 0 ? "Shoved" : "Bet"} ${money(to)} into ${money(before)}`;
      cut = log.length;
      call(YOU);
    } else {
      if (!last) check(THEM);
      const to = raise(YOU, size, true);
      if (act.did === "raise" && (behind[THEM] as number) > to) {
        const up = raise(THEM, to * 3);
        said = `${behind[THEM] === 0 ? "Shoved" : "Raised"} ${money(to)} to ${money(up)}`;
        cut = log.length;
        call(YOU);
      } else {
        call(THEM);
        said = `Called ${money(to)} into ${money(before)}`;
        cut = log.length;
      }
    }
    step(street, said, cut, board);
  }
  return out;
}

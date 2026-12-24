/**
 * The bot lab: plays seeded hands through the real dealer and counts what everybody does, the way
 * a tracker would. `scripts/bot-lab.ts` prints it; the bands test holds the bots to it.
 */
import {
  act,
  type Card,
  type HandEvent,
  handView,
  NLHE,
  type Random,
  randomBelow,
  seededRandom,
  startHand,
} from "@home-game/dealer";
import type { PlayerType, Tendency } from "../spot/types";
import { boardTable, indexOf, PART } from "./board";
import { decide } from "./policy";
import { power } from "./postflop";
import { makeProfile, type Profile } from "./profile";

export interface LabSeat {
  type: PlayerType;
  tendencies?: Tendency[];
}

export interface LabOptions {
  hands: number;
  seed: number;
  /** Default: a normal table of nine. */
  table?: readonly LabSeat[];
  /** In big blinds. Default 100. */
  stack?: number;
  /** New people (new quirks) every this many hands. Default 200. */
  regulars?: number;
  /** Called after each hand with its public log and everybody's cards, for tests. */
  onHand?: (hand: {
    log: HandEvent[];
    holes: Record<string, Card[]>;
    profiles: Record<string, Profile>;
  }) => void;
}

/** What gets counted, as [times it happened, times it could have]. */
export interface LabCount {
  hands: number;
  vpip: number;
  pfr: number;
  threeBet: [number, number];
  cbet: [number, number];
  foldToCbet: [number, number];
  /** Bets and raises, against calls, by street. */
  bets: [number, number, number];
  calls: [number, number, number];
  sawFlop: number;
  showdowns: number;
  wonShowdown: number;
  /** River bets with no pair to speak of, and all river bets. */
  riverBluffs: [number, number];
  /** River raises with two pair or better, and all river raises. */
  riverRaisesStrong: [number, number];
  /** Bet sizes as shares of the pot, by how strong the hand was. */
  sizes: { weak: number[]; middling: number[]; strong: number[] };
  openTo: number[];
  /** In big blinds. */
  won: number;
}

/** Nine people you'd find on a Friday. */
export const FRIDAY: readonly LabSeat[] = [
  { type: "nit" },
  { type: "reg" },
  { type: "rec" },
  { type: "station" },
  { type: "reg" },
  { type: "whale" },
  { type: "rec" },
  { type: "maniac" },
  { type: "unknown" },
];

const BB = 200;

function emptyCount(): LabCount {
  return {
    hands: 0,
    vpip: 0,
    pfr: 0,
    threeBet: [0, 0],
    cbet: [0, 0],
    foldToCbet: [0, 0],
    bets: [0, 0, 0],
    calls: [0, 0, 0],
    sawFlop: 0,
    showdowns: 0,
    wonShowdown: 0,
    riverBluffs: [0, 0],
    riverRaisesStrong: [0, 0],
    sizes: { weak: [], middling: [], strong: [] },
    openTo: [],
    won: 0,
  };
}

/** Plays the hands; everyone starts each one with the same stack, so depth stays put. */
export function runLab(options: LabOptions): Record<string, LabCount> {
  const { hands, seed, table = FRIDAY, stack = 100, regulars = 200, onHand } = options;
  const deck = seededRandom(seed);
  const dice = seededRandom(seed ^ 0x5bd1e995);
  const counts: Record<string, LabCount> = {};
  let seated: { id: string; seat: LabSeat; profile: Profile }[] = [];
  for (let n = 0; n < hands; n++) {
    if (n % regulars === 0) {
      seated = table.map((seat, i) => ({
        id: `bot:${i}`,
        seat,
        profile: makeProfile({
          type: seat.type,
          seed: 1 + randomBelow(dice, 1_000_000),
          tendencies: seat.tendencies ?? [],
        }),
      }));
      // Not always the same neighbours.
      for (let i = seated.length - 1; i > 0; i--) {
        const j = randomBelow(dice, i + 1);
        [seated[i], seated[j]] = [seated[j] as (typeof seated)[0], seated[i] as (typeof seated)[0]];
      }
    }
    const profiles = Object.fromEntries(seated.map((s) => [s.id, s.profile]));
    const played = playHand(
      seated.map((s) => ({ id: s.id, stack: stack * BB })),
      (seated[n % seated.length] as (typeof seated)[0]).id,
      profiles,
      deck,
      dice,
      n + 1,
    );
    for (const { id, seat } of seated) {
      const key = [seat.type, ...(seat.tendencies ?? [])].join("+");
      const c = counts[key] ?? emptyCount();
      counts[key] = c;
      count(c, id, played.log, played.holes[id] as Card[], stack * BB);
    }
    onHand?.({ ...played, profiles });
  }
  return counts;
}

/** One Hold'em hand of bots, start to finish. */
export function playHand(
  players: { id: string; stack: number }[],
  button: string,
  profiles: Record<string, Profile>,
  deck: Random,
  dice: Random,
  number = 1,
  big = BB,
): { log: HandEvent[]; holes: Record<string, Card[]> } {
  const plan = {
    gameTypeId: "nlhe",
    steps: NLHE.steps,
    boards: 1,
    blinds: { small: big / 2, big },
    ante: 0,
    minBet: big,
    modifiers: [],
  };
  let { state, events } = startHand({ number, plan, players, button }, NLHE, deck);
  const log = [...events];
  const holes = Object.fromEntries(
    players.map((p) => [p.id, [...(state.players[p.id]?.hole ?? [])]]),
  );
  for (let guard = 0; state.phase !== "done"; guard++) {
    const id = state.toAct;
    if (!id || guard > 400) throw new Error("The hand got stuck.");
    const action = decide({
      view: handView(state, id, NLHE),
      log,
      profile: profiles[id] as Profile,
      random: dice,
    });
    if (!action) throw new Error("No decision.");
    ({ state, events } = act(state, id, action, NLHE, deck));
    log.push(...events);
  }
  return { log, holes };
}

function count(c: LabCount, id: string, log: readonly HandEvent[], hole: Card[], stack: number) {
  c.hands++;
  let street = 0;
  let raises = 0;
  let raiser: string | null = null;
  let board: Card[] = [];
  let pot = 0;
  let current = 0;
  let folded = false;
  let vpip = false;
  let pfr = false;
  let cbetBy: string | null = null;
  let bettor = false;
  const put = new Map<string, number>();
  const add = (player: string, to: number) => {
    pot += to - (put.get(player) ?? 0);
    put.set(player, to);
  };
  for (const e of log) {
    if (e.type === "post") {
      add(e.player, (put.get(e.player) ?? 0) + e.amount);
      current = Math.max(current, e.amount);
    } else if (e.type === "board") {
      street++;
      board = [...board, ...e.cards];
      put.clear();
      current = 0;
      bettor = false;
      if (street === 1 && !folded) c.sawFlop++;
    } else if (
      e.type === "fold" ||
      e.type === "check" ||
      e.type === "call" ||
      e.type === "bet" ||
      e.type === "raise"
    ) {
      const mine = e.player === id;
      const aggressive = e.type === "bet" || e.type === "raise";
      if (mine) {
        if (street === 0) {
          if (raises === 1 && raiser !== id) {
            c.threeBet[1]++;
            if (aggressive) c.threeBet[0]++;
          }
          if (aggressive) {
            pfr = true;
            if (raises === 0) c.openTo.push(e.to / BB);
          }
          if (aggressive || e.type === "call") vpip = true;
        } else {
          const k = street - 1;
          if (aggressive) c.bets[k] = (c.bets[k] as number) + 1;
          if (e.type === "call") c.calls[k] = (c.calls[k] as number) + 1;
          if (street === 1) {
            if (raiser === id && !bettor) {
              c.cbet[1]++;
              if (aggressive) c.cbet[0]++;
            }
            if (cbetBy && cbetBy !== id) {
              c.foldToCbet[1]++;
              if (e.type === "fold") c.foldToCbet[0]++;
            }
          }
          if (aggressive) {
            const table = boardTable(board);
            const i = indexOf(hole);
            const strength = power(table.strength[i] as number);
            if (street === 3) {
              if (e.type === "bet") {
                c.riverBluffs[1]++;
                if (strength < 1.3) c.riverBluffs[0]++;
              } else {
                c.riverRaisesStrong[1]++;
                if ((table.part[i] as number) >= PART.twoPair) c.riverRaisesStrong[0]++;
              }
            }
            if (e.type === "bet") {
              const size = e.to / pot;
              (strength < 1.3
                ? c.sizes.weak
                : strength < 3
                  ? c.sizes.middling
                  : c.sizes.strong
              ).push(size);
            }
          }
        }
        if (e.type === "fold") folded = true;
      }
      if (aggressive) {
        if (street === 0) {
          raises++;
          raiser = e.player;
        } else {
          if (street === 1) cbetBy = !bettor && e.player === raiser ? e.player : null;
          bettor = true;
        }
        add(e.player, e.to);
        current = e.to;
      } else if (e.type === "call") add(e.player, (put.get(e.player) ?? 0) + e.amount);
    } else if (e.type === "hand-end") {
      c.won += ((e.stacks[id] ?? 0) - stack) / BB;
    }
  }
  if (vpip) c.vpip++;
  if (pfr) c.pfr++;
  const contested = log.some((e) => e.type === "award" && e.way !== "uncontested");
  if (contested && !folded && street > 0) {
    c.showdowns++;
    if (log.some((e) => e.type === "award" && e.player === id && e.way !== "uncontested"))
      c.wonShowdown++;
  }
}

/** The counts as the numbers people quote. Shares are percents. */
export function summarize(c: LabCount) {
  const pct = (a: number, b: number) => (b ? (100 * a) / b : 0);
  const mean = (list: number[]) =>
    list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;
  const aggression = (k: number) =>
    pct(c.bets[k] as number, (c.bets[k] as number) + (c.calls[k] as number));
  const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);
  return {
    hands: c.hands,
    vpip: pct(c.vpip, c.hands),
    pfr: pct(c.pfr, c.hands),
    threeBet: pct(...c.threeBet),
    cbet: pct(...c.cbet),
    foldToCbet: pct(...c.foldToCbet),
    /** Of the money they put in after the flop, how often it's a bet or raise. */
    aggression: pct(sum(c.bets), sum(c.bets) + sum(c.calls)),
    flopAggression: aggression(0),
    turnAggression: aggression(1),
    riverAggression: aggression(2),
    wentToShowdown: pct(c.showdowns, c.sawFlop),
    wonAtShowdown: pct(c.wonShowdown, c.showdowns),
    riverBluffShare: pct(...c.riverBluffs),
    riverRaiseStrong: pct(...c.riverRaisesStrong),
    riverRaises: c.riverRaisesStrong[1],
    openTo: mean(c.openTo),
    sizeWeak: 100 * mean(c.sizes.weak),
    sizeMiddling: 100 * mean(c.sizes.middling),
    sizeStrong: 100 * mean(c.sizes.strong),
    /** Big blinds per hundred hands. */
    winRate: (100 * c.won) / c.hands,
  };
}

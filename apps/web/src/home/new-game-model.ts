/**
 * Start a game (2B), as data: the host's draft through the six steps, what each step checks before
 * moving on, the review's lines, and the settings it sends. Pure, so the steps are tested on their
 * own (new-game.test.tsx). Amounts are typed in dollars and kept as typed; they become cents only
 * in `toSettings`.
 */
import {
  type BountyConfig,
  DEFAULT_SETTINGS,
  gameStakes as dealerStakes,
  defaultSettings,
  GAME_TYPES,
  type GameStakes,
  type GameType,
  type NitConfig,
  playableGameTypes,
  type SevenDeuceConfig,
  SIDE_GAMES,
  type SmallBlindBountyConfig,
  type StakesOverride,
  stakesFromBlinds,
  stakesProblem,
  type TableSettings,
} from "@home-game/dealer";
import { dollars, toCents } from "../money";

export const STEPS = [
  "The game",
  "Stakes",
  "The table",
  "Bomb pots",
  "Side games",
  "Review",
] as const;
export type Step = 0 | 1 | 2 | 3 | 4 | 5;

export type Straddles = 0 | 1 | 2 | 3;
export type BombMode = "off" | "called" | "every";

/** The amounts a game type plays for that the host can change by hand. */
export type AmountField = "small" | "big" | "ante" | "bringIn" | "smallBet" | "bigBet";
/** One game type's own amounts, as typed (dollars). Missing or blank: worked out from the blinds. */
export type GameAmounts = Partial<Record<AmountField, string>>;

export interface Draft {
  name: string;
  mode: "fixed" | "dealers-choice";
  game: string;
  /** Dealer's choice: the games on the menu. */
  menu: string[];
  smallBlind: string;
  bigBlind: string;
  buyMin: string;
  buyMax: string;
  /** The other games' amounts, by game id, once the host changes them by hand. */
  amounts: Record<string, GameAmounts>;
  /** Show the other games' amounts as fields. */
  editAmounts: boolean;
  seats: number;
  turnSeconds: number;
  /** The most straddles in one hand (0: off). */
  straddles: Straddles;
  runItTwice: boolean;
  bomb: { mode: BombMode; every: number; game: string | null; twoBoards: boolean; ante: string };
  bounty: { on: boolean; streak: number; amount: string };
  sbBounty: { on: boolean; amount: string };
  sevenDeuce: { on: boolean; amount: string };
  /** The nit game: buttons as typed (blank: the players at the table + 2), each one's worth. */
  nit: { on: boolean; buttons: string; amount: string };
}

export const asDollars = (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
    useGrouping: false,
  });

/** The games a table can play hand after hand: never a special hand (¡Destino!). */
export const PLAYABLE: GameType[] = playableGameTypes(GAME_TYPES);

/** The games the bomb pot can be played as: those with a board. */
export const BOMB_GAMES: GameType[] = PLAYABLE.filter((g) =>
  g.steps.some((s) => s.kind === "deal-board"),
);

/** Straddles go only in the games that allow them (Hold'em and PLO). */
export const straddleGame = (g: GameType) => g.straddles === true;

export function initialDraft(): Draft {
  const d = defaultSettings();
  const bomb = d.bombPot;
  const bounty = SIDE_GAMES.bounty?.defaultConfig as BountyConfig;
  const sb = SIDE_GAMES["sb-bounty"]?.defaultConfig as SmallBlindBountyConfig;
  const sd = SIDE_GAMES["seven-deuce"]?.defaultConfig as SevenDeuceConfig;
  const nit = SIDE_GAMES.nit?.defaultConfig as NitConfig;
  return {
    name: "",
    mode: "fixed",
    game: "nlhe",
    menu: PLAYABLE.map((g) => g.id),
    smallBlind: asDollars(d.stakes.smallBlind),
    bigBlind: asDollars(d.stakes.bigBlind),
    buyMin: asDollars(d.buyIn.min),
    buyMax: asDollars(d.buyIn.max),
    amounts: {},
    editAmounts: false,
    seats: d.seats,
    turnSeconds: d.turnSeconds,
    straddles: d.straddles,
    runItTwice: d.runItTwice === "ask",
    bomb: {
      mode: "off",
      every: 10,
      game: bomb.gameType,
      twoBoards: bomb.boards === 2,
      ante: asDollars(bomb.ante),
    },
    bounty: { on: false, streak: bounty.streak, amount: asDollars(bounty.amount) },
    sbBounty: { on: false, amount: asDollars(sb.amount) },
    sevenDeuce: { on: false, amount: asDollars(sd.amount) },
    nit: {
      on: false,
      buttons: nit.buttons === null ? "" : String(nit.buttons),
      amount: asDollars(nit.amount),
    },
  };
}

/** The games this draft plays: the main game, or dealer's choice's menu. */
export function gamesOf(d: Draft): GameType[] {
  return (d.mode === "fixed" ? [d.game] : d.menu).flatMap((id) => GAME_TYPES[id] ?? []);
}

/**
 * The most seats: 10, or fewer when the bomb pot plays as a game a deck serves fewer in. A game
 * that deals fewer than are seated (stud's seven) doesn't limit the seats: the table sits the
 * extra players out a hand at a time, the button first.
 */
export function seatCap(d: Draft): number {
  const bomb = d.bomb.mode !== "off" && d.bomb.game ? [GAME_TYPES[d.bomb.game]] : [];
  return Math.min(10, ...bomb.flatMap((g) => (g ? [g.maxPlayers] : [])));
}

/** The draft's games that deal fewer players than it seats: "Seven-card stud deals seven". */
export function dealLimits(d: Draft): GameType[] {
  return gamesOf(d).filter((g) => g.maxPlayers < d.seats);
}

/** Whether any of the draft's games has a board (run it twice runs a board twice). */
export const hasBoard = (d: Draft) =>
  gamesOf(d).some((g) => g.steps.some((s) => s.kind === "deal-board"));

/** A side game that works with at least one of the games. */
export const sideWorks = (d: Draft, id: string) =>
  gamesOf(d).some((g) => SIDE_GAMES[id]?.worksWith(g));

/** The nit game's buttons: null for players + 2 (left blank), a whole number, or NaN for neither. */
export function nitButtons(typed: string): number | null {
  const t = typed.trim();
  if (!t) return null;
  return /^\d+$/.test(t) ? Number(t) : Number.NaN;
}

/** The blinds in cents, or null while they're not a sum of money. */
function blinds(d: Draft): { small: number; big: number } | null {
  const small = toCents(d.smallBlind);
  const big = toCents(d.bigBlind);
  return small === null || big === null ? null : { small, big };
}

/** The table's stakes: the blinds (each game's own amounts are worked out from them). */
const tableStakes = (b: { small: number; big: number }) => ({
  smallBlind: b.small,
  bigBlind: b.big,
  ante: DEFAULT_SETTINGS.stakes.ante,
});

/** The host's typed changes to a game's amounts, in cents (null: one isn't an amount). */
export function overrideOf(d: Draft, id: string): StakesOverride | null {
  const typed = d.amounts[id] ?? {};
  const cents: Partial<Record<AmountField, number>> = {};
  for (const [k, v] of Object.entries(typed) as [AmountField, string | undefined][]) {
    if (v === undefined || v.trim() === "") continue;
    const c = toCents(v);
    if (c === null) return null;
    cents[k] = c;
  }
  const out: StakesOverride = {};
  if (cents.small !== undefined || cents.big !== undefined) {
    const b = blinds(d);
    out.blinds = { small: cents.small ?? b?.small ?? 0, big: cents.big ?? b?.big ?? 0 };
  }
  for (const k of ["ante", "bringIn", "smallBet", "bigBet"] as const)
    if (cents[k] !== undefined) out[k] = cents[k];
  return out;
}

/** A game type's stakes at the draft's blinds, with the host's changes (null: not amounts yet). */
export function stakesOf(d: Draft, g: GameType): GameStakes | null {
  const b = blinds(d);
  const o = overrideOf(d, g.id);
  if (!b || !o) return null;
  return dealerStakes(g, tableStakes(b), Object.keys(o).length ? o : undefined);
}

/** The amounts worked out from the blinds alone, for the fields' placeholders. */
export function derivedOf(d: Draft, g: GameType): GameStakes | null {
  const b = blinds(d);
  return b ? stakesFromBlinds(g, tableStakes(b)) : null;
}

/** The fields the host can change for a game type, with their labels. */
export function fieldsOf(
  g: GameType,
  s: GameStakes,
): { field: AmountField; label: string; cents: number }[] {
  const out: { field: AmountField; label: string; cents: number }[] = [];
  if (s.blinds) {
    out.push({ field: "small", label: "Small blind", cents: s.blinds.small });
    out.push({ field: "big", label: "Big blind", cents: s.blinds.big });
  }
  if (s.ante > 0) out.push({ field: "ante", label: "Ante", cents: s.ante });
  if (s.bringIn > 0) out.push({ field: "bringIn", label: "Bring-in", cents: s.bringIn });
  if (g.betting === "fixed-limit") {
    out.push({ field: "smallBet", label: "Small bet", cents: s.smallBet });
    out.push({ field: "bigBet", label: "Big bet", cents: s.bigBet });
  } else if (!s.blinds) out.push({ field: "smallBet", label: "Smallest bet", cents: s.smallBet });
  return out;
}

/** "$1/$2 blinds", "$1 ante · $2 smallest bet", "$1/$2 blinds · $2/$4 limit". */
export function stakesText(g: GameType, s: GameStakes): string {
  const parts: string[] = [];
  if (s.blinds) parts.push(`${dollars(s.blinds.small)}/${dollars(s.blinds.big)} blinds`);
  if (s.ante > 0) parts.push(`${dollars(s.ante)} ante`);
  if (s.bringIn > 0) parts.push(`${dollars(s.bringIn)} bring-in`);
  if (g.betting === "fixed-limit") parts.push(`${dollars(s.smallBet)}/${dollars(s.bigBet)} limit`);
  else if (!s.blinds) parts.push(`${dollars(s.smallBet)} smallest bet`);
  return parts.join(" · ");
}

/**
 * What each game plays at, worked out from the blinds (the host can change them by hand). Every
 * game on offer is listed, the draft's own games first.
 */
export function gameStakes(
  d: Draft,
): { game: GameType; stakes: GameStakes | null; text: string }[] {
  const mine = gamesOf(d);
  const order = [...mine, ...PLAYABLE.filter((g) => !mine.includes(g))];
  return order.map((g) => {
    const stakes = stakesOf(d, g);
    return { game: g, stakes, text: stakes ? stakesText(g, stakes) : "—" };
  });
}

const STRADDLE_WORDS = ["Off", "Single", "Double", "Triple"] as const;
export const straddleWord = (n: Straddles) => STRADDLE_WORDS[n];

/** What's wrong on a step, said before moving on (null: fine). */
export function stepProblem(d: Draft, step: Step): string | null {
  const money = (t: string) => toCents(t);
  switch (step) {
    case 0:
      if (!d.name.trim()) return "Give the game a name.";
      if (d.mode === "dealers-choice" && d.menu.length < 2)
        return "Put at least two games on the menu for dealer's choice.";
      return null;
    case 1: {
      const small = money(d.smallBlind);
      const big = money(d.bigBlind);
      if (small === null || big === null) return "Check the blinds: dollars, like 1 or 0.50.";
      if (!(small > 0 && big >= small)) return "The big blind must be at least the small blind.";
      const min = money(d.buyMin);
      const max = money(d.buyMax);
      if (min === null || max === null) return "Check the buy-in: dollars, like 40 or 200.";
      if (!(min > 0 && max >= min)) return "Check the buy-in: the most must be at least the least.";
      for (const g of PLAYABLE) {
        if (!overrideOf(d, g.id)) return `Check ${g.name}'s amounts: dollars, like 0.50.`;
        const st = stakesOf(d, g);
        const problem = st ? stakesProblem(g, st) : null;
        if (problem) return problem;
      }
      return null;
    }
    case 2: {
      const cap = seatCap(d);
      if (d.seats < 2 || d.seats > cap) return `2 to ${cap} seats.`;
      if (d.turnSeconds < 5) return "Give players at least 5 seconds.";
      return null;
    }
    case 3:
      if (d.bomb.mode === "off") return null;
      if (d.bomb.mode === "every" && !(d.bomb.every >= 2 && d.bomb.every <= 100))
        return "Bomb pots every 2 to 100 hands.";
      if (!((money(d.bomb.ante) ?? 0) > 0)) return "Check the bomb pot's ante: dollars, like 5.";
      return null;
    case 4: {
      const pay = (on: boolean, t: string, what: string) =>
        on && !((money(t) ?? 0) > 0) ? `Check the ${what}: dollars, like 2.` : null;
      return (
        pay(d.bounty.on && sideWorks(d, "bounty"), d.bounty.amount, "bounty") ??
        pay(d.sbBounty.on && sideWorks(d, "sb-bounty"), d.sbBounty.amount, "SB bounty") ??
        pay(d.sevenDeuce.on && sideWorks(d, "seven-deuce"), d.sevenDeuce.amount, "7-2 amount") ??
        pay(d.nit.on, d.nit.amount, "nit button's worth") ??
        (d.nit.on && !nitOk(d.nit.buttons)
          ? "Nit buttons: 1 to 100, or blank for players + 2."
          : null)
      );
    }
    case 5:
      return null;
  }
}

const nitOk = (typed: string) => {
  const n = nitButtons(typed);
  return n === null || (Number.isInteger(n) && n >= 1 && n <= 100);
};

/** The first step with a problem, for Start (the review's lines can be edited out of order). */
export function firstProblem(d: Draft): { step: Step; problem: string } | null {
  for (const step of [0, 1, 2, 3, 4] as Step[]) {
    const problem = stepProblem(d, step);
    if (problem) return { step, problem };
  }
  return null;
}

const shortOf = (id: string) => GAME_TYPES[id]?.short ?? id;
const nameOf = (id: string) => GAME_TYPES[id]?.name ?? id;
const $ = (t: string) => {
  const c = toCents(t);
  return c === null ? t : dollars(c);
};

/** The review: one line per step, each with the step its Edit goes back to. */
export function reviewLines(d: Draft): { step: Step; label: string; value: string }[] {
  const sides = [
    d.bounty.on && sideWorks(d, "bounty")
      ? `Bounty ${d.bounty.streak} × ${$(d.bounty.amount)}`
      : "",
    d.sbBounty.on && sideWorks(d, "sb-bounty") ? `SB bounty ${$(d.sbBounty.amount)}` : "",
    d.sevenDeuce.on && sideWorks(d, "seven-deuce") ? `7-2 ${$(d.sevenDeuce.amount)}` : "",
    d.nit.on ? `Nit ${d.nit.buttons.trim() || "players + 2"} × ${$(d.nit.amount)}` : "",
  ].filter(Boolean);
  const bomb =
    d.bomb.mode === "off"
      ? "Off"
      : [
          d.bomb.mode === "every" ? `Every ${d.bomb.every}` : "When you call one",
          `${d.bomb.game ? shortOf(d.bomb.game) : "the game in play"}, ${d.bomb.twoBoards ? "two boards" : "one board"}`,
          `${$(d.bomb.ante)} ante`,
        ].join(" · ");
  const straddle = gamesOf(d).some(straddleGame)
    ? d.straddles
      ? `straddles to ${straddleWord(d.straddles).toLowerCase()}`
      : "no straddles"
    : "";
  return [
    {
      step: 0,
      label: "Main game",
      value:
        d.mode === "fixed" ? nameOf(d.game) : `Dealer's choice: ${d.menu.map(shortOf).join(", ")}`,
    },
    {
      step: 1,
      label: "Stakes",
      value: `${$(d.smallBlind)}/${$(d.bigBlind)} · buy-in ${$(d.buyMin)}–${$(d.buyMax)}`,
    },
    {
      step: 2,
      label: "Table",
      value: [`${d.seats} seats`, `${d.turnSeconds}s`, straddle, d.runItTwice ? "run it twice" : ""]
        .filter(Boolean)
        .join(" · "),
    },
    { step: 3, label: "Bomb pots", value: bomb },
    { step: 4, label: "Side games", value: sides.length ? sides.join(" · ") : "None" },
  ];
}

/** The settings the draft makes (throws when an amount isn't one: check `firstProblem` first). */
export function toSettings(d: Draft): TableSettings {
  const money = (t: string) => {
    const c = toCents(t);
    if (c === null) throw new Error(`Not an amount: ${t}`);
    return c;
  };
  const games = gamesOf(d);
  const stakesByGame: TableSettings["stakesByGame"] = {};
  for (const g of PLAYABLE) {
    const o = overrideOf(d, g.id);
    if (o && Object.keys(o).length) stakesByGame[g.id] = o;
  }
  const bomb = {
    gameType: d.bomb.game,
    boards: d.bomb.twoBoards ? 2 : 1,
    ante: money(d.bomb.ante),
  } as const;
  const sideGames: TableSettings["sideGames"] = [];
  if (d.bounty.on && sideWorks(d, "bounty"))
    sideGames.push({
      id: "bounty",
      config: { streak: d.bounty.streak, amount: money(d.bounty.amount) },
    });
  if (d.sbBounty.on && sideWorks(d, "sb-bounty"))
    sideGames.push({ id: "sb-bounty", config: { amount: money(d.sbBounty.amount) } });
  if (d.sevenDeuce.on && sideWorks(d, "seven-deuce"))
    sideGames.push({ id: "seven-deuce", config: { amount: money(d.sevenDeuce.amount) } });
  if (d.nit.on)
    sideGames.push({
      id: "nit",
      config: { buttons: nitButtons(d.nit.buttons), amount: money(d.nit.amount) },
    });
  return defaultSettings({
    stakes: {
      smallBlind: money(d.smallBlind),
      bigBlind: money(d.bigBlind),
      ante: DEFAULT_SETTINGS.stakes.ante,
    },
    stakesByGame,
    seats: d.seats,
    buyIn: { min: money(d.buyMin), max: money(d.buyMax) },
    game:
      d.mode === "fixed"
        ? { mode: "fixed", gameType: d.game }
        : { mode: "dealers-choice", gameTypes: games.map((g) => g.id) },
    bombPot: { ...bomb },
    repeatingBombPots: d.bomb.mode === "every" ? [{ ...bomb, every: d.bomb.every }] : [],
    straddles: games.some(straddleGame) ? d.straddles : 0,
    sideGames,
    turnSeconds: d.turnSeconds,
    runItTwice: d.runItTwice ? "ask" : "off",
  });
}

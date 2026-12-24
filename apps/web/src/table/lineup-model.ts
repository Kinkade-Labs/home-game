/**
 * The lineup (2A), as words: what the host is adding (a game for a few hands or an orbit, a bomb
 * pot, for as long as a game or every N hands, or a hand of ¡Destino! for a stake, 5A), the sentence that says what it will do, which hands each line
 * covers, and the order after a line moves. Pure, so it's tested on its own (lineup.test.tsx).
 */
import {
  GAME_TYPES,
  type GameChoice,
  type LineupEntryView,
  type LineupLength,
  type LineupPlay,
  type LineupStart,
  menuGameType,
  type NextHand,
  playLength,
  type RepeatingBombPot,
  STRADDLE_LIMITS,
  type TableView,
} from "@home-game/dealer";
import { tableAmount } from "../money";

export type Length =
  | { kind: "hand" }
  | { kind: "hands"; n: number }
  | { kind: "orbit" }
  | { kind: "main" };
export type Start = { kind: "next" } | { kind: "in"; n: number } | { kind: "after" };

export type AddGame = {
  kind: "game";
  game: string;
  length: Length;
  start: Start;
  /** Its hands count for the bounty, the nit game and streaks. */
  counts?: true;
};
export type AddBomb = {
  kind: "bomb";
  /** The game the bomb pot plays as (null: the game in play). */
  game: string | null;
  twoBoards: boolean;
  ante: number;
  /** One hand when it's missing; one every N hands is always one. */
  length?: Length;
  start: Start | { kind: "every"; n: number };
  counts?: true;
};
/** One hand of ¡Destino!: everyone opts in for `stake` (cents), winner takes all. */
export type AddDestino = { kind: "destino"; stake: number; start: Start };
export type AddSpec = AddGame | AddBomb | AddDestino;

/** One line coming up, as the sheet shows it. */
export interface LineupRow {
  id: string;
  /** The hands it covers (`to` null: "from now on", it doesn't end). */
  from: number;
  to: number | null;
  title: string;
  detail: string;
  bomb: boolean;
  /** A hand of ¡Destino!. */
  destino?: boolean;
  /** Being played now: `left` hands to go. */
  left?: number;
}

/** A repeating bomb pot ("every so often"). */
export interface RepeatRow {
  id: string;
  title: string;
  detail: string;
  every: number;
  game: string | null;
  twoBoards: boolean;
  ante: number;
  counts?: true;
}

/** Everything the lineup sheet and the Next strip show. */
export interface LineupShow {
  main: { title: string; detail: string };
  rows: LineupRow[];
  repeats: RepeatRow[];
  /** The next hand's number. */
  next: number;
  /** Hands in an orbit now: one per player dealt in. */
  orbit: number;
  /** The first hand after the lineup. */
  after: number;
}

/** "Next hand · 85", "Hands · 86–93", "From hand · 97"; playing now, "Now · to 93". */
export function handsLabel(
  row: { from: number; to: number | null; left?: number },
  next: number,
): [string, string] {
  if (row.left !== undefined && row.to !== null) return ["Now", `to ${row.to}`];
  if (row.to === null) return ["From hand", String(row.from)];
  if (row.from === row.to) return [row.from === next ? "Next hand" : "Hand", String(row.from)];
  return ["Hands", `${row.from}–${row.to}`];
}

/** The hands a new line would cover. */
export function coverOf(spec: AddSpec, show: LineupShow): { from: number; to: number | null } {
  const s = spec.start;
  const from =
    s.kind === "next"
      ? show.next
      : s.kind === "in"
        ? show.next + s.n
        : s.kind === "after"
          ? show.after
          : show.next + s.n - 1;
  if (spec.kind === "destino" || s.kind === "every" || !spec.length) return { from, to: from };
  const l = spec.length;
  const n = l.kind === "hand" ? 1 : l.kind === "hands" ? l.n : l.kind === "orbit" ? show.orbit : 0;
  return { from, to: l.kind === "main" ? null : from + n - 1 };
}

/** "An orbit of 2-7 triple draw", "3 hands of PLO", "One hand of Celestial". */
export function gameTitle(name: string, length: Length): string {
  switch (length.kind) {
    case "hand":
      return `One hand of ${name}`;
    case "hands":
      return `${length.n} hands of ${name}`;
    case "orbit":
      return `An orbit of ${name}`;
    case "main":
      return `${name} from now on`;
  }
}

/**
 * "PLO bomb pot", "Bomb pot" (the game in play), "4 PLO bomb pots", "An orbit of PLO bomb pots",
 * "PLO bomb pots from now on".
 */
export function bombTitle(gameShort: string | null, length: Length = { kind: "hand" }): string {
  const one = gameShort ? `${gameShort} bomb pot` : "Bomb pot";
  const many = `${gameShort ? one : "bomb pot"}s`;
  switch (length.kind) {
    case "hand":
      return one;
    case "hands":
      return `${length.n} ${many}`;
    case "orbit":
      return `An orbit of ${many}`;
    case "main":
      return `${one}s from now on`;
  }
}

/** "Two boards · $5 ante". */
export const bombDetail = (twoBoards: boolean, ante: number) =>
  `${twoBoards ? "Two boards" : "One board"} · ${tableAmount(ante)} ante`;

/** "¡Destino! $20": a hand of ¡Destino! and its stake. */
export const destinoTitle = (stake: number) => `¡Destino! ${tableAmount(stake)}`;

/** Under a ¡Destino! line: what it is. */
export const DESTINO_DETAIL = "One hand · everyone opts in · winner takes all";

const hands = (c: { from: number; to: number | null }) =>
  c.to === null
    ? `from hand ${c.from}`
    : c.from === c.to
      ? `hand ${c.from}`
      : `hands ${c.from}–${c.to}`;

/**
 * What adding this will do, in one sentence: "An orbit of 2-7 triple draw, hands 86–93.
 * Everyone's asked "Sit this one out?" before each hand."
 */
export function addSummary(
  spec: AddSpec,
  show: LineupShow,
  name: (game: string | null) => string,
): string {
  const ask = "Everyone's asked “Sit this one out?” before each hand.";
  if (spec.kind === "destino") {
    return `¡Destino! for ${tableAmount(spec.stake)} each, ${hands(coverOf(spec, show))}. Everyone who can cover it is asked; only those who opt in play, and the winner takes all.`;
  }
  if (spec.kind === "bomb") {
    const once = spec.start.kind === "every";
    const what = `${bombTitle(spec.game ? name(spec.game) : null, once ? undefined : spec.length)}, ${bombDetail(spec.twoBoards, spec.ante).toLowerCase()}`;
    if (!once && spec.length?.kind === "main")
      return `${what}: it becomes the main game ${hands(coverOf(spec, show))}.`;
    if (spec.start.kind === "every")
      return `${what}, every ${spec.start.n} hands. One due mid-orbit waits for the orbit to end. ${ask}`;
    return `${what}, ${hands(coverOf(spec, show))}. ${ask}`;
  }
  const title = gameTitle(name(spec.game), spec.length);
  if (spec.length.kind === "main")
    return `${title}: it becomes the main game ${hands(coverOf(spec, show))}.`;
  return `${title}, ${hands(coverOf(spec, show))}. ${ask}`;
}

/** The order after moving one line up (-1) or down (+1); unchanged at either end. */
export function moved(ids: string[], id: string, dir: -1 | 1): string[] {
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return ids;
  const out = ids.slice();
  [out[i], out[j]] = [out[j] as string, out[i] as string];
  return out;
}

/** "An orbit of PLO" → "an orbit of PLO"; "PLO bomb pot" stays as it is. */
const lowerFirst = (t: string) =>
  /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;

/** The Next strip: the first line, and what follows it ("then an orbit of 2-7 · +1"). */
export function nextLine(
  show: LineupShow,
): { label: "Next" | "Next hand" | "Now"; what: string; more: string | null } | null {
  const [first, second, ...rest] = show.rows;
  if (!first) return null;
  const now = first.left !== undefined;
  const what = first.bomb
    ? `${first.title} · ${first.detail.split(" · ")[0]?.toLowerCase()}${now ? ` · ${first.left} left` : ""}`
    : now
      ? `${first.title} · ${first.left} left`
      : first.title;
  // ¡Destino! next: "Next hand: ¡Destino! $20" (5A).
  const label = now ? "Now" : first.destino && first.from === show.next ? "Next hand" : "Next";
  if (!second) return { label, what, more: null };
  const after = `then ${lowerFirst(second.title)}`;
  return { label, what, more: rest.length ? `${after} · +${rest.length}` : after };
}

// ---------------------------------------------------------------------------------------------
// From the table's view, and back to its commands
// ---------------------------------------------------------------------------------------------

const gameName = (id: string) => GAME_TYPES[id]?.name ?? id;
const gameShort = (id: string) => GAME_TYPES[id]?.short ?? id;
const STRADDLE_WORD: Record<number, string> = { 0: "off", 1: "single", 2: "double", 3: "triple" };

/**
 * "$1/$2 blinds · straddles: off" for the main game (dealer's choice: the blinds); a limit game
 * says its limit: "$0.50 ante · $1 bring-in · $2/$4 limit".
 */
export function stakesLine(view: TableView): string {
  const main = view.lineup.main;
  const s = main.mode === "fixed" ? view.stakesByGame[main.gameType] : undefined;
  const limit = main.mode === "fixed" && GAME_TYPES[main.gameType]?.betting === "fixed-limit";
  // Bomb pots as the main game: nobody posts blinds.
  if (main.mode === "fixed" && main.bomb) return bombDetail(main.bomb.boards === 2, main.bomb.ante);
  const parts: string[] = [];
  if (!s || s.blinds) {
    const b = s?.blinds ?? {
      small: view.settings.stakes.smallBlind,
      big: view.settings.stakes.bigBlind,
    };
    parts.push(`${tableAmount(b.small)}/${tableAmount(b.big)} blinds`);
  }
  if (s && s.ante > 0) parts.push(`${tableAmount(s.ante)} ante`);
  if (s && s.bringIn > 0) parts.push(`${tableAmount(s.bringIn)} bring-in`);
  if (s && limit) parts.push(`${tableAmount(s.smallBet)}/${tableAmount(s.bigBet)} limit`);
  else if (s && !s.blinds) parts.push(`${tableAmount(s.smallBet)} smallest bet`);
  // Straddles only where the main game can have them (Hold'em and PLO).
  const games = main.mode === "fixed" ? [main.gameType] : main.gameTypes.map(menuGameType);
  const straddles = view.settings.straddles;
  if (STRADDLE_LIMITS.includes(straddles) && games.some((g) => GAME_TYPES[g]?.straddles))
    parts.push(`straddles: ${STRADDLE_WORD[straddles]}`);
  return parts.join(" · ");
}

/** The main game's name: "No-limit Hold'em", "PLO bomb pots", "Dealer's choice". */
export function mainTitle(main: GameChoice): string {
  if (main.mode !== "fixed") return "Dealer's choice";
  return main.bomb ? `${bombTitle(gameShort(main.gameType))}s` : gameName(main.gameType);
}

function entryTitle(play: LineupPlay): string {
  if (play.kind === "destino") return destinoTitle(play.stake);
  if (play.kind === "bomb-pot")
    return bombTitle(play.bomb.gameType ? gameShort(play.bomb.gameType) : null, lengthOf(play));
  return gameTitle(gameName(play.gameType), lengthOf(play));
}

/** How long a line plays, as the sheet's choices. */
function lengthOf(play: LineupPlay): Length {
  const l = playLength(play);
  if (l.kind === "hands") return l.hands === 1 ? { kind: "hand" } : { kind: "hands", n: l.hands };
  return l.kind === "orbit" ? { kind: "orbit" } : { kind: "main" };
}

/** On a line whose hands count for the bounty, the nit game and streaks. */
const COUNTS = "counts for side games";

function entryDetail(e: LineupEntryView, name: (p: string) => string, players: number): string {
  const play = e.play;
  const from =
    e.source.kind === "pick"
      ? `${name(e.source.player)}’s pick`
      : e.source.kind === "repeating"
        ? "Repeating bomb pot"
        : null;
  if (play.kind === "destino") return DESTINO_DETAIL;
  if (play.kind === "bomb-pot") {
    const d = bombDetail(play.bomb.boards === 2, play.bomb.ante);
    return [d, e.source.kind === "repeating" ? from?.toLowerCase() : from, play.counts && COUNTS]
      .filter(Boolean)
      .join(" · ");
  }
  const parts: string[] = [];
  if (from) parts.push(from);
  if (e.started && e.toHand !== null) parts.push(`playing now · ${e.hands} left`);
  else if (play.length.kind === "orbit")
    parts.push(`${e.hands || players} hands · one each on the button`);
  else if (play.length.kind === "from-now-on") parts.push("then it’s the main game");
  if (play.counts) parts.push(COUNTS);
  return capital(parts.join(" · "));
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Players who'd be dealt in next: seated, not sitting out, with chips. */
export function dealtIn(view: TableView): number {
  return view.seats.filter((s) => s && !s.sittingOut && s.stack > 0).length;
}

/** Everything the lineup sheet and the Next strip show, from the table's view. */
export function showOf(view: TableView, name: (player: string) => string): LineupShow {
  const lineup = view.lineup;
  const next = view.handNumber + 1;
  const players = Math.max(2, dealtIn(view));
  const rows: LineupRow[] = lineup.entries.map((e) => ({
    id: e.id,
    from: e.fromHand,
    to: e.toHand,
    title: entryTitle(e.play),
    detail: entryDetail(e, name, players),
    bomb: e.play.kind === "bomb-pot",
    ...(e.play.kind === "destino" ? { destino: true } : {}),
    ...(e.started && e.toHand !== null ? { left: e.hands } : {}),
  }));
  const last = lineup.entries.at(-1);
  const after = last ? (last.toHand ?? last.fromHand) + 1 : next;
  const repeats: RepeatRow[] = lineup.repeating.map((r) => {
    const short = r.gameType ? gameShort(r.gameType) : null;
    const when =
      r.queued || r.playsAt === r.dueHand
        ? `next at hand ${r.playsAt}`
        : `due at hand ${r.dueHand}, mid-orbit: it waits and plays at hand ${r.playsAt}`;
    return {
      id: String(r.index),
      title: `${bombTitle(short)} every ${r.every} hands`,
      detail: `${bombDetail(r.boards === 2, r.ante)} · ${when}${r.counts ? ` · ${COUNTS}` : ""}`,
      every: r.every,
      game: r.gameType,
      twoBoards: r.boards === 2,
      ante: r.ante,
      ...(r.counts ? { counts: true } : {}),
    };
  });
  return {
    main: { title: mainTitle(lineup.main), detail: "" },
    rows,
    repeats,
    next,
    orbit: players,
    after,
  };
}

/**
 * What the next hand is, for "Sit this one out?": "PLO bomb pot · $5 ante"; ¡Destino!'s offer:
 * "¡Destino! $20 · winner takes all".
 */
export function nextText(view: TableView, next: NextHand): string {
  if (next.stake !== undefined) return `${destinoTitle(next.stake)} · winner takes all`;
  const entry = view.lineup.entries.find((e) => e.id === next.entryId);
  if (next.bomb) {
    const name = bombTitle(gameShort(next.gameType));
    const left = entry && entry.hands > 1 ? ` · ${entry.hands} hands left` : "";
    return `${name} · ${next.bomb.boards === 2 ? "two boards · " : ""}${tableAmount(next.bomb.ante)} ante${left}`;
  }
  const title = entry ? entryTitle(entry.play) : gameName(next.gameType);
  if (entry?.started && entry.hands > 1)
    return `${gameName(next.gameType)} · ${entry.hands} hands left`;
  return title;
}

/** What a player has asked for, and when: "PLO bomb pot", "Next hand". */
export function ideaText(idea: TableView["proposals"][number]): { title: string; when: string } {
  const { start } = idea;
  return {
    title: entryTitle(idea.play),
    when: `${
      start.kind === "in" && start.hands > 0
        ? `In ${start.hands} hand${start.hands === 1 ? "" : "s"}`
        : start.kind === "after"
          ? "After the lineup"
          : "Next hand"
    }${idea.play.kind !== "destino" && idea.play.counts ? ` · ${COUNTS}` : ""}`,
  };
}

/** The table's command for an addition: a lineup entry, or a new repeating bomb pot. */
export function commandFor(
  spec: AddSpec,
  view: TableView,
  /** The repeating bomb pot (its index, as a string) this one replaces. */
  replace?: string,
):
  | { type: "lineup-add"; play: LineupPlay; start: LineupStart }
  | { type: "settings"; settings: TableView["settings"] } {
  if (spec.kind === "destino") {
    return {
      type: "lineup-add",
      play: { kind: "destino", stake: spec.stake },
      start: startOf(spec.start),
    };
  }
  if (spec.kind === "bomb") {
    const counts = spec.counts ? { counts: true as const } : {};
    const bomb = { gameType: spec.game, boards: spec.twoBoards ? 2 : 1, ante: spec.ante } as const;
    if (spec.start.kind === "every") {
      const repeating: RepeatingBombPot = { ...bomb, every: spec.start.n, ...counts };
      const list = view.settings.repeatingBombPots;
      const at = replace === undefined ? -1 : Number(replace);
      return {
        type: "settings",
        settings: {
          ...view.settings,
          repeatingBombPots:
            at >= 0 && at < list.length
              ? list.map((r, i) => (i === at ? repeating : r))
              : [...list, repeating],
        },
      };
    }
    return {
      type: "lineup-add",
      play: {
        kind: "bomb-pot",
        bomb,
        ...(spec.length ? { length: lengthFor(spec.length) } : {}),
        ...counts,
      },
      start: startOf(spec.start),
    };
  }
  return {
    type: "lineup-add",
    play: {
      kind: "game",
      gameType: spec.game,
      length: lengthFor(spec.length),
      ...(spec.counts ? { counts: true } : {}),
    },
    start: startOf(spec.start),
  };
}

function lengthFor(l: Length): LineupLength {
  if (l.kind === "hand") return { kind: "hands", hands: 1 };
  if (l.kind === "hands") return { kind: "hands", hands: l.n };
  return l.kind === "orbit" ? { kind: "orbit" } : { kind: "from-now-on" };
}

function startOf(s: Start): LineupStart {
  return s.kind === "in" ? { kind: "in", hands: s.n } : s;
}

/** The settings without one repeating bomb pot (by its index). */
export function withoutRepeat(view: TableView, index: number): TableView["settings"] {
  return {
    ...view.settings,
    repeatingBombPots: view.settings.repeatingBombPots.filter((_, i) => i !== index),
  };
}

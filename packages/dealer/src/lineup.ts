/**
 * The lineup: what's played in the coming hands, steered by the host (design session
 * 2026-12-10, "Choosing the game"). Types and the pure sums; the table (table.ts) runs it.
 *
 * - The **main game** (`TableSettings.game`) plays whenever the lineup is empty: a fixed game
 *   type, or dealer's choice with its menu. In dealer's choice each pick adds an orbit of the
 *   picked game to the lineup (`source.kind: "pick"`); those hands count as the main game.
 * - A **lineup entry** is a game type for some hands (N hands, an orbit, or "from now on",
 *   which makes it the main game when it's reached), or bomb pots (one or two boards, an ante) for
 *   as long. Each waits `wait` hands of the main game after the entry before it.
 * - An **orbit** is one time round with the button: as many hands as players dealt in when it
 *   starts, however many then sit a hand out. A dealer's-choice pick plays one hand more, so the
 *   button (and the pick) moves on to the next player.
 * - **Repeating bomb pots** (`TableSettings.repeatingBombPots`) feed the lineup: when one falls
 *   due (every N hands since it last played) it joins the end of the lineup, so one due mid-orbit
 *   waits until the orbit (and whatever's queued) is done.
 * - A lineup hand **counts** for the bounty, the nit game and streaks only if its entry says so
 *   (`counts`). The main game's hands (dealer's-choice picks too) always do.
 * - Before every hand that isn't the main game, everyone dealt in may **sit this one out**.
 * - **¡Destino!** (rules/destino.ts) is an entry of its own, one hand with a stake: everyone
 *   seated who can cover the stake is offered it, and only those who opt in play.
 */

/** The main game: one game type, or dealer's choice from a menu. */
export type GameChoice =
  /**
   * One game type. With `bomb`, every main-game hand is a bomb pot of it (the group's double-board
   * PLO bomb pots as the main game, Hunter, Dec 20).
   */
  | { mode: "fixed"; gameType: string; bomb?: MainBomb | null }
  /**
   * The button picks from `gameTypes` when the lineup runs out: an orbit of it joins the lineup.
   * Each is a game type's id, or a bomb pot's on the menu (menu.ts).
   */
  | { mode: "dealers-choice"; gameTypes: string[] };

/** A bomb pot: everyone antes, no preflop betting, one board or two. */
export interface BombPot {
  /** The game it plays as ("nlhe", "plo"), or null for whatever the main game is playing. */
  gameType: string | null;
  boards: 1 | 2;
  /** What everyone antes, in cents. */
  ante: number;
}

/** A main game played as bomb pots: its boards and ante (the game is the main game's). */
export interface MainBomb {
  boards: 1 | 2;
  ante: number;
}

/** A bomb pot that comes back every `every` hands (counted since it last played). */
export interface RepeatingBombPot extends BombPot {
  every: number;
  /** Its hands count for the bounty, the nit game and streaks. */
  counts?: true;
}

/** How long a lineup game plays. */
export type LineupLength =
  | { kind: "hands"; hands: number }
  /** Once round with the button. */
  | { kind: "orbit" }
  /** Becomes the main game when it's reached. */
  | { kind: "from-now-on" };

/**
 * What a lineup entry plays. `counts`: its hands count for the bounty, the nit game and streaks
 * (missing: they pass over them).
 */
export type LineupPlay =
  | { kind: "game"; gameType: string; length: LineupLength; counts?: true }
  /** Bomb pots: one, or as many as `length` says. */
  | { kind: "bomb-pot"; bomb: BombPot; length?: LineupLength; counts?: true }
  /** One hand of ¡Destino! for `stake` (cents) each: everyone opts in or passes. */
  | { kind: "destino"; stake: number };

/** When a new entry starts. */
export type LineupStart =
  /** The next hand (ahead of everything queued). */
  | { kind: "next" }
  /**
   * After `hands` more hands, or as soon after as what's queued allows: it goes in after the
   * entry that covers that hand, never into the middle of one.
   */
  | { kind: "in"; hands: number }
  /** After everything in the lineup. */
  | { kind: "after" };

/** Who put an entry in the lineup. */
export type LineupSource =
  | { kind: "host" }
  /** A repeating bomb pot that fell due: its index in `TableSettings.repeatingBombPots`. */
  | { kind: "repeating"; index: number }
  /**
   * A dealer's-choice pick: part of the main game, so its hands count. Unless it's Hold'em,
   * everyone's asked to sit it out: once for the orbit, or before each hand of a bomb pot.
   */
  | { kind: "pick"; player: string };

export interface LineupEntry {
  /** "e1", "e2", …: unique in the game. */
  id: string;
  play: LineupPlay;
  /** Hands of the main game to play before it starts (after the entry before it). */
  wait: number;
  source: LineupSource;
  /** Once it's started: hands still to play (an orbit's count is fixed when it starts). */
  handsLeft: number | null;
  /** Who's sitting out the rest of it (a dealer's-choice orbit that isn't Hold'em). */
  sittingOut?: string[];
}

/** What the next hand plays. */
export interface NextHand {
  /** The game type's id. */
  gameType: string;
  /** A bomb pot's boards and ante, or null for an ordinary hand. */
  bomb: { boards: 1 | 2; ante: number } | null;
  /** The main game (dealer's-choice picks too), or a hand from the lineup. */
  main: boolean;
  /** The lineup entry it comes from, or null for the main game. */
  entryId: string | null;
  /** ¡Destino!: what each player who opts in puts in. Missing for any other hand. */
  stake?: number;
  /** A lineup hand that counts for the bounty, the nit game and streaks. */
  counts?: true;
}

/** One lineup entry as a screen shows it: what it plays and the hands it covers. */
export interface LineupEntryView extends LineupEntry {
  /** The first hand it covers (estimated: orbits count today's players, waits count down). */
  fromHand: number;
  /** The last hand it covers; null for "from now on" (it doesn't end). */
  toHand: number | null;
  /** How many hands it covers (0 for "from now on"). */
  hands: number;
  /** It's being played now. */
  started: boolean;
}

/** A repeating bomb pot as a screen shows it. */
export interface RepeatingBombPotView extends RepeatingBombPot {
  /** Its index in `TableSettings.repeatingBombPots` (what the host edits or removes). */
  index: number;
  /** Hands dealt since it last played. */
  handsSince: number;
  /** The hand it falls due on. */
  dueHand: number;
  /**
   * The hand it should play (estimated). It joins the end of the lineup when due, so it plays
   * later than `dueHand` when the lineup is busy then (e.g. mid-orbit).
   */
  playsAt: number;
  /** It's fallen due and is waiting in the lineup. */
  queued: boolean;
}

/** The lineup, for everyone at the table: the "Next" strip and the host's lineup sheet. */
export interface LineupView {
  /** The main game. */
  main: GameChoice;
  /** What's coming, in order, with the hands each covers. */
  entries: LineupEntryView[];
  /** Bomb pots that come back every N hands. */
  repeating: RepeatingBombPotView[];
  /**
   * What the next hand plays. Null when dealer's choice needs a pick first (`TableView.picker`
   * says who), or before there are two players.
   */
  next: NextHand | null;
}

// ---------------------------------------------------------------------------------------------

/**
 * How many hands an entry covers: what it has left once started; an orbit not started yet counts
 * `players` (one more for a dealer's-choice pick); "from now on" none.
 */
export function entryHands(entry: LineupEntry, players: number): number {
  if (entry.handsLeft !== null) return entry.handsLeft;
  return lengthOf(entry, players);
}

/** How long a play lasts: a bomb pot is one hand unless it says; ¡Destino! always is. */
export function playLength(play: LineupPlay): LineupLength {
  if (play.kind === "destino") return { kind: "hands", hands: 1 };
  return play.length ?? { kind: "hands", hands: 1 };
}

/** The hands an entry plays from its start. */
export function lengthOf(entry: Pick<LineupEntry, "play" | "source">, players: number): number {
  const length = playLength(entry.play);
  switch (length.kind) {
    case "hands":
      return length.hands;
    case "orbit":
      return Math.max(1, players) + (entry.source.kind === "pick" ? 1 : 0);
    case "from-now-on":
      return 0;
  }
}

/**
 * The lineup with a new entry put in where `start` says. An entry it goes in front of keeps its
 * place in time where it can: its wait shrinks by the new entry's hands.
 */
export function insertEntry(
  lineup: LineupEntry[],
  entry: LineupEntry,
  start: LineupStart,
  players: number,
): LineupEntry[] {
  const out = lineup.map((e) => ({ ...e }));
  if (start.kind === "after") {
    out.push({ ...entry, wait: 0 });
    return out;
  }
  const at = start.kind === "next" ? 0 : Math.max(0, Math.floor(start.hands));
  const length = lengthOf(entry, players);
  let pos = 0;
  for (let i = 0; i < out.length; i++) {
    const e = out[i] as LineupEntry;
    if (pos + e.wait >= at) {
      // What's ahead may already reach past `at`: then it starts as soon as that's done.
      const from = Math.max(at, pos);
      e.wait = Math.max(0, pos + e.wait - (from + length));
      out.splice(i, 0, { ...entry, wait: from - pos });
      return out;
    }
    pos += e.wait + entryHands(e, players);
  }
  out.push({ ...entry, wait: Math.max(0, at - pos) });
  return out;
}

/** The lineup with one entry moved to index `to` (clamped). */
export function moveEntry(lineup: LineupEntry[], id: string, to: number): LineupEntry[] {
  const from = lineup.findIndex((e) => e.id === id);
  if (from < 0) return lineup;
  const out = [...lineup];
  const [entry] = out.splice(from, 1);
  const index = Math.max(0, Math.min(out.length, Math.floor(to)));
  out.splice(index, 0, entry as LineupEntry);
  return out;
}

/** Each entry with the hands it covers, counting from hand `firstHand`. */
export function lineupEntries(
  lineup: LineupEntry[],
  firstHand: number,
  players: number,
): LineupEntryView[] {
  let cursor = firstHand;
  return lineup.map((entry) => {
    const hands = entryHands(entry, players);
    const fromHand = cursor + entry.wait;
    const open = playLength(entry.play).kind === "from-now-on";
    cursor = fromHand + hands;
    return {
      ...structuredClone(entry),
      fromHand,
      toHand: open ? null : fromHand + hands - 1,
      hands,
      started: entry.handsLeft !== null,
    };
  });
}

/** A short name for what an entry plays, for the log and tests: "PLO bomb pot · two boards". */
export function describePlay(play: LineupPlay, name: (gameType: string | null) => string): string {
  if (play.kind === "destino") return `¡Destino! for ${dollarsText(play.stake)}`;
  if (play.kind === "bomb-pot") {
    const boards = play.bomb.boards === 2 ? " · two boards" : "";
    const game = `${name(play.bomb.gameType)} bomb pot`;
    const length = playLength(play);
    switch (length.kind) {
      case "hands":
        return length.hands === 1 ? `${game}${boards}` : `${length.hands} ${game}s${boards}`;
      case "orbit":
        return `an orbit of ${game}s${boards}`;
      case "from-now-on":
        return `${game}s from now on${boards}`;
    }
  }
  const game = name(play.gameType);
  switch (play.length.kind) {
    case "hands":
      return play.length.hands === 1
        ? `a hand of ${game}`
        : `${play.length.hands} hands of ${game}`;
    case "orbit":
      return `an orbit of ${game}`;
    case "from-now-on":
      return `${game} from now on`;
  }
}

/** "$20", "$2.50": an amount in cents, for the log's words. */
export function dollarsText(cents: number): string {
  const whole = cents % 100 === 0;
  return `$${whole ? String(cents / 100) : (cents / 100).toFixed(2)}`;
}

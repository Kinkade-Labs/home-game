/** How Home writes games and people: names, game types, buy-ins, durations. */
import {
  GAME_TYPES,
  gameStakes,
  menuGameType,
  menuShort,
  normalizeSettings,
  type TableSettings,
} from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { chipText, dollars, stakes } from "../money";

export type People = Record<string, PublicPlayer>;

export function peopleOf(...lists: (PublicPlayer[] | undefined)[]): People {
  const out: People = {};
  for (const list of lists) for (const p of list ?? []) out[p.username] = p;
  return out;
}

/** The name everyone sees: their display name (the username if we don't know them). */
export function firstName(people: People, username: string): string {
  return people[username]?.displayName?.trim() || username;
}

export function avatarOf(people: People, username: string): string {
  return people[username]?.avatar ?? "shark";
}

/** "NLHE", or "Dealer's choice". */
export function gameShort(settings: TableSettings): string {
  if (settings.game.mode === "dealers-choice") return "Dealer's choice";
  return GAME_TYPES[settings.game.gameType]?.short ?? settings.game.gameType;
}

/** "No-limit Hold'em", or "Dealer's choice: NLHE, PLO, Celestial". */
export function gameLong(settings: TableSettings): string {
  if (settings.game.mode === "dealers-choice")
    return `Dealer's choice: ${settings.game.gameTypes.map(menuShort).join(", ")}`;
  return GAME_TYPES[settings.game.gameType]?.name ?? settings.game.gameType;
}

export function typeShort(id: string): string {
  return GAME_TYPES[id]?.short ?? id;
}

/** The game's repeating bomb pot (the first, when there are more), from any game's settings. */
function repeating(settings: TableSettings) {
  // A game stored before the lineup has the older `bombPots`: normalizeSettings reads either.
  return normalizeSettings(settings).repeatingBombPots[0] ?? null;
}

/**
 * "bomb pots every 8 hands, two boards", "bomb pots every 8: double-board PLO", or null when
 * none come back by themselves.
 */
export function bombText(settings: TableSettings): string | null {
  const b = repeating(settings);
  if (!b) return null;
  const two = b.boards === 2;
  if (b.gameType)
    return `bomb pots every ${b.every}: ${two ? "double-board " : ""}${typeShort(b.gameType)}`;
  return `bomb pots every ${b.every} hands${two ? ", two boards" : ""}`;
}

/** The games a table plays. */
export function gameTypesOf(settings: TableSettings): string[] {
  return settings.game.mode === "fixed"
    ? [settings.game.gameType]
    : [...new Set(settings.game.gameTypes.map(menuGameType))];
}

/**
 * "$1/$2"; "$1 ante" for an ante game; "$2/$4 limit" for a limit game (stud, triple draw); in
 * dealer's choice the blinds and whatever else the menu plays: "$1/$2, $1 ante, $2/$4 limit".
 * Each game's amounts are the dealer's (worked out from the blinds, with the host's changes).
 */
export function stakesText(settings: TableSettings): string {
  const types = gameTypesOf(settings).flatMap((id) => GAME_TYPES[id] ?? []);
  const parts: string[] = [];
  for (const g of types) {
    const s = gameStakes(g, settings.stakes, settings.stakesByGame?.[g.id]);
    const part =
      g.betting === "fixed-limit"
        ? `${dollars(s.smallBet)}/${dollars(s.bigBet)} limit`
        : s.blinds
          ? `${dollars(s.blinds.small)}/${dollars(s.blinds.big)}`
          : `${dollars(s.ante)} ante`;
    if (!parts.includes(part)) parts.push(part);
  }
  return parts.join(", ") || stakes(settings.stakes);
}

/** A past game's line: "NLHE + double-board PLO bomb pots · $1/$2 · 6 players". */
export function gameLine(settings: TableSettings): string {
  if (settings.tournament)
    return `Sit & go · ${gameShort(settings)} · ${dollars(settings.tournament.entry)} entry`;
  const b = repeating(settings);
  const bomb = !b
    ? ""
    : b.gameType
      ? ` + ${b.boards === 2 ? "double-board " : ""}${typeShort(b.gameType)} bomb pots`
      : b.boards === 2
        ? ", double board"
        : "";
  return `${gameShort(settings)}${bomb} · ${stakesText(settings)}`;
}

/** What a game plays, as its title when it has no name: "No-limit Hold'em $1/$2". */
export function playedTitle(settings: TableSettings): string {
  const game =
    settings.game.mode === "dealers-choice"
      ? "Dealer's choice"
      : (GAME_TYPES[settings.game.gameType]?.name ?? settings.game.gameType);
  if (settings.tournament) {
    const short = settings.game.mode === "fixed" && settings.game.gameType === "nlhe";
    return `${dollars(settings.tournament.entry)} ${short ? "Hold'em" : game} sit & go`;
  }
  return `${game} ${stakesText(settings)}`;
}

/** A game's title: its name if the host gave one (it's optional), or what it plays. */
export function gameTitle(name: string | null | undefined, settings: TableSettings): string {
  return name?.trim() || playedTitle(settings);
}

/** "8:14 pm": when a game started. */
export function clockTime(at: number): string {
  return new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** "buy-in $200", or "buy-in $100–$400". */
export function buyInText(settings: TableSettings): string {
  const t = settings.tournament;
  if (t)
    return `${dollars(t.entry)} entry · ${chipText(t.startingStack)} chips · ${t.levelMinutes} min levels`;
  const { min, max } = settings.buyIn;
  // Word joiners keep "$100–$400" on one line.
  return min === max
    ? `buy-in ${dollars(min)}`
    : `buy-in ${dollars(min)}\u2060–\u2060${dollars(max)}`;
}

/** A stretch of thinking: "8.4s", "42s", "4m 12s", "1h 03m". */
export function tankClock(ms: number): string {
  const s = ms / 1000;
  if (s < 10) return `${s.toFixed(1)}s`;
  if (s < 60) return `${Math.round(s)}s`;
  const total = Math.round(s);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(sec).padStart(2, "0")}s`;
}

/**
 * Tank time, as the stats show it: the total and the average per decision ("—" when no decision
 * was timed, as in a game logged before tank time).
 */
export function tankText(s: { tankMs?: number; decisions?: number }): {
  total: string;
  average: string;
} {
  const decisions = s.decisions ?? 0;
  if (!decisions) return { total: "—", average: "—" };
  const ms = s.tankMs ?? 0;
  return { total: tankClock(ms), average: tankClock(ms / decisions) };
}

/** "3h 40m", "25m". */
export function duration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

/** "1st", "2nd", "11th". */
export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  return `${n}${teen ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
}

/** How Home writes games and people: names, game types, buy-ins, durations. */
import { GAME_TYPES, type TableSettings } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { dollars } from "../money";

export type People = Record<string, PublicPlayer>;

export function peopleOf(...lists: (PublicPlayer[] | undefined)[]): People {
  const out: People = {};
  for (const list of lists) for (const p of list ?? []) out[p.username] = p;
  return out;
}

/** "Marcus" from "Marcus Bell"; the username when there's no name. */
export function firstName(people: People, username: string): string {
  const name = people[username]?.name?.trim();
  return name ? (name.split(/\s+/)[0] ?? name) : username;
}

export function avatarOf(people: People, username: string): string {
  return people[username]?.avatar ?? "shark";
}

/** "NLHE", or "Dealer's choice". */
export function gameShort(settings: TableSettings): string {
  if (settings.game.mode === "dealers-choice") return "Dealer's choice";
  return GAME_TYPES[settings.game.gameType]?.short ?? settings.game.gameType;
}

/** "No-limit Hold'em", or "Dealer's choice". */
export function gameLong(settings: TableSettings): string {
  if (settings.game.mode === "dealers-choice") return "Dealer's choice";
  return GAME_TYPES[settings.game.gameType]?.name ?? settings.game.gameType;
}

export function typeShort(id: string): string {
  return GAME_TYPES[id]?.short ?? id;
}

/** "bomb pots every 8 hands, two boards", or null when they're off. */
export function bombText(settings: TableSettings): string | null {
  const b = settings.bombPots;
  if (!b.every) return null;
  return `bomb pots every ${b.every} hands${b.doubleBoard ? ", two boards" : ""}`;
}

/** "buy-in $200", or "buy-in $100–$400". */
export function buyInText(settings: TableSettings): string {
  const { min, max } = settings.buyIn;
  return min === max ? `buy-in ${dollars(min)}` : `buy-in ${dollars(min)}–${dollars(max)}`;
}

/** "3h 40m", "25m". */
export function duration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
}

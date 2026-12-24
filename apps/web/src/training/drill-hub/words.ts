/** The drill filters in table words. */
import type { DrillFilters } from "@home-game/training/drills";
import { PLAYERS } from "@home-game/training/players";
import type { Content } from "../content";

export const STREET = { pre: "Before the flop", flop: "Flop", turn: "Turn", river: "River" };
export const DEPTH = { short: "Short", normal: "Normal", deep: "Deep" };
export const POSITION = { in: "Acting last", middle: "In the middle", out: "Acting first" };
export const POT = {
  limped: "Limped",
  single: "Raised",
  "3bet": "Re-raised",
  "4bet": "Raised again",
  bomb: "Bomb pot",
};
export const WAY = { false: "Heads up", true: "Three or more" };

export const ideaName = (id: string, glossary: Content["glossary"]) => {
  const term = glossary.find((g) => g.id === id)?.term ?? id.replaceAll("-", " ");
  return term.charAt(0).toUpperCase() + term.slice(1);
};

/** "Station, turn": what a session was picked for. Empty for anything. */
export function filterWords(f: DrillFilters, glossary: Content["glossary"]): string {
  const words = [
    ...(f.concepts ?? []).map((c) => ideaName(c, glossary)),
    ...(f.players ?? []).map((p) => (p === "unknown" ? "Someone new" : PLAYERS[p].name)),
    ...(f.street ?? []).map((s) => STREET[s]),
    ...(f.depth ?? []).map((d) => `${DEPTH[d]} stacks`),
    ...(f.position ?? []).map((p) => POSITION[p]),
    ...(f.pot ?? []).map((p) => (p === "bomb" ? "Bomb pots" : `${POT[p]} pots`)),
    ...(f.multiway === undefined ? [] : [WAY[`${f.multiway}`]]),
  ];
  const said = words.map((w, i) =>
    i && !/^[A-Z][A-Z]/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w,
  );
  return said.length > 3
    ? `${said.slice(0, 2).join(", ")} and ${said.length - 2} more`
    : said.join(", ");
}

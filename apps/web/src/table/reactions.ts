/** The reactions a player throws, as 2G's player menu names them. */
import type { Reaction } from "@home-game/dealer";

export const REACTION_ORDER: Reaction[] = ["rat", "clown", "clap", "salt"];

export const REACTION_EMOJI: Record<Reaction, string> = {
  rat: "🐀",
  clown: "🤡",
  clap: "👏",
  salt: "🧂",
};

/** The menu's label under each. */
export const REACTION_LABEL: Record<Reaction, string> = {
  rat: "Rat",
  clown: "Clown",
  clap: "Nice",
  salt: "Salty",
};

/** "Marcus threw a rat at Dev": 2G's words for each. */
export const REACTION_THREW: Record<Reaction, string> = {
  rat: "a rat",
  clown: "a clown",
  clap: "a nice",
  salt: "salt",
};

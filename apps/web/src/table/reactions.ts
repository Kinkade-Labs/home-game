/** The reactions a player throws, as 2G's player menu names them. */
import type { Reaction } from "@home-game/dealer";

export const REACTION_ORDER: Reaction[] = [
  "rat",
  "cheese",
  "jack",
  "clown",
  "clap",
  "salt",
  "chicken",
  "bottle",
  "tissue",
  "noodle",
  "fish",
  "whale",
  "flag",
];

export const REACTION_EMOJI: Record<Reaction, string> = {
  rat: "🐀",
  cheese: "🧀",
  jack: "🌮",
  clown: "🤡",
  clap: "👏",
  salt: "🧂",
  chicken: "🐔",
  bottle: "🍼",
  tissue: "🧻",
  noodle: "🍜",
  fish: "🐟",
  whale: "🐋",
  flag: "🏳️",
};

/** The menu's label under each. */
export const REACTION_LABEL: Record<Reaction, string> = {
  rat: "Rat",
  cheese: "Cheese",
  jack: "Rat Jack",
  clown: "Clown",
  clap: "Nice",
  salt: "Salty",
  chicken: "Chicken",
  bottle: "Baby",
  tissue: "Tissue",
  noodle: "Noodle",
  fish: "Fish",
  whale: "Whale",
  flag: "Give up",
};

/** "Marcus threw a rat at Dev": 2G's words for each. */
export const REACTION_THREW: Record<Reaction, string> = {
  rat: "a rat",
  cheese: "cheese",
  jack: "Rat Jack",
  clown: "a clown",
  clap: "a nice",
  salt: "salt",
  chicken: "a chicken",
  bottle: "a baby bottle",
  tissue: "tissues",
  noodle: "a limp noodle",
  fish: "a fish",
  whale: "a whale",
  flag: "a white flag",
};

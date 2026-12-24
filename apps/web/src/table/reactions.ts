/** The reactions a player throws, as 2G's player menu names them. */
import type { Friend, Reaction } from "@home-game/dealer";

/** What you throw; the friends (FRIENDS) have their own row. */
export const REACTION_ORDER: Exclude<Reaction, Friend>[] = [
  "rat",
  "cheese",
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
  jack: "🌮",
  sol: "🦋",
  dumpling: "🥟",
  sam: "👑",
  connor: "🦚",
  hunter: "🦁",
  angst: "🖤",
  sandworm: "☀️",
  chilly: "🥶",
  vacuum: "🌪️",
  sloth: "🦥",
};

/** The menu's label under each. */
export const REACTION_LABEL: Record<Reaction, string> = {
  rat: "Rat",
  cheese: "Cheese",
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
  jack: "Rat Jack",
  sol: "From the Ashes",
  dumpling: "Steaming",
  sam: "You Rat",
  connor: "Cocky",
  hunter: "Gotcha",
  angst: "Screw You",
  sandworm: "Lisan al-Ghaib",
  chilly: "Running Cold",
  vacuum: "Suck Out",
  sloth: "Sloth",
};

/** "Marcus sent the peacock to Dev". */
export const FRIEND_NAME: Record<Friend, string> = {
  jack: "Rat Jack",
  sol: "the caterpillar",
  dumpling: "the dumpling",
  sam: "the Rat King",
  connor: "the peacock",
  hunter: "the lion",
  angst: "the angst",
  sandworm: "the sandworm",
  chilly: REACTION_LABEL.chilly,
  vacuum: "the vacuum",
  sloth: "the sloth",
};

/** What the bubble says when you call one over to your own seat. */
export const FRIEND_CHEER: Record<Friend, string> = {
  jack: "¡Fiesta! 🌮",
  sol: "Back from the ashes 🦋",
  dumpling: "Fresh out the steamer 🥟",
  sam: "Bow to the king 👑",
  connor: "Ta-da! 🦚",
  hunter: "ROAR 🦁",
  angst: "Nobody gets me 🖤",
  sandworm: "Lisan al-Ghaib!",
  chilly: `${REACTION_LABEL.chilly} ${REACTION_EMOJI.chilly}`,
  vacuum: "Suck Out! 🌪️",
  sloth: "Still thinking… 🦥",
};

/** "Marcus threw a rat at Dev": 2G's words for each. */
export const REACTION_THREW: Record<Exclude<Reaction, Friend>, string> = {
  rat: "a rat",
  cheese: "cheese",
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

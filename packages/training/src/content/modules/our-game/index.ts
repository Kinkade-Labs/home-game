import type { Module } from "../../types";
import { blindOnBlind } from "./blind-on-blind";
import { bombPots } from "./bomb-pots";
import { checkpoint } from "./checkpoint";
import { matchTheStack } from "./match-the-stack";
import { runItTwice } from "./run-it-twice";
import { shortHanded } from "./short-handed";
import { sideGames } from "./side-games";
import { straddles } from "./straddles";
import { theyKnowYou } from "./they-know-you";
import { whenToLeave } from "./when-to-leave";

export const OUR_GAME: Module = {
  id: "our-game",
  title: "Our Game",
  promise:
    "Play the game we actually play: short tables, straddles, side games, bomb pots, and people who've known you for years.",
  intro:
    "Everything up to here works in any room with cards in it. This part only makes sense in ours. Nobody takes a cut. Somebody straddles. There's a bounty on whoever's won twice, a pot where nobody chose their cards, and by midnight it's four people with a lot of chips who've all seen each other's best bluff.\n\nNone of it needs new poker. It's the same four questions with a different number in one of them: how many people are left, what's really in the middle, how deep it is now, and what they think of you. Find the number that moved and you're most of the way there.",
  needs: ["math", "preflop", "players", "bluffing", "facing-bets", "depth"],
  lessons: [
    shortHanded,
    blindOnBlind,
    straddles,
    sideGames,
    bombPots,
    matchTheStack,
    runItTwice,
    theyKnowYou,
    whenToLeave,
  ],
  checkpoint,
};

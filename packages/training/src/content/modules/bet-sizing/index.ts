import type { Module } from "../../types";
import { bigBets } from "./big";
import { bigOrSmall } from "./big-or-small";
import { checkpoint } from "./checkpoint";
import { doesPriceMatter } from "./does-price-matter";
import { dollars } from "./dollars";
import { leaveRoom } from "./leave-room";
import { overbets } from "./overbet";
import { smallBets } from "./small";
import { theMiddle } from "./the-middle";
import { theirNumber } from "./their-number";
import { twoShapes } from "./two-shapes";
import { twoTargets } from "./two-targets";

export const BET_SIZING: Module = {
  id: "bet-sizing",
  title: "How Much?",
  promise: "Pick a bet size by who you want to call it, and be able to say why it isn't $20 more.",
  intro:
    "Nobody ever folded because you bet 66%. They folded because it was $85 and they had sixes.\n\nMost of us learn sizing as a habit: half pot, two-thirds, “standard”. It works about as well as ordering the same thing in every restaurant. Here the size comes from the other end. What have they got, what will each of those hands do for $40 and for $110, and which of them am I trying to reach?\n\nYou'll need the last few modules for this: what they can have, what your hand wants, whether to bet at all. The first lesson is the one to do twice. The last one puts the whole module in four questions, for when somebody asks you on the way home.",
  needs: ["math", "ranging", "bet-or-check"],
  lessons: [
    doesPriceMatter,
    theirNumber,
    smallBets,
    bigBets,
    twoShapes,
    overbets,
    theMiddle,
    dollars,
    leaveRoom,
    twoTargets,
    bigOrSmall,
  ],
  checkpoint,
};

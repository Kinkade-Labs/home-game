import type { Module } from "../../types";
import { AGAINST_A_RANGE } from "./against-a-range";
import { BEAT_THE_CHECK } from "./beat-the-check";
import { BETS_LEFT } from "./bets-left";
import { BREAK_EVEN } from "./break-even";
import { CHECKPOINT } from "./checkpoint";
import { COMBOS } from "./combos";
import { LATER_MONEY } from "./later-money";
import { OUTS } from "./outs";
import { PRICE } from "./price";
import { WHAT_ITS_WORTH } from "./what-its-worth";

export const MATH: Module = {
  id: "math",
  title: "Table Math",
  promise: "Know the price, your chances and what's behind before they've finished counting chips.",
  intro:
    "If maths at school wasn't your thing, good news: none of this is harder than splitting a bill. It's mostly counting how many of one pile of chips fit in another. There are only a handful of sums in poker and you can do all of them with cards in your hand. Each one here has a shortcut that takes about five seconds, with the exact answer beside it so you can see how far off you'd be.\n\nThe numbers don't make the decision. They tell you what the decision has to beat: how often you need to be good, how often they need to fold, how much is left to win. The rest is still about the person across from you.\n\nIf you want more practice at a sum, the math drills will deal you new ones for as long as you like.",
  needs: ["think"],
  lessons: [
    WHAT_ITS_WORTH,
    PRICE,
    OUTS,
    AGAINST_A_RANGE,
    COMBOS,
    BREAK_EVEN,
    BEAT_THE_CHECK,
    LATER_MONEY,
    BETS_LEFT,
  ],
  checkpoint: CHECKPOINT,
};

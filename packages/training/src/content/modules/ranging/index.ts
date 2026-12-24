/** Module 4: carry one believable range from the deal to the river, know its shape, and say it. */
import type { Module } from "../../types";
import { CAPPED } from "./capped";
import { CARDS_MOVE_IT } from "./cards-move-it";
import { CHECKPOINT } from "./checkpoint";
import { COUNT_IT } from "./count-it";
import { OUT_LOUD } from "./out-loud";
import { SHAPES } from "./shapes";
import { STARTING_POINT } from "./starting-point";
import { SUBTRACT } from "./subtract";
import { THEIR_CHECK } from "./their-check";
import { THEIR_SIZE } from "./their-size";
import { USE_THE_SHAPE } from "./use-the-shape";
import { YOUR_TWO_CARDS } from "./your-two-cards";

export const RANGING: Module = {
  id: "ranging",
  title: "What Can They Have?",
  promise: "Tell somebody's whole hand out loud, from the deal to the river, and be about right.",
  intro:
    "Everything's about ranging. If you only do one module properly, do this one.\n\nEvery decision you'll make after the flop, whether to bet, how much, whether to believe them, is an answer to a question about their cards. You can't see the cards. You can see everything they did, and each thing they did took some hands away.\n\nSo you start with a list before the flop and you cut it, one street at a time. You'll be doing the cutting. Most of these lessons stop at “so they have…”, because a good read you can't use yet still beats a clever play built on a bad one. One in the middle is about what to do with what you've read, and the last one is you telling a whole hand out loud.",
  needs: ["think", "math", "preflop"],
  lessons: [
    STARTING_POINT,
    SUBTRACT,
    CARDS_MOVE_IT,
    CAPPED,
    SHAPES,
    USE_THE_SHAPE,
    THEIR_CHECK,
    THEIR_SIZE,
    COUNT_IT,
    YOUR_TWO_CARDS,
    OUT_LOUD,
  ],
  checkpoint: CHECKPOINT,
};

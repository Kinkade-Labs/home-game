/** Module 4: carry one believable range from the deal to the river, and know its shape. */
import type { Module } from "../../types";
import { CAPPED } from "./capped";
import { CARDS_MOVE_IT } from "./cards-move-it";
import { CHECKPOINT } from "./checkpoint";
import { COUNT_IT } from "./count-it";
import { SHAPES } from "./shapes";
import { STARTING_POINT } from "./starting-point";
import { SUBTRACT } from "./subtract";
import { THEIR_CHECK } from "./their-check";
import { THEIR_SIZE } from "./their-size";
import { YOUR_TWO_CARDS } from "./your-two-cards";

export const RANGING: Module = {
  id: "ranging",
  title: "What Can They Have?",
  promise: "Carry one believable range from the deal to the river, and know its shape.",
  intro:
    "Everything's about ranging. If you only do one module properly, do this one.\n\nEvery decision you'll make after the flop, whether to bet, how much, whether to believe them, is an answer to a question about their cards. You can't see the cards. You can see everything they did, and each thing they did took some hands away.\n\nSo you start with a list before the flop and you cut it, one street at a time. You'll be doing the cutting. There's hardly a “what's my play?” in here: get the read right first, and the rest of the course is what to do with it.",
  needs: ["think", "math", "preflop"],
  lessons: [
    STARTING_POINT,
    SUBTRACT,
    CARDS_MOVE_IT,
    CAPPED,
    SHAPES,
    THEIR_CHECK,
    THEIR_SIZE,
    COUNT_IT,
    YOUR_TWO_CARDS,
  ],
  checkpoint: CHECKPOINT,
};

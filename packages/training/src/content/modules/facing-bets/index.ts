import type { Module } from "../../types";
import { checkpoint } from "./checkpoint";
import { flopRaiseLesson } from "./flop-raise";
import { lateRaiseLesson } from "./late-raise";
import { leads } from "./leads";
import { priceAndTheGuess } from "./price-and-the-guess";
import { raiseBack } from "./raise-back";
import { theFlop } from "./the-flop";
import { whatYouBeat } from "./what-you-beat";
import { withAPlan } from "./with-a-plan";
import { wouldThey } from "./would-they";

export const FACING_BETS: Module = {
  id: "facing-bets",
  title: "When They Bet",
  promise:
    "Call the bets that should be called, fold without regret, and know when a raise is lying.",
  intro:
    "“I had to call” is almost never true. Neither is “I had to see it”.\n\nBetting is easy to have opinions about. This is the other half of the game: they've put chips in, it's on you, and everyone's looking. What follows is one habit, used nine ways. Name the hands that make *this* bet. Ask which of them this person really bets. Then look at the price.\n\nAbout half the big bets in here are folds. That's roughly what the room is like.",
  needs: ["math", "ranging", "players"],
  lessons: [
    theFlop,
    withAPlan,
    whatYouBeat,
    wouldThey,
    priceAndTheGuess,
    flopRaiseLesson,
    lateRaiseLesson,
    leads,
    raiseBack,
  ],
  checkpoint,
};

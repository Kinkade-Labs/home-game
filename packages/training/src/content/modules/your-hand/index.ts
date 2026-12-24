import type { Module } from "../../types";
import { checkpoint } from "./checkpoint";
import { comparedToWhat } from "./compared-to-what";
import { draws } from "./draws";
import { gettingItIn } from "./getting-it-in";
import { newJob } from "./new-job";
import { showdown } from "./showdown";
import { sixJobs } from "./six-jobs";
import { streetsOfValue } from "./streets-of-value";

export const YOUR_HAND: Module = {
  id: "your-hand",
  title: "What Your Hand Wants",
  promise: "Stop asking how good your hand is and start asking what it's for.",
  intro:
    "Nobody at the table is asking what to do with middle pair. They're asking what to do with **this** middle pair, against this person, on this board, with this much behind.\n\nYou can already say what they've got. Now hold your own two cards up against it. Do they want all the money in, three bets, one bet, a quiet showdown, a card, or a fold? The same pocket eights turn up in nearly every lesson here, and they hardly ever want the same thing twice.",
  needs: ["ranging", "boards"],
  lessons: [comparedToWhat, sixJobs, streetsOfValue, gettingItIn, showdown, draws, newJob],
  checkpoint,
};

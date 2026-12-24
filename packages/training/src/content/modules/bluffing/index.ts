import type { Module } from "../../types";
import { checkpoint } from "./checkpoint";
import { oftenEnough } from "./often-enough";
import { overStreets } from "./over-streets";
import { stop } from "./stop";
import { theCap } from "./the-cap";
import { tooGood } from "./too-good";
import { whoFolds } from "./who-folds";
import { why } from "./why";
import { withWhat } from "./with-what";

export const BLUFFING: Module = {
  id: "bluffing",
  title: "Bluffing",
  promise: "Bluff the right people, with the right hands, and stop when the reason's gone.",
  intro:
    "A bluff is a bet with a list of names on it. King-ten folds, a pair of threes folds, ace-high folds. No names, no bluff.\n\nYou've already got the tools: what they have, what a size does to it, who you're up against. This is where they earn money without a hand. About half of it is firing. The other half is not firing, and stopping once you've started, which is worth just as much and never gets a story.",
  needs: ["math", "bet-sizing", "players"],
  lessons: [why, whoFolds, oftenEnough, withWhat, theCap, overStreets, stop, tooGood],
  checkpoint,
};

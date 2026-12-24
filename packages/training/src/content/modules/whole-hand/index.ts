import type { Module } from "../../types";
import { checkpoint } from "./checkpoint";
import { gameNight } from "./game-night";
import { gettingPaid } from "./getting-paid";
import { lookingBack } from "./looking-back";
import { stealingOne } from "./stealing-one";
import { thePlan } from "./the-plan";
import { theToughSpot } from "./the-tough-spot";
import { tilt } from "./tilt";

export const WHOLE_HAND: Module = {
  id: "whole-hand",
  title: "The Whole Hand",
  promise:
    "Play a hand as one thing from the deal to the river, then look at it honestly in the car.",
  intro:
    "Nothing much new to learn here, which is the good news. The hard part is using all of it at once, with your own money out there and somebody staring at you.\n\nThe first hand asks you everything. By the third it's just “what do you do, and why?” After that: how to go over a hand without lying to yourself, what to do when you're not yourself, and what to do with the hands you fold, which is most of them.\n\nHow deep to sit, what the side games do to a pot and when to go home are in Our Game.",
  needs: [
    "think",
    "math",
    "preflop",
    "ranging",
    "boards",
    "your-hand",
    "bet-or-check",
    "bet-sizing",
    "players",
    "bluffing",
    "facing-bets",
  ],
  lessons: [thePlan, gettingPaid, stealingOne, theToughSpot, lookingBack, tilt, gameNight],
  checkpoint,
};

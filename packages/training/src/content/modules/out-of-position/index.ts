/** Module 12: playing from the first seat after the flop. */
import type { Module } from "../../types";
import { afterTheRaise } from "./after-the-raise";
import { betFirst } from "./bet-first";
import { checkCall } from "./check-call";
import { checkRaise } from "./check-raise";
import { CHECKPOINT } from "./checkpoint";
import { fromTheBlinds } from "./from-the-blinds";
import { theyStab } from "./they-stab";
import { twoBehind } from "./two-behind";
import { whatItCosts } from "./what-it-costs";

export const OUT_OF_POSITION: Module = {
  id: "out-of-position",
  title: "First to Act",
  promise: "Make the worst seat cost less, and get your aggression back with the check-raise.",
  intro:
    "You can't win the seat back. Raising doesn't do it and neither does betting first. After the flop somebody has to speak before they know anything, and in this module it's you.\n\nWhat you can do is make it cheap. Play fewer hands from there. Decide early. Let them go first whenever it gets a bet out of them, then hit them with a proper check-raise.\n\nThe first lesson is what the seat costs you against one person, and how to pay less. The second is the same thing with two people behind you, which is most nights. Then your big blind, because that's where you'll be doing it. The next five slow it down, mostly on one flop at $1/$2, with a new hand each time.",
  needs: ["bet-or-check", "facing-bets"],
  lessons: [
    whatItCosts,
    twoBehind,
    fromTheBlinds,
    theyStab,
    checkRaise,
    afterTheRaise,
    checkCall,
    betFirst,
  ],
  checkpoint: CHECKPOINT,
};

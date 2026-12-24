/** Module 12: playing from the first seat after the flop. */
import type { Module } from "../../types";
import { afterTheRaise } from "./after-the-raise";
import { betFirst } from "./bet-first";
import { checkCall } from "./check-call";
import { checkRaise } from "./check-raise";
import { CHECKPOINT } from "./checkpoint";
import { fromTheBlinds } from "./from-the-blinds";
import { theyStab } from "./they-stab";
import { whatItCosts } from "./what-it-costs";

export const OUT_OF_POSITION: Module = {
  id: "out-of-position",
  title: "First to Act",
  promise: "Make the worst seat cost less, and get your aggression back with the check-raise.",
  intro:
    "You can't win the seat back. Raising doesn't do it and neither does betting first. After the flop somebody has to speak before they know anything, and in this module it's you.\n\nWhat you can do is make it cheap. Play fewer hands from there. Decide early. Let them go first whenever it tells you something, then hit them with a big check-raise when it does.\n\nThe first lesson is the whole approach in one sitting. The next five take it a decision at a time, mostly on one flop, with a new hand each time. Then it's your big blind. When a third person comes along the same ideas carry over with everything turned up, so you'll meet them here in small doses, and all of the next module is about it.",
  needs: ["bet-or-check", "facing-bets"],
  lessons: [whatItCosts, theyStab, checkRaise, afterTheRaise, checkCall, betFirst, fromTheBlinds],
  checkpoint: CHECKPOINT,
};

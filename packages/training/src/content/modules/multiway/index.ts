import type { Module } from "../../types";
import { BLUFFS } from "./bluffs";
import { CHECKPOINT } from "./checkpoint";
import { HOW_MUCH } from "./how-much";
import { LIMPED } from "./limped";
import { READ_THE_CALLER } from "./read-the-caller";
import { SIDE_POT } from "./side-pot";
import { WHAT_BETS } from "./what-bets";
import { WHAT_FLIPS } from "./what-flips";
import { WHERE_THEY_SIT } from "./where-they-sit";
import { WILL_THEY_STAB } from "./will-they-stab";

/** Module 13. Every range a number rests on is written at the top of its lesson's file. */
export const MULTIWAY: Module = {
  id: "multiway",
  title: "A Crowd",
  promise: "Stop playing three-way pots like two-way pots with a spectator.",
  intro:
    "At our table this is most pots. Somebody limps, somebody makes it $12, four people shrug and call, and you're off.\n\nNearly every chart and rule of thumb you've picked up was written for two people. Some of it still works with five. Some of it turns upside down, and it's the bits you'd least suspect: small bets, good prices, top pair.\n\nHere's how to tell which is which. Read every hand that's in, work out who's still to act, and only then look at your own.",
  needs: ["bet-or-check", "facing-bets", "out-of-position"],
  lessons: [
    WHAT_FLIPS,
    READ_THE_CALLER,
    WILL_THEY_STAB,
    WHAT_BETS,
    HOW_MUCH,
    BLUFFS,
    SIDE_POT,
    LIMPED,
    WHERE_THEY_SIT,
  ],
  checkpoint: CHECKPOINT,
};

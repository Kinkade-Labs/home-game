import type { Module } from "../../types";
import { BLINDS } from "./blinds";
import { CHECKPOINT } from "./checkpoint";
import { FACING_A_RAISE } from "./facing-a-raise";
import { FACING_A_RERAISE } from "./facing-a-reraise";
import { IT_IS_ACES } from "./it-is-aces";
import { JOIN_THE_CROWD } from "./join-the-crowd";
import { LAST_TO_ACT } from "./last-to-act";
import { LIMPERS } from "./limpers";
import { OPENING } from "./opening";
import { SHORT_JAM } from "./short-jam";
import { SQUEEZE } from "./squeeze";
import { THIS_TABLE } from "./this-table";
import { THREE_BET_SHAPE } from "./three-bet-shape";

export const PREFLOP: Module = {
  id: "preflop",
  title: "Before the Flop",
  promise: "Get into the right pots, with the right people, for a size that suits you.",
  intro:
    "Before the flop is the cheapest place to be good at poker. It's usually one decision a hand, you've got time to look round, and most of the mistakes are the same five or six.\n\nYou need somewhere to stand, so there are some ranges in here: one that grows as people fold, and two short lists for when somebody's already in. After that, most of the module is about when to leave them. Who limped, who raised, who's still behind you, how much everybody has.\n\nYou'll want four things from Table Math: the price of a call, your chances against a whole range, what a small pair needs to win when it hits, and how much is left behind.\n\nOne thing about our game. Nobody takes a cut of the pot. Most advice is written for rooms that do, so when we say to come along a little more often than a book would, that's why.",
  needs: ["think", "math"],
  lessons: [
    LAST_TO_ACT,
    OPENING,
    THIS_TABLE,
    LIMPERS,
    FACING_A_RAISE,
    THREE_BET_SHAPE,
    SQUEEZE,
    JOIN_THE_CROWD,
    BLINDS,
    FACING_A_RERAISE,
    SHORT_JAM,
    IT_IS_ACES,
  ],
  checkpoint: CHECKPOINT,
};

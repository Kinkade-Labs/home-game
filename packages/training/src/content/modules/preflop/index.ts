import type { Module } from "../../types";
import { BLINDS } from "./blinds";
import { CHECKPOINT } from "./checkpoint";
import { FACING_A_RAISE } from "./facing-a-raise";
import { FACING_A_RERAISE } from "./facing-a-reraise";
import { IT_IS_ACES } from "./it-is-aces";
import { LAST_TO_ACT } from "./last-to-act";
import { LIMPERS } from "./limpers";
import { OPENING } from "./opening";
import { SQUEEZE } from "./squeeze";
import { THIS_TABLE } from "./this-table";
import { THREE_BET_SHAPE } from "./three-bet-shape";

export const PREFLOP: Module = {
  id: "preflop",
  title: "Before the Flop",
  promise: "Get into the right pots, with the right people, for a size that suits you.",
  intro:
    "Before the flop is the cheapest place to be good at poker. It's usually one decision a hand, you've got time to look round, and most of the mistakes are the same five or six.\n\nThere are some ranges in here, because you need somewhere to stand. They're small and they come with reasons. After that, most of the module is about when to leave them: who limped, who raised, who's still behind you, and how much everybody has.\n\nIt leans on the price of a call and on your chances against a whole range.",
  needs: ["think", "math"],
  lessons: [
    LAST_TO_ACT,
    OPENING,
    THIS_TABLE,
    LIMPERS,
    FACING_A_RAISE,
    THREE_BET_SHAPE,
    SQUEEZE,
    BLINDS,
    FACING_A_RERAISE,
    IT_IS_ACES,
  ],
  checkpoint: CHECKPOINT,
};

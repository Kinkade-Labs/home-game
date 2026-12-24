import type { Module } from "../../types";
import { CHECKPOINT } from "./checkpoint";
import { HOW_FAR } from "./how-far";
import { ONE_SHOWDOWN } from "./one-showdown";
import { SIX_WAYS } from "./six-ways";
import { TELLS } from "./tells";
import { THE_MANIAC } from "./the-maniac";
import { THE_NIT } from "./the-nit";
import { THE_REC } from "./the-rec";
import { THE_REG } from "./the-reg";
import { THE_STATION } from "./the-station";
import { THE_WHALE } from "./the-whale";
import { WHAT_YOU_SAW } from "./what-you-saw";

export const PLAYERS_MODULE: Module = {
  id: "players",
  title: "Who Are You Playing?",
  promise: "Take one read you can defend and turn it into a different, better play.",
  intro:
    "You've been using the six buckets since the first evening: nit, reg, rec, station, whale, maniac. Now we take them apart.\n\nA bucket is where a read starts. It's a guess about how somebody leans, and it's a good one until you've seen them play a hand. After that, what you saw is better.\n\nSo first: what counts as knowing something about a person, and how much one hand can tell you. Then the six, one at a time: what they tend to do on each street, and what that does to your bets, your bluffs, your calls and your folds. At the end you play one hand against all of them.\n\nNobody here always does anything. That's the fun part.",
  needs: ["think", "ranging", "bet-or-check", "bet-sizing"],
  lessons: [
    WHAT_YOU_SAW,
    ONE_SHOWDOWN,
    THE_REC,
    THE_STATION,
    THE_NIT,
    THE_REG,
    THE_WHALE,
    THE_MANIAC,
    TELLS,
    HOW_FAR,
    SIX_WAYS,
  ],
  checkpoint: CHECKPOINT,
};

import type { Module } from "../../types";
import { AFTER_THEY_CHECK } from "./after-they-check";
import { BET_EVERYTHING } from "./bet-everything";
import { CHECK_EVERYTHING } from "./check-everything";
import { CHECKING_PAYS } from "./checking-pays";
import { CHECKPOINT } from "./checkpoint";
import { LAST_BET } from "./last-bet";
import { PICK_THE_HAND } from "./pick-the-hand";
import { SECOND_BET } from "./second-bet";
import { WHO_PAYS } from "./who-pays";

export const BET_OR_CHECK: Module = {
  id: "bet-or-check",
  title: "Bet or Check",
  promise:
    "Know why you're betting, why you're checking, and when your whole range should do the same thing.",
  intro:
    "Betting isn't the default, and neither is checking. They're two offers, and you take the one that pays more.\n\nThree questions live here. When do I bet my whole range? When do I check it? When do I just play the two cards in my hand? They turn out to be one question, asked about different people: do they make bigger mistakes facing a bet, or facing a check?\n\nYou'll lean on two things you already have: what a hand is **for**, and what the board does to theirs.",
  needs: ["boards", "your-hand"],
  lessons: [
    WHO_PAYS,
    CHECKING_PAYS,
    BET_EVERYTHING,
    CHECK_EVERYTHING,
    PICK_THE_HAND,
    SECOND_BET,
    AFTER_THEY_CHECK,
    LAST_BET,
  ],
  checkpoint: CHECKPOINT,
};

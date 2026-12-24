import type { Module } from "../../types";
import { checkpoint } from "./checkpoint";
import { coldSeat } from "./cold-seat";
import { firstOverbet } from "./first-overbet";
import { goodCallBadPlan } from "./good-call-bad-plan";
import { nextStreet } from "./next-street";
import { oneTurnSize } from "./one-turn-size";
import { questionYourself } from "./question-yourself";
import { raiseBar } from "./raise-bar";
import { raisesDraws } from "./raises-draws";
import { threeLists } from "./three-lists";
import { yourFile } from "./your-file";

export const HARD_SPOTS: Module = {
  id: "hard-spots",
  title: "Hard Spots",
  promise:
    "Win the close ones: predict the next bet, price the plan as well as the call, and question your own hands properly.",
  intro:
    "You already play well. You know what they've got most of the time, you don't pay off nits, and you've stopped bluffing the wrong people. What's left is the stuff where two sensible players look at the same hand and argue about it in the driveway.\n\nThese are ten of those. Each one is a single idea, usually with a sum in it, and usually with a way of being wrong that feels like playing well. We change one thing at a time, and some of the changes shouldn't move you at all.\n\nWhere good players disagree we'll say so, pick a side, and tell you what you'd have to see to change your mind. You're allowed to disagree. Bring a count.",
  needs: ["whole-hand"],
  lessons: [
    threeLists,
    goodCallBadPlan,
    oneTurnSize,
    coldSeat,
    raiseBar,
    raisesDraws,
    nextStreet,
    yourFile,
    firstOverbet,
    questionYourself,
  ],
  checkpoint,
};

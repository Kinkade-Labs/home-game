import type { Module } from "../../types";
import { goodCallBadPlan } from "./good-call-bad-plan";
import { oneTurnSize } from "./one-turn-size";
import { threeLists } from "./three-lists";

export const HARD_SPOTS: Module = {
  id: "hard-spots",
  title: "Hard Spots",
  promise: "x",
  intro: "x",
  needs: ["whole-hand"],
  lessons: [threeLists, goodCallBadPlan, oneTurnSize],
  checkpoint: [],
};

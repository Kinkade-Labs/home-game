/**
 * Module 1, Think It Through: the four questions, and the six people they get asked about. Every
 * later module is one of these questions taken further.
 */
import type { Module } from "../../types";
import { CHECKPOINT } from "./checkpoint";
import { FOUR_QUESTIONS } from "./four-questions";
import { MIDDLE_PAIR } from "./middle-pair-jacks-folded";
import { ONE_STREET_AHEAD } from "./one-street-ahead";
import { SIX_PEOPLE } from "./six-people";
import { WHAT_CAN_THEY_HAVE } from "./what-can-they-have";
import { WHAT_IS_IT_FOR } from "./what-is-it-for";

export const THINK: Module = {
  id: "think",
  title: "Think It Through",
  promise: "Turn “I had a feeling” into four questions you can answer in ten seconds.",
  intro:
    "You already know more poker than you use. Most bad calls don't come from not knowing the answer. They come from skipping the question.\n\nThere are four questions, and they're the same four in every hand. Here they are, along with the six people you'll be asking them about.",
  needs: [],
  lessons: [
    FOUR_QUESTIONS,
    WHAT_CAN_THEY_HAVE,
    WHAT_IS_IT_FOR,
    ONE_STREET_AHEAD,
    SIX_PEOPLE,
    MIDDLE_PAIR,
  ],
  checkpoint: CHECKPOINT,
};

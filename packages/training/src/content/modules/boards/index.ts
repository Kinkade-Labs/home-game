import type { Module } from "../../types";
import { aceHigh } from "./ace-high";
import { checkpoint } from "./checkpoint";
import { low } from "./low";
import { nameTheCard } from "./name-the-card";
import { oneCard } from "./one-card";
import { oneSuitAndStraights } from "./one-suit-and-straights";
import { paired } from "./paired";
import { turnCards } from "./turn-cards";
import { wetAndMoving } from "./wet-and-moving";
import { whoseFlop } from "./whose-flop";

export const BOARDS: Module = {
  id: "boards",
  title: "Reading Boards",
  promise:
    "Look at a flop and know who it helped, what they'll do about it, and which cards change everything.",
  intro:
    "The board doesn't tell you what to do. It tells you what *they* wanted to do, and what the next card will do to both of you.\n\nYou can already follow a range from street to street. This is why the range went the way it went: why the set raised on one flop and sat quietly on another, why a call means a lot here and nothing there. Reading only, mostly. What to do about it gets three modules of its own.",
  needs: ["ranging"],
  lessons: [
    wetAndMoving,
    whoseFlop,
    nameTheCard,
    turnCards,
    aceHigh,
    paired,
    oneSuitAndStraights,
    oneCard,
    low,
  ],
  checkpoint,
};

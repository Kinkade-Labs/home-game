import type { Module } from "../../types";
import { checkpoint } from "./checkpoint";
import { deep } from "./deep";
import { fourBetPots } from "./four-bet-pots";
import { howDeep } from "./how-deep";
import { short } from "./short";
import { threeBetCaller } from "./three-bet-caller";
import { threeBetInPosition } from "./three-bet-in-position";
import { threeBetOutOfPosition } from "./three-bet-out-of-position";
import { whoPutsItIn } from "./who-puts-it-in";

export const DEPTH: Module = {
  id: "depth",
  title: "Stacks and Big Pots",
  promise:
    "Play the same cards properly with $80, $300 or $1,200 behind, and stop guessing in re-raised pots.",
  intro:
    "What if you were twice as deep? It's the best question to ask about any hand, because it changes the answer without changing a single card. Depth decides which hands you want before it decides how to play them. So you'll get the same hand dealt at $80, $200, $500 and $1,200, more than once, and you'll have to say why the answer moved. The big numbers aren't just for casinos: once somebody's run it up and people match the stack, that's our game at midnight.\n\nThe second half is re-raised pots, and they're here on purpose. A re-raise shrinks the stacks next to the pot and throws out the bad hands. Fewer bets, better cards. Most of what's confusing about those pots is one of the two.",
  needs: ["math", "ranging", "bet-sizing", "out-of-position"],
  lessons: [
    howDeep,
    short,
    deep,
    whoPutsItIn,
    threeBetInPosition,
    threeBetOutOfPosition,
    threeBetCaller,
    fourBetPots,
  ],
  checkpoint,
};

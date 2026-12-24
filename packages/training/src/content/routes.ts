/**
 * Ways into the curriculum besides the top of it: how the path is divided up, a few lessons for
 * somebody with an hour, and where to start if you already play. Lessons by id; a test keeps them real.
 */

/**
 * The path in parts. A part begins at the first of its `from` modules that's there, so a new module
 * falls into the part it's put in without being listed here.
 */
export const PARTS: { title: string; from: string[] }[] = [
  { title: "Before anything else", from: ["think"] },
  { title: "What do they have?", from: ["ranging"] },
  { title: "So what do you do?", from: ["your-hand"] },
  { title: "Who are you doing it to?", from: ["players"] },
  { title: "Worse seats, bigger pots", from: ["out-of-position"] },
  { title: "All of it at once", from: ["our-game", "whole-hand"] },
];

/** An hour before the game: the lessons that pay soonest at a loose $1/$2. */
export const FRIDAY = {
  title: "An hour before Friday",
  about: "Five lessons that pay the same night.",
  lessons: [
    "think.four-questions",
    "preflop.limpers",
    "players.the-rec",
    "players.the-station",
    "facing-bets.what-you-beat",
  ],
};

/** Doors for people who already play: what's true of you, and where to go in. */
export const DOORS: { you: string; lessons: string[] }[] = [
  {
    you: "You play every week and never studied",
    lessons: ["think.what-can-they-have", "bet-or-check.who-pays"],
  },
  {
    you: "You lose it all back on rivers",
    lessons: ["facing-bets.what-you-beat", "facing-bets.would-they", "bet-or-check.last-bet"],
  },
  {
    you: "You bet two-thirds of the pot, always",
    lessons: ["bet-sizing.does-price-matter", "bet-sizing.big-or-small"],
  },
  { you: "You know the charts and the solver", lessons: ["players.the-rec", "ranging.capped"] },
  { you: "You hate the blinds", lessons: ["out-of-position.what-it-costs", "preflop.blinds"] },
  { you: "Everybody limps in your game", lessons: ["preflop.limpers", "multiway.limped"] },
  {
    you: "You raise, and two people always call",
    lessons: ["out-of-position.two-behind", "multiway.will-they-stab"],
  },
  {
    you: "You get lost in re-raised pots",
    lessons: ["math.bets-left", "depth.three-bet-in-position"],
  },
  { you: "You tilt", lessons: ["whole-hand.tilt"] },
];

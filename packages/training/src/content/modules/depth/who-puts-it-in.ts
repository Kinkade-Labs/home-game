import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { nines, nines80, nines500, nines1200 } from "./spots";

/** Aces in a small re-raised pot, first to act. */
const aces: Spot = {
  id: "depth.aa-first",
  stack: 250,
  hero: "SB",
  cards: "As Ad",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 12, SB raise 40, BB fold, BTN call",
    flop: { cards: "9h 6c 2s", acts: "" },
  },
};
const acesSmallBets: Spot = {
  ...aces,
  id: "depth.aa-fifteen",
  line: {
    pre: aces.line.pre,
    flop: { cards: "9h 6c 2s", acts: "SB bet 15, BTN call" },
    turn: { card: "4d", acts: "SB bet 40, BTN call" },
    river: { card: "Jc", acts: "" },
  },
};
const acesStabber = vary(aces, {
  id: "depth.aa-stabber",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["stabs-when-checked-to"],
      notes: "Checked to three times tonight. Bet three times.",
    },
  },
});
const acesStation = vary(aces, {
  id: "depth.aa-station",
  villains: { BTN: { type: "station" } },
});
const acesWet = vary(aces, {
  id: "depth.aa-wet",
  line: { flop: { cards: "Jh Th 8c", acts: "" } },
});
const acesCheckedBack: Spot = {
  ...aces,
  id: "depth.aa-checked-back",
  line: {
    pre: aces.line.pre,
    flop: { cards: "9h 6c 2s", acts: "SB check, BTN check" },
    turn: { card: "4d", acts: "" },
  },
};

const queens: Spot = {
  id: "depth.qq-maniac",
  hero: "BB",
  cards: "Qs Qd",
  villains: { CO: { type: "maniac" } },
  line: { pre: "CO raise 12, BB raise 40, CO call", flop: { cards: "Tc 5d 3h", acts: "" } },
};
const queensStation = vary(queens, {
  id: "depth.qq-station",
  villains: { CO: { type: "station" } },
});
const queensNit = vary(queens, { id: "depth.qq-nit", villains: { CO: { type: "nit" } } });

const kings: Spot = {
  id: "depth.kk-station-in",
  hero: "BTN",
  cards: "Kh Kd",
  villains: { HJ: { type: "station", notes: "Has bet once in two hours. Has called throughout." } },
  line: { pre: "HJ call, BTN raise 15, HJ call", flop: { cards: "Js 7d 7c", acts: "HJ check" } },
};

const jacks: Spot = {
  id: "depth.jj-nit",
  hero: "BTN",
  cards: "Js Jd",
  villains: { UTG: { type: "nit" } },
  line: {
    pre: "UTG raise 12, BTN raise 36, UTG call",
    flop: { cards: "Jc 7d 2h", acts: "UTG check" },
  },
};

/** Our usual depth, a re-raise, and two bets to place. */
const kingsTwoBets: Spot = {
  id: "depth.kk-two-bets-200",
  hero: "BTN",
  cards: "Kh Kd",
  villains: { HJ: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BTN raise 35, HJ call",
    flop: { cards: "Td 6s 3c", acts: "HJ check, BTN bet 50, HJ call" },
    turn: { card: "Jh", acts: "HJ check" },
  },
};

const straddledJack: Spot = {
  id: "depth.aj-straddled-flop",
  hero: "BTN",
  cards: "Ac Jd",
  villains: { HJ: { type: "rec" } },
  line: {
    pre: "UTG straddle, HJ straddle, CO fold, BTN raise 30, SB fold, BB fold, UTG fold, HJ call",
    flop: { cards: "Jh 8s 3d", acts: "HJ check" },
  },
};

export const whoPutsItIn: Lesson = {
  id: "depth.who-puts-it-in",
  title: "The money's going in. Who starts?",
  asks: "Two bets left and I love my hand. Bet or trap?",
  summary: "Does it fit in the bets that are left? Plan the last one first, then ask who makes it.",
  teaches: ["geometric"],
  steps: [
    {
      id: "aces",
      title: "Two bets left",
      table: { spot: aces },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $250 each. The button raises to $12, you make it $40 with aces, they call. The flop is as friendly as it gets: [9h 6c 2s].\n\n$82 in the middle, $210 behind. Two and a half pots. You aren't folding aces here for two and a half pots, so *whether* the money goes in is settled. What's left is how.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["geometric", "commitment"],
            kind: "act",
            prompt: "First to act, against a rec you don't know much about.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It works if they bet. You don't know yet that they do.",
              },
              {
                id: "fifteen",
                act: "bet",
                size: 0.18,
                verdict: "fine",
                why: "“Keep them in.” They were in. It can work, if the next bet's a proper one. If it isn't, you get an awkward river, and we'll get to that.",
              },
              {
                id: "thirty-five",
                act: "bet",
                size: 0.43,
                verdict: "best",
                why: "Pairs and big cards call. And look at the turn it makes: $152 in the middle, $175 behind.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "fine",
                why: "Clumsy, and not terrible. Tens and jacks call. Eights and ace-queen would have paid something, and now they don't.",
              },
            ],
            explain:
              "$35 is an easy yes for the pairs, and it turns your last $175 into one bet about the size of the pot. The turn shove looks normal because you built it on the flop. $55 does the same job, a bit better if they're loose.\n\nThink their eights would fold to a shove there? Then split it: $65 on the turn, and $110 into $282 on the river. The point is to know which before you bet the flop.",
          },
        },
      ],
    },
    {
      id: "small-bet",
      title: "What $15 did",
      table: { spot: acesSmallBets },
      blocks: [
        {
          kind: "text",
          text: "Here's the same hand played “softly, softly”. $15 on the flop, called. $40 on the turn, called. Nobody made a mistake you'd notice at the time. The $15 wasn't even the bad one. $15 and then $60 leaves $135 for a $232 pot, which is a fine river bet. It's the *second* little bet that did it.",
        },
        {
          kind: "math",
          title: "Two ways to get to the end",
          lines: [
            {
              say: "Small and small: the river pot",
              sum: "82 + 2 * 15 + 2 * 40",
              is: 192,
              unit: "$",
            },
            { say: "Left for the river", sum: "210 - 15 - 40", is: 155, unit: "$" },
            { say: "$35 on the flop: the turn pot", sum: "82 + 2 * 35", is: 152, unit: "$" },
            { say: "Left for the turn", sum: "210 - 35", is: 175, unit: "$" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "awkward",
            think: "predict",
            concepts: ["geometric", "value-target"],
            kind: "choice",
            prompt:
              "River jack. You have aces, $155 behind, $192 in the middle. What did the small bets cost you?",
            options: [
              {
                id: "streets",
                label: "A turn shove, when there was still a card to come",
                verdict: "best",
                why: "Pairs and draws call on the turn because they might improve. Eights on a jack river have stopped hoping.",
              },
              {
                id: "scared",
                label: "Nothing, they're still in the hand",
                verdict: "wrong",
                why: "With $155 still in front of them. You wanted that in the middle.",
              },
              {
                id: "protection",
                label: "The chance to make them fold the flop",
                verdict: "wrong",
                why: "You didn't want a fold on the flop, and there's hardly anything that catches up to aces.",
              },
            ],
            explain:
              "Your river bet is now $155 with no cards to come, a jack out there and a story that says “I have a big pair”. It'll still get called sometimes. The other line had $175 going in a street earlier, when people are cheerful.",
          },
        },
        {
          kind: "text",
          text: "We dealt it out a few thousand times against the arena's rec, first on [9h 6c 2s] and then on [Jh Th 8c].",
        },
        {
          kind: "compare",
          head: ["The plan", "[9h 6c 2s]", "[Jh Th 8c]"],
          rows: [
            ["$15, $40, then the rest", "$110", "$59"],
            ["$35, then shove", "$121", "$87"],
            ["$70, then shove", "$127", "$98"],
            ["Shove the flop", "$114", "$104"],
          ],
          note: "Average won from the flop on, with the $82 that was there. Bots, not people: trust the direction.",
        },
        {
          kind: "text",
          text: "On the dry board you can be fairly careless, as long as the plan ends with the money in. On the wet one the soft line gives away $30 to $45 every time you're dealt this hand. The board changes how much a slow start costs. It's still the slow start that costs it.",
        },
      ],
    },
    {
      id: "backwards",
      title: "Name the last bet first",
      table: { spot: aces },
      blocks: [
        {
          kind: "text",
          text: "So plan it backwards. Name the last bet first (“I shove the turn, about the pot”), then pick the flop bet that makes it fit. Betting the same share of the pot each time so the last one is all in is called {geometric} sizing. You don't need the formula. You need to do the subtraction before the chips go in.",
        },
        {
          kind: "compare",
          head: ["Flop bet", "Turn pot", "Left", "So the turn is"],
          rows: [
            ["$15", "$112", "$195", "1¾ pots. Too big"],
            ["$35", "$152", "$175", "A bit over the pot"],
            ["$60", "$202", "$150", "Three quarters"],
            ["$90", "$262", "$120", "Under half"],
          ],
          note: "Bet twice into the pot, once off your stack. Any row but the first gives you a turn shove that looks like a bet. The first needs all three streets.",
        },
        {
          kind: "text",
          text: "Which row you like depends on who's calling. The tens don't mind $60, so against a loose player start there. If this person gives up eights for $60 and keeps them for $35, start with $35. Both get you home.",
        },
      ],
    },
    {
      id: "people",
      title: "Who puts it there?",
      blocks: [
        {
          kind: "text",
          text: "It fits, so it's going in. There's still a choice about who does the work.\n\nYou've met the other two questions about a big hand. *Can the next card hurt me?* was “I want all of it”. *Will this person bet if I don't?* was “A check can earn more”. Being shallow makes both of them easier. With two bets left, one free card costs less, and a person who bets only has to do it twice. It doesn't answer them for you.\n\nYou'll hear “it's shallow, so trap” and “it's shallow, so just bet, bet, bet”. People argue about it, and they're each describing a different opponent.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "aces",
            title: "Aces, two and a half pots",
            start: {
              table: { spot: aces },
              question: {
                id: "why-bet",
                think: "goal",
                concepts: ["value-target"],
                kind: "choice",
                prompt: "Unknown rec, nine-high flop. Which of their hands is your $35 mainly for?",
                options: [
                  {
                    id: "pairs",
                    label: "Pocket pairs from fives to queens",
                    verdict: "best",
                    why: "They're most of what calls a re-raise and calls again here.",
                  },
                  {
                    id: "sets",
                    label: "Nines and sixes",
                    verdict: "wrong",
                    why: "Those are the ones you'd rather not meet.",
                  },
                  {
                    id: "overs",
                    label: "King-queen, so it folds",
                    verdict: "wrong",
                    why: "It has a 3% chance. Let it stay as long as it likes.",
                  },
                ],
                explain:
                  "Pairs pay. The plan's built around getting their whole stack from a hand like eights or jacks.",
              },
            },
            twists: [
              {
                id: "stabber",
                changes: "player",
                from: "start",
                say: "You've now watched this rec get checked to three times. They bet all three.",
                table: { spot: acesStabber },
                question: {
                  id: "stabber",
                  think: "choose",
                  concepts: ["slowplay", "stab"],
                  kind: "act",
                  prompt: "Same flop, first to act.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "King-queen, ace-ten and seven-high all put money in. None of them would've called much.",
                    },
                    {
                      id: "thirty-five",
                      act: "bet",
                      size: 0.43,
                      verdict: "fine",
                      why: "Still makes money from the pairs, and it's close. It lets the rest of their hands off.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "They like betting. You've taken away the only thing they wanted to do.",
                    },
                  ],
                  explain:
                    "They'll bet about half the pot with hands that were folding, and the pairs will bet too. Then you can call and let them do it again on the turn, or put it in if the turn's ugly.",
                },
                shift:
                  "The stacks still say it's all going in. The habit says who should do the work.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same seat, now it's a {station}.",
                table: { spot: acesStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "geometric"],
                  kind: "act",
                  prompt: "Same aces, same nine-high.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They'll check back a pair of eights and be grateful.",
                    },
                    {
                      id: "thirty-five",
                      act: "bet",
                      size: 0.43,
                      verdict: "fine",
                      why: "It works. They'd have paid more.",
                    },
                    {
                      id: "fifty-five",
                      act: "bet",
                      size: 0.67,
                      verdict: "best",
                      why: "Same callers as $35. The turn is then $155 into $192, and they call that as well.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Even they notice two and a half pots. Take it in two spoonfuls.",
                    },
                  ],
                  explain:
                    "They call and don't bet, so you do the betting. And since the price doesn't move them, make it a proper one.",
                },
                shift:
                  "Your hand, the pot and the plan (all of it by the turn) are what they were. You've gone back to being the one who asks.",
              },
              {
                id: "wet",
                changes: "board",
                from: "start",
                say: "The unknown rec is back. The flop is [Jh Th 8c].",
                table: { spot: acesWet },
                question: {
                  id: "wet",
                  think: "choose",
                  concepts: ["wet", "dynamic", "commitment"],
                  kind: "act",
                  prompt: "First to act with aces, no heart.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Queen-jack takes the free card, and the seven, nine, queen and heart that follow all stop the betting.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.25,
                      verdict: "wrong",
                      why: "$20 to see a card that kills your hand. They'll be glad to.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.85,
                      verdict: "best",
                      why: "Jacks, tens and every draw call now. It leaves $140 into $222 for the turn.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "fine",
                      why: "Just as good. Plenty of recs call with a pair and a draw, and you don't have to look at the turn.",
                    },
                  ],
                  explain:
                    "You're about 70% against what they called with, where it was nearly 90% on the last board. They'll pay to stay, and next street some of them won't. So get the most in while the answer's yes.",
                },
                shift:
                  "Nothing about the person changed. The board put a clock on it, so whether they'd stab stopped mattering.",
              },
            ],
            lesson:
              "The ratio told you it's all going in. The person told you who bets. The board told you how long you had.",
          },
        },
      ],
    },
    {
      id: "three-times",
      title: "The same slice, three times",
      blocks: [
        {
          kind: "text",
          text: "Two bets is a re-raised pot. In an ordinary one you usually have three streets, and one table is worth knowing. Someone made it $10, one caller, $21 in the middle. If you bet the same share of the pot on the flop, turn and river, and nobody ever raises, how big does each bet have to be to finish?",
        },
        {
          kind: "compare",
          head: ["Started with", "Each bet, three times", "Which is"],
          rows: [
            ["$80", "49% of the pot", "Half pot. Easy"],
            ["$200", "84%", "Big, every time"],
            ["$500", "131%", "More than people like to call"],
            ["$1,200", "193%", "Two pots, three times. No"],
          ],
          note: "If somebody checks a street, there are only two bets to do it in and each one's bigger.",
        },
        {
          kind: "text",
          text: "So at $80 normal bets do it for you. At $200 you can get there, but only if you start on the flop and mean it. Past that, bets alone won't. Somebody has to *raise* once, and with a monster it had better be you.",
        },
        {
          kind: "question",
          question: {
            id: "half-and-half",
            think: "predict",
            concepts: ["geometric", "spr"],
            kind: "number",
            prompt:
              "$200 each, $21 in the middle, $190 behind. You bet $10 and get called, then $20 and get called. How much is left for the river?",
            hint: "$190, less the two bets.",
            answer: 160,
            within: 0,
            unit: "$",
            explain:
              "$160, into a pot of $81. Two half-pot bets felt like getting paid, and they left four fifths of the money behind. $18, $48 and then $124 into $153 would have finished it.",
          },
        },
      ],
    },
    {
      id: "four-stacks",
      title: "A set at four stacks",
      blocks: [
        {
          kind: "text",
          text: "And here's the other end of it. You have a monster every time. What moves is how much has to go in, and so how early you have to start.\n\nThe rec on the button bets and keeps betting. You've seen three streets from them twice, once with a hand. You've also seen them call a check-raise to $100 with a king and nothing beside it.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "nines",
            title: "Second set in the big blind",
            start: {
              table: { spot: nines80 },
              question: {
                id: "nines-eighty",
                think: "choose",
                concepts: ["slowplay", "effective-stack"],
                kind: "act",
                prompt:
                  "$80 each to start. You checked, they bet $15 into $21, and they have $55 left.",
                options: [
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "One bet left and somebody who likes making it. You only lose out when they stop.",
                  },
                  {
                    id: "forty-five",
                    act: "raise",
                    to: 45,
                    verdict: "best",
                    why: "Kings and flush draws go with it, and it's all in by the turn.",
                  },
                  {
                    id: "all-in",
                    act: "allin",
                    verdict: "fine",
                    why: "The same hands call $70 as call $45, near enough.",
                  },
                ],
                explain:
                  "Three buttons, and they're within a few dollars of each other. With $80 it's hard to play a set badly, except by folding it.",
              },
            },
            twists: [
              {
                id: "two-hundred",
                changes: "depth",
                from: "start",
                say: "$200 each. They have $175 after the bet.",
                table: { spot: nines },
                question: {
                  id: "nines-two-hundred",
                  think: "choose",
                  concepts: ["geometric", "spr"],
                  kind: "act",
                  prompt: "Same $15.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "They might fire twice more. More often they check a turn, or a spade lands and turns everyone sensible.",
                    },
                    {
                      id: "forty-five",
                      act: "raise",
                      to: 45,
                      verdict: "best",
                      why: "Call, and there's $111 in the middle with $145 behind. The turn is a shove.",
                    },
                    {
                      id: "hundred",
                      act: "raise",
                      to: 115,
                      verdict: "wrong",
                      why: "You only need two more bets. Paying for them all at once loses the weak kings.",
                    },
                  ],
                  explain: "One call won't set it up any more. One ordinary raise does.",
                },
                shift:
                  "Calling was nearly as good a minute ago. Now there are two more bets to place, and waiting for them to place both costs you.",
              },
              {
                id: "five-hundred",
                changes: "depth",
                from: "start",
                say: "$500 each. $475 behind them.",
                table: { spot: nines500 },
                question: {
                  id: "nines-five-hundred",
                  think: "choose",
                  concepts: ["geometric", "deep"],
                  kind: "act",
                  prompt: "Same $15.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Then the turn pot's $51 with $475 behind. You're hoping they'll bet nine pots for you.",
                    },
                    {
                      id: "forty-five",
                      act: "raise",
                      to: 45,
                      verdict: "fine",
                      why: "It's a raise, which is most of it. It leaves $445 behind a $111 pot, so you need a full pot on the turn and another on the river. That can happen. It's a lot to ask twice.",
                    },
                    {
                      id: "ninety",
                      act: "raise",
                      to: 90,
                      verdict: "best",
                      why: "Call, and it's $201 in the middle with $400 behind. $130 on the turn, $270 on the river.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Better hands don't exist, more or less, and worse ones leave.",
                    },
                  ],
                  explain:
                    "Three bets to place, so the first one has to be bigger. A king that calls $45 mostly calls $90 too.",
                },
                shift:
                  "The only new thing is the river. You raised more on the flop so that a normal river bet would reach.",
              },
              {
                id: "twelve-hundred",
                changes: "depth",
                from: "start",
                say: "$1,200 each. $1,175 behind them.",
                table: { spot: nines1200 },
                question: {
                  id: "nines-twelve-hundred",
                  think: "choose",
                  concepts: ["geometric", "deep"],
                  kind: "act",
                  prompt: "Same $15. How much this time?",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You flopped a set 600 blinds deep and you're playing a $51 pot.",
                    },
                    {
                      id: "forty-five",
                      act: "raise",
                      to: 45,
                      verdict: "fine",
                      why: "Miles better than calling. But even after a full pot on the turn you'd need three pots on the river, so you've decided on the flop that it isn't all going in.",
                    },
                    {
                      id: "one-thirty",
                      act: "raise",
                      to: 130,
                      verdict: "best",
                      why: "$281 in the middle, $1,060 behind. $230 and $830 finish it, and neither is more than about a pot.",
                    },
                  ],
                  explain:
                    "$130 over a $15 bet looks rude. You can do it here because this one called $100 with a king and no kicker, so you know roughly how they hear it. Against somebody who'd fold a king to $130, make it $60 or $90 and accept you won't get it all. The number has to be one their worse hands say yes to.",
                },
                shift:
                  "Nothing about your hand or theirs changed from $80 to $1,200. $45, $45, $90, $130: the stack picked each number.",
              },
            ],
            lesson:
              "Look at the top pair run from the last lesson next to this one. There, more money made you do **less**. Here it makes you do more, sooner. Depth doesn't have an opinion about betting. Your hand does.",
          },
        },
        {
          kind: "text",
          text: "Here's the same set dealt out against the arena's version of this rec. Same flop, same $15 bet. The only choice is what you raise to.",
        },
        {
          kind: "compare",
          head: ["Stacks", "Call", "To $45", "To $130"],
          rows: [
            ["$80", "$56", "$61", "$60, all in"],
            ["$200", "$62", "$106", "$100"],
            ["$500", "$57", "$148", "$203"],
            ["$1,200", "$58", "$122", "$273"],
          ],
          note: "Average won from here on, with the $36 that was there. Later bets are the ones that fit.",
        },
        {
          kind: "text",
          text: "At $80 and $200 you can raise to nearly anything. At $1,200 the small raise earns less than half of what the big one does against somebody who calls like this, and the damage is done on the flop, two streets before you'd notice. Calling is worth about $58 however rich everybody is.",
        },
      ],
    },
  ],
  takeaways: [
    "Name the last bet, then pick this one so it fits.",
    "Under about three pots behind, a big hand is going in. Any sensible size gets there; a string of little ones doesn't.",
    "They bet when you check? Check. They call and don't bet? Bet.",
    "Deep with a monster, start early and start bigger. Nobody lets you catch up on the river.",
  ],
  drills: [
    {
      id: "queens-by-person",
      tags: {
        level: 1,
        players: ["maniac"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "queens",
        title: "Queens on a dull flop, three people",
        start: {
          table: { spot: queens },
          question: {
            id: "maniac",
            think: "choose",
            concepts: ["slowplay", "maniac"],
            kind: "act",
            prompt: "You re-raised the maniac and they called. $81 in the middle, $160 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They'll bet, whatever they have. That's the business model.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.45,
                verdict: "fine",
                why: "Reasonable. It lets the hopeless half of their hands go for free.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "They'd have done this for you, with worse.",
              },
            ],
            explain:
              "Two pots behind, a dry board and somebody who can't leave a check alone. Overcards cost you a little; a free $45 from seven-six more than covers it.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "The caller is a station.",
            table: { spot: queensStation },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station", "geometric"],
              kind: "act",
              prompt: "Same flop.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "It'll go check, check, and an ace will come.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.6,
                  verdict: "best",
                  why: "About $50, then a turn shove of $110 into $180.",
                },
                {
                  id: "all-in",
                  act: "allin",
                  verdict: "fine",
                  why: "A few of them really do call this with a five. In two bets, nearly all do.",
                },
              ],
              explain: "You're the only person in this pot who's going to bet. So bet.",
            },
            shift:
              "Same two pots behind. The maniac makes checking free money; the station makes it a missed payday.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Now it's a nit.",
            table: { spot: queensNit },
            question: {
              id: "nit",
              think: "read",
              concepts: ["nit", "range"],
              kind: "choice",
              prompt:
                "A nit raised, you re-raised, they called. What do they have on ten-five-three?",
              options: [
                {
                  id: "pairs",
                  label: "Tens, jacks, some nines, and ace-king",
                  verdict: "best",
                  why: "The hands too good to fold and not good enough to raise again.",
                },
                {
                  id: "any-ten",
                  label: "Any ten and a lot of draws",
                  verdict: "wrong",
                  why: "Which ten? They folded king-ten an hour ago.",
                },
                {
                  id: "monsters",
                  label: "Aces and kings, waiting",
                  verdict: "wrong",
                  why: "Those would have made a third raise. Usually. If you get check-raised, reconsider.",
                },
              ],
              explain:
                "Jacks and nines pay a bit, ace-king folds, and tens has you beaten. A smallish bet for the pairs is good, and here you do slow down if they raise. Two pots behind doesn't mean you must lose them.",
            },
            shift:
              "“It's shallow, it's going in” assumed worse hands were coming with it. A nit's calls don't include many.",
          },
        ],
        lesson: "Three people, one ratio, three different jobs.",
      },
    },
    {
      id: "kings-station",
      table: { spot: kings },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["station", "slowplay"],
          kind: "act",
          prompt: "$33 in the middle and $185 behind. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You're setting a trap for someone who's asleep in it.",
            },
            { id: "small", act: "bet", size: 0.33, verdict: "fine", why: "Called. So was $30." },
            {
              id: "pot",
              act: "bet",
              size: 0.9,
              verdict: "best",
              why: "Jacks, sixes, ace-high, they're all calling. $30 now means $93 on the turn, and $155 to go.",
            },
          ],
          explain:
            "You're 87% against a station's jacks, and only a seven is really a problem. The one thing that can go wrong is not betting.",
        },
      ],
    },
    {
      id: "jacks-nit",
      table: { spot: jacks },
      tags: {
        level: 3,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "who-pays",
          think: "read",
          concepts: ["nit", "value-target"],
          kind: "sort",
          prompt:
            "You've flopped top set. A nit raised up front, called your re-raise and checked. What do these do if you bet $50 into $75?",
          buckets: [
            { id: "stays", label: "Stays in" },
            { id: "goes", label: "Goes away" },
          ],
          items: [
            { id: "queens", label: "Q-Q", hands: "QQ", in: "stays" },
            {
              id: "tens",
              label: "T-T and 9-9",
              hands: "TT, 99",
              in: "goes",
              why: "Some peel once. Nits don't like fifties.",
            },
            { id: "ak", label: "A-K", hands: "AK", in: "goes" },
            { id: "aq", label: "A-Q suited", hands: "AQs", in: "goes" },
          ],
          explain:
            "Six combos stay and 32 leave. You own the jacks, so there's no top pair to pay you.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["elastic", "slowplay"],
          kind: "act",
          prompt: "So how do you start?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Ace-king might catch something. On this board nothing gets there to hurt you.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.27,
              verdict: "best",
              why: "$20. Tens, nines and maybe ace-king come along, and two more bets still get the rest in.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.67,
              verdict: "wrong",
              why: "It gets paid by queens, who were paying anyway.",
            },
          ],
          explain:
            "They won't bet it for you and they won't call much. When neither works well, make it cheap and let them catch a second-best hand. If they were a rec, $45 and don't look back.",
        },
      ],
    },
    {
      id: "two-equal-bets",
      table: { spot: aces },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["geometric"],
          kind: "size",
          prompt:
            "You want exactly two bets, flop and turn, each about the same share of the pot, and nothing left after. $82 in the middle, $210 behind. What's the flop bet?",
          from: 0.2,
          to: 1.6,
          bands: [
            {
              upTo: 0.4,
              verdict: "wrong",
              why: "The turn would have to be well over the pot to finish.",
            },
            {
              upTo: 0.6,
              verdict: "fine",
              why: "Smaller now and a pot-size turn. Works fine in practice.",
            },
            {
              upTo: 0.85,
              verdict: "best",
              why: "$60 makes it $202 with $150 behind. Both bets are about three-quarters of the pot.",
            },
            {
              upTo: 1.1,
              verdict: "fine",
              why: "Bigger first, smaller second. Good if they call flops and hate turns.",
            },
            {
              upTo: 1.6,
              verdict: "wrong",
              why: "That's nearly all of it now, and the turn is a formality.",
            },
          ],
          explain:
            "Try a size, add it twice to the pot, take it off the stack, and see if what's left looks like the same bet. $60: pot $202, left $150. Three-quarters both times.",
        },
      ],
    },
    {
      id: "kings-two-bets",
      table: { spot: kingsTwoBets },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          at: { street: "flop", acts: 1 },
          think: "choose",
          concepts: ["geometric", "value-target"],
          kind: "act",
          prompt: "$200 stacks. $73 in the middle, $165 behind, and they check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Two bets fit. You've just used one of them to do nothing.",
            },
            {
              id: "twenty-five",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "It leaves $140 for a $123 pot. A shove a bit over the pot, which works.",
            },
            {
              id: "fifty",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "Any ten, any pocket pair, plenty of ace-highs. And it leaves $115 for a $173 pot.",
            },
          ],
          explain:
            "At our usual depth, a re-raised pot with a big pair is this simple: one normal bet, then the rest. Say you bet $50.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["commitment", "scare-card"],
          kind: "act",
          prompt: "They call. The turn's a jack and they check. $173 in the middle, $115 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "“The jack might have helped them.” It helped ace-jack, which now pays you.",
            },
            {
              id: "forty",
              act: "bet",
              size: 0.23,
              verdict: "fine",
              why: "Called by nearly everything, and then you need them to call again on the river with a worse pair.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "best",
              why: "Two thirds of the pot. Tens, jacks and some stubborn eights call, and there's no river to go wrong.",
            },
          ],
          explain:
            "You settled this on the flop. $115 into $173 is an ordinary bet that happens to be all of it. You win more than four times in five when it's called.",
        },
      ],
    },
    {
      id: "river-price",
      table: { spot: acesSmallBets },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "their-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "You're here now, so make the best of it. If you shove $155 into $192, what share do they need to call?",
          answer: 31,
          within: 3,
          unit: "%",
          explain: "$155 to play for $502. 155 ÷ 502 is 31%.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet", "commitment"],
          kind: "act",
          prompt: "The river's a jack. First to act.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Eights and tens check behind, and you've finished the job of not getting paid.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "fine",
              why: "$85 gets a few more looks from eights. It leaves $70 in your stack that a queen would have paid.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "best",
              why: "Less than the pot. Queens and tens call, plenty of ace-jacks too, and only jacks, nines and a few others beat you.",
            },
          ],
          explain:
            "It got here awkwardly and it's still a value bet. Don't let the first mistake pick the second one.",
        },
      ],
    },
    {
      id: "checked-back",
      table: { spot: acesCheckedBack },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["slowplay", "geometric"],
          kind: "act",
          prompt:
            "You checked to see if they'd bet. They didn't. The turn's a four. $82 in the middle, $210 behind.",
          options: [
            { id: "check", act: "check", verdict: "wrong", why: "You asked once. They told you." },
            {
              id: "fifty-five",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "They look at your check and think their eights are good. Two streets are left and this needs both.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "The eights that believe you're weak still don't believe it for $210.",
            },
          ],
          explain:
            "A check that gets checked isn't a disaster. It's an answer: this person doesn't start things. $55 now leaves $155 into $192 for the river.",
        },
      ],
    },
    {
      id: "straddled-top-pair",
      table: { spot: straddledJack },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "how-many",
          think: "predict",
          concepts: ["straddle", "spr"],
          kind: "number",
          prompt:
            "Two straddles, you made it $30, one caller. There's $67 in the middle and you both have $170. What's the ratio of stack to pot?",
          answer: 2.5,
          within: 0.3,
          unit: ":1",
          explain:
            "$170 ÷ $67 is about 2.5. One raise went in, and you're playing the same depth as a re-raised pot.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["commitment", "geometric"],
          kind: "act",
          prompt: "Top pair, top kicker. The rec checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "“One raise, keep it small” is a 100-blind habit. You've got 25.",
            },
            {
              id: "forty-five",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "It leaves $125 into $157. Worse jacks and eights that call this call that.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "Two and a half pots in one go loses the eights.",
            },
          ],
          explain:
            "Nobody re-raised and it feels like an ordinary flop. The straddles did the re-raising. Two bets and it's in.",
        },
      ],
    },
    {
      id: "price-the-free-card",
      tags: { level: 1, street: "flop" },
      questions: [
        {
          id: "how-often",
          think: "predict",
          concepts: ["free-card", "out"],
          kind: "number",
          prompt:
            "A re-raised pot, $82 in the middle. You have tens on [9h 6c 2s] and they have king-queen. If you check and they check, what's the chance the turn card puts them ahead?",
          hint: "Six cards, out of the 45 neither of you has or can see.",
          answer: 13,
          within: 2,
          unit: "%",
          explain:
            "Three kings and three queens: 6 ÷ 45 is 13%. In an $82 pot that's about $11 of risk for the check. If the check gets a $45 bet out of king-queen even half the time, you're well ahead. With aces instead of tens, a king or a queen doesn't beat you at all, and the check costs next to nothing.",
        },
      ],
    },
    {
      id: "free-card-to-draw",
      tags: { level: 2, street: "flop" },
      questions: [
        {
          id: "which-check",
          think: "predict",
          concepts: ["free-card", "wet", "dynamic"],
          kind: "choice",
          prompt:
            "A re-raised pot, two pots behind, against someone who bets whenever it's checked to them. In which of these is the check worst?",
          options: [
            {
              id: "aces-dry",
              label: "[As Ac] on [Kd 7s 2c]",
              verdict: "wrong",
              why: "About the safest check there is. Kings bet and so does air.",
            },
            {
              id: "set-dry",
              label: "[7h 7c] on [Kd 7s 2c]",
              verdict: "wrong",
              why: "You're not afraid of any card.",
            },
            {
              id: "aces-wet",
              label: "[As Ac] on [Jh Th 9h]",
              verdict: "best",
              why: "No heart, and half the deck beats you or freezes the hand. When they do bet, you don't even like it.",
            },
            {
              id: "queens-dry",
              label: "[Qs Qc] on [8d 3s 3c]",
              verdict: "wrong",
              why: "An ace or king is annoying and comes about one time in six. The stab is worth more than that.",
            },
          ],
          explain:
            "Even against the right person, a trap needs a board that sits still. Otherwise you're the one it closes on.",
        },
      ],
    },
    {
      id: "can-they-fold",
      tags: { level: 1, street: "turn" },
      questions: [
        {
          id: "pick",
          think: "predict",
          concepts: ["commitment", "fold-equity"],
          kind: "choice",
          prompt:
            "You bet $40 on the flop and a rec called with $30 left behind. There's $140 in the middle. You turn a big hand. Check or bet?",
          options: [
            {
              id: "check",
              label: "Check, so they don't get away",
              verdict: "wrong",
              why: "Get away from what? They're being asked for $30 to win $170.",
            },
            {
              id: "bet",
              label: "Put the $30 in",
              verdict: "best",
              why: "They need 15%. Any pair, any draw, some ace-highs.",
            },
            {
              id: "small",
              label: "Bet $10 to keep them in",
              verdict: "wrong",
              why: "It gets called by the same hands and wins you $20 less.",
            },
          ],
          explain:
            "$30 into $140 isn't a bet anybody folds to with a reason to call. If a river bricks their draw, though, they'll fold that same $30.",
        },
      ],
    },
  ],
};

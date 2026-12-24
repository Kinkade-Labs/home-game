import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceJack, aceJackThreeWay, jackNine, nineEight } from "./spots";

const onTurn = { street: "turn", acts: 2 } as const;
const BIG_THEN_45 = {
  flop: "CO check, BTN bet 20, CO call",
  turn: { card: "3d", acts: "CO check, BTN bet 45" },
};

const aceJackNit = vary(aceJack, {
  id: "out-of-position.aj-down-nit",
  villains: {
    BTN: { type: "nit", notes: "Bet twice an hour ago and showed two pair before anyone asked." },
  },
});
const aceJackManiac = vary(aceJack, {
  id: "out-of-position.aj-down-maniac",
  villains: {
    BTN: { type: "maniac", notes: "Three bets, then turned over seven-high. Twice tonight." },
  },
});
const aceJackTen = jackNine("aj-ten-turn", "Ah Jh", BIG_THEN_45.flop, {
  turn: { card: "Ts", acts: "CO check, BTN bet 45" },
});
const kingNineTurn = jackNine("k9-turn", "Kh 9h", BIG_THEN_45.flop, { turn: BIG_THEN_45.turn });
const nutDrawTurn = jackNine("a7-turn", "As 7s", BIG_THEN_45.flop, { turn: BIG_THEN_45.turn });

const aceTenManiac: Spot = {
  id: "out-of-position.at-walk",
  stack: 300,
  hero: "HJ",
  cards: "Ac Tc",
  villains: {
    BTN: { type: "maniac", notes: "Fires at anything checked to them, and keeps firing." },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Td 6h 2s", acts: "HJ check, BTN bet 15, HJ call" },
    turn: { card: "9s", acts: "HJ check, BTN bet 40, HJ call" },
    river: { card: "Kd", acts: "HJ check, BTN bet 100" },
  },
};

const queensNit: Spot = {
  id: "out-of-position.qq-nit",
  blinds: [2, 5],
  stack: 700,
  hero: "UTG",
  cards: "Qd Qs",
  villains: {
    BTN: { type: "nit", notes: "Folds for hours. You can't remember them being caught bluffing." },
  },
  line: {
    pre: "UTG raise 20, BTN call",
    flop: { cards: "Jd 8c 4s", acts: "UTG check, BTN bet 30, UTG call" },
    turn: { card: "2h", acts: "UTG check, BTN bet 90" },
  },
};

const tensQuitter: Spot = {
  id: "out-of-position.tt-quitter",
  stack: 200,
  hero: "HJ",
  cards: "Tc Th",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["gives-up-turns"],
      notes:
        "Bets most flops. You've watched four of those reach a turn, and four times they checked.",
    },
  },
  line: { pre: "HJ raise 12, BTN call", flop: { cards: "Qs 7d 3c", acts: "HJ check, BTN bet 18" } },
};

const aceJackBothIn: Spot = {
  id: "out-of-position.aj-both-in",
  stack: 300,
  hero: "HJ",
  cards: "Ah Jh",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "Js 9s 2c", acts: "HJ check, CO bet 20, BTN call, HJ call" },
    turn: { card: "3d", acts: "HJ check, CO bet 60, BTN call" },
  },
};

export const checkCall: Lesson = {
  id: "out-of-position.check-call",
  title: "Calling from the front",
  asks: "I called the flop. They bet again. How long do I keep this up?",
  summary: "How many bets your hand can call, worked out from how many bets they have in them.",
  teaches: ["bluff-catcher", "closing-the-action"],
  needs: ["out-of-position.they-stab"],
  steps: [
    {
      id: "second-bet",
      title: "Here they come again",
      table: { spot: aceJack, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "You have [Ah Jh] this time. You checked, they bet the big one, $20, and you called. The turn's a [3d], which helped nobody. You check again. They bet again: $45.",
        },
        {
          kind: "question",
          question: {
            id: "aj-eighty",
            think: "choose",
            concepts: ["showdown-value", "pot-odds"],
            kind: "act",
            prompt: "$45 to call, $112 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "K-J, Q-J and J-T all bet like this. You have the best jack.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ahead of most of it. Ahead isn't the same as finished, so call and see.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.7,
                verdict: "fine",
                why: "Against somebody who can't fold a jack it makes more. Most people wake up when you raise a turn, though. Then the worse jacks go and the hands that beat you stay.",
              },
            ],
            explain:
              "You need 29%, and against the hands that bet twice A-J wins about seven times in ten. Two bets from this person is mostly jacks. Yours is the one with the ace.",
          },
        },
      ],
    },
    {
      id: "when-calling",
      title: "When calling is the play",
      table: { spot: aceJack, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Check-calling gets a bad name because of how people use it: they don't want to fold and they don't want to raise, so they do the thing in the middle and hope. Used on purpose, it's the right play for a particular sort of hand. One where **raising folds most of what you beat** and **folding gives up too much**.\n\nThat's A-J here, against most people. It was sevens against the $10. You're not calling to be brave. You're calling because their betting {range} is worth more to you than a raise would leave of it.",
        },
        {
          kind: "question",
          question: {
            id: "reason-or-excuse",
            think: "goal",
            concepts: ["bluff-catcher", "implied-odds"],
            kind: "sort",
            prompt: "Reasons people give for calling from first position. Which ones hold up?",
            buckets: [
              { id: "reason", label: "A reason" },
              { id: "excuse", label: "An excuse" },
            ],
            items: [
              {
                id: "worse",
                label: "“They bet worse jacks like this, and those fold to a raise”",
                in: "reason",
                why: "Names the hands and says why not to raise.",
              },
              {
                id: "see",
                label: "“Let's see what they do on the next one”",
                in: "excuse",
                why: "They'll bet or check. What will you do?",
              },
              {
                id: "quits",
                label: "“They bet once and quit, so this probably gets me to the end”",
                in: "reason",
                why: "It's about them, and you could check it.",
              },
              {
                id: "invested",
                label: "“I've already got $32 in”",
                in: "excuse",
                why: "The pot has it. You're paying for what happens from here.",
              },
              {
                id: "draw",
                label: "“Nine spades, and they pay off when I get there”",
                in: "reason",
                why: "As long as they do.",
              },
              {
                id: "honest",
                label: "“Somebody has to keep them honest”",
                in: "excuse",
                why: "It's an expensive job and it isn't yours.",
              },
            ],
            explain:
              "A real reason has the other person in it, and tells you what you'll do next. If yours would sound the same against anyone, you haven't decided yet. You've just postponed it for $45.",
          },
        },
      ],
    },
    {
      id: "what-you-kept",
      title: "Why you still have something",
      table: { spot: nineEight },
      blocks: [
        {
          kind: "text",
          text: "Your flop decision set this turn up. Against the **big** bet you folded your little pairs and ace-highs, so what reached the turn is good: jacks, strong draws, the odd nine. Top pair and the good draws can carry on.\n\nAgainst the **small** bet you raised your best hands and kept the sevens and A-Q around. So your turn hands are weaker. But so are theirs. Here's one: [9h 8h], after calling $10, now facing $30.",
        },
        {
          kind: "compare",
          head: ["On the flop you called", "Turn hands that go on", "Turn hands that stop"],
          rows: [
            ["$20", "Any good jack, the big draws", "Nines, plain {gutshot|gutshots}"],
            ["$10", "Jacks, nines, any real draw", "Sevens, ace-high"],
          ],
          note: "For a normal-sized second bet on a blank, from somebody who doesn't bet twice for fun.",
        },
        {
          kind: "question",
          question: {
            id: "nine-eight",
            think: "choose",
            concepts: ["showdown-value", "bet-sizing-tell"],
            kind: "act",
            prompt: "$30 to call, $77 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Not a big mistake. You win nearly four in ten against what bets here, though, and the price asks for 28%.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Second pair beats their draws and the hands that got here on $10 worth of courage.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "Draws and jacks call, nothing else does. You were happier when it was $30.",
              },
            ],
            explain:
              "After a small first bet, second pair is good enough for one more. If the first bet had been $20 you'd have been up against twice as many jacks, and this same nine would be a fold now.",
          },
        },
      ],
    },
    {
      id: "how-many-bets",
      title: "How many bets do they have in them?",
      table: { spot: aceJack, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Everybody bets once. It's cheap and it often works. Betting twice takes a hand or some nerve. Betting three times, for most people, takes a hand.",
        },
        {
          kind: "spectrum",
          title: "This button on J-9-2-3-4, one bet at a time",
          rows: [
            {
              label: "Bets the flop, $20",
              parts: [
                { label: "Two pair or better", share: 8, tone: "value" },
                { label: "Jacks", share: 27, tone: "accent" },
                { label: "Smaller pairs", share: 22, tone: "medium" },
                { label: "Draws", share: 22, tone: "draw" },
                { label: "Nothing much", share: 21, tone: "air" },
              ],
            },
            {
              label: "Bets again, $45",
              parts: [
                { label: "Two pair or better", share: 16, tone: "value" },
                { label: "Jacks", share: 50, tone: "accent" },
                { label: "Smaller pairs", share: 15, tone: "medium" },
                { label: "Draws and nothing", share: 19, tone: "draw" },
              ],
            },
            {
              label: "Bets a third time, $100",
              parts: [
                { label: "Two pair or better", share: 67, tone: "value" },
                { label: "Jacks", share: 27, tone: "accent" },
                { label: "Missed", share: 6, tone: "air" },
              ],
            },
          ],
          note: "Rough, for a typical {rec}. The good hands don't grow. Everything else keeps dropping out.",
        },
        {
          kind: "text",
          text: "Find A-J on each strip. On the first it's near the top. On the second it's still ahead of most. On the third it beats a few jacks and a couple of misses.\n\nSo the number of streets you can call isn't printed on your hand. It depends on when **they** stop. Against people who quit, call one more than feels comfortable: the last bet often never comes. Against people who don't start unless they mean it, call one fewer.",
        },
      ],
    },
    {
      id: "third-bet",
      title: "The third one",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "You called the $45. The river's the [4h]. You check, and they bet $100.",
        },
        {
          kind: "math",
          title: "What A-J needs",
          lines: [
            { say: "The pot if you call", sum: "257 + 100", is: 357, unit: "$" },
            { say: "So you need to win", sum: "100 / 357", is: 28, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "aj-river",
            think: "choose",
            concepts: ["bluff-catcher", "underbluff"],
            kind: "act",
            prompt: "Top pair, top kicker. $100 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Which worse hands bet three times? K-J, sometimes. Then you need missed draws, and this person checks those.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It's close. If you've seen them bet a worse jack on the river, or a miss, it's a call.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "Folds the K-J, gets called by the set. Perfectly backwards.",
              },
            ],
            explain:
              "Look at the last strip. Two thirds of it beats you. Of the jacks, some are the same A-J, and those only give you half. So you're good a bit under three times in ten, and you need 28%. It's right on the line, and what's holding it up is worse jacks betting a third time. Plenty of people check those, and check their misses too. You've seen two big bets from this person and they were top pair and a set.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I can't fold now, I've called twice”",
          text: "Your two calls were good. They were made against ranges full of worse hands. This is a third range, and it isn't. Folding here doesn't mean the calls were wrong, any more than getting off the bus means you shouldn't have got on.",
        },
      ],
    },
    {
      id: "closing",
      title: "Is anybody left behind you?",
      table: { spot: aceJackThreeWay },
      blocks: [
        {
          kind: "text",
          text: "Three-way, with [Ah Jh] again. You checked, the cutoff checked, and the **button** bet $25. It's on you, and the cutoff still gets a turn after you.\n\nHeads-up your call ends the street. That's called {closing-the-action|closing the action}, and it's one of the few nice things about being first: once they've bet, you get the last word. With somebody behind you, you don't. You can call $25 and find it's $100.",
        },
        {
          kind: "question",
          question: {
            id: "aj-three-way",
            think: "choose",
            concepts: ["closing-the-action", "multiway"],
            kind: "act",
            prompt: "$25 to call, $64 in the middle, one person still to speak.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Too tight. The cutoff already checked, so they don't have much, and the button bets after two checks with plenty.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Best jack, fair price. But you've left the cutoff a cheap look at a turn card with whatever they checked.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "best",
                why: "Two checks invited a loose bet, and worse jacks and draws pay a raise. The cutoff now needs a real hand to stay.",
              },
            ],
            explain:
              "With somebody still to act, a call lets them in cheaply or lets them raise, and you don't get to pick which. So raise your good hands, fold the weak ones, and keep the plain call for hands that don't mind company, like a flush draw. \n\nHere the risk is small, because the cutoff **checked** this wet flop when they could have bet. Always check who's still to speak before you put the money in. And if the cutoff does come back over your raise, that's a set or two pair that was waiting. Fold.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Two bets, four versions",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "second-barrel",
            title: "A-J and the $45",
            start: {
              table: { spot: aceJack, at: onTurn },
              question: {
                id: "start",
                think: "choose",
                concepts: ["showdown-value"],
                kind: "act",
                prompt: "The rec bets $20, you call. Blank turn, $45.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You beat most of the jacks they do this with.",
                  },
                  { id: "call", act: "call", verdict: "best", why: "One more, comfortably." },
                ],
                explain: "Mostly jacks, and yours is the best of them.",
              },
            },
            twists: [
              {
                id: "ten",
                changes: "board",
                from: "start",
                say: "The turn is the [Ts] instead.",
                table: { spot: aceJackTen },
                question: {
                  id: "ten",
                  think: "choose",
                  concepts: ["scare-card", "wet"],
                  kind: "act",
                  prompt: "Same $45. The board is J-T-9 with three spades.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Flushes, K-Q, Q-8, 8-7, J-T, T-9. All the bad news arrived on one card.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd need three in ten. Against what bets this card you have under two, and one more bill to come.",
                    },
                  ],
                  explain:
                    "Nearly every draw they were betting on the flop just got there. Queen-ten and ten-eight are still waiting for a straight, but each of them has picked up a pair. A-J went from the best jack to a hand with a pair in it.",
                },
                shift:
                  "The person and the price are the same. The card turned the bottom of their range into the top.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Back to the [3d]. The button's a {nit} who last bet twice with two pair.",
                table: { spot: aceJackNit, at: onTurn },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "bluff-catcher"],
                  kind: "choice",
                  prompt: "$45 again. What's your plan for the rest of the hand?",
                  options: [
                    {
                      id: "one-more",
                      label: "Call this one. Fold to any real bet on the river",
                      verdict: "best",
                      why: "K-J and Q-J are still in there for the turn. They won't be for a third bet.",
                    },
                    {
                      id: "fold",
                      label: "Fold now. A nit has bet twice",
                      verdict: "fine",
                      why: "Not silly at all. If this one never bets K-J twice, it's right.",
                    },
                    {
                      id: "both",
                      label: "Call both. A-J is the best one-pair hand I can have",
                      verdict: "wrong",
                      why: "A good pair, and it loses to nearly everything they bet three times.",
                    },
                  ],
                  explain:
                    "Against this player A-J is closer to a coin flip on the turn, and you need 29%. So call once more. The river bet, when it comes from here, is about as close to a printed answer as poker gets.",
                },
                shift:
                  "Same move on this street. The end of the plan changed: with the rec the river was close, with the nit it's a fold you've already made.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Now it's a {maniac} who has shown seven-high after three bets. Twice tonight.",
                table: { spot: aceJackManiac, at: onTurn },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "bluff-catcher"],
                  kind: "choice",
                  prompt: "Same $45. What's the plan for the rest of it?",
                  options: [
                    {
                      id: "raise",
                      label: "Raise now, before a spade comes",
                      verdict: "wrong",
                      why: "Seven-high folds. You wanted seven-high to bet again.",
                    },
                    {
                      id: "one",
                      label: "Call this one. Fold to a big bet on the river",
                      verdict: "wrong",
                      why: "That's the plan for the nit. Here you'd pay for two streets and leave before the one that pays you back.",
                    },
                    {
                      id: "both",
                      label: "Call this one, and call the river too on most cards",
                      verdict: "best",
                      why: "Their third bet is full of the draws that missed. You've seen two of them.",
                    },
                  ],
                  explain:
                    "They'll have it sometimes, and it'll look very silly, and it'll still have been a call. Decide now that you're calling the river, because it won't feel any better when it's $100.",
                },
                shift:
                  "Same call as against the nit. The reason and the river are opposite: the nit's third bet has no misses in it and this one's is mostly misses.",
              },
            ],
            lesson:
              "You never looked at your own hand for the answer. A bad card, a tight player, a wild one: each time what mattered was which hands were still betting.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Call when a raise folds everything you beat and a fold gives up too much. Not because you can't decide.",
    "Count how many bets they've got in them, then call one fewer or one more to match.",
    "The third bet is a different range from the first two. You're allowed to fold it.",
    "Check who's behind you before you call. Someone who hasn't spoken can still raise.",
  ],
  drills: [
    {
      id: "k9-second-bet",
      table: { spot: kingNineTurn },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["showdown-value", "bet-sizing-tell"],
          kind: "act",
          prompt: "You called $20 with [Kh 9h]. Blank turn, and it's $45 now.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Two big bets is mostly jacks. One call was the plan, and that was it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You win about one in five of these and need nearly three in ten, with a river bet still to face.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "To fold which jack? They've bet it twice.",
            },
          ],
          explain:
            "The flop call was fine: plenty of draws and smaller pairs were still betting. They've stopped. The nine hasn't changed but the company has.",
        },
      ],
    },
    {
      id: "stops-when",
      tags: { level: 1 },
      questions: [
        {
          id: "how-many",
          think: "predict",
          concepts: ["bluff-catcher"],
          kind: "sort",
          prompt:
            "You have a decent pair, and it isn't your best one. Against each of these, call one more bet than usual, or one fewer?",
          buckets: [
            { id: "more", label: "One more" },
            { id: "fewer", label: "One fewer" },
          ],
          items: [
            {
              id: "maniac",
              label: "The maniac",
              in: "more",
              why: "Their third bet has more nothing in it than most people's first.",
            },
            {
              id: "quitter",
              label: "Bets flops, checks turns, four out of four",
              in: "more",
              why: "The extra call usually turns out to be the last one.",
            },
            {
              id: "nit",
              label: "The nit",
              in: "fewer",
              why: "They only start when they're planning to finish.",
            },
            {
              id: "station",
              label: "A station who's suddenly betting",
              in: "fewer",
              why: "They call with everything. Betting is for the good ones.",
            },
            {
              id: "scared",
              label: "Bets big when they're ahead and checks draws",
              in: "fewer",
              why: "Then every bet you're calling is value.",
            },
            {
              id: "chaser",
              label: "Bets their draws, and keeps betting when they miss",
              in: "more",
              why: "On a river that missed, that's the person you were waiting for.",
            },
          ],
          explain:
            "It's a question about what's in their second and third bets. If it's only good hands, get out early. If it isn't, stay.",
        },
      ],
    },
    {
      id: "tens-quitter",
      table: { spot: tensQuitter },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["showdown-value"],
          kind: "act",
          prompt: "Tens on [Qs 7d 3c]. They bet $18 into $27.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "They bet most flops, and tens beat all of it that isn't a queen or better.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Four turns out of four they've checked. $18 may well be the whole bill.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "You'd fold out the sevens and get called by queens. They were about to stop anyway.",
            },
          ],
          explain:
            "The seat is expensive when there are three bets coming. Against somebody who only has one, second pair from the front is a cheap hand to play.",
        },
        {
          id: "if-they-do",
          think: "predict",
          concepts: ["read"],
          kind: "choice",
          prompt: "And if this is the time they **do** bet the turn, $45 on a blank?",
          options: [
            {
              id: "call",
              label: "Call again. They give up a lot",
              verdict: "wrong",
              why: "They do, and they just didn't.",
            },
            {
              id: "believe",
              label: "Believe it. That's a queen or better",
              verdict: "best",
              why: "Someone who usually stops has told you a lot by not stopping.",
            },
            {
              id: "raise",
              label: "Raise. They're finally bluffing",
              verdict: "wrong",
              why: "Four checks with nothing, then a bet. What's the simplest story?",
            },
          ],
          explain: "A read that says “they give up” also says what it means when they don't.",
        },
      ],
    },
    {
      id: "nut-draw-turn",
      table: { spot: nutDrawTurn },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "outs",
          think: "predict",
          concepts: ["out"],
          kind: "number",
          prompt: "[As 7s], and the turn missed you. How often does the river bring a spade?",
          hint: "Nine cards, 46 unseen.",
          answer: 20,
          within: 2,
          unit: "%",
          explain:
            "9 ÷ 46 is 19.6%. An ace is sometimes good too, against a single jack. Three more cards.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["implied-odds", "pot-odds"],
          kind: "act",
          prompt: "$45 to call, $112 in the middle, and $223 behind if you do.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "If you think they'll shut down when a spade falls, this is right.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "The price is 29%, your cards come in at 20 to 26%, and a jack will pay you something on the river.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "They've bet twice. The time to push them around was when they bet small.",
            },
          ],
          explain:
            "A little short on the straight price, made up by what you win when it lands. How much do you need? About $70 more, on average, just on the times the flush comes. There's $223 back there and they like their hand.",
        },
      ],
    },
    {
      id: "at-against-maniac",
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "at",
        title: "Ace-ten, all the way down",
        start: {
          table: { spot: aceTenManiac, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["giving-rope", "maniac"],
            kind: "act",
            prompt: "$1/$2. Top pair, top kicker on a dry flop, and the maniac bets $15 into $23.",
            options: [
              { id: "fold", act: "fold", verdict: "wrong", why: "No." },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're ahead of nearly all of it, and they're going to bet again.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "You'd stop them. That's the one thing not to do.",
              },
            ],
            explain:
              "A dry board, a hand that's rarely caught, and a person with two more bets in them.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "The turn is the [9s]. You check, and they bet $40.",
            table: { spot: aceTenManiac, at: { street: "turn", acts: 2 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["maniac", "showdown-value"],
              kind: "act",
              prompt: "$40 to call, $93 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "They bet because you checked. You knew they would.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Nothing's changed but the size of the pot. Good.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 1,
                  verdict: "wrong",
                  why: "The nine gave them some draws. It didn't give them a reason to call a raise with seven-high.",
                },
              ],
              explain: "T-9 and 8-7 got there or got close. Everything else is still just betting.",
            },
            shift: "One street on, same reason. The plan you made on the flop is doing the work.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "The river is the [Kd]. You check, and they bet $100.",
            table: { spot: aceTenManiac },
            question: {
              id: "river",
              think: "choose",
              concepts: ["maniac", "bluff-catcher"],
              kind: "act",
              prompt: "$100 to call, $233 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "The king's a nasty-looking card and they'd have bet a deuce too.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You need 30%. Kings are in there, and so are J-8, 7-5, missed spades and every other hopeful thing.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "What worse hand calls? You'd be folding out the only people paying you.",
                },
              ],
              explain:
                "You decided this on the flop, which is the only reason it's bearable. Against the usual rec the third bet is a fold. Against this person it's why you called the first two.",
            },
            shift:
              "The king changed how it feels and hardly changed what bets. They fire at every river, so an overcard isn't news.",
          },
        ],
        lesson: "Three calls, one decision. You made it when it was $15.",
      },
    },
    {
      id: "queens-nit",
      table: { spot: queensNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "left",
          think: "read",
          concepts: ["nit", "range"],
          kind: "pick",
          prompt:
            "The nit called you before the flop, bet $30, and now bets $90. Which hands do that?",
          options: [
            { id: "sets", label: "8-8 and 4-4", right: true, why: "Called for a set, got a set." },
            {
              id: "aj",
              label: "A-J",
              right: true,
              why: "Their best top pair. Some of them bet it twice.",
            },
            {
              id: "tens",
              label: "T-T",
              right: false,
              why: "Bet the flop to see where it stood. It isn't standing there for $90.",
            },
            {
              id: "qt",
              label: "Q-T suited, a gutshot",
              right: false,
              why: "They'd rather check and see.",
            },
            {
              id: "jacks",
              label: "J-J",
              right: true,
              why: "Many nits only call an early raise with it. This is the bad news.",
            },
          ],
          explain: "One hand you beat and three that you don't. Count them before you call them.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["bluff-catcher", "nit"],
          kind: "act",
          prompt: "You have queens. $90 to call, $197 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Nine combos of sets, and perhaps a few of A-J. Then there's a river bet, which A-J won't make.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "If this nit calls you with offsuit A-J too, and bets it twice, there's enough of it to call. That's two ifs.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "wrong",
              why: "A-J folds and sets re-raise. The clearest way there is to lose $290.",
            },
          ],
          explain:
            "Three ways each to have jacks, eights and fours: nine. A-J is only three if they stick to the suited ones, twelve if they don't. You need to win about three in ten, which takes at least five of them, **and** you still have to go first on the river. Queens are lovely. This is a boring fold.",
        },
        {
          id: "river-plan",
          think: "choose",
          concepts: ["nit", "underbluff"],
          kind: "choice",
          prompt: "Say you called anyway. The river's a six, you check, and they bet $200. Now?",
          options: [
            {
              id: "fold",
              label: "Fold. A-J checks this river, sets don't",
              verdict: "best",
              why: "One pair hopes for a cheap showdown. That's not what $200 is.",
            },
            {
              id: "call",
              label: "Call. I've come this far",
              verdict: "wrong",
              why: "That's the chips talking.",
            },
            {
              id: "raise",
              label: "Shove. They can fold a set of fours",
              verdict: "wrong",
              why: "They've been folding since noon so that they'd have the energy for this.",
            },
          ],
          explain: "Two bets had one pair in it. The third doesn't, from this chair.",
        },
      ],
    },
    {
      id: "two-people-in",
      table: { spot: aceJackBothIn },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["multiway", "bluff-catcher"],
          kind: "act",
          prompt:
            "Three of you saw the turn. The cutoff bets again, $60, and the button calls again. $219 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 22%. Two loose players do this with K-J and a flush draw, and you beat both.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "The best jack is ahead of these two far more often than one time in five.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "If they're both as loose as they look, it wins the most. It's also one pair for $268 into two people who've put money in twice.",
            },
          ],
          explain:
            "Two people makes you careful. It doesn't make you deaf to the price. The bettor's mostly a jack, the caller's mostly a draw, and you have the ace to go with yours. A nine would be long gone. Call, and know that a big river bet with both still in is where A-J gets off.",
        },
      ],
    },
    {
      id: "why-still-here",
      table: { spot: aceJack, at: onTurn },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "your-range",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt:
            "Forget A-J for a second. You've checked and called $20 with a whole list of hands. How does that list hold up against a second bet?",
          options: [
            {
              id: "unknown",
              label: "Hard to say. It depends what I've got this time",
              verdict: "wrong",
              why: "This time is one hand. The list is what tells you whether to be worried in general.",
            },
            {
              id: "badly",
              label: "Badly. All I've done is check and call, so I'm weak",
              verdict: "wrong",
              why: "That's how it looks to them. You kept overpairs and A-J in there.",
            },
            {
              id: "well",
              label: "Well. The weak ones folded on the flop, so it's jacks, big pairs and draws",
              verdict: "best",
              why: "You did the folding when it was $20.",
            },
          ],
          explain:
            "Folding early is what makes calling later comfortable. People who call the flop with everything get to the turn holding sevens, and then folding feels like being pushed around.",
        },
      ],
    },
    {
      id: "say-plan-queens",
      table: { spot: tensQuitter },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "plan",
          think: "choose",
          concepts: ["bluff-catcher", "out-of-position"],
          kind: "say",
          prompt:
            "Before you call the $18 with tens, say the whole plan: what you're calling to beat, what you do when the turn lands and you're first, and what you do about each answer.",
          model:
            "I'm beating sevens, threes, ace-high and air, and they bet all of that here. I check the turn, whatever it is. If they bet it, I fold, because this one doesn't bet twice without a queen. If they check behind, I'm probably good, so on a quiet river I bet small to get a call from a seven. On an ace or a king I check again.",
          points: [
            "You named worse hands that are betting now",
            "You went first on the turn, and you had a plan for the river if they checked behind",
            "You knew in advance whether you're calling a second bet",
            "The reason was about this person, not about tens",
          ],
          explain:
            "If you can say that before the $18 goes in, the turn's easy. If you can't, you weren't calling. You were putting it off.",
        },
      ],
    },
  ],
};

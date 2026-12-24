import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** The best flush draw, and a rec with $80 who's all in. */
export const flushDraw: Spot = {
  id: "our-game.at-run-it-twice",
  hero: "BTN",
  cards: "Ah Th",
  villains: {
    BB: { type: "rec", stack: 80, notes: "Said “twice?” while the chips were still moving." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7h 4c", acts: "BB check, BTN bet 15, BB allin" },
  },
};
const nines = vary(flushDraw, { id: "our-game.99-run-it-twice", cards: "9d 9s" });
const ninesLight = vary(nines, {
  id: "our-game.99-run-it-twice-light",
  villains: {
    BB: {
      type: "maniac",
      stack: 80,
      notes:
        "Third shove tonight. “We can always run it twice.” The other two were a gutshot and eight-high.",
    },
  },
});
const turnShove: Spot = {
  id: "our-game.at-turn-shove",
  hero: "BTN",
  cards: "Ah Th",
  villains: { BB: { type: "rec", stack: 95 } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7h 4c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2s", acts: "BB allin" },
  },
};

export const runItTwice: Lesson = {
  id: "our-game.run-it-twice",
  title: "Want to run it twice?",
  asks: "Does saying yes cost me anything?",
  summary: "Two boards, half the pot each, and exactly the same money on average.",
  teaches: ["run-it-twice", "variance"],
  steps: [
    {
      id: "the-call-first",
      title: "First things first",
      table: { spot: flushDraw },
      blocks: [
        {
          kind: "text",
          text: "You bet [Ah Th] on [Kh 7h 4c] and the big blind shoved their last $70. Before you've even counted it they're asking if you want to run it twice.\n\nPark that. Is it a call?",
        },
        {
          kind: "question",
          question: {
            id: "at-call",
            think: "choose",
            concepts: ["pot-odds", "flush-draw", "equity"],
            kind: "act",
            prompt: "$55 more, $106 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 34%. A flush draw with an ace that might be good has more than that.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Against sets, two pair, kings and a few worse draws you win about 43%.",
              },
            ],
            explain:
              "55 ÷ 161. Nothing about how many boards come next goes into that sum. You'd call this in a room where nobody had heard of running it twice.",
          },
        },
      ],
    },
    {
      id: "what-changes",
      title: "Now, twice?",
      table: { spot: flushDraw },
      blocks: [
        {
          kind: "text",
          text: "Running it twice means the turn and river get dealt, then dealt again from what's left. Each board pays half the pot. Say they turn over [Kd Qc].",
        },
        {
          kind: "question",
          question: {
            id: "who-gains",
            think: "predict",
            concepts: ["ev", "run-it-twice", "variance"],
            kind: "choice",
            prompt: "You're a small underdog, 46% to 54%. Who's helped by running it twice?",
            options: [
              {
                id: "favorite",
                label: "They are. More boards, more chances for the best hand to hold",
                verdict: "wrong",
                why: "They'd win more of the boards, and each one's only for half. It comes out the same.",
              },
              {
                id: "underdog",
                label: "You are. Two tries at the flush",
                verdict: "wrong",
                why: "Two tries, at half the prize each. Lovely feeling, same money.",
              },
              {
                id: "nobody",
                label: "Neither. On average the pot splits the same way, to the penny",
                verdict: "best",
                why: "Each board, seen by itself, is the same random turn and river.",
              },
            ],
            explain: "Here's the counting, every pair of boards the deck can make.",
          },
        },
        {
          kind: "compare",
          head: ["For your [Ah Th]", "Once", "Twice"],
          rows: [
            ["Win it all", "45.6%", "19.9%"],
            ["Split it", "none", "51.4%"],
            ["Lose it all", "54.4%", "28.7%"],
          ],
          note: "19.9 plus half of 51.4 is 45.6. Exactly where you started.",
        },
      ],
    },
    {
      id: "so-why",
      title: "So why do it?",
      blocks: [
        {
          kind: "text",
          text: "Look at the bottom row. You leave with nothing about half as often. The money's the same over a year and quite different over a Friday. That's {variance}, and all you're deciding is how much of it you want.",
        },
        {
          kind: "question",
          question: {
            id: "good-reasons",
            think: "goal",
            concepts: ["run-it-twice", "variance", "tilt"],
            kind: "sort",
            prompt: "Reasons people give at our table. Which ones hold up?",
            buckets: [
              { id: "good", label: "Holds up" },
              { id: "bad", label: "Doesn't" },
            ],
            items: [
              {
                id: "calm",
                label: "“Losing a whole stack makes me play badly for an hour”",
                in: "good",
              },
              {
                id: "behind",
                label: "“I'm behind, so I want two chances”",
                in: "bad",
                why: "And they get two chances to dodge you.",
              },
              {
                id: "ahead",
                label: "“I'm ahead, so once. Don't give them a second go”",
                in: "bad",
                why: "The same mistake, facing the other way.",
              },
              {
                id: "stay",
                label: "“If they lose it all they'll go home, and I like them being here”",
                in: "good",
              },
              {
                id: "faster",
                label: "“It's late and I want to see one board”",
                in: "good",
                why: "Perfectly good. It costs you nothing to say no.",
              },
              {
                id: "due",
                label: "“I always win the second one”",
                in: "bad",
                why: "They remember it differently.",
              },
            ],
            explain:
              "Anything about how you or the table will *feel* is fair, because feelings are what it changes. Anything about winning more is wrong, whichever side it comes from.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "In our app",
          text: "If the host has it on, everyone left in the pot gets ten seconds to say yes. One no, or one person looking for their glasses, and it runs once. The **first** run is the one that counts for the bounty, the nit game and streaks. The second only moves chips.",
        },
      ],
    },
    {
      id: "before",
      title: "Where it does cost people",
      blocks: [
        {
          kind: "text",
          text: "The yes is free. The trouble starts when “we can always run it twice” gets into the decision *before* it. A call that needs 34% needs 34% with one board, two boards or nine.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "offered-twice",
            title: "All in, and offering",
            start: {
              table: { spot: flushDraw },
              question: {
                id: "start",
                think: "choose",
                concepts: ["pot-odds"],
                kind: "act",
                prompt: "$55 to call, and they'd like to run it twice.",
                options: [
                  { id: "fold", act: "fold", verdict: "wrong", why: "43% against a 34% price." },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Enough. Then say yes or no as you please.",
                  },
                ],
                explain: "The call was good before they opened their mouth.",
              },
            },
            twists: [
              {
                id: "nines",
                changes: "cards",
                from: "start",
                say: "You've got [9d 9s]. Same shove, same offer.",
                table: { spot: nines },
                question: {
                  id: "nines",
                  think: "choose",
                  concepts: ["pot-odds", "bluff-catcher"],
                  kind: "act",
                  prompt: "“Twice? Come on, then it's not so bad.”",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "They have a king or better most of the time. You win about 17%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd lose $55 more slowly, with an extra board to watch it on.",
                    },
                  ],
                  explain:
                    "Twice makes a bad call *feel* like a smaller mistake. It's precisely the same size.",
                },
                shift:
                  "The offer sounded just as friendly with nines as with the draw. It wasn't an argument either time.",
              },
              {
                id: "light",
                changes: "player",
                from: "last",
                say: "Still nines. Now the shove's from somebody who's been doing this all night: “we can always run it twice.” The last two were a {gutshot} and eight-high.",
                table: { spot: ninesLight },
                question: {
                  id: "light",
                  think: "choose",
                  concepts: ["maniac", "bluff-catcher"],
                  kind: "act",
                  prompt: "Same $55.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "They've shown you what they shove. Nines beat most of that.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "About 56% against a range like that, for a 34% price.",
                    },
                  ],
                  explain:
                    "Here's the one way the second board matters. It makes some people braver, and it makes them shove worse hands. That's a read about them, and you can use it whether you run it once, twice, or not at all.",
                },
                shift:
                  "The price and your nines stayed. The offer to run it twice still means nothing. What it's *done to this person* means plenty.",
              },
            ],
            lesson: "Decide the call on one board. Then be as generous as you like.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Once or twice, the average is the same. Only the swings change.",
    "Say yes if a lost stack ruins your evening, or theirs.",
    "Never let it into the call. The price doesn't know how many boards are coming.",
    "Some people shove lighter because of it. That's worth remembering.",
  ],
  drills: [
    {
      id: "price-twice",
      tags: { level: 1 },
      questions: [
        {
          id: "same-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "They're all in for $60 into a $90 pot on the turn, and you've already agreed that you'll run it twice. What share do you need to win to call?",
          hint: "The agreement isn't in the sum.",
          answer: 29,
          within: 2,
          unit: "%",
          explain: "60 ÷ 210. The same as it was before anyone agreed to anything.",
        },
      ],
    },
    {
      id: "overpair",
      tags: { level: 2 },
      questions: [
        {
          id: "aces-lose-all",
          think: "predict",
          concepts: ["run-it-twice", "variance"],
          kind: "choice",
          prompt:
            "Black aces against [9h 8h] on [Kh 7h 2c], all in. Run once, the aces lose the whole pot 39% of the time. What about twice?",
          options: [
            {
              id: "same",
              label: "About 39%, since nothing changes",
              verdict: "wrong",
              why: "The *average* doesn't change. How often you lose the lot does.",
            },
            {
              id: "twenty",
              label: "About 20%: half as often",
              verdict: "fine",
              why: "Right idea. It falls by more than half, because they have to hit both times.",
            },
            {
              id: "fifteen",
              label: "About 15%: they need to get there on both",
              verdict: "best",
              why: "39% of 39% is about 15%, and the cards used up by the first board barely move it.",
            },
          ],
          explain:
            "The aces also win *both* only 36% of the time, down from 61% once. You've traded a lot of big wins and a lot of big losses for a heap of splits.",
        },
      ],
    },
    {
      id: "turn-shove",
      table: { spot: turnShove },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        position: "in",
        pot: "single",
        depth: "short",
      },
      questions: [
        {
          id: "at-turn",
          think: "choose",
          concepts: ["pot-odds", "out"],
          kind: "act",
          prompt: "They only called the flop. Now the deuce, and they shove $70 into $51. “Twice?”",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "37% needed. Nine hearts and maybe three aces, with one card to come, is about 30%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“I get two shots at it.” At half the pot each.",
            },
          ],
          explain:
            "The same hand called a shove on the flop, with two cards to come and a better price. On the turn you've lost a card, and no number of boards gives it back.",
        },
      ],
    },
    {
      id: "who-says-yes",
      tags: { level: 1 },
      questions: [
        {
          id: "ask-back",
          think: "goal",
          concepts: ["run-it-twice", "variance", "tilt"],
          kind: "choice",
          prompt:
            "You're all in with the best hand against the loosest player here. If they lose this stack they've said they're off home. They ask to run it twice. What's best for you?",
          options: [
            {
              id: "no",
              label: "No. You're ahead, so finish it",
              verdict: "wrong",
              why: "You don't win a penny more on average by saying no, and they're likelier to go home.",
            },
            {
              id: "yes",
              label: "Yes. It's free, and they might stay",
              verdict: "best",
              why: "Same money on this hand, and more hands with them after it.",
            },
            {
              id: "price",
              label: "Yes, if they put in another $20",
              verdict: "wrong",
              why: "It's a card game, not a car sale. Also they can't.",
            },
          ],
          explain:
            "The favorite who refuses thinks they're protecting something. On average there's nothing there to protect. The rest of the night is worth more.",
        },
      ],
    },
    {
      id: "bounty-first-run",
      tags: { level: 2 },
      questions: [
        {
          id: "first-run",
          think: "read",
          concepts: ["showdown"],
          kind: "choice",
          prompt:
            "You're on two chips for the bounty. You're all in and it's run twice: you lose the first board and win the second. What happens to your streak?",
          options: [
            {
              id: "counts",
              label: "You won part of the pot, so it's three",
              verdict: "wrong",
              why: "That would be fair for a split pot on one board. With two, only the first one's looked at.",
            },
            {
              id: "gone",
              label: "It's gone. You lost the board that counts",
              verdict: "best",
              why: "The second board moves the pot and nothing else.",
            },
            {
              id: "same",
              label: "It stays on two, since you broke even",
              verdict: "wrong",
              why: "You were dealt in and didn't win the first run. That's a reset.",
            },
          ],
          explain:
            "The one place in our game where the two boards aren't equal. If there's $25 on the streak, the first board is worth more than the second.\n\nThere's a small twist the other way round. People only pay a bounty out of what's in front of them when the hand's over. If you win the first board and the person you're all in with is broke, you're $5 short. If they win the second one, they've got chips again, and they owe you. On average that's worth about a dollar to you, and only when you're the one on two chips.",
        },
      ],
    },
    {
      id: "aces-average",
      tags: { level: 2 },
      questions: [
        {
          id: "average",
          think: "predict",
          concepts: ["ev"],
          kind: "number",
          prompt:
            "Your set is all in against a big draw. Run twice, you win both boards 43% of the time and split 46%. Run once, how often would you win?",
          hint: "A split is half a win.",
          answer: 66,
          within: 2,
          unit: "%",
          explain:
            "43 plus half of 46. You can always walk it back like that, and it'll always land on the one-board number.",
        },
      ],
    },
    {
      id: "nines-again",
      table: { spot: ninesLight },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        position: "in",
        pot: "single",
        depth: "short",
      },
      questions: [
        {
          id: "why-call",
          think: "read",
          concepts: ["maniac", "range"],
          kind: "choice",
          prompt:
            "Nines on king-seven-four, facing this person's third shove tonight. What makes it a call?",
          options: [
            {
              id: "twice",
              label: "Running it twice halves what you can lose",
              verdict: "wrong",
              why: "You can still lose all of it. It just happens less, and you win all of it less too.",
            },
            {
              id: "shoves",
              label: "What they turned over the last two times",
              verdict: "best",
              why: "A gutshot and eight-high. Nines are miles ahead of that.",
            },
            {
              id: "pair",
              label: "A pair's usually good against one person",
              verdict: "wrong",
              why: "Against the rec's shove here it wins about one in six.",
            },
          ],
          explain:
            "A read about what they shove with. Anything they say about boards afterwards is just them being sociable.",
        },
      ],
    },
    {
      id: "in-your-words",
      tags: { level: 1 },
      questions: [
        {
          id: "explain-it",
          think: "goal",
          concepts: ["run-it-twice", "variance", "ev"],
          kind: "say",
          prompt:
            "Somebody at the table insists running it twice is good for whoever's behind. Set them straight in two sentences, kindly.",
          model:
            "You get two goes at it, but each one's only for half the pot, so on average it's the same money. All that changes is how often one of us loses the whole thing.",
          points: [
            "Two chances, half the pot each",
            "The average doesn't move",
            "Fewer big wins and fewer big losses, for both of you",
          ],
          explain:
            "They'll nod and then say “yeah, but I always hit the second one”. Leave it there.",
        },
      ],
    },
  ],
};

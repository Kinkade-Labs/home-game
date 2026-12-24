import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** A raise and two callers in front, the button's turn. The commonest raised pot at our table. */
const kingJack: Spot = {
  id: "preflop.king-jack-crowd",
  stack: 300,
  hero: "BTN",
  cards: "Kc Jd",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "rec" },
    CO: {
      type: "station",
      notes: "Calls raises with anything suited, any ace, any two big cards.",
    },
    BB: { type: "whale" },
  },
  line: { pre: "UTG raise 10, HJ call, CO call" },
};
const fours = vary(kingJack, { id: "preflop.fours-crowd", cards: "4c 4d" });
const foursShort = vary(fours, { id: "preflop.fours-crowd-short", stack: 80 });
const eightSeven = vary(kingJack, { id: "preflop.eight-seven-crowd", cards: "8c 7c" });
const aceQueen = vary(kingJack, { id: "preflop.ace-queen-crowd", cards: "Ac Qc" });
const kingJackBlind = vary(kingJack, {
  id: "preflop.king-jack-crowd-blind",
  hero: "BB",
  villains: { BB: undefined, BTN: { type: "whale" } },
  line: { pre: "UTG raise 10, HJ call, CO call, BTN fold, SB fold" },
});

const kingJackFlop = vary(kingJack, {
  id: "preflop.king-jack-crowd-flop",
  line: {
    pre: "UTG raise 10, HJ call, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Kh 8h 5s", acts: "UTG check, HJ bet 25, CO raise 80" },
  },
});
const foursHand = vary(fours, {
  id: "preflop.fours-crowd-hand",
  line: {
    pre: "UTG raise 10, HJ call, CO call, BTN call, SB fold, BB fold",
    flop: {
      cards: "Kd 9s 4h",
      acts: "UTG bet 25, HJ fold, CO call, BTN raise 90, UTG call, CO fold",
    },
    turn: { card: "7c", acts: "UTG check" },
  },
});
const eightSevenMiss = vary(eightSeven, {
  id: "preflop.eight-seven-crowd-miss",
  line: {
    pre: "UTG raise 10, HJ call, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Ks 7h 2d", acts: "UTG bet 25, HJ call, CO fold" },
  },
});

const aceTenCrowd: Spot = {
  id: "preflop.ace-ten-crowd",
  stack: 250,
  hero: "BTN",
  cards: "Ah Tc",
  villains: { HJ: { type: "rec" }, CO: { type: "whale" } },
  line: { pre: "UTG raise 12, HJ call, CO call" },
};
const aceFiveCrowd: Spot = {
  id: "preflop.ace-five-crowd",
  stack: 300,
  hero: "CO",
  cards: "As 5s",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "station" },
    BTN: { type: "rec", notes: "Calls. Hasn't re-raised tonight." },
  },
  line: { pre: "UTG raise 10, HJ call" },
};
const aceFiveManiac = vary(aceFiveCrowd, {
  id: "preflop.ace-five-crowd-maniac",
  villains: { BTN: { type: "maniac", notes: "Re-raised three of the last eight raises." } },
});
const aceFiveSmall = vary(aceFiveCrowd, {
  id: "preflop.ace-five-crowd-price",
  line: { pre: "UTG raise 25, HJ call" },
});
const tensCrowd: Spot = {
  id: "preflop.tens-crowd",
  stack: 250,
  hero: "BTN",
  cards: "Td Ts",
  villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "station" } },
  line: { pre: "UTG raise 10, HJ call, CO call" },
};

export const JOIN_THE_CROWD: Lesson = {
  id: "preflop.join-the-crowd",
  title: "A raise and two callers",
  asks: "Everybody's in. Do I come along?",
  summary: "Most pretty hands win about as often as each other here. Pick by what they win with.",
  teaches: ["multiway"],
  steps: [
    {
      id: "everybody",
      title: "Well, everyone else is",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "text",
          text: "Ordinary Friday. Somebody makes it $10, two people call, and you're on the button with [Kc Jd]. $33 in the middle, $10 to join them.\n\nIt isn't good enough to {squeeze}. But it's the button, it's two face cards, and it's only $10.",
        },
        {
          kind: "question",
          question: {
            id: "king-jack-move",
            think: "choose",
            concepts: ["multiway", "domination", "cold-call"],
            kind: "act",
            prompt: "$300 each. What do you do?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The worst kind of nice hand to take into a crowd. The next screens say why.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Nearly everybody calls here. It costs a couple of dollars tonight and a lot more on the nights a king flops.",
              },
              {
                id: "raise",
                act: "raise",
                to: 60,
                verdict: "wrong",
                why: "Three people to get past, one of them a station, and the ones who stay have A-K, K-Q and pairs.",
              },
            ],
            explain:
              "This one annoys people, and it should. The price is good, the seat's the best there is, and K-J looks better than half the hands we're about to call with. So the reason has to be somewhere else.",
          },
        },
      ],
    },
    {
      id: "the-price",
      title: "Try it with the price",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "math",
          title: "Ten dollars to play for $43",
          lines: [{ say: "What the call needs", sum: "10 / (33 + 10)", is: 23, unit: "%" }],
        },
        {
          kind: "text",
          text: "23%. Now deal it out against the three people who are in, thousands of times, and see how often each of your possible hands wins.",
        },
        {
          kind: "compare",
          head: ["You have", "Wins"],
          rows: [
            ["K-J offsuit", "21%"],
            ["A-T offsuit", "21%"],
            ["A-5 suited", "22%"],
            ["8-7 suited", "23%"],
            ["4-4", "23%"],
          ],
          note: "Against a rec's raise, a rec's call and a station's call. All five cards dealt and nobody folding.",
        },
        {
          kind: "text",
          text: "They're the same hand, going by that. Two points between the best and the worst, all of them sitting right on the price. So the number that settled most of the last few lessons has nothing to say here. You need a second question.",
        },
      ],
    },
    {
      id: "winning-with",
      title: "What are you holding when you win?",
      blocks: [
        {
          kind: "text",
          text: "Take only the times each hand *wins* that pot, and look at what it's turned into by the river.",
        },
        {
          kind: "spectrum",
          title: "What the winning hand was",
          rows: [
            {
              label: "K-J offsuit",
              parts: [
                { label: "One pair", share: 29, tone: "air" },
                { label: "Two pair", share: 35, tone: "medium" },
                { label: "Better", share: 36, tone: "value" },
              ],
            },
            {
              label: "A-5 suited",
              parts: [
                { label: "One pair", share: 14, tone: "air" },
                { label: "Two pair", share: 28, tone: "medium" },
                { label: "Better", share: 58, tone: "value" },
              ],
            },
            {
              label: "8-7 suited",
              parts: [
                { label: "One pair", share: 8, tone: "air" },
                { label: "Two pair", share: 23, tone: "medium" },
                { label: "Better", share: 69, tone: "value" },
              ],
            },
            {
              label: "4-4",
              parts: [
                { label: "One pair", share: 5, tone: "air" },
                { label: "Two pair", share: 14, tone: "medium" },
                { label: "Better", share: 81, tone: "value" },
              ],
            },
          ],
          note: "Better means trips, a set, a straight, a flush or a full house. A lot of the two pairs are your pair plus one on the board.",
        },
        {
          kind: "question",
          question: {
            id: "which-can-stand-it",
            think: "predict",
            concepts: ["multiway", "implied-odds", "showdown-value"],
            kind: "choice",
            prompt:
              "Those are wins with nobody betting. Now give three opponents some chips and let them bet. Whose 21 to 23% is worth the most?",
            options: [
              {
                id: "king-jack",
                label: "K-J, because it's ahead most often on the flop",
                verdict: "wrong",
                why: "Ahead, with one pair, four ways, and somebody's about to bet $30. It'll fold some of those wins and pay off with some of the losses.",
              },
              {
                id: "same",
                label: "None of them. 22% is 22%",
                verdict: "wrong",
                why: "It is if you check it down. You've played with these people.",
              },
              {
                id: "fours",
                label: "Fours, because when they win they win with something huge",
                verdict: "best",
                why: "They're happy to see every bet. They'll add a few of their own.",
              },
            ],
            explain:
              "Hands that win big are {implied-odds|paid more than the pot} when they get there, and it's obvious when they haven't, so they lose the $10 and go home. One pair wins small pots and loses medium ones. Nobody writes that down, which is why K-J feels like it breaks even.",
          },
        },
      ],
    },
    {
      id: "the-good-flop",
      title: "The flop you'd be hoping for",
      table: { spot: kingJackFlop },
      blocks: [
        {
          kind: "text",
          text: "Say you'd called with K-J after all, and it came [Kh 8h 5s]. Top pair! The raiser checks. The rec bets $25, and the station, who doesn't raise things, makes it $80.",
        },
        {
          kind: "question",
          question: {
            id: "king-jack-top-pair",
            think: "choose",
            concepts: ["station", "domination", "multiway"],
            kind: "act",
            prompt: "$148 in the middle, $80 to you, and two people still to act behind it.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Two pair, a set or a better king. You've got about one chance in eight.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$80 now, and he isn't going to check the turn.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "The one player at the table who won't fold two pair.",
              },
            ],
            explain:
              "A clear fold, on the flop you came for. And if nobody raises, you win about $43 from people who had nothing. That's the shape of K-J in a crowd: small when it works, expensive when it nearly does.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“It's only ten dollars”",
          text: "It's ten dollars to find out if you'd like to lose eighty more. With the fours it's ten dollars, full stop. You either have a set or you don't.",
        },
      ],
    },
    {
      id: "who-comes",
      title: "So who comes along?",
      blocks: [
        {
          kind: "question",
          question: {
            id: "crowd-sort",
            think: "goal",
            concepts: ["multiway", "squeeze", "suited-connector"],
            kind: "sort",
            prompt:
              "$10, two callers, you're on the button with $300 and two quiet blinds behind you. Where does each one go?",
            buckets: [
              { id: "squeeze", label: "Raise to $60" },
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              { id: "jj", label: "J-J", in: "squeeze" },
              { id: "ak", label: "A-K", in: "squeeze" },
              { id: "66", label: "6-6", in: "call" },
              {
                id: "a4s",
                label: "A-4 suited",
                in: "call",
                why: "You're here for the best flush, and some straights. If only the ace comes, go carefully.",
              },
              { id: "98s", label: "9-8 suited", in: "call" },
              {
                id: "kjs",
                label: "K-J suited",
                in: "call",
                why: "The suit moves it. It wins 25% instead of 21, and a fifth of those are flushes.",
              },
              {
                id: "ato",
                label: "A-T offsuit",
                in: "fold",
                why: "The same trouble as K-J: top pair, and three people to worry about.",
              },
              { id: "qto", label: "Q-T offsuit", in: "fold" },
            ],
            explain:
              "Best hands raise. Pairs, suited aces and suited cards that touch come along. The offsuit pictures go, and they're the ones that hurt, because heads-up you'd have played them.",
          },
        },
        {
          kind: "text",
          text: "K-Q offsuit is the borderline one. It's right on the price with 23 to 24%, and top pair with K-Q is beaten by A-K and not much else. On the button at a passive table, call if you like. Anywhere else let it go.",
        },
      ],
    },
    {
      id: "what-it-needs",
      title: "What the call needs behind it",
      table: { spot: fours },
      blocks: [
        {
          kind: "text",
          text: "The big hands don't come often, so they have to be paid when they do. Take the fours. You flop a set 12% of the time, about one flop in eight and a half.",
        },
        {
          kind: "math",
          title: "What a set has to win",
          lines: [
            { say: "The misses you're paying for", sum: "7.5 * 10", is: 75, unit: "$" },
            { say: "Less what's already in the middle", sum: "75 - 33", is: 42, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "$42 on average, from three people. That's a bet and a call. Against one player you needed 15 times the call behind, because he might have nothing. Three opponents are likelier to have something, so it's kinder than that. We'd still like $150 behind, since some sets lose, and they lose the lot.\n\nTwo other things to check before you put the $10 in. **Who's left?** From the button it's two blinds. From the hijack it's four people, and if one's a {maniac} this isn't a $10 flop. And **can you let go?** All of this assumes that when you miss, you're done.",
        },
        {
          kind: "question",
          question: {
            id: "what-would-stop-you",
            think: "read",
            concepts: ["set-mining", "effective-stack", "cold-call"],
            kind: "pick",
            prompt: "Which of these would make you fold the fours here?",
            options: [
              {
                id: "short",
                label: "Everyone in the pot has about $70",
                right: true,
                why: "Seven times the call, and the set can't win enough.",
              },
              {
                id: "big-raise",
                label: "The raise was to $30, not $10",
                right: true,
                why: "Now there's only nine times your call behind it.",
              },
              {
                id: "maniac-blind",
                label: "A maniac in the big blind who's been raising all this dead money",
                right: true,
                why: "There's $43 lying there for him to attack.",
              },
              {
                id: "no-ace",
                label: "The raiser's a nit, so he probably has a big pair",
                right: false,
                why: "Good. That's the hand you'd like him to have when the four comes.",
              },
            ],
            explain:
              "A short stack, a bigger price, somebody behind you who raises. How strong the raiser is isn't on the list. You're not trying to be ahead of him before the flop.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Same pot, four changes",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "crowd",
            title: "$10 and two callers",
            start: {
              table: { spot: kingJack },
              question: {
                id: "start",
                think: "choose",
                concepts: ["multiway", "domination"],
                kind: "act",
                prompt: "K-J offsuit, on the button.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "It makes one pair, and one pair can't take a bet from three people.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "21% for 23, and it won't collect all of the 21.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 60,
                    verdict: "wrong",
                    why: "Not against three people, two of whom only came to call.",
                  },
                ],
                explain: "A fold on the best seat in the house.",
              },
            },
            twists: [
              {
                id: "fours",
                changes: "cards",
                from: "start",
                say: "You've got [4c 4d] instead.",
                table: { spot: fours },
                question: {
                  id: "fours",
                  think: "choose",
                  concepts: ["set-mining", "multiway"],
                  kind: "act",
                  prompt: "Same $10, same people, $300 each.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Great seat, deep enough, three customers. This is what small pairs are for.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "29 times the call behind, and three people who might have a hand when the four comes.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 60,
                      verdict: "wrong",
                      why: "One caller, a $140 pot, and a pair that's beaten by almost any flop.",
                    },
                  ],
                  explain:
                    "Two points better than K-J on paper, and much better with chips on the table.",
                },
                shift:
                  "The price and the people stayed the same. You went from a hand that's hard to play when it hits to one that plays itself.",
              },
              {
                id: "short",
                changes: "depth",
                from: "last",
                say: "Fours again, and everyone sat down with **$80**.",
                table: { spot: foursShort },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["set-mining", "effective-stack"],
                  kind: "act",
                  prompt: "$10 to call, $70 behind it.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You'd need $42 more on average, and the most any of them has left is $70.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It loses a little, not a lot. There's $33 out there already, and three of them.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "$80 into three people who've all said they like their hand. One of them does.",
                    },
                  ],
                  explain:
                    "The set still comes one time in eight and a half. It used to be worth a few hundred dollars and now it's worth about a hundred, when somebody pays.",
                },
                shift:
                  "Your chance of a set is exactly what it was. What shrank is the prize, and a small pair has nothing else going for it.",
              },
              {
                id: "ace-queen",
                changes: "cards",
                from: "start",
                say: "Back to $300. You look down at [Ac Qc].",
                table: { spot: aceQueen },
                question: {
                  id: "ace-queen",
                  think: "choose",
                  concepts: ["squeeze", "linear"],
                  kind: "act",
                  prompt: "$33 in the middle, three of them in.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "31% four ways, when a fair share is 25. You're the one with the good hand.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It plays well in a crowd, being suited. You're leaving money with people holding worse aces, though.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 60,
                      verdict: "best",
                      why: "Four times the raise and one more for each caller. K-Q and A-T pay it.",
                    },
                  ],
                  explain:
                    "On the strong list, so squeeze, as in the last lesson. Joining the crowd is for the hands just below that list.",
                },
                shift:
                  "K-J and A-Q are two cards apart and it's a fold and a raise. One gets called by better hands and the other by worse.",
              },
              {
                id: "blind",
                changes: "position",
                from: "start",
                say: "K-J offsuit once more. You're in the **big blind**, so it's $8, and nobody can raise behind you.",
                table: { spot: kingJackBlind },
                question: {
                  id: "blind",
                  think: "choose",
                  concepts: ["closing-the-action", "out-of-position", "domination"],
                  kind: "act",
                  prompt: "$33 in the middle, $8 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The price fell to 19.5% and your seat got worse. K-J needed the seat more.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Close now, if you'll really check and fold top pair when two people like the flop. Be honest.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 70,
                      verdict: "wrong",
                      why: "First to act in a huge pot with a hand A-K has crushed.",
                    },
                  ],
                  explain:
                    "8 ÷ 41 is 19.5%. That does let more hands in: K-9 suited, A-7 suited, 6-5 suited, every pair. They get there or they don't. K-J still flops a king and has to guess, and now it guesses first.",
                },
                shift:
                  "It got cheaper, you closed the betting, and K-J is still where it was. The discount goes to the hands that knew what they wanted.",
              },
            ],
            lesson:
              "In a crowd the price is nearly always good. Ask what your hand turns into when it wins, and whether anyone's got the money to pay it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "With a raise and two callers in, most hands win about as often as each other. Ask what you'll be holding when you win.",
    "Pairs, suited aces and suited cards that touch come along. K-J, A-T and Q-T offsuit stay home.",
    "You want about 15 times the call behind, and nobody after you who likes to raise.",
    "If you miss, you're done. That's why it was cheap.",
  ],
  drills: [
    {
      id: "eight-seven",
      table: { spot: eightSeven },
      tags: { level: 1, players: ["rec", "station", "whale"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["suited-connector", "multiway"],
          kind: "act",
          prompt: "Three of them in for $10, you're on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You'll rarely be offered a better flop than this one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Seven wins in ten are trips or better. Three people to pay, and you act last.",
            },
            {
              id: "raise",
              act: "raise",
              to: 60,
              verdict: "wrong",
              why: "It loses the crowd you wanted and keeps the one who has a hand.",
            },
          ],
          explain:
            "Eight-high and glad to be here. It'd be a fold against one raiser from the small blind.",
        },
      ],
    },
    {
      id: "ace-ten-off",
      table: { spot: aceTenCrowd },
      tags: { level: 1, players: ["rec", "whale"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "multiway"],
          kind: "act",
          prompt: "$12 and two calls. You've got ace-ten offsuit and the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "When the ace comes, one of three people has a better one often enough to spoil it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "An ace on the flop and nobody folding. What's your plan for the turn?",
            },
            {
              id: "raise",
              act: "raise",
              to: 72,
              verdict: "wrong",
              why: "A stranger raised first in and two people liked it. A-J and A-Q are who calls you.",
            },
          ],
          explain:
            "You've raised this hand over a limper from the same seat. There was one of him, and his good aces would have raised. Here there are three people and somebody's raised already. Make it suited and it's a call.",
        },
      ],
    },
    {
      id: "winning-hands",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-by-win",
          think: "goal",
          concepts: ["multiway", "implied-odds"],
          kind: "sort",
          prompt: "Four ways to the river. When each of these wins, what has it mostly got?",
          buckets: [
            { id: "small", label: "One pair or two pair" },
            { id: "big", label: "Trips or better" },
          ],
          items: [
            {
              id: "aqo",
              label: "A-Q offsuit",
              in: "small",
              why: "It wins more often than most, but the same way K-J does.",
            },
            { id: "22", label: "2-2", in: "big" },
            { id: "65s", label: "6-5 suited", in: "big" },
            { id: "kqo", label: "K-Q offsuit", in: "small" },
            {
              id: "77",
              label: "7-7",
              in: "big",
              why: "About seven wins in ten. Sevens unimproved rarely survive three people.",
            },
            { id: "ato", label: "A-T offsuit", in: "small" },
          ],
          explain:
            "A-Q wins often enough to raise with anyway. The others in that pile win at the same rate as the small stuff and get paid less for it.",
        },
      ],
    },
    {
      id: "same-number",
      tags: { level: 2 },
      questions: [
        {
          id: "which-call",
          think: "predict",
          concepts: ["realize-equity", "implied-odds"],
          kind: "choice",
          prompt:
            "Raise, two callers, $300 deep, you're on the button. All four of these win 21 or 22% if it's checked down. Which one do you call with?",
          options: [
            {
              id: "ato",
              label: "A-T offsuit",
              verdict: "wrong",
              why: "Two wins in three are a pair or two pair. That's a lot of nervous rivers.",
            },
            {
              id: "a3s",
              label: "A-3 suited",
              verdict: "best",
              why: "Nearly three of its wins in ten are flushes, and nobody has a bigger one.",
            },
            {
              id: "kjo",
              label: "K-J offsuit",
              verdict: "wrong",
              why: "You know this one by now.",
            },
            {
              id: "k9s",
              label: "K-9 suited",
              verdict: "fine",
              why: "Flushes too, a king high. When the pair comes it's a poor one, so it's thinner than it looks.",
            },
          ],
          explain:
            "If four hands have the same chance, take the one that's easiest to throw away when it misses and hardest to beat when it doesn't.",
        },
      ],
    },
    {
      id: "how-much-behind",
      tags: { level: 1 },
      questions: [
        {
          id: "fours-need",
          think: "predict",
          concepts: ["set-mining", "effective-stack"],
          kind: "number",
          prompt:
            "Somebody raises to $12 and two people call. You've got threes on the button. By the rule, how much would you like behind?",
          hint: "Fifteen times the call.",
          answer: 180,
          within: 20,
          unit: "$",
          explain:
            "15 × $12 is $180. With three opponents it's a bit kinder than that, so at $150 don't agonize. At $80, fold.",
        },
        {
          id: "whose-stack",
          think: "read",
          concepts: ["effective-stack"],
          kind: "choice",
          prompt:
            "You have $400. The raiser has $45 left. The two people who called him have about $350 each. Is it deep enough?",
          options: [
            {
              id: "yes",
              label: "Yes, because of the callers",
              verdict: "best",
              why: "Two people who can pay $350. The raiser's stack only limits what the raiser can lose.",
            },
            {
              id: "no",
              label: "No, the raiser's short, and it's his raise",
              verdict: "wrong",
              why: "You don't have to win it from him.",
            },
            {
              id: "mine",
              label: "Yes, because you have $400",
              verdict: "wrong",
              why: "Yours only matters as far as somebody can match it.",
            },
          ],
          explain:
            "In a crowd you measure depth person by person. Look for the one who's deep *and* pays.",
        },
      ],
    },
    {
      id: "who-is-behind",
      tags: { level: 2, players: ["rec", "station"], street: "pre", depth: "deep" },
      questions: [],
      whatIf: {
        id: "ace-five",
        title: "Ace-five suited in the cutoff",
        start: {
          table: { spot: aceFiveCrowd },
          question: {
            id: "quiet",
            think: "choose",
            concepts: ["multiway", "cold-call"],
            kind: "act",
            prompt: "$10 and a call. The button and the blinds are still to act.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "The best flush, $290 behind, and a quiet button.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "If the button joins, fine. You want people in when the spades come.",
              },
              {
                id: "raise",
                act: "raise",
                to: 50,
                verdict: "wrong",
                why: "The station calls with a better ace and you're in a $120 pot with a five.",
              },
            ],
            explain: "Everything it wants: cheap, deep, crowded, quiet.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "The button's a **maniac** who has re-raised three of the last eight raises.",
            table: { spot: aceFiveManiac },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["maniac", "squeeze"],
              kind: "act",
              prompt: "Same $10, for now.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "There's $23 of dead money in front of a man who can't leave it alone.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "You'll see the flop more often than not. You'll also pay $10 to fold a few times an evening.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 50,
                  verdict: "wrong",
                  why: "It might shut him out. It won't shut out the station, and you have ace-five.",
                },
              ],
              explain:
                "A crowd hand needs a cheap flop. Once somebody behind you sets his own prices, it isn't one.",
            },
            shift:
              "Your cards still want a crowd and the crowd's still there. What you can't count on any more is the $10.",
          },
          {
            id: "price",
            changes: "size",
            from: "start",
            say: "The quiet button's back. The raise was to **$25**, and it still got called.",
            table: { spot: aceFiveSmall },
            question: {
              id: "price",
              think: "predict",
              concepts: ["effective-stack", "implied-odds"],
              kind: "choice",
              prompt: "What's the trouble with $25?",
              options: [
                {
                  id: "pot-odds",
                  label: "The price got worse. You need a lot more than before",
                  verdict: "wrong",
                  why: "Hardly. $25 to win $53 needs 32%, and $10 to win $23 needed 30.",
                },
                {
                  id: "depth",
                  label: "There's only 11 times the call behind, so a flush can't win enough",
                  verdict: "best",
                  why: "It was 29 times at $10. Same stacks, much shallower hand.",
                },
                {
                  id: "strong",
                  label: "$25 always means aces, so your ace is no good",
                  verdict: "wrong",
                  why: "Not from someone whose usual raise is $25. And you weren't here for the ace.",
                },
              ],
              explain:
                "A big raise makes everybody short. Hands that need a payday go first, so fold this, and keep the big pairs and A-K that are happy to play for $300 now.",
            },
            shift:
              "The price you're getting barely changed. How many times it fits into the stacks went from 29 to 11.",
          },
        ],
        lesson:
          "Before you join in, three looks: at your cards, at what's behind the call, and at who's behind *you*.",
      },
    },
    {
      id: "tens-dont-join",
      table: { spot: tensCrowd },
      tags: { level: 2, players: ["rec", "station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["squeeze", "multiway"],
          kind: "act",
          prompt: "$10, two callers, $250 each. You've got tens on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "They win a third of these pots, four ways, without any help from you.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Not terrible: you're last, and a ten pays for everything. You'll hate two flops in three, though.",
            },
            {
              id: "raise",
              act: "raise",
              to: 60,
              verdict: "best",
              why: "Ahead of all three right now. Make it expensive to find an overcard.",
            },
          ],
          explain:
            "Pairs change jobs somewhere around nines. Below that they come along to hit a set. Tens are already the best hand, and every extra person makes that less likely to last.",
        },
      ],
    },
    {
      id: "eight-seven-second-pair",
      table: { spot: eightSevenMiss },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["multiway", "fold-equity"],
          kind: "act",
          prompt: "You called with the eight-seven. The raiser bets $25 and one player calls.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Second pair, and two people like this flop more than you do.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Five cards help, and one of the two may already be past them.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "Bluffing a raiser *and* a caller, on a board with a king on it.",
            },
          ],
          explain:
            "This is the other half of the bargain. You paid $10 for a chance at something big, a pair of sevens isn't it, and the next $25 is how a cheap hand gets expensive.",
        },
      ],
    },
    {
      id: "fours-get-there",
      table: { spot: foursHand },
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          at: { street: "flop", acts: 3 },
          think: "choose",
          concepts: ["set", "value-bet", "multiway"],
          kind: "act",
          prompt: "There it is. The raiser bets $25 and the station calls. $93 in the middle.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Sneaky and slow. $93 is out there and you've got $290. It needs a push to go in by the river.",
            },
            {
              id: "small",
              act: "raise",
              to: 55,
              verdict: "fine",
              why: "They both come along, which is nice. The river bet ends up bigger than it needed to be.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "best",
              why: "The raiser has a king or better, and people don't fold those on a board this dry.",
            },
          ],
          explain:
            "You don't get many of these, so get paid for the ones you do. A raise now leaves about one pot-sized bet for later.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["value-bet", "commitment"],
          kind: "act",
          prompt:
            "You made it $90 and the raiser called. The turn's a [7c] and he checks. $200 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "He called $65 more with a king. He's got at least one more call in him.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "It leaves about $75 for the river, and nobody folds a king for that.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Less than the pot, and nobody re-reads their aces for less than the pot.",
            },
          ],
          explain:
            "$10 before the flop, and now you're playing for $300. That's what the seven misses were for.",
        },
      ],
    },
    {
      id: "say-the-plan",
      tags: { level: 2, players: ["rec"] },
      questions: [
        {
          id: "say-it",
          think: "goal",
          concepts: ["multiway", "domination"],
          kind: "say",
          prompt:
            "Raise, call, call, and a friend on the button calls with Q-J offsuit. “I was getting great odds.” Tell them what you'd have thought about.",
          model:
            "The odds are fine for everybody. I'd ask what Q-J looks like when it wins: mostly one pair or two pair, in a small pot, with three people who could have it beaten. I'd rather have sixes or 8-7 suited, because I know straight away if I've got there, and then I get paid.",
          points: [
            "You agreed the price was good",
            "You said what Q-J wins with",
            "You named a hand you'd rather have, and why",
          ],
          explain: "Be nice about it. Q-J will win the next one.",
        },
      ],
    },
  ],
};

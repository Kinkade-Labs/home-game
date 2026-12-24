import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { setRaised, topPair, topPairNit, topPairRaised } from "./spots";

const ninesOnKing: Spot = {
  id: "think.99-king-high",
  hero: "BTN",
  cards: "9s 9c",
  villains: { CO: { type: "nit", notes: "Has raised twice in two hours. Showed queens once." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 7s 4h", acts: "CO check" },
  },
};

const sevenFour: Spot = {
  id: "think.74-utg",
  hero: "UTG",
  cards: "7d 4c",
  villains: { BTN: { type: "maniac" }, BB: { type: "station" } },
  line: { pre: "" },
};

const setOfFives: Spot = {
  id: "think.55-whale",
  hero: "CO",
  cards: "5c 5h",
  stack: 300,
  villains: {
    BB: {
      type: "whale",
      notes: "Has played nine of the last twelve hands and paid off two rivers.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Js 9s 5d", acts: "BB check" },
  },
};

const queens: Spot = {
  id: "think.qq-under-ace",
  hero: "HJ",
  cards: "Qh Qc",
  villains: { BTN: { type: "nit", notes: "Calls raises, folds flops. Bets when they have it." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Ad 8s 4c", acts: "HJ check, BTN bet 15" },
  },
};

const aceQueenSeven: Spot = {
  id: "think.aq-three-streets",
  hero: "CO",
  cards: "Ah Qh",
  villains: {
    BB: { type: "rec", notes: "Paid off a river an hour ago with top pair and a bad kicker." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qc 7d 4s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "9s", acts: "BB check, CO bet 35, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;
const onTurn = { street: "turn", acts: 1 } as const;

const kingTenBlind: Spot = {
  id: "think.kt-say-it",
  hero: "BTN",
  cards: "Kd Ts",
  villains: { BB: { type: "station", notes: "Hasn't folded a pair since you sat down." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 6h 2s", acts: "BB check" },
  },
};

export const FOUR_QUESTIONS: Lesson = {
  id: "think.four-questions",
  title: "Four questions, every time",
  asks: "It's on me. What do I think about first?",
  summary: "What can they have, what do I want, what happens if, so what's my play.",
  teaches: ["range", "value-bet", "bluff", "in-position"],
  steps: [
    {
      id: "first-thought",
      title: "You've got about ten seconds",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, two hundred each. You make it $10 on the button with [Ks Js] and the big blind comes along. They check the flop.\n\nTop pair, a decent {kicker}, and you're {in-position|in position}: on every street from here you'll see what they do before you have to do anything. Everybody's looking at you.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["value-bet"],
            kind: "act",
            prompt: "$21 in the middle. What do you do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They've checked to you with a pile of hands that would call. Nobody else is going to put that money in.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It gets called. So would twice as much.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "Worse jacks, eights and nines all pay this.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$190 to win $21. The hands that call are the ones you didn't want to see.",
              },
            ],
            explain:
              "You bet, and you probably didn't need us for that. Nearly everyone who's ever held this hand bets it.\n\nThe difference between players is the sentence they'd say if you asked them why. So let's ask two of them.",
          },
        },
      ],
    },
    {
      id: "two-reasons",
      title: "Same $14, two reasons",
      table: { spot: topPairRaised },
      blocks: [
        {
          kind: "text",
          text: "One player says: “I've got top pair. You bet top pair.”\n\nThe other says: “They call ten bucks from there with anything pretty. So they've got worse jacks, a lot of eights, the odd ten-nine. That's who I'm betting for.”\n\nSame cards, same $14, and so far they've played it equally well. Then the big blind makes it $45.",
        },
        {
          kind: "question",
          question: {
            id: "who-knows",
            think: "read",
            concepts: ["range"],
            kind: "choice",
            prompt: "Which of those two has something to work with now?",
            options: [
              {
                id: "first",
                label: "The first one. Top pair is still top pair",
                verdict: "wrong",
                why: "It is, and that's all he's got. Nothing in his reason mentions the other person, so nothing in it can react to what they just did.",
              },
              {
                id: "second",
                label: "The second one. The raise crosses hands off a list",
                verdict: "best",
                why: "You can only cross things off a list if you made one.",
              },
              {
                id: "neither",
                label: "Neither. A raise means starting from scratch",
                verdict: "wrong",
                why: "The raise is new. The big blind isn't. They still only have hands that called $10 and checked this flop.",
              },
            ],
            explain:
              "Run the list again. Eights call $14; they don't make it $45. Ten-nine calls, mostly. What raises here, from someone who's come to play and calls a lot, is jack-eight, pocket eights, pocket threes and now and then ace-jack.\n\nEvery one of those has you beat. The first player will work that out too, in the car.",
          },
        },
      ],
    },
    {
      id: "the-four",
      title: "The four questions",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "Go back to the flop, before the bet. This is everything the second player did, at normal speed.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "They called from the big blind, so there's a lot: any jack, any eight, tens and nines, ten-nine, and a heap of high cards that missed. Aces, kings and queens would mostly have re-raised.",
            },
            { think: "goal", text: "Get paid by the worse jacks and the eights." },
            {
              think: "predict",
              text: "Check: a {free-card} for them, no money for me. Bet $14: jacks, eights and pairs call, the misses fold. Bet $190: only the hands that beat me call.",
            },
            {
              think: "choose",
              text: "$14. If they raise, the list changes, and I go back to the top.",
            },
          ],
        },
        {
          kind: "text",
          text: "The order matters, because each answer is made out of the one before. You can't say what a bet is for until you know who might call it. You can't predict what they'll do with hands you haven't thought of. And if you can't predict anything, the fourth answer is a mood.\n\nBetting so that worse hands call is a {value-bet}. Betting so that better hands fold is a {bluff}. Notice that neither one is a fact about your cards.",
        },
      ],
    },
    {
      id: "their-list",
      title: "Who's actually out there?",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "All the hands they can have is their {range}. Here's a good part of this one. Put each group where it goes when you bet $14.",
        },
        {
          kind: "question",
          question: {
            id: "sort-callers",
            think: "read",
            concepts: ["range", "value-bet"],
            kind: "sort",
            prompt: "You bet $14 into $21. What does each group do for you?",
            buckets: [
              { id: "pays", label: "Worse, and calls" },
              { id: "folds", label: "Folds" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              { id: "jacks", label: "Q-J, J-T, J-9", hands: "QJ, JT, J9", in: "pays" },
              {
                id: "eights",
                label: "Eights: A-8, K-8, T-8, 9-8, 8-7",
                hands: "A8, K8, T8, 98, 87",
                in: "pays",
                why: "Middle pair, one bet, first street. Someone who came to play wants to see another card.",
              },
              { id: "pairs", label: "T-T and 9-9", hands: "TT, 99", in: "pays" },
              {
                id: "ten-nine",
                label: "T-9",
                hands: "T9",
                in: "pays",
                why: "Nine-ten-jack with the eight: any queen or seven makes a straight. It's going nowhere.",
              },
              {
                id: "missed",
                label: "K-Q, K-T, Q-T",
                hands: "KQ, KT, QT",
                in: "folds",
                why: "Mostly. Some people peel one with two big cards.",
              },
              { id: "better-jack", label: "A-J", hands: "AJ", in: "beats" },
              { id: "big", label: "J-8, 8-8, 3-3", hands: "J8, 88, 33", in: "beats" },
            ],
            explain:
              "The numbers are how many ways each group can still be dealt. 109 of these pay you and 20 beat you, so the bet does very well when it's called.\n\nNobody counts that at the table. “Loads of eights, plenty of worse jacks, a few that beat me” is the same answer, and it takes three seconds.",
          },
        },
      ],
    },
    {
      id: "backwards",
      title: "The same hand, backwards",
      blocks: [
        {
          kind: "text",
          text: "“I've got top pair. So I bet. So… they've probably got worse?”\n\nThat's the four questions in reverse. The play came first, and the read got hired afterwards to agree with it. On our flop it gets away with it. The trouble is that it sounds exactly the same on the hand where it costs you two hundred dollars.\n\nThe other way to go wrong is to do three questions well and jump one.",
        },
        {
          kind: "question",
          question: {
            id: "which-skipped",
            think: "predict",
            concepts: ["value-bet"],
            kind: "choice",
            prompt:
              "A friend has Q-J on a queen-high board, river, $70 in the middle. “They called twice, so it's a worse queen, a middle pair or a draw that missed. I want the queens and the pairs to pay me. So I'm all in for $160.”\n\nWhich question did he skip?",
            options: [
              {
                id: "read",
                label: "What can they have?",
                verdict: "wrong",
                why: "He did that one nicely. Three groups, and they fit two calls.",
              },
              {
                id: "goal",
                label: "What am I trying to do?",
                verdict: "wrong",
                why: "He said it: get called by worse queens and pairs.",
              },
              {
                id: "predict",
                label: "What happens if I do each thing?",
                verdict: "best",
                why: "He never asked what a middle pair does when it sees $160.",
              },
              {
                id: "choose",
                label: "So what's my play?",
                verdict: "wrong",
                why: "He has a play. That's the one question nobody ever skips.",
              },
            ],
            explain:
              "Ask what each group does with $160 in front of it. The missed draws fold, the pairs fold, most of the worse queens fold, and the hands that call are the ones he left off the list. The same thinking with $45 is a good bet.\n\nWhen you're short on time, do the first question faster. This one is the one people drop.",
          },
        },
      ],
    },
    {
      id: "about-them",
      title: "Would it change if they changed seats?",
      blocks: [
        {
          kind: "text",
          text: "There's a kind of thought that sounds clever and doesn't help. “Is this board better for my range or theirs?” “Am I balanced here?”\n\nTry a test on it: put a different person in the seat. Is the answer the same against your quietest friend and against your wildest? Then it can't be the reason you play them differently, and you should be playing them very differently.",
        },
        {
          kind: "question",
          question: {
            id: "about-them",
            think: "read",
            concepts: ["range", "gto"],
            kind: "pick",
            prompt:
              "Somebody new sits down in the big blind. Which of these questions get a new answer?",
            options: [
              { id: "fold-eight", label: "Would they fold an eight for $14?", right: true },
              { id: "if-check", label: "If I check, do they bet?", right: true },
              {
                id: "top-of-mine",
                label: "Is my hand near the top of what I'd have here?",
                right: false,
                why: "That's the same whoever's watching.",
              },
              { id: "raise-light", label: "Do they raise with one pair?", right: true },
              {
                id: "balanced",
                label: "Do I bet enough other hands this way?",
                right: false,
                why: "That matters to someone who's keeping track. Look round the table and find that person.",
              },
            ],
            explain:
              "The useful ones have a “they” in them.\n\nA solver never asks who's in the seat. It assumes somebody who punishes every mistake, and plays so there's nothing to punish. That's {gto|GTO}, and it's a decent fallback against a stranger who clearly knows what they're doing. At our table you know people. Use it.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "kj",
            title: "King-jack on jack-high",
            start: {
              table: { spot: topPair },
              question: {
                id: "biggest-caller",
                think: "read",
                concepts: ["range"],
                kind: "choice",
                prompt:
                  "Same {rec}, same flop. You bet $14 and they call. What's the biggest group in there?",
                options: [
                  {
                    id: "jacks",
                    label: "Worse jacks",
                    verdict: "wrong",
                    why: "There are 24 of those: one jack's on the board and one's in your hand.",
                  },
                  {
                    id: "eights",
                    label: "Eights",
                    verdict: "best",
                    why: "57 of them. Three eights are still loose and people like them with anything.",
                  },
                  {
                    id: "sets",
                    label: "Eight-eight and three-three",
                    verdict: "wrong",
                    why: "Six, and most of those raise.",
                  },
                ],
                explain:
                  "The commonest caller is somebody with an eight who'd like to see what happens. Hold on to that list, because it's about to change twice.",
              },
            },
            twists: [
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Same cards, same flop. Now the big blind is a {nit}: forty minutes of folding, then this call.",
                table: { spot: topPairNit },
                question: {
                  id: "nit-plan",
                  think: "predict",
                  concepts: ["range", "nit", "value-bet"],
                  kind: "choice",
                  prompt: "They check. What's the plan for the hand?",
                  options: [
                    {
                      id: "three",
                      label: "Bet now, bet the turn, bet the river",
                      verdict: "wrong",
                      why: "Write down the worse hands a nit calls three times with. Take your time.",
                    },
                    {
                      id: "one-or-two",
                      label: "Bet now, bet again at most once",
                      verdict: "best",
                      why: "Tens, nines, Q-J and a good eight can stand one bet. Fewer stand two.",
                    },
                    {
                      id: "none",
                      label: "Check it to the river",
                      verdict: "wrong",
                      why: "Nits call flops with pairs too. There's a bet to be won here.",
                    },
                  ],
                  explain:
                    "They folded the junk before the flop: no K-8, no 8-7 offsuit, no J-9 offsuit. So the list is short and it's better than the rec's. The $14 still finds worse hands. A third bet mostly finds the ones that beat you.",
                },
                shift:
                  "Your hand and the first bet stayed the same. Question one got a shorter answer, so the plan got shorter too.",
              },
              {
                id: "raised",
                changes: "action",
                from: "start",
                say: "The rec's back. You bet $14 and they make it $45.",
                table: { spot: topPairRaised },
                question: {
                  id: "raised-move",
                  think: "choose",
                  concepts: ["range"],
                  kind: "act",
                  prompt: "$31 to call, $80 in the middle. Your move.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Sets, jack-eight and ace-jack raise here. You beat none of them.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need to win about 28% of the time. Against the hands that raise you've got about 10%, and there are two more bets coming.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Now they fold whatever you were beating and call with everything else.",
                    },
                  ],
                  explain:
                    "Two pair and sets raise here from most recs; worse jacks and eights call. For a call to be right, they'd have to raise ten-nine and queen-jack a good part of the time as well. Some people do. You'd want to have seen it.",
                },
                shift:
                  "Your cards didn't get worse. The eights and the queen-jacks left the list, and they were the reason you were betting.",
              },
              {
                id: "threes",
                changes: "cards",
                from: "last",
                say: "Same raise to $45. This time you're holding [3s 3c].",
                table: { spot: setRaised },
                question: {
                  id: "threes-move",
                  think: "choose",
                  concepts: ["range", "value-bet"],
                  kind: "act",
                  prompt: "$31 to call, $80 in the middle, about $145 behind that.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Pocket eights are the only likely hand ahead of you, and there are three ways to have them.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It hides your hand. It also lets a nine or a ten land and scare them off the rest of their money.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.5,
                      verdict: "best",
                      why: "Jack-eight and ace-jack both like their hands. Let them keep liking them, for more.",
                    },
                  ],
                  explain:
                    "They have exactly what they had a minute ago: jack-eight, ace-jack, the odd set. With king-jack that was a wall. With threes it's a queue.",
                },
                shift:
                  "Question one didn't move at all. Question two flipped, and that was enough to turn a fold into a raise.",
              },
            ],
            lesson:
              "The player changed how long the **list** was. The raise changed what was **on** it. The new cards changed what you **wanted** from it. Knowing which question moved is most of the work.",
          },
        },
      ],
    },
    {
      id: "no-meeting",
      title: "Some hands don't need a meeting",
      blocks: [
        {
          kind: "text",
          text: "Seven-four offsuit, first to act. You're not going to consider their range. You're going to fold and go back to your drink.\n\nThe questions are for spots where you can feel yourself reaching for chips, or for the muck, and couldn't say why. At first they'll take the whole ten seconds. After a few weeks “lots of eights, want a call, fourteen” is one thought.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "When you're out of time",
          text: "Say the first and third out loud in your head: “They've got ___, and if I bet they ___.” If you can fill in both blanks, you're ahead of most of the table.",
        },
      ],
    },
  ],
  takeaways: [
    "What can they have? What do I want? What happens if I do each thing? So what's my play?",
    "If your reason would be the same against anyone, it isn't a reason yet.",
    "When the action changes, go back to question one.",
  ],
  drills: [
    {
      id: "which-question",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-thoughts",
          think: "read",
          concepts: ["range"],
          kind: "sort",
          prompt: "Eight things people think at the table. Which question is each one answering?",
          buckets: [
            { id: "read", label: "What can they have?" },
            { id: "goal", label: "What do I want?" },
            { id: "predict", label: "What happens if?" },
            { id: "choose", label: "My play" },
          ],
          items: [
            { id: "limped", label: "“They limped, so no big pairs.”", in: "read" },
            { id: "worse-aces", label: "“I'd love a worse ace to call.”", in: "goal" },
            { id: "sixty", label: "“For $60 they let the eights go.”", in: "predict" },
            { id: "check-fold", label: "“Check, and fold if it's big.”", in: "choose" },
            { id: "cheap", label: "“I just want to turn these over for free.”", in: "goal" },
            {
              id: "raised-turn",
              label: "“A raise on that card is a straight.”",
              in: "read",
              why: "It sounds like a prediction, but the raise has already happened. This is what it means.",
            },
            { id: "they-stab", label: "“If I check, they'll bet.”", in: "predict" },
            { id: "forty", label: "“Forty.”", in: "choose" },
          ],
          explain:
            "Reads are about what's already happened. Predictions are about what hasn't. People mix those two up more than any others, and it's how “they'd fold” turns into “they folded”.",
        },
      ],
    },
    {
      id: "nines-find-out",
      table: { spot: ninesOnKing },
      tags: {
        level: 1,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "skipped",
          think: "goal",
          concepts: ["value-bet", "bluff"],
          kind: "choice",
          prompt:
            "You've got nines. The nit raised, you called, and now they check. A friend whispers: “They've got a pair or two big cards. If you bet, the big cards fold and the kings call. So bet $15.”\n\nWhat's missing?",
          options: [
            {
              id: "read",
              label: "What they can have",
              verdict: "wrong",
              why: "It's a bit thin, but it's there: pairs and big cards.",
            },
            {
              id: "goal",
              label: "What the bet is for",
              verdict: "best",
              why: "Big cards fold, kings call. Neither of those was the point.",
            },
            {
              id: "predict",
              label: "What they'll do about it",
              verdict: "wrong",
              why: "He's done that, and he's right. He just didn't listen to the answer.",
            },
          ],
          explain:
            "His own prediction argues against his bet. You beat A-Q already, and a king was never folding. To bet, you'd want a reason like “tens and jacks fold” or “eights call”, and with a nit you'd be hoping. Checking is fine here.",
        },
      ],
    },
    {
      id: "seven-four",
      table: { spot: sevenFour },
      tags: { level: 1, street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "First to act, five people behind you, one of whom raises for fun.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Next hand." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's only $2 until the maniac makes it $14, which won't take long.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "There's a station in the big blind. Nobody's folding for your story.",
            },
          ],
          explain:
            "Two seconds. The four questions are for decisions, and this isn't one. Being quick here is how you've got energy for the hand that matters.",
        },
      ],
    },
    {
      id: "about-you-or-them",
      tags: { level: 1 },
      questions: [
        {
          id: "odd-one-out",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt: "Four thoughts on a river. Which one is no help in deciding what to do?",
          options: [
            {
              id: "bluffed",
              label: "“They've shown one bluff tonight, and it was small.”",
              verdict: "wrong",
              why: "Useful. That's about what this bet can be.",
            },
            {
              id: "deserve",
              label: "“I've had this pair since the flop.”",
              verdict: "best",
              why: "True, and it doesn't touch what they've got. The pair isn't earning seniority.",
            },
            {
              id: "draw",
              label: "“The diamonds missed.”",
              verdict: "wrong",
              why: "Useful. It says there are missed draws in there.",
            },
            {
              id: "price",
              label: "“It's $30 to win $90.”",
              verdict: "wrong",
              why: "Useful. It tells you how often you have to be right.",
            },
          ],
          explain:
            "Money and time you've already put in aren't one of the four questions. Neither is how nice the hand looked on the flop.",
        },
      ],
    },
    {
      id: "fives-and-a-whale",
      table: { spot: setOfFives },
      tags: {
        level: 1,
        players: ["whale"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-calls",
          think: "read",
          concepts: ["range", "whale"],
          kind: "pick",
          prompt:
            "The {whale} checks. Which of these are in their hand often enough to care about?",
          options: [
            { id: "jack", label: "Any jack", right: true },
            { id: "spades", label: "Two spades", right: true },
            {
              id: "nine",
              label: "[9h 2h]",
              right: true,
              why: "Suited, and it hit. That's a hand.",
            },
            {
              id: "aces",
              label: "Pocket aces",
              right: false,
              why: "Even a whale usually re-raises aces.",
            },
            { id: "ten-eight", label: "T-8 or Q-T", right: true },
          ],
          explain:
            "Nearly everything connects with this board, and they were playing nearly everything. Almost none of it has you beat.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet", "whale"],
          kind: "act",
          prompt: "$21 in the middle, $290 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You're setting a trap for somebody who was walking towards you anyway.",
            },
            { id: "small", act: "bet", size: 0.33, verdict: "fine", why: "Called, and cheap." },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Jacks, nines, spades and straight draws all call this, and the pot has to grow if you want the $290.",
            },
          ],
          explain:
            "Read: everything. Goal: all of it, please. What happens: they call $7 and they call $21. So $21. The first three answers were so clear that the fourth did itself.",
        },
      ],
    },
    {
      id: "queens-ace-high",
      table: { spot: queens },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-bets",
          think: "read",
          concepts: ["range", "nit"],
          kind: "choice",
          prompt:
            "You raised queens, the nit called behind you, and an ace came. You check, they bet $15. Mostly what?",
          options: [
            {
              id: "nothing",
              label: "K-Q or a pair of sevens, taking a shot",
              verdict: "wrong",
              why: "Plenty of people would. “Bets when they have it” is what you've seen from this one.",
            },
            {
              id: "testing",
              label: "Tens or jacks, seeing if you have the ace",
              verdict: "wrong",
              why: "A nit with jacks on this flop is hoping it gets checked again.",
            },
            {
              id: "aces",
              label: "An ace, or eights or fours",
              verdict: "best",
              why: "Those are the hands that called and then found something to bet.",
            },
          ],
          explain:
            "They call raises with A-K, A-Q, A-J and pairs. The ace on the flop hit the first lot and shut the second lot up.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "$15 to call, $38 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A nit bet into you on an ace. Give them the $23 and keep the rest.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd need to be good about three times in ten, and then again on the turn when they bet more.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "wrong",
              why: "What folds? Not the aces.",
            },
          ],
          explain:
            "Queens looked lovely two minutes ago. Against someone who bets whenever it's checked to them this is an easy call; it's the person that makes it a fold.",
        },
      ],
    },
    {
      id: "aq-three-bets",
      tags: { level: 2, players: ["rec"], position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "aq",
        title: "Ace-queen, flop to river",
        start: {
          table: { spot: aceQueenSeven, at: onFlop },
          question: {
            id: "flop",
            think: "goal",
            concepts: ["value-bet"],
            kind: "choice",
            prompt: "Top pair, top kicker, and the rec checks. You're about to bet. For whom?",
            options: [
              {
                id: "worse",
                label: "K-Q, Q-J, Q-T, sevens, pocket nines",
                verdict: "best",
                why: "All worse, all calling.",
              },
              {
                id: "draws",
                label: "Straight draws, before they get there",
                verdict: "wrong",
                why: "There's 6-5 and not much else. This board is about as dry as they come.",
              },
              {
                id: "folds",
                label: "Everyone. Let's win it now",
                verdict: "wrong",
                why: "What folds is what you were beating. That's $21, and you could have had a lot more.",
              },
            ],
            explain: "Queens, sevens and middle pairs. Keep that list; you'll need it twice more.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "last",
            say: "You bet $14, they call. The turn is the [9s] and they check again.",
            table: { spot: aceQueenSeven, at: onTurn },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "$49 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Nothing's gone wrong. The queens are still there and still calling.",
                },
                { id: "small", act: "bet", size: 0.33, verdict: "fine", why: "Called, and light." },
                {
                  id: "big",
                  act: "bet",
                  size: 0.7,
                  verdict: "best",
                  why: "Worse queens call it, and so do a nine and a new straight draw.",
                },
              ],
              explain:
                "Q-9 and pocket nines got there. That's nine hands. K-Q, Q-J and Q-T are twenty-four, and they haven't gone anywhere.",
            },
            shift:
              "One more card, and the same list with a few sevens starting to wobble. When the list holds, so does the plan.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "They call $35. The river is the [2h]. They check a third time.",
            table: { spot: aceQueenSeven },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "$119 in the middle, $141 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Name what beats you: Q-9, a set, that's about it. Then name the queens. There are more queens.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.55,
                  verdict: "best",
                  why: "The number a worse queen can still say yes to. This one has said yes before.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "fine",
                  why: "Some recs call it with K-Q. Fewer call with Q-T, and you wanted that one too.",
                },
              ],
              explain:
                "Three checks and two calls from someone who raises when they love it. That's a queen a great deal of the time. They paid off a river with top pair an hour ago, so send the bill again.",
            },
            shift:
              "The missed draws won't pay now, so this bet is for queens only. Same hand, shorter guest list.",
          },
        ],
        lesson:
          "One list, carried from the flop to the river, a little shorter each time. That's most of what ranging is.",
      },
    },
    {
      id: "say-king-ten",
      table: { spot: kingTenBlind },
      tags: {
        level: 2,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "four-answers",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "say",
          prompt:
            "A {station} in the big blind, who hasn't folded a pair all night. Say all four answers, out loud if nobody's looking.",
          model:
            "They've got nearly anything: tens, sixes, twos, pocket pairs, two overcards. I want every one of those pairs to call me. If I check, nothing happens. If I bet $18, the same hands call that would've called $8. So $18, and again on the turn.",
          points: [
            "You named groups, and there was more than one",
            "You said which of them you wanted money from",
            "You compared at least two things you could do",
            "Your bet size came from what they'd call, more than from how good your hand is",
          ],
          explain:
            "If the first answer was “a ten”, try again. They've got many more hands without one.",
        },
      ],
    },
    {
      id: "same-play-new-reason",
      tags: { level: 3, street: "river", position: "in", pot: "single" },
      questions: [],
      whatIf: {
        id: "aq-river",
        title: "Ace-queen again, new faces",
        start: {
          table: { spot: aceQueenSeven },
          question: {
            id: "rec-river",
            think: "goal",
            concepts: ["value-bet"],
            kind: "choice",
            prompt:
              "The river you just played. If $65 gets called by a rec here, what do you usually see?",
            options: [
              {
                id: "set",
                label: "A set they've been sitting on",
                verdict: "wrong",
                why: "Most recs raise those long before the river.",
              },
              {
                id: "draw",
                label: "A missed draw",
                verdict: "wrong",
                why: "Those have finally run out of cards to hope for.",
              },
              {
                id: "queen",
                label: "A worse queen",
                verdict: "best",
                why: "That's who the bet's for.",
              },
            ],
            explain: "K-Q, Q-J, Q-T. Now change the person.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "It's a station who's checked three times.",
            table: {
              spot: {
                ...aceQueenSeven,
                id: "think.aq-three-streets-station",
                villains: {
                  BB: {
                    type: "station",
                    notes: "Called a river with fours. On this kind of board.",
                  },
                },
              },
            },
            question: {
              id: "station-river",
              think: "choose",
              concepts: ["value-bet", "station"],
              kind: "act",
              prompt: "$119 in the middle, $141 behind.",
              options: [
                { id: "check", act: "check", verdict: "wrong", why: "They were going to call." },
                {
                  id: "half",
                  act: "bet",
                  size: 0.55,
                  verdict: "fine",
                  why: "Paid, and they'd have paid more.",
                },
                {
                  id: "big",
                  act: "allin",
                  verdict: "best",
                  why: "Queens, nines, sevens. The size isn't what they're thinking about.",
                },
              ],
              explain:
                "The list got wider at the bottom: nines and sevens are still in it, and they'd still like to see. When the price doesn't change the answer, raise the price.",
            },
            shift:
              "Your goal's the same, to get called by worse. What moved is question three: how much they'll call.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Now a nit has called you twice and checked.",
            table: {
              spot: {
                ...aceQueenSeven,
                id: "think.aq-three-streets-nit",
                villains: {
                  BB: {
                    type: "nit",
                    notes: "Folded a flop to a $15 bet last orbit, face up: nines.",
                  },
                },
              },
            },
            question: {
              id: "nit-river",
              think: "choose",
              concepts: ["value-bet", "nit"],
              kind: "act",
              prompt: "Same $119, same $141.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "You usually win a decent pot and lose nothing to the hands that got there. K-Q would have called something, though.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "best",
                  why: "A price K-Q can live with. If they raise, you're done, and you know it.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "K-Q folds with a shake of the head. Sevens don't.",
                },
              ],
              explain:
                "K-Q is the hand to bet for, and there are eight of those left plus a few Q-J. It's close between a small bet and a check. What isn't close is the big one.",
            },
            shift:
              "Two calls from this person means more than two calls from the others, so the list got stronger and the bet got smaller. You still had top pair the whole time.",
          },
        ],
        lesson: "One hand, one board, three prices, and all three came from question three.",
      },
    },
  ],
};

import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, stop, tens } from "./spots";

const whaleOnTheRight: Spot = {
  id: "whole-hand.kj-whale-right",
  hero: "BTN",
  cards: "Kh Jd",
  villains: {
    CO: { type: "whale", notes: "In five of the last six hands. Third buy-in, great mood." },
  },
  line: { pre: "CO call" },
};
const whaleOnTheLeft: Spot = {
  id: "whole-hand.kj-whale-left",
  hero: "CO",
  cards: "Kh Jd",
  villains: {
    BTN: { type: "whale", notes: "In five of the last six hands. Third buy-in, great mood." },
  },
  line: { pre: "HJ fold" },
};

const foldedAlready: Spot = {
  id: "whole-hand.watching-along",
  stack: 300,
  hero: "BTN",
  cards: "9c 4d",
  villains: {
    UTG: {
      type: "nit",
      notes: "You've seen them raise from this seat twice. Kings, and ace-king.",
    },
    BB: { type: "rec", notes: "Defends the big blind as if somebody were stealing their car." },
  },
  line: { pre: "UTG raise 12" },
};

export const gameNight: Lesson = {
  id: "whole-hand.game-night",
  title: "The habits around the game",
  asks: "What do I do between hands?",
  summary: "You fold most of them. What to watch, where to sit, how much to bring, and when to go.",
  teaches: ["read"],
  steps: [
    {
      id: "where-to-sit",
      title: "Two chairs left",
      table: stop(whaleOnTheRight, "pre", 1),
      blocks: [
        {
          kind: "text",
          text: "You get here late and there are two empty chairs, one each side of the person having the most fun. The one to their left means they act before you nearly all night. That's the chair you're in now: they've limped, and you've got king-jack on the button.",
        },
        {
          kind: "question",
          question: {
            id: "kj-seat",
            think: "choose",
            concepts: ["isolation", "whale", "position"],
            kind: "act",
            prompt: "The whale limps. Everybody else has folded to you.",
            options: [
              { id: "fold", act: "fold", verdict: "wrong", why: "This is the pot you came for." },
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "You've got them where you want them, and you're letting the blinds in.",
              },
              {
                id: "raise",
                act: "raise",
                to: 15,
                verdict: "best",
                why: "They'll call. The blinds won't. You'll see what they do first on every street.",
              },
            ],
            explain:
              "King-jack's a decent hand. From this chair, against this person, it's a very good one, and you'll get to do it all night. Where you sit decides that before any cards are dealt.",
          },
        },
      ],
    },
    {
      id: "the-other-chair",
      title: "The other one",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "chairs",
            title: "Which side of the fun",
            start: {
              table: stop(whaleOnTheRight, "pre", 1),
              question: {
                id: "why-this-chair",
                think: "goal",
                concepts: ["position", "whale"],
                kind: "choice",
                prompt: "What are you getting from sitting on the whale's left?",
                options: [
                  {
                    id: "last",
                    label: "They move before you do, nearly all night",
                    verdict: "best",
                    why: "You see whether they're in before you put in a dollar, and then you're last on every street.",
                  },
                  {
                    id: "cards",
                    label: "More hands that are worth playing",
                    verdict: "wrong",
                    why: "The same cards come to both chairs. You just get to play them with more to go on.",
                  },
                  {
                    id: "bluff",
                    label: "They'll be easier to bluff from there",
                    verdict: "wrong",
                    why: "There's no chair that does that.",
                  },
                ],
                explain:
                  "Loose money on your right, where it moves first. If there's somebody you'd rather not have behind you, like a good reg, the right is a fine place for them too.",
              },
            },
            twists: [
              {
                id: "moved",
                changes: "position",
                from: "start",
                say: "Now you took the other chair. You're in the cutoff and the whale's on the button, still to act.",
                table: { spot: whaleOnTheLeft },
                question: {
                  id: "kj-left",
                  think: "choose",
                  concepts: ["position", "whale"],
                  kind: "act",
                  prompt: "Same king-jack, folded to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "It's still a good hand, with only three people behind you.",
                    },
                    {
                      id: "limp",
                      act: "call",
                      verdict: "wrong",
                      why: "The whale comes in, the blinds come in, and you're first of the lot after the blinds.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 12,
                      verdict: "best",
                      why: "Still a raise. The whale will call behind you, and you'll have to go first when they do.",
                    },
                  ],
                  explain:
                    "It's the same raise and a worse night. They'll call with the button, you'll bet into them without knowing anything, and the free cards will be theirs.",
                },
                shift:
                  "Your cards and your play stayed the same. What went is everything that comes after: seeing what they do first, three times a hand, for four hours.",
              },
            ],
            lesson:
              "Pick the chair if you get the choice. Then leave it alone. Asking to move every time the whale does wins a few dollars, and people notice. It's not worth being that person.",
          },
        },
      ],
    },
    {
      id: "what-to-watch",
      title: "You're not in this one",
      table: { spot: foldedAlready },
      blocks: [
        {
          kind: "text",
          text: "You'll fold four hands in five. That's most of the evening, and it's when you learn the most, because you've got nothing to be nervous about.\n\nTwo habits. Look at your cards when it's your turn, and at people until then. And play the hand along: before the river, say in your head what each of them has. Then see.",
        },
        {
          kind: "question",
          question: {
            id: "watch-along",
            think: "read",
            concepts: ["read", "nit", "range"],
            kind: "choice",
            prompt:
              "Nine-four, and the nit has raised under the gun. You're folding. What's the most useful thing to do with the next ninety seconds?",
            options: [
              {
                id: "phone",
                label: "Check the score",
                verdict: "wrong",
                why: "We've all done it. It's why the rec's river bluff will be a surprise to you.",
              },
              {
                id: "tells",
                label: "Watch their hands for shaking",
                verdict: "wrong",
                why: "You could. You'll learn more from what they turn over than from how they held it.",
              },
              {
                id: "guess",
                label: "Guess what the nit has, then see",
                verdict: "best",
                why: "“Big pair or ace-king.” If ace-ten turns up, you've been wrong about them all night and it cost you nothing to find out.",
              },
            ],
            explain:
              "Guessing first is what makes it work. If you only look at the cards when they come over, it'll feel as though you knew all along.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "By the end of the first hour",
          text: "Three questions about each person. Do they **raise** their good hands, or just call? Do they **pay** river bets? Do they **bet** when it's checked to them? Those three cover most of what you'll need to know.",
        },
      ],
    },
    {
      id: "the-dull-stuff",
      title: "The dull stuff",
      blocks: [
        {
          kind: "text",
          text: "**Buy in** for an amount you can play properly with. If a $90 river bet makes you think about the car, the money's too big, and you'll play every big pot badly. Sitting with less is fine too. It's a simpler game.\n\n**Get up** now and then. Eat something. Three hours in, everybody's worse than they were, and the one who's had a walk is worse by less.\n\n**Write it down after**, not at the table. One line a hand, one line a person. Nobody likes playing next to somebody who's taking minutes.",
        },
        {
          kind: "question",
          question: {
            id: "best-note",
            think: "read",
            concepts: ["read"],
            kind: "choice",
            prompt: "Four notes about the same friend. Which one helps you next Friday?",
            options: [
              {
                id: "label",
                label: "“Terrible player. No idea what they're doing”",
                verdict: "wrong",
                why: "At what? Calling too much and folding too much are opposites, and you play them in opposite ways.",
              },
              {
                id: "action",
                label: "“Called $70 on the river with fours. Didn't take long”",
                verdict: "best",
                why: "What they did, with what, for how much. You can use that in a hand.",
              },
              {
                id: "result",
                label: "“Lost $300 to them on the last hand. Lucky”",
                verdict: "wrong",
                why: "That's a note about you.",
              },
              {
                id: "vibe",
                label: "“Seems tricky”",
                verdict: "wrong",
                why: "Based on something, probably. Write down the something.",
              },
            ],
            explain:
              "An action, a hand and a size. After three of those you can put your own word on them, and you'll know where it came from.",
          },
        },
      ],
    },
    {
      id: "your-three",
      title: "And be good company",
      blocks: [
        {
          kind: "text",
          text: "None of this section is science. Nobody has measured what a good chair is worth in a friend's kitchen. It's what people who've played for a long time say they'd tell themselves.\n\nOne of those things comes up more than any other: be somebody people like playing with. Pay quickly, lose politely, win quietly, and don't explain to people what they did wrong. In a room full of friends that isn't a strategy. It also happens to be the best one there is, because the game's still on next week.",
        },
        {
          kind: "question",
          question: {
            id: "three-things",
            think: "choose",
            concepts: ["read"],
            kind: "say",
            prompt:
              "Three things for next Friday. One to do before you sit down, one to watch for, one to stop doing.",
            model:
              "Before: decide I'm leaving at two buy-ins down. Watch: who pays rivers, starting with whoever's on my left. Stop: calling a raise from the big blind with any two suited cards.",
            points: [
              "Something decided before the first hand",
              "Something about a real person in our game",
              "One thing you'll stop",
            ],
            explain:
              "Three's enough. You'll remember one of them, and that's still one better than last Friday.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Sit with the loose money on your right, if you get the choice.",
    "Guess what they have before they show it. Do it in the hands you've folded.",
    "First hour, each person: do they raise good hands, pay rivers, bet when checked to?",
    "Bring an amount you can lose, get up now and then, and be good company.",
  ],
  drills: [
    {
      id: "pick-a-chair",
      tags: { level: 1 },
      questions: [
        {
          id: "chair-maniac",
          think: "goal",
          concepts: ["position", "maniac"],
          kind: "choice",
          prompt:
            "Two chairs. In one, the maniac is on your right. In the other, they're on your left. Everybody else is about the same. Where?",
          options: [
            {
              id: "left",
              label: "Maniac on your left",
              verdict: "wrong",
              why: "You call $2, they make it $17, and it's back on you. Repeat until one of you goes home.",
            },
            {
              id: "right",
              label: "Maniac on your right",
              verdict: "best",
              why: "You see the raise before you decide. Then you can fold the junk, call with position, or make it a big one.",
            },
            {
              id: "far",
              label: "Doesn't matter with a maniac",
              verdict: "wrong",
              why: "It matters most with them. They do something nearly every hand.",
            },
          ],
          explain:
            "Anybody who puts in a lot of money without waiting: you'd like them to do it before you've done anything.",
        },
        {
          id: "chair-nit",
          think: "goal",
          concepts: ["position", "nit", "blinds"],
          kind: "choice",
          prompt: "So who would you like on your **left**?",
          options: [
            {
              id: "nits",
              label: "People who fold",
              verdict: "best",
              why: "When you raise the button, they're the blinds. They'll let you have it, politely, all night.",
            },
            {
              id: "whales",
              label: "People who call",
              verdict: "wrong",
              why: "They'll be calling you from behind, with position. Send them to the other side.",
            },
            {
              id: "regs",
              label: "The best player at the table",
              verdict: "wrong",
              why: "They'd be delighted. They want you on their right for the same reasons.",
            },
          ],
          explain:
            "Tight people on your left cost you nothing. Everyone else there costs you a little, all night.",
        },
      ],
    },
    {
      id: "guess-the-limper",
      table: { spot: aceQueen },
      tags: { level: 2, players: ["rec"], street: "river" },
      questions: [
        {
          id: "guess-aq",
          think: "read",
          concepts: ["range", "read"],
          kind: "choice",
          prompt:
            "You've seen this one. Limp, call, call $20, call $50. If they had to turn it over now, what's your guess?",
          options: [
            {
              id: "queen",
              label: "Queen-jack. I can just feel it",
              verdict: "wrong",
              why: "It's in there, eight ways. That's a guess at a hand, and you'll be “wrong” most of the time without learning much.",
            },
            {
              id: "anything",
              label: "Could be anything",
              verdict: "wrong",
              why: "It was, before the flop. They've paid $84 since then.",
            },
            {
              id: "pair",
              label: "A nine or a queen, or a missed draw",
              verdict: "best",
              why: "The biggest groups, said as groups. If it's king-jack you won't be amazed. If it's fours, you learn something.",
            },
          ],
          explain: "When you play along, guess in groups. Then a surprise means something.",
        },
      ],
    },
    {
      id: "guess-the-shove",
      table: { spot: tens },
      tags: { level: 2, players: ["maniac"], street: "river" },
      questions: [
        {
          id: "guess-tens",
          think: "read",
          concepts: ["polar", "read"],
          kind: "pick",
          prompt:
            "You know this one too. Before the maniac shows: which of these would tell you your read was **off**?",
          options: [
            {
              id: "flush",
              label: "[Ad 5d]",
              right: false,
              why: "You had flushes in there. They're allowed to turn up.",
            },
            {
              id: "queen",
              label: "[Kc Qc]",
              right: true,
              why: "You said they wouldn't shove a queen. If they do, the next one's a fold.",
            },
            {
              id: "miss",
              label: "[8c 7h]",
              right: false,
              why: "What you were hoping for, and expecting.",
            },
            {
              id: "straight",
              label: "[Kd Th]",
              right: true,
              why: "They'd have raised that on the flop, you said. So maybe they don't raise all their good hands.",
            },
          ],
          explain: "Winning or losing isn't the news. The news is a hand you'd crossed off.",
        },
      ],
    },
    {
      id: "nit-and-the-blind",
      table: { spot: foldedAlready },
      tags: { level: 1, players: ["nit", "rec"], street: "pre" },
      questions: [
        {
          id: "nit-act",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "Quick one. Nine-four, on the button, after the nit raises.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Two seconds." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The button's a good seat. It isn't that good.",
            },
            {
              id: "raise",
              act: "raise",
              to: 36,
              verdict: "wrong",
              why: "They've shown you kings and ace-king from there.",
            },
          ],
          explain: "Now you've got a minute and a half with nothing to do. Good.",
        },
        {
          id: "nit-question",
          think: "read",
          concepts: ["read"],
          kind: "choice",
          prompt:
            "The rec calls in the big blind, and you know plenty about the nit already. What would you most like to find out from this hand?",
          options: [
            {
              id: "who",
              label: "Who wins",
              verdict: "wrong",
              why: "You'll find that out whether you try or not.",
            },
            {
              id: "pay",
              label: "Whether the rec pays the nit off",
              verdict: "best",
              why: "The nit has it, everybody knows it, and the rec's got a pair. What they do tells you how you'll be betting your good hands at them.",
            },
            {
              id: "nit",
              label: "Whether the nit has a good hand",
              verdict: "wrong",
              why: "They do.",
            },
          ],
          explain:
            "Pick the thing you don't know yet. After an hour, that's usually about the people who play a lot of hands.",
        },
      ],
    },
    {
      id: "first-hand",
      tags: { level: 1 },
      questions: [
        {
          id: "stranger",
          think: "read",
          concepts: ["read", "population-read"],
          kind: "choice",
          prompt:
            "Somebody's cousin sits down, and you know nothing about them. Which tells you the most, soonest?",
          options: [
            {
              id: "buyin",
              label: "How much they bought in for",
              verdict: "fine",
              why: "It's something, and it's first. A full buy-in leans one way, five twenties lean the other. Drop it once you see a hand.",
            },
            { id: "shades", label: "Sunglasses", verdict: "wrong", why: "They bought sunglasses." },
            {
              id: "showdown",
              label: "The first hand they show, street by street",
              verdict: "best",
              why: "Cards and actions together. One of those is worth an hour of guessing.",
            },
          ],
          explain:
            "Until then, assume they're like most people: they call too much, and their big bets are real.",
        },
      ],
    },
    {
      id: "useful-notes",
      tags: { level: 2 },
      questions: [
        {
          id: "notes",
          think: "read",
          concepts: ["read"],
          kind: "sort",
          prompt: "Six notes from one night. Which will you be glad you wrote?",
          buckets: [
            { id: "keep", label: "Keep" },
            { id: "bin", label: "Toss" },
          ],
          items: [
            {
              id: "checkset",
              label: "“Checked a set twice, then check-raised the river”",
              in: "keep",
            },
            { id: "idiot", label: "“Idiot call vs me”", in: "bin" },
            {
              id: "third",
              label: "“Bet flop and turn, gave up river, showed jack-high”",
              in: "keep",
            },
            { id: "red", label: "“Wears the lucky hat when winning”", in: "bin" },
            { id: "limprr", label: "“Limped, then re-raised. Aces”", in: "keep" },
            {
              id: "due",
              label: "“Due a bad night”",
              in: "bin",
              why: "The cards don't keep a diary.",
            },
          ],
          explain:
            "Each one you keep changes a decision. If they check twice, a set's possible. If they fire twice, call and see if they stop. If they limp and re-raise, run.",
        },
      ],
    },
    {
      id: "how-much-to-bring",
      tags: { level: 1 },
      questions: [
        {
          id: "buy-in",
          think: "goal",
          concepts: ["effective-stack"],
          kind: "choice",
          prompt:
            "You can buy in for $100 or $200. Two hundred makes you a bit nervous this month. What should you sit down with?",
          options: [
            {
              id: "hundred",
              label: "$100, and play it properly",
              verdict: "best",
              why: "Fifty blinds is a real stack. Top pair plays itself more often, and you'll make the right call on the river because you can afford to.",
            },
            {
              id: "two",
              label: "$200, because a full stack wins more",
              verdict: "wrong",
              why: "It wins more for somebody who isn't counting it. Scared money folds the best hand.",
            },
            {
              id: "forty",
              label: "$40, and hope to spin it up",
              verdict: "wrong",
              why: "You'd be all in with the first decent hand and out by eight. You came to play.",
            },
          ],
          explain:
            "The right amount is the one you've stopped thinking about once it's chips. That changes from month to month, and it's nobody else's business.",
        },
      ],
    },
    {
      id: "stay-or-go",
      tags: { level: 2 },
      questions: [
        {
          id: "late",
          think: "choose",
          concepts: ["tilt", "read"],
          kind: "sort",
          prompt: "12:30 in the morning. Stay, or go?",
          buckets: [
            { id: "stay", label: "Stay" },
            { id: "go", label: "Go" },
          ],
          items: [
            {
              id: "down-fine",
              label: "Down $80, wide awake, and the whale just rebought",
              in: "stay",
            },
            {
              id: "up-tired",
              label: "Up $200, and you've just missed your turn twice",
              in: "go",
              why: "You're tired. It's been a good night. Those go nicely together.",
            },
            {
              id: "even-regs",
              label: "Even, and the only ones left are the two best players",
              in: "go",
              why: "Unless you're enjoying it, which counts.",
            },
            { id: "stuck", label: "Down three buy-ins and wanting it back tonight", in: "go" },
            {
              id: "up-good",
              label: "Up $200, playing well, everyone's still having fun",
              in: "stay",
            },
          ],
          explain:
            "Whether you're up or down hardly comes into it. Are you playing well, and are they people you do well against? The number on your stack just makes it hard to ask.",
        },
      ],
    },
  ],
};

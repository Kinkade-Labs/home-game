import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, stop, tens } from "./spots";

/** You're out of it on the button. The nit bets three times and the rec keeps calling. */
const watchingAlong: Spot = {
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
  line: {
    pre: "UTG raise 12, BTN fold, BB call",
    flop: { cards: "Kd 8s 3c", acts: "BB check, UTG bet 15, BB call" },
    turn: { card: "6h", acts: "BB check, UTG bet 35, BB call" },
    river: { card: "2s", acts: "BB check, UTG bet 80" },
  },
};

/** Out of this one too. Somebody who never bets, bets. */
const stationWakesUp: Spot = {
  id: "whole-hand.station-wakes-up",
  stack: 300,
  hero: "SB",
  cards: "Qc 3d",
  villains: {
    HJ: { type: "rec", notes: "Raised, bet twice, then lost interest." },
    BTN: { type: "station", notes: "Your note from last time: “Calls everything. Never bets.”" },
  },
  line: {
    pre: "HJ raise 12, BTN call, SB fold, BB fold",
    flop: { cards: "Th 8h 4c", acts: "HJ bet 18, BTN call" },
    turn: { card: "2s", acts: "HJ bet 40, BTN call" },
    river: { card: "Kd", acts: "HJ check, BTN bet 90" },
  },
};

export const gameNight: Lesson = {
  id: "whole-hand.game-night",
  title: "The habits around the game",
  asks: "What do I do between hands?",
  summary: "You fold most of them. What to watch, how to guess, what to write down afterwards.",
  teaches: ["read"],
  steps: [
    {
      id: "what-to-watch",
      title: "You're not in this one",
      table: stop(watchingAlong, "pre", 1),
      blocks: [
        {
          kind: "text",
          text: "You'll fold about four hands in five. That's most of the evening, and it's when you learn the most, because you've got nothing to be nervous about.",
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
                why: "We've all done it. It's why the rec's river bluff will come as a surprise.",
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
              "The guess has to come first. If you only look when the cards come over, it'll feel as though you knew all along.",
          },
        },
      ],
    },
    {
      id: "play-it-along",
      title: "Play it along",
      table: { spot: watchingAlong },
      blocks: [
        {
          kind: "text",
          text: "So you're out, and they're off. The big blind called, then called $15, then called $35. The nit has just bet $80, and nobody has said anything yet.\n\nThis is the four questions without the last one. You don't have to choose. You only have to say what each of them has, and it's free.",
        },
        {
          kind: "question",
          question: {
            id: "guess-the-rec",
            think: "read",
            concepts: ["range", "read"],
            kind: "choice",
            prompt: "Put the **big blind** into words before the cards come over.",
            options: [
              {
                id: "pair",
                label: "A king with a bad kicker, or an eight they like",
                verdict: "best",
                why: "Two calls on a dry board is a pair. A better king might have re-raised before the flop, and two pair would have raised since.",
              },
              {
                id: "draw",
                label: "A draw that's been hanging on",
                verdict: "wrong",
                why: "To what? King-eight-three with three suits. There's hardly a draw out there.",
              },
              {
                id: "monster",
                label: "Three of something, waiting to pounce",
                verdict: "wrong",
                why: "It happens. A rec with a set has usually pounced by now, twice.",
              },
            ],
            explain:
              "Say it in groups, then say what they'll do. “An eight, and it'll call.” Now you've got something the showdown can agree or disagree with.",
          },
        },
      ],
    },
    {
      id: "what-you-got",
      title: "And they turn them over",
      table: { spot: watchingAlong },
      blocks: [
        {
          kind: "text",
          text: "The big blind sighs and calls. The nit has [As Ad]. The big blind shows [8h 7h] and says “I knew it”.\n\nYou've just been shown two people's cards for nothing. Tomorrow you'll remember who won. That's the part you don't need.",
        },
        {
          kind: "question",
          question: {
            id: "best-note",
            think: "read",
            concepts: ["read"],
            kind: "choice",
            prompt: "Four notes on that hand. Which one helps you next Friday?",
            options: [
              {
                id: "label",
                label: "“Big blind: terrible player. No idea”",
                verdict: "wrong",
                why: "At what? Calling too much and folding too much are opposites, and you play them in opposite ways.",
              },
              {
                id: "action",
                label: "“Called $80 on the river with second pair, into the nit”",
                verdict: "best",
                why: "What they did, with what, for how much. You know what to bet them next time you've got a king.",
              },
              {
                id: "result",
                label: "“Nit won a big one off the big blind”",
                verdict: "wrong",
                why: "True, and there's nothing to do with it.",
              },
              {
                id: "vibe",
                label: "“Seems unhappy. Might tilt”",
                verdict: "wrong",
                why: "They might. Then you'll see it in their next few hands, and that's what to write down.",
              },
            ],
            explain:
              "An action, a hand and a size. After three of those you can put your own word on somebody, and you'll know where the word came from.\n\nWrite it in the car. Nobody likes playing next to a person taking minutes.",
          },
        },
      ],
    },
    {
      id: "three-questions",
      title: "By the end of the first hour",
      blocks: [
        {
          kind: "text",
          text: "You can't watch everything, so watch for three things about each person. Do they **raise** their good hands, or just call? Do they **pay** river bets? Do they **bet** when it's checked to them?\n\nWith those three you know what their raise means, what to do with your good hands, and what to do with your checks. The rest can wait until you're bored.",
        },
        {
          kind: "question",
          question: {
            id: "which-answer",
            think: "read",
            concepts: ["read", "tendency"],
            kind: "sort",
            prompt: "Six things you saw between hands. Which of the three does each one answer?",
            buckets: [
              { id: "raise", label: "Raise good hands?" },
              { id: "pay", label: "Pay rivers?" },
              { id: "stab", label: "Bet when checked to?" },
            ],
            items: [
              {
                id: "set",
                label: "Just called twice, then turned over a set",
                in: "raise",
                why: "So their calls can hide a monster. Go slower when they keep calling.",
              },
              { id: "fours", label: "Looked up $70 on the end with fours", in: "pay" },
              {
                id: "quick",
                label: "Two checks, and their $20 is in before the second one's finished",
                in: "stab",
                why: "Check a good hand to them and let it happen.",
              },
              { id: "limp", label: "Limped, called a raise, showed aces", in: "raise" },
              { id: "muck", label: "Showed top pair as they folded it to $90", in: "pay" },
              {
                id: "back",
                label: "Checked it back twice, then showed king-high",
                in: "stab",
                why: "A quiet one. When this person does bet, there's a hand.",
              },
            ],
            explain:
              "One showdown is a start, two is a habit. If the third one disagrees, believe it and cross something out.",
          },
        },
      ],
    },
    {
      id: "check-yourself",
      title: "Once an hour, you",
      blocks: [
        {
          kind: "text",
          text: "There's one more person to watch. Now and then, when nothing's wrong, ask what the last three pots went to showdown with.\n\nIf you know, carry on. If you don't, you've stopped looking, and you'll be playing your own two cards until you get up. So get up. Eat something, walk round the block. Three hours in, everybody's worse than they were, and whoever's had a break is worse by less.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Waiting for a bad beat to take a break",
          text: "By then you need the break and don't want it. The good time is after a pot you weren't in.",
        },
        {
          kind: "question",
          question: {
            id: "three-things",
            think: "choose",
            concepts: ["read"],
            kind: "say",
            prompt:
              "Three things for next Friday. One to find out about a real person in our game, one time you'll get up, one thing you'll stop doing.",
            model:
              "Find out: does whoever's on my left pay rivers? Get up: at ten, whatever's happening. Stop: calling a raise from the big blind with any two suited cards.",
            points: [
              "A question about a person that a showdown could answer",
              "A break you've decided on already",
              "One thing you'll stop",
            ],
            explain:
              "You'll remember one of them, and that's one better than last Friday.\n\nAnd be good company while you're at it. Pay quickly, win quietly, and don't tell people what they did wrong. The game has to still be on next week.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Guess what they have before they show it. Do it in the hands you've folded.",
    "First hour, each person: do they raise good hands, pay rivers, bet when checked to?",
    "A note is an action, a hand and a size. Write it down afterwards.",
    "Can't say what the last three pots were won with? Get up for ten minutes.",
  ],
  drills: [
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
              why: "It's in there, eight ways. But guess one hand and you'll be “wrong” most of the time without learning much.",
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
              label: "[Ad 6d]",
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
          explain:
            "You can win this and still have been wrong, or lose it and have been right. What matters is whether the hand was on your list.",
        },
      ],
    },
    {
      id: "nit-and-the-blind",
      table: stop(watchingAlong, "pre", 1),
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
            "The big blind's about to call, and you know plenty about the nit already. What would you most like to find out from this hand?",
          options: [
            {
              id: "who",
              label: "Who wins",
              verdict: "wrong",
              why: "You'll find that out whether you try or not.",
            },
            {
              id: "pay",
              label: "How far the big blind goes with a pair",
              verdict: "best",
              why: "You've never seen it, and it decides how you'll bet your own good hands at them.",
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
      id: "the-note-was-wrong",
      table: { spot: stationWakesUp },
      tags: { level: 3, players: ["rec", "station"], street: "river" },
      questions: [
        {
          id: "wakes-up",
          at: { street: "river", acts: 1 },
          think: "read",
          concepts: ["station", "range"],
          kind: "pick",
          prompt:
            "You folded a long time ago. The rec raised, bet $18 and $40, then checked the [Kd]. The station called all the way. Before the station does anything: which of these are they likely to have?",
          options: [
            { id: "ten", label: "[Jc Ts]", right: true },
            {
              id: "hearts",
              label: "[Jh 9h]",
              right: true,
              why: "Flush draw and a straight draw. They were never folding that.",
            },
            { id: "eight", label: "[Ad 8d]", right: true },
            {
              id: "air",
              label: "[Qd 5s]",
              right: false,
              why: "Even here. Forty dollars with nothing at all, and no card that helps.",
            },
          ],
          explain: "Any pair and any draw, the usual list. Now see what they do with it.",
        },
        {
          id: "amend",
          think: "read",
          concepts: ["read", "tendency"],
          kind: "choice",
          prompt:
            "They bet $90. The rec calls with a ten, and the station turns over [Jh 9h], a draw that missed everything. Your note says “Never bets”. What do you do with it?",
          options: [
            {
              id: "new-label",
              label: "Cross it out. They're a bluffer, call them down",
              verdict: "wrong",
              why: "One hand. You were too sure of the first label and you'd be too sure of this one.",
            },
            {
              id: "fluke",
              label: "Leave it. Everybody does something odd once a night",
              verdict: "wrong",
              why: "Somebody paid $90 to see that. It's the best evidence you've had about this person.",
            },
            {
              id: "add",
              label: "Change it: “Bet a missed draw on the river, once, after a check”",
              verdict: "best",
              why: "Exactly what happened. Next time a draw misses and you check to them, one pair is worth a second look.",
            },
          ],
          explain:
            "“Never” was the mistake in the old note. Write what you saw and the note can grow. Write a verdict and all you can do is tear it up.",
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
      id: "eleven-oclock",
      tags: { level: 1 },
      questions: [
        {
          id: "hourly",
          think: "choose",
          concepts: ["tilt", "read"],
          kind: "choice",
          prompt:
            "Eleven o'clock. Nothing's gone wrong and you're about even. You want to know if you're still playing well. What do you check?",
          options: [
            {
              id: "stack",
              label: "Your stack, against what you bought in for",
              verdict: "wrong",
              why: "That's how the cards went. You can play badly for an hour and be up.",
            },
            {
              id: "pots",
              label: "What the last three pots were won with",
              verdict: "best",
              why: "If you know, you've been watching. It takes five seconds and you can't fool it.",
            },
            {
              id: "feel",
              label: "Whether you feel tired",
              verdict: "fine",
              why: "Worth asking. People are generous with themselves about this one, that's all.",
            },
          ],
          explain:
            "It's the same test as after a bad beat: can you say what other people have? Try it when you're fine, and you'll know what “fine” sounds like.",
        },
      ],
    },
    {
      id: "one-each",
      tags: { level: 2 },
      questions: [
        {
          id: "one-each-say",
          think: "read",
          concepts: ["read", "tendency"],
          kind: "say",
          prompt:
            "Pick the two people you play against most. One line each: something you saw them do, with what hand, for how much.",
          model:
            "Sam: called $60 on a river with ace-high, was good. Jo: check-raised a turn to $90 with a set, and I've never seen it with less.",
          points: [
            "An action, not an opinion",
            "The hand they had, if you saw it",
            "Roughly how much it was for",
          ],
          explain:
            "If you got stuck on one of them, that's your job for Friday. Five years of playing together and all most of us have is “loose”.",
        },
      ],
    },
  ],
};

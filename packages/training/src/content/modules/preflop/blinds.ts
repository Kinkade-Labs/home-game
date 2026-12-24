import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { BLIND_CALLS, BLIND_RERAISE } from "./ranges";

const kingSeven: Spot = {
  id: "preflop.king-seven-big-blind",
  hero: "BB",
  cards: "Ks 7s",
  villains: {
    BTN: {
      type: "reg",
      notes: "Raises four buttons in ten. Bets most flops, stops on some turns.",
    },
  },
  line: { pre: "BTN raise 10, SB fold" },
};
const kingSevenRec = vary(kingSeven, {
  id: "preflop.king-seven-rec-button",
  villains: { BTN: { type: "rec", notes: "Raises about one button in five. Limps the rest." } },
});
const kingSevenCheap = vary(kingSeven, {
  id: "preflop.king-seven-small-raise",
  line: { pre: "BTN raise 5, SB fold" },
});
const kingFour = vary(kingSeven, { id: "preflop.king-four-big-blind", cards: "Kd 4c" });

const tenNineSmall: Spot = {
  id: "preflop.ten-nine-small-blind",
  hero: "SB",
  cards: "Th 9h",
  villains: {
    BTN: { type: "reg", notes: "Raises four buttons in ten." },
    BB: { type: "maniac", notes: "Re-raises about one raise in four." },
  },
  line: { pre: "BTN raise 10" },
};
const tenNineBig = vary(tenNineSmall, {
  id: "preflop.ten-nine-big-blind",
  hero: "BB",
  villains: { BB: undefined, SB: { type: "maniac", notes: "Re-raises about one raise in four." } },
  line: { pre: "BTN raise 10, SB fold" },
});

const aceJackBig: Spot = {
  id: "preflop.ace-jack-big-blind",
  hero: "BB",
  cards: "Ad Jc",
  villains: {
    BTN: { type: "rec", notes: "Raises nearly every button, and calls when somebody raises back." },
  },
  line: { pre: "BTN raise 10, SB fold" },
};
const aceJackUtg: Spot = {
  id: "preflop.ace-jack-big-blind-nit",
  players: 9,
  hero: "BB",
  cards: "Ad Jc",
  villains: { UTG: { type: "nit" } },
  line: { pre: "UTG raise 12, SB fold" },
};

const foldedToSmall: Spot = {
  id: "preflop.folded-to-small-blind",
  hero: "SB",
  cards: "Qs 9s",
  villains: { BB: { type: "nit", notes: "Folds the big blind unless he has something." } },
  line: { pre: "" },
};
const queenEight: Spot = {
  id: "preflop.queen-eight-big-blind",
  blinds: [2, 5],
  stack: 500,
  hero: "BB",
  cards: "Qc 8d",
  villains: { CO: { type: "reg" } },
  line: { pre: "CO raise 20, BTN fold, SB fold" },
};
const sevenSixCrowd: Spot = {
  id: "preflop.seven-six-big-blind-crowd",
  stack: 300,
  hero: "BB",
  cards: "7h 6h",
  villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BTN: { type: "rec" } },
  line: { pre: "UTG raise 10, HJ call, BTN call, SB fold" },
};
const ninesSmall: Spot = {
  id: "preflop.nines-small-blind-steal",
  hero: "SB",
  cards: "9d 9c",
  villains: { BTN: { type: "maniac" }, BB: { type: "station" } },
  line: { pre: "BTN raise 10" },
};
const aceQueenEarly: Spot = {
  id: "preflop.big-blind-reraises-early",
  stack: 300,
  hero: "UTG",
  cards: "Ah Qh",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls his big blind with nearly anything. You can't remember him re-raising.",
    },
  },
  line: { pre: "UTG raise 10, HJ fold, CO fold, BTN fold, SB fold, BB raise 38" },
};

export const BLINDS: Lesson = {
  id: "preflop.blinds",
  title: "The seats you pay for",
  asks: "I've already got $2 in. Is that a reason?",
  summary: "The big blind's a discount and the small blind's a trap.",
  teaches: ["blinds", "closing-the-action"],
  steps: [
    {
      id: "the-discount",
      title: "Eight dollars",
      table: { spot: kingSeven },
      blocks: [
        {
          kind: "text",
          text: "The button, a reg who raises four of these in ten, makes it $10. The small blind folds, and you have [Ks 7s] with $2 already out there.\n\nThat $2 isn't yours any more. It's in the pot, with everyone else's. But it did buy you something: you only owe $8 to play for what's out there, and nobody can raise behind you.",
        },
        {
          kind: "question",
          question: {
            id: "price-of-eight",
            think: "predict",
            concepts: ["pot-odds", "blinds"],
            kind: "number",
            prompt: "$13 in the middle, $8 to call. What do you need?",
            hint: "Eight over the pot with your eight in it.",
            answer: 38,
            within: 2,
            unit: "%",
            explain:
              "8 ÷ 21 is 38%. If you had to put in the full $10 you'd need 43%. So the $2 is worth about five points. That's the whole discount, and it's smaller than it feels.",
          },
        },
      ],
    },
    {
      id: "raw-and-real",
      title: "46% on paper",
      table: { spot: kingSeven },
      blocks: [
        {
          kind: "text",
          text: "Against a button that raises 38% of hands, K-7 suited wins 46% if the cards are simply dealt out. You need 38%. Easy call, says the arithmetic.",
        },
        {
          kind: "question",
          question: {
            id: "eight-points",
            think: "predict",
            concepts: ["realize-equity", "out-of-position"],
            kind: "choice",
            prompt: "Is it as easy as it sounds?",
            options: [
              {
                id: "easy",
                label: "Yes. 46 is bigger than 38",
                verdict: "wrong",
                why: "It would be, if he'd agreed to turn his cards over and check it down.",
              },
              {
                id: "awful",
                label: "It's terrible. You should never play out of position",
                verdict: "wrong",
                why: "A discount, not a disaster. K-7 suited makes flushes, and a king is often good against this many hands.",
              },
              {
                id: "close",
                label: "No, it's close. I'll fold some winners before the river",
                verdict: "best",
                why: "You miss two flops in three, you're first to act, and he bets. Some of that 46% never gets to the end.",
              },
            ],
            explain:
              "Out of position you collect only part of what your hand's worth on paper: say four fifths of it with a hand like this. That brings 46 down to about 37, right on the price. Call or fold K-7 suited here and you won't notice the difference in a year. That makes it useful, because now you know where the line is.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Why your chart says otherwise",
          text: "Charts have the big blind calling with nearly half the deck. They're answering a raise to two and a half blinds. Ours is five. Against $5 you'd need 27%, and against $10 it's 38%. {gto|The solver} would tighten up too, if you told it the truth about our game.\n\nWe do get one thing back. A casino that takes a tenth of the pot turns that 38% into 42%. Nobody takes a tenth of ours.",
        },
      ],
    },
    {
      id: "which-hands",
      title: "Which ones, then?",
      blocks: [
        {
          kind: "text",
          text: "You'll be first to act and you'll miss a lot. So you want hands that sometimes flop something you can keep going with: a draw, a set, a pair you're not ashamed of. Two hands with the same chance on paper can be very different to own.",
        },
        {
          kind: "compare",
          head: ["Hand", "On paper", "After the flop"],
          rows: [
            ["[Th 9h]", "43%", "Draws, straights, two decent pairs"],
            ["[Ah 3h]", "49%", "The best flush, and a shaky ace"],
            ["[Kd 4c]", "41%", "One pair of kings, nervous"],
            ["[Jd 6c]", "36%", "Regret"],
          ],
          note: "Against the 38% button range.",
        },
        {
          kind: "range",
          title: "The big blind against a button who raises a lot, $10",
          layers: [
            { label: "Call", range: BLIND_CALLS, tone: "medium" },
            { label: "Re-raise", range: BLIND_RERAISE, tone: "value" },
          ],
          note: "About a quarter of your hands. Against someone who raises less, take the edges off. Against an early raise from a tight player, take most of it off.",
        },
        {
          kind: "text",
          text: "The edges, again, are the reasons. Every suited ace is in, and suited cards that nearly touch. Offsuit hands need two big cards or a decent ace. K-9 offsuit, Q-T offsuit and everything beneath them make one weak pair, then have to talk to a man who bets most flops.",
        },
      ],
    },
    {
      id: "small-blind",
      title: "One seat over",
      table: { spot: tenNineSmall },
      blocks: [
        {
          kind: "text",
          text: "Same reg on the button, same $10. You've got [Th 9h] in the *small* blind. You owe $9 instead of $8, so it can't be much different.",
        },
        {
          kind: "question",
          question: {
            id: "small-blind-changes",
            think: "predict",
            concepts: ["out-of-position", "closing-the-action", "cold-call"],
            kind: "pick",
            prompt: "What's worse about this seat than the big blind?",
            options: [
              { id: "behind", label: "Someone's still behind me who can raise", right: true },
              {
                id: "first",
                label: "If the big blind comes too, I'm first to act against two people",
                right: true,
              },
              { id: "price", label: "I'm paying a bit more for the same flop", right: true },
              {
                id: "cards",
                label: "T-9 suited plays badly from the small blind",
                right: false,
                why: "The cards play how they always do. It's everything around them that's worse.",
              },
            ],
            explain:
              "Calling here is three bad things at once, and with this big blind the first isn't small. So most of the time it's re-raise or fold: {closing-the-action|closing the action} is what made the big blind's call good, and you don't have that. If the big blind never raises and everyone's deep, a small pair or T-9 suited can sneak in for $9. That's about as far as it goes.",
          },
        },
        {
          kind: "text",
          text: "When everybody folds to *you* in the small blind, that's not defending any more, it's an open. Raise about what you'd raise in the cutoff, to three or four blinds. There's only one person left, though you'll be first to act if he calls. If he's a nit, raise more. He'll let you have it.",
        },
      ],
    },
    {
      id: "their-blinds",
      title: "Now you're the button",
      blocks: [
        {
          kind: "text",
          text: "The people in your blinds aren't running these numbers. Two things follow, and they pull in opposite directions.\n\n**They give up too much to steals**, or call and then give up on the flop. That's why the button range is so wide.\n\n**They hardly ever re-raise.** Calling's easy from the big blind: it's cheap and it ends the betting. So when somebody skips the easy option and raises, they've got a hand they couldn't stand to just call with.",
        },
        {
          kind: "question",
          question: {
            id: "blind-reraises-early",
            think: "read",
            concepts: ["3-bet", "closing-the-action"],
            kind: "choice",
            prompt:
              "You raise under the gun. It folds to a rec in the big blind, who's called every time so far. This time he re-raises. What has he got?",
            options: [
              {
                id: "top",
                label: "The best hands: queens or better, ace-king",
                verdict: "best",
                why: "He could have called with everything else, and he always has.",
              },
              {
                id: "defending",
                label: "Something like A-T. He's sick of being pushed around",
                verdict: "wrong",
                why: "He'd be sick of it against your button raises. You raised first in.",
              },
              {
                id: "bluff",
                label: "A bluff. He knows you raise light",
                verdict: "wrong",
                why: "That's what a good player might do here. He'd need to be thinking about your range, not his cards.",
              },
            ],
            explain:
              "Ask what he'd do with a bit less. Jacks? Call. Ace-queen? Call. So this is more than that. There's a whole lesson on lines like this one at the end of the module.",
          },
        },
      ],
    },
    {
      id: "paint-blind",
      title: "Paint the big blind",
      blocks: [
        {
          kind: "question",
          question: {
            id: "paint-defence",
            think: "choose",
            concepts: ["blinds", "range"],
            kind: "range",
            prompt:
              "A button who raises 38% of his hands makes it $10 at $1/$2. Paint everything you'd play from the big blind, calls and re-raises together.",
            hint: "Suited, connected, paired, or two big cards.",
            must: "22+, A2s+, KTs+, QTs+, J9s+, T9s, 98s, 87s, ATo+, KJo+",
            not: "K2o-K8o, Q2o-Q8o, J2o-J8o, T2o-T7o, 92o-96o, 82o-85o, 72o-75o, 62o-64o, 52o-53o, 42o-43o, 32o, Q2s-Q5s, J2s-J6s, T2s-T6s, 92s-95s, 82s-84s, 72s-73s, 62s",
            explain:
              "Pairs, suited aces, the big cards and the staircase. In the free zone sit K-7 suited, 7-6 suited, Q-J offsuit, A-8 offsuit and their neighbors. How far you go in there depends on how he plays flops. If he gives up easily, further.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "The line, and what moves it",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-seven",
            title: "King-seven of spades in the big blind",
            start: {
              table: { spot: kingSeven },
              question: {
                id: "start",
                think: "choose",
                concepts: ["blinds", "realize-equity"],
                kind: "act",
                prompt: "$10 from the reg on the button, $8 to you.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "About right. Some of your 46% gets bet out of the pot.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "About right. He raises a lot of these, you're suited, and he slows down on turns.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 40,
                    verdict: "wrong",
                    why: "It wins now and then. The rest of the time you're first to act in an $81 pot with a seven kicker.",
                  },
                ],
                explain:
                  "This one's the line. Both answers get full marks because both are worth about nothing.",
              },
            },
            twists: [
              {
                id: "cheap",
                changes: "size",
                from: "start",
                say: "Same hand, same button. He makes it **$5**.",
                table: { spot: kingSevenCheap },
                question: {
                  id: "cheap",
                  think: "choose",
                  concepts: ["pot-odds", "blinds"],
                  kind: "act",
                  prompt: "$3 to you, $8 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need 27% and you've got 46% on paper. That's a lot of room for things to go wrong.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "3 ÷ 11 is 27%. Even with a chunk missing you're well over it.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 22,
                      verdict: "wrong",
                      why: "You've been offered a cheap flop. Take it.",
                    },
                  ],
                  explain:
                    "This is the raise the charts are written for, and half the deck gets interesting. Next time somebody says you're folding your blind too much, ask how big their raises are.",
                },
                shift:
                  "Your chances and your seat are the same. The price dropped eleven points, and the line went from K-7 suited to somewhere around K-4 offsuit.",
              },
              {
                id: "one-in-five",
                changes: "player",
                from: "start",
                say: "Back to $10 and K-7 suited. The button's a **rec** who raises about one in five of these and limps the rest.",
                table: { spot: kingSevenRec },
                question: {
                  id: "one-in-five",
                  think: "choose",
                  concepts: ["range", "realize-equity"],
                  kind: "act",
                  prompt: "$8 to you, $13 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "40% on paper against his raises. Take off the part you'll never collect and you're well short of 38.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "It was break-even against a man who raises twice as many hands.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "wrong",
                      why: "He only raises the ones he likes, and he likes them enough to call.",
                    },
                  ],
                  explain:
                    "He limps his Q-8 and J-9, so they aren't in the raise. What's left has you beaten more often, and a king on the flop is good for you less often.",
                },
                shift:
                  "The price, the seat and your cards are the same. You lost six points because of what this man does with his bad hands on the button: he limps them.",
              },
              {
                id: "king-four",
                changes: "cards",
                from: "start",
                say: "Back to $10. You have [Kd 4c].",
                table: { spot: kingFour },
                question: {
                  id: "king-four",
                  think: "choose",
                  concepts: ["realize-equity", "domination"],
                  kind: "act",
                  prompt: "$8 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "41% on paper, and very little of it survives a flop bet.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "When a king comes you'll pay off a better one. When it doesn't, you've got a four.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "wrong",
                      why: "If you want to re-raise him, K-4 offsuit is a poor hand to be called with.",
                    },
                  ],
                  explain:
                    "Only five points worse than K-7 suited before the flop. After it, there's no flush, no straight worth the name, and a kicker that loses.",
                },
                shift:
                  "The price didn't move, and 41 against 38 still looks like a call on paper. What changed is how much of that 41 you'd ever collect.",
              },
            ],
            lesson:
              "First the price, then how much of your hand's value you'll really collect. The $2 you posted is already in the price, so don't count it again.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "The blind you posted lowers the price a little. It isn't a reason by itself.",
    "Against a raise to five blinds you need about 38%, and out of position you won't collect all your hand is worth.",
    "In the big blind play suited, connected, paired or big. Throw away one weak pair waiting to happen.",
    "In the small blind, mostly re-raise or fold. Someone's still behind you.",
  ],
  drills: [
    {
      id: "price-two-five",
      table: { spot: queenEight },
      tags: { level: 1, players: ["reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "the-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "$2/$5. The cutoff makes it $20. $27 in the middle, $15 to you. What do you need?",
          answer: 36,
          within: 2,
          unit: "%",
          explain: "15 ÷ 42 is about 36%.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["realize-equity", "blinds"],
          kind: "act",
          prompt: "And with [Qc 8d]?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Not suited, not connected, not big. It can win a small pot or lose a medium one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "On paper you've got about 38% against a wide cutoff. This is the kind of hand that turns 38 into 28.",
            },
            {
              id: "raise",
              act: "raise",
              to: 80,
              verdict: "wrong",
              why: "If you're going to bluff a reg from out of position, bring something with a suit or an ace.",
            },
          ],
          explain:
            "“I'm getting a good price” is true, and it's the sentence that comes just before most bad big-blind calls.",
        },
      ],
    },
    {
      id: "ten-nine-both-blinds",
      tags: { level: 2, players: ["reg", "maniac"], street: "pre", depth: "normal" },
      questions: [],
      whatIf: {
        id: "ten-nine",
        title: "Ten-nine of hearts, both blinds",
        start: {
          table: { spot: tenNineBig },
          question: {
            id: "big",
            think: "choose",
            concepts: ["closing-the-action", "blinds"],
            kind: "act",
            prompt: "Big blind. The reg on the button makes it $10, and the small blind folds.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "43% on paper, with a hand that can keep going on a lot of flops.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "The right sort of hand, the discount, and nobody behind you.",
              },
              {
                id: "raise",
                act: "raise",
                to: 40,
                verdict: "fine",
                why: "Not silly. Regs do fold to these. You're giving up a good cheap flop to find out.",
              },
            ],
            explain: "Suited and touching: this is what the discount is for.",
          },
        },
        twists: [
          {
            id: "small",
            changes: "position",
            from: "start",
            say: "Slide one seat to the right. You're in the **small** blind, and the maniac has the big one.",
            table: { spot: tenNineSmall },
            question: {
              id: "small",
              think: "choose",
              concepts: ["out-of-position", "squeeze"],
              kind: "act",
              prompt: "$9 to you, and the maniac still to act.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "You pay more, you're first against everyone, and one time in four the maniac raises you off it.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "The easiest $9 the maniac will ever attack.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 42,
                  verdict: "fine",
                  why: "If you play it, play it like this: it charges the maniac properly. It's a bluff, though, and he isn't known for folding.",
                },
              ],
              explain: "One dollar more and one person behind. It's the person that costs you.",
            },
            shift:
              "Cards, button and raise are the same. You lost the last word before the flop, and that was half of what made it a call.",
          },
        ],
        lesson: "The big blind calls and the small blind chooses: raise it or lose it.",
      },
    },
    {
      id: "ace-jack-loose-button",
      table: { spot: aceJackBig },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["3-bet", "linear"],
          kind: "act",
          prompt: "The button makes it $10 again.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've got 59% against what he raises.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Cheap and simple. You're letting him play for $10 when he'd play for $40.",
            },
            {
              id: "raise",
              act: "raise",
              to: 40,
              verdict: "best",
              why: "He raises too much and calls too much. That's two mistakes, and this charges him for both.",
            },
          ],
          explain:
            "Loose raiser who calls re-raises: good, better, best. Ace-jack is comfortably in “good”.",
        },
      ],
    },
    {
      id: "ace-jack-nit-early",
      table: { spot: aceJackUtg },
      tags: { level: 2, players: ["nit"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "domination", "blinds"],
          kind: "act",
          prompt:
            "Full table. The nit makes it $12 under the gun and everyone folds to your big blind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 40%, and even against a nit who raises 1 hand in 12 you've got 38% on paper. Then he bets an ace-high flop.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's the ace-high flop you'd be calling for, and it's the one that costs you most.",
            },
            {
              id: "raise",
              act: "raise",
              to: 48,
              verdict: "wrong",
              why: "You'd do this to a loose button. This is a nit in the first seat.",
            },
          ],
          explain:
            "Against a loose button these cards are a re-raise. Here they're a fold. The $2 you've already put in is the same $2.",
        },
      ],
    },
    {
      id: "misses-better",
      tags: { level: 1 },
      questions: [
        {
          id: "which-plays",
          think: "goal",
          concepts: ["realize-equity", "suited-connector"],
          kind: "choice",
          prompt:
            "Four hands with roughly the same chance on paper against a loose button. Which would you most like to have in the big blind?",
          options: [
            {
              id: "k4o",
              label: "K-4 offsuit",
              verdict: "wrong",
              why: "41% too, all of it tied up in one shaky pair.",
            },
            {
              id: "98s",
              label: "9-8 suited",
              verdict: "best",
              why: "41%, and when it misses the flop it often hasn't missed it completely.",
            },
            {
              id: "q8o",
              label: "Q-8 offsuit",
              verdict: "wrong",
              why: "41%, with the same trouble a queen lower.",
            },
            {
              id: "j9o",
              label: "J-9 offsuit",
              verdict: "fine",
              why: "Some straights in there. No flushes, and jacks that get outkicked.",
            },
          ],
          explain: "Equal on paper isn't equal at the table. Ask what the hand does when he bets.",
        },
      ],
    },
    {
      id: "seven-six-crowd",
      table: { spot: sevenSixCrowd },
      tags: { level: 2, players: ["rec", "station"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "the-price",
          think: "predict",
          concepts: ["pot-odds", "multiway"],
          kind: "number",
          prompt: "A raise and two callers. $33 in the middle, $8 to you. What do you need?",
          answer: 20,
          within: 2,
          unit: "%",
          explain: "8 ÷ 41 is 19.5%. Nearly half what you'd need against one player.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["implied-odds", "closing-the-action"],
          kind: "act",
          prompt: "You have [7h 6h] and nobody left behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "This is the right hand, the right price and the right people.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "It makes straights, flushes and two pair, and three people will pay to see them.",
            },
            {
              id: "raise",
              act: "raise",
              to: 70,
              verdict: "wrong",
              why: "Three of them, and one's a station. You'd be bluffing a committee.",
            },
          ],
          explain:
            "In a crowd, one pair is worth less and the big hidden hands are worth more. K-J offsuit is prettier here and wants to fold more often.",
        },
      ],
    },
    {
      id: "folded-to-the-small",
      table: { spot: foldedToSmall },
      tags: { level: 1, players: ["nit"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["open-raise", "nit"],
          kind: "act",
          prompt: "Everybody folds. It's you in the small blind and a nit in the big one.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "One person left, and he folds for a living.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "You've offered him a free flop, with position.",
            },
            {
              id: "raise",
              act: "raise",
              to: 8,
              verdict: "best",
              why: "He folds most of the time. When he doesn't, you know what you're up against.",
            },
          ],
          explain:
            "Raise or fold when you're first in, and here you'd raise a great deal more than Q-9 suited.",
        },
      ],
    },
    {
      id: "nines-maniac-steal",
      table: { spot: ninesSmall },
      tags: { level: 2, players: ["maniac", "station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["3-bet", "out-of-position", "maniac"],
          kind: "act",
          prompt: "The maniac raises the button. You're in the small blind, a station behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Nines are well ahead of a maniac's button.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The station comes too, and now you're first of three with a pair that hates overcards.",
            },
            {
              id: "raise",
              act: "raise",
              to: 45,
              verdict: "best",
              why: "Ahead of him, and it stops the station getting a cheap look.",
            },
          ],
          explain:
            "Raise or fold, and this is far too good to fold. Four times his raise and a bit more, because he won't leave.",
        },
      ],
    },
    {
      id: "early-raise-big-blind-raise",
      table: { spot: aceQueenEarly },
      tags: { level: 3, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "with-less",
          think: "read",
          concepts: ["3-bet", "closing-the-action"],
          kind: "choice",
          prompt:
            "You opened A-Q suited first in. The big blind makes it $38. Tap his seat. What would he have done with jacks?",
          options: [
            {
              id: "raise",
              label: "The same: made it $38",
              verdict: "wrong",
              why: "Then he'd be doing it with tens and ace-queen as well, and you'd have seen it by now.",
            },
            {
              id: "fold",
              label: "Folded to an early raise",
              verdict: "wrong",
              why: "He calls his blind a lot. He isn't folding jacks.",
            },
            {
              id: "call",
              label: "Called, and seen a flop",
              verdict: "best",
              why: "It ends the betting and costs $8. It's what he does with nearly everything.",
            },
          ],
          explain:
            "So it's better than jacks. That's queens, kings, aces and ace-king.\n\n Be careful which clue you're leaning on. That he hasn't re-raised tonight proves little: anybody goes an hour without queens or better and ace-king about half the time. What tells you is how easy the call was, and that he passed it up.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "implied-odds"],
          kind: "act",
          prompt: "$28 more to call, and he has $262 behind. You'd have position.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Every one of those hands beats yours, and three of the four contain your ace or queen.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You flop an ace, he has ace-king. You flop a queen, he has kings. Hearts won't come often enough to fix that.",
            },
            {
              id: "raise",
              act: "raise",
              to: 100,
              verdict: "wrong",
              why: "There's nothing in that list to push out.",
            },
          ],
          explain:
            "It hurts because it's A-Q suited. His range doesn't know that. Against queens and up and A-K you've got about 29%, and the price is 36.",
        },
      ],
    },
    {
      id: "defend-less",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-hands",
          think: "choose",
          concepts: ["blinds", "realize-equity"],
          kind: "sort",
          prompt: "Loose button, $10, you're in the big blind at $1/$2. Play or fold?",
          buckets: [
            { id: "play", label: "Play" },
            { id: "fold", label: "Fold" },
          ],
          items: [
            { id: "a4s", label: "A-4 suited", in: "play" },
            { id: "j6o", label: "J-6 offsuit", in: "fold" },
            { id: "33", label: "3-3", in: "play" },
            { id: "k5o", label: "K-5 offsuit", in: "fold", why: "A king and a problem." },
            { id: "jts", label: "J-T suited", in: "play" },
            { id: "q7o", label: "Q-7 offsuit", in: "fold" },
            { id: "kqo", label: "K-Q offsuit", in: "play" },
          ],
          explain:
            "The folds all make one pair with nothing to go with it. If somebody tells you to defend your blind, ask them which part of J-6 they'd like defended.",
        },
      ],
    },
  ],
};

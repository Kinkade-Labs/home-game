import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { gutshotBlankTurn, setBlankTurn, setHeartTurn, setNit, tag } from "./spots";

const kingsSlowRiver: Spot = {
  id: "bet-sizing.kk-slow-river",
  hero: "BTN",
  cards: "Ks Kh",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes: "Bets a king the first chance they get. Didn't here, twice.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 8s 3c", acts: "BB check, BTN check" },
    turn: { card: "5h", acts: "BB check, BTN bet 12, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};

const whaleTwoPair: Spot = {
  id: "bet-sizing.kj-whale-turn",
  hero: "BTN",
  cards: "Ks Jc",
  villains: {
    CO: { type: "whale", notes: "Seven hands in a row. Showed a pair of sevens for $85." },
  },
  line: {
    pre: "CO call, BTN raise 12, CO call",
    flop: { cards: "Kh Jd 7d", acts: "CO check, BTN bet 20, CO call" },
    turn: { card: "3s", acts: "CO check" },
  },
};

const aceKingRiver: Spot = {
  id: "bet-sizing.ak-queen-ace-river",
  stack: 300,
  hero: "CO",
  cards: "As Kc",
  villains: {
    BB: { type: "rec", notes: "Any ace is a good ace. Called $80 on a river with ace-four." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ad 9c 6h", acts: "BB check, CO bet 20, BB call" },
    turn: { card: "2s", acts: "BB check, CO bet 45, BB call" },
    river: { card: "Jd", acts: "BB check" },
  },
};

const jacksTurn: Spot = {
  id: "bet-sizing.jj-heart-draws",
  hero: "HJ",
  cards: "Jd Jc",
  villains: { BTN: { type: "rec", notes: "Came to draw." } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Th 8h 3c", acts: "HJ bet 20, BTN call" },
    turn: { card: "2s", acts: "" },
  },
};
const jacksRiver = vary(jacksTurn, {
  id: "bet-sizing.jj-heart-draws-river",
  line: {
    turn: { card: "2s", acts: "HJ check, BTN check" },
    river: { card: "4d", acts: "" },
  },
});

const straightTurn: Spot = {
  id: "bet-sizing.98-straight-turn",
  stack: 300,
  hero: "BTN",
  cards: "9c 8c",
  villains: { BB: { type: "rec", notes: "Calls pretty flops and complains about the turns." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js Td 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "7h", acts: "BB check" },
  },
};
const straightRiver = vary(straightTurn, {
  id: "bet-sizing.98-straight-river",
  line: {
    turn: { card: "7h", acts: "BB check, BTN bet 60, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
});

const HEARTS =
  "AhKh, AhTh, Ah9h, Ah8h, Ah7h, Ah5h, Ah3h, Ah2h, KhTh, Kh9h, KhJh, JhTh, Jh9h, Th9h, Th8h, 9h8h, 8h7h, 7h5h, Ah4h, 5h4h";

export const bigBets: Lesson = {
  id: "bet-sizing.big",
  title: "What a big bet is for",
  asks: "How do I know they'll pay it?",
  summary: "Work back from the worst hand at the top of their range.",
  teaches: ["value-target", "inelastic"],
  steps: [
    {
      id: "thirty-five",
      title: "Thirty-five is the popular answer",
      table: { spot: setBlankTurn },
      blocks: [
        {
          kind: "text",
          text: "Middle set. The [2s] did nothing for the hearts. There's $49 out there and they've checked again.\n\nMost people bet around $35 here. It feels solid: more than half, not showing off. Let's see who it's for.",
        },
        {
          kind: "question",
          question: {
            id: "price-check",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "inelastic"],
            prompt: "$35 or $75. They'd have raised sets and two pair on the flop.",
            buckets: [
              { id: "both", label: "Calls both" },
              { id: "changes", label: "Calls $35, folds to $75" },
              { id: "neither", label: "Folds to both" },
            ],
            items: [
              {
                id: "queens",
                label: "K-Q, Q-J, Q-T, Q-9 suited",
                hands: "KQ, QJ, QT, Q9s",
                in: "both",
              },
              { id: "hearts", label: "Two hearts", hands: HEARTS, in: "both" },
              {
                id: "seven-five",
                label: "7-5 suited",
                hands: "7c5c, 7d5d, 7s5s",
                in: "both",
                why: "Open-ended. They like open-ended.",
              },
              {
                id: "five-three",
                label: "5-3 suited, if they play it",
                hands: "53s",
                in: "both",
                why: "The deuce made it a straight. Four hands that have you beat, and ten cards that put you back in front.",
              },
              {
                id: "pairs",
                label: "T-T down to 7-7",
                hands: "TT-77",
                in: "neither",
                why: "They paid $12 to see if the queen was a joke. $35 says it wasn't.",
              },
              {
                id: "small",
                label: "5-5, and a four with no hearts",
                hands: "55, As4s, Ac4c, 5s4s, 5c4c",
                in: "neither",
              },
            ],
            explain:
              "Look at the bucket in the middle. Nothing went in it. If you squeezed tens or nines in there you've met a more hopeful rec than we have, and it's still a small pile.\n\nSo $35 and $75 get called by the same people. That leans on who's sitting there. A rec with top pair on a blank turn isn't doing sums, and a rec with a flush draw is only looking at the one card to come. Put a careful player in the seat and queen-nine moves to the middle bucket.",
          },
        },
      ],
    },
    {
      id: "the-discount",
      title: "A discount for people who weren't shopping around",
      table: { spot: setBlankTurn },
      blocks: [
        {
          kind: "math",
          title: "About 65 hands call either way",
          lines: [
            { say: "$35 from each", sum: "35 * 65", is: 2275, unit: "$" },
            { say: "$75 from each", sum: "75 * 65", is: 4875, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Betting $35 doesn't keep fours in. They're gone at $35. It doesn't keep tens in either, not for long. What it does is give a half-price sale to queens and hearts, who had their wallets out.\n\nAnd $18? That one's at least coherent. It really does keep tens and fours. You'd be choosing thirty-odd small pairs at $18 over 65 good customers at $75.",
        },
        {
          kind: "question",
          question: {
            id: "now-bet",
            kind: "size",
            think: "choose",
            concepts: ["inelastic", "value-target"],
            prompt: "Your set of sixes. Set the price.",
            from: 0.25,
            to: 2.5,
            bands: [
              {
                upTo: 0.45,
                verdict: "wrong",
                why: "Keeps everybody, and charges the queens and hearts next to nothing.",
              },
              {
                upTo: 0.95,
                verdict: "fine",
                why: "It makes money. The small pairs have left and the queens are getting it half price.",
              },
              { upTo: 1.15, verdict: "fine", why: "Better. They've got more in them." },
              {
                upTo: 1.7,
                verdict: "best",
                why: "$60 to $85. A queen grumbles and calls. A heart doesn't even grumble.",
              },
              {
                upTo: 2.5,
                verdict: "fine",
                why: "You're testing how much Q-9 loves its queen. Some of them do.",
              },
            ],
            explain:
              "Bigger than the pot sounds wild and it's quite calm. You've got a set, their big hands went away on the flop, and the hands left can't fold a turn like this.",
          },
        },
      ],
    },
    {
      id: "worst-at-the-top",
      title: "The worst hand at the top",
      table: { spot: setBlankTurn },
      blocks: [
        {
          kind: "text",
          text: "So how big is big? You could guess a fraction. Here's a better way, in three questions.\n\n1. After what they've done, what's the **top** of their range? Queens and good draws.\n2. Which of those is the **worst**? Q-9, Q-8 suited.\n3. What will *that* one pay?\n\nThat's the size. Go past it and you lose a slice of your customers; stop short and you undercharge every one of them.",
        },
        {
          kind: "question",
          question: {
            id: "why-the-worst",
            kind: "choice",
            think: "predict",
            concepts: ["value-target"],
            prompt: "Why price it for Q-9 and not for K-Q, which would pay more?",
            options: [
              {
                id: "beat",
                label: "Because K-Q might have me beat",
                verdict: "wrong",
                why: "You've got a set. K-Q would love to have you beat.",
              },
              {
                id: "all",
                label: "Because that way all the queens pay",
                verdict: "best",
                why: "Price it for the weakest one you want and everyone above it comes along.",
              },
              {
                id: "likely",
                label: "Because Q-9 is the hand they have most often",
                verdict: "wrong",
                why: "There are four times as many K-Qs. It isn't about which is likely, it's about who's first to leave.",
              },
            ],
            explain:
              "Same idea as finding their number, pointed at a group. (Solvers love a big bet on a blank turn after a wet flop, too. This is one play you can lift straight out of the book.) The weakest member sets the price for all of it. If the weakest is so few hands that losing it doesn't matter, skip it and price for the next one up.",
          },
        },
      ],
    },
    {
      id: "capped-not-a-size",
      title: "“They're capped” isn't a size",
      table: { spot: kingsSlowRiver },
      blocks: [
        {
          kind: "text",
          text: "People learn that a range with no big hands in it is {capped}, and then learn “capped, so bet big”. Try it here.\n\nTop set. You checked the flop to let them bet, they didn't, and you got $12 out of them on the turn. They bet kings when they have them. So they're capped, no question: there's hardly a king in there.",
        },
        {
          kind: "question",
          question: {
            id: "capped-and-empty",
            kind: "act",
            think: "choose",
            concepts: ["capped", "elastic"],
            prompt: "$45 in the middle. They check the river.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Eights and sevens still have a bit of curiosity in them.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.38,
                verdict: "best",
                why: "An eight, a five, pocket sevens: that's what they have, and that's what it pays.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Eights fold. You've priced it for a king, and we just said there isn't one.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.6,
                verdict: "wrong",
                why: "Capped, yes. With nothing that can pay you.",
              },
            ],
            explain:
              "Two capped ranges, two sizes. On the queen-six-four turn, the hands left were queens and flush draws, which pay. Here the same checks that got rid of the kings got rid of everybody who had money to spend.\n\nCapped tells you what's missing. The size comes from what's *left*.",
          },
        },
        {
          kind: "compare",
          head: ["", "Q-6-4-2 turn", "K-8-3-5-2 river"],
          rows: [
            ["Missing", "Sets, two pair", "Kings and up"],
            ["Left", "Queens, hearts", "Eights, fives, small pairs"],
            ["The worst one pays", "About $75", "About $17"],
          ],
        },
      ],
    },
    {
      id: "now-or-later",
      title: "They pay now, or they don't",
      table: { spot: jacksTurn },
      blocks: [
        {
          kind: "text",
          text: "One more reason for big, and it's about the clock. Jacks on [Th 8h 3c 2s]. $67 in the middle. This person came to draw, and there's one card left to draw to.\n\nSome people check here and plan to bet the river when it comes safe. Look at who's still around when it does.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays-later",
            kind: "pick",
            think: "predict",
            concepts: ["inelastic", "wet"],
            prompt: "Which of these pay a big bet now and nothing at all on a blank river?",
            options: [
              { id: "ace-hearts", label: "[Ah 5h]", right: true },
              {
                id: "queen-jack",
                label: "[Js 9s]",
                right: true,
                why: "Open-ended now, jack-high later.",
              },
              {
                id: "ace-ten",
                label: "[Ac Td]",
                right: false,
                why: "Top pair pays now and pays something later too.",
              },
              { id: "nine-seven", label: "[9c 7c]", right: true },
              {
                id: "eights",
                label: "[8d 7s]",
                right: false,
                why: "Mostly folds a big one now, and might find a small one later.",
              },
            ],
            explain:
              "Draws are the best customers in poker for exactly as long as there's a card to come. Bet $60 now. If you wait for the safe river, you've waited for them to leave.",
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
            id: "sixes",
            title: "Sixes on Q-6-4-2",
            start: {
              table: { spot: setBlankTurn },
              question: {
                id: "start",
                kind: "choice",
                think: "predict",
                concepts: ["value-target", "inelastic"],
                prompt: "You're about to bet $75. Whose number did you use?",
                options: [
                  {
                    id: "weak-queen",
                    label: "The weakest queen",
                    verdict: "best",
                    why: "It's the first of the good customers to leave.",
                  },
                  {
                    id: "tens",
                    label: "Pocket tens",
                    verdict: "wrong",
                    why: "They're not paying $35, never mind this.",
                  },
                  {
                    id: "nut-draw",
                    label: "The ace-high flush draw",
                    verdict: "fine",
                    why: "It's in the paying group. It'd go higher than a weak queen would, so it isn't the one setting the limit.",
                  },
                ],
                explain: "The worst hand you still want. Everything above it comes for free.",
              },
            },
            twists: [
              {
                id: "heart",
                changes: "board",
                from: "start",
                say: "The turn is the [2h]. Three hearts out there.",
                table: { spot: setHeartTurn },
                question: {
                  id: "heart",
                  kind: "act",
                  think: "choose",
                  concepts: ["elastic", "scare-card"],
                  prompt: "They check. You still have a set, and ten cards that fill it up.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You see a free river with ten cards that make it all right again. A bit timid against queens.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.45,
                      verdict: "best",
                      why: "Queens pay a small bet out of habit, and a flush will raise and tell you.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "Now $75 is a price only a flush enjoys. A queen without a heart is mostly leaving.",
                    },
                  ],
                  explain:
                    "The hearts jumped from “pays because it can't fold” to “pays because it's winning”. And the queens got nervous. If they raise, look at the price: ten outs is about 23%, and a full house against a flush gets paid.",
                },
                shift:
                  "The top of their range used to be queens. One card put flushes on top of it and turned the queens into listeners.",
              },
              {
                id: "eight-seven",
                changes: "cards",
                from: "start",
                say: "Back to the [2s]. You have [8d 7d]: eight-high and a {gutshot}.",
                table: { spot: gutshotBlankTurn },
                question: {
                  id: "eight-seven",
                  kind: "act",
                  think: "choose",
                  concepts: ["fold-equity", "inelastic", "capped"],
                  prompt: "Same turn, same person, same check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Two hands in three aren't folding to any normal bet. Take the {free-card}.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.7,
                      verdict: "fine",
                      why: "Folds tens and fours, about a third of what they have. You need 41%, and the gutshot and a good river help you out.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "Folds the same tens and fours for twice the money.",
                    },
                  ],
                  explain:
                    "Everything that made this a lovely turn for a set makes it a poor one for nothing. They're capped, and they aren't folding. Those were two separate questions all along.\n\nThe case for $75 needs a second bullet: they call now, and then a big river bet folds the queens. Deep enough, against someone who can do that, it's a real play. Have the river in mind before you start.",
                },
                shift:
                  "Their range didn't move a card. You went from wanting calls to wanting folds, and they've only got one of those in stock.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Your sixes again. The big blind is a nit who folded king-queen on a queen-high board to $70.",
                table: { spot: setNit },
                question: {
                  id: "nit",
                  kind: "act",
                  think: "choose",
                  concepts: ["nit", "elastic"],
                  prompt: "$49 in the middle. What's a queen worth to this one?",
                  options: [
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "Safe, and they'd have managed a bit more.",
                    },
                    {
                      id: "sixty",
                      act: "bet",
                      size: 0.65,
                      verdict: "best",
                      why: "$30: a queen can live with it. You've seen where it can't.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "They showed you this one. The queen folds.",
                    },
                  ],
                  explain:
                    "Look, it's $30, near enough the bet we were laughing at. Two-thirds of the pot was never the problem. Betting it at someone who'd pay $75 was. This person has a number between the two, so here it's right.",
                },
                shift:
                  "Same three questions. The top is still queens, the worst is A-Q or K-Q now, and what it'll pay has halved.",
              },
            ],
            lesson:
              "Three questions each time: what's at the top, which is the worst of those, what will it pay. The card changed the first answer, the nit changed the last, and with nothing in your hand there was nobody you wanted a call from.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I didn't want to scare them off”",
          text: "Scare *who* off? If it's a queen on a blank turn, it doesn't scare. If it's pocket fours, it was leaving anyway. Most bets that are too small are kindness to someone who never asked for it.",
        },
      ],
    },
  ],
  takeaways: [
    "Top of their range, worst hand in it, what does that one pay? That's your big bet.",
    "If two sizes get called by the same hands, the smaller one's a discount.",
    "Capped tells you what's missing. The size comes from what's left.",
    "Draws pay on the turn. By the river they've paid or they've gone.",
  ],
  drills: [
    {
      id: "worst-ace",
      table: { spot: aceKingRiver },
      tags: tag(2, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "which-hand",
          kind: "choice",
          think: "predict",
          concepts: ["value-target"],
          prompt:
            "Ace-king on [Ad 9c 6h 2s Jd]. They called $20 and $45. Which hand should set your river size?",
          options: [
            {
              id: "ace-queen",
              label: "[Ac Qc]",
              verdict: "wrong",
              why: "It pays more than the rest, so it can't tell you where the rest stop.",
            },
            {
              id: "ace-four",
              label: "[Ah 4h]",
              verdict: "best",
              why: "The worst hand that's still calling. Every better ace follows it in.",
            },
            {
              id: "nine",
              label: "[Ts 9s]",
              verdict: "wrong",
              why: "Third pair after $65 of bets. It was leaving on this street whatever you did.",
            },
          ],
          explain:
            "The top of what's left is aces. The weakest ace sets the price. Price for A-Q and you lose half the aces; price for a nine and you undercharge all of them.",
        },
        {
          id: "set-it",
          kind: "size",
          think: "choose",
          concepts: ["value-target", "inelastic"],
          prompt: "$151 in the middle, $225 behind. Set it for ace-four.",
          from: 0.2,
          to: 1.45,
          bands: [
            {
              upTo: 0.4,
              verdict: "wrong",
              why: "They paid $80 with that hand on a river. In a smaller pot.",
            },
            { upTo: 0.54, verdict: "fine", why: "Sure thing. A little under." },
            {
              upTo: 0.85,
              verdict: "best",
              why: "$85 to $130. More than you've seen, not wildly more.",
            },
            {
              upTo: 1.45,
              verdict: "fine",
              why: "A-Q and A-T pay. The little aces start to feel little, and what's left is more and more two pair.",
            },
          ],
          explain:
            "You have evidence for $80 and a reason to go past it. You don't have evidence for $225. Rivers are where even good customers begin to count.",
        },
      ],
    },
    {
      id: "whale-kj",
      table: { spot: whaleTwoPair },
      tags: tag(1, "turn", "in", "single", "normal", "whale"),
      questions: [
        {
          id: "size",
          kind: "act",
          think: "choose",
          concepts: ["whale", "inelastic"],
          prompt: "Two pair, blank turn. $67 in the middle, $168 behind.",
          options: [
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "wrong",
              why: "They showed a seven for $85.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.1,
              verdict: "best",
              why: "Kings, jacks, sevens, diamonds: they're all “calls both”. And $75 leaves $93, a very easy river bet.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "They might well. A couple of the sevens find the one fold they had in them.",
            },
          ],
          explain:
            "Who's the worst hand at the top? For this person, “the top” starts at a pair of sevens. Price for the sevens and it's still more than the pot.",
        },
      ],
    },
    {
      id: "survivors",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "by-survivors",
          kind: "sort",
          think: "choose",
          concepts: ["capped", "value-target"],
          prompt:
            "You have a very strong hand each time, and they've shown they don't have one. Here's what's left in their range. Big bet or small?",
          buckets: [
            { id: "big", label: "Big" },
            { id: "small", label: "Small" },
          ],
          items: [
            { id: "a", label: "Top pair and flush draws, turn", in: "big" },
            { id: "b", label: "Third pair and ace-high, river", in: "small" },
            { id: "c", label: "Weak aces on [Ac 8d 3s], station", in: "big" },
            {
              id: "d",
              label: "Kings and queens on an ace-high river",
              in: "small",
              why: "One more small one, and that's them done.",
            },
            { id: "e", label: "Pair-and-draw hands, wet turn", in: "big" },
            {
              id: "f",
              label: "Draws that all missed, river",
              in: "small",
              why: "Small at best. There might be nobody.",
            },
          ],
          explain:
            "All six are capped. Three of them can pay. “They can't have it” is only the first half of a value bet; the second half is “and what they've got calls”.",
        },
      ],
    },
    {
      id: "who-folds-less-for-more",
      table: { spot: straightTurn },
      tags: tag(2, "turn", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "strange-hand",
          kind: "choice",
          think: "predict",
          concepts: ["inelastic", "elastic"],
          prompt:
            "You've made the straight. $51 in the middle and you're choosing between $30 and $60. Which hand does $30 keep that $60 loses?",
          options: [
            {
              id: "jack",
              label: "[Ac Jc]",
              verdict: "wrong",
              why: "Top pair, top kicker, on the turn. It's calling $60.",
            },
            {
              id: "spades",
              label: "[Ks 9s]",
              verdict: "wrong",
              why: "A flush draw and a straight draw. You couldn't lose it if you tried.",
            },
            {
              id: "fours",
              label: "[Ah 4h], and not much else",
              verdict: "best",
              why: "Bottom pair. You could keep it for $30, once.",
            },
            {
              id: "nothing",
              label: "[Ad Kd]",
              verdict: "wrong",
              why: "Two overcards and a gutshot on the flop; by now most of them call either or neither.",
            },
          ],
          explain:
            "If the only thing the smaller bet saves is a pair of fours, you're running a sale for fours. Bet $60, or a little more.",
        },
      ],
    },
    {
      id: "now-or-later-jj",
      tags: tag(2, "turn", "out", "single", "normal", "rec"),
      questions: [],
      whatIf: {
        id: "jacks",
        title: "Jacks, and a table full of draws",
        start: {
          table: { spot: jacksTurn },
          question: {
            id: "turn",
            kind: "act",
            think: "choose",
            concepts: ["inelastic", "wet"],
            prompt: "$67 in the middle. You're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "A free card for hearts, jack-nine, nine-seven and any ace.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "wrong",
                why: "$20 is a price they'd pay with nothing. They have something.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.9,
                verdict: "best",
                why: "Tens and draws both call $60, and the draws are only here for one more street.",
              },
            ],
            explain:
              "They called the flop on ten-eight with two hearts, and they came to draw. The deuce missed everybody. Charge now.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "Suppose you'd checked instead, and they checked too. The river is the [4d].",
            table: { spot: jacksRiver },
            question: {
              id: "river",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "elastic"],
              prompt: "Still $67. Everything missed. You're first again.",
              options: [
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "A ten pays about $35. An eight might.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 1.2,
                  verdict: "fine",
                  why: "Only a ten calls it. If they never fold one it's about as good. You've lost the eights and all the draws.",
                },
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "They might bet a busted draw. Then you'd need to call it.",
                },
              ],
              explain:
                "You're left with tens and eights, at a river price. The hearts would have paid $60 on the turn. That's what the check cost.",
            },
            shift:
              "You're as far ahead as you were a card ago. The people who'd have paid for it have gone.",
          },
        ],
        lesson: "A big turn bet with a good hand is often just collecting while the shop's open.",
      },
    },
    {
      id: "slow-kings",
      table: { spot: kingsSlowRiver },
      tags: tag(2, "river", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "what-is-left",
          kind: "pick",
          think: "read",
          concepts: ["capped", "range"],
          prompt:
            "They checked the flop, checked and called $12 on the turn, checked the river. What fits?",
          options: [
            { id: "eight", label: "[Ah 8h]", right: true },
            {
              id: "king",
              label: "[Kc Qc]",
              right: false,
              why: "This person bets a king the first chance they get.",
            },
            { id: "sevens", label: "[7s 7c]", right: true },
            { id: "five", label: "[6d 5d]", right: true },
            {
              id: "king-eight",
              label: "[Kc 8c]",
              right: false,
              why: "Two pair wouldn't have sat still for two streets.",
            },
          ],
          explain:
            "One small pair, over and over. So with the best hand possible, short of a straight, you're selling something cheap.",
        },
        {
          id: "how-much",
          kind: "number",
          think: "predict",
          concepts: ["value-target"],
          prompt:
            "About 55 of their hands call $15. About a dozen would call $45. How much more does $15 collect, over all of them? In dollars.",
          hint: "Two multiplications and a take-away.",
          answer: 285,
          within: 40,
          unit: "$",
          explain:
            "55 × 15 is $825. 12 × 45 is $540. And that dozen isn't twelve happy customers: some of them have the straight.",
        },
      ],
    },
    {
      id: "draw-price",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "their-odds",
          kind: "number",
          think: "predict",
          concepts: ["pot-odds"],
          prompt:
            "You bet $75 into $49 with one card to come, and a flush draw calls. What share did they need to win?",
          hint: "Their $75 over everything, once it's in.",
          answer: 38,
          within: 3,
          unit: "%",
          explain:
            "75 ÷ 199 is 38%, and they get there about 20% of the time. They can win a bit back when a heart comes, so don't pay off the river with your eyes shut. Even so, you'd sell that ticket all night.",
        },
      ],
    },
    {
      id: "paint-the-payers",
      tags: { level: 2, players: ["rec"], multiway: false },
      questions: [
        {
          id: "paint",
          kind: "range",
          think: "read",
          concepts: ["value-target", "inelastic"],
          prompt:
            "You have [6s 6c] on [Qh 6h 4d 2s]. A rec called $12 on the flop. Paint the *pairs* that call $75.",
          hint: "Which pair on this board doesn't feel like folding?",
          dead: "6s 6c Qh 6h 4d 2s",
          must: "KQ, QJ, QT",
          not: "TT-77, 55",
          explain:
            "It's queens, and just queens. The rest of the money comes from hearts and 7-5, which the grid can't show you by suit. A four with two hearts is in there too, for the hearts. If your painting reached down to nines, ask yourself when you last saw somebody pay $75 with nines on a queen-high board.",
        },
      ],
    },
    {
      id: "straight-to-river",
      tags: tag(3, "turn", "in", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "straight",
        title: "Nine-eight, two streets",
        start: {
          table: { spot: straightTurn },
          question: {
            id: "turn",
            kind: "size",
            think: "choose",
            concepts: ["inelastic", "value-target"],
            prompt: "The nut straight on [Js Td 4s 7h]. $51 in the middle, $275 behind. How much?",
            from: 0.25,
            to: 2.5,
            bands: [
              { upTo: 0.6, verdict: "wrong", why: "Jacks and spades would pay twice this." },
              { upTo: 0.92, verdict: "fine", why: "Good bet. They'd go a bit further." },
              {
                upTo: 1.6,
                verdict: "best",
                why: "$50 to $80. Jacks, tens with a draw, spades: all still in.",
              },
              { upTo: 2.5, verdict: "fine", why: "The jacks begin to wonder. The spades don't." },
            ],
            explain:
              "Lots of hands with a pair and a draw, one card to come, and you have the best hand possible. Price it for a jack.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $60 and got called. The river is the [2d]. $171 in the middle, $215 behind.",
            table: { spot: straightRiver },
            question: {
              id: "river",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "elastic"],
              prompt: "The spades missed. They check.",
              options: [
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "wrong",
                  why: "A jack just paid $60. It isn't going to be offended by more than $50.",
                },
                {
                  id: "good",
                  act: "bet",
                  size: 0.65,
                  verdict: "best",
                  why: "A jack is the customer now, and rivers make jacks careful.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "fine",
                  why: "Two pair and stubborn jacks pay it. At a $1/$2 table $215 is a lot of money for one pair.",
                },
              ],
              explain:
                "The turn bet was more than the pot and this one's two-thirds. They're both priced for a jack. A jack pays more freely when it still has company.",
            },
            shift:
              "The target stayed the same. The street changed how much it'll pay compared with the pot, and in dollars it still went up.",
          },
        ],
        lesson:
          "Don't carry the fraction from street to street. Carry the hand you're pricing for.",
      },
    },
  ],
};

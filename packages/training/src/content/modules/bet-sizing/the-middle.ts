import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceJackRiver, tag } from "./spots";

const aceJackStation = vary(aceJackRiver, {
  id: "bet-sizing.aj-quiet-river-station",
  villains: { BB: { type: "station", notes: "Paid $140 with second pair last orbit." } },
});
const aceJackMissed = vary(aceJackRiver, {
  id: "bet-sizing.aj-clubs-missed",
  line: {
    flop: { cards: "Jc 7c 3h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "9h", acts: "BB check" },
  },
});

const twoPairTurn: Spot = {
  id: "bet-sizing.at-two-pair-turn",
  hero: "CO",
  cards: "As Tc",
  villains: { BB: { type: "rec", notes: "Draws to everything, folds the river when it misses." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ah Td 6d", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "3s", acts: "BB check" },
  },
};

const kingQueenReg: Spot = {
  id: "bet-sizing.kq-middle-river",
  stack: 300,
  hero: "HJ",
  cards: "Kh Qs",
  villains: {
    CO: { type: "reg", notes: "Pays one sensible bet with top pair. Two, no." },
  },
  line: {
    pre: "HJ raise 10, CO call",
    flop: { cards: "Kd 8c 4s", acts: "HJ bet 12, CO call" },
    turn: { card: "7d", acts: "HJ bet 35, CO call" },
    river: { card: "3h", acts: "" },
  },
};

const queenNineMissed: Spot = {
  id: "bet-sizing.q9-missed-river",
  stack: 300,
  hero: "BTN",
  cards: "Qh 9h",
  villains: { BB: { type: "rec", notes: "Folded an ace-high board once with a jack. Quickly." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd Ts 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Ac", acts: "BB check" },
  },
};

export const theMiddle: Lesson = {
  id: "bet-sizing.the-middle",
  title: "The two-thirds habit",
  asks: "Who is a two-thirds bet actually for?",
  summary: "Sometimes there's somebody in the middle. Check before you bet as if there were.",
  teaches: ["elastic", "value-target"],
  steps: [
    {
      id: "a-good-one",
      title: "A middling bet, on trial",
      table: { spot: aceJackRiver },
      blocks: [
        {
          kind: "text",
          text: "We've been rude about two-thirds of the pot. It lost the small pairs, it undercharged the queens, and on the ace-queen turn it came dead last. So here's top pair on a quiet river. $101 out there.",
        },
        {
          kind: "question",
          question: {
            id: "aj-river",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "value-target"],
            prompt: "They pay one more bet with a jack, and fold one to a really big bet.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "There are worse jacks, and they pay.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.35,
                verdict: "best",
                why: "It gets the nines and tens as well as the jacks. Smaller bet, twice the customers.",
              },
              {
                id: "middle",
                act: "bet",
                to: 75,
                verdict: "best",
                why: "K-J, Q-J and J-T pay $75. They don't pay $150.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You've been told what a jack does here.",
              },
            ],
            explain:
              "So a bet of three-quarters of the pot can be right. Nothing wrong with the number. What it had this time was a customer: a hand that says yes to $75 and no to $150. $35 has customers too, and in a minute you'll see that the two come out level.",
          },
        },
      ],
    },
    {
      id: "one-test",
      title: "One test",
      table: { spot: aceJackRiver },
      blocks: [
        {
          kind: "callout",
          tone: "key",
          title: "Who's it for?",
          text: "Name a hand that calls this bet and folds to the next size up. If you can, the middle is doing something. If you can't, you're between two better bets.",
        },
        {
          kind: "question",
          question: {
            id: "sort-river",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "combo"],
            prompt: "Three prices on this river: $35, $75, $150. Where does each hand get off?",
            buckets: [
              { id: "small", label: "Pays $35 at most" },
              { id: "middle", label: "Pays $75 at most" },
              { id: "all", label: "Pays all three" },
              { id: "none", label: "Pays nothing" },
            ],
            items: [
              {
                id: "jacks",
                label: "K-J, Q-J, J-T, J-8 suited",
                hands: "KJ, QJ, JT, J8s",
                in: "middle",
              },
              { id: "pairs", label: "T-T and 8-8", hands: "TT, 88", in: "small" },
              { id: "nines", label: "A-9, T-9 and 9-8 suited", hands: "A9, T9s, 98s", in: "small" },
              {
                id: "missed",
                label: "K-Q, and Q-T suited",
                hands: "KQ, QTs",
                in: "none",
                why: "One had a {gutshot}, the other was open-ended. Neither got there.",
              },
              {
                id: "set",
                label: "9-9, which turned a set and kept quiet",
                hands: "99",
                in: "all",
                why: "They raise most big hands on the turn. Most isn't all.",
              },
            ],
            explain:
              "26 jacks stop somewhere between $75 and $150. That's a real group with a real price, and it's in the middle. 27 smaller pairs stop at about $35. And three hands beat you and pay whatever you ask.",
          },
        },
        {
          kind: "math",
          title: "Calls you win, less calls you lose",
          lines: [
            { say: "$35, jacks and small pairs", sum: "35 * (26 + 27 - 3)", is: 1750, unit: "$" },
            { say: "$75, jacks", sum: "75 * (26 - 3)", is: 1725, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "$25 apart, over the lot. Call it a tie, and let a read break it.\n\nIf they called the turn with every nine in the deck, $35. If they're a bit tighter, $75. And each hand that beats you costs $75 at one price and $35 at the other, so if this person sits on two pair and straights, go small.\n\nBoth bets have names on them. That's all we're asking.",
        },
      ],
    },
    {
      id: "empty-again",
      title: "When there's no one there",
      table: { spot: twoPairTurn },
      blocks: [
        {
          kind: "text",
          text: "Two pair on the turn, two diamonds about, $51 in the middle. The habit says $35. Run the test: who calls $35 and folds to $60?",
        },
        {
          kind: "question",
          question: {
            id: "who-is-35-for",
            kind: "choice",
            think: "predict",
            concepts: ["elastic", "inelastic"],
            prompt: "Which of these is $35 for?",
            options: [
              {
                id: "ace",
                label: "[Ac 7c]",
                verdict: "wrong",
                why: "An ace on the turn. It's calling $60.",
              },
              {
                id: "diamonds",
                label: "[Kd Jd]",
                verdict: "wrong",
                why: "Flush draw, gutshot, and a hopeful nature. Calls $60.",
              },
              {
                id: "six",
                label: "[8s 6s]",
                verdict: "wrong",
                why: "Bottom pair with an ace out there. $35 is already too much.",
              },
              {
                id: "nobody",
                label: "None of those",
                verdict: "best",
                why: "Aces and draws pay more, sixes pay less. Perhaps a stray ten, and there are only two of those left.",
              },
            ],
            explain:
              "Nobody. The hands that call are comfortable at $60, and the ones that won't call $60 mostly won't call $35. So the middling bet picks up a small bet's fold and a big bet's discount in one go.",
          },
        },
        {
          kind: "question",
          question: {
            id: "replace-it",
            kind: "act",
            think: "choose",
            concepts: ["inelastic", "value-bet"],
            prompt: "So replace it. What do you bet?",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "wrong",
                why: "Keeps the sixes. Meanwhile a dozen draws see the river for $15.",
              },
              {
                id: "habit",
                act: "bet",
                size: 0.67,
                verdict: "fine",
                why: "It makes money. It's just that everybody who calls it had more.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.2,
                verdict: "best",
                why: "Aces and diamonds, at full price, while the diamonds are still interested.",
              },
            ],
            explain:
              "The repair isn't “bet bigger”. It's “pick somebody”. Here the somebody was aces and draws, and they happen to like it big.",
          },
        },
      ],
    },
    {
      id: "flop-or-later",
      title: "Flops are different",
      blocks: [
        {
          kind: "text",
          text: "On the flop, half the pot passes the test all the time. Nobody's said anything yet. They've got nines, sixes, ace-high, {gutshot|gutshots}, sets, the lot, and quite a few of those call $12 and fold to $25. There's a real middle.\n\nThen they call, and call again, and each call sends the undecided home. By the river it's mostly people who can't fold and people who can't call. The middle doesn't disappear every time. It does get thin.",
        },
        {
          kind: "compare",
          head: ["", "Flop", "Turn and river"],
          rows: [
            ["Who's there", "Everything", "Whoever paid already"],
            ["Undecided hands", "Lots", "Few"],
            ["Half the pot", "A sensible default", "Needs a name on it"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "where-half-pot",
            kind: "sort",
            think: "choose",
            concepts: ["elastic"],
            prompt: "Half to two-thirds of the pot. Is somebody in the middle?",
            buckets: [
              { id: "yes", label: "Yes, I can name them" },
              { id: "no", label: "No: go smaller or bigger" },
            ],
            items: [
              {
                id: "flop-set",
                label: "Set on [Jh 8h 3c], button against big blind",
                in: "yes",
                why: "Eights, tens, gutshots call it. Big hands still raise it.",
              },
              {
                id: "blank-turn",
                label: "Set on [Jh 8h 3c 2s], they called the flop",
                in: "no",
                why: "Jacks and hearts, both comfortable with more.",
              },
              {
                id: "weak-kicker",
                label: "A-K on a king-high river, against a careful K-T",
                in: "yes",
                why: "Pays a medium bet, folds a big one.",
              },
              {
                id: "split",
                label: "River where they have a flush or a missed straight draw",
                in: "no",
                why: "One pays anything, the other pays nothing.",
              },
              { id: "nit-queen", label: "Turn, a nit with one good pair", in: "yes" },
            ],
            explain:
              "The three yeses have a hand you can say out loud. If a middling bet ever feels right “in general”, that's the habit talking.\n\nSolvers do bet middling sizes on all three streets. They're juggling a whole range against someone who defends perfectly. You've got one hand and one person.",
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
            id: "aj",
            title: "Ace-jack on a quiet river",
            start: {
              table: { spot: aceJackRiver },
              question: {
                id: "start",
                kind: "choice",
                think: "predict",
                concepts: ["value-target"],
                prompt: "You're betting $75. Who's it for?",
                options: [
                  {
                    id: "jacks",
                    label: "Worse jacks",
                    verdict: "best",
                    why: "K-J, Q-J, J-T. Yes at $75, no at $150.",
                  },
                  {
                    id: "nines",
                    label: "Nines and tens",
                    verdict: "wrong",
                    why: "Those want it at $35.",
                  },
                  {
                    id: "two-pair",
                    label: "Two pair, for the thin value",
                    verdict: "wrong",
                    why: "Two pair has you beat. It'll thank you.",
                  },
                ],
                explain: "One group, one price. Now move things around it.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "The big blind is a station who paid $140 with second pair.",
                table: { spot: aceJackStation },
                question: {
                  id: "station",
                  kind: "act",
                  think: "choose",
                  concepts: ["station", "inelastic"],
                  prompt: "$101 in the middle.",
                  options: [
                    {
                      id: "third",
                      act: "bet",
                      size: 0.35,
                      verdict: "wrong",
                      why: "They paid $140 with *second* pair.",
                    },
                    {
                      id: "middle",
                      act: "bet",
                      to: 75,
                      verdict: "fine",
                      why: "Fine money. It's for someone who'd stop at $75, and this one doesn't.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.4,
                      verdict: "best",
                      why: "$140, the number they've already paid with worse.",
                    },
                  ],
                  explain:
                    "The jacks used to stop at $75. Now they don't, and the nines don't either. There's nobody who calls $75 and folds to $140, so the middle has no job.",
                },
                shift:
                  "The worse hands are all still there. The test just couldn't find one that stops at $75, so you went straight past the middle.",
              },
              {
                id: "clubs",
                changes: "board",
                from: "start",
                say: "The first rec again, a different runout: [Jc 7c 3h 2d 9h]. A flush draw was there all along and missed.",
                table: { spot: aceJackMissed },
                question: {
                  id: "clubs",
                  kind: "act",
                  think: "choose",
                  concepts: ["value-target", "elastic"],
                  prompt: "A big chunk of their range is now broken clubs.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.2,
                      verdict: "wrong",
                      why: "If it's to tempt the clubs, they've got king-high and no pair. They're not tempted.",
                    },
                    {
                      id: "middle",
                      act: "bet",
                      to: 75,
                      verdict: "best",
                      why: "Still for worse jacks. They still pay $75.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Some of them would bet a busted draw. This one hasn't shown you that, and the jacks were paying.",
                    },
                  ],
                  explain:
                    "They fold more often on this river, and it's tempting to react. But those hands fold to everything, so they've got no say in the size. The hand you're betting for hasn't changed its mind.",
                },
                shift:
                  "Half their range turned into junk and your bet didn't move a dollar. It was never for that half.",
              },
            ],
            lesson:
              "The station took away the customer, so the bet moved. The missed clubs took away a crowd who weren't buying, so it didn't.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“It felt about right”",
          text: "Two-thirds feels right because it can't look silly. Nobody ever got laughed at for $75. That's comfort, and comfort is why it turns up on so many turns where something else was better.",
        },
      ],
    },
  ],
  takeaways: [
    "Before a middling bet: name a hand that calls it and folds to the next one up.",
    "On flops you often can. After two calls you often can't.",
    "Can't name anybody? The size isn't the problem. You haven't picked who you're betting for.",
  ],
  drills: [
    {
      id: "habit-or-target",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "six-bets",
          kind: "sort",
          think: "goal",
          concepts: ["value-target", "elastic"],
          prompt: "Six people explain their two-thirds-pot bet. Habit, or a real target?",
          buckets: [
            { id: "target", label: "There's somebody there" },
            { id: "habit", label: "Habit" },
          ],
          items: [
            { id: "a", label: "“K-T pays this. It wouldn't pay the pot.”", in: "target" },
            { id: "b", label: "“I didn't want to bet too much or too little.”", in: "habit" },
            {
              id: "c",
              label: "“It's a flop. Sevens call this and fold to more.”",
              in: "target",
            },
            {
              id: "d",
              label: "“I wanted to charge the draws a bit.”",
              in: "habit",
              why: "A bit? They'd have paid a lot.",
            },
            { id: "e", label: "“She folds queens to big bets. This isn't big.”", in: "target" },
            {
              id: "f",
              label: "“I had a strong hand but not a monster.”",
              in: "habit",
              why: "That's about your hand. They haven't seen it.",
            },
          ],
          explain:
            "The good ones have a hand of *theirs* in them. The others have a feeling, or a hand of *yours*.",
        },
      ],
    },
    {
      id: "kq-reg-river",
      table: { spot: kingQueenReg },
      tags: tag(2, "river", "out", "single", "deep", "reg"),
      questions: [
        {
          id: "who-calls",
          kind: "choice",
          think: "predict",
          concepts: ["elastic", "value-target"],
          prompt:
            "King-queen, $117 in the middle, a reg who called twice. Which hand says yes to $75 and no to $150?",
          options: [
            {
              id: "kj",
              label: "[Kc Jc]",
              verdict: "best",
              why: "One sensible bet. That's its whole budget.",
            },
            {
              id: "sets",
              label: "[8h 8s]",
              verdict: "wrong",
              why: "Would love $150. Would love anything.",
            },
            {
              id: "tens",
              label: "[Ts Tc]",
              verdict: "wrong",
              why: "Done after the turn. You might get $30.",
            },
          ],
          explain:
            "K-J, K-T, a slightly nervous K-9. You can say it, so the middle has a job here.",
        },
        {
          id: "bet",
          kind: "act",
          think: "choose",
          concepts: ["elastic", "value-bet"],
          prompt: "You're first to act.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They check worse kings back and you've lost a bet.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "fine",
              why: "Called. K-J had another $40 in it.",
            },
            {
              id: "middle",
              act: "bet",
              to: 75,
              verdict: "best",
              why: "$75, K-J's budget exactly.",
            },
            {
              id: "over",
              act: "bet",
              size: 1.4,
              verdict: "wrong",
              why: "“Two, no.” And whatever's left has king-queen beaten.",
            },
          ],
          explain:
            "This is a bet the habit gets right by accident. You got there by asking what K-J will stand, so you'll also know when to change it.",
        },
      ],
    },
    {
      id: "ace-river-bluff",
      table: { spot: queenNineMissed },
      tags: tag(3, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "bluff-size",
          kind: "act",
          think: "choose",
          concepts: ["elastic", "scare-card", "fold-equity"],
          prompt:
            "Queen-high. The [Ac] is a horrible card for their jacks and tens. $115 in the middle, $243 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You've lost less. The ace is a real chance, though.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "A jack calls that to see it.",
            },
            {
              id: "middle",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "A jack doesn't need much of a push once there's an ace out there. This does it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "The jacks were gone at $80. The extra $160 only meets an ace.",
            },
          ],
          explain:
            "A medium bluff! Who's it for? Jacks and tens, which pay $30 and fold to $80 now that they've been pushed down a peg. An ace isn't folding to either. So $80 does the job, and more is waste.\n\nYou need it to work 41% of the time.",
        },
      ],
    },
    {
      id: "replace-the-turn-bet",
      table: { spot: twoPairTurn },
      tags: tag(2, "turn", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "leftover-river",
          kind: "choice",
          think: "predict",
          concepts: ["inelastic"],
          prompt:
            "Same two pair. Suppose you bet $35, it's called, and a blank river lands. Which part of their range did you undercharge for good?",
          options: [
            {
              id: "aces",
              label: "The aces",
              verdict: "fine",
              why: "A bit. You do get another go at them on the river.",
            },
            {
              id: "diamonds",
              label: "The diamonds",
              verdict: "best",
              why: "The turn was the last time they'd pay. That money isn't coming back.",
            },
            {
              id: "sixes",
              label: "The sixes",
              verdict: "wrong",
              why: "They left on the turn, at $35.",
            },
          ],
          explain:
            "Undercharging a pair costs you now and you can make some of it up. Undercharging a draw costs you for good, because the river ends the relationship.",
        },
      ],
    },
    {
      id: "name-the-hand",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "ninety",
          kind: "choice",
          think: "predict",
          concepts: ["elastic"],
          prompt:
            "River: [Qs Tc 5h 5d 2c]. $130 in the middle. A rec has called twice. Which hand most likely pays $90 and folds to $180?",
          options: [
            {
              id: "q8",
              label: "[Qh 8h]",
              verdict: "best",
              why: "Top pair, no kicker, one more bet.",
            },
            {
              id: "boat",
              label: "[Td Th]",
              verdict: "wrong",
              why: "A full house. You couldn't lose it if you tried.",
            },
            {
              id: "missed",
              label: "[Kc Jc]",
              verdict: "wrong",
              why: "It missed twice over. Folds to $20.",
            },
            {
              id: "sevens",
              label: "[7s 7h]",
              verdict: "wrong",
              why: "$30 perhaps. $90 was two streets ago.",
            },
          ],
          explain:
            "If Q-8 is the hand you're after, $90 is a good bet. If you think they've got rid of Q-8 and kept A-Q, go bigger.",
        },
      ],
    },
    {
      id: "aj-slider",
      table: { spot: aceJackRiver },
      tags: tag(1, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "slide",
          kind: "size",
          think: "choose",
          concepts: ["value-target"],
          prompt: "Ace-jack again, no buttons this time. Bet it.",
          from: 0.15,
          to: 2.2,
          bands: [
            { upTo: 0.25, verdict: "wrong", why: "Everything pays it, and nothing pays much." },
            {
              upTo: 0.42,
              verdict: "best",
              why: "$30 to $40, the nines' and tens' price. The jacks pay it too.",
            },
            {
              upTo: 0.55,
              verdict: "wrong",
              why: "Too much for nines, too little for jacks. You found the hole.",
            },
            {
              upTo: 0.9,
              verdict: "best",
              why: "$60 to $90. A jack's budget, and nobody below a jack.",
            },
            { upTo: 2.2, verdict: "wrong", why: "They fold a jack to a big one. You were told." },
          ],
          explain:
            "Two equally good answers with a bad one in between. That shape turns up all the time: a price for this group, a price for that group, and a gap nobody needs.",
        },
      ],
    },
    {
      id: "flop-default",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "why-flop",
          kind: "choice",
          think: "read",
          concepts: ["elastic"],
          prompt: "Why is half the pot a more reasonable default on the flop than on the river?",
          options: [
            {
              id: "wide",
              label: "They still have lots of hands that haven't decided",
              verdict: "best",
              why: "Nobody has paid anything yet, so nobody's been sorted.",
            },
            {
              id: "cheap",
              label: "The pot's small, so mistakes are cheap",
              verdict: "fine",
              why: "True, and it helps. It isn't why the size works.",
            },
            {
              id: "hide",
              label: "It hides how strong you are",
              verdict: "wrong",
              why: "It could, if you did it with everything on all three streets. Then rivers would cost you a fortune.",
            },
          ],
          explain:
            "The undecided hands are the reason for a middling price. The flop's full of them. Two calls later they've mostly picked a side.",
        },
      ],
    },
    {
      id: "ace-jack-streets",
      tags: tag(2, "flop", "in", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "aj-streets",
        title: "Ace-jack from the flop",
        start: {
          table: { spot: aceJackRiver, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "dry"],
            prompt: "$21 in the middle on [Jc 7h 3d]. They check.",
            options: [
              {
                id: "tiny",
                act: "bet",
                size: 0.2,
                verdict: "wrong",
                why: "You'll be called by hands that have to give up next street anyway.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "Sevens, eights, tens, jacks and a few ace-highs. $12 keeps the undecided.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.4,
                verdict: "wrong",
                why: "Only the jacks stay, and you wanted sevens for a street.",
              },
            ],
            explain:
              "Lots of small pairs who'd like to see one more. A middling bet's natural home.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "Say you bet $10 and they called. The turn is the [9s]. $41 in the middle.",
            table: { spot: aceJackRiver, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              kind: "act",
              think: "choose",
              concepts: ["elastic", "value-target"],
              prompt: "They check again.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Three streets of value and you're skipping one.",
                },
                {
                  id: "good",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "Jacks, a fresh nine, tens and 8s with a straight draw all pay about $30.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "wrong",
                  why: "The nine gave them new reasons to call. Use them.",
                },
              ],
              explain:
                "The nine helped the middle of their range: new pairs, and T-8 made a straight too. $30 still gets the lot. On a dead blank there'd be fewer nines and you could lean bigger, for jacks.",
            },
            shift:
              "The flop's undecided hands thinned out, and the nine recruited a few new ones. So a middling price still has customers.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "They called $30. The river is the [2h]. $101 in the middle.",
            table: { spot: aceJackRiver },
            question: {
              id: "river",
              kind: "say",
              think: "choose",
              concepts: ["value-target", "elastic"],
              prompt: "They check. Say your size and who it's for.",
              model:
                "$75, for king-jack, queen-jack and jack-ten. They pay that and fold to double. If I thought they'd mostly got nines I'd go down to about $35.",
              points: [
                "You named a worse hand that calls",
                "You said why not bigger",
                "You said why not smaller, or when you would go smaller",
              ],
              explain:
                "One sentence with a hand in it. If you can say that sentence, any size is allowed.",
            },
            shift:
              "Three middling bets in a row, and each had a different customer. That isn't a habit.",
          },
        ],
        lesson: "The middle is fine for as long as somebody's in it. Ask again each street.",
      },
    },
  ],
};

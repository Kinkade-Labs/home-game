import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { BUTTON } from "./ranges";

/** What the button can add when the stacks are deep and both blinds are worth playing with: 55% in all. */
const BORROWED =
  "Q2s+, J2s+, T4s+, 94s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K6o+, Q8o+, J8o+, T8o+, 97o+, 87o, 76o";

const queenFour: Spot = {
  id: "preflop.queen-four-deep",
  stack: 500,
  hero: "BTN",
  cards: "Qh 4h",
  villains: {
    SB: { type: "rec", notes: "Calls raises, folds most flops." },
    BB: { type: "whale", notes: "Hasn't folded a blind tonight." },
  },
  line: { pre: "UTG fold, HJ fold, CO fold" },
};
const queenFourShort = vary(queenFour, { id: "preflop.queen-four-short", stack: 100 });
const queenFourReg = vary(queenFour, {
  id: "preflop.queen-four-reg",
  villains: {
    BB: { type: "reg", notes: "Has re-raised your button twice in the last hour." },
  },
});
const aceKingShort = vary(queenFourShort, { id: "preflop.ace-king-short", cards: "As Kd" });

const shoveBehind: Spot = {
  id: "preflop.sixty-dollar-shove",
  hero: "BTN",
  cards: "Kd 7d",
  villains: { SB: { type: "rec", stack: 60, notes: "Down to his last $60 and tired of it." } },
  line: { pre: "BTN raise 15, SB allin, BB fold" },
};

const fiveCallers: Spot = {
  id: "preflop.aces-loose-table",
  hero: "UTG",
  cards: "Ad As",
  villains: {
    HJ: { type: "station" },
    CO: { type: "rec" },
    BTN: { type: "whale" },
    BB: { type: "station" },
  },
  line: { pre: "" },
};

const callersWaiting: Spot = {
  id: "preflop.seven-five-callers",
  hero: "HJ",
  cards: "7c 5c",
  villains: {
    CO: { type: "station" },
    BTN: { type: "rec" },
    SB: { type: "rec" },
    BB: { type: "station" },
  },
  line: { pre: "UTG fold" },
};

const jackFiveDeep: Spot = {
  id: "preflop.jack-five-button-deep",
  stack: 500,
  hero: "BTN",
  cards: "Js 5s",
  villains: {
    SB: { type: "nit" },
    BB: { type: "rec", notes: "Calls every button, then folds unless he pairs." },
  },
  line: { pre: "UTG fold, HJ fold, CO fold" },
};

const kingJackShort: Spot = {
  id: "preflop.king-jack-eighty",
  hero: "HJ",
  stack: 80,
  cards: "Kh Jc",
  villains: { BB: { type: "station" } },
  line: { pre: "UTG fold" },
};
const sevenSixShort = vary(kingJackShort, { id: "preflop.seven-six-eighty", cards: "7h 6h" });

const aceQueenRegs: Spot = {
  id: "preflop.ace-queen-anywhere",
  stack: 250,
  hero: "CO",
  cards: "Ac Qs",
  villains: { BTN: { type: "reg" }, SB: { type: "nit" }, BB: { type: "station" } },
  line: { pre: "UTG fold, HJ fold" },
};

export const THIS_TABLE: Lesson = {
  id: "preflop.this-table",
  title: "Wider, tighter, bigger",
  asks: "This isn't the table the chart was made for. What moves?",
  summary: "When to open hands you shouldn't, when to stop, and how much to make it.",
  teaches: ["exploit"],
  steps: [
    {
      id: "queen-four",
      title: "Q-4 suited, and why not",
      table: { spot: queenFour },
      blocks: [
        {
          kind: "text",
          text: "It's late, everybody has topped up twice, and there's $500 in front of each of you at $1/$2. It's folded to you on the button. [Qh 4h] isn't in the range you just learned. Then again, look who's in the blinds.",
        },
        {
          kind: "question",
          question: {
            id: "deep-button",
            think: "choose",
            concepts: ["open-raise", "exploit"],
            kind: "act",
            prompt: "Your move.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "It's what the default says, and it can't cost you much. You'd be giving up a very comfortable seat, though.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "Then they get a free look and you've got no story to tell on the flop.",
              },
              {
                id: "raise",
                act: "raise",
                to: 10,
                verdict: "best",
                why: "One of them folds too many flops and the other plays too many hands. You act after both of them from the flop on, with $490 left to play with.",
              },
            ],
            explain:
              "The raise isn't about Q-4. It would be fine with plenty of other hands. It's about the people in the blinds, the chair, and how much poker is left to play.",
          },
        },
      ],
    },
    {
      id: "a-loan",
      title: "You're borrowing",
      table: { spot: queenFour },
      blocks: [
        {
          kind: "text",
          text: "Dealt out to the end, Q-4 suited is nothing much. So a raise like this is a loan. You take it out before the flop and you pay it back *after* the flop, by playing better than they do: betting when they give up, folding when they don't, getting paid when the hearts come.\n\nA loan needs two things, or the bank says no.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Who am I going to be in the pot with? Is it the person I'm better than, or will the reg come too?",
            },
            {
              think: "predict",
              text: "Is there enough behind to have several decisions? Being better than someone is worth nothing if there's only one bet left to be better at.",
            },
            {
              think: "choose",
              text: "Yes to both: open wide. No to either: back to the default range.",
            },
          ],
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“This table's terrible, I can play anything”",
          text: "Terrible how? If they fold too much after the flop, yes. If they all call and nobody folds, you can't push anyone off a hand, and Q-4 has to win at showdown. It's not good at that.",
        },
      ],
    },
    {
      id: "how-far",
      title: "How far out can you go?",
      blocks: [
        {
          kind: "range",
          title: "The button, by the book and on credit",
          layers: [
            { label: "Borrowed: deep, soft blinds", range: BORROWED, tone: "air" },
            { label: "The default 38%", range: BUTTON, tone: "medium" },
          ],
          note: "About $400 or more at $1/$2, two weak players in the blinds, nobody re-raising. Take one of those away and hand the extras back.",
        },
        {
          kind: "text",
          text: "Mostly that's suited junk, because deep stacks are what pay for flushes and straights. Depth decides *which* hands you add as well as how many.\n\nAt $80 it goes the other way: you want pairs and big cards that make top pair right now, and the small suited hands are the first to go. There's nobody to win $300 from.\n\nMost of our nights sit in between, at $200 to $300. Take the nearest few, hands like Q-4 and K-8 offsuit, when the blinds are as soft as these two. Leave the 6-3s alone.",
        },
        {
          kind: "question",
          question: {
            id: "joins-when-deep",
            think: "goal",
            concepts: ["deep", "suited-connector"],
            kind: "pick",
            prompt: "Stacks go from $200 to $600 at $1/$2. Which of these gain the most from it?",
            options: [
              { id: "64s", label: "6-4 suited", right: true },
              { id: "a4s", label: "A-4 suited", right: true },
              {
                id: "kjo",
                label: "K-J offsuit",
                right: false,
                why: "It makes top pair, and top pair doesn't want to play for $600.",
              },
              { id: "33", label: "3-3", right: true },
              {
                id: "ato",
                label: "A-T offsuit",
                right: false,
                why: "Still a decent open. The extra $400 is mostly money it can lose.",
              },
            ],
            explain:
              "Hands that sometimes make something huge need somebody with a lot to lose. Hands that make one pair have already won about as much as they're going to.",
          },
        },
      ],
    },
    {
      id: "read-the-table",
      title: "What should move you, and what shouldn't",
      blocks: [
        {
          kind: "question",
          question: {
            id: "table-facts",
            think: "read",
            concepts: ["exploit", "population-read"],
            kind: "sort",
            prompt: "Compared with the default ranges, which way does each of these push you?",
            buckets: [
              { id: "wider", label: "Open wider" },
              { id: "tighter", label: "Open tighter" },
              { id: "neither", label: "Doesn't count" },
            ],
            items: [
              {
                id: "no-reraise",
                label: "Nobody has re-raised all night",
                in: "wider",
                why: "You get to see the flop you paid for.",
              },
              {
                id: "all-call",
                label: "Every raise gets four callers",
                in: "tighter",
                why: "You'll be showing hands down, so bring hands that win showdowns.",
              },
              {
                id: "maniac-left",
                label: "The maniac is on your left",
                in: "tighter",
                why: "Half your light opens get re-raised. Bring the ones that enjoy it.",
              },
              { id: "short", label: "The callers have $70 each", in: "tighter" },
              {
                id: "nits",
                label: "Two nits in the blinds",
                in: "wider",
                why: "They fold. You take $3 and nobody notices until midnight.",
              },
              {
                id: "stuck",
                label: "You're stuck $280",
                in: "neither",
                why: "The deck wasn't told.",
              },
              {
                id: "card-dead",
                label: "You haven't played a hand in an hour",
                in: "neither",
                why: "K-6 looks better after an hour of nothing. It's the same K-6.",
              },
            ],
            explain:
              "Passive and sticky sound alike and pull opposite ways. A table that never *re-raises* lets you see flops cheaply, so go wider. A table that never *folds* takes your bluffs away, so go stronger. Plenty of home games are both: then play a few more hands that make big things, and fewer that need a fold.",
          },
        },
      ],
    },
    {
      id: "the-size",
      title: "Size is a separate dial",
      table: { spot: fiveCallers },
      blocks: [
        {
          kind: "text",
          text: "You've got aces in a game where $10 is a formality. Last time, five people came along.",
        },
        {
          kind: "compare",
          head: ["Your raise", "Callers", "Pot", "Aces win"],
          rows: [
            ["$10", "5", "about $60", "47%"],
            ["$15", "3", "about $62", "61%"],
            ["$20", "2", "about $62", "72%"],
          ],
          note: "Against loose callers with about a third of all hands. The caller counts are a guess at a friendly table; the percentages are worked out.",
        },
        {
          kind: "text",
          text: "Same pot, near enough, and you've gone from losing more often than not to winning nearly three in four. Your share of that pot, less what you put in, goes from about $18 to $25, and it's a much easier hand to play.\n\nSo find the most that the hands you beat will still call. A chart opens to $5 at $1/$2 because the people it was made for punish bigger. Ours call $15 with whatever they'd have called $8 with.",
        },
        {
          kind: "question",
          question: {
            id: "ten-gets-five",
            think: "choose",
            concepts: ["open-raise", "multiway"],
            kind: "choice",
            prompt: "$10 keeps getting four and five callers. What do you change?",
            options: [
              {
                id: "aces-only",
                label: "Raise to $25 with big pairs and keep the rest at $10",
                verdict: "fine",
                why: "Against people who don't notice, it works. In your own game somebody notices by the second orbit.",
              },
              {
                id: "limp",
                label: "Stop raising, since they're calling anyway",
                verdict: "wrong",
                why: "They're calling with worse hands. That's the best news you'll get all night.",
              },
              {
                id: "bigger",
                label: "Raise more with everything you open, until one or two call",
                verdict: "best",
                why: "Try $15. Still a parade? Try $20. And drop the hands that aren't worth that much.",
              },
              {
                id: "min",
                label: "Raise less, and save money when you miss",
                verdict: "wrong",
                why: "Then you're six-handed with aces for $5.",
              },
            ],
            explain:
              "Which hands you raise and how much you make it are different questions. The first is about how good you are after the flop. The second is about what they'll call.",
          },
        },
      ],
    },
    {
      id: "small-stacks-behind",
      title: "The $60 stack behind you",
      table: { spot: shoveBehind },
      blocks: [
        {
          kind: "text",
          text: "A big raise has one side effect. You made it $15 with [Kd 7d], and the small blind has shoved for $60. There's $77 in the middle and it's $45 to you.",
        },
        {
          kind: "question",
          question: {
            id: "shove-price",
            think: "predict",
            concepts: ["pot-odds", "effective-stack"],
            kind: "number",
            prompt: "What {equity} do you need to call the $45?",
            hint: "Your call, over the pot with your call in it.",
            answer: 37,
            within: 3,
            unit: "%",
            explain:
              "45 ÷ (77 + 45) is 37%. Against pairs of fives and up, A-7 suited, A-T and K-Q, your K-7 suited has about 34%. So it's a fold, and not by much, and that's $15 gone. You raised a hand that wanted to play poker, and now there's no poker.",
          },
        },
        {
          kind: "text",
          text: "Before you open, look left and find the short stacks. If one of them is likely to shove or call it off, only raise hands you'd be glad to go all the way with against that stack. That means pairs, big aces and big kings. The suited stuff can wait for someone with money. Later on there's a whole lesson about calling these.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Take one thing away",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "queen-four",
            title: "Q-4 suited on the button",
            start: {
              table: { spot: queenFour },
              question: {
                id: "start",
                think: "choose",
                concepts: ["exploit", "deep"],
                kind: "act",
                prompt: "$500 stacks, a rec and a whale in the blinds.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "Safe, and a bit of a waste of the seat.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 10,
                    verdict: "best",
                    why: "Deep, on the button, and against people who make mistakes later.",
                  },
                ],
                explain: "The loan gets approved.",
              },
            },
            twists: [
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "Same people, same hand. It's early, and everybody has **$100**.",
                table: { spot: queenFourShort },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["effective-stack", "exploit"],
                  kind: "act",
                  prompt: "Folded to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "$10 in, $90 behind, maybe two bets of poker. Not enough room to earn it back.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 10,
                      verdict: "wrong",
                      why: "You're still better than they are. You just won't get enough decisions to prove it.",
                    },
                  ],
                  explain:
                    "When the hearts do come, there's $90 to win instead of $490. When they don't, there's hardly room for a second bet.",
                },
                shift: "Your edge over them didn't shrink. The time you'd have to use it did.",
              },
              {
                id: "ace-king",
                changes: "cards",
                from: "last",
                say: "Still $100 stacks. You look down at [As Kd] instead.",
                table: { spot: aceKingShort },
                question: {
                  id: "ace-king",
                  think: "choose",
                  concepts: ["open-raise"],
                  kind: "act",
                  prompt: "And now?",
                  options: [
                    { id: "fold", act: "fold", verdict: "wrong", why: "That's a joke, hopefully." },
                    {
                      id: "raise",
                      act: "raise",
                      to: 12,
                      verdict: "best",
                      why: "Happy at any depth, and happiest when one pair can play for the lot.",
                    },
                    {
                      id: "limp",
                      act: "call",
                      verdict: "wrong",
                      why: "The whale would have called $12 with nine-six.",
                    },
                  ],
                  explain:
                    "Ace-king was never on a loan. It makes top pair, top kicker, and with $88 behind that's a hand you can put it all in with.",
                },
                shift:
                  "Shallow stacks killed Q-4 and did ace-king a favor. Depth changes *which* hands you like before it changes how many.",
              },
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Back to $500 and Q-4. The whale's gone home and a **reg** has the big blind. They've re-raised your button twice in an hour.",
                table: { spot: queenFourReg },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg", "3-bet"],
                  kind: "act",
                  prompt: "Folded to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You were borrowing from the whale. This one collects.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 10,
                      verdict: "wrong",
                      why: "You'll be folding to $40 often enough, and when you do see a flop it's against the better player.",
                    },
                  ],
                  explain:
                    "The default range is still fine against a reg. It's the extra hands that go, because the person they were for isn't there.",
                },
                shift:
                  "The depth's the same and so is the chair. The edge you were borrowing against got up and left.",
              },
            ],
            lesson:
              "Wide opens need depth and the right person, both. Good hands don't need either.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Opening wide is a loan. You need deep stacks and the right person in the pot to pay it back.",
    "Never re-raise? Go wider. Never fold? Go stronger.",
    "Raise the most that worse hands will call. If $10 gets five callers, it's the wrong number.",
    "Look left for short stacks before you raise something you can't call with.",
  ],
  drills: [
    {
      id: "jack-five-deep",
      table: { spot: jackFiveDeep },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["exploit", "in-position"],
          kind: "act",
          prompt: "$500 each at $1/$2. Folded to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Nothing wrong with it. Just less fun than what's available.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "best",
              why: "The nit folds, and the big blind calls and then folds most flops. That's two ways to win without a hand.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "Neither of them can fold to a limp, and folding is what they do best.",
            },
          ],
          explain:
            "Deep, on the button, and against somebody who quits when they miss, which is about two flops in three. Below $300 or so, or with a station in the big blind, let it go.",
        },
      ],
    },
    {
      id: "seven-five-four-callers",
      table: { spot: callersWaiting },
      tags: { level: 2, players: ["station", "rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "who-calls",
          think: "predict",
          concepts: ["multiway", "station"],
          kind: "choice",
          prompt: "You make it $10 from the hijack. What does the flop probably look like?",
          options: [
            {
              id: "blinds",
              label: "Me and the big blind, with me last to act",
              verdict: "wrong",
              why: "That's the picture from the button at a quiet table. Here you've got two friendly people behind you.",
            },
            {
              id: "crowd",
              label: "Four of us, and I act before two of them",
              verdict: "best",
              why: "The cutoff and the button both call things like this, and they're both behind you.",
            },
            {
              id: "nobody",
              label: "Everybody folds and I take the blinds",
              verdict: "wrong",
              why: "Two stations and two recs. You could make it $18 and still get a quorum.",
            },
          ],
          explain:
            "In a crowd, out of position to half of it, with seven-high and nobody who folds.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["open-raise", "exploit"],
          kind: "act",
          prompt: "So?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Just outside the default range already, and this table pushes it further out.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "You'd need folds later, and nobody at this table sells them.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "First in, raise or fold. If they all limp too, you've bought a cheap flop in a bad seat, and usually somebody raises.",
            },
          ],
          explain:
            "Weak players aren't enough by themselves. You want them one at a time, with you behind them.",
        },
      ],
    },
    {
      id: "eighty-dollars",
      tags: { level: 2, players: ["station"], street: "pre", depth: "short" },
      questions: [],
      whatIf: {
        id: "eighty",
        title: "Forty big blinds",
        start: {
          table: { spot: kingJackShort },
          question: {
            id: "king-jack",
            think: "choose",
            concepts: ["effective-stack", "open-raise"],
            kind: "act",
            prompt: "$80 stacks, six-handed, folded to you in the hijack.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "It's in the middle range, and shallow stacks make it better.",
              },
              {
                id: "raise",
                act: "raise",
                to: 8,
                verdict: "best",
                why: "Makes top pair, and with $72 behind top pair is a big hand.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "First in, raise or fold. Even with K-J. Especially with K-J.",
              },
            ],
            explain:
              "With stacks this short a pair of kings can play for all of it, and there isn't enough left for anyone to punish you with a better one for $400.",
          },
        },
        twists: [
          {
            id: "seven-six",
            changes: "cards",
            from: "start",
            say: "Now you have [7h 6h].",
            table: { spot: sevenSixShort },
            question: {
              id: "seven-six",
              think: "choose",
              concepts: ["suited-connector", "implied-odds"],
              kind: "act",
              prompt: "Same $80.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "The hand lives off big pots, and the biggest one here is small.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 8,
                  verdict: "fine",
                  why: "You'll take the blinds sometimes. When the station calls, you've got seven-high and one bet to play.",
                },
              ],
              explain:
                "At $300 this goes in the raising pile and nobody thinks twice. At $80 it misses too often for what it wins.",
            },
            shift:
              "The seat, the table and the stacks are the same. One hand likes $80 and the other needs $300.",
          },
        ],
        lesson:
          "Short stacks want hands that are good now. Deep stacks want hands that might become great.",
      },
    },
    {
      id: "ace-queen-any-table",
      table: { spot: aceQueenRegs },
      tags: { level: 1, players: ["reg", "nit", "station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["open-raise"],
          kind: "act",
          prompt: "Cutoff, folded to you. Behind you, one of everything.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've started reading the room and forgotten to read your cards.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "best",
              why: "It's near the top of the range from any seat, against any of these three.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "The station would have paid $10. The nit would have folded something like 5-5.",
            },
          ],
          explain:
            "Tables move the edges of your range. The middle of it doesn't care who's there.",
        },
      ],
    },
    {
      id: "one-number",
      table: { spot: fiveCallers },
      tags: {
        level: 1,
        players: ["station", "rec", "whale"],
        street: "pre",
        depth: "normal",
      },
      questions: [
        {
          id: "aces-size",
          think: "choose",
          concepts: ["open-raise", "value-target"],
          kind: "act",
          prompt:
            "This table calls $10 with anything and starts to think at about $25. You're first in with aces.",
          options: [
            {
              id: "ten",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "Five callers, and your aces win less than half the time.",
            },
            {
              id: "twenty",
              act: "raise",
              to: 20,
              verdict: "best",
              why: "As much as they'll call without thinking, from one or two people.",
            },
            {
              id: "fifty",
              act: "raise",
              to: 50,
              verdict: "wrong",
              why: "You win $3 with the best hand in poker.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "Five people see a flop for $2, and one of them has 8-3.",
            },
          ],
          explain: "Go just under the number where they start thinking.",
        },
      ],
    },
    {
      id: "passive-or-sticky",
      tags: { level: 3, players: ["station"] },
      questions: [
        {
          id: "opposite-answers",
          think: "predict",
          concepts: ["exploit", "station", "population-read"],
          kind: "say",
          prompt:
            "One table never re-raises before the flop. Another never folds after it. Say what you'd do with 8-6 suited in the cutoff at each, and why.",
          model:
            "At the first table I raise it: nobody re-raises, so I see the flop every time, and I can still win when I miss. At the second I mostly fold it, because I'll miss two flops in three and nobody goes away when I bet. If they're deep there I might play it for the big hands, but not for the bluffs.",
          points: [
            "First table: more hands, because you get to the flop",
            "Second table: fewer hands like this, because a miss can't be bluffed",
            "You said what the hand needs, folds or a big hand",
            "You mentioned the stacks",
          ],
          explain:
            "“Loose and passive” hides two different facts. Ask separately: will they raise me, and will they fold?",
        },
      ],
    },
    {
      id: "six-hundred",
      tags: { level: 2, players: ["rec"] },
      questions: [
        {
          id: "neither-changes",
          think: "read",
          concepts: ["exploit"],
          kind: "choice",
          prompt:
            "Which of these is the best reason to add ten more hands to your button range tonight?",
          options: [
            {
              id: "folded-long",
              label: "You've folded so much that they'll believe any raise",
              verdict: "fine",
              why: "It's worth a few extra blinds from people who watch. Most of them were looking at their phones.",
            },
            {
              id: "same-stacks",
              label: "Both blinds are weak after the flop and have $60",
              verdict: "wrong",
              why: "Right people, no time. They call $10, you bet $20, and the hand's over.",
            },
            {
              id: "soft-deep",
              label: "Both blinds are weak after the flop and have $500",
              verdict: "best",
              why: "The right people, and time to use it. Both halves of the loan.",
            },
            {
              id: "running-hot",
              label: "You've won four pots in a row",
              verdict: "wrong",
              why: "Nice. The next hand hasn't heard.",
            },
          ],
          explain: "Weak and deep. If you've only got one of the two, stay with the default.",
        },
      ],
    },
    {
      id: "short-stack-left",
      table: { spot: shoveBehind, at: { street: "pre", acts: 0 } },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "which-hands",
          think: "goal",
          concepts: ["effective-stack", "commitment"],
          kind: "pick",
          prompt:
            "Rewind. The small blind has $60 and has been shoving over raises. Which hands are you glad to raise and call it off with?",
          options: [
            { id: "99", label: "9-9", right: true },
            { id: "aj", label: "A-J", right: true },
            {
              id: "76s",
              label: "7-6 suited",
              right: false,
              why: "Raise it and you fold to the shove. You've paid $15 to see nothing.",
            },
            { id: "kq", label: "K-Q", right: true },
            {
              id: "k2s",
              label: "K-2 suited",
              right: false,
              why: "Fine on the button usually. Not when the reply is all in.",
            },
          ],
          explain:
            "He's shoving wide enough for good pairs and big cards to be ahead. The rest of your button range was hoping to see a flop.",
        },
      ],
    },
    {
      id: "best-raise-size",
      tags: { level: 1 },
      questions: [
        {
          id: "who-is-it-for",
          think: "goal",
          concepts: ["elastic", "open-raise"],
          kind: "choice",
          prompt:
            "At this table $12 gets one or two calls and $20 gets nobody. You usually make it $12. You wake up with kings. How much?",
          options: [
            {
              id: "bigger",
              label: "$20. Kings deserve a bigger pot",
              verdict: "wrong",
              why: "They do, and $20 gets them $3.",
            },
            {
              id: "same",
              label: "$12, the same as usual",
              verdict: "best",
              why: "It's already the most they'll call. That's how you picked it.",
            },
            {
              id: "smaller",
              label: "$6, so nobody gets scared off",
              verdict: "wrong",
              why: "They weren't scared of $12. You'd halve the pot and add two more people to beat you.",
            },
          ],
          explain:
            "If your usual raise is the right one for your middling hands, it's right for the good ones too. And nobody learns anything from it.",
        },
      ],
    },
  ],
};

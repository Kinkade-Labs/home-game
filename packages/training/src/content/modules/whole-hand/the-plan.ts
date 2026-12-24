import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceJack, aceJackAceTurn, aceJackRaised, stop } from "./spots";

const aceKing: Spot = {
  id: "whole-hand.ak-quiet-board",
  stack: 300,
  hero: "BTN",
  cards: "Ad Kd",
  villains: { BB: { type: "rec", notes: "Pays with top pair and grumbles about it afterwards." } },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Kc 8s 3d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "Jc", acts: "BB check" },
  },
};

const jacksNit: Spot = {
  id: "whole-hand.jj-nit",
  stack: 300,
  hero: "BTN",
  cards: "Jc Jd",
  villains: {
    BB: { type: "nit", notes: "Fourth hand they've played tonight. It's nearly eleven." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 6s 2c", acts: "BB check" },
  },
};

const queens: Spot = {
  id: "whole-hand.qq-station",
  stack: 200,
  hero: "CO",
  cards: "Qh Qc",
  villains: {
    BB: {
      type: "station",
      notes: "Showed down a pair of fives after three calls. Tipped the dealer.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9s 5d 2h", acts: "BB check, CO bet 16, BB call" },
    turn: { card: "Ks", acts: "BB check, CO bet 30, BB call" },
    river: { card: "8h", acts: "BB check" },
  },
};
const queensRaised = vary(queens, {
  id: "whole-hand.qq-station-raise",
  line: { turn: { card: "Ks", acts: "BB check, CO bet 30, BB raise 90" }, river: null },
});

const kingsUpNit: Spot = {
  id: "whole-hand.ak-nit-turn-raise",
  blinds: [2, 5],
  stack: 700,
  hero: "CO",
  cards: "Ac Kh",
  villains: {
    BTN: { type: "nit", notes: "Has raised after the flop once tonight. It was a set." },
  },
  line: {
    pre: "CO raise 20, BTN call",
    flop: { cards: "Kd 9s 5c", acts: "CO bet 30, BTN call" },
    turn: { card: "3h", acts: "CO bet 80, BTN raise 240" },
  },
};

const nutDraw: Spot = {
  id: "whole-hand.a5-hearts",
  blinds: [2, 5],
  stack: 600,
  hero: "BTN",
  cards: "Ah 5h",
  villains: {
    BB: { type: "rec", notes: "Calls a flop bet with any pair. Lets a few go on the turn." },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qh 8h 3c", acts: "BB check" },
  },
};

const kingTen: Spot = {
  id: "whole-hand.kt-top-pair",
  hero: "BTN",
  cards: "Kc Tc",
  villains: {
    BB: {
      type: "rec",
      notes: "Called two bets with a pair of sevens an hour ago, folded to the third.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Td 7h 2s", acts: "BB check" },
  },
};

export const thePlan: Lesson = {
  id: "whole-hand.the-plan",
  title: "Plan it, then break it properly",
  asks: "What am I doing on the next two streets, and what would stop me?",
  summary: "Say how many bets, who they're for and what cancels them. Then listen for the cancel.",
  teaches: ["line"],
  steps: [
    {
      id: "which-is-a-plan",
      title: "Before you bet the flop",
      table: stop(aceJack, "flop", 0),
      blocks: [
        {
          kind: "text",
          text: "They raised to $15, you made it $75 from the small blind, they called. Now there's $155 out there, you've got top pair with the best kicker, and you have to go first.\n\nYou're going to bet. Fine. What happens after that?",
        },
        {
          kind: "question",
          question: {
            id: "pick-a-plan",
            think: "choose",
            concepts: ["line"],
            kind: "choice",
            prompt:
              "Four people answer that. Whose answer would you want in your head when the turn lands?",
            options: [
              {
                id: "whole",
                label:
                  "“Three bets, for worse jacks and nines and tens. A raise makes me think again.”",
                verdict: "best",
                why: "How many, who for, and what stops it. When the turn comes, there's one thing to check: did any of that change?",
              },
              {
                id: "see",
                label: "“Bet $75 and see what they do. I'll work the turn out when it gets here.”",
                verdict: "wrong",
                why: "It's what most of us do. The trouble is you'll be working it out with $300 in the pot and your heart going, instead of now.",
              },
              {
                id: "strong",
                label:
                  "“It's top pair, top kicker in a re-raised pot. I'm not folding, so in it all goes.”",
                verdict: "wrong",
                why: "It may well all go in. But “I'm not folding” doesn't say who's paying, and it has decided to ignore whatever they do next.",
              },
              {
                id: "protect",
                label:
                  "“Bet big now and end it. There are two spades and I don't want to see a third.”",
                verdict: "wrong",
                why: "You've got one of the best hands going and the plan is for nobody to call it. The hands you scare off are the ones you wanted.",
              },
            ],
            explain:
              "A plan has three parts: **how many bets**, **who they're for**, and **what cancels it**. It takes five seconds on the flop and saves you a bad minute on the river.",
          },
        },
      ],
    },
    {
      id: "who-for",
      title: "Who are the bets for?",
      table: stop(aceJack, "flop", 0),
      blocks: [
        {
          kind: "text",
          text: "How many bets you get comes out of the middle part, so start there. This is a rec who raised and then called $60 more. They'd have put in another raise with aces or kings most of the time. What they've got left is pairs, big cards and a few good-looking suited hands.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays",
            think: "read",
            concepts: ["value-target", "combo"],
            kind: "sort",
            prompt:
              "You bet about half the pot on each street. How far does each group come along?",
            buckets: [
              { id: "ahead", label: "Beats you" },
              { id: "far", label: "Calls two or three" },
              { id: "once", label: "Calls once, maybe" },
            ],
            items: [
              { id: "jacks", label: "K-J, and Q-J, J-T suited", hands: "KJ, QJs, JTs", in: "far" },
              {
                id: "tens",
                label: "T-T and 9-9",
                hands: "99-TT",
                in: "far",
                why: "One jack on board isn't enough to make a rec let go of tens. The third bet might.",
              },
              {
                id: "spades",
                label: "Two spades, like [As Ts] and [Ks Qs]",
                hands: "AsKs, AsQs, AsTs, As9s, KsQs, KsTs, Ts9s",
                in: "far",
                why: "They pay until the river, then they're done or they've got you.",
              },
              { id: "small", label: "7-7, 6-6, 5-5", hands: "55-77", in: "once" },
              {
                id: "big-cards",
                label: "A-K, A-Q, K-Q offsuit",
                hands: "AKo, AQo, KQo",
                in: "once",
                why: "Some peel one off. Without help they don't pay a second time.",
              },
              {
                id: "beats",
                label: "Q-Q, J-J and 8-8",
                hands: "QQ, JJ, 88",
                in: "ahead",
                why: "J-J and 8-8 are one hand each. You hold a jack, and the board's using most of the rest.",
              },
            ],
            explain:
              "31 hands that pay you more than once, 8 that beat you. That's three bets' worth against this person: jacks and tens the whole way, spades for two of them.\n\nIf the first pile had been six hands, the answer would have been one bet, with the same ace-jack.",
          },
        },
      ],
    },
    {
      id: "count-them",
      title: "Do three bets fit?",
      table: stop(aceJack, "flop", 0),
      blocks: [
        {
          kind: "math",
          title: "Half the pot, three times",
          lines: [
            { say: "You bet $75 and they call", sum: "155 + 75 + 75", is: 305, unit: "$" },
            { say: "You bet $155 and they call", sum: "305 + 155 + 155", is: 615, unit: "$" },
            { say: "What's left for the river", sum: "525 - 75 - 155", is: 295, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "So the river bet is the rest of it, $295 into $615. Three ordinary sizes, no drama, and the whole stack is in.\n\nPeople check this flop “to keep the pot small”, then see a safe turn and wish they hadn't. You can still catch up from there, with $155 on the turn and $370 on the river. But that's two big scary bets where you could have had three polite ones, and tens call polite bets.",
        },
        {
          kind: "question",
          question: {
            id: "say-the-plan",
            think: "choose",
            concepts: ["line", "value-target"],
            kind: "say",
            prompt: "Say the plan for this hand. Two sentences and an “unless”.",
            model:
              "I'm betting about half the pot three times, for jacks, tens and nines, with the spades paying for two. If a card or a raise changes who's calling, I stop and work out what they have again.",
            points: [
              "You said how many bets",
              "You named worse hands that call them",
              "You said what would make you stop and think",
            ],
            explain:
              "Notice the last part says **stop and think**. It doesn't say fold. You don't know yet what the raise means, only that the old plan was written before it happened.",
          },
        },
      ],
    },
    {
      id: "nerves-or-news",
      title: "Nerves, or news?",
      blocks: [
        {
          kind: "text",
          text: "Plans go wrong in two ways, and they're opposites. You drop a good one because the last call made you nervous. Or you keep a dead one because you've already put $200 in.\n\nThe test is the same for both. Did something happen that changes what they have? A raise did. A card that helps the hands they called with did. Your stomach didn't, and neither did the money, which isn't yours any more.",
        },
        {
          kind: "question",
          question: {
            id: "sort-reasons",
            think: "choose",
            concepts: ["line"],
            kind: "sort",
            prompt:
              "You planned three bets with that ace-jack. Which of these is a reason to change the plan?",
            buckets: [
              { id: "news", label: "News" },
              { id: "nerves", label: "Not a reason" },
            ],
            items: [
              { id: "raise", label: "They raise the turn", in: "news" },
              {
                id: "quick",
                label: "They called the flop faster than you'd like",
                in: "nerves",
                why: "Quick calls are usually medium hands that didn't need to think. That's who you're betting for.",
              },
              {
                id: "queen",
                label: "The turn's the [Qs]",
                in: "news",
                why: "Third spade, and K-Q, A-Q and Q-J all just passed you.",
              },
              { id: "in-deep", label: "You've put $150 in already", in: "nerves" },
              {
                id: "last-hand",
                label: "Top pair lost you a stack at nine o'clock",
                in: "nerves",
                why: "These are different cards. The deck wasn't there at nine o'clock.",
              },
              {
                id: "lead",
                label: "The river comes and you hear they folded tens on the last hand like this",
                in: "news",
                why: "It's about them, and it's about this spot. One fewer group pays the third bet.",
              },
            ],
            explain:
              "News is about what they can have or what they'll do with it. If you can't finish the sentence “so now they have more…” or “so now they'd fold…”, it's nerves.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Slowing down on a blank",
          text: "The turn is a three. They called, so you check, “just to see where they're at”. Nothing changed except that you got scared by a call you were asking for.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Three turns of the screw",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "aj-turns",
            title: "Your plan meets the next card",
            start: {
              table: { spot: aceJack },
              question: {
                id: "blank-turn",
                think: "choose",
                concepts: ["line", "barrel", "value-target"],
                kind: "act",
                prompt:
                  "You bet $75 and they called. The turn's the [3h]. $305 in the middle, $450 behind.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "A three helped nobody. You planned three bets for people who are still here.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "best",
                    why: "Same people, same price. And it leaves a river bet that isn't a wild one.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "fine",
                    why: "K-J and the spade draws may call it. T-T and 9-9 mostly won't, and there are twelve of those.",
                  },
                ],
                explain:
                  "This one took you two seconds, which is what the plan was for. Did the three change what they have? No. Then do what you said.",
              },
            },
            twists: [
              {
                id: "ace-of-spades",
                changes: "board",
                from: "start",
                say: "Same flop, same call. The turn's the [As] instead.",
                table: { spot: aceJackAceTurn },
                question: {
                  id: "ace-turn",
                  think: "choose",
                  concepts: ["line", "scare-card", "blocker"],
                  kind: "act",
                  prompt: "Third spade, and an ace. $305 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Safe enough, and a rec with an ace may bet it for you. More often they check it back and you've lost a street from A-Q.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "You've got aces and jacks, and A-Q, A-T and A-K just became hands that can't fold.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Three spades out and $450 to call: worse aces start to feel sick. You want them comfortable.",
                    },
                  ],
                  explain:
                    "It looks awful, so count it. The ace of spades is on the board, so [As Ts] and its friends are gone. The flushes left are things like [Ks Qs] and [Ts 9s], a handful. Against that, every offsuit ace they called with now has top pair and you have two pair.\n\nIt was news. It happened to be mostly good news.",
                },
                shift:
                  "The size and the number of bets stayed. **Who they're for** changed completely: tens and nines are leaving, aces have arrived. If you'd only remembered “three bets”, you'd have kept going for the wrong reason.",
              },
              {
                id: "raised-flop",
                changes: "action",
                from: "start",
                say: "Rewind to the flop. You bet $75 and they make it $225.",
                table: { spot: aceJackRaised },
                question: {
                  id: "what-died",
                  think: "read",
                  concepts: ["line", "range", "combo"],
                  kind: "choice",
                  prompt:
                    "Your plan said a raise makes you think again. So think. What raises here?",
                  options: [
                    {
                      id: "trips",
                      label: "An eight. A raise on a paired board means trips.",
                      verdict: "wrong",
                      why: "In a cheap pot, yes. Which eights called a re-raise to $75, though? Pocket eights is one hand, and most of the others were folded before the flop.",
                    },
                    {
                      id: "bluff",
                      label: "Nothing much. They're trying to push you off it.",
                      verdict: "wrong",
                      why: "Recs don't often wake up with a pure bluff for $225. It's a real hand or a big draw. The question is whether it's a better hand than yours.",
                    },
                    {
                      id: "few-monsters",
                      label: "Q-Q, a few jacks and spades. Trips are nearly impossible.",
                      verdict: "best",
                      why: "Two eights and a jack are on the board and you hold another jack. 8-8 and J-J are one combo each, and they don't call $60 more with 8-7.",
                    },
                  ],
                  explain:
                    "The plan for three bets is dead: they've changed the price and shown real strength. But “I'd stop for a raise” meant stop and look. Look, and the hands you were scared of mostly aren't there. You're not folding for $150 more into $455, and you've got $450 behind, so call or get it in.\n\nOn a flop like J-8-7, where two pair and sets are easy to have, the same raise from the same person is a very different conversation.",
                },
                shift:
                  "The number of bets and who they were for both went. What carried over was the range you'd already built, minus the hands that would have just called.",
              },
            ],
            lesson:
              "The three told you nothing, so the plan ran. The ace and the raise told you something, so you went back to question one. Neither time was the answer in the plan. The plan just told you when to look up.",
          },
        },
      ],
    },
    {
      id: "what-carries",
      title: "What you take to the next street",
      table: { spot: aceJackRaised },
      blocks: [
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Start with who called before the flop. Take out what would have just called $75. What's left is Q-Q, some jacks, big spades.",
            },
            {
              think: "goal",
              text: "It was “three bets from worse hands”. Now it's “get this to showdown against a range that isn't far ahead of me, at a good price”.",
            },
            {
              think: "predict",
              text: "Shove, and Q-Q calls, draws mostly call, a worse jack might fold. Call, and the worse jacks keep betting.",
            },
            {
              think: "choose",
              text: "Call, or all in if you think they'd do this with plenty of spades. Not fold.",
            },
          ],
        },
        {
          kind: "text",
          text: "What comes with you from street to street is the **reasoning**: who called, and why. The money in the pot doesn't come with you. It's there whether you play well or badly from here.\n\nSo when the plan breaks, you don't start from nothing. You start from the last list you had, and take out whatever wouldn't have done this.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "In your head, on the flop",
          text: "“__ bets, for __ and __. If __ happens, I look again.” Fill in the blanks before you reach for chips.",
        },
      ],
    },
  ],
  takeaways: [
    "Three parts: how many bets, who they're for, what cancels them.",
    "If nothing changed, do what you said. A call you wanted isn't bad news.",
    "If something changed, go back to what they can have. Stop means think, not fold.",
  ],
  drills: [
    {
      id: "all-three-parts",
      table: { spot: kingTen },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "which-plan",
          think: "choose",
          concepts: ["line"],
          kind: "choice",
          prompt: "Top pair on the button. They check. Which of these has all three parts?",
          options: [
            {
              id: "no-stop",
              label: "Bet flop, bet turn, bet river, they'll pay with any pair",
              verdict: "wrong",
              why: "How many and who for, and no brakes. It'll still be betting when they raise.",
            },
            {
              id: "whole",
              label:
                "Bet twice for sevens and worse tens, slow down if a queen comes or they raise",
              verdict: "best",
              why: "Two bets, two groups who pay, two things that stop it.",
            },
            {
              id: "no-who",
              label: "Bet small now, bigger on the turn, and check if it gets weird",
              verdict: "wrong",
              why: "Nobody's in it. If you don't know who's paying, you can't tell what “weird” is.",
            },
          ],
          explain:
            "The person has already folded a pair of sevens to a third bet, so two is about right with this kicker. If this were a station you'd write the same sentence with a three in it.",
        },
      ],
    },
    {
      id: "does-it-cancel",
      table: stop(aceKing, "flop", 1),
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "cancel",
          think: "predict",
          concepts: ["line", "brick"],
          kind: "sort",
          prompt:
            "Ace-king on this board, planning three bets for kings and eights. You bet and get called. What does each of these do to the plan?",
          buckets: [
            { id: "on", label: "Carry on" },
            { id: "stop", label: "Look again" },
          ],
          items: [
            { id: "two", label: "The turn's a two", in: "on" },
            {
              id: "queen",
              label: "The turn's a queen",
              in: "on",
              why: "Only K-Q loves that card. Your kings and eights are all still behind.",
            },
            { id: "raised", label: "You bet the turn, they raise", in: "stop" },
            {
              id: "leads",
              label: "They bet into you on the turn",
              in: "stop",
              why: "They've called and checked all night. That's a new thing, so ask what does it.",
            },
            {
              id: "eight",
              label: "The turn's another eight",
              in: "stop",
              why: "The biggest group that was paying you now beats you.",
            },
            { id: "sigh", label: "They sigh before calling", in: "on" },
          ],
          explain:
            "The queen feels like a bigger deal than the eight, because it's bigger. But cards matter by who they help. Eights were the people paying you. Queens weren't in the pot much at all.",
        },
      ],
    },
    {
      id: "kings-quietly",
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "ak-down-to-river",
        title: "Ace-king, street by street",
        start: {
          table: stop(aceKing, "turn", 1),
          question: {
            id: "ak-turn",
            think: "choose",
            concepts: ["barrel", "value-target"],
            kind: "act",
            prompt:
              "You bet $15 and they called. The turn's the [2h] and they check. $55 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "One street from kings and eights, skipped. They weren't about to bet for you.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Called by all the same hands that call $40.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.73,
                verdict: "best",
                why: "A king pays this. So does an eight that likes itself, and you're setting up a proper river bet.",
              },
            ],
            explain:
              "Nothing came in, nobody raised, and the hands you were betting for are all still there. Second of three.",
          },
        },
        twists: [
          {
            id: "ak-river-jack",
            changes: "action",
            from: "last",
            say: "You bet $40 and they called. The river's the [Jc]. They check a third time.",
            table: { spot: aceKing },
            question: {
              id: "ak-river",
              think: "choose",
              concepts: ["value-target", "elastic", "line"],
              kind: "act",
              prompt: "$135 in the middle, $233 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "K-J got there. That's a few hands. All the other kings are waiting to be asked.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Gets eights as well as kings. Not a bad idea; you're just giving the kings a discount.",
                },
                {
                  id: "most",
                  act: "bet",
                  size: 0.67,
                  verdict: "best",
                  why: "Kings call $90. A few eights do too.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$233 into $135 is where K-5 finally finds the fold button, and K-J doesn't.",
                },
              ],
              explain:
                "The jack makes two pair for K-J and J-8 and does nothing for the other kings. Two hands improving isn't a cancelled plan. If they'd bet into you or raised, that's when you look again.",
            },
            shift:
              "A card came that you'd notice, and the answer was still “do what you said”. What moved is the size: on the last street there are no draws paying, so you're choosing a price for kings.",
          },
        ],
        lesson:
          "Three bets, planned on the flop, each one taking a few seconds. Most good value hands should feel this dull.",
      },
    },
    {
      id: "jacks-and-the-nit",
      table: { spot: jacksNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "how-many",
          think: "goal",
          concepts: ["value-target", "nit"],
          kind: "choice",
          prompt: "Jacks on ten-high. They check to you. How many bets are you planning?",
          options: [
            {
              id: "one",
              label: "One, then check it down",
              verdict: "wrong",
              why: "Tens and nines will stand one more than that. You'd be leaving money with somebody who hardly plays any pots.",
            },
            {
              id: "two",
              label: "Two, ending the plan if they raise",
              verdict: "best",
              why: "A-T, K-T, 9-9 and 8-8 can call twice at a fair price. By the third bet, the ones left are mostly the ones you don't want.",
            },
            {
              id: "three",
              label: "Three, it's an overpair",
              verdict: "wrong",
              why: "It's an overpair against somebody who folds nines when it gets serious. After two calls and a big river bet, you're paying the sets.",
            },
          ],
          explain:
            "How many streets a hand gets isn't printed on the hand. It's how many times *these* worse hands say yes. The same jacks get three against a station.",
        },
        {
          id: "how-much",
          think: "choose",
          concepts: ["elastic"],
          kind: "act",
          prompt: "So, the first one.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Free cards for ace-king and king-queen, nothing from tens.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "A price tens and nines both say yes to.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "A-T calls. The nines and eights, which are most of your customers, don't.",
            },
          ],
          explain:
            "If the plan is two bets, both of them have to be bets that second-best hands can call.",
        },
      ],
    },
    {
      id: "queens-and-a-king",
      tags: {
        level: 2,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "qq-run",
        title: "Queens, and the king arrives",
        start: {
          table: stop(queens, "turn", 1),
          question: {
            id: "qq-turn",
            think: "choose",
            concepts: ["scare-card", "station", "value-target"],
            kind: "act",
            prompt:
              "Queens on 9-5-2 against the station. You bet $16, they called, and the turn's the [Ks]. They check. $53 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Not a crime. But you'd be checking to a person who called with fives last time, because of a card they mostly don't have.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.57,
                verdict: "best",
                why: "Nines, fives, small pairs and gutshots are all still calling. There are far more of those than kings.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "Overshooting. Even here, some of the fives go, and the kings don't.",
              },
            ],
            explain:
              "Work out who called the flop. Any nine, any five, eights, sevens, some ace-high. A king is in there now and then, with a five or a nine next to it or just along for the ride. You're still ahead of about seven hands in eight.",
          },
        },
        twists: [
          {
            id: "qq-river",
            changes: "action",
            from: "last",
            say: "You bet $30 and they called. The river's the [8h] and they check.",
            table: { spot: queens },
            question: {
              id: "qq-river",
              think: "choose",
              concepts: ["thin-value", "station"],
              kind: "act",
              prompt: "$113 in the middle, $144 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "You win a fair pot. You also skip the street this person is known for.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.45,
                  verdict: "best",
                  why: "Nines, fives, eights and pocket pairs all call. Those are the three calls you were promised.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "For the whole stack they do have limits, and the part that calls has too many kings and two pairs in it.",
                },
              ],
              explain:
                "Three bets with an overpair that isn't one any more. It works because a station's calls don't mean much. Against the nit two seats over you'd have checked the turn.",
            },
            shift:
              "Same plan, smaller last bet. The kings and two pairs are a bigger slice by now, so you ask for a price the worse pairs will still pay.",
          },
          {
            id: "qq-raised",
            changes: "action",
            from: "start",
            say: "Back to the turn. You bet $30, and the station raises to $90.",
            table: { spot: queensRaised },
            question: {
              id: "qq-raised",
              think: "choose",
              concepts: ["station", "line"],
              kind: "act",
              prompt: "$60 more. $173 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "They raise so rarely that it's news every time. This one's two pair or a set, and you've got about one chance in thirteen.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You need a bit over a quarter. You'd need them to do this with a nine, and they've got a perfectly good call button for that.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "Nothing that raised is folding for $84 more.",
                },
              ],
              explain:
                "K-9, K-5, 9-9, 5-5, 2-2. Everything else this person holds just calls. That's what makes them easy to play against.",
            },
            shift:
              "The king didn't cancel your plan. The raise did, in one second, because of who made it.",
          },
        ],
        lesson:
          "A card you don't like and an action you don't like aren't the same size of news. Ask who the card helps. Believe the raise.",
      },
    },
    {
      id: "reason-or-nerves",
      tags: { level: 1 },
      questions: [
        {
          id: "reasons",
          think: "choose",
          concepts: ["line", "tilt"],
          kind: "sort",
          prompt: "Six people changed their plan mid-hand. Who had a reason?",
          buckets: [
            { id: "reason", label: "A reason" },
            { id: "nerves", label: "Nerves or pride" },
          ],
          items: [
            {
              id: "flush",
              label: "“The third heart came and they stopped checking.”",
              in: "reason",
            },
            {
              id: "too-long",
              label: "“They took ages to call, so I got worried.”",
              in: "nerves",
              why: "Taking ages to call usually means a hand that nearly folded.",
            },
            { id: "sunk", label: "“I'd put $150 in, I couldn't fold then.”", in: "nerves" },
            {
              id: "quit",
              label:
                "“I was going to bluff the river, but the card completed what they were folding.”",
              in: "reason",
            },
            {
              id: "show",
              label: "“They showed a bluff last hand, so I called this one.”",
              in: "nerves",
              why: "A hand shown for free is an advert. It might be true about them. It isn't news about this hand.",
            },
            { id: "size", label: "“They'd bet $20 all night and this was $140.”", in: "reason" },
          ],
          explain:
            "The good reasons all end in “…so what they have is different now”. Pride and nerves are about you.",
        },
      ],
    },
    {
      id: "already-in",
      table: { spot: kingsUpNit },
      tags: {
        level: 1,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "nit-raise",
          think: "read",
          concepts: ["nit", "range"],
          kind: "choice",
          prompt:
            "Your plan was three bets for worse kings. You bet $80 on the turn and the nit makes it $240. What's that, mostly?",
          options: [
            {
              id: "kings",
              label: "K-Q or K-J, protecting it",
              verdict: "wrong",
              why: "They have those. They call with those. It's the difference between a nit and somebody having a good time.",
            },
            {
              id: "ak",
              label: "The same ace-king as you",
              verdict: "wrong",
              why: "Possible, but one they'd often have re-raised before the flop, and mostly just call with here.",
            },
            {
              id: "sets",
              label: "9-9 or 5-5",
              verdict: "best",
              why: "They called before the flop, called the flop quietly, and now they'd like the money. Six hands, all of them sets.",
            },
          ],
          explain:
            "The king-nine you might worry about is there once in a while too. None of it helps.",
        },
        {
          id: "nit-act",
          think: "choose",
          concepts: ["nit", "line", "pot-odds"],
          kind: "act",
          prompt: "$160 more to call, $427 in the middle, $130 of that yours.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Against sets you win about one time in fifty. The $130 was a fine investment that didn't work.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The price needs 27%, and there's another bet coming on the river. “I've come this far” isn't a hand.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "The hands that fold to this don't exist.",
            },
          ],
          explain:
            "It was the right plan and it's over. If this were a maniac you'd never fold, but it took you two hours to find out it isn't.",
        },
      ],
    },
    {
      id: "plan-a-draw",
      table: { spot: nutDraw },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "good-turns",
          think: "predict",
          concepts: ["semi-bluff", "barrel", "scare-card"],
          kind: "pick",
          prompt:
            "You bet the flop with ace-five of hearts, planning a second bet when the turn makes sense. They call. Which turns make sense?",
          options: [
            {
              id: "king",
              label: "[Ks]",
              right: true,
              why: "Scary to an eight and to queens with a poor kicker, and you'd play a lot of kings this way.",
            },
            {
              id: "heart",
              label: "[2h]",
              right: true,
              why: "You've made it. Bet for a different reason.",
            },
            {
              id: "queen",
              label: "[Qd]",
              right: false,
              why: "The queens that called now have three of them, and the eights feel braver too: fewer queens are left to fear.",
            },
            {
              id: "eight",
              label: "[8c]",
              right: false,
              why: "It hit a big part of what called, and those people aren't folding tonight.",
            },
            {
              id: "ace",
              label: "[As]",
              right: true,
              why: "Top pair and the best draw. Now worse aces and queens can pay you.",
            },
          ],
          explain:
            "With a draw, the plan's second part is a list of hands you want to **fold**: eights, middle pairs, weak queens. So the good turns are the ones that worry them, or make you a hand. The bad ones hand them trips.",
        },
        {
          id: "draw-plan",
          think: "choose",
          concepts: ["semi-bluff", "line"],
          kind: "say",
          prompt: "Now say the plan, all three parts.",
          model:
            "I bet the flop, and I bet again on hearts, aces and kings, to fold out eights and small pairs or get paid when I've made it. If the board pairs, or they raise big without the price to chase, I stop.",
          points: [
            "You said which turns you keep betting",
            "You named hands that fold (or pay, when you hit)",
            "You said what stops you",
          ],
          explain:
            "Same three blanks as a value hand. “Who for” just means “who folds” until a heart comes.",
        },
      ],
    },
    {
      id: "write-your-own",
      table: { spot: kingTen },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "kt-who",
          think: "goal",
          concepts: ["value-target"],
          kind: "pick",
          prompt: "Before you write a plan for this one: which worse hands can pay twice?",
          options: [
            { id: "qt", label: "[Qd Ts]", right: true },
            {
              id: "a7",
              label: "[Ad 7c]",
              right: true,
              why: "They called twice with sevens earlier. Take their word for it.",
            },
            { id: "nines", label: "[9h 9d]", right: true },
            {
              id: "at",
              label: "[As Th]",
              right: false,
              why: "Pays twice, and it isn't paying you.",
            },
            {
              id: "aj",
              label: "[Ac Jd]",
              right: false,
              why: "Might look once. It isn't buying a second one without help.",
            },
          ],
          explain:
            "Tens with a worse kicker, sevens, and the pairs in between. Enough for two bets.",
        },
        {
          id: "kt-say",
          think: "choose",
          concepts: ["line"],
          kind: "say",
          prompt: "You've got $190 behind and there's $21 in the middle. Say the plan.",
          model:
            "Two bets, about $14 and $30, for worse tens, sevens, eights and nines. On the river I bet again only if I think a seven pays, and they've told me it doesn't. If they raise, I'm up against two pair or better and I'm mostly done.",
          points: [
            "A number of bets, with rough sizes",
            "At least two groups of worse hands",
            "What a raise from this person means",
            "You used what you've seen them do on rivers",
          ],
          explain:
            "The note about them does a lot of work here. They fold sevens to a third bet, so the river is usually a check with king-ten. It's also a spot to remember when you've got nothing.",
        },
      ],
    },
  ],
};

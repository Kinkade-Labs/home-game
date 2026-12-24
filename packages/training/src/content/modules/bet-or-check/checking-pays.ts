import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN, IN_3BET, IN_100, OUT_100 } from "./spots";

const kingJackRaised: Spot = {
  id: "bet-or-check.kj-maniac-raises",
  hero: "BTN",
  cards: "Kc Jd",
  villains: {
    BB: {
      type: "maniac",
      notes:
        "Raises small bets when they think you're weak: four times tonight. Showed nine-high and bottom pair.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7s 2h", acts: "BB check, BTN bet 7, BB raise 30" },
  },
};

const topSet: Spot = {
  id: "bet-or-check.kings-full-of-patience",
  stack: 300,
  hero: "BTN",
  cards: "Kd Kc",
  villains: {
    CO: {
      type: "maniac",
      tendencies: ["stabs-when-checked-to"],
      notes: "When you check behind, they bet the next street. You've seen it three times tonight.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Ks 8h 3d", acts: "CO check, BTN check" },
    turn: { card: "5c", acts: "CO bet 45" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;

const straighteningFlop = vary(topSet, {
  id: "bet-or-check.kings-moving-flop",
  line: { flop: { cards: "Ks Qs Th", acts: "CO check" }, turn: null },
});
const topSetStation = vary(topSet, {
  id: "bet-or-check.kings-station",
  villains: { CO: { type: "station" } },
});
const topSetShort = vary(topSet, { id: "bet-or-check.kings-short", stack: 120 });

const aceKingManiac: Spot = {
  id: "bet-or-check.ak-maniac-behind",
  hero: "CO",
  cards: "As Kd",
  villains: { BTN: { type: "maniac", notes: "Bets when checked to. Bets when not checked to." } },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Kc 7h 2s", acts: "CO check, BTN bet 20, CO call" },
    turn: { card: "4d", acts: "CO check, BTN bet 50" },
  },
};
const atFirst = { street: "flop", acts: 0 } as const;
const acesWet: Spot = {
  id: "bet-or-check.aces-moving-flop",
  hero: "BTN",
  cards: "Ad Ac",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Jh Th 8c", acts: "BB check" } },
};

const queensLate: Spot = {
  id: "bet-or-check.queens-woken-up",
  stack: 300,
  hero: "BTN",
  cards: "Qd Qh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9s 6d 2c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "4h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "7c", acts: "BB bet 110" },
  },
};

const tensQuiet: Spot = {
  id: "bet-or-check.tens-two-checks",
  hero: "BTN",
  cards: "Ts Td",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 7d 3s", acts: "BB check, BTN check" },
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "5c", acts: "BB bet 12" },
  },
};

const aceQueenStation: Spot = {
  id: "bet-or-check.aq-station-turn",
  hero: "BTN",
  cards: "Ah Qs",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 8c 3h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "5s", acts: "BB check" },
  },
};

const sevensFull: Spot = {
  id: "bet-or-check.sevens-full",
  stack: 300,
  hero: "BTN",
  cards: "7c 7d",
  villains: {
    BB: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes: "If the flop checks through, they bet the turn. Set your watch by it.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "7s 2h 2c", acts: "BB check, BTN check" },
    turn: { card: "Qh", acts: "BB bet 12, BTN call" },
    river: { card: "9s", acts: "BB check" },
  },
};

export const CHECKING_PAYS: Lesson = {
  id: "bet-or-check.checking-pays",
  title: "A check can earn more",
  asks: "What would they do if I didn't bet?",
  summary: "A bet collects from hands that call. A check collects from hands that bet.",
  teaches: ["giving-rope"],
  steps: [
    {
      id: "top-set",
      title: "The best hand, and nobody to tell",
      table: { spot: topSet, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "You re-raised kings, a {maniac} called, and the flop is [Ks 8h 3d]. Two kings in your hand, one on the table. They check.",
        },
        {
          kind: "question",
          question: {
            id: "flop-move",
            think: "choose",
            concepts: ["giving-rope", "slowplay"],
            kind: "act",
            prompt: "$73 in the middle and $265 behind. What do you do with it?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Nothing on that board is coming for you, and this person bets when you look uninterested.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Small pairs and ace-high call it some of the time. Half of what they have just folds, though, and it was all drawing next to dead.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.8,
                verdict: "wrong",
                why: "Who calls $60? You have two of the kings and the board has a third. You've mostly bet at people who are leaving.",
              },
            ],
            explain:
              "There's one king left in the deck. The hand you'd love them to have is nearly impossible. What they mostly have is a small pair, an ace, or nothing, and this person bets nothing all night long. They just need an opening, and a check is one.",
          },
        },
      ],
    },
    {
      id: "two-lists",
      title: "Two lists of customers",
      table: { spot: topSet, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "A bet has a list: the hands that call it. A check has a list too: hands that will bet if you don't, and hands that need one more card before they'll pay.\n\nPeople skip the second list, so “should I bet?” turns into “is my hand good?” The real question is which list has more money on it.",
        },
        {
          kind: "question",
          question: {
            id: "which-list",
            think: "predict",
            concepts: ["giving-rope", "value-target"],
            kind: "sort",
            prompt: "They called your re-raise with these. When do they put more in?",
            buckets: [
              { id: "bet", label: "If you bet now" },
              { id: "check", label: "If you check now" },
            ],
            items: [
              {
                id: "kings",
                label: "K-Q, K-J and K-T",
                hands: "KQ, KJ, KT",
                in: "bet",
                why: "The last king in the deck. It'll pay three times, so checking costs you a street here.",
              },
              { id: "sets", label: "8-8 and 3-3", hands: "88, 33", in: "bet" },
              {
                id: "pairs",
                label: "7-7 down to 4-4",
                hands: "77-44",
                in: ["bet", "check"],
                why: "They'd pay once either way. After a check they start to think they're winning.",
              },
              {
                id: "aces",
                label: "A-J, A-T and A-9",
                hands: "AJ, AT, A9",
                in: "check",
                why: "Half of these fold now. If you check, they bet some and catch an ace with others, which is the worst good news they'll get all night.",
              },
              {
                id: "junk",
                label: "Q-J, and suited J-T, T-9, 9-7, 7-6",
                hands: "QJ, JTs, T9s, 97s, 76s",
                in: "check",
                why: "Bet, and they're gone. Check, and they bluff.",
              },
            ],
            explain:
              "18 combos would rather you bet. 80 would rather you checked. The small pairs don't mind. The short list pays more each, which is why the small bet isn't crazy. But it's 18 against 80.",
          },
        },
      ],
    },
    {
      id: "same-queens",
      title: "Follow one hand down",
      table: { spot: topSet, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Take queen-jack, which has nothing at all, and play it both ways from their chair.\n\n**You bet $25.** Queen-high, no draw, in front of somebody who re-raised. Even this person lets it go.\n\n**You check.** You looked at the flop and tapped the table. On the turn they bet $45, because somebody ought to. You call. On the river there's a good chance they try once more, because queen-high can't win any other way.",
        },
        {
          kind: "compare",
          head: ["They hold", "You bet now", "You check now"],
          rows: [
            ["[Qh Js]", "$0", "$45, and maybe a river bluff"],
            ["[6h 6c]", "$25, then a sigh", "$45, feeling good about it"],
            ["[Kh Qh]", "Three streets", "Two streets"],
          ],
        },
        {
          kind: "text",
          text: "King-queen is the hand people think of when they bet, and it's the bottom row. It pays you either way. The top row only pays you if you check, and there are a lot more hands like it.\n\nSolvers check hands like yours sometimes too, mostly so their checks aren't all weak. You've got a simpler reason: this person bets.",
        },
      ],
    },
    {
      id: "the-price",
      title: "What the check costs",
      table: { spot: topSet, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Checking isn't free. You pay in two ways: a street of value from the hands that would have called, and a free look at the turn for everyone.",
        },
        {
          kind: "question",
          question: {
            id: "scary-turn",
            think: "predict",
            concepts: ["static", "free-card"],
            kind: "choice",
            prompt: "Go through the turns. Which one makes you wish you'd bet?",
            options: [
              {
                id: "none",
                label: "None worth mentioning",
                verdict: "best",
                why: "No flush draw, no straight draw, and you're holding three of the kings. Let them look.",
              },
              {
                id: "ace",
                label: "An ace, when it hits ace-jack",
                verdict: "wrong",
                why: "Ace-jack just went from folding to paying you for the rest of the hand. You want that card.",
              },
              {
                id: "seven",
                label: "A seven, when they have pocket sevens",
                verdict: "wrong",
                why: "They make a set and lose the rest of their stack. It's a lovely card.",
              },
            ],
            explain:
              "The free card costs nothing here, and some of the cards help you. So the only real price is that street from a king.\n\nOn most flops you can't say that. It's why the quiet board comes first when you're thinking of waiting.",
          },
        },
      ],
    },
    {
      id: "does-it-fit",
      title: "Can you still get it all in?",
      table: { spot: topSet },
      blocks: [
        {
          kind: "text",
          text: "There's one more bill to check before you pass up a street. You want their whole stack with this hand, so ask whether it still fits into the streets that are left.",
        },
        {
          kind: "math",
          title: "You checked, they bet $45, you call",
          lines: [
            { say: "In the middle on the river", sum: "73 + 45 + 45", is: 163, unit: "$" },
            { say: "Behind", sum: "265 - 45", is: 220, unit: "$" },
            { say: "So the river bet is", sum: "220 / 163", is: 1.3, unit: ":1" },
          ],
        },
        {
          kind: "text",
          text: "One big river bet and it's in. Fine. If you'd both sat down with $1,000 it would be closer to six pots, there'd be one street to do it in, and skipping the flop would hurt a lot more. The deeper you are, the sooner a monster has to start betting. There's a lesson on exactly that when we get to stacks.\n\nThe next lesson says to bet your whole range on flops very like this one, and against most people you should. This person's the exception, because they pay more for a check.",
        },
      ],
    },
    {
      id: "they-bite",
      title: "They bet. Don't spoil it",
      table: { spot: topSet },
      blocks: [
        {
          kind: "text",
          text: "The turn is the [5c] and $45 comes in. That's what you paid for. It could be sixes feeling good about themselves, ace-jack with an idea, or queen-jack with no idea at all.",
        },
        {
          kind: "question",
          question: {
            id: "facing-45",
            think: "choose",
            concepts: ["giving-rope"],
            kind: "act",
            prompt: "$45 to you, into $73.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "They think they're ahead or they think you'll fold. Neither idea survives a raise, so let them keep it for a street.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.7,
                verdict: "wrong",
                why: "King-queen calls. Everything else folds, and everything else was the whole reason you checked.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "You waited patiently for a street and then set off a car alarm.",
              },
            ],
            explain:
              "This is called {giving-rope|giving someone rope}: you let a person who likes to bet go on betting. Raising ends it. There's still nothing on this board to run from, and there's a river to come.",
          },
        },
      ],
    },
    {
      id: "what-you-showed",
      title: "Same person, two stories",
      blocks: [
        {
          kind: "text",
          text: "People say “nobody bluffs at $1/$2”. Then somebody bluffs, and they're offended.\n\nBoth things are true. Most players hardly ever bluff into a person who keeps betting. The very same players bluff quite a lot into someone who's checked twice. They didn't change. You showed them something different.",
        },
        {
          kind: "compare",
          head: ["You did", "Then they come alive. It's…"],
          rows: [
            ["Bet, bet, bet, and they raise", "Real. Put it down gently."],
            ["Bet, bet, and they lead out", "Real, nearly always."],
            ["Bet, check", "Mixed. The size helps."],
            ["Check, check", "Pairs that got brave, missed draws, and some hands that are real."],
          ],
        },
        {
          kind: "question",
          question: {
            id: "which-bet",
            think: "read",
            concepts: ["giving-rope", "population-read"],
            kind: "choice",
            prompt:
              "A rec bets $40 into $60 on the river in two different hands. In one you'd bet the flop and turn. In the other you'd checked both. Where do you call with second pair?",
            options: [
              {
                id: "second",
                label: "Where I'd checked",
                verdict: "best",
                why: "Two checks told them you had nothing, and that's when people start stealing.",
              },
              {
                id: "first",
                label: "Where I'd been betting",
                verdict: "wrong",
                why: "You showed strength twice and they bet into it anyway. Very few people do that with a bluff.",
              },
              {
                id: "both",
                label: "Either: it's the same bet for the same money",
                verdict: "wrong",
                why: "Same chips, different message. They're answering two different stories about you.",
              },
            ],
            explain:
              "When somebody finally bets, ask what you showed them first. It's a question about you, and it tells you more than their face will.",
          },
        },
      ],
    },
    {
      id: "who-gets-it",
      title: "It needs somebody to pull on it",
      blocks: [
        {
          kind: "text",
          text: "Three things have to be there before you check a big hand. A board where the next card can't hurt you much. A hand that can stand to wait. And somebody who'll actually bet.\n\nThe third is the one people forget.",
        },
        {
          kind: "question",
          question: {
            id: "sort-people",
            think: "predict",
            concepts: ["giving-rope", "station", "maniac"],
            kind: "sort",
            prompt:
              "You've got a monster on a quiet board. Who do you check to, and who do you bet at?",
            buckets: [
              { id: "rope", label: "Check. They'll bet" },
              { id: "bet", label: "Bet. They'll call" },
            ],
            items: [
              { id: "maniac", label: "Bets nearly every time it's checked to them", in: "rope" },
              {
                id: "reg",
                label: "Bets the turn whenever the flop checks through",
                in: "rope",
              },
              {
                id: "station",
                label: "Calls with any pair, hasn't bet since dinner",
                in: "bet",
                why: "Hand them rope and they'll just hold it.",
              },
              {
                id: "rec",
                label: "Checks top pair back “to be safe” and calls when you bet",
                in: "bet",
                why: "They've told you which mistake they make. Let them make it.",
              },
              {
                id: "quiet",
                label: "Loosened up, chatting, betting at pots nobody wants",
                in: "rope",
              },
            ],
            explain:
              "You don't check big hands because it's clever. You check them because this person makes their mistakes by betting. If they make them by calling, a check is a street you'll never get back.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Checking because it's exciting",
          text: "You flop a set and the heart rate goes up, so you check, because that's what trapping looks like. Then the {station} checks too, and again, and you win $21. They'd have paid you three times with bottom pair. {slowplay|Slowplaying} someone who calls is the most expensive joke in poker.",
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
            id: "kings",
            title: "Three kings, checked to you",
            start: {
              table: { spot: topSet, at: onFlop },
              question: {
                id: "start",
                think: "choose",
                concepts: ["giving-rope"],
                kind: "act",
                prompt: "The maniac checks. Quiet flop.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "80 combos start betting or paying after a check. 18 were sure to pay now.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    size: 0.33,
                    verdict: "fine",
                    why: "One call from the pairs, three from a king.",
                  },
                ],
                explain: "Nothing to fear, and somebody who bets.",
              },
            },
            twists: [
              {
                id: "moving",
                changes: "board",
                from: "start",
                say: "Same kings, same maniac. The flop is [Ks Qs Th].",
                table: { spot: straighteningFlop },
                question: {
                  id: "moving",
                  think: "choose",
                  concepts: ["dynamic", "value-bet"],
                  kind: "act",
                  prompt: "They check. Still top set.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Any ace, jack, nine or spade changes the hand. You'd be giving that card away free, and freezing the queens that would have paid.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "Much better than checking. Draws and pairs would have paid more, though.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "Ace-queen, queen-jack, jack-ten, spades: they'll all pay now, and plenty of turns stop them.",
                    },
                  ],
                  explain:
                    "Look at who's on the calling list all of a sudden. Every pair here has a straight draw attached. The customers are awake, and the deck is full of cards that send them home or send you home.",
                },
                shift:
                  "They still like to bet, and you still have the same hand. The board moved both lists: more hands call now, and the free card has a real price.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Back to [Ks 8h 3d]. It's a station in the cutoff.",
                table: { spot: topSetStation, at: onFlop },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "slowplay"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They'll check it right back at you until the river. Queens were always going to call.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "Called by everything with a pair. Which would also have called more.",
                    },
                    {
                      id: "bigger",
                      act: "bet",
                      size: 0.6,
                      verdict: "best",
                      why: "Queens call, nines call, fours call. Start now, there are three streets.",
                    },
                  ],
                  explain:
                    "A station's queens are on the betting list. So are their nines and their eights. When nobody bets for you, the check's list is empty.",
                },
                shift:
                  "The board's still quiet and the hand's still huge. What went away is the person who bets.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "The maniac again, but you both started with $120.",
                table: { spot: topSetShort, at: onFlop },
                question: {
                  id: "short",
                  think: "predict",
                  concepts: ["spr", "giving-rope"],
                  kind: "choice",
                  prompt: "$73 in the middle, $85 behind. What does that do to the check?",
                  options: [
                    {
                      id: "cheaper",
                      label: "Makes it cheaper: one bet gets it all in anyway",
                      verdict: "best",
                      why: "King-queen was the hand you lost a street from. Now one street is all you need.",
                    },
                    {
                      id: "hurry",
                      label: "Rules it out: with this little behind you just shove",
                      verdict: "wrong",
                      why: "You'll get it in against a king whatever you do. Shoving only changes what the rest do, and they fold.",
                    },
                    {
                      id: "same",
                      label: "Nothing. Stacks don't matter with a set",
                      verdict: "wrong",
                      why: "You still check, but the reason got better. It's worth noticing which way the money moved.",
                    },
                  ],
                  explain:
                    "They bet $45 on the turn, and there's $40 left for the river. Waiting costs you nothing against the good hands and still gives the others a chance to do something silly.",
                },
                shift:
                  "The play stayed the same. The price of it dropped, because with short stacks you never needed all three streets.",
              },
            ],
            lesson:
              "Quiet board, patient hand, somebody who bets. Take away the first or the last and you're betting. Take away the stacks and checking gets easier.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Two lists: hands that call if I bet, hands that bet if I check. Which has more money on it?",
    "Check big hands on quiet boards, to people who bet.",
    "Most people won't bluff into strength and will bluff into two checks.",
    "Don't give rope to someone who'll just hold it.",
  ],
  drills: [
    {
      id: "ak-maniac",
      tags: { ...OUT_100, level: 1, street: "flop", players: ["maniac"] },
      questions: [],
      whatIf: {
        id: "ak-maniac",
        title: "Ace-king and the maniac, two streets",
        start: {
          table: { spot: aceKingManiac, at: atFirst },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["giving-rope", "maniac"],
            kind: "act",
            prompt: "$27 out there. You're first, and the maniac's behind you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They'll do the betting, and with far worse than they'd call with.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "fine",
                why: "You'll get action from this person either way. A check lets the seven-highs join in too.",
              },
              {
                id: "huge",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You have a hand they can't push around, and you've gone and told them.",
              },
            ],
            explain:
              "Quiet board, a hand that can wait, a person who can't. If you bet, nine-high folds. If you check, nine-high bets.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "start",
            say: "You check, they bet $20, you call. The turn is the [4d], you check again, and they bet $50. Of course they do.",
            table: { spot: aceKingManiac },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["giving-rope"],
              kind: "act",
              prompt: "$50 to call into a $67 pot.",
              options: [
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Still ahead of most of what they bet, still nothing to run from.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "fine",
                  why: "Kings and sevens might pay you off, this person being who they are. The pure air won't, and it might have fired again.",
                },
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You set this up two minutes ago. This is it working.",
                },
              ],
              explain:
                "The second bet feels scarier than the first. Decide before the flop bet that you're calling two, and it won't feel like a decision.",
            },
            shift:
              "The pot got bigger and your pulse went up. Their hands barely changed, because this person was going to bet the turn with most of them.",
          },
        ],
        lesson:
          "If you give rope, hold the other end. Checking and then folding is the worst of both.",
      },
    },
    {
      id: "aces-wet",
      table: { spot: acesWet },
      tags: { ...IN_100, level: 1, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "cost",
          think: "predict",
          concepts: ["free-card", "dynamic"],
          kind: "choice",
          prompt: "They check to your aces. What does a free card cost you here?",
          options: [
            {
              id: "lots",
              label: "A lot: half the deck beats you or stops them paying",
              verdict: "best",
              why: "Hearts, queens, nines, sevens, jacks, tens. That's 26 of the 47 cards you can't see.",
            },
            {
              id: "little",
              label: "Not much. Aces are still aces",
              verdict: "wrong",
              why: "On king-eight-trey, sure. Here a queen puts nine-high in front of you.",
            },
            {
              id: "nothing",
              label: "Nothing, if they bet the turn for you",
              verdict: "wrong",
              why: "They will if they get there. That isn't the bet you were hoping for.",
            },
          ],
          explain:
            "And look at the list that calls: jacks, tens, queen-anything, hearts. It's long today and shorter tomorrow.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet"],
          kind: "act",
          prompt: "$21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Checking to be sneaky on the least sneaky board there is.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Everyone calls, which is the good news and the bad news.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.85,
              verdict: "best",
              why: "Pairs and draws both pay, and they won't be this willing again.",
            },
          ],
          explain: "Bet while the hands that are behind still think they're in it.",
        },
      ],
    },
    {
      id: "queens-raised",
      table: { spot: queensLate },
      tags: { ...IN, level: 2, street: "river", players: ["rec"] },
      questions: [
        {
          id: "rope",
          think: "read",
          concepts: ["giving-rope", "population-read"],
          kind: "choice",
          prompt:
            "You bet the flop and the turn. On the river they bet $110 into $119 before you can. What had you shown them?",
          options: [
            {
              id: "strength",
              label: "Strength, twice. They're betting into it",
              verdict: "best",
              why: "So take away the bluffs that need an opening. You never gave one.",
            },
            {
              id: "weakness",
              label: "Weakness. They smell a missed ace-king",
              verdict: "wrong",
              why: "Two bets don't smell like that to a rec. They smell like a big pair.",
            },
            {
              id: "nothing",
              label: "Nothing. Recs bet when they feel like it",
              verdict: "wrong",
              why: "They felt like checking twice. What changed is the river.",
            },
          ],
          explain:
            "Somebody who checks and calls twice, then bets big when the [7c] lands, is telling you about the [7c]. Eight-five and ten-eight just made straights, seven-six made two pair, and a slow set has run out of patience.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher"],
          kind: "act",
          prompt: "$110 to call for a $339 pot. You need to be good about a third of the time.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You're beating a missed draw, and hardly anyone bets those into two barrels.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Against someone you'd checked to twice, it's a call. That isn't this hand.",
            },
          ],
          explain:
            "A dull fold with a pretty pair. If this rec had shown you a bluff in this exact spot, you'd think again. Until then, the bet means what it says.",
        },
      ],
    },
    {
      id: "tens-two-checks",
      table: { spot: tensQuiet },
      tags: { ...IN_100, level: 2, street: "river", players: ["rec"] },
      questions: [
        {
          id: "what-bets",
          think: "read",
          concepts: ["giving-rope"],
          kind: "pick",
          prompt:
            "You checked the flop and the turn. Now a rec bets $12 into $21 on the [5c]. What could that be?",
          options: [
            { id: "seven", label: "A seven that's got tired of waiting", right: true },
            { id: "junk", label: "Queen-jack with a last idea", right: true },
            {
              id: "king",
              label: "A shy king",
              right: true,
              why: "It happens. Nobody said they're all bluffs.",
            },
            {
              id: "set",
              label: "Pocket sevens",
              right: false,
              why: "A rec with a set doesn't check it twice and then bet $12.",
            },
          ],
          explain:
            "Two checks opened the door and all sorts of people came through it. Tens beat two of the three.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "pot-odds"],
          kind: "act",
          prompt: "$12 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need to be good about one time in four, and you gave them every reason to be bluffing.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "$12 to win $33. A tired seven and a bluff are both in there, and tens beat both.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "Sevens and bluffs fold, kings call. You've turned a winner into a gift.",
            },
          ],
          explain:
            "The same bet after you'd fired twice would be a different animal. You bought this one with two checks, so collect.",
        },
      ],
    },
    {
      id: "aq-cowardice",
      table: { spot: aceQueenStation },
      tags: { ...IN_100, level: 2, street: "turn", players: ["station"] },
      questions: [
        {
          id: "check-for",
          think: "goal",
          concepts: ["giving-rope", "value-target"],
          kind: "choice",
          prompt:
            "“I'll check here and let them catch something.” Top pair, top kicker, a station, a quiet turn. What's the check's list?",
          options: [
            {
              id: "empty",
              label: "Empty: they don't bet and already have a pair to call with",
              verdict: "best",
              why: "Nothing bets for you, and nothing needs to catch up before it pays.",
            },
            {
              id: "bluffs",
              label: "Missed draws that will bluff the river",
              verdict: "wrong",
              why: "There weren't many draws on queen-eight-trey, and stations don't bluff the ones they have.",
            },
            {
              id: "eights",
              label: "Eights, once they feel safer",
              verdict: "wrong",
              why: "They already feel safe. That's what makes them a station.",
            },
          ],
          explain:
            "Ask who the check is for. Here it would need a hand that bets when you don't, or one that's a card short of calling. Eights and worse queens are neither: they're ready to pay $40 now.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet"],
          kind: "act",
          prompt: "$51 in the middle.",
          options: [
            { id: "check", act: "check", verdict: "wrong", why: "For whom?" },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "So that eights, worse queens and pocket pairs call.",
            },
          ],
          explain: "This is the hand you've been folding all night to get. Send the bill.",
        },
      ],
    },
    {
      id: "bet-and-call",
      table: { spot: kingJackRaised },
      tags: { ...IN_100, level: 3, street: "flop", players: ["maniac"] },
      questions: [
        {
          id: "open-the-door",
          at: { street: "flop", acts: 1 },
          kind: "act",
          think: "choose",
          concepts: ["giving-rope", "maniac"],
          prompt:
            "King-jack, a quiet flop, $21 in the middle. They check. This one likes to raise small bets.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "They'll probably bet the turn. A check works on this person too. It just starts a street later.",
            },
            {
              id: "small",
              act: "bet",
              to: 7,
              verdict: "best",
              why: "Sevens and small pairs call it, and the hands with nothing raise it.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "$20 looks like you mean it. The hands with nothing go home.",
            },
          ],
          explain:
            "Checking isn't the only way to let somebody bluff. This person has shown you what they do to a small bet, so a small bet does it too. Before you make it, decide what you'll do when the raise comes.",
        },
        {
          id: "and-call-it",
          kind: "act",
          think: "choose",
          concepts: ["giving-rope", "pot-odds"],
          prompt: "You bet $7. They make it $30. $23 more to you, and $58 out there.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Against most people, yes. This is the person you bet $7 to hear from.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need to be good a bit under three times in ten, and their junk stays in to try again.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "The junk folds. Sets and two pair don't.",
            },
          ],
          explain:
            "Sets and two pair are only about eight hands on this flop. Four or so bluffs to go with them and $23 is a fair price, and this person finds a lot more than four.\n\nPut an ordinary rec in that seat and it's the same bet and a fold to the raise. What makes a decent hand worth calling with is who's raising it.",
        },
      ],
    },
    {
      id: "sevens-full",
      tags: { ...IN, level: 3, street: "flop", players: ["reg"] },
      questions: [],
      whatIf: {
        id: "sevens-full",
        title: "A full house and a dull flop",
        start: {
          table: { spot: sevensFull, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["slowplay", "giving-rope"],
            kind: "act",
            prompt: "They check to you. $21 in the middle, $290 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They have nothing yet, and they'll bet the turn with it. Let them have a go.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Pocket pairs and ace-high look you up now and then. Against a rec or a station this would be the play: they weren't going to bet for you, and they were going to call.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "You have the board to yourself and you've frightened off the furniture.",
              },
            ],
            explain:
              "A check has two kinds of customer: people who'll bet, and people who are one card short. This reg on this flop is both. Two times in three they fold to $7, so there's not much to collect today.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "start",
            say: "You check. The turn is the [Qh] and they bet $12.",
            table: { spot: sevensFull, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "read",
              concepts: ["giving-rope"],
              kind: "choice",
              prompt: "What did the check buy you?",
              options: [
                {
                  id: "queen",
                  label: "A pair of queens that thinks it's winning",
                  verdict: "best",
                  why: "Queen-ten was folding a street ago. Now it's building the pot with two outs.",
                },
                {
                  id: "danger",
                  label: "Trouble: they've caught up and passed me",
                  verdict: "wrong",
                  why: "Pocket queens did, and they'd have re-raised before the flop. Pocket deuces were ahead already, all one combo of them.",
                },
                {
                  id: "same",
                  label: "Nothing: they'd have paid $12 on the flop too",
                  verdict: "wrong",
                  why: "With queen-high? They'd have been gone.",
                },
              ],
              explain:
                "Not all of it is a queen. Some of that $12 is ace-eight and jack-ten doing what this person does when a flop checks through. You're happy to hear from any of them.",
            },
            shift:
              "Your hand is the same. Theirs went from nothing to something, and that was the whole idea.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You call. The river is the [9s] and they check.",
            table: { spot: sevensFull },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet"],
              kind: "act",
              prompt: "$45 in the middle. Last chance.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Rope's over. There's no street left for anyone to hang on.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "So that a queen calls, or a nine, or ace-high that can't believe it. The bluffs were folding to anything.",
                },
              ],
              explain:
                "Checking is a loan. You gave them a street so they'd be able to pay, and the river is when you collect.",
            },
            shift:
              "The check's list is empty on the river, since nobody can bet after you and no card is coming. Only the bet has customers now.",
          },
        ],
        lesson: "Wait while they need a card. Stop waiting when they've got one.",
      },
    },
    {
      id: "rope-or-bill",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-hands-out",
          think: "predict",
          concepts: ["giving-rope", "static"],
          kind: "sort",
          prompt: "Five big hands, checked to you or on you first. Wait, or bet?",
          buckets: [
            { id: "wait", label: "Check, let them" },
            { id: "bet", label: "Bet it" },
          ],
          items: [
            {
              id: "a",
              label: "A set on [Kd 7s 2c], a maniac behind you",
              in: "wait",
            },
            {
              id: "b",
              label: "A set on [Jh Th 7c], a maniac behind you",
              in: ["bet", "wait"],
              why: "They'll bet, and half the deck will hurt you. If you do wait, raise on this street.",
            },
            { id: "c", label: "A set on [Kd 7s 2c], a station behind you", in: "bet" },
            {
              id: "d",
              label: "Aces on [Qd 6s 2h], a reg who always bets the turn after you check",
              in: "wait",
            },
            {
              id: "e",
              label: "A flopped flush, not the biggest, against an ordinary rec",
              in: "bet",
              why: "One more of that suit and nobody pays you, or somebody beats you.",
            },
          ],
          explain:
            "Two things have to be true at once: the board lets you wait, and somebody bets. The station fails the second. The flush fails the first.",
        },
      ],
    },
    {
      id: "say-rope",
      table: { spot: topSet, at: onFlop },
      tags: { ...IN_3BET, level: 2, street: "flop", players: ["maniac"] },
      questions: [
        {
          id: "defend",
          think: "goal",
          concepts: ["giving-rope"],
          kind: "say",
          prompt:
            "Your friend saw you check three kings and thinks you're mad. Explain it, and say when they'd be right.",
          model:
            "There's one king left, so hardly anything can call me. What they mostly have is a small pair, an ace or nothing, and this person bets all of it when I check. Nothing on that board can catch me, so waiting's cheap. If the flop had draws on it, or this was someone who only calls, I'd be betting and you'd be right.",
          points: [
            "You said which hands a check earns from",
            "You said why the next card doesn't scare you",
            "You mentioned that this person bets",
            "You named a board or a player that would change it",
          ],
          explain:
            "If your reason would sound the same against a station on [Ks Qs Th], it isn't a reason yet.",
        },
      ],
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceEight, aceEightReg, aceEightTen, kingNine } from "./spots";

/** The same hand from the other chair: you're the one with jacks. */
const yourJacks: Spot = {
  id: "think.jj-gets-raised",
  stack: 300,
  hero: "HJ",
  cards: "Jh Jd",
  villains: { BB: { type: "nit", notes: "Has not raised a river since you've known them." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "9c 8s 6h", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "Kc", acts: "BB check, HJ check" },
    river: { card: "2d", acts: "BB check, HJ bet 25, BB raise 110" },
  },
};

const betTwice = vary(aceEight, {
  id: "think.a8-they-bet-twice",
  line: { turn: { card: "Kd", acts: "BB check, HJ bet 30" }, river: null },
});

const whaleBets: Spot = {
  id: "think.98-whale-line",
  hero: "BB",
  cards: "9d 8d",
  villains: {
    CO: {
      type: "whale",
      notes: "Showed queen-high after betting a river. Called one with ace-high.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Tc 8s 4h", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "Kd", acts: "BB check, CO check" },
    river: { card: "2c", acts: "BB check, CO bet 25" },
  },
};

const queenJackAce: Spot = {
  id: "think.qj-ace-river",
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls with any pair once or twice. Bets an ace the moment they have one.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 6c 3h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "Ac", acts: "BB check" },
  },
};

const ninesNit: Spot = {
  id: "think.99-nit-gives-up",
  hero: "BTN",
  cards: "9c 9d",
  villains: {
    HJ: {
      type: "nit",
      notes: "Keeps betting a good queen or better. Folded jacks face up on a queen-high board.",
    },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qh 7s 3c", acts: "HJ bet 15, BTN call" },
    turn: { card: "5d", acts: "HJ check, BTN bet 40, HJ call" },
    river: { card: "2h", acts: "HJ check" },
  },
};

const onFlop = { street: "flop", acts: 2 } as const;
const onTurn = { street: "turn", acts: 2 } as const;

export const MIDDLE_PAIR: Lesson = {
  id: "think.middle-pair-jacks-folded",
  title: "One hand, all four questions",
  asks: "What does this look like at full speed?",
  summary: "Middle pair, a $25 bet, and the one thing the whole decision hangs on.",
  teaches: ["bet-sizing-tell"],
  needs: ["think.one-street-ahead", "think.six-people"],
  steps: [
    {
      id: "flop",
      title: "Nothing special",
      table: { spot: aceEight, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Three hundred each. A {rec} makes it $10 and you call in the big blind with [Ac 8c]. The flop's [9c 8s 6h]. You check, they bet $10.\n\nYou know two things about them. They bet their big hands on every street. And four times tonight they've turned over a hand that missed, and every time they'd checked the river with it.\n\nOne of those two is going to decide this hand.",
        },
        {
          kind: "question",
          question: {
            id: "flop-move",
            think: "choose",
            concepts: ["range"],
            kind: "act",
            prompt: "$10 to call, $31 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Middle pair and an ace, for half the pot. They bet this with A-Q too.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ahead of the big cards, behind the big pairs. See what they do next.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.75,
                verdict: "wrong",
                why: "A-Q folds, and you were beating it. Jacks don't, and you weren't.",
              },
            ],
            explain:
              "What can they have? A raiser's hand: middling and big pairs, big aces, king-queen, a few nines. One small bet hasn't taken much out of that. More than half of it is big cards that haven't hit anything, so an eight is doing fine. You pay $10 and wait for a better clue.",
          },
        },
      ],
    },
    {
      id: "turn",
      title: "The clue is a check",
      table: { spot: aceEight, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "You call. The turn's the [Kc], which gives you a draw to the best flush to go with your eight. You check, and this time **they check too**.\n\nIt's easy to be so busy hoping for a club that you miss it. That check is the most useful thing that's happened so far.",
        },
        {
          kind: "question",
          question: {
            id: "crossed-off",
            think: "read",
            concepts: ["range"],
            kind: "pick",
            prompt:
              "They bet big hands on every street. Which of these did the check take out, mostly?",
            options: [
              {
                id: "ace-king",
                label: "A-K and K-Q",
                right: true,
                why: "They'd just hit. They'd have told you.",
              },
              {
                id: "sets",
                label: "9-9 and 6-6",
                right: true,
                why: "On a board with this many straights, they'd be in a hurry.",
              },
              { id: "aces", label: "A-A", right: true },
              {
                id: "jacks",
                label: "J-J and T-T",
                right: false,
                why: "They were betting until that king showed up. Now they'd like to go home.",
              },
              {
                id: "ace-queen",
                label: "A-Q",
                right: false,
                why: "It's missed twice, and it's stopped trying.",
              },
            ],
            explain:
              "The top of the list's gone. What's left is tens, jacks, queens, a nine, and hands that missed. When somebody's best hands would have bet and they didn't, there's a lid on what they can have.",
          },
        },
      ],
    },
    {
      id: "river-read",
      title: "Question one: what can they have?",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "River [2d]. No club. You check, they bet $25 into $41. Go down the list one more time, and use both of the things you know.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "Where is each group now?",
            buckets: [
              { id: "betting", label: "Betting this $25" },
              { id: "checks", label: "Would check here" },
              { id: "gone", label: "Bet the turn" },
            ],
            items: [
              {
                id: "pairs",
                label: "J-J, T-T and Q-Q",
                hands: "JJ, TT, QQ",
                in: "betting",
                why: "You've checked twice. They've decided their pair's good.",
              },
              { id: "nine", label: "A-9 suited", hands: "A9s", in: "betting" },
              {
                id: "missed",
                label: "A-Q, A-J, A-T, suited Q-J and J-T",
                hands: "AQ, AJ, AT, QJs, JTs",
                in: "checks",
                why: "All of it missed, and you've seen what they do on a river when they miss.",
              },
              {
                id: "sevens",
                label: "7-7",
                hands: "77",
                in: "checks",
                why: "It would love a free showdown.",
              },
              { id: "kings", label: "A-K, K-Q, K-J, A-A", hands: "AK, KQ, KJ, AA", in: "gone" },
              { id: "sets", label: "9-9, 6-6", hands: "99, 66", in: "gone" },
            ],
            explain:
              "There are 21 combos in the betting pile, and they're nearly one hand: a pair bigger than yours and smaller than the king.\n\nLook at the pile in the middle, though. There are more than twice as many hands in it, your eight beats all of them, and against this person none of them are here.",
          },
        },
      ],
    },
    {
      id: "river-goal",
      title: "Question two: what do you want?",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "On the flop your eight wanted to get to the end cheaply. You're at the end. It costs $25 to turn the cards over.",
        },
        {
          kind: "question",
          question: {
            id: "calling",
            think: "goal",
            concepts: ["showdown-value"],
            kind: "choice",
            prompt: "What would a call be trying to do?",
            options: [
              {
                id: "catch",
                label: "Catch a hand that missed",
                verdict: "best",
                why: "That's the only thing an eight can beat here. So the call is worth as much as the chance that they've got one.",
              },
              {
                id: "best",
                label: "Win because an eight's a decent pair",
                verdict: "wrong",
                why: "Tens, jacks, queens and nines all beat it. No worse pair is betting $25.",
              },
              {
                id: "honest",
                label: "Keep them honest",
                verdict: "wrong",
                why: "They've been honest all night. You'd be paying $25 to hear it again.",
              },
            ],
            explain:
              "A call needs a job, the same as a bet does. This is the usual one on a river: you've got a hand that beats their misses and nothing else, so you're calling **against the misses**. If you can't say which misses are betting, you haven't got a reason to call.",
          },
        },
      ],
    },
    {
      id: "river-predict",
      title: "Question three: what happens if?",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "Now it's a sum. How many missed hands would have to be betting for your $25 to be worth it?",
        },
        {
          kind: "math",
          title: "How many misses does a call need?",
          lines: [
            {
              say: "You need to win",
              sum: "25 / (41 + 25 + 25)",
              is: 27,
              unit: "%",
            },
            { say: "Pairs that beat you: T-T, J-J, Q-Q, A-9 suited", sum: "18 + 3", is: 21 },
            { say: "Say eight missed hands bet as well", sum: "8 / (21 + 8)", is: 28, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Eight will do it. There are 44 missed hands in that middle pile, so if this person bet even one in five of them, you'd call and be right.\n\nThat's how thin it is, and it's why you listen when people show you things. Anyone at the table can see that A-Q missed. You also know what **they** do with it. Four checks out of four isn't proof, but it makes one in five look high.",
        },
        {
          kind: "compare",
          head: ["You", "Their 21 pairs", "You end up"],
          rows: [
            ["Fold", "Win $66 without a fuss", "Down nothing more"],
            ["Call $25", "Turn over and win", "Down $25, nearly always"],
            ["Raise to $75", "Grumble and call, often", "Down $75, often"],
            ["Raise to $150", "Might really fold", "Risking $150 to win $66"],
          ],
          note: "That last one is a real play against the right person. It has to work about seven times in ten, so you'd want to have seen them fold a pair they liked. We'll come back to this hand and that raise in **When They Bet**.",
        },
      ],
    },
    {
      id: "river-choose",
      title: "Question four",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["showdown-value"],
            kind: "act",
            prompt: "$25 to call, $66 in the middle. So what's your play?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The hands you beat are the ones that check.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Four checked misses isn't never, and you only need one in five to be bluffs. With this person you'll mostly be shown jacks.",
              },
              {
                id: "raise",
                act: "raise",
                to: 75,
                verdict: "wrong",
                why: "Jacks can find another $50. You'd need a much scarier number, and a better reason to think it works.",
              },
            ],
            explain:
              "It's a small bet and a decent pair, and calling feels like the natural thing. Against most people it would even be right. You're folding because of four hands they showed down, most of them while you weren't in the pot.",
          },
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Checked the king, so nothing big. Bet the river, so not a miss, not with this one. Tens, jacks, queens, a nine.",
            },
            { think: "goal", text: "My eight only beats misses. I'd be calling to catch one." },
            {
              think: "predict",
              text: "Call and they show me a bigger pair. Fold and it costs nothing.",
            },
            {
              think: "choose",
              text: "Fold. If they start turning over misses they bet, one in five is all it takes, and then I call.",
            },
          ],
        },
        {
          kind: "text",
          text: "Read it at the speed you'd think it. Ten seconds, maybe less, and most of it was done before the river came.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Now watch it turn round",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "a8",
            title: "Ace-eight on the river",
            start: {
              table: { spot: aceEight },
              question: {
                id: "props",
                think: "predict",
                concepts: ["bluff"],
                kind: "choice",
                prompt:
                  "You're folding to the rec's $25. Which one of these, if you learned it now, should make you call?",
                options: [
                  {
                    id: "stuck",
                    label: "They're down $200 tonight",
                    verdict: "wrong",
                    why: "It might make them bet more. It might make them careful. You'd want to see which.",
                  },
                  {
                    id: "shown-miss",
                    label:
                      "The last five times it was checked to them on a river, they bet two misses",
                    verdict: "best",
                    why: "You need them to bet about one miss in five. Two in five covers it twice.",
                  },
                  {
                    id: "kicker",
                    label: "Your ace beats any other eight's kicker",
                    verdict: "wrong",
                    why: "It does, and no other eight is betting.",
                  },
                ],
                explain: "Everything rests on the misses. So let's change who's holding them.",
              },
            },
            twists: [
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Same cards, same bets. The raiser's now a {reg}. They bet nearly every river that's checked to them, and two of the three they've shown tonight were nothing.",
                table: { spot: aceEightReg },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg"],
                  kind: "act",
                  prompt: "$25 to call, $66 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Jacks still beat you. They've got company now, and you only need one time in four.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Ace-jack, queen-jack and jack-ten are all in there, and you've watched hands like that do it.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 75,
                      verdict: "wrong",
                      why: "It folds the misses, and they're what you were going to win with.",
                    },
                  ],
                  explain:
                    "You checked twice, and a reg reads that as an invitation. Their list has the same tens and jacks on it, plus a good helping of the 44 that missed. You need eight of them. You'll be shown jacks a fair amount. At this price that's fine.",
                },
                shift:
                  "You lose to all the same hands. What moved is A-J and Q-J: they checked against you a minute ago, and now they're betting.",
              },
              {
                id: "ten",
                changes: "size",
                from: "start",
                say: "Back to the rec, who checks their misses. They bet $10 into the $41, not $25.",
                table: { spot: aceEightTen },
                question: {
                  id: "ten",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "range"],
                  kind: "act",
                  prompt: "$10 to call, $51 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need to be right one time in six, and nobody who's sure bets $10.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "They've bet $10 twice tonight with a small pair. Sevens would do just the same.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 60,
                      verdict: "wrong",
                      why: "Sevens fold and jacks don't. That's the wrong way round.",
                    },
                  ],
                  explain:
                    "$25 is what they bet when they think they're ahead. $10 is what they bet when they hope so. Even if every one of the 21 bigger pairs bet $10, the six ways to have sevens would get you there, and you've seen fives and sixes do it. Without that you'd be guessing, and a fold would be no crime. When a person's size changes with how they feel about their hand, that's a {bet-sizing-tell|sizing tell}, and most recs have one.",
                },
                shift:
                  "Two things helped. The smaller bet let weaker pairs onto the list, and it dropped the price from one in four to one in six.",
              },
              {
                id: "king-nine",
                changes: "cards",
                from: "start",
                say: "The rec's $25 again. This time you've got [Ks 9s], and that king made you two pair.",
                table: { spot: kingNine },
                question: {
                  id: "king-nine",
                  think: "choose",
                  concepts: ["value-bet", "range"],
                  kind: "act",
                  prompt: "$25 to call, $66 in the middle.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd win $66. There's another $40 sitting in front of somebody who'd pay it.",
                    },
                    {
                      id: "small",
                      act: "raise",
                      to: 65,
                      verdict: "best",
                      why: "Tens, jacks and queens can call $40 more, and they've got a pair they like.",
                    },
                    {
                      id: "big",
                      act: "raise",
                      to: 200,
                      verdict: "wrong",
                      why: "Jacks look at that, look at the king, and give up.",
                    },
                  ],
                  explain:
                    "It's the same read: a pair bigger than an eight, smaller than a king. A minute ago you wanted nothing to do with those hands. Now they're all behind you, and the job is to pick a number they'll say yes to.",
                },
                shift:
                  "Their list didn't change by a single hand you care about. Your second answer did, and it took the other two with it.",
              },
            ],
            lesson:
              "Fold, call, call, raise, all on the same river. Each time one of the questions got a new answer, and you could follow it down to the play. If you can do that, you can work out hands nobody's shown you.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“It's only $25”",
          text: "Small calls don't feel like decisions, so people skip the thinking. Four of those in an evening is a hundred dollars. Do the ten seconds anyway. Often the answer's still call.",
        },
      ],
    },
  ],
  takeaways: [
    "Facing a bet with a middling pair, ask what they do with the hands that missed.",
    "A check tells you things too. Big hands that would have bet are off the list.",
    "The hands people show you when you're not in the pot are what you'll be using later.",
    "When you change your mind, know which of the four answers changed.",
  ],
  drills: [
    {
      id: "no-check-this-time",
      table: { spot: betTwice },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt:
            "Same ace-eight, same rec, but it's the [Kd], and this time they bet it: $30 into $41. What's different about their list?",
          options: [
            {
              id: "top-still",
              label: "The big hands are still on it",
              verdict: "best",
              why: "The check was what took them off. There wasn't one.",
            },
            {
              id: "weaker",
              label: "It's weaker. They're scared of the king",
              verdict: "wrong",
              why: "Scared people check. That was the other version.",
            },
            {
              id: "same",
              label: "Nothing. It's the same person",
              verdict: "wrong",
              why: "Same person, new action, new list.",
            },
          ],
          explain: "A-K, K-Q, aces, sets. Everything you'd crossed off is back.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "$30 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Bets big hands on every street, and here's another street.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "An eight, no draw, first to act, and another bet on the way.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "A-K has just got there. It isn't leaving for $60 more.",
            },
          ],
          explain:
            "Three seconds, no drama. If it had been the king of clubs you'd call: nine clubs to the best flush changes the sum. It doesn't change the read.",
        },
      ],
    },
    {
      id: "how-many-misses",
      tags: { level: 3 },
      questions: [
        {
          id: "count",
          think: "predict",
          concepts: ["combo"],
          kind: "number",
          prompt:
            "Tens on a queen-high board. The reg bets $50 into $50 on the river, and you make it 24 hands that beat you: queens, and a couple of sets. How many missed draws have to be betting for a call to break even?",
          hint: "It's $50 to win $100, so you need to win one time in three.",
          answer: 12,
          within: 2,
          unit: "combos",
          explain:
            "One in three means one miss for every two hands that beat you, so twelve. For a pot-sized bet it's always half as many bluffs as good hands. That one's worth remembering.",
        },
        {
          id: "are-there",
          think: "read",
          concepts: ["range", "combo"],
          kind: "choice",
          prompt:
            "The board was [Qs 8c 6h 3d], then the [2s]. Suited J-9, J-T, 9-7, T-7 and 7-5 all missed, and so did T-9: 24 hands. You've seen this reg bet the pot on six rivers. Three of them were missed draws. What does that do for you?",
          options: [
            {
              id: "enough",
              label: "Half of them betting is enough, and that's believable",
              verdict: "best",
              why: "Twelve out of twenty-four. Half his pot-size bets have been misses, and you only need a third.",
            },
            {
              id: "sure",
              label: "They're bluffing. They always do this",
              verdict: "wrong",
              why: "Three times in six isn't always. You don't need always, either.",
            },
            {
              id: "nothing",
              label: "Nothing. Queens still beat you",
              verdict: "wrong",
              why: "They do, twice for every time they don't, and that's the price you're getting.",
            },
          ],
          explain:
            "Notice the order. First how many you need, then how many there are, then whether this person bets them. Most arguments about river calls are people doing only the last one. And the last one takes more than a single bluff you remember. One tells you he can. Three in six starts to tell you how often.",
        },
      ],
    },
    {
      id: "nines-start-to-finish",
      table: { spot: ninesNit },
      tags: { level: 3, players: ["nit"], position: "in", pot: "single", depth: "normal" },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["range", "nit"],
          kind: "act",
          at: { street: "flop", acts: 1 },
          prompt:
            "The nit raised, you called with nines, and they bet $15 into $27. They bet most flops once.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Safe, and close. A lot of what they raise with does beat you here.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "A-K and A-J bet this once too. The next card is when they tell you.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "wrong",
              why: "You'd find out for $60 what the turn will tell you for free.",
            },
          ],
          explain:
            "You're behind the queens and big pairs and ahead of the ace-highs. One small call is all right, as long as you know why you're making it: to see whether they bet again.",
        },
        {
          id: "check",
          think: "read",
          concepts: ["range", "nit"],
          kind: "pick",
          at: { street: "turn", acts: 1 },
          prompt: "The turn's the [5d], and they check. What got a lot less likely?",
          options: [
            {
              id: "ace-queen",
              label: "A-Q",
              right: true,
              why: "It keeps betting. You've seen it.",
            },
            { id: "kings", label: "K-K and A-A", right: true },
            { id: "jacks", label: "J-J and T-T", right: false, why: "This is just what they do." },
            { id: "ace-king", label: "A-K", right: false, why: "It had its one shot." },
          ],
          explain:
            "What's left is jacks, tens, eights and big cards that missed. Two of those are beating you and hating the queen as much as you do.",
        },
        {
          id: "turn",
          think: "goal",
          concepts: ["bluff", "equity-denial"],
          kind: "act",
          at: { street: "turn", acts: 1 },
          prompt:
            "$57 in the middle. This person folded jacks face up on a queen-high board earlier.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You'll win some of these at the end. You'll also be shown tens and jacks that would have gone.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$14 is a price jacks can live with. They'd have to be made uncomfortable.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "Jacks and tens fold, and they were beating you. A-K folds, and it had six cards to hit.",
            },
          ],
          explain:
            "Lesson three told you to check tens on queen-high. This is a middling pair on queen-high and you're betting it. There, nothing better folded. Here, twelve better hands do, and you've watched this person do it. It's the same test with a different answer.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "They called the $40 and check the [2h]. $137 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "The hands you were moving have left. What stayed has a queen in it.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "wrong",
              why: "They've put $40 in with a hand they were unsure about. They'll put in the rest to find out.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It might even work. You'd be risking $133 on a nit folding top pair after they decided not to.",
            },
          ],
          explain:
            "The call answered your question. When the hands you wanted gone don't go, the plan's over, and the cheapest thing you can do is say so.",
        },
      ],
    },
    {
      id: "in-your-seat",
      table: { spot: yourJacks },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "belief",
          think: "read",
          concepts: ["nit", "range"],
          kind: "choice",
          prompt:
            "Now you're the one with jacks. You bet $25, and the nit in the big blind makes it $110. What would you have to believe to call?",
          options: [
            {
              id: "jacks-strong",
              label: "That jacks are near the top of what you can have here",
              verdict: "wrong",
              why: "They might be. The nit doesn't need to know that to have a set.",
            },
            {
              id: "can-bluff",
              label: "That this nit raises rivers with nothing, one time in three",
              verdict: "best",
              why: "$85 to win $176. That's what it costs to be curious.",
            },
            {
              id: "pushed",
              label: "That you can't let people push you off hands",
              verdict: "wrong",
              why: "You can, you know. Quite cheaply.",
            },
          ],
          explain:
            "They haven't raised a river since you've known them. One time in three is a lot to ask of someone whose number so far is nought.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "$85 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A set that waited, or ten-seven. Off you go.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd be paying to find out something you've been told for free.",
            },
          ],
          explain:
            "Your $25 was a good bet with a good hand. It found the wrong end of their list. That happens, and it costs $25 when you let it go.",
        },
      ],
    },
    {
      id: "which-fact",
      tags: { level: 2 },
      questions: [
        {
          id: "flips-it",
          think: "predict",
          concepts: ["bluff", "slowplay"],
          kind: "choice",
          prompt:
            "Ace-eight again, the turn checked through, and the rec bets $25 on the river. The person next to you leans over with one piece of news. Which helps you most?",
          options: [
            {
              id: "winning",
              label: "“They're up three hundred tonight.”",
              verdict: "wrong",
              why: "People who are ahead play all sorts of ways. It doesn't say what they do with A-Q.",
            },
            {
              id: "slowplay",
              label: "“They checked a set on the turn last week.”",
              verdict: "wrong",
              why: "Good to know, and it only makes your fold easier. You were already folding.",
            },
            {
              id: "missed",
              label: "“They always have a go at a pot nobody wants.”",
              verdict: "best",
              why: "That puts the misses back in, and the misses are the whole question.",
            },
          ],
          explain:
            "All three are about the other person, which is a good start. Only one of them is about the hands you beat. A fact is worth having when it could change what you do.",
        },
      ],
    },
    {
      id: "whale-same-line",
      table: { spot: whaleBets },
      tags: {
        level: 2,
        players: ["whale"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "misses",
          think: "predict",
          concepts: ["whale", "range"],
          kind: "choice",
          prompt:
            "Middle pair again, and a turn that went check, check again. The {whale} bets $25 into $41. What do their missed hands do here?",
          options: [
            {
              id: "check",
              label: "Check, like the rec's did",
              verdict: "wrong",
              why: "That was the rec. This one turned over queen-high after betting a river.",
            },
            {
              id: "some-bet",
              label: "Plenty of them bet",
              verdict: "best",
              why: "Queen-jack, ace-jack, whatever they called it when they raised with it.",
            },
            {
              id: "none",
              label: "They haven't got any missed hands",
              verdict: "wrong",
              why: "They raise with half the deck. Most of it misses most boards.",
            },
          ],
          explain:
            "Same bet, same street, same kind of pair in your hand. The answer to this one question is the difference.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["whale", "showdown-value"],
          kind: "act",
          prompt: "$25 to call, $66 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You'll be shown a king or a ten more often than not. You need them not to have it about one time in four.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "They bet all sorts, and 27% isn't much to ask.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "The misses fold, and the person who called a river with ace-high calls with everything else.",
            },
          ],
          explain:
            "You'll lose this more than you win it. The $66 already out there pays for the ones you lose.",
        },
      ],
    },
    {
      id: "why-not-call",
      table: { spot: aceEight },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "goal",
          concepts: ["showdown-value", "range"],
          kind: "say",
          prompt:
            "A friend says: “I'd just call. It's only $25 and you've got a pair.” Explain, nicely, why you folded.",
          model:
            "Go through what bets $25. Tens, jacks, queens, a nine. An eight beats none of them. The hands it does beat missed, and I've seen this person check four of those tonight. So the $25 is gone nearly every time. If it were someone who bets their misses, I'd call with you.",
          points: [
            "You said what's betting, in groups",
            "You said where the hands you beat went",
            "You said what would make you call instead",
            "You were nice about it",
          ],
          explain:
            "“It's only $25” is about the money. “An eight beats nothing that bets” is about them. If you can explain the difference to a friend, you've got it.",
        },
      ],
    },
    {
      id: "ace-comes",
      tags: { level: 2, players: ["rec"], position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "qj",
        title: "Queen-jack, flop to river",
        start: {
          table: { spot: queenJackAce, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "goal",
            concepts: ["value-bet"],
            kind: "choice",
            prompt: "Top pair on [Jd 6c 3h]. The rec checks. You bet $14 so that…",
            options: [
              {
                id: "sixes",
                label: "…sixes, tens and J-T call",
                verdict: "best",
                why: "“Calls with any pair once or twice.”",
              },
              {
                id: "over",
                label: "…ace-king and king-queen fold",
                verdict: "wrong",
                why: "Nice when it happens. It isn't where the money comes from.",
              },
              {
                id: "info",
                label: "…you find out where you are",
                verdict: "wrong",
                why: "You're on the button with top pair. You're here.",
              },
            ],
            explain: "Plenty of worse pairs, and you've been told they call.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "They call. The turn is the [9h] and they check.",
            table: { spot: queenJackAce, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet"],
              kind: "act",
              prompt: "$49 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Safe. You'll miss a bet from the sixes and tens.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.65,
                  verdict: "best",
                  why: "“Once or twice.” This is twice.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$176 at a pair of sixes. They'll surprise you and fold.",
                },
              ],
              explain:
                "The nine gives J-9 two pair and T-8 an open-ender. The rest of the list is where you left it.",
            },
            shift: "One new card, one small worry, and the same worse pairs still paying.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "They call $30. The river is the [Ac], and they check.",
            table: { spot: queenJackAce },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "“Bets an ace the moment they have one.” $109 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "You're usually good, and very little that's worse can still call. Take the pot.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "J-T might pay $25. Everything else has used up its once or twice.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "wrong",
                  why: "Who's this for? Sixes were done, and the ace has finished off the tens.",
                },
              ],
              explain:
                "They checked, so it's probably not an ace, and you're probably ahead. Being ahead isn't enough. Somebody worse has to call, and this person calls twice.",
            },
            shift:
              "The check made you surer you're winning, and a bet is still worth less than it was. Winning the pot and winning another bet are two different questions.",
          },
        ],
        lesson:
          "Bet, bet, check. Nothing went wrong. The hands that would pay ran out one street before the board did.",
      },
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN, IN_100, OUT_100, tenEight } from "./spots";

const nitRiver = vary(tenEight, {
  id: "bet-or-check.ten-eight-river-nit",
  villains: {
    BB: { type: "nit", notes: "Folded a queen to a river bet earlier. Didn't look sorry." },
  },
});
const flushRiver = vary(tenEight, {
  id: "bet-or-check.ten-eight-two-pair-river",
  line: { river: { card: "8s", acts: "BB check" } },
});
const recRiver = vary(tenEight, {
  id: "bet-or-check.ten-eight-river-rec",
  villains: { BB: { type: "rec" } },
});
const raisedRiver = vary(tenEight, {
  id: "bet-or-check.ten-eight-river-raised",
  line: { river: { card: "Qd", acts: "BB check, BTN bet 155, BB raise 450" } },
});

const kingNine: Spot = {
  id: "bet-or-check.k9-three-streets",
  hero: "BTN",
  cards: "Ks 9s",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 8c 4h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "6d", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};
const kingNineNit = vary(kingNine, {
  id: "bet-or-check.k9-three-streets-nit",
  villains: { BB: { type: "nit" } },
});

const aceJackBad: Spot = {
  id: "bet-or-check.aj-bad-river",
  hero: "BTN",
  cards: "Ac Js",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8h 4c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 34, BB call" },
    river: { card: "Qh", acts: "BB check" },
  },
};
const aceJackGood = vary(aceJackBad, {
  id: "bet-or-check.aj-good-river",
  line: { river: { card: "3d", acts: "BB check" } },
});

const kingQueen: Spot = {
  id: "bet-or-check.kq-third-bet",
  hero: "BTN",
  cards: "Ks Qh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 9c 4h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 34, BB call" },
    river: { card: "6h", acts: "BB check" },
  },
};
const kingQueenRaised = vary(kingQueen, {
  id: "bet-or-check.kq-third-bet-raised",
  line: { river: { card: "6h", acts: "BB check, BTN bet 40, BB allin" } },
});

const eightsNoPay: Spot = {
  id: "bet-or-check.eights-bad-runout",
  hero: "BTN",
  cards: "8d 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 6s 3h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "6c", acts: "BB check, BTN check" },
    river: { card: "Ac", acts: "BB check" },
  },
};

const acesNit: Spot = {
  id: "bet-or-check.aces-nit-river",
  hero: "BTN",
  cards: "Ac Ad",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 7s 3c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Kh", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

const kingTenLead: Spot = {
  id: "bet-or-check.kt-thin-lead",
  hero: "CO",
  cards: "Kh Th",
  villains: {
    BTN: {
      type: "rec",
      notes:
        "Calls rivers with second pair. Two river raises so far: a set, and two pair. Checks behind when unsure.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 8s 4c", acts: "CO bet 15, BTN call" },
    turn: { card: "6s", acts: "CO bet 35, BTN call" },
    river: { card: "2h", acts: "CO bet 45, BTN allin" },
  },
};

export const LAST_BET: Lesson = {
  id: "bet-or-check.last-bet",
  title: "One more thin one",
  asks: "The river's checked to me. Is there any money left?",
  summary:
    "Find a worse hand this person calls with. Then check that enough of them call at your price.",
  teaches: ["thin-value"],
  steps: [
    {
      id: "river",
      title: "Second pair, and they check",
      table: { spot: tenEight },
      blocks: [
        {
          kind: "text",
          text: "Ten-eight again. You bet the flop, checked the turn, and the river is the [Qd]. Every draw missed. The station checks.\n\nYou've probably got the best hand. You could turn it over and take the $102, and nobody would say a word.",
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["thin-value", "value-target"],
            kind: "act",
            prompt: "$102 in the middle, $900 behind. Remember who this is.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You win $102. There was more.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "Sevens, nines and sixes call. They were going to call a good deal more than $50.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "best",
                why: "They paid $160 with fours tonight. Sevens on this board look like a good hand to them, and every draw missed.",
              },
            ],
            explain:
              "$155 with second pair. It looks reckless until you ask who calls it: sevens, nines, sixes, the odd five. Against this station you're ahead about three times in five when they call, and you've seen them pay $160 with fours.\n\nThe other half of it is the queens. Twice tonight a river made them a hand and they led it. If you hadn't seen that, there'd be twice as many queens in their check, and $50 would be the better bet.",
          },
        },
      ],
    },
    {
      id: "worse-hand",
      title: "Check one: is there a worse hand?",
      table: { spot: tenEight },
      blocks: [
        {
          kind: "text",
          text: "Start with what they **didn't** do. They didn't raise the flop, and they've checked a river that turned every queen into three of a kind. This person leads those. Each time, some of the good hands dropped out.",
        },
        {
          kind: "question",
          question: {
            id: "sort-river",
            think: "read",
            concepts: ["range", "value-target"],
            kind: "sort",
            prompt: "What can this station have now, and what will it do?",
            buckets: [
              { id: "pays", label: "Worse, and calls" },
              { id: "folds", label: "Worse, and folds" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              { id: "pockets", label: "9-9, 8-8 and 7-7", hands: "99, 88, 77", in: "pays" },
              { id: "sixes", label: "A-6, K-6 and 7-6", hands: "A6, K6, 76", in: "pays" },
              { id: "fives", label: "A-5 and 5-4", hands: "A5, 54", in: ["pays", "folds"] },
              {
                id: "missed",
                label: "9-7, 8-7 and other missed draws",
                hands: "97, 87, 43s",
                in: "folds",
                why: "Even this one lets go of nine-high.",
              },
              {
                id: "tens",
                label: "A-T, K-T and J-T",
                hands: "AT, KT, JT",
                in: "beats",
                why: "Same pair, better kicker. They'll call and you'll pay the toll.",
              },
              {
                id: "queens",
                label: "K-Q, Q-J and Q-9",
                hands: "KQ, QJ, Q9",
                in: "beats",
                why: "Three queens. This one usually leads them, so a third or so are still in here. They're real.",
              },
            ],
            explain:
              "51 worse hands call for sure. 24 tens beat you, and so do about eight of the queens. So there **are** worse hands, plenty of them, and some better ones too. That's what thin means: you're a favorite against what calls, not a lock. A river bet with no better hands calling is one you should have been making for years.",
          },
        },
      ],
    },
    {
      id: "this-person",
      title: "Check two: does this person call?",
      table: { spot: nitRiver },
      blocks: [
        {
          kind: "text",
          text: "This is the one that goes wrong. The worse hands can be sitting right there and still not pay you.\n\nHere's the same river with a {nit}. They have sevens as well. They also have a fold button and they know where it is.",
        },
        {
          kind: "compare",
          head: ["You bet, they call", "Station", "Nit"],
          rows: [
            ["Sevens and sixes", "Call", "Fold"],
            ["Better tens, queens", "Call", "Queens call"],
            ["You win when called", "About 3 in 5", "Hardly ever"],
          ],
          note: "For $155. The station's column is the sort you just did. People wobble, but not by enough to close that gap.",
        },
        {
          kind: "question",
          question: {
            id: "nit-move",
            think: "choose",
            concepts: ["thin-value", "nit"],
            kind: "act",
            prompt: "So, against the nit?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You win most of these at showdown. When you bet, you mostly win the times you'd have won anyway.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "wrong",
                why: "Small doesn't rescue it. Sevens still fold, and a queen calls with a straight face.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You've found the bet that only a queen calls.",
              },
            ],
            explain:
              "Being ahead of what they **have** isn't enough. You need to be ahead of what they **call with**. For the nit those are two very different lists.",
          },
        },
      ],
    },
    {
      id: "what-check-says",
      title: "What their check is made of",
      blocks: [
        {
          kind: "text",
          text: "You can hear the second answer before you bet, if you listen to how they got here.\n\nOn the river, most live players sort themselves out. Big hands bet, because they're finally allowed to be greedy. Missed draws bet small or give up. What **checks** is the bit in between: hands that would like to see yours, and would quite like not to pay much for it. Those are the hands you're betting at.",
        },
        {
          kind: "question",
          question: {
            id: "read-the-check",
            think: "read",
            concepts: ["showdown-value", "capped"],
            kind: "choice",
            prompt:
              "A rec calls the flop and the turn on [Kd 7s 2h], [5c]. The river's the [3d] and they check. What have they got most often?",
            options: [
              {
                id: "pair",
                label: "One pair they don't love: a weak king, a seven, eights",
                verdict: "best",
                why: "No draws on that board to miss, and a hand they loved would have bet or raised by now.",
              },
              {
                id: "missed",
                label: "A missed draw that's giving up",
                verdict: "wrong",
                why: "Missed what? Six-four and ace-four got there, and there wasn't much else to chase.",
              },
              {
                id: "trap",
                label: "A big hand hoping you'll bet for them",
                verdict: "wrong",
                why: "Some people do that. Most recs have spent the last hour showing you they don't.",
              },
            ],
            explain:
              "Two calls on a dry board, then a check: that's a pair waiting to be asked. On a wet board the same check is half missed draws, and there's less to collect.",
          },
        },
        {
          kind: "text",
          text: "Solvers bet rivers thinner than most people dare. They also get raised more, by other solvers, so they have to be careful in a way you mostly don't.",
        },
      ],
    },
    {
      id: "over-half",
      title: "More than half, when called",
      blocks: [
        {
          kind: "text",
          text: "Here's the bar. Forget the times they fold, since you'd have won those by checking. Look only at the times you're called. If you win more than half of those, the bet makes money. A raise you have to fold to goes in the losing pile with the better hands.",
        },
        {
          kind: "math",
          title: "A $50 river bet that gets called ten times",
          lines: [
            { say: "Worse calls six times", sum: "6 * 50", is: 300, unit: "$" },
            { say: "Better calls four times", sum: "4 * 50", is: 200, unit: "$" },
            { say: "So per call you make", sum: "(300 - 200) / 10", is: 10, unit: "$" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "bigger-bet",
            think: "predict",
            concepts: ["thin-value", "ev"],
            kind: "number",
            prompt:
              "Same six and four, but it's $150 and the same hands call. What do you make per call now?",
            hint: "Six wins of $150, four losses of $150, shared over ten calls.",
            answer: 30,
            within: 1,
            unit: "$",
            explain:
              "$900 won, $600 lost, over ten calls: $30. You were a 60% favorite both times, and the bigger bet made three times as much.\n\nThin is about how often you're good. It says nothing about how much to bet. That depends on whether the same hands call.",
          },
        },
        {
          kind: "text",
          text: "Losing four times in ten will feel like a mistake, since you'll remember those four. It's just what a good thin bet looks like from the inside.",
        },
      ],
    },
    {
      id: "what-if-raise",
      title: "“But what if they raise?”",
      table: { spot: raisedRiver },
      blocks: [
        {
          kind: "text",
          text: "This is what stops most people. They picture the bet, then the raise, then themselves staring at a stack, and they check to avoid the whole film.\n\nSo watch the film once. You bet $155. The station, who has called and checked all night, makes it $450.",
        },
        {
          kind: "question",
          question: {
            id: "raised",
            think: "choose",
            concepts: ["check-raise", "station"],
            kind: "act",
            prompt: "$295 more. Second pair.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Three queens or a full house. You knew what this meant before you bet.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Name the bluff. This person, check-raising a river with a missed draw? You'll be waiting a while.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "They didn't raise to fold.",
              },
            ],
            explain:
              "Somebody who calls and calls and then check-raises the river almost never has nothing. That's **good** news: you don't have to think. Decide “bet, and fold to a raise” before the chips go out, and the raise stops being a reason to check.\n\nIt's different against someone tricky who's been known to do it. There aren't many, and you'll know who they are.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The bet you never see yourself miss",
          text: "When a thin bet goes wrong, it happens in front of everyone. When you check and sevens would've paid $155, nothing happens. They muck, you stack $102, and you've lost money without noticing. If better hands never call your river bets, you're checking too many.",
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
            id: "river",
            title: "Ten-eight on the river",
            start: {
              table: { spot: tenEight },
              question: {
                id: "start",
                think: "choose",
                concepts: ["thin-value"],
                kind: "act",
                prompt: "[Qs 6s 5c], [Th], [Qd]. The station checks.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Two yeses, and more worse hands than better. No bet.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "fine",
                    why: "Two yeses, small bet.",
                  },
                  {
                    id: "big",
                    act: "bet",
                    size: 1.5,
                    verdict: "best",
                    why: "Worse hands are there, and this one pays.",
                  },
                ],
                explain:
                  "Worse hand in there? Yes. Does this person call with it? Very much so. Enough of them to outnumber the better tens and the odd queen? About three to two.",
              },
            },
            twists: [
              {
                id: "eight",
                changes: "board",
                from: "start",
                say: "The river's the [8s]. You've made two pair, and three spades are out there.",
                table: { spot: flushRiver },
                question: {
                  id: "eight",
                  think: "choose",
                  concepts: ["scare-card", "value-target"],
                  kind: "act",
                  prompt: "The flush got there, and so did nine-seven. They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "The card scared you more than it hurt you. King-queen and queen-jack are still in there, and still calling.",
                    },
                    {
                      id: "good",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "One pair of queens pays this happily, and there are far more queens than flushes.",
                    },
                    {
                      id: "huge",
                      act: "bet",
                      size: 1.5,
                      verdict: "fine",
                      why: "Against this person even that shows a profit. It's a lot of money to put into a board with a flush on it, though.",
                    },
                  ],
                  explain:
                    "This person leads a river that makes their hand, so most of the flushes and nine-sevens would have bet. One pair of queens checks and calls, and there are a lot of those. On the last river the queens beat you. Now you beat them.",
                },
                shift:
                  "Everything looks different: new hand, new board, flush out there. Ask the same two questions and you get the same two yeses. The payers used to be sevens. Now they're queens.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Back to the [Qd], and it's the nit.",
                table: { spot: nitRiver },
                question: {
                  id: "nit",
                  think: "predict",
                  concepts: ["thin-value", "nit"],
                  kind: "choice",
                  prompt: "Which of the two checks fails?",
                  options: [
                    {
                      id: "second",
                      label: "The second: worse hands are there and don't pay",
                      verdict: "best",
                      why: "Sevens, nines, small pairs. All there, all folding.",
                    },
                    {
                      id: "first",
                      label: "The first: a nit has no worse hands by now",
                      verdict: "wrong",
                      why: "They've got plenty. You're winning most of the showdowns.",
                    },
                    {
                      id: "neither",
                      label: "Neither. I'd bet, just smaller",
                      verdict: "wrong",
                      why: "Even at $30, most of what calls has you beaten.",
                    },
                  ],
                  explain: "Check, and win most of them. There's no size that makes a nit curious.",
                },
                shift:
                  "You're ahead of them nearly as often as you were of the station. What you lost is somebody who can't bear not knowing.",
              },
              {
                id: "rec",
                changes: "player",
                from: "start",
                say: "And now an ordinary rec.",
                table: { spot: recRiver },
                question: {
                  id: "rec",
                  think: "choose",
                  concepts: ["thin-value", "elastic"],
                  kind: "size",
                  prompt: "Somewhere between those two. How much?",
                  from: 0.2,
                  to: 2,
                  bands: [
                    {
                      upTo: 0.4,
                      verdict: "fine",
                      why: "They call. You could've had more.",
                    },
                    {
                      upTo: 1,
                      verdict: "best",
                      why: "Sevens and sixes grumble and pay. That's the number that makes them grumble.",
                    },
                    {
                      upTo: 1.5,
                      verdict: "fine",
                      why: "Fewer calls and more dollars each. Good against a curious one, and queens still pay in full.",
                    },
                    {
                      upTo: 2,
                      verdict: "wrong",
                      why: "Sixes finally let go. The people left have queens.",
                    },
                  ],
                  explain:
                    "The station's sevens didn't look at the number. The rec's do. Finding what they'll stand is what the next module's all about; here it's enough to know it's a real bet and not a token one.",
                },
                shift:
                  "The answer to both questions is still yes, so you still bet. The second yes got quieter, and the size came down with it.",
              },
            ],
            lesson:
              "Two questions find the bet: is there a worse hand, and does **this person** call with it? Then a count: do enough of them call at this price to pay for the better hands? Your own cards come into it once, to decide what counts as worse.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Two checks find the bet: a worse hand's in there, and this person calls with it.",
    "Then count. More worse than better among the calls at this price, with raises counted as better.",
    "Decide to fold to a raise before you bet. Then stop worrying about it.",
    "Thin is how often you're good. It isn't how much you bet.",
  ],
  drills: [
    {
      id: "kq-third",
      table: { spot: kingQueen },
      tags: { ...IN_100, level: 1, street: "river", players: ["rec"] },
      questions: [
        {
          id: "names",
          think: "read",
          concepts: ["value-target"],
          kind: "pick",
          prompt:
            "They called the flop and the turn on [Kd 9c 4h], [2s]. The river's the [6h] and they check. Which worse hands call once more?",
          options: [
            { id: "kj", label: "King-jack", right: true },
            { id: "a9", label: "Ace-nine", right: true },
            {
              id: "qj",
              label: "Queen-jack",
              right: false,
              why: "It was drawing to a ten. The ten didn't come and it's leaving.",
            },
            {
              id: "k9",
              label: "King-nine",
              right: false,
              why: "Calls, yes. Worse, no.",
            },
          ],
          explain: "Kings and nines. Two names is all you need.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet"],
          kind: "act",
          prompt: "$117 out there, $142 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They've said yes twice. Ask again.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.55,
              verdict: "best",
              why: "King-jack and king-ten can't help it, and a nine often can't either.",
            },
          ],
          explain:
            "This one isn't even thin. Top pair, good kicker, a quiet river, and somebody who calls.",
        },
      ],
    },
    {
      id: "k9-two-people",
      tags: { ...IN_100, level: 2, street: "river", players: ["station"] },
      questions: [],
      whatIf: {
        id: "k9",
        title: "Top pair, nine kicker, third street",
        start: {
          table: { spot: kingNine },
          question: {
            id: "station",
            think: "choose",
            concepts: ["thin-value", "station"],
            kind: "act",
            prompt: "[Kd 8c 4h], [6d], [2s]. The station's called twice and checks. $109.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Eights, sixes, fours, king-seven. You'd be declining money.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "You're ahead about two times in three when they call. That's a bet.",
              },
            ],
            explain:
              "King-jack and king-queen will show up sometimes and you'll feel silly. They're outnumbered.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Same cards, same line. The nit called twice.",
            table: { spot: kingNineNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "thin-value"],
              kind: "act",
              prompt: "They check the river.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "A nit who's called two streets on king-high has a king, and it isn't king-seven.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "wrong",
                  why: "Who's worse, still here, and calling? There's an empty chair where that name should be.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.65,
                  verdict: "wrong",
                  why: "You'd be paying ace-king and king-queen for the privilege.",
                },
              ],
              explain:
                "This time even the first check fails. Their second call told you they've got a better king most of the time. You may well be losing, so be glad it's free.",
            },
            shift:
              "Two calls from the station said “I have cards”. Two calls from the nit said “I have a good king”. Same line, different sentence.",
          },
        ],
        lesson: "A call tells you as much as the person who made it usually lets on.",
      },
    },
    {
      id: "aj-two-rivers",
      tags: { ...IN_100, level: 2, street: "river", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "aj",
        title: "Top pair, two rivers",
        start: {
          table: { spot: aceJackGood },
          question: {
            id: "good",
            think: "choose",
            concepts: ["thin-value"],
            kind: "act",
            prompt:
              "[Jh 8h 4c], [2s], and the river's the [3d]. They've called twice and check. $117.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "The hearts missed. The jacks and eights didn't go anywhere.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "Worse jacks, eights, nines and tens in the pocket. You beat nearly everything that calls.",
              },
            ],
            explain: "Quiet river, top pair, top kicker. Bet three of three.",
          },
        },
        twists: [
          {
            id: "bad",
            changes: "board",
            from: "start",
            say: "The river's the [Qh] instead.",
            table: { spot: aceJackBad },
            question: {
              id: "bad",
              think: "choose",
              concepts: ["scare-card", "showdown-value"],
              kind: "act",
              prompt: "They check again.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Hearts got there, queens got there, ten-nine got there. The worse jacks are too scared to pay.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.35,
                  verdict: "fine",
                  why: "A jack might pay $40. About half of what calls beats you, so it's work for no wages.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.65,
                  verdict: "wrong",
                  why: "Two times in three, what calls this has just passed you.",
                },
              ],
              explain:
                "Both checks got worse with one card. Fewer worse hands, and the ones that are left don't want to pay. Turn it over.",
            },
            shift:
              "Nothing about you or them moved. The card promoted the draws and silenced the pairs, and that's both halves of your sentence.",
          },
        ],
        lesson: "The third bet depends on the river more than on how good the first two felt.",
      },
    },
    {
      id: "four-in-ten",
      tags: { level: 1 },
      questions: [
        {
          id: "bar",
          think: "predict",
          concepts: ["thin-value", "ev"],
          kind: "choice",
          prompt:
            "You think you're ahead 80% of the time on this river. But when you bet and get called, you'd be ahead four times in ten. Do you bet?",
          options: [
            {
              id: "no",
              label: "No. The called hands are the ones that count",
              verdict: "best",
              why: "Lose six, win four. The folds don't make up for it, since you were winning those already.",
            },
            {
              id: "yes",
              label: "Yes. 80% is miles over half",
              verdict: "wrong",
              why: "That's how often you win if you check. Checking is an option, and it's a good one.",
            },
            {
              id: "small",
              label: "Yes, but small, since it's thin",
              verdict: "wrong",
              why: "Losing six of ten small bets is still losing. Smaller only helps if it brings in more worse hands.",
            },
          ],
          explain:
            "Two numbers live on every river: how often you're ahead, and how often you're ahead of a call. The bet only cares about the second.",
        },
      ],
    },
    {
      id: "kq-raised",
      table: { spot: kingQueenRaised },
      tags: { ...IN_100, level: 2, street: "river", players: ["rec"] },
      questions: [
        {
          id: "what-is-it",
          think: "read",
          concepts: ["check-raise", "population-read"],
          kind: "choice",
          prompt:
            "You bet $40 on the river with king-queen, and the rec who's called twice moves all in for $142. What is it?",
          options: [
            {
              id: "strong",
              label: "Two pair or better, and pleased about it",
              verdict: "best",
              why: "King-nine, king-six, a set they'd been enjoying. Passive, passive, passive, then everything.",
            },
            {
              id: "missed",
              label: "Queen-jack that's run out of ideas",
              verdict: "wrong",
              why: "The ideas people have with queen-jack are folding and betting small.",
            },
            {
              id: "jealous",
              label: "King-jack that thinks it's good",
              verdict: "wrong",
              why: "It thinks it's good enough to **call**. That's what you were hoping for.",
            },
          ],
          explain:
            "Three streets of calling and one check-raise. There are few bets in a live game that mean what they say as plainly as this.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher"],
          kind: "act",
          prompt: "$102 to call. The pot's $299.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need to be good one time in four and you're not close.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The price is lovely. That's what makes it expensive.",
            },
          ],
          explain:
            "Your bet was right. The fold is right. Those two things go together more often than people think.",
        },
      ],
    },
    {
      id: "lead-then-fold",
      table: { spot: kingTenLead },
      tags: { ...OUT_100, level: 3, street: "river", players: ["rec"] },
      questions: [
        {
          id: "first-to-act",
          at: { street: "river", acts: 0 },
          kind: "act",
          think: "choose",
          concepts: ["thin-value", "position"],
          prompt:
            "King-ten, first to act. They've called on [Kd 8s 4c] and again on the [6s]. The river's the [2h]. $123 in the middle, $140 behind.",
          hint: "If you check, what do their eights and nines do?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You'll get to showdown cheaply. But eights and pocket nines check behind, and the hands that bet are mostly the ones that beat you.",
            },
            {
              id: "thin",
              act: "bet",
              to: 45,
              verdict: "best",
              why: "Eights, nines and small kings pay $45. They'd never bet it for you.",
            },
            {
              id: "big",
              act: "allin",
              verdict: "wrong",
              why: "An eight folds at last. King-queen and better don't.",
            },
          ],
          explain:
            "About 40 worse hands can call a small one: any eight, pocket sevens, nines and tens, king-nine. Sixteen better kings call too, and a few two pairs raise. That's a bet.\n\nWhen you're last you can check and see their cards. Out here a check hands them the choice, and people take the free showdown with everything you wanted paid by.",
        },
        {
          id: "then-a-raise",
          kind: "act",
          think: "choose",
          concepts: ["thin-value", "pot-odds"],
          prompt: "You bet $45. They think for a second and move all in for $140. $95 more to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You've seen two river raises from them, and two pair was the weaker one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need to be good one time in four. King-queen calls, eights call. What's left to raise is ahead of you.",
            },
          ],
          explain:
            "Bet, then fold, with the same hand on the same street. It feels like changing your mind and it isn't. The $45 was for eights and nines, and this raise doesn't come from eights and nines.\n\nAgainst someone who raises rivers as a bluff, check instead of betting, and call.",
        },
      ],
    },
    {
      id: "eights-check",
      table: { spot: eightsNoPay },
      tags: { ...IN_100, level: 1, street: "river", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value"],
          kind: "act",
          prompt:
            "Eights on [Jd 6s 3h], [6c], [Ac]. They called the flop and it's been quiet since. $49.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Jacks, sixes, aces: three groups that call, and they all beat you.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.4,
              verdict: "wrong",
              why: "“Thin value” from whom? A three, perhaps. That's one name against three.",
            },
          ],
          explain:
            "Not every river has money left in it. Show your eights and see what happens. Sometimes that's all there is to it.",
        },
      ],
    },
    {
      id: "aces-nit-river",
      table: { spot: acesNit },
      tags: { ...IN_100, level: 3, street: "river", players: ["nit"] },
      questions: [
        {
          id: "who-calls",
          think: "predict",
          concepts: ["value-target", "nit"],
          kind: "sort",
          prompt:
            "Aces. The nit called [9d 7s 3c] and called again on the [Kh]. The river's the [2h]. If you bet, what does each hand do?",
          buckets: [
            { id: "pays", label: "Worse, and calls" },
            { id: "folds", label: "Worse, and folds" },
            { id: "beats", label: "Beats me" },
          ],
          items: [
            {
              id: "kings",
              label: "K-Q suited that peeled the flop",
              hands: "KQs",
              in: "pays",
              why: "The hand you want. King-queen offsuit and ace-king mostly weren't here to see that king.",
            },
            { id: "tens", label: "T-T and J-J", hands: "TT, JJ", in: "folds" },
            { id: "sets", label: "9-9, 7-7 and 3-3", hands: "99, 77, 33", in: "beats" },
          ],
          explain:
            "Tens and jacks have paid twice and had enough. Big cards had nothing on nine-seven-trey, so most of them left before the king came. What calls a third time is mostly sets.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value"],
          kind: "act",
          prompt: "$99 in the middle. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "A two-bet hand against this person, whatever it looked like before the flop.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "fine",
              why: "Jacks might look up $30 on a sentimental night. Fold if you're raised, however much it hurts.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "wrong",
              why: "It folds every hand you've been beating since the flop.",
            },
          ],
          explain:
            "Checking aces on the river feels like leaving something behind. Against a rec you would be. The nit has already paid what they're going to pay.",
        },
      ],
    },
    {
      id: "mistake",
      tags: { level: 2 },
      questions: [
        {
          id: "was-it",
          think: "goal",
          concepts: ["thin-value"],
          kind: "choice",
          prompt:
            "You bet second pair for value into a station. They call and turn over top pair. Your friend says “why would you bet that?” What do you say?",
          options: [
            {
              id: "names",
              label: "Who else calls? If it's mostly worse, I'd bet it again",
              verdict: "best",
              why: "One showdown is one of the four in ten. It doesn't tell you about the six.",
            },
            {
              id: "right",
              label: "You're right. I should've checked, I was beat",
              verdict: "wrong",
              why: "You were beat this time. That's a fact about this hand and not about the bet.",
            },
            {
              id: "smaller",
              label: "I should've bet less, in case",
              verdict: "wrong",
              why: "Then you'd win less from the sevens too. In case of what? You already know you lose some.",
            },
          ],
          explain:
            "If it happens again and again, revisit the list: maybe this person's calls are better than you thought. Once is just once.",
        },
      ],
    },
    {
      id: "size-k9",
      table: { spot: kingNine },
      tags: { ...IN_100, level: 2, street: "river", players: ["station"] },
      questions: [
        {
          id: "how-much",
          think: "choose",
          concepts: ["thin-value", "inelastic"],
          kind: "size",
          prompt:
            "King-nine, two calls from the station, a dead river. You're betting. Pick a number, not a feeling. $109 in the middle, $146 behind.",
          from: 0.15,
          to: 1.2,
          bands: [
            {
              upTo: 0.35,
              verdict: "fine",
              why: "Called, by the same people who'd have called $70.",
            },
            {
              upTo: 0.9,
              verdict: "best",
              why: "Eights, sixes and small kings all pay this, and this person doesn't read the label.",
            },
            {
              upTo: 1.2,
              verdict: "fine",
              why: "Nearly all of your stack with top pair, weak kicker. They still call too much, so it isn't mad. A few sixes might finally stop.",
            },
          ],
          explain:
            "“It's only a thin one, so I'll bet small” is about how **you** feel. They're not nervous. Bet what they'd call.",
        },
      ],
    },
    {
      id: "which-check",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-checks",
          think: "read",
          concepts: ["showdown-value", "capped"],
          kind: "sort",
          prompt: "They check the river. Which checks mean “I'll call”, and which mean “I'm done”?",
          buckets: [
            { id: "call", label: "Hoping to call" },
            { id: "done", label: "Done" },
          ],
          items: [
            {
              id: "station",
              label: "A station who called twice, and the draws missed",
              in: "call",
            },
            {
              id: "rec-draw",
              label: "A rec who called fast twice on two hearts. No heart came",
              in: "done",
              why: "That was the draw talking.",
            },
            {
              id: "rec-dry",
              label: "A rec who called twice on [Kd 7s 2h], [5c], [3d]",
              in: "call",
              why: "There were no draws. They've got a pair, and they're waiting to be asked.",
            },
            {
              id: "passer",
              label: "Someone who's checked all three streets with nobody betting",
              in: "done",
            },
          ],
          explain:
            "Ask what the calls were made of. Calls on a dry board are pairs. Calls on a wet one are pairs and draws, and the river tells you which ones are left.",
        },
      ],
    },
    {
      id: "say-river",
      table: { spot: tenEight },
      tags: { ...IN, level: 2, street: "river", players: ["station"] },
      questions: [
        {
          id: "say-bet",
          think: "goal",
          concepts: ["thin-value"],
          kind: "say",
          prompt:
            "You're about to bet $155 with second pair. Say the two checks out loud, and what you'll do if they raise.",
          model:
            "Is there a worse hand? Yes: sevens, nines, any six. They lead most of their queens on a river like this. Does this person call with it? They paid $160 with fours an hour ago, so yes. Enough of them? About 50 against 30-odd that beat me. If they raise, they've got a queen or better and I fold.",
          points: [
            "Two or more worse hands by name",
            "Something this person has done, for why they'd call",
            "You admitted what beats you, and there's less of it",
            "Fold to a raise, decided now",
          ],
          explain: "Ten seconds, out loud if you like. Then bet it like you mean it.",
        },
      ],
    },
  ],
};

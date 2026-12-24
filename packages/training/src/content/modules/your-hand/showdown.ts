import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { eightsOnKing } from "./spots";

/*
 * The river count: J-T is 12 combos and A-2 is 6, against 16 of Q-T plus the busted spades. Six
 * misses in every 24 bets is the 25% the $20 asks for. An ordinary rec is about there, so a call is
 * best and a fold is fine; the last twist adds the read that makes it easy.
 */

const onTurn = { street: "turn", acts: 1 } as const;

const aceSeven: Spot = {
  id: "your-hand.ace-seven-high",
  stack: 300,
  hero: "BTN",
  cards: "Ah 7h",
  villains: {
    BB: {
      type: "rec",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 2c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "4d", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 20" },
  },
};
const aceSevenBig = vary(aceSeven, {
  id: "your-hand.ace-seven-high-big",
  line: { river: { card: "2d", acts: "BB bet 55" } },
});
const aceSevenStation = vary(aceSeven, {
  id: "your-hand.ace-seven-high-station",
  villains: { BB: { type: "station" } },
});
const aceSevenSeen = vary(aceSeven, {
  id: "your-hand.ace-seven-high-seen",
  villains: {
    BB: { notes: "Showed queen-high after a bet like this last week. And the week before." },
  },
});
const fivesInstead = vary(aceSeven, { id: "your-hand.fives-high-river", cards: "5h 5c" });

const eightSevenBlind: Spot = {
  id: "your-hand.eight-seven-blind",
  hero: "BB",
  cards: "8h 7h",
  villains: {
    CO: {
      type: "rec",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ks 8d 3c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "5s", acts: "BB check, CO bet 30" },
  },
};

const queenJackGrows: Spot = {
  id: "your-hand.queen-jack-three-bets",
  stack: 300,
  hero: "BB",
  cards: "Qh Jh",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Kd Qs 6c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "3h", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "8d", acts: "BB check, BTN bet 120" },
  },
};
const queenJackManiac = vary(queenJackGrows, {
  id: "your-hand.queen-jack-three-bets-maniac",
  villains: {
    BTN: {
      type: "maniac",
      tendencies: ["barrels-too-much"],
      notes: "Three bets and jack-high, twice since you sat down.",
    },
  },
});

const aceKingMiss: Spot = {
  id: "your-hand.ace-king-miss",
  stack: 300,
  hero: "BTN",
  cards: "Ac Kd",
  villains: { BB: { type: "station", notes: "Has called every flop bet you've made tonight." } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Td 7s 4h", acts: "BB check" } },
};

const flushRiver: Spot = {
  id: "your-hand.eights-flush-river",
  hero: "BTN",
  cards: "8d 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 2c", acts: "BB check, BTN check" },
    turn: { card: "4d", acts: "BB check, BTN check" },
    river: { card: "Ts", acts: "BB bet 16" },
  },
};

const tenNineRiver: Spot = {
  id: "your-hand.ten-nine-river",
  hero: "BTN",
  cards: "Ts 9s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh Tc 4d", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB check, BTN bet 12, BB call" },
    river: { card: "4c", acts: "BB check" },
  },
};

const eightsNit = vary(eightsOnKing, {
  id: "your-hand.eights-king-high-nit",
  villains: { BB: { type: "nit" } },
});
const eightsStation = vary(eightsOnKing, {
  id: "your-hand.eights-king-high-station",
  villains: { BB: { type: "station" } },
});

export const showdown: Lesson = {
  id: "your-hand.showdown",
  title: "Get me to the end cheaply",
  asks: "I might be winning. I can't stand a big bet. What now?",
  summary: "Check, call the bets that make sense, and don't bet out of nerves.",
  teaches: ["bluff-catcher", "pot-control", "showdown-value"],
  needs: ["your-hand.six-jobs"],
  steps: [
    {
      id: "ace-high-turn",
      title: "Ace-high, and he's still here",
      table: { spot: aceSeven, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "You raised [Ah 7h] on the button, a rec called, and you bet $10 at [Js 9s 2c] with nothing in particular. He called. The turn is a red four, and he checks to you again.",
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["showdown-value", "pot-control"],
            kind: "act",
            prompt: "$41 in the middle. You've got ace-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You're ahead of his draws and his king-highs, and looking at a card is free. Nothing else about this hand wants attention.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "Jacks call, nines call, spades call, queen-ten calls. A few king-highs fold, and you were beating king-high.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Now nines might think about it. This man's thinking usually ends in a call, and you've put in $40 to find out.",
              },
            ],
            explain:
              "Ace-high isn't good, but it isn't nothing. It beats nearly everything of his that hasn't got a pair yet. You'd like to turn the cards over without another dollar going in, and checking is a step in that direction.",
          },
        },
      ],
    },
    {
      id: "most-of-your-hands",
      title: "This is most of your hands",
      table: { spot: aceSeven, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Two unpaired cards miss the flop about two times in three. Most of the rest make one modest pair. So the everyday poker hand isn't the set or the nut flush draw. It's ace-high, or eights under a king, or a pair with a kicker you don't want to talk about.\n\nThose hands have {showdown-value}: turn them over and they win a decent share. And they fall apart in a big pot, where the hands you were beating have all gone home.",
        },
        {
          kind: "text",
          text: "So the job is to get to the end for a fair price. Free is lovely, cheap is fine, and expensive is somebody else's idea. Keeping the pot the size your hand deserves is called {pot-control}.\n\nIt's easy to say. The trouble is that these hands make people nervous, and nervous people bet.",
        },
      ],
    },
    {
      id: "nervous-bet",
      title: "What a nervous bet does",
      table: { spot: aceSeven, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "“I'll bet, to charge the draws.” “I'll bet, so I don't have to decide on the river.” Fine. Say you bet $25. Go through what he called the flop with.",
        },
        {
          kind: "question",
          question: {
            id: "sort-nervous",
            think: "predict",
            concepts: ["showdown-value", "value-target"],
            kind: "sort",
            prompt: "What does each group do about $25?",
            buckets: [
              { id: "folds-worse", label: "Folds, and you were beating it" },
              { id: "calls-draw", label: "Calls, drawing to beat you" },
              { id: "calls-better", label: "Calls, already beating you" },
            ],
            items: [
              {
                id: "jacks",
                label: "K-J, Q-J, J-T, J-8 suited",
                hands: "KJ, QJ, JT, J8s",
                in: "calls-better",
              },
              {
                id: "nines",
                label: "A-9, T-9, K-9 and Q-9 suited",
                hands: "A9, T9, K9s, Q9s",
                in: "calls-better",
              },
              {
                id: "straight-draws",
                label: "Q-T, K-T, T-8 suited",
                hands: "QT, KT, T8s",
                in: "calls-draw",
                why: "Between four and eight cards for a straight, and some have spades as well.",
              },
              {
                id: "flush-draws",
                label: "Spades like [As 5s] and [8s 7s]",
                hands: "As5s, As6s, As3s, Ks8s, Ks7s, Ks6s, 8s7s, 7s6s, 6s5s",
                in: "calls-draw",
              },
              {
                id: "leftovers",
                label: "K-Q and Q-8 suited",
                hands: "KQ, Q8s",
                in: ["folds-worse", "calls-draw"],
                why: "A {gutshot} and high hopes. Some stay for one more. The ones that leave were losing to you.",
              },
            ],
            explain:
              "The draws aren't folding, so they aren't being pushed out. They're being offered a bigger pot, which you'll have to defend with ace-high on any river. You chased off the hands you beat and bought a bigger pot with everyone else.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The nervous bet",
          text: "It folds what you beat and gets called by what beats you. If your reason for betting is about how **you** feel (“so I know where I am”, “so I don't have to decide later”), it's probably this one. Name a better hand that folds or a worse hand that calls. No name, no bet.\n\nYou've met it before, with tens on a queen-high flop. It wears a different hand every time.",
        },
      ],
    },
    {
      id: "two-routes",
      title: "Cheap from the front, cheap from the back",
      table: { spot: eightSevenBlind, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "In position it's simple. He checks, you check, and you've seen a card for nothing.\n\nWhen you act first you don't get to decide that. Here you've got [8h 7h] in the big blind on [Ks 8d 3c]. You check, he bets $12. The cheap way to the end is to **check and call one ordinary bet**, then check again and see if he means it.",
        },
        {
          kind: "compare",
          head: ["He bets…", "Second pair beats"],
          rows: [
            ["the flop", "About four in ten of what he has"],
            ["the flop and the turn", "Hardly any of it"],
          ],
          note: "A rec who raised from the cutoff and bets most flops, on a quiet turn.",
        },
        {
          kind: "text",
          text: "Look at that drop. One bet after raising is a habit. Two bets is a hand. So calling the first and folding to the second isn't weak or wishy-washy: you paid $12 for the four in ten, and you got off when it went away.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Call one, believe two",
          text: "Against most people, most nights, that's the whole plan for a middling pair when you're out of position. The exceptions are the ones who keep firing with nothing, and you'll know them when you meet them.",
        },
      ],
    },
    {
      id: "river-fifty",
      title: "The river, and he bets $20",
      table: { spot: aceSeven },
      blocks: [
        {
          kind: "text",
          text: "Back to ace-seven. You checked the turn, the river pairs the deuce, and he bets $20 into $41.\n\nYou showed him weakness on the turn. So before you fold ace-high in disgust, ask who makes **this** bet.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets-fifty",
            think: "read",
            concepts: ["bluff-catcher", "range"],
            kind: "pick",
            prompt: "Which of these does a rec bet for half the pot here?",
            options: [
              {
                id: "queen-ten",
                label: "[Qd Th], which missed",
                right: true,
                why: "Nothing else to do with it. You looked like you'd quit.",
              },
              { id: "spades", label: "[Ks 8s], which missed", right: true },
              {
                id: "jack-ten",
                label: "[Jd Tc]",
                right: true,
                why: "He thinks it's good now that you've checked, and he's hopeful, not confident.",
              },
              {
                id: "ace-deuce",
                label: "[Ac 2h]",
                right: true,
                why: "It just got there. This is the one that hurts.",
              },
              {
                id: "set",
                label: "[9d 9h]",
                right: false,
                why: "Once in a while. He'd usually have raised the flop, and with a full house on the river he'd ask for more than half.",
              },
            ],
            explain:
              "Half the pot is what hope costs. Missed draws bet it, middling jacks bet it, trip deuces bet it.\n\nWhat you can't see is how many of each. Say all twelve jack-tens and all six ace-deuces bet. Then you need six misses betting alongside them to be good one time in four. He has 16 queen-tens and a handful of busted spades to find those six from.",
          },
        },
        {
          kind: "math",
          title: "What your call needs",
          lines: [
            { say: "You pay $20 to play for", sum: "41 + 20 + 20", is: 81, unit: "$" },
            { say: "So you need to be good", sum: "20 / 81", is: 25, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["bluff-catcher", "pot-odds"],
            kind: "act",
            prompt: "So?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Close, and fine if this man only bets rivers when he likes his hand. But one time in four is all you need.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You'll lose plenty of these and still make money on it. One in four is the bar.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "The missed draws fold and the deuces don't. You've turned a hand that catches bluffs into one that never gets a good call.",
              },
            ],
            explain:
              "Ace-high here is a {bluff-catcher}: it beats his bluffs and loses to anything he'd bet for value. Whether it's pretty doesn't come into it. You're calling because of how often this bet, after that turn, is a miss.\n\nYou don't know this man well enough to be sure of the six. Most recs with queen-ten, looking at somebody who's given up, will have a go now and then, and now and then is all it takes. One night of watching him would settle it either way.",
          },
        },
      ],
    },
    {
      id: "when-to-fold",
      title: "When you let it go",
      table: { spot: aceSevenBig },
      blocks: [
        {
          kind: "text",
          text: "Same cards, same river. He bets $55 instead.\n\nThat isn't what hope costs. Recs find big bets when they've got big hands, and here it's a deuce, a slow-played set, a full house. At that price you'd need to be good 36% of the time, and most people don't fire $55 with a miss nearly that often.",
        },
        {
          kind: "question",
          question: {
            id: "sort-rivers",
            think: "choose",
            concepts: ["bluff-catcher", "scare-card"],
            kind: "sort",
            prompt:
              "You hold a hand that only wants a cheap showdown, against an ordinary rec. Where do you call, and where do you let go?",
            buckets: [
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              {
                id: "half-after-check",
                label: "Turn checked through, draws missed, he bets half the pot",
                in: "call",
              },
              {
                id: "small-after-check",
                label: "Turn checked through, draws missed, he bets a quarter of the pot",
                in: "call",
              },
              {
                id: "big",
                label: "Turn checked through, draws missed, he bets a good bit more than the pot",
                in: "fold",
              },
              {
                id: "third-barrel",
                label: "He's bet the flop, the turn and now the river",
                in: "fold",
                why: "You called one and then another. There aren't many hands left that you beat.",
              },
              {
                id: "flush-came",
                label: "Turn checked through, the third spade comes, he bets half the pot",
                in: "fold",
                why: "You were hoping he'd missed. He didn't.",
              },
              { id: "raise", label: "You bet, he {check-raise|check-raises}", in: "fold" },
            ],
            explain:
              "Three warnings: the pot's been growing, the bet's big, or the card just finished the draw you were hoping he had. With none of them, call, unless he's somebody who never bets a miss. With one of them, usually fold. With two, go and get a coffee.",
          },
        },
        {
          kind: "text",
          text: "If you've read that good players call more rivers than this, they do, against people who bluff more than this. A {gto|solver} is playing somebody who bluffs the right amount. You're playing somebody who bets the river when he likes his hand.",
        },
      ],
    },
    {
      id: "how-good",
      title: "How good does it have to be?",
      table: { spot: aceSeven, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Ace-high can do this job. Jacks sometimes can't.\n\nRemember the nit who re-raised early and bet twice: an overpair there beat one hand in nineteen. And here's ace-seven with no pair at all, beating a good share of what he called the flop with, and enough of what this man bets on the river. The job isn't about what you've got. It's whether enough of what **he's** got loses to it.",
        },
        {
          kind: "compare",
          head: ["", "Wants a showdown?"],
          rows: [
            ["Ace-high, loose blind call, one small bet", "Yes"],
            ["Eights under a king, same pot", "Yes"],
            ["Jacks, early re-raise, two big bets", "No: it's losing already"],
            ["Ace-high, a pot with four people in it", "No: somebody's got a pair"],
          ],
        },
      ],
    },
    {
      id: "what-if",
      title: "The same river, five ways",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-seven",
            title: "Ace-high on the river",
            start: {
              table: { spot: aceSeven },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bluff-catcher"],
                kind: "act",
                prompt: "The turn checked through. He bets $20 into $41.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "Not much of a mistake from a stranger. You need one miss in four bets, and there are plenty of misses about.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "You need 25%, and a missed queen-ten has nothing else to do.",
                  },
                ],
                explain: "A hopeful size, after a turn that invited it. Call.",
              },
            },
            twists: [
              {
                id: "big",
                changes: "size",
                from: "start",
                say: "Everything's the same, except he bets $55.",
                table: { spot: aceSevenBig },
                question: {
                  id: "big",
                  think: "choose",
                  concepts: ["bluff-catcher", "bet-sizing-tell"],
                  kind: "act",
                  prompt: "$55 into $41.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "More than the pot is what a man bets when he wants to be called.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "The missed draws shrink, the deuces and full houses don't, and the price got worse. Three things moved against you.",
                    },
                  ],
                  explain:
                    "For this to be a call you'd have to have seen him fire big with nothing. A missed draw and a shrug for half the pot isn't that.",
                },
                shift:
                  "Your cards and the board are the same. The number told you which half of his hands you're looking at.",
              },
              {
                id: "fives",
                changes: "cards",
                from: "start",
                say: "Back to $20. You've got [5h 5c] this time, not ace-high.",
                table: { spot: fivesInstead },
                question: {
                  id: "fives",
                  think: "choose",
                  concepts: ["bluff-catcher"],
                  kind: "act",
                  prompt: "A pair now, if a small one. He bets $20.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Still close, and no worse than it was. The same missed draws are there, though, and now you even beat his ace-highs.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Beats what missed, loses to what didn't. A shade better than the hand you had before.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Because it's a pair? It's a pair that beats nothing he'd call with.",
                    },
                  ],
                  explain:
                    "Pocket fives and ace-seven are nearly the same hand on this river. Both beat queen-ten, both lose to jack-ten and ace-deuce. A pair looks like a lot more, and all it adds is a few busted spades: [As Ts] and [Ks 4s] beat ace-seven and lose to fives.",
                },
                shift:
                  "It went from no pair to a pair and the call didn't budge. When your hand's only job is to beat bluffs, it either does or it doesn't.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Ace-seven, $20 again. This time the bet comes from a {station}.",
                table: { spot: aceSevenStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "bluff-catcher"],
                  kind: "act",
                  prompt: "Same $20, same board.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "He calls with draws. He doesn't bet them. When a station bets a river, he's got something.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need a quarter of his bets to be misses, and his misses check.",
                    },
                  ],
                  explain:
                    "The price is as good as before and there's nothing to catch. You'd want at least a jack to look him up, and even that's close.",
                },
                shift:
                  "The size said “hope” from the first man. This one doesn't use his chips to hope. Same bet, different language.",
              },
              {
                id: "seen-it",
                changes: "player",
                from: "start",
                say: "The rec again, $20 again. But you've seen this before: last week he bet half the pot after a checked turn and showed queen-high. The week before that, too.",
                table: { spot: aceSevenSeen },
                question: {
                  id: "seen-it",
                  think: "choose",
                  concepts: ["bluff-catcher", "read"],
                  kind: "act",
                  prompt: "$20 to win $61.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "It was close when you knew nothing about him. Now you know something, and it all points one way.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You needed one miss in four. He's told you he bets his misses, and there are a lot of them on this board.",
                    },
                  ],
                  explain:
                    "Two showdowns can't tell you how often he does it. They tell you that he does, and in a close spot that's plenty.",
                },
                shift:
                  "The cards, the price and the size are what they were. A close call became an easy one because of something you saw on a night you weren't even in the hand.",
              },
            ],
            lesson:
              "The size changed the answer, the person changed it twice, and trading ace-high for a real pair didn't. A bluff-catcher is only as good as the bluffs.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Most hands want to see the cards turned over for a fair price. Let them.",
    "If the bet folds what you beat and gets called by what beats you, check.",
    "From the front: call one bet, believe the second.",
    "On the river, ask who makes this bet at this size. Half the pot after a checked turn is worth a look, unless he never bets a miss. More than the pot: let it go.",
  ],
  drills: [
    {
      id: "eights-again",
      table: { spot: eightsOnKing },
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
          id: "call-or-fold",
          think: "predict",
          concepts: ["showdown-value", "value-target"],
          kind: "sort",
          prompt: "Pocket eights on [Kh 9c 4d]. Say you bet $14. What happens to these?",
          buckets: [
            { id: "better-calls", label: "Better, and it calls" },
            { id: "worse-calls", label: "Worse, and it calls" },
            { id: "worse-folds", label: "Worse, and it folds" },
          ],
          items: [
            {
              id: "kings",
              label: "K-J, K-T, K-7 suited",
              hands: "KJ, KT, K7s",
              in: "better-calls",
            },
            {
              id: "nines",
              label: "A-9, T-9, 9-7 suited",
              hands: "A9, T9, 97s",
              in: "better-calls",
            },
            { id: "fours", label: "A-4, 5-4 suited", hands: "A4, 54s", in: "worse-calls" },
            {
              id: "gutshots",
              label: "Q-J, J-T",
              hands: "QJ, JT",
              in: "worse-calls",
              why: "Four outs to a straight, and overcards besides.",
            },
            {
              id: "sevens",
              label: "7-7 to 5-5",
              hands: "77, 66, 55",
              in: ["worse-calls", "worse-folds"],
            },
            {
              id: "nothing",
              label: "Q-8, J-8, 7-6 suited",
              hands: "Q8, J8, 76s",
              in: "worse-folds",
            },
          ],
          explain:
            "There's some worse in there, mostly draws and little pairs, and about as much better. You're not driving anybody anywhere useful.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-control", "showdown-value"],
          kind: "act",
          prompt: "He's checked. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Wins its share against the misses, and you haven't built anything for a king.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "$7 folds some overcards and gets a look from fours and draws. About as good as checking, as long as you stop there.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.67,
              verdict: "wrong",
              why: "Now it's kings and nines you're hearing from, in a pot three times the size.",
            },
          ],
          explain:
            "Checking and a small stab come out nearly the same here. What costs money is the second bet. If you bet the $7 and get called, the job is still to reach the end cheaply.",
        },
      ],
    },
    {
      id: "blind-call-down",
      table: { spot: eightSevenBlind },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop-why",
          think: "goal",
          at: { street: "flop", acts: 3 },
          concepts: ["showdown-value", "pot-control"],
          kind: "choice",
          prompt: "You checked, he bet $12, and you called with second pair. What's the call for?",
          options: [
            {
              id: "improve",
              label: "To try to hit another eight or a seven",
              verdict: "wrong",
              why: "Five cards. Nice when it happens. It isn't why you're here.",
            },
            {
              id: "beats-some",
              label: "He bets most flops, and an eight beats a lot of that",
              verdict: "best",
              why: "You're ahead of about four in ten of his bets, and the price only asks for 27%.",
            },
            {
              id: "bluff-later",
              label: "To raise the turn and make him fold a king",
              verdict: "wrong",
              why: "He won't. And you'd be using a hand that wins on its own for a job that air can do.",
            },
          ],
          explain: "You bought a ticket to a showdown. It cost $12 and it isn't a season pass.",
        },
        {
          id: "turn-move",
          think: "choose",
          concepts: ["showdown-value", "rec"],
          kind: "act",
          prompt: "The [5s] comes, you check, and he bets $30 into $45.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A first bet is a habit. A second one is a hand, and you beat hardly any of them.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 29%. The hands you were beating on the flop left when he reached for chips again.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "wrong",
              why: "Into the strongest his hand has looked all night.",
            },
          ],
          explain:
            "Call one, believe two. It feels like being pushed around. You're being told something, politely, for $12.",
        },
      ],
    },
    {
      id: "spot-the-nerves",
      tags: { level: 1 },
      questions: [
        {
          id: "which-nervous",
          think: "goal",
          concepts: ["showdown-value", "value-target"],
          kind: "choice",
          prompt: "Four people bet the turn. Which one's betting out of nerves?",
          options: [
            {
              id: "top-pair",
              label: "A-J on J-8-4-2: “worse jacks call”",
              verdict: "wrong",
              why: "Named the customer. Good bet.",
            },
            {
              id: "tens",
              label: "T-T on Q-8-4-2: “I need to find out if he's got a queen”",
              verdict: "best",
              why: "He'll call with the queen, fold the nine, and send you a bill for the news.",
            },
            {
              id: "nothing",
              label: "7-6 on K-Q-3-2: “he folds jacks and tens here”",
              verdict: "wrong",
              why: "Named a better hand that folds. It might be wrong, but it's a reason.",
            },
            {
              id: "draw",
              label: "[Ah 5h] on Q-8-4-2 with two hearts: “he can fold, and I've got outs”",
              verdict: "wrong",
              why: "Two ways to be happy. That's what a draw is for.",
            },
          ],
          explain:
            "The other three finish with something **he** does. Tens finishes with something the bettor wants to feel.",
        },
      ],
    },
    {
      id: "queen-jack-fold",
      table: { spot: queenJackGrows },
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
          id: "each-street",
          think: "read",
          concepts: ["range", "rec"],
          kind: "sort",
          prompt:
            "Queen-jack on [Kd Qs 6c]. He bet $15, then $45 on the [3h], now $120 on the [8d]. How far do these hands of his bet?",
          buckets: [
            { id: "one", label: "Bets once and stops" },
            { id: "three", label: "Bets all three" },
          ],
          items: [
            {
              id: "ace-jack",
              label: "A-J, A-T",
              hands: "AJ, AT",
              in: "one",
              why: "Gutshots. A rec fires once and hopes.",
            },
            { id: "jacks", label: "J-J, T-T", hands: "JJ, TT", in: "one" },
            { id: "weak-queens", label: "Q-T, Q-9 suited", hands: "QT, Q9s", in: "one" },
            { id: "ace-king", label: "A-K, A-A", hands: "AK, AA", in: "three" },
            { id: "two-pair", label: "K-Q", hands: "KQ", in: "three" },
            { id: "sets", label: "K-K, Q-Q, 6-6", hands: "KK, QQ, 66", in: "three" },
          ],
          explain:
            "Everything in the first pile loses to your queen-jack or ties it, near enough. Everything in the second beats it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "pot-odds"],
          kind: "act",
          prompt: "$120 to call, for a pot of $265.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 31%. Recs bet when they're sure, and he's been sure three times.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“I've come this far” is about your $72, and that's gone.",
            },
          ],
          explain:
            "Folding the flop would have been too tight. Calling the turn was already a stretch. The river's easy: big bet, growing pot, and nothing in his first pile got this far.",
        },
      ],
    },
    {
      id: "queen-jack-call",
      table: { spot: queenJackManiac },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "maniac"],
          kind: "act",
          prompt:
            "Same queen-jack, same three bets, $120 to call. The other fellow's sitting there now.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've watched him do this with jack-high twice. It was going to be your turn eventually.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 31% and you're about even against what he fires three times.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "The jack-highs fold and you've made a lovely bet for his two pairs.",
            },
          ],
          explain:
            "He has it sometimes, and he'll show it to you with pleasure. Same cards, same board, same money: a fold against one man and a call against the other. All of the difference is in how many bluffs there are to catch.",
        },
      ],
    },
    {
      id: "ace-king-station",
      table: { spot: aceKingMiss },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value", "station"],
          kind: "act",
          prompt: "Ace-king on [Td 7s 4h]. He checks. $21 out there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "The best hand without a pair, against a man who won't fold one. See two cards for nothing.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Cheap, and some worse high cards call. Just don't expect many folds, and don't do it twice.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "You raised, so you “have to” bet? He's called every flop bet tonight. This one won't be special.",
            },
          ],
          explain:
            "It's ahead of around three in five of his hands before he's called anything, and a bet turns that into behind most of the ones that do. Six cards in the deck make it much better. Take them for free.",
        },
      ],
    },
    {
      id: "flush-gets-there",
      table: { spot: flushRiver },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "scare-card"],
          kind: "act",
          prompt:
            "Eights again. Flop and turn checked through, the river is the [Ts], and he bets $16 into $21.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A ten, a flush, a straight for king-queen or queen-eight. The draws you'd be hoping he missed all came in at once.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "What missed? Name it. King-six of clubs, perhaps.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You'd be representing something, to a man who isn't reading along.",
            },
          ],
          explain:
            "Everybody checked twice, so it looks like weakness, and on a red deuce you'd look him up. This card fills up nearly every hand that was waiting. A bluff-catcher needs bluffs, and that card just used them up.",
        },
      ],
    },
    {
      id: "price-the-look",
      tags: { level: 1 },
      questions: [
        {
          id: "need",
          think: "predict",
          concepts: ["pot-odds", "bluff-catcher"],
          kind: "number",
          prompt:
            "There's $90 in the middle and he bets $30 on the river. How often does your ace-high have to be good?",
          hint: "What you pay, over everything out there once you've paid it.",
          answer: 20,
          within: 2,
          unit: "%",
          explain:
            "$30 to play for 90 + 30 + 30 = $150, and that's 20%. A third of the pot is one time in five. Half the pot is one in four, the whole pot one in three. Those three are worth knowing by heart, because small river bets are where most people fold too much.",
        },
      ],
    },
    {
      id: "thin-or-showdown",
      table: { spot: tenNineRiver },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-calls",
          think: "read",
          concepts: ["value-target", "thin-value"],
          kind: "pick",
          prompt:
            "Ten-nine on [Jh Tc 4d 2s 4c]. You checked the flop, bet $12 on the turn and he called. He checks. Which worse hands might call a small bet?",
          options: [
            { id: "eights", label: "[8h 8d]", right: true },
            {
              id: "ten-eight",
              label: "[Th 8h]",
              right: false,
              why: "Not worse. Tens, fours and a jack play for both of you, so it's a split.",
            },
            {
              id: "ace-deuce",
              label: "[Ah 2h]",
              right: true,
              why: "It's a pair, and it's cheap.",
            },
            { id: "sevens", label: "[7d 7c]", right: true },
            {
              id: "queen-ten",
              label: "[Qc Td]",
              right: false,
              why: "Better: tens and fours with a queen.",
            },
          ],
          explain:
            "Middle pairs and deuces. The straight draws missed and won't call anything, and a few jacks and tens beat you or split.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value", "showdown-value"],
          kind: "act",
          prompt: "$45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "There's not enough worse that calls to cover the jacks and better tens that do. You win most of the time by turning it over.",
            },
            {
              id: "quarter",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "It costs you pennies. Deuces and middle pairs do call a small one, and so do all the jacks.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Eights and sevens fold, jacks don't. The classic nervous bet with a good excuse.",
            },
          ],
          explain:
            "You beat about two-thirds of what he has, which sounds like a bet. But most of that is busted draws and ace-high, and they aren't calling. Count only the hands that call even $11 and you beat little more than a third of them. To bet for value you need to beat more than half. That's the line between thin value and showdown.",
        },
      ],
    },
    {
      id: "eights-three-seats",
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "eights-seats",
        title: "Pocket eights under a king",
        start: {
          table: { spot: eightsOnKing },
          question: {
            id: "start",
            think: "goal",
            concepts: ["showdown-value"],
            kind: "choice",
            prompt: "[8s 8c] on [Kh 9c 4d], checked to you by a rec. What does your hand want?",
            options: [
              {
                id: "cheap",
                label: "To get to the end without much more going in",
                verdict: "best",
                why: "Good against his misses, bad against his pairs.",
              },
              {
                id: "bets",
                label: "Two bets from worse",
                verdict: "wrong",
                why: "Fours and gutshots pay one. Who pays the second?",
              },
              {
                id: "out",
                label: "To fold to any bet from here on",
                verdict: "wrong",
                why: "One ordinary bet is still a call, if it comes after two checks.",
              },
            ],
            explain: "A showdown hand, by the book.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "It's a nit in the big blind.",
            table: { spot: eightsNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "showdown-value"],
              kind: "act",
              prompt: "He checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Perfectly good. If he bets later you can fold without a second look.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "best",
                  why: "He folds queen-jack and ace-ten, which had six cards or so to beat you. And if he calls, you're done putting money in.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "The same hands fold to $7. No need to pay $20 for it.",
                },
              ],
              explain:
                "He lets go of overcards for a small price, and those overcards had a real chance against you. It's close, and it only works because he folds.",
            },
            shift:
              "Eights still want a small pot and a quick ending. What moved is that a small bet can **get** the ending, since this man folds.",
          },
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "Now it's the station.",
            table: { spot: eightsStation },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station", "showdown-value"],
              kind: "act",
              prompt: "He checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Nothing folds, a lot of it beats you, and he won't bluff you off it later. You'll get your showdown for free.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Fours and ace-highs do call. So do all the kings and nines, and there are plenty.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "Half of what calls has you beat and he's never leaving.",
                },
              ],
              explain:
                "The best thing about a station when you've got a middling hand is that he lets you see the end of it. When he bets, fold.",
            },
            shift:
              "The same showdown hand, and against him the cheap route is wide open. Betting it would be fixing something that works.",
          },
        ],
        lesson:
          "The job never changed: a cheap ending. Against the man who folds you can buy one for $7. Against the man who doesn't, you wait for it.",
      },
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Top pair against somebody down to their last $80. */
const aceTen: Spot = {
  id: "depth.at-short",
  hero: "BB",
  cards: "Ah Tc",
  villains: {
    CO: {
      type: "rec",
      stack: 80,
      notes:
        "Down to the last of a $200 buy-in. Most of it went in with pocket eights on a queen-high board.",
    },
  },
  line: { pre: "CO raise 8, BB call", flop: { cards: "Ts 6s 4d", acts: "BB check, CO bet 10" } },
};
const aceTenDeep = vary(aceTen, {
  id: "depth.at-deep",
  stack: 300,
  villains: { CO: { stack: 300 } },
});
const nineEight = vary(aceTen, { id: "depth.98-short", cards: "9h 8h" });
const aceTenNit = vary(aceTen, {
  id: "depth.at-short-nit",
  villains: { CO: { type: "nit", notes: "Three hands all evening. Lost a flip early on." } },
});
const aceTenShoved: Spot = {
  ...aceTen,
  id: "depth.at-raised",
  line: {
    pre: "CO raise 8, BB call",
    flop: { cards: "Ts 6s 4d", acts: "BB check, CO bet 10, BB raise 30, CO allin" },
  },
};

/** The other chair: you have the draw, and they put you in. Flop, then the same $58 on the turn. */
const drawShoved: Spot = {
  id: "depth.98-put-in-flop",
  stack: 80,
  hero: "BTN",
  cards: "9s 8s",
  villains: {
    BB: {
      type: "rec",
      notes: "Paid off a $90 river with top pair when the flush came in. “I had to see it.”",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 6s 4d", acts: "BB check, BTN bet 12, BB allin" },
  },
};
const drawShovedTurn: Spot = {
  ...drawShoved,
  id: "depth.98-put-in-turn",
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 6s 4d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB bet 58" },
  },
};
const drawTurnDeep = vary(drawShovedTurn, { id: "depth.98-turn-300", stack: 300 });
const kingQueenShoved = vary(drawShoved, { id: "depth.kq-put-in-flop", cards: "Kh Qd" });

const jackTen: Spot = {
  id: "depth.gutshot-last-chips",
  hero: "BTN",
  cards: "Jh Th",
  villains: { CO: { type: "rec", stack: 75 } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ks 9d 4c", acts: "CO bet 12, BTN call" },
    turn: { card: "6s", acts: "CO allin" },
  },
};

const lastSeventy: Spot = {
  id: "depth.last-seventy",
  hero: "BTN",
  cards: "Ah 5h",
  villains: { BB: { type: "rec", stack: 95 } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8h 3c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "8c", acts: "BB check, BTN check" },
    river: { card: "Jd", acts: "BB check" },
  },
};

const isolate: Spot = {
  id: "depth.isolate-behind",
  stack: 300,
  hero: "BB",
  cards: "Ad Js",
  villains: {
    SB: { type: "rec", stack: 50 },
    BTN: {
      type: "rec",
      notes:
        "Comes along for $40 with any sort of draw. Folded a pair of kings to a big raise tonight.",
    },
  },
  line: {
    pre: "BTN raise 10, SB call, BB call",
    flop: { cards: "Jc 9c 4h", acts: "SB allin" },
  },
};

export const kingQueen: Spot = {
  id: "depth.kq-short",
  hero: "BTN",
  cards: "Kd Qc",
  villains: { BB: { type: "whale", stack: 90, notes: "Calls first, looks later." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 8h 5h", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};
const kingQueenDeep = vary(kingQueen, {
  id: "depth.kq-turn-400",
  stack: 400,
  villains: { BB: { stack: 400 } },
});
const jackTenHearts = vary(kingQueen, { id: "depth.jt-turn-short", cards: "Jh Th" });

const tens: Spot = {
  id: "depth.tt-short",
  stack: 80,
  hero: "BTN",
  cards: "Ts Tc",
  villains: { HJ: { type: "rec" } },
  line: { pre: "UTG fold, HJ raise 12, CO fold" },
};
const nines: Spot = {
  id: "depth.99-short-reraise",
  stack: 90,
  hero: "CO",
  cards: "9s 9h",
  villains: { BTN: { type: "rec" } },
  line: { pre: "CO raise 10, BTN raise 32, SB fold, BB fold" },
};
const tensIsolate: Spot = {
  id: "depth.tt-isolate",
  stack: 250,
  hero: "BTN",
  cards: "Th Td",
  villains: {
    HJ: {
      type: "rec",
      stack: 65,
      notes: "Third shove in twenty minutes. Showed ace-seven and pocket fives.",
    },
    SB: { type: "station", notes: "Called $45 cold with king-nine last orbit." },
    BB: { type: "rec" },
  },
  line: { pre: "UTG fold, HJ allin, CO fold" },
};
const aceJackNit: Spot = {
  id: "depth.aj-nit-short",
  stack: 80,
  hero: "BTN",
  cards: "As Jc",
  villains: { UTG: { type: "nit" } },
  line: { pre: "UTG raise 12, HJ fold, CO fold" },
};
const aceNine: Spot = {
  id: "depth.a9-fifteen-blinds",
  stack: 60,
  hero: "BTN",
  cards: "Ah 9h",
  villains: { UTG: { type: "whale" } },
  line: { pre: "UTG straddle, HJ fold, CO fold" },
};

export const short: Lesson = {
  id: "depth.short",
  title: "Forty blinds and falling",
  asks: "They've got $80. What's different?",
  summary: "Two bets and it's over. Pairs go up, and hands that dream of a big payday go down.",
  teaches: ["commitment"],
  steps: [
    {
      id: "eighty",
      title: "The last of a buy-in",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "text",
          text: "$1/$2. The cutoff, a {rec|rec}, started this hand with $80. They raised to $8, you called in the big blind with [Ah Tc], and now there's a ten out there. You checked, they bet $10.\n\nThey have $62 left. You've got plenty, and it doesn't matter.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["effective-stack", "commitment"],
            kind: "act",
            prompt: "$27 in the middle, $10 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Top pair, top kicker, against somebody who bets any piece of this.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It leaves them room to keep stabbing, and that's worth something. It also gives every king-queen a cheap look, and the eights that would pay you now may not on a jack.",
              },
              {
                id: "thirty",
                act: "raise",
                to: 30,
                verdict: "fine",
                why: "Good, as long as you know you've already called the rest. It gives king-queen a chance to look at one more card.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "best",
                why: "Only their $62 is in play. Worse tens and middle pairs call it, and king-queen gives up its six outs for nothing.",
              },
            ],
            explain:
              "With $300 behind, one pair doesn't want to play for everything. With $62 behind, one pair *is* what people play for everything with, and this one's just shown you they will. That's most of this lesson.",
          },
        },
      ],
    },
    {
      id: "no-later",
      title: "There isn't a later",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "text",
          text: "Think about how much of poker is threats. “If I call this, there's another bet coming on the turn, and a worse one on the river.” That's what makes a pair of tens nervous.\n\nHere the threat is $62, once. There's nothing after it.",
        },
        {
          kind: "math",
          title: "What the shove asks them",
          lines: [
            {
              say: "The pot after your raise, counting only what plays",
              sum: "27 + 72",
              is: 99,
              unit: "$",
            },
            { say: "They call $62 to play for", sum: "99 + 62", is: 161, unit: "$" },
            { say: "So they need", sum: "62 / 161", is: 39, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Now be three different people looking at that price.\n\n**You have a pair of nines.** You might be good. If you're wrong it costs $62 and you were going home soon anyway. You call.\n\n**You have [9s 8s].** Any spade, any seven, and nobody can charge you again on the turn. You win 48% of the time against ace-ten. You call, and you're right.\n\n**You have king-queen.** Six cards make a better pair, and that's 25%. You needed 39%. Deep, you might have called $20 to see one more card. For $62 there's nothing to see, so you go.",
        },
      ],
    },
    {
      id: "who-goes",
      title: "Who folds, then?",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "question",
          question: {
            id: "who-folds",
            think: "predict",
            concepts: ["combo", "fold-equity", "effective-stack"],
            kind: "sort",
            prompt:
              "You shove over their $10. Put each group where this rec, with $62 left, puts it most of the time.",
            buckets: [
              { id: "calls-ahead", label: "Calls, and beats you" },
              { id: "calls-behind", label: "Calls, and doesn't" },
              { id: "coin-flip", label: "Calls: near a coin flip" },
              { id: "folds", label: "Folds" },
            ],
            items: [
              { id: "overpairs", label: "Jacks to aces", hands: "JJ-AA", in: "calls-ahead" },
              { id: "sets", label: "Sets", hands: "TT, 66, 44", in: "calls-ahead" },
              {
                id: "tens",
                label: "K-T, Q-T, J-T, T-9 suited",
                hands: "KT, QTs, JTs, T9s",
                in: "calls-behind",
                why: "Deep, a ten with a bad kicker sweats. For $62 it doesn't.",
              },
              {
                id: "middle",
                label: "Sevens, eights, nines",
                hands: "77-99",
                in: "calls-behind",
                why: "You watched them do it with eights an hour ago, for a lot more.",
              },
              {
                id: "spades",
                label: "Flush draws like [9s 8s], [8s 7s] and [Ks Js]",
                hands: "9s8s, 8s7s, 7s5s, KsJs, QsJs, KsQs",
                in: "coin-flip",
                why: "They win between 48% and 57% against you and they needed 39%. It's a call, and most recs weren't doing the sum anyway.",
              },
              {
                id: "big-cards",
                label: "A-K, A-Q, K-Q offsuit that took a stab",
                hands: "AKo, AQo, KQo",
                in: "folds",
                why: "Six outs at most, and a pot-size price.",
              },
            ],
            explain:
              "28 combos call and beat you. 32 call and don't. The six draws come out about even. And 30 combos of big cards leave you the $27 without a fight, when they'd have caught up one time in four. That's why top pair is happy: you win about half the time you're called, on top of the folds.\n\nThe sevens, eights and nines are doing a lot of that work. If this person folded them you'd win 39% when called, and just calling the $10 would be as good. With $300 behind, the 28 would be most of what called.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Which part of their range do you want gone?",
          text: "A shove on the flop moves two high cards and it moves gutshots. It doesn't move a pair, because there's not much left to lose, and it doesn't move a flush draw, because two cards for one price is a bargain. So shove because worse pairs will call. If your plan needs a pair to fold, you've got the wrong plan.",
        },
      ],
    },
    {
      id: "the-draw-side",
      title: "Now it's you with the draw",
      blocks: [
        {
          kind: "text",
          text: "Swap chairs. You're the one with $80 and [9s 8s], you bet, and a rec puts you in. “I'm short, it's a flush draw, it's my last sixty” isn't a reason to call or to fold. There's a price and there's a chance. Nothing else is coming.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "nine-eight-spades",
            title: "The same $58, flop and turn",
            start: {
              table: { spot: drawShoved },
              question: {
                id: "flop",
                think: "choose",
                concepts: ["flush-draw", "pot-odds"],
                kind: "act",
                prompt: "$58 to call, $103 in the middle. A spade or a seven gets you there.",
                hint: "$58 to play for $161. And you see two cards.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You need 36% and you've got about 45% against tens, sets and two pair.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Twelve cards help, you get two goes, and nobody can charge you for the second one.",
                  },
                ],
                explain:
                  "$58 ÷ $161 is 36%. Twelve outs twice is about 45%. Being all in is *good* for a draw here: you get to see the river without paying a turn bet.",
              },
            },
            twists: [
              {
                id: "turn",
                changes: "action",
                from: "start",
                say: "They only call the flop. The turn's a [2d], and now they put you in for the same $58.",
                table: { spot: drawShovedTurn },
                question: {
                  id: "turn",
                  think: "choose",
                  concepts: ["flush-draw", "pot-odds"],
                  kind: "act",
                  prompt: "Still $58 to call. Still $103 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "One card. Twelve out of 46 is 26%, and you still need 36%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Right a street ago at this exact price. Half your chances have been dealt.",
                    },
                  ],
                  explain:
                    "The price didn't change by a cent. You had two cards coming and now you have one, and there's no money behind to make up the difference when it hits.",
                },
                shift:
                  "Same draw, same dollars, same need. Your 45% became 26%. On the flop short stacks help the draw; on the turn they kill it.",
              },
              {
                id: "deep-turn",
                changes: "depth",
                from: "last",
                say: "Same turn, same $58 bet. You both started with $300.",
                table: { spot: drawTurnDeep },
                question: {
                  id: "deep-turn",
                  think: "choose",
                  concepts: ["implied-odds", "flush-draw"],
                  kind: "act",
                  prompt: "$58 to call, $103 in the middle, and they have $220 left behind it.",
                  hint: "How much more would you need to win each time you hit?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Right against somebody who shuts down when the third spade comes, and with no read that's a fair guess. You've seen this one pay.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You need about $61 more on the river when you get there. There's $220, and they like their hand.",
                    },
                  ],
                  explain:
                    "You miss 34 times for every 12 hits, so each hit has to win about $164. The pot already has $103. The other $61 is one ordinary river bet, from somebody who paid $90 in this exact spot.\n\nThat's with all twelve cards good. If they've got a set, the [4s] and the [2s] make them a full house, and you'd need nearly $95 more on each of the others. Having $220 behind doesn't pay you. Somebody who calls does.",
                },
                shift:
                  "Your chance is the same 26%. The money that wasn't there at $80 is back, and it turns a fold into a call.",
              },
              {
                id: "king-queen",
                changes: "cards",
                from: "start",
                say: "Back to $80 and the flop shove. You bet with [Kh Qd].",
                table: { spot: kingQueenShoved },
                question: {
                  id: "king-queen",
                  think: "choose",
                  concepts: ["pot-odds", "overcard"],
                  kind: "act",
                  prompt: "Two overcards, no spade. $58 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "About 18% against what shoves here. You need twice that.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Six outs against one pair, and nearly none against a set. “I've put so much in” is $22.",
                    },
                  ],
                  explain:
                    "This is the hand a short shove gets rid of. It looks stronger than nine-eight and it's less than half as likely to win.",
                },
                shift:
                  "The price stayed at 36%. King-queen was a prettier hand before the flop and it doesn't have the outs.",
              },
            ],
            lesson:
              "All in, a draw is only arithmetic. Two cards to come, a big draw gets there often enough. With one card you need money behind, and short stacks don't have any.",
          },
        },
      ],
    },
    {
      id: "off-a-pair",
      title: "Their last $70",
      table: { spot: lastSeventy },
      blocks: [
        {
          kind: "text",
          text: "A different hand. You bet the flop with the best heart draw, checked the turn, and missed. The big blind started with $95, called your $15, and has checked twice since. They've got $70 left and there's $51 in the middle.",
        },
        {
          kind: "question",
          question: {
            id: "last-bluff",
            think: "choose",
            concepts: ["fold-equity", "bluff", "effective-stack"],
            kind: "act",
            prompt: "Ace-high on the river. They check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You win when they missed too. The rest of what they have isn't folding for $70.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "$25 folds the hands ace-high already beats.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "It has to work 58% of the time. If every pair under the jack folds you're just about there, and those are the people who say “ah, it's only seventy”.",
              },
            ],
            explain:
              "With $700 behind, a big river bet makes a king think. $70 doesn't make anybody think. If you're going to need a fold from a pair, you need more money behind than this.",
          },
        },
      ],
    },
    {
      id: "only-fifty",
      title: "“It's only fifty bucks”",
      table: { spot: jackTen },
      blocks: [
        {
          kind: "text",
          text: "The other expensive sentence. You called a raise and a flop bet with [Jh Th] against a $75 stack, which was hopeful already, because a queen would be lovely. The turn's a six, and the cutoff puts in their last $53.",
        },
        {
          kind: "question",
          question: {
            id: "call-it-off",
            think: "choose",
            concepts: ["pot-odds", "gutshot", "implied-odds"],
            kind: "act",
            prompt: "$100 in the middle, $53 to call, one card to come.",
            hint: "How many cards help, and what do you win on the river if one arrives?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Four queens out of 46 cards is 9%. You need 35%.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "“It's only $53” is about how it feels. On average the call loses around $40 of it.",
              },
            ],
            explain:
              "A {gutshot} is a hand you play for the money *behind*. When somebody's all in, there isn't any. The price on the table is the whole story, and it's not close.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Short means cheap",
          text: "Small stacks make every bet look small, so people call with things they'd fold for real money. The bet is small for a stack and still most of the pot. Do the division on the pot.",
        },
      ],
    },
    {
      id: "before-the-flop",
      title: "It starts before the flop",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "Depth picks your hands for you. With 40 blinds the winner is usually whoever makes one good pair, so big cards and pairs go up. Seven-six suited wins small pots at 40 blinds, and small pots don't pay for all the folding it does.\n\nThe other change: once a third of your stack is in, the rest is so cheap next to the pot that you'll hardly ever get to fold it. So price the rest *before* you put the third in. A re-raise to $30 with $80 is usually a shove that hasn't admitted it.",
        },
        {
          kind: "question",
          question: {
            id: "tens",
            think: "choose",
            concepts: ["commitment", "effective-stack"],
            kind: "act",
            prompt: "You have $80 and pocket tens. A rec makes it $12 and it folds to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "At 40 blinds you've been waiting all night for this.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Playable, but a queen or better flops more than half the time and you'll be guessing for the rest of your stack.",
              },
              {
                id: "thirty",
                act: "raise",
                to: 30,
                verdict: "fine",
                why: "It's the same commitment with a worse ending. You'll call $50 more if they shove, and if they only call, ace-queen gets to see a flop.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "best",
                why: "A good part of what they raised folds, and you're doing fine against the rest.",
              },
            ],
            explain:
              "Against a rec's raising hands this makes a few dollars whether they call tight or loose. It wouldn't at $200: they'd fold everything you beat, and only the big pairs would put in 100 blinds.",
          },
        },
        {
          kind: "question",
          question: {
            id: "up-or-down",
            think: "goal",
            concepts: ["effective-stack", "implied-odds"],
            kind: "sort",
            prompt:
              "Everyone has about 40 blinds instead of 150. Which hands gain, and which lose?",
            buckets: [
              { id: "up", label: "Worth more now" },
              { id: "down", label: "Worth less now" },
            ],
            items: [
              {
                id: "aq",
                label: "A-Q offsuit",
                in: "up",
                why: "Top pair, top kicker, and it's enough.",
              },
              { id: "kq", label: "K-Q offsuit", in: "up" },
              {
                id: "tt",
                label: "T-T",
                in: "up",
                why: "An overpair on about three flops in ten, and then the money goes in without a sweat.",
              },
              {
                id: "76",
                label: "7-6 suited",
                in: "down",
                why: "Its best hands need a customer with a stack.",
              },
              {
                id: "33",
                label: "3-3",
                in: "down",
                why: "One flop in eight, and no $400 waiting when it comes.",
              },
              {
                id: "a4",
                label: "A-4 suited",
                in: "down",
                why: "The nut flush pays the same as top pair when everyone has $80.",
              },
            ],
            explain:
              "Ask how the hand makes its money. If the answer is “top pair holds up”, short is good. If it's “once in a while, a fortune”, there's no fortune here.",
          },
        },
      ],
    },
    {
      id: "third-player",
      title: "Somebody else has chips",
      table: { spot: isolate },
      blocks: [
        {
          kind: "text",
          text: "Three of you see a flop. The small blind had $50 to start and shoves the last $40. You have top pair. The button hasn't acted, and the button has $290.\n\nYou like your hand against the shove: pairs, draws, someone tired of sitting there. The person you haven't heard from is the problem.",
        },
        {
          kind: "question",
          question: {
            id: "isolate",
            think: "choose",
            concepts: ["isolation", "effective-stack", "equity-denial"],
            kind: "act",
            prompt: "$70 in the middle, $40 to call, button behind you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You beat most of what shoves $40 into $30 here.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It keeps worse jacks in, which is nice. It also lets the button pay $40 into $110 with two clubs, any nine or queen-ten, and you play the turn first against two hands.",
              },
              {
                id: "raise",
                act: "raise",
                to: 115,
                verdict: "best",
                why: "The button folds the draws and nines they'd have paid $40 with, and you're heads-up with the short stack.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "It clears the button out too. It also puts $290 in against the one time they have a set.",
              },
            ],
            explain:
              "This is an {isolation|isolating} raise after the flop. You aren't bluffing, and the short stack can't fold. You're paying to have one opponent instead of two, and you win about 62% of the time against a tired shove.\n\nIt works because of what this button does: cheap calls with live cards, folds to real money. Against someone who'd fold those hands to $40 anyway, just call, since all your raise loses is their worse jacks. And if the button comes over your $115, that's a set or two pair. Let it go.",
          },
        },
      ],
    },
    {
      id: "changes",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-ten",
            title: "Ace-ten on ten-six-four",
            start: {
              table: { spot: aceTen },
              question: {
                id: "start",
                think: "goal",
                concepts: ["commitment"],
                kind: "choice",
                prompt: "They have $62 left behind their $10 bet. What are you trying to do?",
                options: [
                  {
                    id: "in",
                    label: "Get all of it in now",
                    verdict: "best",
                    why: "Worse pairs pay, and the two-overcard hands go home.",
                  },
                  {
                    id: "cheap",
                    label: "Get to the end cheaply",
                    verdict: "wrong",
                    why: "You'd be protecting yourself from winning $62.",
                  },
                  {
                    id: "off",
                    label: "Make a better hand fold",
                    verdict: "wrong",
                    why: "Pocket jacks aren't folding for $62.",
                  },
                ],
                explain: "Top pair at 40 blinds is a hand you play for the lot.",
              },
            },
            twists: [
              {
                id: "deep",
                changes: "depth",
                from: "start",
                say: "Same hand, same $10. You both started with $300.",
                table: { spot: aceTenDeep },
                question: {
                  id: "deep",
                  think: "choose",
                  concepts: ["effective-stack", "deep"],
                  kind: "act",
                  prompt: "$27 in the middle, $10 to call, $282 behind.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It keeps the pot small from the bad seat, which is sensible. It also lets worse tens and every spade off cheaply.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 45,
                      verdict: "best",
                      why: "Worse tens, nines, eights and spades all call. You can bet a good turn, and you can still get away if they come back over the top.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "$292 to win $27. Now the 28 combos that beat you are pretty much the ones that call.",
                    },
                  ],
                  explain:
                    "You still raise for the same people. What you've lost is the right to stop thinking. At $80 the raise was all of it. Here there's another $245 after it, and if this rec puts that in, a pair of tens is in trouble. Some good players just call to dodge that. Against somebody who calls this much, the $45 earns more.",
                },
                shift:
                  "Their $10 bet means what it meant before, and so does your hand. At $80 a re-raise was impossible. At $300 it's the thing you're watching for, and it's a fold.",
              },
              {
                id: "nine-eight",
                changes: "cards",
                from: "start",
                say: "They have $80 again. Now you're holding [9h 8h].",
                table: { spot: nineEight },
                question: {
                  id: "nine-eight",
                  think: "choose",
                  concepts: ["gutshot", "implied-odds"],
                  kind: "act",
                  prompt: "A seven makes you a straight. It's $10 to call and they've $62 left.",
                  hint: "A seven comes on the turn about one time in twelve.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You'd need to win about $80 more each time the seven comes. They've only got $62.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Pairing up wins you the odd one. It isn't enough, because even a seven that gets all $62 every time doesn't cover the misses.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Their pairs call. That's what short stacks do with pairs.",
                    },
                  ],
                  explain:
                    "$10 looks tiny. But four outs in 47 cards means you miss nearly eleven times for each hit, and there isn't enough behind to pay for eleven misses. With $300 each this is a reasonable call.",
                },
                shift:
                  "Short stacks were the reason to put it all in with a pair. They're also the reason to throw this away. It's the same fact.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "You have ace-ten again. The person with $80 is now a {nit}.",
                table: { spot: aceTenNit },
                question: {
                  id: "nit",
                  think: "predict",
                  concepts: ["nit", "effective-stack", "fold-equity"],
                  kind: "choice",
                  prompt:
                    "Same $10 bet, from somebody who's played three hands all evening. Say you shove again. Where does the money come from this time?",
                  options: [
                    {
                      id: "folds",
                      label: "From the times they fold",
                      verdict: "best",
                      why: "Ace-king, ace-queen, nines, eights. They bet once, they missed or they're worried, and they let you have the $27.",
                    },
                    {
                      id: "worse",
                      label: "From worse pairs calling, same as before",
                      verdict: "wrong",
                      why: "Which ones? Nines don't put in $62 against a check-raise. Not for this person.",
                    },
                    {
                      id: "overpairs",
                      label: "From overpairs getting scared and folding",
                      verdict: "wrong",
                      why: "Now and then with jacks. Queens and up have been waiting since dinner.",
                    },
                  ],
                  explain:
                    "What calls is jacks to aces, sets and the odd ten, and you win about one in five of those. So six in ten have to fold just to break even, which is about what a nit's bet on this board gives you. A plain call is at least as good, and simpler.\n\nAnd say you'd made it $30 and the nit shoved. It's $42 more for $161, so you'd need 26%, and against that list you've got under 20. Fold, even with $38 already in there.",
                },
                shift:
                  "You might press the same button and it isn't the same bet. Against the rec you wanted a call. Here you're hoping not to get one.",
              },
            ],
            lesson:
              "A short stack makes your pair big enough to play for everything. It doesn't make them call with worse. You still have to ask who's sitting there.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "A flop shove folds big cards and gutshots. Pairs and flush draws come along, and both of them should.",
    "A draw facing all-in is a sum with no “later” in it. Two cards to come, usually call. One card, usually fold.",
    "Top pair is a stack hand at 40 blinds, against people who'll pay with less.",
    "Don't try to bluff a pair off its last $70, and don't chase a gutshot because the number's small.",
  ],
  drills: [
    {
      id: "king-queen-whale",
      table: { spot: kingQueen },
      tags: {
        level: 1,
        players: ["whale"],
        street: "turn",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "still-here",
          think: "read",
          concepts: ["range", "whale"],
          kind: "pick",
          prompt: "The whale called $20 on this flop. Which of these can they still have?",
          options: [
            { id: "k6", label: "[Ks 6s]", right: true },
            { id: "a5", label: "[Ad 5c]", right: true },
            { id: "hearts", label: "[9h 7h]", right: true },
            {
              id: "aces",
              label: "[As Ah]",
              right: false,
              why: "They'd have raised those before the flop. Even whales know about aces.",
            },
          ],
          explain:
            "Any king, any eight, any five, any draw. “Calls first, looks later” wasn't a joke.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["commitment", "value-target"],
          kind: "act",
          prompt: "$61 in the middle and they have $60 left.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They have all those hands and there's one bet left. Collect it.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "$20 now leaves $40 for a river where the hearts have missed and won't pay.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "best",
              why: "One pot-size bet, and everything that called the flop calls again.",
            },
          ],
          explain:
            "What's behind is exactly the pot, so the shove is just a bet. The draws are still draws, which is the last moment they'll pay you.",
        },
      ],
    },
    {
      id: "price-of-the-rest",
      table: { spot: aceTenShoved },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "short",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "You raised to $30 and they shoved. It's $42 more to you with $119 in the middle. What share do you need to win?",
          answer: 26,
          within: 3,
          unit: "%",
          explain: "$42 to play for $161. 42 ÷ 161 is 26%.",
        },
        {
          id: "call",
          think: "choose",
          concepts: ["commitment", "pot-odds"],
          kind: "act",
          prompt:
            "They might well have jacks. It's the rec, down to the last of a buy-in. Your move.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Right against somebody who only does this with jacks and better: you'd have about 14%. This person shoves king-ten and spades too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Add up overpairs, sets, flush draws and worse tens and you win 38%.",
            },
          ],
          explain:
            "Build it up. Jacks and better plus sets: you win 14%, and you'd fold. Add the flush draws: 22%, still short. Add king-ten, queen-ten and jack-ten: 38%, and it's a call. So the question to settle *before* you make it $30 is whether this person shoves a ten. A tired rec with $42 left does. A nit doesn't, and you'd fold to them.",
        },
      ],
    },
    {
      id: "aj-against-nit",
      table: { spot: aceJackNit },
      tags: { level: 2, players: ["nit"], street: "pre" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "domination", "commitment"],
          kind: "act",
          prompt: "You're down to $80. The nit raises first in, to $12. It folds to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They have the hands that beat ace-jack: big pairs, ace-king, ace-queen.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The flops you like are the ones where you lose $80.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "“I'm short, it's an ace” only works against people who raise worse aces.",
            },
          ],
          explain:
            "Short stacks push big cards up, against a normal range. This isn't one: you win about 39% against everything they raise, and less against the part that calls a shove.",
        },
      ],
    },
    {
      id: "who-folds-last-fifty",
      tags: { level: 2, street: "turn" },
      questions: [
        {
          id: "which",
          think: "predict",
          concepts: ["fold-equity", "implied-odds"],
          kind: "choice",
          prompt:
            "Turn, $90 in the middle, and you put your opponent in for their last $80. Which hand gives you the best chance of a fold?",
          options: [
            {
              id: "second-pair",
              label: "Second pair",
              verdict: "wrong",
              why: "It might be good, and it's only $80. They call and shrug.",
            },
            {
              id: "top-pair",
              label: "Top pair, bad kicker",
              verdict: "wrong",
              why: "Deep, you might move it. For $80, no chance.",
            },
            {
              id: "draw",
              label: "A flush draw",
              verdict: "best",
              why: "One card to come, a poor price, and nothing extra to win when it hits.",
            },
          ],
          explain:
            "They need 32% and with one card to come a flush draw has about 20%. On the flop, with two cards to come, the same hand would have been right to call. A pair doesn't do that sum, it just hopes. If you'd both had $600, those answers would start to swap over.",
        },
      ],
    },
    {
      id: "nines-reraised",
      table: { spot: nines },
      tags: { level: 2, players: ["rec"], street: "pre" },
      questions: [
        {
          id: "they-have",
          think: "read",
          concepts: ["3-bet", "range"],
          kind: "choice",
          prompt: "You raised to $10 and the rec on the button makes it $32. What's that, usually?",
          options: [
            {
              id: "strong",
              label: "Tens or better, ace-king, ace-queen",
              verdict: "best",
              why: "Recs re-raise when they like it, and they don't like it often.",
            },
            {
              id: "wide",
              label: "Any pair, any two big cards",
              verdict: "wrong",
              why: "Those call. This person had the option of calling $10 and didn't want it.",
            },
            {
              id: "aces",
              label: "Aces or kings and nothing else",
              verdict: "wrong",
              why: "That's a nit. A rec adds queens, jacks, some tens and ace-king.",
            },
          ],
          explain: "It isn't a printed list, but it's a short one.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["commitment", "effective-stack"],
          kind: "act",
          prompt: "You have $80 left. $45 in the middle, $22 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You win about 36% against that list and need 44% to get $80 in.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "A third of your stack to hope for a nine, with $58 behind to win if it comes. Not enough.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "Right against somebody who re-raises for fun. Here it's mostly bigger pairs and coin flips.",
            },
          ],
          explain:
            "Being short makes nines a great hand to **open** and to push at a raiser. It doesn't make them good against somebody who's already re-raised. Those are different ranges.",
        },
      ],
    },
    {
      id: "tens-over-shove",
      table: { spot: tensIsolate },
      tags: { level: 2, players: ["rec", "station"], street: "pre" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["isolation", "effective-stack"],
          kind: "act",
          prompt:
            "The hijack shoves their last $65. The cutoff folds. Both blinds have $250 and haven't looked yet.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've seen two of this person's shoves. Against small pairs and any decent ace, tens win about 60%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You save the $95 if a blind wakes up with kings. But the station sees $133 out there and comes along with king-nine, and then any overcard is trouble.",
            },
            {
              id: "raise",
              act: "raise",
              to: 160,
              verdict: "best",
              why: "It says “just us two”. If a blind still wants in for $160, you've learned something.",
            },
          ],
          explain:
            "Tens are great against one hand and ordinary against three. The extra $95 isn't at risk unless somebody behind you wakes up; mostly it comes straight back.\n\nAll of that leans on the two shoves you saw. If a tight player did this for the first time tonight, it'd be jacks or better and ace-queen or better. Tens win 40% against that, you need 49, and you'd fold.",
        },
      ],
    },
    {
      id: "fifteen-blinds",
      table: { spot: aceNine },
      tags: { level: 3, players: ["whale"], street: "pre" },
      questions: [
        {
          id: "how-deep",
          think: "read",
          concepts: ["straddle", "effective-stack"],
          kind: "number",
          prompt:
            "You're down to $60 and the whale straddles $4. How many of those blinds have you got?",
          answer: 15,
          within: 0.5,
          unit: "bb",
          explain: "$60 ÷ $4. It was 30 a moment ago.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["commitment", "fold-equity"],
          kind: "act",
          prompt: "Folded to you on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Three random hands left and you have an ace with help.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd see a flop you miss two times in three with 14 blinds behind.",
            },
            {
              id: "fourteen",
              act: "raise",
              to: 14,
              verdict: "fine",
              why: "Fine if you're going with it. If you'd fold to a shove, you've given away a quarter of your stack.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "best",
              why: "Everyone folds more than half the time, and you have a live ace when they don't.",
            },
          ],
          explain:
            "At 15 blinds a raise and a shove are nearly the same decision, so make the version that gives them the last chance to be wrong. At $200 this is a $16 raise and a normal hand of poker.",
        },
      ],
    },
    {
      id: "king-queen-changes",
      tags: {
        level: 2,
        players: ["whale"],
        street: "turn",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "king-queen",
        title: "One pot-size bet left, or six",
        start: {
          table: { spot: kingQueen },
          question: {
            id: "start",
            think: "choose",
            concepts: ["commitment"],
            kind: "act",
            prompt: "The whale has $60 left and checks. $61 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "One bet left, and they'd call it.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.66,
                verdict: "fine",
                why: "$40 gets called too, and $20 is left over for the river.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "best",
                why: "The whole pot, once, while the hearts are still hoping.",
              },
            ],
            explain: "One pair, one bet, somebody who calls. In.",
          },
        },
        twists: [
          {
            id: "deep",
            changes: "depth",
            from: "start",
            say: "You both started with $400. The whale has $370 left.",
            table: { spot: kingQueenDeep },
            question: {
              id: "deep",
              think: "choose",
              concepts: ["effective-stack", "value-target"],
              kind: "act",
              prompt: "Same check. $61 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "All those worse hands are still calling.",
                },
                {
                  id: "two-thirds",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "A good value bet that keeps every king, eight and heart in, with another to come.",
                },
                {
                  id: "all-in",
                  act: "allin",
                  verdict: "wrong",
                  why: "Six pots at once. Even a whale notices $370, and king-eight will be delighted.",
                },
              ],
              explain:
                "You still bet, and for the same people. “All in” was only right because all in happened to be the size of the pot.",
            },
            shift:
              "Who pays you hasn't changed. How much they'll pay in one go hasn't either. The stack just stopped matching it.",
          },
          {
            id: "draw",
            changes: "cards",
            from: "start",
            say: "They have $60 again, and you're the one with the draw: [Jh Th].",
            table: { spot: jackTenHearts },
            question: {
              id: "draw",
              think: "choose",
              concepts: ["semi-bluff", "fold-equity", "free-card"],
              kind: "act",
              prompt: "The whale checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Take the free card. You have nine hearts, and folds aren't for sale.",
                },
                {
                  id: "two-thirds",
                  act: "bet",
                  size: 0.66,
                  verdict: "wrong",
                  why: "Called by every pair, and you've paid $40 for a card that was free.",
                },
                {
                  id: "all-in",
                  act: "allin",
                  verdict: "wrong",
                  why: "You win about 31% when called, and this person calls with fives.",
                },
              ],
              explain:
                "A {semi-bluff} needs two ways to win. A short whale has taken one of them away.",
            },
            shift:
              "Everything that made king-queen a shove makes this a check: they call with any pair, and there's no bet left to scare them with.",
          },
        ],
        lesson:
          "Short stacks are good news for the hand that wants a call and bad news for the hand that wants a fold.",
      },
    },
    {
      id: "stack-of-your-own",
      tags: { level: 2, street: "flop" },
      questions: [
        {
          id: "plan",
          think: "choose",
          concepts: ["commitment", "effective-stack"],
          kind: "choice",
          prompt:
            "You're the short one. $60 behind, $45 in the middle, and you've flopped top pair with a jack kicker against one rec, who's first to act and bets $25. What now?",
          options: [
            {
              id: "call",
              label: "Call, and see if the turn is safe",
              verdict: "wrong",
              why: "You'll have $35 left and you're calling it on nearly any card. So you've let a draw see one cheaply.",
            },
            {
              id: "shove",
              label: "Put the $60 in",
              verdict: "best",
              why: "A pot-size stack, a good pair, and draws that have to pay now.",
            },
            {
              id: "fold",
              label: "Fold, it's your last $60",
              verdict: "wrong",
              why: "Your last $60 isn't worth more than any other $60. This is what it's for.",
            },
          ],
          explain:
            "Before calling with a short stack, ask which turn cards would make you fold the rest. If there are only a few, the call was a shove with a free card attached.",
        },
      ],
    },
  ],
};

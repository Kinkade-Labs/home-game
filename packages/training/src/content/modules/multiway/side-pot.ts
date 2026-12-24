import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The numbers are against what our bots have after this line. On Jh 7h 2c 3s 5d a rec who shoves $35
 * into $31 has a jack, an overpair or better nearly always; the big blind who called has a pair about
 * half the time and missed straight draws for the rest.
 *
 * King-queen of hearts beats the shover 2% of the time, the big blind 25%, both 0.4%. So folding the
 * big blind out adds 1.3% of $136. Against a maniac's shove: 20%, 25% and 5%, so it adds 15%, or $21.
 * Ace-jack on the turn: 54%, 86%, 46%. With a nit all in: 48%, 86%, 41%.
 * Tens on the river when the big blind leads $60: 16%, 37%, 5%. Ace-jack there: 54%, 60%, 31%.
 */
export const kingQueenDry: Spot = {
  id: "multiway.kq-dry-side-pot",
  hero: "BTN",
  cards: "Kh Qh",
  villains: { CO: { type: "rec", stack: 45 }, BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB call",
    flop: { cards: "Jh 7h 2c", acts: "BB check, CO allin, BTN call, BB call" },
    turn: { card: "3s", acts: "BB check, BTN check" },
    river: { card: "5d", acts: "BB check" },
  },
};
const aceJackRiver = vary(kingQueenDry, { id: "multiway.aj-dry-river", cards: "Ac Jc" });
const aceJackLed = vary(aceJackRiver, {
  id: "multiway.aj-dry-led-into",
  line: { river: { card: "5d", acts: "BB bet 60" } },
});
const maniacAllIn = vary(kingQueenDry, {
  id: "multiway.kq-maniac-all-in",
  villains: {
    CO: { type: "maniac", stack: 45, notes: "Has shoved four of his last eight hands." },
  },
});
const tensLed = vary(aceJackLed, { id: "multiway.tt-dry-led-into", cards: "Tc Td" });

const aceJackTurn = vary(kingQueenDry, {
  id: "multiway.aj-dry-turn",
  cards: "Ac Jc",
  line: { turn: { card: "3s", acts: "BB check" }, river: null },
});
const aceJackNit = vary(aceJackTurn, {
  id: "multiway.aj-nit-all-in",
  villains: { CO: { type: "nit", stack: 45 } },
});

/**
 * The side pot has $50 in it. The nit check-called $25 with pocket nines to queens for the most part,
 * and our bot folds 80% of what's left to $25 when the ace comes.
 */
const queenJackSteal: Spot = {
  id: "multiway.qj-side-pot-steal",
  hero: "BTN",
  cards: "Qs Js",
  villains: { SB: { type: "rec", stack: 25 }, CO: { type: "nit" } },
  line: {
    pre: "CO raise 10, BTN call, SB allin, BB fold, CO call, BTN call",
    flop: { cards: "Td 6c 3s", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "2h", acts: "CO check, BTN check" },
    river: { card: "Ac", acts: "CO check" },
  },
};
const queenJackStation = vary(queenJackSteal, {
  id: "multiway.qj-side-pot-station",
  villains: { CO: { type: "station" } },
});
const queenJackEmpty = vary(queenJackSteal, {
  id: "multiway.qj-side-pot-empty",
  line: { flop: { cards: "Td 6c 3s", acts: "CO check, BTN check" } },
});

/** King-queen beats the live one about 80% of the way down, and the all-in one about 60%. */
const kingQueenThree: Spot = {
  id: "multiway.kq-side-pot-three-streets",
  hero: "BTN",
  cards: "Kc Qc",
  villains: { SB: { type: "rec", stack: 30 }, CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call, SB allin, BB fold, CO call, BTN call",
    flop: { cards: "Qd 7c 4s", acts: "CO check, BTN bet 35, CO call" },
    turn: { card: "2h", acts: "CO check, BTN bet 60, CO call" },
    river: { card: "9s", acts: "CO check" },
  },
};

export const SIDE_POT: Lesson = {
  id: "multiway.side-pot",
  title: "One of them's already all in",
  asks: "Someone's all in and two of us still have chips. Who am I betting at?",
  summary: "There are two pots. You can only bluff at one of them, and it's often empty.",
  teaches: ["side-pot"],
  steps: [
    {
      id: "missed-hearts",
      title: "$136, and all you've got is king-high",
      table: { spot: kingQueenDry },
      blocks: [
        {
          kind: "text",
          text: "The cutoff's been short all night. He raises to $10, you call with [Kh Qh], the big blind calls. The flop's [Jh 7h 2c] and he puts in his last $35. You've got a flush draw, so you call. The big blind calls too.\n\nThe turn's nothing, the river's nothing. The big blind has checked to you twice. There's $136 out there and you've missed.",
        },
        {
          kind: "question",
          question: {
            id: "bluff-it",
            think: "choose",
            concepts: ["bluff", "side-pot"],
            kind: "act",
            prompt: "$136 in the middle, $155 behind. The big blind has the same. Your move.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You've lost this one. Turn them over and lose it for free.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "Say it works. The big blind folds, the cutoff turns over a jack, and he drags the $136 past your king-high.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "The big blind may well fold. The other one can't. He's got no chips and no decision left.",
              },
            ],
            explain:
              "Look at *who* you'd be bluffing. The cutoff is going to showdown whatever you do. The best your bet can do is remove the big blind, and then you still have to beat a man who shoved $35 into $31.",
          },
        },
      ],
    },
    {
      id: "two-pots",
      title: "Two pots, two contests",
      table: { spot: kingQueenDry, at: { street: "flop", acts: 4 } },
      blocks: [
        {
          kind: "text",
          text: "When somebody's all in, the money splits.\n\nThe **main pot** is everything he matched, from everyone. All three of you are playing for it, and it's going to a showdown. The {side-pot} is whatever goes in after that. He isn't in it. It's between you and the big blind.",
        },
        {
          kind: "math",
          title: "Where the money is after the flop",
          lines: [
            { say: "His whole stack, matched by three of you", sum: "3 * 45", is: 135, unit: "$" },
            {
              say: "Plus the small blind's dollar: the main pot",
              sum: "135 + 1",
              is: 136,
              unit: "$",
            },
            { say: "The side pot", sum: "0", is: 0, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "It'd be different if there had been more to call. Say the pot's $40, you bet $50, a player with $30 calls all in and another calls the full $50. The main pot gets $30 from each of you: $130. The other $20 each, yours and the caller's, starts a side pot of $40.",
        },
        {
          kind: "question",
          question: {
            id: "count-the-side",
            think: "read",
            concepts: ["side-pot"],
            kind: "number",
            prompt:
              "$20 in the middle. You bet $30. One player calls all in for $18, and another calls the $30. How much is in the *side* pot?",
            hint: "What's left of each $30 after $18 of it goes in the main pot?",
            answer: 24,
            within: 0,
            unit: "$",
            explain:
              "$12 from you and $12 from the other caller. The main pot has the $20 plus three lots of $18, which is $74. When you look at the middle, get into the habit of seeing two piles.",
          },
        },
      ],
    },
    {
      id: "what-a-fold-buys",
      title: "What does a fold buy you?",
      table: { spot: kingQueenDry },
      blocks: [
        {
          kind: "text",
          text: "Folding the big blind isn't *quite* worthless. Now and then you beat the cutoff, and the big blind would have beaten you. Those times, getting rid of him wins you the $136.\n\nHow often is that? King-high beats a man who shoved that flop about twice in a hundred. Once in a while you'd have beaten the big blind too, and won it by checking. So call it two in a hundred and you're being kind to the bluff.",
        },
        {
          kind: "math",
          title: "A $45 bluff into an empty side pot",
          lines: [
            { say: "What's in the side pot", sum: "0", is: 0, unit: "$" },
            {
              say: "He folds, and you beat the cutoff, at best",
              sum: "0.02 * 136",
              is: 3,
              unit: "$",
            },
            { say: "So a bluff that works wins, at most", is: 3, unit: "$" },
            { say: "A bluff that's called loses", is: 45, unit: "$" },
            { say: "It has to work at least", sum: "45 / (45 + 3)", is: 94, unit: "%" },
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "What you can win by bluffing",
          text: "The side pot, plus the main pot only for the times *you beat the all-in player*. With an empty side pot and a hand that beats nobody, that's a few dollars.",
        },
        {
          kind: "question",
          question: {
            id: "which-bluff",
            think: "predict",
            concepts: ["side-pot", "fold-equity"],
            kind: "choice",
            prompt: "Which of these would make betting the king-queen a real idea?",
            options: [
              {
                id: "bigger",
                label: "A bigger bet, so the big blind really does fold",
                verdict: "wrong",
                why: "Now you're risking $155 to win $3.",
              },
              {
                id: "main",
                label: "A bigger main pot, say $300",
                verdict: "wrong",
                why: "Two in a hundred of $300 is $6. It isn't yours to steal, however big it gets.",
              },
              {
                id: "side",
                label: "$100 that you and the big blind had already put in the side",
                verdict: "best",
                why: "That can be won with nothing, and only one person has to fold.",
              },
            ],
            explain:
              "The number in the middle of the table says $136 and your eyes go straight to it. For a bluff, it might as well be on the next table.",
          },
        },
      ],
    },
    {
      id: "checking-is-not-a-rule",
      title: "So we check it down?",
      table: { spot: aceJackTurn },
      blocks: [
        {
          kind: "text",
          text: "Plenty of people learn that much and turn it into a law: somebody's all in, so everybody checks. It costs them a fortune.\n\nTake the same hand back to the turn and give yourself [Ac Jc]. Top pair, top kicker. The big blind called $35 on that flop with a jack, a seven, a draw, something. He checks.",
        },
        {
          kind: "question",
          question: {
            id: "ace-jack-turn",
            think: "choose",
            concepts: ["value-bet", "side-pot"],
            kind: "act",
            prompt: "$136 in the main pot, nothing in the side, $155 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "“Let's get him out together.” Get who out? He's all in. All you've done is let ten-nine have a free go at $136.",
              },
              {
                id: "sixty",
                act: "bet",
                size: 0.45,
                verdict: "best",
                why: "$60. You're about 86% against the big blind, and he pays with worse jacks, sevens and hearts.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "It gets called less, and by a bit better. Still a lot more than checking makes.",
              },
            ],
            explain:
              "Two good things happen. When he calls, you're a big favourite for everything in the *side*. When he folds, one fewer hand can run you down for the $136.",
          },
        },
        {
          kind: "text",
          text: "And look at what the main pot does for you here. He has to call $60, and he's looking at $196. That price is what drags the worse hands in. It's the same thing that ruins your bluffs: nobody likes folding a pair when there's a mountain in the middle.",
        },
      ],
    },
    {
      id: "lose-one-win-one",
      title: "Lose the big one, win the small one",
      table: { spot: aceJackNit },
      blocks: [
        {
          kind: "text",
          text: "Same ace-jack, same turn. But the man who's all in is a {nit}, and nits don't shove $35 with hope. You're a bit under even money against him now. He could easily have kings, or sevens full of himself.\n\nThe big blind is the same loose fellow as before, and he checks.",
        },
        {
          kind: "question",
          question: {
            id: "nit-is-in",
            think: "goal",
            concepts: ["side-pot", "value-target"],
            kind: "choice",
            prompt: "You might be beaten for the main pot. Does that change your bet?",
            options: [
              {
                id: "stop",
                label: "Yes. If the nit has me beat I'm throwing good money after bad",
                verdict: "wrong",
                why: "None of the new money goes to him. He can't win a dollar of it.",
              },
              {
                id: "same",
                label: "No. The bet's at the big blind, and I'm still way ahead of him",
                verdict: "best",
                why: "86% against the only person who can win this money off you.",
              },
              {
                id: "smaller",
                label: "Yes. I'd bet a token $15 to be careful",
                verdict: "wrong",
                why: "Careful of whom? The nit's finished betting for the night.",
              },
            ],
            explain:
              "Bet the same $60. If the nit shows a set you lose the $136, and that was settled on the flop. Meanwhile king-jack has paid you $60, and you win that with the *second-best* hand at the table.",
          },
        },
        {
          kind: "compare",
          head: ["You're betting", "You need to beat"],
          rows: [
            ["For value", "The big blind's calls. Nobody else"],
            ["As a bluff, side pot empty", "The all-in player, at showdown"],
            ["As a bluff, side pot full", "Nobody, for the side pot"],
          ],
        },
      ],
    },
    {
      id: "something-to-steal",
      title: "Now there's something in there",
      table: { spot: queenJackSteal },
      blocks: [
        {
          kind: "text",
          text: "Different hand. The small blind shoved $25 before the flop, and you and a nit called. $77 in the main pot. On [Td 6c 3s] you bet $25 with your [Qs Js] and the nit called, so there's $50 on the *side*. You both checked the turn. The river's the [Ac], and he checks again.\n\nQueen-high isn't beating the small blind. Forget the $77.",
        },
        {
          kind: "math",
          title: "$25 at the side pot",
          lines: [
            { say: "What you can win", sum: "2 * 25", is: 50, unit: "$" },
            { say: "It has to work", sum: "25 / (50 + 25)", is: 33, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "steal-the-side",
            think: "choose",
            concepts: ["bluff", "scare-card", "nit"],
            kind: "act",
            prompt:
              "The nit called the shove before the flop without re-raising, called your $25, then checked twice. The ace just came.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Queen-high wins neither pot. There's $50 sitting here with one careful person guarding it.",
              },
              {
                id: "twenty-five",
                act: "bet",
                size: 0.2,
                verdict: "best",
                why: "$25 to win $50. He's got nines to queens most of the time and he's just seen an ace.",
              },
              {
                id: "one-thirty",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "$125 to win $50. The nines were folding to $25, and an ace isn't folding to anything.",
              },
            ],
            explain:
              "It's an ordinary river bluff, once you've cleared the main pot out of your head. One opponent, a card he hates, a price of one in three. You'll lose the $77 to the small blind a moment later and still be up on the river.",
          },
        },
      ],
    },
    {
      id: "he-bets-into-nothing",
      title: "When he bets into nothing",
      table: { spot: tensLed },
      blocks: [
        {
          kind: "text",
          text: "Turn it round. Back at the first table, with [Tc Td]. It went check, check on the turn. Now the river's the [5d] and the big blind *bets* $60. The side pot was empty until he did that.\n\nYou know what a bluff wins there. So does he, more or less. Even people who've never done the sum can feel that the man who's all in isn't going anywhere.\n\nSo price it the way you'd bet it: one pile at a time.",
        },
        {
          kind: "question",
          question: {
            id: "tens-facing-lead",
            think: "choose",
            concepts: ["side-pot", "bluff-catcher"],
            kind: "act",
            prompt: "$60 to call. $136 in the main pot, and his $60 on the side.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The side pot is $60 to win $60, against somebody who bet into nothing. The big pile needs you to beat both of them, and tens hardly ever do.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$196 looks like a lovely price. Most of it you only win by beating two hands at once.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "You'd be risking $155 to win the $60 he just put in. The $136 stays where it is, because the man all in can't fold.",
              },
            ],
            explain:
              "A bet into a dry side pot is about the most honest bet in poker. He wants to be called, because being called is nearly the only way it makes money. Two pair, a set, a straight he picked up, a good jack. A better jack of your own can look him up. Tens can't, though they're not as far off as you'd think. Here's the sum.",
          },
        },
        {
          kind: "math",
          title: "Tens, one pile at a time",
          lines: [
            { say: "The side pot, if you call", sum: "60 + 60", is: 120, unit: "$" },
            {
              say: "Say you beat him a bit over one time in three",
              sum: "0.37 * 120",
              is: 44,
              unit: "$",
            },
            {
              say: "And both of them one time in twenty, for the main",
              sum: "0.05 * 136",
              is: 7,
              unit: "$",
            },
            { say: "You get back, for your $60", sum: "44 + 7", is: 51, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Nine dollars short. Most of what you get back comes from the *side*, so the big blind is the one to think about. If he's the sort who'd bet a seven here, and you beat him 45% of the time, it comes to $61 and you can call.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“Shall we just check it down?”",
          text: "Don't say it, even at a table of friends. Two players agreeing how to play against a third is cheating him, and he's sitting right there with no chips. You'll usually check your missed hands anyway, for your own reasons. Keep the reasons to yourself, and bet when you've got it.",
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
            id: "dry-side-what-if",
            title: "The river, with one man all in",
            start: {
              table: { spot: kingQueenDry },
              question: {
                id: "start",
                think: "choose",
                concepts: ["side-pot"],
                kind: "act",
                prompt: "King-queen, missed. The big blind checks. $136, none of it in the side.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "There's nothing here you can win without a better hand.",
                  },
                  {
                    id: "third",
                    act: "bet",
                    size: 0.33,
                    verdict: "wrong",
                    why: "$45 to win about $3.",
                  },
                ],
                explain: "Check, lose, next hand.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "The man all in is a {maniac}, who's shoved four of his last eight hands.",
                table: { spot: maniacAllIn },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "side-pot"],
                  kind: "act",
                  prompt: "Same king-high. It might even be good against him.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "King-high beats him about one time in five. Then the big blind folds only half the time.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "Better than it was. It now wins about $20 when it works, and still costs $45 when it doesn't.",
                    },
                  ],
                  explain:
                    "One time in five you beat the maniac, and some of those you beat the big blind as well and don't need the bluff. So folding him out is worth about 15% of $136, or $20. $45 to win $20 has to work about seven times in ten. The big blind called a flop bet and he's getting a huge price. He won't go that often.",
                },
                shift:
                  "The cutoff's hand got a lot weaker, so a fold from the big blind is worth seven times what it was. Seven times nearly nothing still isn't $45.",
              },
              {
                id: "ace-jack",
                changes: "cards",
                from: "start",
                say: "The ordinary {rec}'s all in again. You've got [Ac Jc] on the same river, and the big blind checks.",
                table: { spot: aceJackRiver },
                question: {
                  id: "ace-jack",
                  think: "choose",
                  concepts: ["value-bet", "side-pot"],
                  kind: "act",
                  prompt: "Top pair, top kicker. Side pot still empty.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "He has worse jacks and sevens and he's not going to bet them for you.",
                    },
                    {
                      id: "sixty",
                      act: "bet",
                      size: 0.45,
                      verdict: "best",
                      why: "$60. Whatever the cutoff has, the big blind's king-jack still has to pay *you*.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Fewer calls, bigger ones. It comes out about the same.",
                    },
                  ],
                  explain:
                    "The pot was empty for the bluff and it's empty now. A bluff needs something in there already. A value bet brings its own.",
                },
                shift:
                  "Who you're betting at is the same one person. You've gone from wanting him to fold to wanting him to call, and only one of those was ever worth money.",
              },
              {
                id: "he-leads",
                changes: "action",
                from: "last",
                say: "You've got the ace-jack, but this time he doesn't check. He bets $60 into the empty side pot.",
                table: { spot: aceJackLed },
                question: {
                  id: "he-leads",
                  think: "choose",
                  concepts: ["pot-odds", "side-pot"],
                  kind: "act",
                  prompt: "$60 to you, $196 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Too much respect. You beat his worse jacks, and that's the side pot. You also beat a lot of what's all in.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You beat him more often than not, which pays for the call by itself. About three times in ten you beat both and get the $136 too.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "He isn't bluffing. The hands that call $95 more are the ones that beat you.",
                    },
                  ],
                  explain:
                    "Believe the bet, and call it anyway. He has a real hand. King-jack and queen-jack are real hands, and he thinks so too. Do the piles: about 0.6 of the $120 on the side is $72, and 0.3 of the $136 is another $41. That's $113 for $60. Tens lost to those same jacks, and that's the whole difference.",
                },
                shift:
                  "His check left you free to bet. His bet says he likes his cards, so raising is off and it's down to the price.",
              },
            ],
            lesson:
              "Ask what a fold would win you before you ask how likely it is. With someone all in, the answer's usually “not much”.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "See two piles. The all-in player can't fold, and can't win the side pot.",
    "A bluff wins the side pot, plus the main one only when you beat the all-in hand.",
    "“Somebody's all in, so we check” isn't a rule. Bet your good hands at the one who still has chips.",
    "If he bets into an empty side pot, he usually has it. Price your call one pile at a time.",
  ],
  drills: [
    {
      id: "two-piles",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "side",
          think: "read",
          concepts: ["side-pot"],
          kind: "number",
          prompt:
            "$31 in the middle on the flop. You bet $40, a short stack calls all in for $22, and the big blind calls $40. What's in the side pot?",
          answer: 36,
          within: 0,
          unit: "$",
          explain: "$18 more from you than he could match, and $18 more from the big blind.",
        },
        {
          id: "main",
          think: "read",
          concepts: ["side-pot"],
          kind: "number",
          prompt: "And the main pot, the one all three of you can win?",
          hint: "The $31, and three lots of what the short stack had.",
          answer: 97,
          within: 0,
          unit: "$",
          explain:
            "$31 + 3 × $22 = $97. From here on, any bluff you make at the big blind is a bluff at $36, whatever the pile looks like.",
        },
      ],
    },
    {
      id: "good-idea-or-not",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "good-idea-or-not",
          think: "goal",
          concepts: ["side-pot", "bluff", "value-bet"],
          kind: "sort",
          prompt:
            "One player's all in, one still has chips and checks to you on the river. Is a bet worth making?",
          buckets: [
            { id: "yes", label: "Worth betting" },
            { id: "no", label: "Check" },
          ],
          items: [
            {
              id: "missed-empty",
              label: "Missed draw, nothing in the side pot",
              in: "no",
              why: "The best result is that you lose to one person instead of two.",
            },
            {
              id: "two-pair",
              label: "Two pair, nothing in the side pot, and he calls too much",
              in: "yes",
              why: "Your bet puts something in it.",
            },
            {
              id: "missed-full",
              label: "Missed draw, $90 in the side pot, and he's folded two rivers tonight",
              in: "yes",
              why: "Now it's an ordinary bluff at $90.",
            },
            {
              id: "beaten-main",
              label: "A strong top pair, though you think the all-in player has a set",
              in: "yes",
              why: "He can keep the main pot. The bet isn't at him.",
            },
            {
              id: "second-pair",
              label: "Second pair, nothing in the side, and he only calls with better",
              in: "no",
              why: "Worse folds, better calls. No side pot trick rescues that.",
            },
          ],
          explain:
            "For value, look at the one with chips. For a bluff, look at the side pot. The big pile in the middle doesn't decide any of these.",
        },
      ],
    },
    {
      id: "friend-checks-the-nuts",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "friend-checks-the-nuts",
          think: "goal",
          concepts: ["side-pot", "value-bet"],
          kind: "choice",
          prompt:
            "Someone's all in for $30. You and a station see it to the river and you make a full house. You check it back, out of habit. What did that cost you?",
          options: [
            {
              id: "nothing",
              label: "Nothing. I win the pot either way",
              verdict: "wrong",
              why: "You win *a* pot. There was a second one and you didn't open it.",
            },
            {
              id: "main",
              label: "Some of the main pot, since a bet would have built it",
              verdict: "wrong",
              why: "The main pot was finished the moment he ran out of chips.",
            },
            {
              id: "side",
              label: "Whatever the other one would have called",
              verdict: "best",
              why: "Which, being a station, was plenty.",
            },
          ],
          explain:
            "The person all in changes who can win your bet. He doesn't change whether the other one will pay it.",
        },
      ],
    },
    {
      id: "steal-run",
      tags: {
        level: 2,
        players: ["nit", "rec"],
        street: "river",
        position: "in",
        pot: "3bet",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "steal-the-side",
        title: "Queen-high and an ace",
        start: {
          table: { spot: queenJackSteal },
          question: {
            id: "start",
            think: "read",
            concepts: ["nit", "range"],
            kind: "choice",
            prompt:
              "$77 main, $50 side. The nit called $25 on [Td 6c 3s], and has checked the turn and the ace. What does he mostly have?",
            options: [
              {
                id: "ace",
                label: "An ace, playing it safe",
                verdict: "wrong",
                why: "Ace-ten, now and then. Ace-king usually re-raised the shove, and it doesn't call flops for fun.",
              },
              {
                id: "pairs",
                label: "A pocket pair that hates the ace",
                verdict: "best",
                why: "Nines, jacks, queens. Good enough to call the shove, not good enough to be happy now.",
              },
              {
                id: "set",
                label: "A set he's waiting to spring",
                verdict: "wrong",
                why: "He's had two streets to spring it.",
              },
            ],
            explain: "And that's a hand he folds, to a small bet, with a sad little nod.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "Same bets, same ace. The person with chips is a {station}.",
            table: { spot: queenJackStation },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station", "bluff"],
              kind: "act",
              prompt: "$50 on the side, and she checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "She has a ten, or sixes, or an ace. None of those has ever been folded by her.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.2,
                  verdict: "wrong",
                  why: "It needs one fold in three. She doesn't do one in three.",
                },
              ],
              explain: "The side pot's worth stealing and there's a guard on it who doesn't sleep.",
            },
            shift:
              "The sum's the same: $25 to win $50. The other half of a bluff, somebody who folds, just went missing.",
          },
          {
            id: "empty",
            changes: "action",
            from: "start",
            say: "The nit's back. But this time you both checked the flop, so nothing ever went in the side.",
            table: { spot: queenJackEmpty },
            question: {
              id: "empty",
              think: "choose",
              concepts: ["side-pot", "bluff"],
              kind: "act",
              prompt: "$77 in the middle. The nit checks the ace, looking miserable.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "He'd fold. And you'd win nothing, and then lose to the small blind.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "wrong",
                  why: "A bluff that works four times in five and still loses money. Quite an achievement.",
                },
              ],
              explain:
                "He folds just as often as he did before. It's what the fold *wins* that went from $50 to nothing.",
            },
            shift:
              "Same nit, same hand, same fold. This is why you ask what's in the side pot first.",
          },
        ],
        lesson:
          "A bluff needs somebody who'll fold and something to win when they do. An all-in player can take away the second without you noticing.",
      },
    },
    {
      id: "what-can-he-not-win",
      table: { spot: aceJackNit },
      tags: {
        level: 2,
        players: ["nit", "rec"],
        street: "turn",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "both-results",
          think: "predict",
          concepts: ["side-pot"],
          kind: "choice",
          prompt:
            "You bet $60 with ace-jack and the big blind calls. At showdown the nit has [7s 7d], the big blind has [Kd Jd]. Who gets what?",
          options: [
            {
              id: "nit-all",
              label: "The nit wins everything with his set",
              verdict: "wrong",
              why: "He put in $45. He can only win $45 from each of you.",
            },
            {
              id: "split",
              label: "The nit wins the $136, and I win the $120 on the side",
              verdict: "best",
              why: "Best hand of all three takes the main. Best hand of you two takes the side.",
            },
            {
              id: "bb",
              label: "The nit wins the $136, and we split the side",
              verdict: "wrong",
              why: "Your ace plays against his king.",
            },
          ],
          explain:
            "You lose $45 to the nit and win $60 off the big blind. Up $15 on the hand with the second-best cards.",
        },
        {
          id: "nit-act",
          think: "choose",
          concepts: ["value-bet", "side-pot"],
          kind: "act",
          prompt: "So: the turn, nothing on the side yet, and he checks to you.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You'd be playing scared of a man who can't take another dollar from you.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.45,
              verdict: "best",
              why: "$60 at the big blind. He's the only one listening.",
            },
          ],
          explain:
            "The better the all-in player's range gets, the more the side pot matters to you.",
        },
      ],
    },
    {
      id: "king-queen-down",
      table: { spot: kingQueenThree },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        position: "in",
        pot: "3bet",
        multiway: true,
      },
      questions: [
        {
          id: "flop",
          at: { street: "flop", acts: 1 },
          think: "choose",
          concepts: ["value-bet", "side-pot"],
          kind: "act",
          prompt:
            "The small blind shoved $30 before the flop, and you and the cutoff called. You flop top pair. The cutoff checks. $92 in the main pot, $170 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "The cutoff has sevens, tens and worse queens, and three streets to pay you with.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.38,
              verdict: "best",
              why: "$35. He sees $127 and a queen on the board and thinks he's getting a bargain.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$170 into nothing. Only ace-queen and better say yes.",
            },
          ],
          explain:
            "Forget the small blind, he's a passenger. You're playing a heads-up pot against the cutoff that starts at zero, and you've got a good hand in it.",
        },
        {
          id: "turn",
          at: { street: "turn", acts: 1 },
          think: "choose",
          concepts: ["value-target", "side-pot"],
          kind: "act",
          prompt:
            "He called. The turn's the [2h] and he checks. $92 main, $70 on the side, $135 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "It keeps him in with sevens for one more bet later. You're leaving a street on the table for it.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.37,
              verdict: "best",
              why: "$60. Queen-jack, queen-ten and stubborn tens all pay, and it leaves a small river bet.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.1,
              verdict: "wrong",
              why: "$16 at somebody who's just called $35. Ask for more.",
            },
          ],
          explain:
            "The size to think about is $60 into the $70 you two have built. That's a normal turn bet. Measured against everything on the table it only looks small, and that helps him call.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["thin-value", "side-pot"],
          kind: "act",
          prompt:
            "Say you bet the $60 and he called. The river's the [9s], he checks. $92 main, $190 on the side, $75 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You beat him about three times in four, and he's getting nearly five to one.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "$75. Any queen calls. So does the pair of tens that's come this far.",
            },
          ],
          explain:
            "If the small blind has ace-queen you'll lose the $92 and win the $340. Most people would take that trade on any given Friday.",
        },
      ],
    },
    {
      id: "lead-with-what",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "lead-with-what",
          think: "read",
          concepts: ["side-pot", "read"],
          kind: "pick",
          prompt:
            "One player all in, side pot empty, river. A rec bets $50 into it. Which hands does he usually have?",
          options: [
            {
              id: "two-pair",
              label: "Two pair or better",
              right: true,
              why: "He wants paying and this is the only way to get paid.",
            },
            {
              id: "missed",
              label: "A missed flush draw",
              right: false,
              why: "He'd be bluffing for nothing. He may not know why, but he can feel it.",
            },
            {
              id: "top-pair",
              label: "Top pair with a good kicker",
              right: true,
              why: "Bets like this too, thinking you've got a worse one.",
            },
            {
              id: "third-pair",
              label: "Third pair, to see where he stands",
              right: false,
              why: "That hand's delighted to see a free showdown.",
            },
          ],
          explain:
            "Fold what only beats a bluff. Call with what beats a good top pair, if the all-in player isn't likely to have you both crushed.",
        },
      ],
    },
    {
      id: "tens-again",
      table: { spot: tensLed },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "whose-hand",
          think: "read",
          concepts: ["side-pot"],
          kind: "choice",
          prompt:
            "Pocket tens on [Jh 7h 2c 3s 5d]. The cutoff's all in, and the big blind has just bet $60 at you. If you call, whose hands do you have to beat to win the $136?",
          options: [
            {
              id: "bb",
              label: "The big blind's. He's the one betting",
              verdict: "wrong",
              why: "Beat only him and you win $120: his $60 and yours.",
            },
            {
              id: "co",
              label: "The cutoff's. It's his pot",
              verdict: "wrong",
              why: "It's everybody's pot. He just stopped paying into it.",
            },
            {
              id: "both",
              label: "Both of them",
              verdict: "best",
              why: "All three hands go up for that one.",
            },
          ],
          explain:
            "So $196 for $60 isn't one price, it's two. The side is $60 to win $60: you need to beat him half the time, a bit less with some help from the main pot. The main pot helps only when you beat both, and against a man who shoved a flop with a jack on it, tens don't do that much. You'd need to have seen this big blind bet worse than tens here. Otherwise fold.",
        },
      ],
    },
    {
      id: "say-it-to-a-friend",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "say-it-to-a-friend",
          think: "goal",
          concepts: ["side-pot"],
          kind: "say",
          prompt:
            "A friend's cross with you. Someone was all in, you bet the turn, he folded, and he'd have made a flush. “We're supposed to check it down!” What do you tell him?",
          model:
            "I had top pair and you had a draw. If I check, you get a free card at a $136 pot. If you call, there's a second pot that only we're playing for and I'm ahead in it. I'm not on your side against him. If I'd had nothing I'd have checked, because there was nothing in the side pot to steal.",
          points: [
            "Betting was for the side pot, or to stop him drawing free at the main one",
            "You and he aren't a team",
            "You'd have checked a missed hand, and you can say why",
          ],
          explain:
            "Checking it down makes sense in one place: late in a tournament, when knocking somebody out pays you both. On a Friday it doesn't pay you anything.",
        },
      ],
    },
  ],
};

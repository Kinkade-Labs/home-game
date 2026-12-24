import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { missed } from "./spots";

/** The same hand on the turn, checked to you. */
const onTurn = { street: "turn", acts: 1 } as const;

const againstStation = vary(missed, {
  id: "math.missed-station",
  villains: { HJ: { type: "station", notes: "Called a river bet with ace-high tonight. Won." } },
});
const aceEight = vary(missed, { id: "math.missed-a8", cards: "Ah 8h" });
const sevenRiver = vary(missed, {
  id: "math.missed-seven",
  line: { river: { card: "7c", acts: "HJ check" } },
});

export const aceHighNit: Spot = {
  id: "math.bluff-ace-high-nit",
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    BB: { type: "nit", notes: "Folds the flop or gets to the river. Not much in between." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 8c 4d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2h", acts: "BB check" },
  },
};

export const openEndTurn: Spot = {
  id: "math.bluff-jt-turn",
  hero: "CO",
  cards: "Jd Td",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls flops with any pair. Lets go of small ones when it gets expensive.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qc 9s 3h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2d", acts: "BB check" },
  },
};
const openEndRiver = vary(openEndTurn, {
  id: "math.bluff-jt-river",
  line: {
    turn: { card: "2d", acts: "BB check, CO check" },
    river: { card: "4c", acts: "BB check" },
  },
});
const openEndNit = vary(openEndTurn, {
  id: "math.bluff-jt-short",
  villains: { BB: { stack: 45 } },
});

export const BREAK_EVEN: Lesson = {
  id: "math.break-even",
  title: "How often does this bluff have to work?",
  asks: "What does this bet need?",
  summary: "Count bets in the pot, add one. Then ask if you believe it about this person.",
  teaches: ["break-even", "fold-equity", "semi-bluff", "mdf"],
  needs: ["math.price", "math.combos"],
  steps: [
    {
      id: "missed",
      title: "Nine-high, and it's on you",
      table: { spot: missed },
      blocks: [
        {
          kind: "text",
          text: "You called his raise with [9h 8h], bet the [Kh 7h 2c] flop, and got called. The [4s] went check, check. The river's the [Jc] and he checks a third time.\n\nThe hearts never came and nine-high wins nothing. If this pot's going to be yours, it's because he folds.",
        },
        {
          kind: "question",
          question: {
            id: "pot-bluff",
            think: "predict",
            concepts: ["break-even"],
            kind: "number",
            prompt: "You bet $47 into $47. How often does he have to fold for that to break even?",
            hint: "Do it twice. One works, one doesn't. Where are you?",
            answer: 50,
            within: 2,
            unit: "%",
            explain:
              "Works once, you win $47. Fails once, you lose $47. So half the time is dead even, and that's the {break-even|break-even point}. Every fold past half is profit.",
          },
        },
      ],
    },
    {
      id: "add-one",
      title: "Same trick, one bet fewer",
      table: { spot: missed },
      blocks: [
        {
          kind: "text",
          text: "For a call you counted his bets in the pot and added two. For a bluff, count **your** bets in the pot and add one. It has to work one time in that many.",
        },
        {
          kind: "math",
          title: "$15 into $47",
          lines: [
            { say: "Quick: three $15s in there, plus one", sum: "1 / 4", is: 25, unit: "%" },
            {
              say: "Exact: your bet, over the pot plus your bet",
              sum: "15 / (47 + 15)",
              is: 24.2,
              unit: "%",
            },
          ],
        },
        {
          kind: "compare",
          head: ["Size", "Your bluff needs", "Their call needs"],
          rows: [
            ["A third", "1 in 4", "1 in 5"],
            ["Half", "1 in 3", "1 in 4"],
            ["Two-thirds", "2 in 5", "2 in 7"],
            ["The pot", "1 in 2", "1 in 3"],
            ["Twice the pot", "2 in 3", "2 in 5"],
          ],
          note: "Why one fewer? When they call they get their own chips back if they win. When your bluff gets called, yours are gone.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Two sums that look like one",
          text: "A call asks how often **you** have to be good. A bluff asks how often **they** have to go away. “I'm getting a good price on this bluff” is somebody mixing them up out loud.",
        },
      ],
    },
    {
      id: "do-you-believe-it",
      title: "The bar's easy. Do you believe it?",
      table: { spot: missed },
      blocks: [
        {
          kind: "text",
          text: "So $15 needs one fold in four, $47 needs one in two, $94 needs two in three. That part is arithmetic, and nobody loses money on it.\n\nThe other part is him. Don't invent a percentage. Go through what he's got left and drop each hand on one side or the other. He raised, called one bet and checked three times.",
        },
        {
          kind: "question",
          question: {
            id: "who-folds",
            think: "predict",
            concepts: ["fold-equity", "combo"],
            kind: "sort",
            prompt:
              "You bet the full $47. He's a {rec} who's shown everyone an eight he folded on a river.",
            buckets: [
              { id: "calls", label: "Calls" },
              { id: "folds", label: "Folds, mostly" },
            ],
            items: [
              {
                id: "kings",
                label: "Slow kings: K-Q, K-T, K-9 suited",
                hands: "KQs, KTs, K9s",
                in: "calls",
              },
              {
                id: "jacks",
                label: "Hands the river helped: jacks, and jack-high hearts",
                hands: "JJ, AhJh, QhJh, JhTh",
                in: "calls",
              },
              {
                id: "middle",
                label: "Tens, nines, eights",
                hands: "TT, 99, 88",
                in: ["folds", "calls"],
                why: "Here's the guess in the whole thing. Give him half.",
              },
              {
                id: "sevens",
                label: "Ace-seven, eight-seven suited",
                hands: "A7s, 87s",
                in: "folds",
              },
              { id: "small", label: "Sixes, fives, threes", hands: "66, 55, 33", in: "folds" },
              {
                id: "hearts",
                label: "Hearts that missed, like yours",
                hands: "AhQh, AhTh, Ah5h, Ah3h, QhTh",
                in: "folds",
              },
            ],
            explain:
              "15 call for sure, 29 fold, and 12 are arguing with themselves. Split those and it's 35 folds out of 56, about 62%. You needed 50. If every ten, nine and eight calls, you're still at 52.",
          },
        },
        {
          kind: "text",
          text: "What you make from the times they fold is called {fold-equity|fold equity}. Look where it came from: his cards and his habits. Yours didn't come into it.",
        },
      ],
    },
    {
      id: "small-ones",
      title: "What about just $15?",
      table: { spot: missed },
      blocks: [
        {
          kind: "text",
          text: "Cheaper bar, one in four. But go back to the piles and ask again at $15. The missed hearts fold. The sixes and fives might. The sevens, eights, nines and tens all have a look, because $15 isn't enough to make anybody sad.\n\nThat's something like one fold in four, so you'd be bluffing for nothing. The lower bar came with fewer people jumping over it.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Bar and belief, at each size",
          text: "Every size has a number it needs and a number you think you'll get. Bet where the gap is widest. Here that's the pot: needs 50, gets about 60.",
        },
        {
          kind: "question",
          question: {
            id: "he-called",
            think: "choose",
            concepts: ["break-even", "variance"],
            kind: "choice",
            prompt:
              "You bet the $47, he thinks, and calls with king-ten. What do you do about it next time?",
            options: [
              {
                id: "stop",
                label: "Stop: he doesn't fold enough for this",
                verdict: "wrong",
                why: "He was always calling with king-ten. It was on your list. The list gets called about four times in ten.",
              },
              {
                id: "again",
                label: "The same again, unless he showed me something off the list",
                verdict: "best",
                why: "A pot-size bluff that works 60% of the time fails 40%. If he'd called with fives, that's news.",
              },
              {
                id: "smaller",
                label: "Bet smaller, so it costs less when it fails",
                verdict: "wrong",
                why: "It costs less and fails far more often. You'd be saving money on the way to losing it.",
              },
            ],
            explain:
              "Good bluffs get called all the time. What matters is **what** called. King-ten was in the pile you'd already given up on. Pocket fives would mean the pile was wrong.",
          },
        },
      ],
    },
    {
      id: "with-outs",
      title: "It needs less when you have outs",
      table: { spot: missed, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Back up one street. It's the turn, he's just checked, and you've still got nine hearts coming. If you bet the pot here and he calls, you're not dead. You win about one of those in five.\n\nThat's a {semi-bluff}, and the outs pay part of the bill.",
        },
        {
          kind: "math",
          title: "$47 into $47 with a one-in-five draw",
          lines: [
            { say: "The pot if he calls", sum: "47 * 3", is: 141, unit: "$" },
            { say: "Your fifth of it", sum: "141 / 5", is: 28, unit: "$" },
            { say: "So a call really costs you", sum: "47 - 28", is: 19, unit: "$" },
            { say: "It has to work", sum: "19 / (47 + 19)", is: 29, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "From one time in two to under one in three, just for holding a draw. (This pretends there's no river betting. If a heart comes and he pays you, it's lower still. If you'd have to fold to a raise, it's higher.)\n\nThe five-second version: a flush draw takes about 20 points off a pot-size bluff. A half-pot one it nearly pays for by itself.",
        },
        {
          kind: "question",
          question: {
            id: "why-lower",
            think: "predict",
            concepts: ["semi-bluff", "break-even"],
            kind: "choice",
            prompt: "On the river the same bet with the same cards needs 50% again. What happened?",
            options: [
              {
                id: "no-cards",
                label: "No more cards: when he calls, I lose all of it",
                verdict: "best",
                why: "The fifth of the pot you owned on the turn is gone.",
              },
              {
                id: "stronger",
                label: "His {range} got stronger on the way",
                verdict: "wrong",
                why: "He checked again. If anything it's weaker. The bar doesn't care, though, only the belief does.",
              },
              {
                id: "bigger",
                label: "The pot got bigger, so the bluff costs more",
                verdict: "wrong",
                why: "It's the same $47 on both streets.",
              },
            ],
            explain:
              "Bluffs are cheapest while there are still cards to come. That's most of the argument for betting your draws early.",
          },
        },
      ],
    },
    {
      id: "whole-plan",
      title: "Three bets is one big bluff",
      blocks: [
        {
          kind: "text",
          text: "One more place people get caught. You bluff the flop, the turn and the river, and each time you ask what **this** bet needs. The last one always looks fine, because the pot's huge by then. Some of that pot is you.",
        },
        {
          kind: "math",
          title: "$12, then $30, then $80, starting from $23",
          lines: [
            { say: "The river bet alone, into $107", sum: "80 / (107 + 80)", is: 43, unit: "%" },
            { say: "All you put in", sum: "12 + 30 + 80", is: 122, unit: "$" },
            { say: "All that isn't yours by then", sum: "23 + 12 + 30", is: 65, unit: "$" },
            {
              say: "The plan, if he only ever folds rivers",
              sum: "122 / (65 + 122)",
              is: 65,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "On the river itself, 43% is the right question, because the first $42 is gone either way. On the **flop**, when you're deciding whether to start, the question is 65%. Real people fold on every street, which helps. But don't start a three-street bluff on the strength of what the last bet needs.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "If someone says “minimum defence”",
          text: "They mean the other side of this sum. If a pot-size bluff needs half, then to stop you profiting with any two cards they'd have to keep half their hands. It's called {mdf}, it's what a solver does, and nobody you play with is doing it. That gap is where bluffs make their money.",
        },
      ],
    },
    {
      id: "change-it",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "missed-run",
            title: "Nine-high on the river",
            start: {
              table: { spot: missed },
              question: {
                id: "start",
                think: "choose",
                concepts: ["break-even", "fold-equity"],
                kind: "act",
                prompt: "$47 in there. He's checked three times.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Nine-high never wins a showdown here. That's $47 you're not even asking for.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    size: 0.33,
                    verdict: "wrong",
                    why: "Needs one in four and gets about one in four. A lot of effort for nothing.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "best",
                    why: "Needs half. You counted about 60%.",
                  },
                  {
                    id: "double",
                    act: "bet",
                    size: 2,
                    verdict: "fine",
                    why: "Needs two in three. The tens and nines go for sure, but they mostly went for $47.",
                  },
                ],
                explain:
                  "The pot-size bet folds the middle of his hands. Smaller doesn't, and bigger pays extra for folds you already had.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same hand, and it's a {station} checking to you.",
                table: { spot: againstStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["break-even", "station"],
                  kind: "act",
                  prompt: "He's checked three times, too.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "You lose nothing more. He called with ace-high tonight, so sixes aren't going anywhere.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "One fold in four is still more than he's selling.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "It needs half his hands to fold. He folds the hearts that missed, and that's five of them.",
                    },
                  ],
                  explain:
                    "The bars are exactly where they were: 25, 50, 67. He clears none of them. Losing a $47 pot with nine-high is normal. Losing $94 isn't.",
                },
                shift:
                  "Not one number in the sum changed. The belief did, and it took every size with it.",
              },
              {
                id: "ace-eight",
                changes: "cards",
                from: "start",
                say: "The rec again. You have [Ah 8h] this time, so you missed with an ace.",
                table: { spot: aceEight },
                question: {
                  id: "ace-eight",
                  think: "choose",
                  concepts: ["break-even", "showdown-value"],
                  kind: "act",
                  prompt: "Now you might win if it goes check, check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You beat his missed hearts and nothing else: about one hand in fourteen. It's worth roughly $3.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "It folds the hands you beat and gets called by the ones you don't.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "It still folds most of what beats you, and that's worth more than the odd showdown.",
                    },
                  ],
                  explain:
                    "The bluff has to beat what checking earns, and with nine-high that was zero. Here it's about $3, so the bar goes from 50 to about 54%. You're still over it. If ace-high were good half the time, you'd check and be glad to.",
                },
                shift:
                  "Same bet, higher bar. A hand that sometimes wins for free has something to lose by bluffing, and an ace isn't enough of it on this board.",
              },
              {
                id: "seven",
                changes: "board",
                from: "start",
                say: "[9h 8h] again. The river is the [7c], pairing the board.",
                table: { spot: sevenRiver },
                question: {
                  id: "seven",
                  think: "choose",
                  concepts: ["fold-equity", "combo"],
                  kind: "act",
                  prompt: "It looks like a terrible card to bluff.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "What did it change? He has four ways left to hold a seven. Everything else is as unhappy as it was.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "The same problem as on the jack.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "A few sevens call now, and the jacks that got there last time didn't this time.",
                    },
                  ],
                  explain:
                    "Count it again. Two sevens are gone, so ace-seven and eight-seven suited are four ways between them, and they call. Against that, his jack-high hearts missed and pocket jacks are just another pair under the king. The folds come to about 62%, same as before.",
                },
                shift:
                  "A dramatic card, and nothing moved. Same bar, same folds, with a few hands swapped between the piles.",
              },
            ],
            lesson:
              "The bar came from the size, every time. Whether you got over it came from him. The only one of these where the bluff was wrong was the one with a different person in the seat.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "How many of your bets are in the pot? Add one. It has to work one time in that many.",
    "Do the sum in five seconds, then spend a minute on which hands really fold.",
    "Outs pay part of the bill. A flush draw takes about 20 points off a pot-size bluff.",
  ],
  drills: [
    {
      id: "three-bars",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["break-even"],
          kind: "sort",
          prompt: "Each of these is a bluff with nothing. How often does it have to work?",
          buckets: [
            { id: "quarter", label: "1 in 4" },
            { id: "third", label: "1 in 3" },
            { id: "half", label: "1 in 2" },
            { id: "two-thirds", label: "2 in 3" },
          ],
          items: [
            { id: "a", label: "$20 into $60", in: "quarter" },
            { id: "b", label: "$40 into $80", in: "third" },
            { id: "c", label: "$75 into $75", in: "half" },
            { id: "d", label: "$100 into $50", in: "two-thirds" },
            { id: "e", label: "$15 into $30", in: "third" },
            { id: "f", label: "$50 into $150", in: "quarter" },
          ],
          explain:
            "Bets in the pot, add one. Three in there: one in four. Two: one in three. One: one in two. Half a bet in there: one in one and a half, which is two in three.",
        },
      ],
    },
    {
      id: "call-or-bluff",
      tags: { level: 1 },
      questions: [
        {
          id: "which-sum",
          think: "predict",
          concepts: ["break-even", "pot-odds"],
          kind: "sort",
          prompt: "Add two, or add one?",
          buckets: [
            { id: "call", label: "Price of a call (add two)" },
            { id: "bluff", label: "Price of a bluff (add one)" },
          ],
          items: [
            { id: "catch", label: "He bets $50 and you have third pair", in: "call" },
            {
              id: "busted",
              label: "You missed, he checked, and you're thinking about $50",
              in: "bluff",
            },
            { id: "draw", label: "He shoves the turn and you have a flush draw", in: "call" },
            {
              id: "steal",
              label: "Two people checked the flop and you'd like the pot",
              in: "bluff",
            },
            {
              id: "his-side",
              label: "You bluff $50. What does **his** pair need?",
              in: "call",
              why: "He's the one calling, so it's a price.",
            },
          ],
          explain:
            "Who's putting chips in second? If it's you, or you're asking on his behalf, it's a price. If the chips go in first and hope, it's a bluff.",
        },
      ],
    },
    {
      id: "works-forty",
      tags: { level: 1 },
      questions: [
        {
          id: "which-sizes",
          think: "predict",
          concepts: ["break-even"],
          kind: "pick",
          prompt:
            "There's $90 in the pot and you think he folds 45% of the time to any of these. Which ones make money?",
          options: [
            { id: "thirty", label: "$30", right: true, why: "Needs 25%." },
            { id: "forty-five", label: "$45", right: true, why: "Needs 33%." },
            { id: "sixty", label: "$60", right: true, why: "Needs 40%. Just." },
            { id: "ninety", label: "$90", right: false, why: "Needs half." },
            { id: "one-eighty", label: "$180", right: false, why: "Needs two in three." },
          ],
          explain:
            "If the size really doesn't change how often he folds, bet the smallest one. That's rare. Usually a bigger bet buys more folds and you're asking whether it buys enough.",
        },
      ],
    },
    {
      id: "nine-for-nine",
      tags: { level: 2 },
      questions: [
        {
          id: "what-it-says",
          think: "choose",
          concepts: ["break-even", "fold-equity"],
          kind: "choice",
          prompt:
            "Your half-pot river bluffs have worked the last nine times out of nine. What does that suggest?",
          options: [
            {
              id: "perfect",
              label: "You're picking your spots perfectly",
              verdict: "wrong",
              why: "You might be. You're also leaving the next-best spots alone.",
            },
            {
              id: "more",
              label: "You could be bluffing more often than you are",
              verdict: "best",
              why: "They only need to work one time in three. Nine from nine means you're waiting for certainties.",
            },
            {
              id: "due",
              label: "Somebody's about to call, so ease off",
              verdict: "wrong",
              why: "If they start calling, you'll see it. Nine folds don't make the tenth less likely.",
            },
          ],
          explain:
            "A bluff that only needs a third and always works is one you're not using enough. Nine is a small sample, so don't go wild. Add the spot you talked yourself out of last week.",
        },
      ],
    },
    {
      id: "queen-high-and-a-nit",
      table: { spot: aceHighNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-called",
          think: "read",
          concepts: ["range", "combo", "nit"],
          kind: "sort",
          prompt:
            "He called $10 on [As 8c 4d]. What's a nit still got, and does it fold if you bet $30 now?",
          buckets: [
            { id: "stays", label: "Stays" },
            { id: "goes", label: "Goes" },
          ],
          items: [
            { id: "aces", label: "Ace-queen, ace-jack, ace-ten", hands: "AQ, AJ, AT", in: "stays" },
            {
              id: "suited-aces",
              label: "Ace-nine, ace-five suited",
              hands: "A9s, A5s",
              in: "stays",
            },
            { id: "sets", label: "Eights and fours", hands: "88, 44", in: "stays" },
            { id: "pairs", label: "Jacks, tens, nines", hands: "JJ, TT, 99", in: "goes" },
          ],
          explain: "42 stay, 15 go. The hands that fold are a quarter of what he has.",
        },
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt: "$30 into $41. How often would it have to work?",
          answer: 42,
          within: 4,
          unit: "%",
          explain: "A bit over one bet in there, plus one: 1 in 2.4, or 42%.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["break-even", "nit"],
          kind: "act",
          prompt: "Your move with queen-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You need 42% and you counted 26. He's done his folding for the hand.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.73,
              verdict: "wrong",
              why: "Nits fold a lot, before they've called. An ace-high board is what he was waiting for.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "It gets ace-ten thinking and costs $62 when he's done thinking. On a scarier turn, maybe.",
            },
          ],
          explain:
            "“He's tight, so he folds” is true about the hands he hasn't called with yet. Check, take the free card, and let him have it.",
        },
      ],
    },
    {
      id: "straight-draw-turn",
      table: { spot: openEndTurn },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "outs-first",
          think: "predict",
          concepts: ["open-ender", "rule-of-2-and-4"],
          kind: "number",
          prompt:
            "Kings and eights finish your straight. If you bet and he calls, how often do you get there?",
          answer: 17,
          within: 2,
          unit: "%",
          explain: "Eight outs, one card: double it, add one.",
        },
        {
          id: "bar-with-outs",
          think: "predict",
          concepts: ["semi-bluff", "break-even"],
          kind: "choice",
          prompt:
            "You're thinking about $45 into $45. A pure bluff would need 50%. What does this one need, roughly?",
          options: [
            {
              id: "fifty",
              label: "Still 50%: he folds or he doesn't",
              verdict: "wrong",
              why: "When he doesn't, you still win one time in six.",
            },
            {
              id: "thirty-three",
              label: "About a third",
              verdict: "best",
              why: "A sixth of $135 is $23, so being called costs you $22. 22 over 67 is 33%.",
            },
            {
              id: "ten",
              label: "About 10%",
              verdict: "wrong",
              why: "You'd need a lot more outs than eight for that.",
            },
          ],
          explain:
            "The pot if he calls is $135 and about a sixth of it's yours. So you're really risking $22 to win $45: one in three.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff"],
          kind: "act",
          prompt: "He calls flops with any pair and lets the small ones go. What do you do?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "A free card is worth something. You're also letting threes and nines off the hook.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "“When it gets expensive” is the whole read. $15 isn't.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Nines, threes and small pairs are a good part of what called, and you only need a third of him to go.",
            },
          ],
          explain:
            "You have two ways to win and the bar's down at a third. Queens stay, everything under a queen gets uncomfortable, and a king or an eight pays for the times you're wrong.",
        },
      ],
    },
    {
      id: "draw-run",
      tags: { level: 3, players: ["rec"], street: "turn", pot: "single", position: "in" },
      questions: [],
      whatIf: {
        id: "jack-ten",
        title: "Jack-ten, betting without a pair",
        start: {
          table: { spot: openEndTurn },
          question: {
            id: "start",
            think: "choose",
            concepts: ["semi-bluff", "fold-equity"],
            kind: "act",
            prompt: "He checks the turn. $45 in the middle.",
            options: [
              { id: "check", act: "check", verdict: "fine", why: "Free card. Not bad, not much." },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Needs about one fold in three with eight outs behind it.",
              },
            ],
            explain: "Folds now, or a straight later. Bet.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            from: "start",
            say: "You check instead. The river's the [4c] and he checks again.",
            table: { spot: openEndRiver },
            question: {
              id: "river",
              think: "predict",
              concepts: ["break-even"],
              kind: "choice",
              prompt:
                "$45 into $45, same as you were thinking of a minute ago. What does it need now?",
              options: [
                {
                  id: "third",
                  label: "Still about a third",
                  verdict: "wrong",
                  why: "That included eight cards that could save you. There aren't any cards.",
                },
                {
                  id: "half",
                  label: "Half",
                  verdict: "best",
                  why: "One bet in the pot, plus one.",
                },
                {
                  id: "two-thirds",
                  label: "Two-thirds",
                  verdict: "wrong",
                  why: "That's for twice the pot.",
                },
              ],
              explain:
                "Fifty. You took the free card, it missed, and the bluff now costs full price. It might still be a good one: he's checked three times. It just has to clear a higher bar than the turn bet did.",
            },
            shift:
              "Same person, same dollars, same cards. The outs were paying for 17 points of that bet and they've run out.",
          },
          {
            id: "short",
            changes: "depth",
            from: "start",
            say: "Back on the turn. He started with $45, so he has $23 left.",
            table: { spot: openEndNit },
            question: {
              id: "short",
              think: "choose",
              concepts: ["fold-equity"],
              kind: "act",
              prompt: "$45 in the middle and $23 behind him.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "For $23 into $45 he isn't folding a pair. Take the card.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "It only needs about 14% with your outs counted, which sounds great. He's got half his stack in the pot and he's calling with everything, and you'd have seen the river for nothing.",
                },
              ],
              explain:
                "He'd be getting three to one on his last $23. Betting costs you $23 for a card you can have for free. A bluff needs somebody with room to fold.",
            },
            shift:
              "The bar dropped and so did the folds, further. Short stacks don't fold, so what you have left is the draw.",
          },
        ],
        lesson:
          "Two things pay for a bet like this: cards to come and hands that fold. The river took away the first, the short stack took away the second.",
      },
    },
    {
      id: "plan-total",
      tags: { level: 3 },
      questions: [
        {
          id: "risk",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "You plan to bluff $15 on the flop, $35 on the turn and $85 on the river. If it goes all the way and fails, what did the plan cost?",
          answer: 135,
          within: 0,
          unit: "$",
          explain:
            "$15 + $35 + $85. That's the number to have in mind before the first $15 goes in.",
        },
        {
          id: "need",
          think: "predict",
          concepts: ["break-even"],
          kind: "choice",
          prompt:
            "The pot was $21 to start. Say this person only ever folds on the river. Is the river bet's own bar the one to judge the plan by?",
          options: [
            {
              id: "no",
              label:
                "No: from the flop you're risking $135 to win $71, so nearly two times in three",
              verdict: "best",
              why: "$21, plus his $15 and $35. 135 ÷ 206 is 66%.",
            },
            {
              id: "yes",
              label: "Yes: $85 into $121 needs 41%, and that's what decides it",
              verdict: "wrong",
              why: "It does decide it, once you're on the river. You're on the flop.",
            },
            {
              id: "zero",
              label: "Neither: early bets are cheap, so they don't count",
              verdict: "wrong",
              why: "$50 of your $135 is the cheap part.",
            },
          ],
          explain:
            "Same plan, two honest numbers. The flop asks if you should start: 66%. The river asks if you should finish: 41%. People who only ask the second question start far too many.",
        },
      ],
    },
    {
      id: "in-your-words",
      tags: { level: 2 },
      questions: [
        {
          id: "say",
          think: "predict",
          concepts: ["break-even", "fold-equity"],
          kind: "say",
          prompt:
            "Think of the last river you bluffed, or nearly did. Say what it needed, and which hands you thought would fold.",
          model:
            "I bet $60 into $80, so a bit over one bet in there, plus one: about 43%. I thought he'd fold his small pairs and the straight draws that missed, and call with any ten. I figured that was more than half of it.",
          points: [
            "You gave the bet a number",
            "You named hands that fold, by name",
            "You named hands that don't",
            "You compared the two piles with the number",
          ],
          explain:
            "If you had the number and no hands, you were hoping. If you had the hands and no number, you were probably fine and got lucky about the size.",
        },
      ],
    },
  ],
};

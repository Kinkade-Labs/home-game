import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { missed } from "./spots";

const againstStation = vary(missed, {
  id: "math.missed-station",
  villains: { HJ: { type: "station", notes: "Called a river bet with ace-high tonight. Won." } },
});
const sevenRiver = vary(missed, {
  id: "math.missed-seven",
  line: { river: { card: "7c", acts: "HJ check" } },
});

export const aceHighNit: Spot = {
  id: "math.bluff-ace-high-nit",
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    BB: {
      type: "nit",
      notes: "Folds small pairs without a fight. Holds on to aces.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 8c 4d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check" },
  },
};

/** Lots of draws and nobody hit: the folds are there already. */
const sevenSixStation: Spot = {
  id: "math.missed-76-station",
  hero: "BTN",
  cards: "7h 6h",
  villains: {
    BB: { type: "station", notes: "Never folds a pair. Never pays with nothing, either." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 9s 4d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "3h", acts: "BB check" },
  },
};

export const BREAK_EVEN: Lesson = {
  id: "math.break-even",
  title: "How often does this have to work?",
  asks: "I've got nothing. What does a bluff need?",
  summary: "Count your bets in the pot and add one. Then ask if you believe it about this person.",
  teaches: ["break-even", "fold-equity"],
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
            prompt: "You bet $45 into $45. How often does he have to fold for that to break even?",
            hint: "Do it twice. One works, one doesn't. Where are you?",
            answer: 50,
            within: 2,
            unit: "%",
            explain:
              "Works once, you win $45. Fails once, you lose $45. So half the time is dead even, and that's the {break-even|break-even point}. Every fold past half is profit.",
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
          text: "Remember the rule for a call: what's in the middle, counted in what you're about to put in, plus one. A bluff is the same rule. How many of **your** bets are in the pot already? Add one. It has to work one time in that many.\n\n$15 into $45: three of them in there, plus one. One in four. Count the odd bits too: $60 into $85 is 1.4 bets, so one in 2.4, or 42%.",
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
          note: "Why's their number always the smaller one? Same rule, but by the time it's their turn your bet is sitting in the middle too, so there's more to win.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Same sum, opposite questions",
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
          text: "So $15 needs one fold in four, $45 needs one in two, $90 needs two in three. That part is arithmetic, and nobody loses money on it.\n\nThe other part is him. Don't invent a percentage. Go through what he's got left and drop each hand on one side or the other. He raised, called one bet and checked three times.",
        },
        {
          kind: "question",
          question: {
            id: "who-folds",
            think: "predict",
            concepts: ["fold-equity", "combo"],
            kind: "sort",
            prompt:
              "You bet the full $45. He's a {rec} who bets his best kings himself and will call one bet with any pair. He doesn't enjoy the ones after that.",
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
              "15 call for sure, 29 fold, and 12 are arguing with themselves. Split those and it's 35 folds out of 56, about 62%. You needed 50. If every ten, nine and eight calls, you're still at 52.\n\nLook at which pile is doing the work, though. Eighteen of those folds are sixes, fives and threes that called the flop. Against somebody who'd have let them go back then, you'd get 17 folds out of 38, which isn't half. Whether he calls flops with threes matters more here than anything you can do with a calculator.",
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
          text: "Cheaper bar, one in four. So go back to the piles and ask again at $15. The missed hearts fold. The sixes and fives might. The sevens, eights, nines and tens all have a look, because $15 isn't enough to make anybody sad.\n\nThat's something like one fold in four, so you'd be bluffing for nothing. The lower bar came with fewer people jumping over it.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Bar and belief, at each size",
          text: "Every size has a number it needs and a number you think you'll get. Clear the first with the second. Then turn it into dollars: what you win when he folds, less what you lose when he doesn't. $45 that works 62% of the time makes about $11. $15 that works one time in four makes nothing.",
        },
        {
          kind: "text",
          text: "So bigger is better? Only when it buys folds. If he'd called the flop with ace-high, there'd be a pile of ace-queens and ace-tens in there that fold to anything, and $15 would do the same job for a third of the money.",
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
                prompt: "$45 in there. He's checked three times.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Nine-high never wins a showdown here. That's $45 you're not even asking for.",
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
                    why: "Needs half. You counted about 60%, which is worth $11 a time.",
                  },
                  {
                    id: "double",
                    act: "bet",
                    size: 2,
                    verdict: "fine",
                    why: "Needs two in three. The tens and nines go for sure, but they mostly went for $45.",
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
                    "The bars are exactly where they were: 25, 50, 67. He clears none of them. Losing a $45 pot with nine-high is normal. Losing another $45 on top isn't.",
                },
                shift:
                  "Not one number in the sum changed. The belief did, and it took every size with it.",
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
              "The size sets the bar and he decides whether you get over it. The station moved the answer without touching the arithmetic. The scary card touched nothing.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "How many of your bets are in the pot? Add one. It has to work one time in that many.",
    "Do the sum in five seconds, then spend a minute on which hands really fold.",
    "A bigger bluff needs more folds. It's only better if it gets them.",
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
      id: "he-called",
      table: { spot: missed },
      tags: {
        level: 1,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "he-called",
          think: "choose",
          concepts: ["break-even", "variance"],
          kind: "choice",
          prompt:
            "You bet the $45, he thinks, and calls with king-ten. What do you do about it next time?",
          options: [
            {
              id: "stop",
              label: "Stop: he doesn't fold enough for this",
              verdict: "wrong",
              why: "He was always calling with king-ten. It was on your list. By your own count this gets called about four times in ten.",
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
            "He called $15 on [As 8c 4d]. What has he still got, and would it fold if you bet $35 now?",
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
          explain:
            "42 stay, 15 go. The hands that fold are a quarter of what he has, and that's being generous. A nit with nines and an ace on the flop has usually gone already.",
        },
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt: "$35 into $51. How often would it have to work?",
          answer: 41,
          within: 4,
          unit: "%",
          explain: "Nearly one and a half bets in there, plus one: 1 in 2.45 or so, 41%.",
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
              why: "You need 41% and you counted 26 at the very best. He's done his folding for the hand.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.69,
              verdict: "wrong",
              why: "Nits fold a lot, before they've called. An ace-high board is what he was waiting for.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "It gets ace-ten thinking and costs $75 when he's done thinking. Against a nit you'd seen let go of aces, maybe.",
            },
          ],
          explain:
            "“He's tight, so he folds” is true about the hands he hasn't called with yet. There are nits who fold top pair to a second bet, and you'd bluff those here all night. This one keeps his aces, so check and let him have it.",
        },
      ],
    },
    {
      id: "seven-high-and-a-station",
      table: { spot: sevenSixStation },
      tags: {
        level: 3,
        players: ["station"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-goes",
          think: "predict",
          concepts: ["fold-equity", "combo"],
          kind: "sort",
          prompt:
            "Your gutshot missed. So did a lot of other things on this board. “Never folds a pair. Never pays with nothing, either.” You're thinking about $35 into $105.",
          buckets: [
            { id: "calls", label: "Calls" },
            { id: "folds", label: "Folds" },
          ],
          items: [
            { id: "tens", label: "Any ten", hands: "AT, KT, QT, JT, T8s", in: "calls" },
            { id: "nines", label: "Any nine", hands: "A9, K9s, Q9s, J9s, 98s", in: "calls" },
            {
              id: "small",
              label: "8-8 down to 5-5, and ace-four",
              hands: "88, 77, 66, 55, A4s",
              in: "calls",
            },
            { id: "big", label: "Two pair and sets", hands: "T9s, 44, 22, 33", in: "calls" },
            {
              id: "straights",
              label: "Straight draws: Q-J, and K-Q, K-J, J-8 suited",
              hands: "QJ, J8s, KQs, KJs",
              in: "folds",
            },
            {
              id: "spades",
              label: "Spades that missed",
              hands:
                "As8s, As7s, As6s, As5s, As3s, As2s, Ks8s, Ks7s, Ks6s, Ks5s, Qs8s, 8s7s, 8s6s, 7s6s, 7s5s, 6s5s",
              in: "folds",
            },
          ],
          explain:
            "44 folds out of about 150, so 29%. They're all hands with no pair, and none of them cares whether you bet $35 or $105.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["break-even", "station"],
          kind: "act",
          prompt: "Seven-high. $105 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Nobody ever went broke giving up on a station. It's a small profit you're leaving.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "Needs one in four and has a little more than that, all of it hands that missed.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Needs one in two. The same 44 hands fold, so you've tripled the price of nothing.",
            },
          ],
          explain:
            "“Never bluff a station” is about pairs, and they won't fold one. But the draws missed, and you can't beat most of those by checking. When the folds are there at any price, pay the lowest one. It's worth about $5, so if you think they'd have let some of those draws go on the turn, just check.",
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

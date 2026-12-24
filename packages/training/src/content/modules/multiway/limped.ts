import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * Limping ranges, from src/bots/preflop-ranges.ts: a rec limps about 540 of 1,326 combos (four hands
 * in ten), the station about 620 (nearly half). Against four of those on Js 8d 3d, J-8 is 59% and
 * A-J is 41%; A-J against one is 78%.
 */
export const jackEightLimped: Spot = {
  id: "multiway.j8-limped",
  hero: "BB",
  cards: "Jh 8h",
  villains: {
    UTG: { type: "station" },
    HJ: { type: "rec" },
    CO: { type: "rec" },
    SB: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ call, CO call, SB call",
    flop: { cards: "Js 8d 3d", acts: "SB check" },
  },
};

const aceJackLimped = vary(jackEightLimped, { id: "multiway.aj-limped", cards: "Ah Jc" });
const stationRaises = vary(jackEightLimped, {
  id: "multiway.j8-raises-any-two-pair",
  line: {
    flop: {
      cards: "Js 8d 3d",
      acts: "SB check, BB bet 10, UTG raise 45, HJ fold, CO fold, SB fold",
    },
  },
});
const stationWatched = vary(stationRaises, {
  id: "multiway.j8-station-raises",
  villains: {
    UTG: {
      notes:
        "Just called with two pair an hour ago, and again with a big flush draw. The one raise she's shown was a set.",
    },
  },
});
const allDiamonds = vary(jackEightLimped, {
  id: "multiway.j8-three-diamonds",
  line: { flop: { cards: "Jd 8d 3d", acts: "SB check" } },
});

const aceJackRaisedTurn: Spot = {
  id: "multiway.aj-limper-wakes-up",
  hero: "BB",
  cards: "Ah Jc",
  villains: {
    UTG: {
      type: "station",
      notes: "Limps, calls, smiles. You haven't seen her raise after a flop.",
    },
    HJ: { type: "rec" },
    CO: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ call, CO call",
    flop: { cards: "Js 8d 3c", acts: "BB bet 8, UTG call, HJ call, CO fold" },
    turn: { card: "5h", acts: "BB bet 20, UTG raise 65, HJ fold" },
  },
};

const twoPairWhole: Spot = {
  id: "multiway.97-limped-hand",
  hero: "BB",
  cards: "9s 7s",
  villains: { UTG: { type: "rec" }, BTN: { type: "station" }, SB: { type: "rec" } },
  line: {
    pre: "UTG call, BTN call, SB call",
    flop: { cards: "9h 7d 3c", acts: "SB check, BB bet 8, UTG call, BTN call, SB fold" },
    turn: { card: "Ks", acts: "BB bet 25, UTG fold, BTN call" },
    river: { card: "3h", acts: "" },
  },
};
const twoPairQuietRiver = vary(twoPairWhole, {
  id: "multiway.97-limped-quiet-river",
  line: { river: { card: "2h", acts: "" } },
});

const smallFlush: Spot = {
  id: "multiway.76-small-flush",
  hero: "BB",
  cards: "7d 6d",
  villains: { UTG: { type: "rec" }, CO: { type: "rec" }, SB: { type: "station" } },
  line: {
    pre: "UTG call, CO call, SB call",
    flop: { cards: "Kd Td 4d", acts: "SB check" },
  },
};
const smallFlushRaised = vary(smallFlush, {
  id: "multiway.76-small-flush-raised",
  line: {
    flop: {
      cards: "Kd Td 4d",
      acts: "SB check, BB bet 8, UTG raise 40, CO call, SB fold",
    },
  },
});
const nutFlushRaised = vary(smallFlushRaised, {
  id: "multiway.a5-nut-flush-raised",
  cards: "Ad 5d",
});

const aceQueenThreeLimps: Spot = {
  id: "multiway.aq-three-limpers",
  hero: "BTN",
  cards: "As Qh",
  villains: { UTG: { type: "station" }, HJ: { type: "rec" }, CO: { type: "rec" } },
  line: { pre: "UTG call, HJ call, CO call" },
};

const jackTenLimpedBehind: Spot = {
  id: "multiway.jt-limped-nothing",
  hero: "BTN",
  cards: "Jc Ts",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "station" },
    SB: { type: "rec" },
    BB: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ call, BTN call, SB call",
    flop: { cards: "Ad 6s 4d", acts: "SB check, BB check, UTG check, HJ check" },
  },
};

export const LIMPED: Lesson = {
  id: "multiway.limped",
  title: "Nobody raised",
  asks: "Five of us in for two dollars. What does anyone have?",
  summary: "Wide hands, a tiny pot and a deep stack: one pair stays small, two pair doesn't.",
  teaches: ["limp", "reverse-implied-odds"],
  steps: [
    {
      id: "five-for-two-dollars",
      title: "Friday, about nine o'clock",
      table: { spot: jackEightLimped },
      blocks: [
        {
          kind: "text",
          text: "Under the gun calls $2. So does the next one, and the next. The small blind tosses in a dollar. You're in the big blind with [Jh 8h] and you knock the table. Five players, ten dollars.\n\nThe flop's [Js 8d 3d]. Top two. The small blind checks.",
        },
        {
          kind: "question",
          question: {
            id: "what-do-they-have",
            think: "read",
            concepts: ["limp", "range"],
            kind: "choice",
            prompt: "Before you bet: what can four people who paid $2 have?",
            options: [
              {
                id: "wide",
                label: "Nearly anything, though the best hands would mostly have raised",
                verdict: "best",
                why: "A {rec} limps about four hands in ten. The {station} limps nearly half. Aces and kings usually get a raise, even from them.",
              },
              {
                id: "weak",
                label: "Junk. Good hands raise, so none of them has much",
                verdict: "wrong",
                why: "None of them has aces. Plenty of them have nine-seven of diamonds, pocket threes and jack-seven, and this flop doesn't care how pretty your hand was before it.",
              },
              {
                id: "tricky",
                label: "At least one of them is trapping with a big pair",
                verdict: "wrong",
                why: "You'll meet it once in a while. If you play every limped pot as though somebody has aces, you'll never win one.",
              },
            ],
            explain:
              "It's a lot of hands with the top sliced off. In a raised pot you'd cross out jack-eight offsuit without thinking. In here three of the four could have paid $2 for it. That's what makes a limped flop hard to read: everybody can have the silly two pair.",
          },
        },
      ],
    },
    {
      id: "present-and-missing",
      title: "Who's here and who isn't",
      table: { spot: jackEightLimped },
      blocks: [
        {
          kind: "question",
          question: {
            id: "present-or-missing",
            think: "read",
            concepts: ["capped", "limp"],
            kind: "sort",
            prompt: "One of the recs limped from the hijack. Which of these does he still have?",
            buckets: [
              { id: "here", label: "Could easily be here" },
              { id: "missing", label: "Mostly raised it" },
            ],
            items: [
              {
                id: "silly-two-pair",
                label: "Jack-eight and jack-seven suited",
                hands: "J8s, J7s",
                in: "here",
                why: "Suited and connected-ish. That's a $2 hand if ever there was one.",
              },
              {
                id: "small-diamonds",
                label: "Small diamonds like [6d 5d]",
                hands: "7d6d, 6d5d, 5d4d, 6d4d, 7d5d",
                in: "here",
              },
              { id: "ak", label: "A-K and A-Q", hands: "AK, AQ", in: "missing" },
              {
                id: "weak-aces",
                label: "A-6 to A-2 offsuit",
                hands: "A6o-A2o",
                in: "here",
                why: "An ace is an ace, and it was only $2.",
              },
              {
                id: "threes",
                label: "3-3",
                hands: "33",
                in: "here",
                why: "The classic limp. It just hit.",
              },
              { id: "aa", label: "A-A and K-K", hands: "AA, KK", in: "missing" },
            ],
            explain:
              "Missing at the top, crowded everywhere else. (Don't go looking for a chart. Solvers hardly ever limp first in, except from the small blind, so they've got nothing to say about a pot like this.)\n\nSo a jack with a good kicker is stronger here than in a raised pot, but there's far more junk around that can turn into two pair, a small flush, or a straight nobody spotted.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "There's one of these at every table",
          text: "Some people limp *everything*, aces included. If you've seen someone turn over a big pair after a limp, put the big pairs back in for that person, and be careful when they raise.",
        },
      ],
    },
    {
      id: "bet-it-yourself",
      title: "Nobody's going to do it for you",
      table: { spot: jackEightLimped },
      blocks: [
        {
          kind: "text",
          text: "In a raised pot you could check here and the raiser would often bet. Look for the raiser. There isn't one. It's nobody's flop, so nobody feels they *ought* to bet it, and ten dollars isn't worth stealing.\n\nIf you check your two pair, the likely result is that four people see a turn for free.",
        },
        {
          kind: "question",
          question: {
            id: "bet-ten",
            think: "choose",
            concepts: ["value-bet", "limp"],
            kind: "act",
            prompt: "$10 in the middle. $198 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "A {check-raise} needs somebody to bet, and there's no one here whose job that is.",
              },
              {
                id: "three",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "$3 gets called by everybody and builds a pot of small change.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "$10. It's five big blinds, and it still looks like nothing. Jacks, eights, diamonds and ten-nine all call.",
              },
              {
                id: "forty",
                act: "bet",
                size: 4,
                verdict: "wrong",
                why: "$40 into $10. An eight could call $10 all night. It can't call that.",
              },
            ],
            explain:
              "The usual “a third into a crowd” is about dollars, and here a third is $3. So flip it: in limped pots bet around the whole pot. $10 is a small number to them, and you've got $198 to get in from a standing start.",
          },
        },
      ],
    },
    {
      id: "one-pair-small-pot",
      title: "The pot's tiny. The stacks aren't",
      table: { spot: aceJackLimped },
      blocks: [
        {
          kind: "text",
          text: "Now give yourself [Ah Jc] instead. (You'd have raised that before the flop, I know. Say you were in the kitchen.) Top pair, best kicker, and really good against what they've got. It's a bet.\n\nThe thing to get straight is how *many* bets.",
        },
        {
          kind: "math",
          title: "Pot-sized bets with one caller each time",
          lines: [
            { say: "Stacks against the pot", sum: "198 / 10", is: 19.8, unit: ":1" },
            { say: "Bet $10, one call, and the pot's", sum: "10 + 2 * 10", is: 30, unit: "$" },
            { say: "Bet $30, one call", sum: "30 + 2 * 30", is: 90, unit: "$" },
            { say: "Bet $90, one call", sum: "90 + 2 * 90", is: 270, unit: "$" },
            { say: "And that's you in for", sum: "10 + 30 + 90", is: 130, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Three full pots and you *still* haven't got the stacks in. In a raised pot with $200, top pair gets to the end with a couple of ordinary bets. Here, getting $198 in takes raises, and somebody has to be the one raising. Ask what they'd have.\n\nIt's threes. It's jack-eight. It's a flush. When the $2 pot turns into a $400 pot, it's hardly ever because someone fell in love with king-jack.",
        },
        {
          kind: "question",
          question: {
            id: "how-many-bets",
            think: "predict",
            concepts: ["spr", "pot-control"],
            kind: "choice",
            prompt: "What's your plan with [Ah Jc] here?",
            options: [
              {
                id: "stacks",
                label: "Bet every street. It's top pair, top kicker",
                verdict: "wrong",
                why: "Great against one raiser with $200 behind and $40 in the pot. It's a 20-to-1 stack here.",
              },
              {
                id: "two",
                label: "Bet now, bet again if it's quiet, then slow down",
                verdict: "best",
                why: "Worse jacks and eights pay twice. The third big bet mostly finds the hands you don't want.",
              },
              {
                id: "none",
                label: "Check it down. Too many people in",
                verdict: "wrong",
                why: "You're miles ahead of their jacks. Take the $30 that's on offer.",
              },
            ],
            explain:
              "One pair wins small limped pots and loses big ones. Two bets, about $40 in total, and if anyone raises you along the way you say “nice hand” and mean it.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Small pot hand, big pot hand",
          text: "In a limped pot, one pair is a small-pot hand whatever its kicker. Big pots are for two pair and better. Before you put the fourth bet in, check which one you're holding.",
        },
      ],
    },
    {
      id: "second-best-flush",
      title: "How people go broke in a $10 pot",
      blocks: [
        {
          kind: "text",
          text: "Everybody limps suited cards. So when three diamonds come, more than one person can be thrilled.\n\nSay you've flopped a flush with [7d 6d] on [Kd Td 4d] against three limpers. If their cards were completely random, one of them would already have a bigger flush only about 7% of the time. That sounds safe. Bet it, you're nearly always good.\n\nBut look at what happens when the *money* goes in.",
        },
        {
          kind: "compare",
          head: ["Diamonds on [Kd Td 4d]", "Suited hands people limp"],
          rows: [
            ["Bigger than [7d 6d]", "16 {combo|combos}"],
            ["Smaller than [7d 6d]", "1, the [5d 3d]"],
          ],
          note: "The bigger ones: any ace with a small diamond, [Qd Jd], [Qd 9d], [Jd 9d], [9d 8d] and friends.",
        },
        {
          kind: "text",
          text: "If somebody with a flush is happy to put in $198, it's a bigger one than yours. There's hardly a smaller one to have. You'll win a lot of $30 pots with that hand and lose the occasional $400 one. That's {reverse-implied-odds} doing its work: the money you lose *because* you hit.\n\nYou don't have to fold it. Just let the pot stay the size of your hand.",
        },
        {
          kind: "question",
          question: {
            id: "which-hands-cost",
            think: "goal",
            concepts: ["reverse-implied-odds", "nuts"],
            kind: "pick",
            prompt:
              "Limped pot, four opponents. Which of these are most likely to cost you a stack by *hitting*?",
            options: [
              {
                id: "low-end",
                label: "[6h 5c] on [9d 8s 7h]",
                right: true,
                why: "A straight, and jack-ten and ten-six have a better one.",
              },
              {
                id: "small-set",
                label: "[4h 4d] on [Kc 9s 4c]",
                right: false,
                why: "Somebody had to limp nines and hit too. It happens a few times in a poker life. Get it in.",
              },
              {
                id: "nut-flush",
                label: "[As 4s] when three spades come",
                right: false,
                why: "You're the one the others should be worried about.",
              },
              {
                id: "small-flush",
                label: "[5s 3s] when three spades come",
                right: true,
                why: "Nobody puts $200 in with a worse one.",
              },
            ],
            explain:
              "Small flushes and the bottom end of a straight. They're good enough that you can't fold and not good enough to win when it matters. The best version of the same hand is a completely different animal.",
          },
        },
      ],
    },
    {
      id: "the-quiet-one",
      title: "When the quiet one raises",
      table: { spot: aceJackRaisedTurn },
      blocks: [
        {
          kind: "text",
          text: "You bet $8 with ace-jack and two people called. The turn's a harmless [5h] and you bet $20. Then the station, who has limped, called and smiled since seven o'clock, makes it $65.\n\nThere's a voice that says: “She limped. She can't have anything.”",
        },
        {
          kind: "question",
          question: {
            id: "station-woke-up",
            think: "choose",
            concepts: ["station", "limp"],
            kind: "act",
            prompt: "$45 more to you. $118 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "She doesn't raise jacks. She calls with jacks. This is threes, fives, eights or one of those silly two pairs.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "To see what she does on the river? She bets, and you're in for another $100 with one pair.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "The one player who won't fold two pair.",
              },
            ],
            explain:
              "A limp says nothing about whether she hit the *flop*. All it ruled out was aces. Wide going in means the odd two pairs and little sets are all still possible, so a raise is as real here as anywhere. You put in $30. Fold, and you've lost $30.",
          },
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
            id: "limped-what-if",
            title: "Five ways for two dollars",
            start: {
              table: { spot: jackEightLimped },
              question: {
                id: "start",
                think: "choose",
                concepts: ["value-bet"],
                kind: "act",
                prompt: "[Jh 8h] on [Js 8d 3d]. The small blind checks. $10.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Four free cards, and no raiser to bet for you.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "best",
                    why: "$10 is nothing to them. Get this going.",
                  },
                ],
                explain: "Bet it, near the pot, and plan to keep betting.",
              },
            },
            twists: [
              {
                id: "raises-any-two",
                changes: "action",
                from: "start",
                say: "You bet $10. The station under the gun makes it $45, and everyone else gets out. You haven't seen what she raises flops with.",
                table: { spot: stationRaises },
                question: {
                  id: "raises-any-two",
                  think: "choose",
                  concepts: ["station", "pot-odds"],
                  kind: "act",
                  prompt: "$35 more, $65 in the middle, $188 behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Right against somebody who only raises sets and the very best two pairs. You don't know that about her yet.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "She can have jack-three and eight-three as well as the hands that beat you. That's about 48% for you, and you need 35.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "She calls with all of it, so you're flipping coins for $188. Not terrible. Not needed.",
                    },
                  ],
                  explain:
                    "A station's raise on the flop is usually two pair at the least, so go through them. Three combos of threes and one of eights beat you. Four more are jack-eight, same as yours. Then there are the suited rags people limp: [Jc 3c], [8c 3c] and [8s 3s]. You win about half of the pot against all eleven. It isn't a snap call, because you're first to act on the next two streets, and it leans on those last three hands being in there.",
                },
                shift:
                  "Your hand's still top two. You went from betting for value to asking what you beat, and here the answer's three hands and four ties.",
              },
              {
                id: "station-raises",
                changes: "player",
                from: "last",
                say: "Same $45, but now you've been watching her. An hour ago she just called with two pair, then did it again with a big flush draw. The one raise she's shown was a set.",
                table: { spot: stationWatched },
                question: {
                  id: "station-raises",
                  think: "choose",
                  concepts: ["station", "pot-odds"],
                  kind: "act",
                  prompt: "Still $35 more, $65 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Jack-three goes in her calling pile. This one she's raising. That's threes or eights, and maybe the other jack-eights.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "You've seen her play two pair slowly once, and once isn't a rule. Even so, you'd still be guessing on the turn, first to act.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$188 to win $65, called by the hands that beat you and the ones that split it.",
                    },
                  ],
                  explain:
                    "The silly two pairs go, because you've seen what she does with two pair. What's left either beats you or splits with you, and against that you've got 32% of the pot. You need 35, with a turn and a river still to pay for. It feels awful to fold top two. An hour ago, before you'd watched her, you'd have been right not to.",
                },
                shift:
                  "The label on her is the same, and so is the $45. An evening of watching took three hands out of her raise, and three hands was the gap between a call and a fold.",
              },
              {
                id: "ace-jack",
                changes: "cards",
                from: "start",
                say: "Rewind to the flop. You've got [Ah Jc].",
                table: { spot: aceJackLimped },
                question: {
                  id: "ace-jack",
                  think: "choose",
                  concepts: ["pot-control", "value-bet"],
                  kind: "act",
                  prompt: "Small blind checks to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Any jack, any eight, any diamonds: they'd have paid $10.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Same bet as the two pair. Different plan for later.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 3,
                      verdict: "wrong",
                      why: "$30 with one pair into four people who can have anything. Building the wrong size pot.",
                    },
                  ],
                  explain: "$10 now, once more on a quiet turn, and a fold if anyone raises.",
                },
                shift:
                  "The bet's identical. Where it *ends* is what changed: two pair is trying to play for everything and ace-jack's trying to win about $50.",
              },
              {
                id: "diamonds",
                changes: "board",
                from: "start",
                say: "[Jh 8h] again, but the flop is all diamonds: [Jd 8d 3d].",
                table: { spot: allDiamonds },
                question: {
                  id: "diamonds",
                  think: "choose",
                  concepts: ["monotone", "value-bet"],
                  kind: "act",
                  prompt: "Small blind checks. You don't have a diamond.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Reasonable if you hate your luck. The people with one big diamond are getting a free go, though.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 0.8,
                      verdict: "best",
                      why: "$8. Single diamonds and jacks call. If anybody raises, you've had your answer for $8.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 3,
                      verdict: "wrong",
                      why: "Which hands call $30 on three diamonds? Diamonds.",
                    },
                  ],
                  explain:
                    "You're still best most of the time. You're about 40% to win the whole thing against all four, down from nearly 60. One bet, maybe two, and no heroics.",
                },
                shift:
                  "You're still betting worse hands for value. This time top two isn't a big-pot hand any more, because the big-pot hands on this board are flushes.",
              },
            ],
            lesson:
              "In a limped pot the first bet is easy. The skill is knowing, before you make it, how big you'd like this to get.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Limpers can have nearly anything except the hands they'd have raised.",
    "There's no raiser to do it for you. If you hit, bet, and bet about the pot.",
    "One pair is a small-pot hand here, whatever the kicker.",
    "If the whole stack is going in, ask which worse hand is doing it.",
  ],
  drills: [
    {
      id: "who-has-two-pair",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "who-has-two-pair",
          think: "read",
          concepts: ["limp", "blinds"],
          kind: "choice",
          prompt:
            "Four limpers, and the big blind checks his option. The flop is [7c 5h 2d]. Who's most likely to have two pair?",
          options: [
            {
              id: "utg",
              label: "The limper under the gun",
              verdict: "wrong",
              why: "He at least looked at his cards and liked them. Seven-five suited, maybe.",
            },
            {
              id: "nobody",
              label: "Nobody. Those are terrible hands",
              verdict: "wrong",
              why: "They are, and one of you got to see the flop with any two cards for free.",
            },
            {
              id: "bb",
              label: "The big blind",
              verdict: "best",
              why: "He didn't choose his hand at all. Seven-deuce, five-deuce, seven-five offsuit: he's the only one who has the whole set.",
            },
          ],
          explain:
            "When you're in the big blind, that's you, and they don't see it coming. When you aren't, believe him if he starts betting a flop like this.",
        },
      ],
    },
    {
      id: "small-flush-limped",
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "flop",
        depth: "normal",
        position: "middle",
        pot: "limped",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "small-flush",
        title: "A flush, but which one?",
        start: {
          table: { spot: smallFlush },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["value-bet", "limp"],
            kind: "act",
            prompt:
              "You flopped a flush with [7d 6d]. Four of you, $8 in the middle, small blind checks.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Trapping with the seven-high version gives anyone with one bigger diamond a free shot at you.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "$8. Kings, tens and lone diamonds call, and you're ahead of all of them today.",
              },
              {
                id: "big",
                act: "bet",
                size: 4,
                verdict: "wrong",
                why: "$30 gets called by an ace of diamonds and by better flushes.",
              },
            ],
            explain:
              "You're best right now more than nine times in ten. Charge the ones who are one card away.",
          },
        },
        twists: [
          {
            id: "raise-and-call",
            changes: "action",
            from: "start",
            say: "You bet $8. Under the gun makes it $40, and the cutoff *calls* the $40.",
            table: { spot: smallFlushRaised },
            question: {
              id: "raise-and-call",
              think: "choose",
              concepts: ["reverse-implied-odds", "multiway"],
              kind: "act",
              prompt: "$32 more to you, $96 in the middle, $190 behind.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "A raise and a cold call on three diamonds. One of them has a bigger flush or is drawing to one, and maybe both.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "The price is 25%, and against a raise *and* a cold call you don't have it. If you do call and nothing changes on the turn, what will you do when he bets again?",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "Sets and kings might fold. The flushes that call you are nearly all bigger.",
                },
              ],
              explain:
                "Folding a flopped flush for $32 feels like leaving your coat behind. But against the raiser's hands alone you're under 40%, and there's a caller too.",
            },
            shift:
              "Your flush was 9 in 10 to be best when nobody had spoken. Two people have spoken.",
          },
          {
            id: "nut-flush",
            changes: "cards",
            from: "last",
            say: "Same raise, same caller. You've got [Ad 5d].",
            table: { spot: nutFlushRaised },
            question: {
              id: "nut-flush",
              think: "choose",
              concepts: ["nuts", "value-bet"],
              kind: "act",
              prompt: "$32 to you, $96 in the middle.",
              options: [
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "Keeps them both around. A fourth diamond, or a pair on the board, slows it all down.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.65,
                  verdict: "best",
                  why: "They've both got something they love: smaller flushes, sets, big single diamonds. Take the money while they love it.",
                },
              ],
              explain:
                "This is the hand all the other flushes are paying. Same action in front of you, opposite feeling.",
            },
            shift:
              "Nothing about them changed. You were the small flush paying the big one, and now you're collecting.",
          },
        ],
        lesson:
          "In a limped pot the question isn't “did I make a flush?” It's “would a worse one put all this in?”",
      },
    },
    {
      id: "one-pair-how-many",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "one-pair-how-many",
          think: "goal",
          concepts: ["spr", "pot-control"],
          kind: "choice",
          prompt:
            "Four of you limped, $8 in the pot, $200 each. You have [Kc Qs] on [Kd 8h 3s]. What are you hoping for?",
          options: [
            {
              id: "all",
              label: "To get all $200 in by the river",
              verdict: "wrong",
              why: "It'd take a raise or two. Picture who's raising: king-eight, threes, eights.",
            },
            {
              id: "forty",
              label: "A pot of $60 or so that I win at showdown",
              verdict: "best",
              why: "Two bets, one stubborn king or eight. That's a good night's work for one pair.",
            },
            {
              id: "take-it",
              label: "To win the $8 right now",
              verdict: "wrong",
              why: "It's $8. You've got a hand that beats most of what calls.",
            },
          ],
          explain:
            "25 times the pot behind means one pair can't be the hand you play for it all. In a raised pot at the same table, with $40 out there and $185 behind, king-queen's much closer to that.",
        },
      ],
    },
    {
      id: "limper-limped-everything",
      table: { spot: aceJackRaisedTurn },
      tags: {
        level: 1,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "limped",
        multiway: false,
      },
      questions: [
        {
          id: "how-many-beat",
          think: "read",
          concepts: ["station", "range"],
          kind: "sort",
          prompt:
            "She limped, called $8, and raised your $20 to $65. Which of these fit all three?",
          buckets: [
            { id: "fits", label: "Fits" },
            { id: "doesnt", label: "Doesn't" },
          ],
          items: [
            {
              id: "sets",
              label: "3-3, 5-5 and 8-8",
              hands: "33, 55, 88",
              in: "fits",
              why: "Limps, calls, and wakes up.",
            },
            {
              id: "jacks",
              label: "King-jack and queen-jack",
              hands: "KJ, QJ",
              in: "doesnt",
              why: "She has these all the time. She calls with them.",
            },
            {
              id: "two-pair",
              label: "Jack-eight, jack-five and eight-five suited",
              hands: "J8, J5s, 85s",
              in: "fits",
            },
            {
              id: "aces",
              label: "A-A and K-K",
              hands: "AA, KK",
              in: "doesnt",
              why: "She'd have raised these before the flop. It's about the only thing she does raise.",
            },
            {
              id: "draws",
              label: "Ten-nine",
              hands: "T9",
              in: "doesnt",
              why: "An open-ended draw is a call too, for as long as you like.",
            },
          ],
          explain:
            "All the hands you beat are hands she calls with. The ones that raise all have you crushed. You can see it without knowing exactly which.",
        },
      ],
    },
    {
      id: "make-them-pay-before",
      table: { spot: aceQueenThreeLimps },
      tags: {
        level: 1,
        players: ["station", "rec"],
        street: "pre",
        depth: "normal",
        multiway: true,
      },
      questions: [
        {
          id: "make-them-pay-before",
          think: "choose",
          concepts: ["isolation", "limp"],
          kind: "act",
          prompt: "Three people have limped. You're on the button with ace-queen.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Now you're in a five-way pot for $10 with a hand that makes one pair. You've just read a whole lesson on that.",
            },
            {
              id: "small",
              act: "raise",
              to: 8,
              verdict: "wrong",
              why: "They'll all call $6 more. It's the same crowd with a bigger pot.",
            },
            {
              id: "proper",
              act: "raise",
              to: 20,
              verdict: "best",
              why: "Big enough to lose one or two of them. You'll be last, with a better ace than whoever stays.",
            },
            {
              id: "huge",
              act: "raise",
              to: 60,
              verdict: "wrong",
              why: "Everyone worse goes home. You wanted ace-nine to come along.",
            },
          ],
          explain:
            "The best way to play a limped pot with a good hand is not to be in one. Add a couple of dollars to your usual raise for each limper. And when three of them call anyway, you know what to do with a crowd.",
        },
      ],
    },
    {
      id: "nothing-in-limped",
      table: { spot: jackTenLimpedBehind },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "limped",
        multiway: true,
      },
      questions: [
        {
          id: "nothing-in-limped",
          think: "choose",
          concepts: ["bluff", "multiway"],
          kind: "act",
          prompt:
            "Limped, five ways, and all four check to you on the button. You've got jack-ten and no draw. $10 in there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "People limp every ace they're dealt, and shy aces check into four opponents.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "$5 to win $10 sounds cheap. It needs a third, and four people have to fold together. One of them's a station.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "$15 to win $10, against four people who haven't folded a limp all night.",
            },
          ],
          explain:
            "Nobody bet because it's a $10 pot, which isn't the same as nobody having anything. Take the card.",
        },
      ],
    },
    {
      id: "size-limped-set",
      table: { spot: jackEightLimped },
      tags: {
        level: 2,
        players: ["station", "rec"],
        street: "flop",
        depth: "normal",
        position: "middle",
        pot: "limped",
        multiway: true,
      },
      questions: [
        {
          id: "size-limped-set",
          think: "choose",
          concepts: ["value-bet", "elastic"],
          kind: "size",
          prompt:
            "Top two in the big blind. $10 in there, $198 behind. Slide it to where you'd bet.",
          from: 0.2,
          to: 4,
          bands: [
            {
              upTo: 0.6,
              verdict: "fine",
              why: "It's money, just. You'd need them to do a lot of the work later.",
            },
            {
              upTo: 1.5,
              verdict: "best",
              why: "$7 to $15. They limped for $2, so it's a real bet, and it's still an easy call with an eight.",
            },
            {
              upTo: 2.5,
              verdict: "fine",
              why: "Good against this station. The recs' eights are starting to go.",
            },
            {
              upTo: 4,
              verdict: "wrong",
              why: "$30 or $40 into $10 gets a hush round the table. Then they fold.",
            },
          ],
          explain:
            "Don't think in thirds when the pot's this small. Think: what's the most that a pair of eights calls without discussing it? That's about $10 or $12.",
        },
      ],
    },
    {
      id: "nine-seven-whole",
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "flop",
        depth: "normal",
        position: "middle",
        pot: "limped",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "nine-seven",
        title: "Two pair from the big blind",
        start: {
          table: { spot: twoPairWhole, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["value-bet"],
            kind: "act",
            prompt:
              "You checked your option with [9s 7s] and flopped two pair. $8 in the middle, small blind checks.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Hoping someone bets a $8 pot. They won't, and any ten, eight or six makes your life harder.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Nines, sevens, tens and eight-somethings pay $8 without blinking.",
              },
              {
                id: "huge",
                act: "bet",
                size: 5,
                verdict: "wrong",
                why: "$40. You'll win $8.",
              },
            ],
            explain: "Nobody's thinking about nine-seven. Bet it as if it were top pair.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "The rec and the station both call. The turn's the [Ks], and you're first. $32.",
            table: { spot: twoPairWhole, at: { street: "turn", acts: 0 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "scare-card"],
              kind: "act",
              prompt: "A king. $190 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "The king's good news. King-something that called with a gutshot or a feeling just made a hand you beat.",
                },
                {
                  id: "most",
                  act: "bet",
                  size: 0.8,
                  verdict: "best",
                  why: "$25. New kings call, nines call, draws call.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.2,
                  verdict: "fine",
                  why: "They call. $6 isn't going to get you to $190.",
                },
              ],
              explain: "Two pair still beats every single pair, kings included. Keep building.",
            },
            shift:
              "An overcard hurts one pair. It doesn't hurt two, and it gives them something to call with.",
          },
          {
            id: "quiet-river",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $25. The rec folds, the station calls. The river's the [2h]. $82.",
            table: { spot: twoPairQuietRiver },
            question: {
              id: "quiet-river",
              think: "choose",
              concepts: ["value-bet", "station"],
              kind: "act",
              prompt: "$165 behind, one station.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "She doesn't bet for you. She calls for you.",
                },
                {
                  id: "most",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "$60. Any king, any nine, and a seven that wants to know.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "fine",
                  why: "Twice the pot. Kings may well call, from her. The nines probably have a limit.",
                },
              ],
              explain:
                "One caller, no raises, a blank. She has one pair and she'd like to see your cards.",
            },
            shift:
              "Same read all the way down. She's got a pair, she's got a price, and you keep asking.",
          },
          {
            id: "board-pairs",
            changes: "board",
            from: "last",
            say: "Same bets, same station. Only the river's the [3h] instead: [9h 7d 3c Ks 3h].",
            table: { spot: twoPairWhole },
            question: {
              id: "board-pairs",
              think: "read",
              concepts: ["showdown-value"],
              kind: "choice",
              prompt: "The board paired threes. What happened to your two pair?",
              options: [
                {
                  id: "nothing",
                  label: "Nothing. A three doesn't help anyone",
                  verdict: "wrong",
                  why: "It helped everyone. They've all got a second pair for free, and yours is only sevens.",
                },
                {
                  id: "better",
                  label: "It got better. Now I have three pair",
                  verdict: "wrong",
                  why: "Lovely, but you only get to use two of them.",
                },
                {
                  id: "kings-ahead",
                  label: "Any king beats me now",
                  verdict: "best",
                  why: "King-queen is kings and threes. You're nines and sevens.",
                },
              ],
              explain:
                "Small two pair can be ruined by a card that looks like nothing. You still beat her nines and sevens. She called a bet on a king, though, so check, and call something small.",
            },
            shift:
              "She has the same hands she had with the deuce out there. You didn't lose to a scary card. You lost to a three.",
          },
        ],
        lesson:
          "Build it from the first street, stop when the board takes your hand away, and don't miss the quiet river.",
      },
    },
    {
      id: "which-flush-worries",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "which-flush-worries",
          think: "predict",
          concepts: ["reverse-implied-odds"],
          kind: "choice",
          prompt:
            "Limped, five ways. The turn puts a third heart out there and the station, who's only called so far, now bets $30 into $24. You've both got $180 behind, and she's never folded a flush in her life. Which hand should you be happiest to fold?",
          options: [
            {
              id: "top-pair",
              label: "Top pair, ace kicker",
              verdict: "best",
              why: "She doesn't bet much, and now she's bet more than the pot. One pair with no heart is finished.",
            },
            {
              id: "small-flush",
              label: "[5h 4h]",
              verdict: "fine",
              why: "Plenty of people would call once here, and that's all right. But she bet more than the pot on the flush card, and most of her flushes are bigger.",
            },
            {
              id: "set",
              label: "A set",
              verdict: "wrong",
              why: "You might be behind, but ten cards pair the board. That's 22%, and $30 wants 36, so it only works if you win about $55 more when it comes. From her, with $150 left, you will.",
            },
          ],
          explain:
            "The order is one pair, then the little flush, then the set. Only the set gets better when you're losing.\n\nAnd the set needs those chips behind her. If she had $20 left, or was the sort who shuts down when the board pairs, it'd go in the bin with the others.",
        },
      ],
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/*
 * The hijack rec on K-7-2 with two hearts, after raising and checking. Calls $15: KQ, KJ, KTs, AK,
 * AA, QQ-88, 77, AhQh, AhJh, AhTh, QhJh (76 combos). Folds: AQo, AJo, ATo, A9s, QJo, JTo, 66, 55
 * (75). The turn table is a sum: $35 into $53 with nine outs in 44, nobody betting again.
 */

const onFlop = { street: "flop", acts: 1 } as const;

const nineEight: Spot = {
  id: "your-hand.nine-eight-hearts",
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    HJ: { type: "rec", notes: "Raised, then checked. With a good king he usually just bets." },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kh 7h 2c", acts: "HJ check, BTN bet 15, HJ call" },
    turn: { card: "3s", acts: "HJ check" },
  },
};
const nineEightStation = vary(nineEight, {
  id: "your-hand.nine-eight-hearts-station",
  villains: {
    HJ: {
      type: "station",
      notes: "Raises aces and big kings. Has called a river with pocket sixes.",
    },
  },
});
const nineEightNit = vary(nineEight, {
  id: "your-hand.nine-eight-hearts-nit",
  villains: {
    HJ: { type: "nit", notes: "Calls once with tens or jacks. You've seen him let them go twice." },
  },
});
const nineEightManiac = vary(nineEight, {
  id: "your-hand.nine-eight-hearts-maniac",
  villains: {
    HJ: { type: "maniac", notes: "Has check-raised four flops tonight, all of them big." },
  },
});
const aceFive = vary(nineEight, { id: "your-hand.ace-five-hearts", cards: "Ah 5h" });

const heartComes = vary(nineEight, {
  id: "your-hand.nine-eight-heart-turn",
  line: { turn: { card: "4h", acts: "HJ check" } },
});

const jackTenCombo: Spot = {
  id: "your-hand.jack-ten-combo",
  hero: "BTN",
  cards: "Jh Th",
  villains: { HJ: { type: "rec", notes: "Pays people off. Knows it. Doesn't mind." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Qh 9h 2c", acts: "HJ bet 15" },
  },
};
const jackTenNit = vary(jackTenCombo, {
  id: "your-hand.jack-ten-combo-nit",
  villains: {
    HJ: { type: "nit", notes: "Bets most flops he raised. Folds when somebody raises him back." },
  },
});

const smallFlushCrowd: Spot = {
  id: "your-hand.four-trey-crowd",
  hero: "BTN",
  cards: "4h 3h",
  villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
  line: {
    pre: "UTG call, HJ call, BTN call, SB fold, BB check",
    flop: { cards: "Kh 7h 2c", acts: "BB check, UTG check, HJ check" },
  },
};

const gutshotFacing: Spot = {
  id: "your-hand.gutshot-facing",
  hero: "BB",
  cards: "Jd Td",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "As Kc 4h", acts: "BB check, CO bet 15" },
  },
};

const topPairFlushDraw: Spot = {
  id: "your-hand.king-jack-hearts",
  hero: "BTN",
  cards: "Kh Jh",
  villains: { HJ: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Ks 8h 3h", acts: "HJ bet 15" },
  },
};

const checkRaised = vary(nineEightManiac, {
  id: "your-hand.nine-eight-check-raised",
  line: {
    flop: { cards: "Kh 7h 2c", acts: "HJ check, BTN bet 15, HJ raise 60" },
    turn: null,
  },
});

const aceFiveRiver: Spot = {
  id: "your-hand.ace-five-river",
  hero: "BTN",
  cards: "Ah 5h",
  villains: {
    HJ: { type: "rec", notes: "Doesn't fold to a story. Folds to a scary card, sometimes." },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kh 7h 2c", acts: "HJ check, BTN bet 15, HJ call" },
    turn: { card: "8s", acts: "HJ check, BTN bet 35, HJ call" },
    river: { card: "Jd", acts: "HJ check" },
  },
};

const eightsWithDraw: Spot = {
  id: "your-hand.eights-open-ended",
  hero: "BTN",
  cards: "8d 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 7s 6d", acts: "BB check" },
  },
};

export const draws: Lesson = {
  id: "your-hand.draws",
  title: "Behind, with prospects",
  asks: "I've got a draw. Bet it, raise it or call?",
  summary: "A draw wants a fold or a cheap look. The person tells you which is for sale.",
  teaches: ["semi-bluff", "combo-draw", "free-card"],
  needs: ["your-hand.six-jobs"],
  steps: [
    {
      id: "nine-high",
      title: "Nine-high and optimistic",
      table: { spot: nineEight, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "You've met this one: [9h 8h] on [Kh 7h 2c]. You called a rec's $10 on the button. This time he checks it to you. With a good king he'd usually have bet.\n\nYou have nine-high. You also have nine hearts to come.",
        },
        {
          kind: "question",
          question: {
            id: "flop-move",
            think: "choose",
            concepts: ["semi-bluff", "free-card"],
            kind: "act",
            prompt: "$23 in the middle. What do you do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "A free look, and nobody can take it off you. But he's just told you he's not keen, and you didn't ask him to leave.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "About half of what he checks can't call this. When the other half does, you still get there a good third of the time.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$190 to win $23, and you're only called by hands that beat you. The draw is a cushion, not an airbag.",
              },
            ],
            explain:
              "Bet. If he folds, nine-high wins $23. If he calls, you've lost nothing you can't get back with a heart. Betting a hand that's behind but can improve is a {semi-bluff}, and you've got two ways to be right.",
          },
        },
      ],
    },
    {
      id: "opposites",
      title: "Everything's upside down",
      table: { spot: nineEight, at: onFlop },
      blocks: [
        {
          kind: "compare",
          head: ["", "A made hand", "A draw"],
          rows: [
            ["Right now", "Ahead", "Behind"],
            ["The next card", "Hates it", "Loves it"],
            ["The price", "Likes it high", "Likes it low"],
            ["Good news", "He calls with worse", "He folds, or a card comes cheap"],
            ["Bad news", "He gets there", "He makes you pay, or leave"],
          ],
        },
        {
          kind: "text",
          text: "That's why the same bet can suit two people at once. A man with king-queen bets $15 hoping you'll call. You, with this, bet $15 hoping he won't, and you're not heartbroken if he does.\n\nSo a draw has **two** good endings: a fold, or a cheap card. Before you act, work out which of the two is on offer. Often it's only one.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Which one's for sale?",
          text: "**Folds on offer?** Bet or raise. The outs are your insurance.\n\n**A cheap card on offer?** Take it: check, or call a fair price.\n\n**Neither?** Then you haven't got a draw, you've got a bill.",
        },
      ],
    },
    {
      id: "insurance",
      title: "What the insurance is worth",
      table: { spot: nineEight, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Give him some hands. Kings, tens through queens, a few big hearts: say those call $15. Ace-high that missed and little pairs fold. Counted out, that's 76 combos calling and 75 folding.",
        },
        {
          kind: "math",
          title: "If nobody bets again after this street",
          lines: [
            {
              say: "Check. You win about 45% of $23 by the river",
              sum: "0.446 * 23",
              is: 10.3,
              unit: "$",
            },
            { say: "Bet $15 and he folds. You win", sum: "23", is: 23, unit: "$" },
            {
              say: "Bet $15 and he calls. You win 37% of the $53, less your $15",
              sum: "0.367 * 53 - 15",
              is: 4.5,
              unit: "$",
            },
            {
              say: "He folds half the time, so betting is worth",
              sum: "0.5 * 23 + 0.5 * 4.5",
              is: 13.75,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "Look at the third line. A call is supposed to be the bad result, and it still isn't a loss. That's the insurance. With seven-high and no draw it would be about minus $15.\n\nIt also tells you when to stop. The bet and the free card come out level when he folds about three times in ten. Some recs won't let go of ace-high, and against them you're close to that line. **How often he folds** decides this one. The hearts only decide how much it hurts when he doesn't.",
        },
      ],
    },
    {
      id: "rank-them",
      title: "Not all draws are the same animal",
      blocks: [
        {
          kind: "text",
          text: "The flop is [Qh 9h 2c] and he's got a queen with a good kicker. Here's how often each of these beats him by the river.",
        },
        {
          kind: "compare",
          head: ["You have", "Draw", "Wins"],
          rows: [
            ["[Jh Th]", "Straight and flush: a combo draw", "54%"],
            ["[Ah Th]", "Best flush, and an ace", "43%"],
            ["[6h 5h]", "Small flush", "37%"],
            ["[Js Tc]", "Open-ended", "31%"],
            ["[Ks Jc]", "{gutshot|Gutshot}, and a king", "23%"],
          ],
          note: "Against ace-queen, king-queen and queen-ten suited, both cards to come.",
        },
        {
          kind: "question",
          question: {
            id: "big-pot-draws",
            think: "goal",
            concepts: ["combo-draw", "reverse-implied-odds"],
            kind: "sort",
            prompt:
              "Which of these is happy if the whole stack goes in, and which wants to keep it small?",
            buckets: [
              { id: "big", label: "Fine with a big pot" },
              { id: "medium", label: "Will bet, wants no war" },
              { id: "small", label: "A cheap look or nothing" },
            ],
            items: [
              {
                id: "combo",
                label: "[Jh Th]",
                in: "big",
                why: "It's the **favorite** against top pair. Fifteen cards.",
              },
              {
                id: "nut-flush",
                label: "[Ah Th]",
                in: ["big", "medium"],
                why: "And when it comes in, worse flushes pay it off.",
              },
              {
                id: "small-flush",
                label: "[6h 5h]",
                in: "medium",
                why: "The day a third heart comes and a stack goes in, somebody has a bigger heart a bit too often.",
              },
              {
                id: "open-ended",
                label: "[Js Tc]",
                in: "medium",
                why: "Eight outs, and two of them are hearts.",
              },
              { id: "gutshot", label: "[Ks Jc]", in: "small" },
            ],
            explain:
              "Two questions sort them: how often does it get there, and is it the best hand when it does? A {combo-draw} answers both so well that it's hardly behind at all.\n\nOne that surprises people: ace-jack on [Th 8c 7d], just a gutshot and two overcards, wins about 37% against top pair. Same as the small flush draw, and a lot less obvious when it arrives.",
          },
        },
      ],
    },
    {
      id: "one-card-left",
      title: "He called. One card to come.",
      table: { spot: nineEight },
      blocks: [
        {
          kind: "text",
          text: "You bet, he called, the turn is the [3s], and he checks again. Everything about your hand got worse: nine hearts, one card, about one time in five.\n\nSo now it depends almost entirely on whether **he** can still fold. Here's $35 against a free card, for three people.",
        },
        {
          kind: "compare",
          head: ["He folds", "$35 is worth", "Checking is worth"],
          rows: [
            ["Six times in ten: most nits", "$28", "$11"],
            ["Four in ten: some recs", "$15", "$11"],
            ["One in ten: a station", "-$4", "$11"],
          ],
          note: "Nine hearts out of 44 cards, and nobody bets the river. He needs to fold about one time in three for the bet to win. If he pays you off when a heart comes, both columns go up.",
        },
        {
          kind: "question",
          question: {
            id: "why-the-gap",
            think: "predict",
            concepts: ["semi-bluff", "station", "nit"],
            kind: "choice",
            prompt: "Same nine hearts in all three rows. What's making the difference?",
            options: [
              {
                id: "folds",
                label: "How often tens, jacks and ace-high let go",
                verdict: "best",
                why: "The nit drops nearly all of those. The station's called a river with sixes.",
              },
              {
                id: "strength",
                label: "The station has a stronger hand by now",
                verdict: "wrong",
                why: "He's got much the same tens, jacks and kings as the nit. He just doesn't throw any of them away.",
              },
              {
                id: "payoff",
                label: "The nit pays more when the heart comes",
                verdict: "wrong",
                why: "The other way round. The station pays, and that's why the free card's worth more against him.",
              },
            ],
            explain:
              "Against the nit you're selling a fold and he's buying. Against the station there's no market, so look at the last card for nothing. If it's a heart, **then** he can call as much as he likes.",
          },
        },
      ],
    },
    {
      id: "they-bet-first",
      title: "When they bet first",
      table: { spot: jackTenCombo },
      blocks: [
        {
          kind: "text",
          text: "[Jh Th] on [Qh 9h 2c]. The rec raised and he's bet $15 into $23. You haven't even got a pair.\n\nUp to now a raise has been a way of buying a fold. This man pays people off and doesn't mind, so there isn't much of a fold for sale. Does that settle it?",
        },
        {
          kind: "question",
          question: {
            id: "combo-move",
            think: "choose",
            concepts: ["combo-draw", "implied-odds"],
            kind: "act",
            prompt: "$38 in the middle, $15 to you, $190 behind.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Fifteen cards make you a straight or a flush, and two chances to catch one.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Cheap, and he'll pay when it comes. You give up the times he'd have folded, and those were the best ones.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "best",
                why: "If he folds, you win $38 with jack-high. If he calls with a queen you win 54% of the time, so that's fine too.",
              },
            ],
            explain:
              "Raise, because nothing he does hurts you. Say nobody bets again after this street. If you just call, you come out about $14 ahead. If you raise and he calls, about $17. If you raise and he folds, $38.\n\nSo even at 54% a fold is worth more today than a call. What makes this hand special is that the call is good as well. And if he's the kind to put the rest in with a queen when your card comes, the call catches up.",
          },
        },
        {
          kind: "text",
          text: "Very few draws can say that. Put the small flush draw in the same seat, [6h 5h], and against those queens you win about 37%. Now a raise that gets called loses money, and he calls. Against this man a call is plenty: $15 to win $38 is a fair price, and he's the sort who pays when the heart comes.",
        },
      ],
    },
    {
      id: "it-came",
      title: "The heart comes. New job.",
      table: { spot: heartComes },
      blocks: [
        {
          kind: "text",
          text: "Back to [9h 8h]. You bet the flop, he called, and the turn is the [4h].\n\nA second ago you wanted him to fold. Now you'd be crushed if he did. People miss this one: they've been pushing with the draw, the card arrives, and they keep pushing with the same bet for the opposite reason. Or they go quiet, so as not to look like a flush.",
        },
        {
          kind: "question",
          question: {
            id: "size-the-flush",
            think: "choose",
            concepts: ["value-target", "value-bet"],
            kind: "size",
            prompt:
              "$53 in the middle, $175 behind. He checks. He has kings, tens to queens, ace-high with one heart. How much?",
            from: 0.2,
            to: 2,
            bands: [
              {
                upTo: 0.4,
                verdict: "fine",
                why: "Everything calls and it's not much of a call. There's a river to get $175 into.",
              },
              {
                upTo: 1.1,
                verdict: "best",
                why: "Kings and one-heart hands pay this, and it leaves a sensible river shove.",
              },
              {
                upTo: 2,
                verdict: "wrong",
                why: "Kings with no heart start folding, and that's the biggest group you've got.",
              },
            ],
            explain:
              "Now you're the made hand, with a made hand's worries. A fourth heart is bad for you: it kills the action or makes a bigger flush. So get paid while three hearts look like something a man could still call against.",
          },
        },
      ],
    },
    {
      id: "two-mistakes",
      title: "Two ways to waste a good one",
      table: { spot: topPairFlushDraw },
      blocks: [
        {
          kind: "callout",
          tone: "trap",
          title: "Bluffing with a hand that's winning",
          text: "[Kh Jh] on [Ks 8h 3h]. Top pair **and** a flush draw. He bets, and people jam it “because I've got so many outs”. Outs to what? You're ahead of most of what he's betting. The shove folds the worse kings and pocket pairs and gets called by the hands you didn't want to see. Call, or raise for value against somebody who'll pay. Don't chase away a customer to prove you had a draw.",
        },
        {
          kind: "text",
          text: "The other waste is getting raised off it. You bet a good draw, a man who raises everything makes it four times that, and you have to fold a hand that wanted to see one more card. You paid to lose your own outs.\n\nSo against someone who {check-raise|check-raises} a lot, check your draw back, or bet only the ones that don't mind a raise. The free card's worth more when the alternative is a fight.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same hearts, different market",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "hearts",
            title: "Nine-eight of hearts",
            start: {
              table: { spot: nineEight, at: onFlop },
              question: {
                id: "start",
                think: "choose",
                concepts: ["semi-bluff"],
                kind: "act",
                prompt: "The rec raised before the flop and checks [Kh 7h 2c].",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Free card. Fine, and a bit shy.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.65,
                    verdict: "best",
                    why: "Half of what he checks folds, and you've got a third against the rest.",
                  },
                ],
                explain: "Folds are on offer and you've got insurance. Buy.",
              },
            },
            twists: [
              {
                id: "ace-five",
                changes: "cards",
                from: "start",
                say: "Same spot, holding [Ah 5h].",
                table: { spot: aceFive, at: onFlop },
                question: {
                  id: "ace-five",
                  think: "goal",
                  concepts: ["semi-bluff", "nuts"],
                  kind: "choice",
                  prompt:
                    "You're betting again. What's this bet got going for it that nine-eight's didn't?",
                  options: [
                    {
                      id: "more-folds",
                      label: "He folds more often, since you've got the ace",
                      verdict: "wrong",
                      why: "If anything a little less often. You're holding one of the aces, so there are fewer ace-highs over there to fold.",
                    },
                    {
                      id: "called-well",
                      label: "Being called by worse draws, and winning a stack from them",
                      verdict: "best",
                      why: "When a heart comes, queen-jack of hearts loses everything to you. With nine-eight it was the other way round.",
                    },
                    {
                      id: "showdown",
                      label: "Ace-high is probably winning, so it's a value bet",
                      verdict: "wrong",
                      why: "Not against the hands that call $15. It might be a value bet in five cards' time.",
                    },
                  ],
                  explain:
                    "Nine-eight badly wanted the fold. Ace-five still likes one: $23 now beats the $8 or so it makes when he calls and nobody bets again. But it wins 43% against the hands that call, and the flush it makes can't be beaten on this board. If he pays that flush off with a smaller one, the call becomes the good ending. Watch whether he does.",
                },
                shift:
                  "Same bet, same size, and it leans less on the fold: from “go away” to “go or stay, up to you”.",
              },
              {
                id: "station-turn",
                changes: "player",
                from: "start",
                say: "Nine-eight again, but the raiser's a {station}. He checks the flop to you.",
                table: { spot: nineEightStation, at: onFlop },
                question: {
                  id: "station-turn",
                  think: "predict",
                  concepts: ["station", "free-card"],
                  kind: "choice",
                  prompt:
                    "You can bet this flop once: he does fold ace-high sometimes, and a pot he's in pays well when you hit. What about a second bet, if he calls and the turn misses?",
                  options: [
                    {
                      id: "keep-going",
                      label: "Fire again: he'll have to fold eventually",
                      verdict: "wrong",
                      why: "He doesn't have to do anything. That's his whole appeal.",
                    },
                    {
                      id: "check-turn",
                      label: "Check it and see the river for nothing",
                      verdict: "best",
                      why: "Whatever called once will call twice, and you've got one time in five.",
                    },
                    {
                      id: "shove-turn",
                      label: "Shove: only a really big bet moves him",
                      verdict: "wrong",
                      why: "It moves your chips. He's called rivers with sixes.",
                    },
                  ],
                  explain:
                    "The flop bet was close. The turn bet isn't: nobody folds, one card to come, and he'll pay you on the river if it's a heart whether you bet now or not.",
                },
                shift:
                  "The hearts didn't change. The fold you were buying with that second bet is out of stock.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Same nine-eight. The raiser's a {maniac} who's check-raised four flops tonight.",
                table: { spot: nineEightManiac, at: onFlop },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "free-card", "check-raise"],
                  kind: "act",
                  prompt: "He checks, with a look on his face.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Free card. If you bet, there's a good chance it costs $60 to see the same one.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.65,
                      verdict: "fine",
                      why: "He has plenty of nothing, and most of it folds. If he didn't raise so much this would be the better play.",
                    },
                  ],
                  explain:
                    "It's close, and it hangs on how often he raises. If it's now and then, bet: he folds enough. Four times tonight is more than now and then. Once he's raising a third of the time, the free card comes out ahead, because a draw can stand a call and can't stand a raise nearly as well.",
                },
                shift:
                  "For the first time the danger isn't a call, it's a raise. That turns the free card from the shy choice into the good one.",
              },
            ],
            lesson:
              "The rec sold folds, the ace-high draw could live without them, the station had none, and the maniac might raise the price. You were looking at a flush draw every time.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Two good endings: he folds, or you see a card cheaply. Work out which one is on offer.",
    "The outs are insurance. The folds are the business.",
    "The best draws can stand a call. The small ones need the fold.",
    "When the card comes, change jobs: now you want company.",
  ],
  drills: [
    {
      id: "whose-friend",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["semi-bluff", "value-bet"],
          kind: "sort",
          prompt:
            "The flop is [Qs 8s 3d]. You bet $15 and he's thinking. For each hand, what are you hoping he does?",
          buckets: [
            { id: "calls", label: "Calls" },
            { id: "folds", label: "Folds" },
            { id: "either", label: "Honestly, either" },
          ],
          items: [
            { id: "top-pair", label: "[Ah Qc]", in: "calls" },
            { id: "set", label: "[8h 8c]", in: "calls" },
            {
              id: "small-flush",
              label: "[6s 5s]",
              in: "folds",
              why: "You'd manage with a call. A fold is better than anything a six-high can expect.",
            },
            {
              id: "nut-flush",
              label: "[As Js]",
              in: "either",
              why: "Nearly half against a queen, and the best flush when it comes.",
            },
            {
              id: "combo",
              label: "[Js Ts]",
              in: "either",
              why: "A flush draw and a gutshot. Whatever he does, you've got an answer.",
            },
            { id: "air", label: "[6h 5h]", in: "folds" },
          ],
          explain:
            "Six hands, one bet, and he can't tell which. You need to. If you don't know what you're hoping for, you won't know what to do when you get the other one.",
        },
      ],
    },
    {
      id: "rank-draws",
      tags: { level: 1 },
      questions: [
        {
          id: "count-outs",
          think: "predict",
          concepts: ["out", "combo-draw"],
          kind: "number",
          prompt:
            "You have [Jh Th] on [Qh 9h 2c]. How many cards make you a straight or a flush on the turn?",
          hint: "Nine hearts, eight cards for the straight, and don't count anybody twice.",
          answer: 15,
          within: 0,
          unit: "outs",
          explain:
            "Nine hearts, plus four kings and four eights for the straight, less the [Kh] and [8h] you've already counted. Fifteen, twice over. That's why it's ahead of top pair with a hand that isn't anything yet.",
        },
        {
          id: "best-of",
          think: "goal",
          concepts: ["combo-draw", "reverse-implied-odds"],
          kind: "choice",
          prompt:
            "You can have any one of these on that flop, and all the money's going in against a queen. Which?",
          options: [
            {
              id: "ace-hearts",
              label: "[Ah 4h]",
              verdict: "fine",
              why: "Around 43 or 44%. The best flush, but still a small underdog for the money.",
            },
            {
              id: "jack-ten-hearts",
              label: "[Jh Th]",
              verdict: "best",
              why: "54%. You're the favorite, holding jack-high.",
            },
            {
              id: "jack-ten-off",
              label: "[Js Tc]",
              verdict: "wrong",
              why: "31%. Good for a call, poor for a stack.",
            },
            {
              id: "nine-ten",
              label: "[Tc 9c]",
              verdict: "wrong",
              why: "It has a pair, and it's got five cards to improve. The one that looks most like a hand is the worst of the four.",
            },
          ],
          explain:
            "With the money going in, you want the most cards, not the prettiest one. Second pair is ahead of jack-high and miles behind it for this job.",
        },
      ],
    },
    {
      id: "small-flush-crowd",
      table: { spot: smallFlushCrowd },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "limped",
        multiway: true,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["free-card", "reverse-implied-odds", "multiway"],
          kind: "act",
          prompt:
            "Four of you limped. [4h 3h] on [Kh 7h 2c], and all three check to you. $9 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Three people aren't all folding, and you can have the next card for nothing.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "fine",
              why: "Limped, and nobody's shown interest, so it takes the $9 now and then. A station and two recs usually have one king or one opinion between them.",
            },
            {
              id: "overbet",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$18 to win $9 with four-high, into three people.",
            },
          ],
          explain:
            "Each extra person makes the fold less likely and a bigger heart more likely. The two things a small flush draw wants both get worse in a crowd. When nobody's bidding, take the free one.",
        },
      ],
    },
    {
      id: "gutshot-price",
      table: { spot: gutshotFacing },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "outs",
          think: "predict",
          concepts: ["out", "gutshot"],
          kind: "number",
          prompt: "[Jd Td] on [As Kc 4h]. How many cards give you a straight on the turn?",
          answer: 4,
          within: 0,
          unit: "outs",
          explain:
            "The four queens. Queens only, and nothing else helps: a jack or a ten is a small pair on a board with an ace and a king.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "gutshot"],
          kind: "act",
          prompt: "He bets $15 into $21, and you'd have to act first on the turn as well.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Four cards out of 47 is under one in ten. The price asks for nearly three in ten.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "When the queen comes you'd need to win about $125 more from him, on average, and with an ace-king board he can see a straight as well as you can.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "He raised and the flop is ace-king. This isn't the night he folds.",
            },
          ],
          explain:
            "No folds for sale, and the card's too dear. That's the third case: not a draw, a bill. Boring, and correct.",
        },
      ],
    },
    {
      id: "combo-nit",
      table: { spot: jackTenNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["combo-draw", "semi-bluff", "nit"],
          kind: "act",
          prompt: "The same fifteen outs, the same $15 bet. The man who folds to raises made it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're about even with his whole range, holding jack-high.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Never bad with this much. But he won't pay you much when it comes, and he'd have folded now.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "best",
              why: "He lets go of jacks, tens, ace-king and a few queens. When he doesn't, you're not far off half.",
            },
          ],
          explain:
            "Against the rec who pays people off you raised too, and could live with a call. This man usually folds, and that's the better ending: he won't pay the flush, but he'll sell you the pot today.",
        },
      ],
    },
    {
      id: "king-jack-hearts",
      table: { spot: topPairFlushDraw },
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
          id: "what-is-it",
          think: "goal",
          concepts: ["hand-category", "value-bet"],
          kind: "choice",
          prompt: "[Kh Jh] on [Ks 8h 3h], and the rec bets $15. What's your hand for?",
          options: [
            {
              id: "draw",
              label: "A draw: nine hearts, so make him fold",
              verdict: "wrong",
              why: "Make him fold what? You're beating it.",
            },
            {
              id: "value",
              label: "Value: it's ahead, and it has a spare engine",
              verdict: "best",
              why: "You're ahead of about three in five of his bets and you win about 73% by the river.",
            },
            {
              id: "showdown",
              label: "A cheap showdown: king-jack could be out-kicked",
              verdict: "wrong",
              why: "It could. Then you've got nine hearts. This is far too good to tiptoe with.",
            },
          ],
          explain:
            "Name the made hand first. The draw is what makes it safe to keep playing, not the reason to push people out.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-target", "rec"],
          kind: "act",
          prompt: "$38 in the middle. $15 to you.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "No." },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "He keeps betting ace-high and tens. You keep both your hands.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.6,
              verdict: "fine",
              why: "Good if he'll pay with a worse king. It loses his ace-highs.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$190 into $38, folding what you beat. You'd be bluffing with the best hand.",
            },
          ],
          explain:
            "Two good hands in one. The mistake is playing it as if you only had the second one.",
        },
      ],
    },
    {
      id: "one-card-price",
      tags: { level: 1, street: "turn" },
      questions: [
        {
          id: "chance",
          think: "predict",
          concepts: ["out", "rule-of-2-and-4"],
          kind: "number",
          prompt:
            "Flush draw on the turn, nine clean hearts, one card to come. How often does it get there?",
          answer: 20,
          within: 2,
          unit: "%",
          explain:
            "9 of the 46 cards you can't see, a shade under 20%. On the flop, with two to come, it was about 35%. A missed turn costs you nearly half your chances.",
        },
        {
          id: "need",
          think: "predict",
          concepts: ["pot-odds", "implied-odds"],
          kind: "number",
          prompt: "There's $60 out there and he bets $30. What does your call need?",
          hint: "Your $30 over the whole pot once you've called.",
          answer: 25,
          within: 2,
          unit: "%",
          explain:
            "30 ÷ 120 is 25%, and you've got 20. A bit short on its own, so the call needs him to pay you something on the river when the heart comes. About $33 more, on average. From a rec with a king, easily. From a nit who sees three hearts, maybe not.",
        },
      ],
    },
    {
      id: "nit-lets-go",
      table: { spot: nineEightNit },
      tags: {
        level: 1,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff", "nit"],
          kind: "act",
          prompt:
            "Nine-eight of hearts, the turn missed, and the nit who called $15 checks. $53 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "A free card at one in five. You're leaving the better offer on the table, that's all.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "He calls once with tens and jacks, and he's shown you what he does the second time.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.2,
              verdict: "wrong",
              why: "$11 doesn't fold jacks. It just makes your free card cost $11.",
            },
          ],
          explain:
            "One card to come is a thin draw, so this is mostly a bluff with a spare tire. Against him, that's plenty. Swap in the station and it's a check without thinking.",
        },
      ],
    },
    {
      id: "check-raised",
      table: { spot: checkRaised },
      tags: {
        level: 3,
        players: ["maniac"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-happened",
          think: "goal",
          concepts: ["semi-bluff", "check-raise"],
          kind: "choice",
          prompt:
            "You bet $15 with [9h 8h], and the maniac makes it $60. Which good ending is still on offer?",
          options: [
            {
              id: "fold-him",
              label: "The fold: shove and he'll give up his nonsense",
              verdict: "wrong",
              why: "Some of it. He's put in $60 of his $190 and he doesn't enjoy folding.",
            },
            {
              id: "cheap-card",
              label: "A cheap card: he's laid me a price",
              verdict: "wrong",
              why: "$45 to win $98, with more to come on the turn. It isn't cheap, it's bearable.",
            },
            {
              id: "not-much",
              label: "Neither one, really",
              verdict: "best",
              why: "That's what a raise does to a draw. It takes the cheap card away and doesn't offer a fold.",
            },
          ],
          explain: "This was the reason to check back against him.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "implied-odds"],
          kind: "act",
          prompt: "$45 more to call, $98 in the middle, $175 behind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 31% and you're comfortably over it. It feels like being run over. It's being offered a decent price by a rude man.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You're around 42% against his raises if you see both cards, you're in position, and he'll pay when it comes. Uncomfortable and right.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "It guarantees both cards and folds some of his nonsense. As good as calling, if he can fold at all.",
            },
          ],
          explain:
            "The 42% counts two cards, and a call only buys one. Miss the turn, which happens four times in five, and he bets his last $130 at you, and you're guessing. So the call needs him to put that $130 in when the heart does come. He probably will.\n\nThe shove buys both cards now. When he calls you're about $6 behind on the deal, and every fold wins you $98. If he gives up one time in seven or more, it's the better of the two. Neither is free, and the card was free a minute ago. If there was a mistake, it came before the raise.",
        },
      ],
    },
    {
      id: "ace-five-gives-up",
      table: { spot: aceFiveRiver },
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
          id: "flop",
          think: "goal",
          concepts: ["semi-bluff"],
          kind: "choice",
          at: { street: "flop", acts: 3 },
          prompt: "You bet $15 with [Ah 5h] and he called. What had you hoped for?",
          options: [
            {
              id: "only-fold",
              label: "A fold, and nothing else would do",
              verdict: "wrong",
              why: "That's seven-six offsuit you're thinking of.",
            },
            {
              id: "either",
              label: "A fold, and a call was all right too",
              verdict: "best",
              why: "Best flush draw, an ace that's sometimes good. You don't mind company.",
            },
            {
              id: "raise",
              label: "A raise, so the money goes in",
              verdict: "wrong",
              why: "You'd be about 45% against a king. All right, not something to order.",
            },
          ],
          explain: "Two good endings, plus a decent hand when he picks the third.",
        },
        {
          id: "turn",
          think: "predict",
          concepts: ["semi-bluff", "barrel"],
          kind: "choice",
          at: { street: "turn", acts: 3 },
          prompt:
            "The turn's the [8s]. You bet $35 more and he called again. What was that bet mostly for?",
          options: [
            {
              id: "tens",
              label: "Tens, jacks and nines folding",
              verdict: "best",
              why: "They called once. Another bet, and a good few let go. And if not, a fifth of the deck saves you, plus an ace now and then.",
            },
            {
              id: "kings",
              label: "Kings folding",
              verdict: "wrong",
              why: "He's a rec with a king. Put it out of your mind.",
            },
            {
              id: "value",
              label: "Getting called by worse",
              verdict: "wrong",
              why: "Smaller heart draws, which he has a few of. Not enough to plan around.",
            },
          ],
          explain:
            "A fair second bet with a strong draw. It didn't work, which isn't the same as being wrong.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["air", "hand-category"],
          kind: "act",
          prompt:
            "The river's the [Jd]. No heart, no ace. He checks. $123 in the middle, $140 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "He called $15 and $35 with something. You've got ace-high and no more cards coming.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "About three people in the world have folded a king to this. Tens, maybe. Not enough of them.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "The draw was your insurance, and it lapsed when that card hit the felt.",
            },
          ],
          explain:
            "The job's gone. It was a draw for two streets, and a draw that's run out of cards is just ace-high. You can still bluff with a missed draw against someone who folds. This one called twice.",
        },
      ],
    },
    {
      id: "eights-with-help",
      table: { spot: eightsWithDraw },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "job",
          think: "goal",
          concepts: ["hand-category", "thin-value"],
          kind: "choice",
          prompt:
            "Pocket eights, again. The flop is [9h 7s 6d] and the rec checks. What have you got here?",
          options: [
            {
              id: "showdown",
              label: "A showdown hand: there's a nine out there",
              verdict: "wrong",
              why: "That was the king-high flop. You're ahead of four in five of his hands, and ten cards improve you when you aren't.",
            },
            {
              id: "both",
              label: "A value bet that turns into a draw if it's wrong",
              verdict: "best",
              why: "Sevens, sixes and gutshots pay you now. If he's got the nine, any ten or five makes your straight.",
            },
            {
              id: "air",
              label: "Trouble: this board is all his",
              verdict: "wrong",
              why: "He has a straight sometimes. But every one of them needs an eight, and you're holding two.",
            },
          ],
          explain:
            "Two jobs at once, and they cover for each other. The pair bets for value. The draw means you don't mind finding out you were behind.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-target", "semi-bluff"],
          kind: "act",
          prompt: "$21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Any card from ten to ace makes your pair smaller, and his sixes and sevens would've paid today.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "Called by plenty of worse, and never in terrible shape.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Folds all the sevens. Gets called by ten-eight.",
            },
          ],
          explain:
            "On a king-high flop these two cards wanted quiet. On this one they want to bet, and that's the only difference between the two flops you'd need to remember.",
        },
      ],
    },
  ],
};

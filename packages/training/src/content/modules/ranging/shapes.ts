import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { kingTenBig as bigBet, callCall, kingTen, recThreeBet, tags } from "./spots";

const bigBetDeuces = vary(bigBet, { id: "ranging.deuces-big", cards: "2s 2c" });
const stationBets = vary(kingTen, {
  id: "ranging.king-ten-station",
  villains: { BB: { type: "station", notes: "Has bet one river tonight. He had a straight." } },
});

const kingHigh: Spot = {
  id: "ranging.king-queen-river",
  stack: 300,
  hero: "BTN",
  cards: "Kh Qs",
  villains: {
    BB: { type: "reg", notes: "Doesn't bet top pair on a river. Checks it, and calls with it." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 9c 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "7d", acts: "BB bet 65" },
  },
};
const kingHighNine = vary(kingHigh, { id: "ranging.nine-eight-river", cards: "9h 8h" });

const wholeHand: Spot = {
  id: "ranging.shape-by-shape",
  stack: 300,
  hero: "BB",
  cards: "Ac Jc",
  villains: { CO: { type: "reg" } },
  line: {
    pre: "CO raise 8, BB call",
    flop: { cards: "Js 8d 4c", acts: "BB check, CO bet 6, BB call" },
    turn: { card: "3h", acts: "BB check, CO check" },
    river: { card: "Kd", acts: "BB bet 15, CO raise 90" },
  },
};

export const SHAPES: Lesson = {
  id: "ranging.shapes",
  title: "Is the middle still in there?",
  asks: "What shape is their range?",
  summary:
    "Why top pair can be worth no more than second pair, and the four words for when that happens.",
  teaches: ["linear", "merged", "condensed", "polar"],
  needs: ["ranging.capped"],
  steps: [
    {
      id: "twenty-dollars",
      title: "Twenty into forty-one",
      table: { spot: kingTen },
      blocks: [
        {
          kind: "text",
          text: "You bet the flop with [Kh Th], he called, and the turn went check, check. Now the river's a harmless [2h] and he bets $20 into $41.\n\nHe's a decent {reg}. He's got straights here, and sets. He's also got plain old tens, and he's happy to bet those for a price like this.",
        },
        {
          kind: "question",
          question: {
            id: "ten-or-seven",
            think: "read",
            concepts: ["range", "kicker"],
            kind: "choice",
            prompt: "Facing this $20, would you rather hold your king-ten or [As 7s]?",
            options: [
              {
                id: "small-difference",
                label: "King-ten, but there's not much in it",
                verdict: "wrong",
                why: "That's true against some bets. You'll meet one in a few minutes. Not this one.",
              },
              {
                id: "no-difference",
                label: "Doesn't matter. Both only beat a bluff",
                verdict: "wrong",
                why: "King-ten beats his worse tens, and at $20 there are plenty of those in there.",
              },
              {
                id: "big-difference",
                label: "King-ten, by a mile",
                verdict: "best",
                why: "It beats Q-T, J-T and T-9, and they're all betting. Ace-seven beats none of them.",
              },
            ],
            explain:
              "King-ten wins about 56% against the hands he'd bet $20 with. Ace-seven wins 14%. That's how it should be: better pair, better hand. Hold on to those two numbers and we'll change the bet.",
          },
        },
      ],
    },
    {
      id: "eighty-dollars",
      title: "Now eighty",
      table: { spot: bigBet },
      blocks: [
        {
          kind: "text",
          text: "Same river, same reg, same cards. This time he bets **$80** into $41.",
        },
        {
          kind: "question",
          question: {
            id: "which-now",
            think: "read",
            concepts: ["range", "bluff-catcher"],
            kind: "choice",
            prompt:
              "Top pair with a king, or second pair with an ace. Which would you rather have now?",
            hint: "Which of his hands would bet this much? Which of those does each one beat?",
            options: [
              {
                id: "king-ten",
                label: "King-ten, by a mile again",
                verdict: "wrong",
                why: "It was miles ahead because it beat his worse tens. Would he bet $80 with a ten?",
              },
              {
                id: "level",
                label: "Hardly matters. Ace-seven, if anything",
                verdict: "best",
                why: "Top pair wins 38%. Second pair wins 41%.",
              },
              {
                id: "neither",
                label: "Neither. A bet that size is never a bluff",
                verdict: "wrong",
                why: "From some people. This is a reg, with a few straight draws that missed.",
              },
            ],
            explain:
              "Yes, really. For $20 your king-ten was four times as good as ace-seven. For $80 it's a shade worse. Your cards didn't change and neither did the board. Something left his range, and it was the thing king-ten was beating.",
          },
        },
      ],
    },
    {
      id: "where-did-the-tens-go",
      title: "Where did the tens go?",
      table: { spot: bigBet },
      blocks: [
        {
          kind: "text",
          text: "Put yourself in his seat with [Qs Td]. Would you bet $80? What would call you that you beat?",
        },
        {
          kind: "question",
          question: {
            id: "which-size",
            think: "read",
            concepts: ["polar", "merged", "combo"],
            kind: "sort",
            prompt: "Which of his hands would bet either amount, and which would only bet the $20?",
            buckets: [
              { id: "both", label: "$20 or $80" },
              { id: "small", label: "Only the $20" },
              { id: "check", label: "Checks" },
            ],
            items: [
              {
                id: "tens",
                label: "Tens: A-T, K-T, Q-T, J-T, T-9",
                hands: "AT, KT, QT, JT, T9",
                in: "small",
                why: "$20 gets paid by sevens. $80 only gets paid by hands that beat a ten.",
              },
              {
                id: "missed",
                label: "Missed draws: J-9, J-8, Q-9 suited",
                hands: "J9s, J8s, Q9s",
                in: "both",
                why: "The only way they win is if you fold, and some go bigger to make sure.",
              },
              {
                id: "sevens",
                label: "Sevens: A-7, 8-7 suited",
                hands: "A7s, 87s",
                in: "check",
                why: "Good enough to win a showdown for free. Not good enough to charge for it.",
              },
              {
                id: "straights",
                label: "Straights: 9-8 and 5-4 suited",
                hands: "98s, 54s",
                in: "both",
              },
              { id: "sets", label: "7-7, 6-6, 3-3", hands: "77, 66, 33", in: "both" },
              { id: "two-pair", label: "T-7 and 7-6 suited", hands: "T7s, 76s", in: "both" },
            ],
            explain:
              "Look at the tens. At $20 they're in, 38 combos of them. At $80 they've gone and nothing's come in to replace them. Straights, sets and air. Same man, same river. The *middle* got up and left.",
          },
        },
      ],
    },
    {
      id: "two-ends",
      title: "The first word: polar",
      table: { spot: bigBet },
      blocks: [
        {
          kind: "text",
          text: "Line his hands up from best to worst and color in the ones that bet.",
        },
        {
          kind: "spectrum",
          title: "What's behind each bet",
          rows: [
            {
              label: "The $20",
              parts: [
                { label: "Straights, sets, two pair", share: 28, tone: "value" },
                { label: "All his tens", share: 55, tone: "medium" },
                { label: "Misses", share: 17, tone: "air" },
              ],
            },
            {
              label: "The $80",
              parts: [
                { label: "Straights, sets, two pair", share: 28, tone: "value" },
                { label: "Gone", share: 55, tone: "gone" },
                { label: "Misses", share: 17, tone: "air" },
              ],
            },
          ],
          note: "About 70 combos for the $20 and 32 for the $80.",
        },
        {
          kind: "text",
          text: "Two ends with a hole where the middle should be: that's {polar}. You've built one yourself, re-raising with aces and a few small suited cards. Now you're on the receiving end, so look at what it does to four of your hands.",
        },
        {
          kind: "compare",
          head: ["You hold", "Vs the $20", "Vs the $80"],
          rows: [
            ["[Kh Th], top pair", "56%", "38%"],
            ["[9s Th], top pair, small kicker", "19%", "35%"],
            ["[Ah 7h], second pair", "14%", "41%"],
            ["[2s 2c], a set", "82%", "49%"],
          ],
          note: "The small gaps in the last column come from the cards you hold. Your seven takes three real hands away from him.",
        },
        {
          kind: "text",
          text: "Every pair does the same job: it beats all his misses and none of his real hands. They've become {bluff-catcher|bluff-catchers}. So “but I've got top pair” isn't an argument any more. How often he bluffs is. The $80 needs 40%, so you're right on the edge with any of them.",
        },
      ],
    },
    {
      id: "same-size-linear",
      title: "The second word: linear",
      table: { spot: recThreeBet },
      blocks: [
        {
          kind: "text",
          text: "Polar has an opposite, and it's easiest to see before the flop, where the grid does the drawing. You raise, and a rec re-raises.\n\nHe does it with tens and up, A-J suited and up, K-Q suited, A-Q and A-K. Strong, then good, then decent, then stop. No gaps. That's {linear}. Most recs do it like this without ever having heard the word: they re-raise when they like their cards.",
        },
        {
          kind: "range",
          title: "Linear: the top, and down from there",
          layers: [
            { label: "Good", range: "TT-JJ, AJs-AQs, KQs, AQo", tone: "medium" },
            { label: "Best", range: "QQ+, AK", tone: "value" },
          ],
          note: "70 combos, about one hand in nineteen. All of it packed into the top left corner.",
        },
        {
          kind: "question",
          question: {
            id: "linear-means",
            think: "read",
            concepts: ["linear", "domination"],
            kind: "choice",
            prompt: "You have [Ad Qd]. What does it mean for you that his re-raise has no gaps?",
            options: [
              {
                id: "all-ahead",
                label: "You're only beating bluffs",
                verdict: "wrong",
                why: "He hasn't got bluffs. He's got worse good hands, which is better news.",
              },
              {
                id: "nothing",
                label: "Nothing. A re-raise is a re-raise",
                verdict: "wrong",
                why: "You'd be playing against aces every time. He has tens and king-queen as well.",
              },
              {
                id: "some-beaten",
                label: "You're ahead of some of it: A-J, K-Q",
                verdict: "best",
                why: "The medium hands are in there, so there's something worse than yours.",
              },
            ],
            explain:
              "Against a linear list, how good your hand is actually counts. Better cards beat more of it. That sounds obvious until you meet the other kind.",
          },
        },
      ],
    },
    {
      id: "make-it-polar",
      title: "Same number, hole in the middle",
      blocks: [
        {
          kind: "text",
          text: "Now do the same re-raise the other way. A thinking player, up against someone who *does* fold, might keep only the very best, and add a few hands that would like you to go away: small suited aces and suited connectors.\n\nTens and ace-queen don't get thrown out. They *call*, because a re-raise folds everything they beat and gets called by everything that beats them.",
        },
        {
          kind: "question",
          question: {
            id: "cut-to-polar",
            think: "read",
            concepts: ["polar", "linear"],
            kind: "range",
            prompt:
              "Below is the linear 70. Turn it polar: empty out the middle, then paint a few suited bluffs at the bottom.",
            hint: "Keep queens-plus and ace-king. For the bluffs, start with ace-five suited and its neighbors.",
            start: "TT+, AJs+, KQs, AQo+",
            must: "QQ+, AK, A5s-A3s",
            not: "TT, AQo, AQs, AJs, KQs",
            explain:
              "Queens-plus and ace-king is 34 combos. Add A-5 to A-2 suited and the connectors from 5-4 up to 9-8 and you're back at 70. It's the same number of hands with a completely different look: a clump in the corner, a few little aces out along the top edge, a sprinkle down the diagonal, and a hole between them.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Look for the hole",
          text: "Don't look at the best hands to tell the two apart. Both have those. Ask what the **medium** hands did. Still in there: linear. Gone somewhere else: polar.",
        },
      ],
    },
    {
      id: "merged",
      title: "The third: merged, which you've met",
      table: { spot: kingTen },
      blocks: [
        {
          kind: "text",
          text: "Back to the $20. Straights, sets, then ace-ten, king-ten, queen-ten, jack-ten, all the way down. That's top-down too. After the flop, when somebody's betting for value and keeps going into the medium hands, people say {merged} instead of linear. Same picture, and you deal with it the same way.",
        },
        {
          kind: "question",
          question: {
            id: "trade-up",
            think: "read",
            concepts: ["merged", "kicker"],
            kind: "choice",
            prompt:
              "You're facing the $20 with king-ten and somebody offers you a swap. Which one do you take?",
            options: [
              {
                id: "ace-ten",
                label: "[Ad Ts]",
                verdict: "best",
                why: "56% goes to 67%. It beats every other ten, and tens are most of the bet.",
              },
              {
                id: "ace-seven",
                label: "[As 7s]",
                verdict: "wrong",
                why: "That was a good trade against the $80. Here it drops you to 14%.",
              },
              {
                id: "none",
                label: "No swap. Pairs are all bluff-catchers",
                verdict: "wrong",
                why: "Only when there's a hole. His worse tens are sitting right there for you to beat.",
              },
            ],
            explain:
              "Against linear or merged, your kicker earns money. Against polar it's decoration. That's what the words are for.",
          },
        },
      ],
    },
    {
      id: "all-middle",
      title: "And the last: condensed",
      table: { spot: callCall },
      blocks: [
        {
          kind: "text",
          text: "Where do medium hands go when they don't bet? They call. So a calling list looks like the piece that's missing from a polar one: no top, no bottom, all middle. That's {condensed}.\n\nYou've built one already. She called the flop on [Qh 8h 3c], called the [4s], and checked the [2d]. The sets raised. The nothing-hands folded. Twice.",
        },
        {
          kind: "question",
          question: {
            id: "condensed-sort",
            think: "read",
            concepts: ["condensed", "range"],
            kind: "sort",
            prompt: "Two bets, two calls. Which part of her range did each group end up in?",
            buckets: [
              { id: "top", label: "Went off the top" },
              { id: "middle", label: "Still here" },
              { id: "bottom", label: "Went off the bottom" },
            ],
            items: [
              {
                id: "sets",
                label: "8-8, 3-3",
                hands: "88, 33",
                in: "top",
                why: "Raised the flop with two hearts out.",
              },
              { id: "small", label: "6-6 and 5-5", hands: "66, 55", in: "bottom" },
              {
                id: "overs",
                label: "A-K, K-J, no hearts",
                hands: "AcKd, AcKs, AcKc, KsJs, KcJc, KdJd, KsJd, KsJc, KdJs, KdJc, KcJs, KcJd",
                in: "bottom",
              },
              { id: "jacks", label: "J-J, T-T, 9-9", hands: "JJ, TT, 99", in: "middle" },
              {
                id: "eights",
                label: "A-8, 9-8, 8-7 suited",
                hands: "A8, 98, 87s",
                in: "middle",
                why: "The weaker ones might have gone on the turn.",
              },
              { id: "queens", label: "K-Q, Q-J, Q-T", hands: "KQ, QJ, QT", in: "middle" },
            ],
            explain:
              "One pair, nearly all of it, plus hearts that missed. She has very little you're afraid of, and very little that's giving up either. You'll see this picture a lot: nearly everyone who checks and calls ends up holding it.\n\n({capped|Capped} isn't a fifth shape. It says the top's missing, and a condensed range always has that.)",
          },
        },
      ],
    },
    {
      id: "size-hints",
      title: "The size hints. The person decides",
      blocks: [
        {
          kind: "text",
          text: "Someone who's studied goes two-ended with big bets and top-down with small ones, on purpose. Hardly anyone at your table ever decided that. They bet big because the hand is big. So the same $80 that has straights *and* missed draws from this reg may be only the straights from the man next to him.\n\nWork out the shape from what this person does with their medium hands and with their misses. Those are two separate facts, and a showdown gives you either one.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I can't fold top pair”",
          text: "Against a merged bet, sure. Against big-hands-or-nothing it isn't top pair any more. It's a guess about how often he bluffs, wearing a nice shirt.",
        },
        {
          kind: "text",
          text: "What you *do* about each shape gets the next lesson to itself. First, watch it change.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change the bet, the cards, the man",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "river-shapes",
            title: "The river bet",
            start: {
              table: { spot: kingTen },
              question: {
                id: "start",
                think: "choose",
                concepts: ["merged", "pot-odds"],
                kind: "act",
                prompt: "The reg bets $20 into $41. You have K-T.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're ahead of all his worse tens, and you only need 25%.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "It's merged. There are worse hands betting, and you beat them.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.8,
                    verdict: "wrong",
                    why: "His tens fold and his straights don't. You'd turn the good shape into the bad one all by yourself.",
                  },
                ],
                explain: "56% against a price of 25%. You can call this without reading his mind.",
              },
            },
            twists: [
              {
                id: "size",
                changes: "size",
                from: "start",
                say: "He bets $80 instead.",
                table: { spot: bigBet },
                question: {
                  id: "size",
                  think: "read",
                  concepts: ["polar"],
                  kind: "choice",
                  prompt: "Which of these would now change your mind the most?",
                  options: [
                    {
                      id: "bluffs",
                      label: "How often he fires his missed draws",
                      verdict: "best",
                      why: "How often he has air is the whole question.",
                    },
                    {
                      id: "kicker",
                      label: "Having A-T instead of K-T",
                      verdict: "wrong",
                      why: "It beats the same air and loses to the same straights.",
                    },
                    {
                      id: "pot",
                      label: "Having put more in earlier",
                      verdict: "wrong",
                      why: "It's in the middle. It isn't yours any more.",
                    },
                  ],
                  explain:
                    "You need 40% now, and you've got 38% if he fires every one of his 12 misses. So with K-T it's a fold, by a whisker, and a clear one if he ever gives up on a draw. His habits decide it and your kicker doesn't.",
                },
                shift:
                  "The tens left, so there's nothing in the middle for you to beat. Your hand went from “ahead of plenty” to “good when he's lying”.",
              },
              {
                id: "cards",
                changes: "cards",
                from: "last",
                say: "Still $80. But you've got [2s 2c], and the river gave you a set.",
                table: { spot: bigBetDeuces },
                question: {
                  id: "cards",
                  think: "choose",
                  concepts: ["polar", "bluff-catcher"],
                  kind: "act",
                  prompt: "A set was 82% against his $20. What do you do with it here?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You win about half the time and you need 40%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "It beats the misses and the two pairs. It loses to the straights and to every bigger set.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "The misses fold and the straights don't. Only ten-seven and seven-six would pay you off, and there are four of those.",
                    },
                  ],
                  explain:
                    "49%. It's a better call than king-ten, and it's still nowhere near what a set feels like. Against his $20 you'd raise it, because there were 38 tens in there to pay you. Now there's nobody between his misses and his monsters.",
                },
                shift:
                  "You went from one pair to three of a kind and picked up eleven points. That's how you can tell the middle's missing.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Back to K-T and a $20 bet. The man betting is a station. He's bet one river all night, and it was a straight.",
                table: { spot: stationBets },
                question: {
                  id: "station",
                  think: "read",
                  concepts: ["station", "merged"],
                  kind: "choice",
                  prompt: "What shape is his $20?",
                  options: [
                    {
                      id: "merged",
                      label: "Merged, like the reg's",
                      verdict: "wrong",
                      why: "The reg bets Q-T there to get paid. It wouldn't cross this man's mind.",
                    },
                    {
                      id: "top-only",
                      label: "The top of his hands, with no air under it",
                      verdict: "best",
                      why: "He bets when he has it. The missed draws check, and so do most of his little tens.",
                    },
                    {
                      id: "polar",
                      label: "Polar: straights or a bluff",
                      verdict: "wrong",
                      why: "You'd need the bluffs. Which river did he ever bluff?",
                    },
                  ],
                  explain:
                    "Same $20, much shorter list, and it's all from the left-hand end. If he's betting A-T, Q-T and J-T as well you win a bit over a third of the time. If he isn't, hardly ever.",
                },
                shift:
                  "The number on the bet didn't change and the shape did. A size suggests a shape. The person decides it.",
              },
            ],
            lesson:
              "The shape comes from what the middle of *their* range did. It decides if your hand is something to be proud of or only a lie detector.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you decide what your pair's worth, ask what their medium hands just did.",
    "Still in there (linear, merged): your kicker matters. Gone (polar): top pair and third pair are nearly the same hand.",
    "Calls make condensed ranges. All middle, no monsters, not much rubbish.",
    "The size hints at the shape. The person confirms it.",
  ],
  drills: [
    {
      id: "does-the-kicker-work",
      tags: tags(1, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["merged", "polar", "kicker"],
          kind: "sort",
          prompt: "You've got top pair. In which of these does a better kicker win you more?",
          buckets: [
            { id: "helps", label: "Kicker earns money" },
            { id: "idle", label: "Kicker does nothing" },
          ],
          items: [
            {
              id: "any-top-pair",
              label: "A rec bets a third of the pot with any top pair",
              in: "helps",
              why: "Their worse kickers are in the bet.",
            },
            {
              id: "overbet",
              label: "A reg who checks one pair bets twice the pot",
              in: "idle",
              why: "Straights or a miss. Neither has a kicker.",
            },
            {
              id: "called-twice",
              label: "She called two bets with some top pair, and you're betting again",
              in: "helps",
              why: "All middle, so there are worse ones to pay you.",
            },
            {
              id: "nit",
              label: "A nit raises the river",
              in: "idle",
              why: "One end of the picture, and it isn't the end you beat.",
            },
          ],
          explain:
            "Look for hands like yours, only worse. If they're in there, your kicker has somebody to beat.",
        },
      ],
    },
    {
      id: "name-that-shape",
      tags: tags(1, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "a",
          think: "read",
          concepts: ["linear"],
          kind: "choice",
          prompt: "Before the flop, a rec re-raises with J-J and up, A-K and A-Q. Nothing else.",
          options: [
            {
              id: "linear",
              label: "Linear",
              verdict: "best",
              why: "The top, then the next bit down, then it stops.",
            },
            {
              id: "polar",
              label: "Polar",
              verdict: "wrong",
              why: "There's no bottom end. Nothing in there wants a fold.",
            },
            {
              id: "condensed",
              label: "Condensed",
              verdict: "wrong",
              why: "It has the best hands in it. Condensed is missing those.",
            },
          ],
          explain: "No gaps, no bluffs.",
        },
        {
          id: "b",
          think: "read",
          concepts: ["condensed"],
          kind: "choice",
          prompt: "A flop call on [Jh Th 8c]: tens, eights, a jack with a bad kicker, some hearts.",
          options: [
            {
              id: "condensed",
              label: "Condensed",
              verdict: "best",
              why: "The big hands raised and the air folded. This is the bit between.",
            },
            {
              id: "merged",
              label: "Merged",
              verdict: "wrong",
              why: "That's a word for a betting range that starts at the top. This one has no top.",
            },
            {
              id: "polar",
              label: "Polar",
              verdict: "wrong",
              why: "Polar is exactly what's *not* here.",
            },
          ],
          explain: "All middle.",
        },
        {
          id: "c",
          think: "read",
          concepts: ["polar"],
          kind: "choice",
          prompt:
            "A shove on a river where the flush came in: flushes, one set, and some straight draws that never got there.",
          options: [
            {
              id: "merged",
              label: "Merged",
              verdict: "wrong",
              why: "Where are the top pairs? They checked.",
            },
            { id: "polar", label: "Polar", verdict: "best", why: "Two ends and a hole." },
            {
              id: "linear",
              label: "Linear",
              verdict: "wrong",
              why: "It jumps from a set straight to nothing at all.",
            },
          ],
          explain: "A set or a straight draw that missed, with nothing between them.",
        },
        {
          id: "d",
          think: "read",
          concepts: ["merged"],
          kind: "choice",
          prompt:
            "You bet the river against a station with two pair, top pair, and second pair with a good kicker.",
          options: [
            {
              id: "merged",
              label: "Merged",
              verdict: "best",
              why: "Value all the way down into the medium hands, because worse calls.",
            },
            {
              id: "polar",
              label: "Polar",
              verdict: "wrong",
              why: "You'd need some bluffs, and he isn't folding to them.",
            },
            {
              id: "condensed",
              label: "Condensed",
              verdict: "wrong",
              why: "Your two pair's in there. Nothing's missing from the top.",
            },
          ],
          explain: "A range that starts at the top and keeps going further than most people dare.",
        },
      ],
    },
    {
      id: "fill-the-hole",
      tags: tags(1, "pre", "in", [], { depth: undefined, pot: undefined }),
      questions: [
        {
          id: "to-linear",
          think: "read",
          concepts: ["linear", "polar"],
          kind: "range",
          prompt:
            "This re-raise is polar. The person across from you turns out to be a station who never folds before the flop. Repaint it linear.",
          hint: "Bluffs out. Then add the hands that are happy to be called by worse.",
          start: "QQ+, AK, A5s-A2s, 54s, 65s, 76s, 87s, 98s",
          must: "TT+, AQs+, AQo+",
          not: "A2s-A5s, 54s, 65s, 76s, 87s",
          explain:
            "If nobody's folding, the bottom end has no job. Tens and ace-queen go in instead, because he calls with worse pairs and worse aces. The hole fills up.",
        },
      ],
    },
    {
      id: "six-actions",
      tags: tags(2, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["linear", "merged", "condensed", "polar"],
          kind: "sort",
          prompt: "What picture does each of these usually make?",
          buckets: [
            { id: "top-down", label: "Top down, no gaps" },
            { id: "middle", label: "All middle" },
            { id: "ends", label: "Two ends" },
          ],
          items: [
            { id: "nit-raise", label: "A nit opens under the gun", in: "top-down" },
            { id: "call-call", label: "A rec calls the flop and the turn", in: "middle" },
            {
              id: "small-value",
              label: "A reg bets half the pot into a station on the river",
              in: "top-down",
              why: "He's getting paid by worse, so he goes well down the list.",
            },
            {
              id: "flat",
              label: "A reg calls a raise on the button",
              in: "middle",
              why: "The best ones re-raised and the worst ones folded.",
            },
            {
              id: "check-back-turn",
              label: "A reg bets the flop, checks the turn behind",
              in: "middle",
              why: "He'd carry on with his big hands and with some of his draws. This is the pair that wants to get to the end.",
            },
            { id: "reg-overbet", label: "A good reg bets twice the pot on the river", in: "ends" },
          ],
          explain:
            "Raises and bets include the top. Calls and checks collect the middle. When a bet gets really big, the middle drops out of it.",
        },
      ],
    },
    {
      id: "king-queen-then-nine",
      whatIf: {
        id: "rank",
        title: "$65 on the river",
        start: {
          table: { spot: kingHigh },
          question: {
            id: "king-queen",
            think: "read",
            concepts: ["polar", "bluff-catcher"],
            kind: "choice",
            prompt:
              "This reg doesn't bet top pair on rivers: he checks it and calls. Now he bets $65 into $45 on [Kd 9c 4s 2h 7d]. What's your K-Q ahead of?",
            options: [
              {
                id: "kings",
                label: "K-J, K-T and the missed hands",
                verdict: "wrong",
                why: "Most players, at a smaller size, yes. This one's kings are in the check.",
              },
              {
                id: "air",
                label: "His missed hands and that's all",
                verdict: "best",
                why: "K-J and K-T check with him.",
              },
              {
                id: "nothing",
                label: "Nothing at all",
                verdict: "wrong",
                why: "He's a reg. Q-J and J-T called the flop, missed, and have to do something.",
              },
            ],
            explain:
              "You know what his middle does: it checks and calls. So this bet has a hole in it exactly where you'd like some customers.",
          },
        },
        twists: [
          {
            id: "nine",
            changes: "cards",
            from: "start",
            say: "Swap the K-Q for [9h 8h].",
            table: { spot: kingHighNine },
            question: {
              id: "nine",
              think: "read",
              concepts: ["polar", "bluff-catcher"],
              kind: "choice",
              prompt: "Second pair now. If you'd call with K-Q, do you call with this?",
              options: [
                {
                  id: "no",
                  label: "No. Top pair is as far down as I go",
                  verdict: "wrong",
                  why: "How far down makes no difference when there's nothing in between.",
                },
                {
                  id: "raise",
                  label: "Raise it, since it can't win a showdown",
                  verdict: "wrong",
                  why: "It can. It beats every bluff he has.",
                },
                {
                  id: "yes",
                  label: "Yes. It beats the same bluffs",
                  verdict: "best",
                  why: "And one of your nines makes his set and his K-9 a little less likely.",
                },
              ],
              explain:
                "Against sets, K-9 and missed suited connectors, K-Q wins about 52% and 9-8 about 58%. The worse hand does better, because of which cards it uses up.",
            },
            shift:
              "Your hand dropped a whole pair and the decision didn't notice. What moves this one is a bluff, or a bluff that never comes.",
          },
        ],
        lesson:
          "When you've worked out that a bet is polar, stop looking at your kicker and start remembering his showdowns.",
      },
      questions: [],
      tags: tags(3, "river", "in", ["reg"]),
    },
    {
      id: "rather-face",
      tags: tags(2, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "which",
          think: "read",
          concepts: ["merged", "polar"],
          kind: "choice",
          prompt:
            "You have top pair, good kicker, on the river. Two regs bet half the pot at you. One bets his top pairs for value. The other checks those, and bets only two pair or better, plus bluffs. Whose bet does your *kicker* help against?",
          options: [
            {
              id: "second",
              label: "The one who bets big hands and bluffs",
              verdict: "wrong",
              why: "You'd beat his bluffs with bottom pair. The kicker does no work.",
            },
            {
              id: "first",
              label: "The one who bets his top pairs",
              verdict: "best",
              why: "Worse kickers are in there for you to beat.",
            },
            {
              id: "both",
              label: "Both about the same",
              verdict: "wrong",
              why: "Same price, two different shapes behind it.",
            },
          ],
          explain:
            "Which is *better* to face depends on how often the second man bluffs. But you can only out-kick someone who bets hands with kickers.",
        },
      ],
    },
    {
      id: "one-hand-three-shapes",
      table: { spot: wholeHand },
      tags: tags(2, "river", "out", ["reg"]),
      questions: [
        {
          id: "open",
          think: "read",
          at: { street: "flop", acts: 2 },
          concepts: ["linear"],
          kind: "choice",
          prompt:
            "He raised before the flop, then bet $6 into $17 on [Js 8d 4c]. He does that with nearly every flop. What did the flop bet do to his range?",
          options: [
            {
              id: "nothing",
              label: "Nothing. It's still everything he opened",
              verdict: "best",
              why: "A bet he makes with everything can't take anything out.",
            },
            {
              id: "polar",
              label: "Made it polar",
              verdict: "wrong",
              why: "His middle bet as well. For $6, why not?",
            },
            {
              id: "strong",
              label: "Cut it to jacks and better",
              verdict: "wrong",
              why: "He'd have to check the rest, and he doesn't.",
            },
          ],
          explain:
            "Everything from aces to nine-seven suited, best to worst, no gaps. A small bet with the lot.",
        },
        {
          id: "turn-check",
          think: "read",
          at: { street: "turn", acts: 2 },
          concepts: ["condensed"],
          kind: "choice",
          prompt: "Turn [3h]: you check and he checks behind. Now what does it look like?",
          options: [
            {
              id: "trap",
              label: "He's trapping",
              verdict: "wrong",
              why: "On a board this quiet some regs do, now and then. Mostly they'd rather be paid twice.",
            },
            {
              id: "ends",
              label: "Either nothing or a monster",
              verdict: "wrong",
              why: "The nothing would often have fired again, and the monsters too. It's the bit between that likes a free card.",
            },
            {
              id: "middle",
              label: "Mostly middling: eights, tens, ace-high",
              verdict: "best",
              why: "His big hands had two streets of value to get, and he's skipped one.",
            },
          ],
          explain: "Condensed, more or less, with a few give-ups at the bottom.",
        },
        {
          id: "river-raise",
          think: "read",
          concepts: ["polar"],
          kind: "choice",
          prompt:
            "River [Kd]. You bet $15 with A-J for value and he raises to $90. What shape is that?",
          options: [
            {
              id: "merged",
              label: "Merged: any king is raising",
              verdict: "wrong",
              why: "K-T calls $15. Six times your bet needs more than that, or a lot less.",
            },
            {
              id: "polar",
              label: "Polar: the king made him something, or he's at it",
              verdict: "best",
              why: "His eights and tens would call or fold. None of them makes it $90.",
            },
            {
              id: "same",
              label: "Still condensed. He checked the turn",
              verdict: "wrong",
              why: "That was before a king came and before he put in $90. The middle doesn't do this.",
            },
          ],
          explain:
            "One player, one hand, three shapes. So your ace-jack went from “ahead of most of it” to “beats a bluff” in a single raise. Whether to call is about how often this reg turns ace-high into a raise. Most don't, very often.",
        },
      ],
    },
    {
      id: "nit-river-shape",
      table: {
        spot: {
          id: "ranging.nit-big-river",
          hero: "CO",
          cards: "Ac Kd",
          villains: { BB: { type: "nit", notes: "Three hours. Hasn't shown a bluff." } },
          line: {
            pre: "CO raise 10, BB call",
            flop: { cards: "Kc 9h 6s", acts: "BB check, CO bet 12, BB call" },
            turn: { card: "2d", acts: "BB check, CO check" },
            river: { card: "9d", acts: "BB bet 70" },
          },
        },
      },
      tags: tags(2, "river", "in", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "looks-polar",
          think: "read",
          concepts: ["polar", "nit"],
          kind: "choice",
          prompt:
            "$70 into $45 on the river. From a book, a bet this big is “the best hands and some bluffs”. From him?",
          options: [
            {
              id: "polar",
              label: "Polar, so one time in three he's bluffing",
              verdict: "wrong",
              why: "That's how often someone balanced would be. You've met this man.",
            },
            {
              id: "merged",
              label: "Merged: he has K-Q and he's scared",
              verdict: "wrong",
              why: "When nits are scared they check. K-Q is hoping you'll check too.",
            },
            {
              id: "top",
              label: "Just the first half of that",
              verdict: "best",
              why: "Three hours and no bluffs. The right-hand end of the picture isn't there.",
            },
          ],
          explain:
            "It has the size of a polar bet and half the hands. Nines, 6-6, maybe K-9. There's nothing left for your ace-king to beat.",
        },
        {
          id: "do",
          think: "choose",
          concepts: ["nit", "bluff-catcher"],
          kind: "act",
          prompt: "$70 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 38% and it isn't close to that.",
            },
            { id: "call", act: "call", verdict: "wrong", why: "You'd be paying to see a nine." },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Now you're paying $178 to see a nine.",
            },
          ],
          explain:
            "If you'd seen him bluff once, one time, you'd have to think about it. Fold and compliment him on his patience.",
        },
      ],
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { kingTen, tags } from "./spots";

const bigBet = vary(kingTen, {
  id: "ranging.king-ten-big",
  line: { river: { card: "2h", acts: "BB bet 160" } },
});
const bigBetAceSeven = vary(bigBet, { id: "ranging.ace-seven-big", cards: "Ah 7h" });
const stationBets = vary(kingTen, {
  id: "ranging.king-ten-station",
  villains: { BB: { type: "station", notes: "Has bet one river tonight. He had a straight." } },
});

const kingHigh: Spot = {
  id: "ranging.king-queen-river",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Kh Qs",
  villains: {
    BB: { type: "reg", notes: "Checked top pair on two rivers tonight and called with it." },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Kd 9c 4s", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "7d", acts: "BB bet 130" },
  },
};
const kingHighNine = vary(kingHigh, { id: "ranging.nine-eight-river", cards: "9h 8h" });

const callCall: Spot = {
  id: "ranging.call-call",
  hero: "CO",
  cards: "As Ad",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 8h 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "4s", acts: "BB check, CO bet 35, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
const recThreeBet: Spot = {
  id: "ranging.rec-three-bets",
  hero: "HJ",
  cards: "Ad Qd",
  villains: { BTN: { type: "rec" } },
  line: { pre: "HJ raise 10, CO fold, BTN raise 35, SB fold, BB fold" },
};
const wholeHand: Spot = {
  id: "ranging.shape-by-shape",
  blinds: [2, 5],
  stack: 1000,
  hero: "BB",
  cards: "Ac Jc",
  villains: { CO: { type: "reg" } },
  line: {
    pre: "CO raise 15, BB call",
    flop: { cards: "Js 8d 4c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "3h", acts: "BB check, CO check" },
    river: { card: "Kd", acts: "BB bet 30, CO raise 180" },
  },
};
const yourBet: Spot = {
  id: "ranging.your-river-bet",
  hero: "BTN",
  cards: "Kc Js",
  villains: {
    BB: { type: "station", notes: "Has called three rivers tonight, twice with third pair." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8s 5d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "6d", acts: "BB check" },
  },
};

export const SHAPES: Lesson = {
  id: "ranging.shapes",
  title: "Linear, merged, condensed, polar",
  asks: "What shape is their range?",
  summary:
    "Four ways strength gets spread out, how to see which one you're facing, and what it makes your hand worth.",
  teaches: ["linear", "merged", "condensed", "polar"],
  needs: ["ranging.capped"],
  steps: [
    {
      id: "sixty-dollars",
      title: "Sixty into eighty-two",
      table: { spot: kingTen },
      blocks: [
        {
          kind: "text",
          text: "You bet the flop with [Kh Th], he called, and the turn went check, check. Now the river's a harmless [2h] and he bets $60 into $82.\n\nHe's a decent {reg}. He's got straights here, and sets. He's also got plain old tens, and he's happy to bet those for a price like this.",
        },
        {
          kind: "question",
          question: {
            id: "ten-or-seven",
            think: "read",
            concepts: ["range", "kicker"],
            kind: "choice",
            prompt: "Facing this $60, would you rather hold your king-ten or [As 7s]?",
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
                why: "King-ten beats his worse tens, and at $60 there are plenty of those in there.",
              },
              {
                id: "big-difference",
                label: "King-ten, by a mile",
                verdict: "best",
                why: "It beats Q-T, J-T and T-9, and they're all betting. Ace-seven beats none of them.",
              },
            ],
            explain:
              "King-ten wins about 54% against the hands he'd bet $60 with. Ace-seven wins 9%. Hold on to those two numbers. We're going to change the bet and watch them do something odd.",
          },
        },
      ],
    },
    {
      id: "four-pictures",
      title: "Four pictures",
      blocks: [
        {
          kind: "text",
          text: "Line up every hand someone could have been dealt, best on the left, worst on the right. Now color in the ones they'd take this action with. Nearly always it's one of these four pictures. Gray means that part is missing.",
        },
        {
          kind: "spectrum",
          title: "Where the hands are",
          rows: [
            {
              label: "Linear",
              parts: [
                { label: "The best", share: 12, tone: "value" },
                { label: "The next best", share: 13, tone: "medium" },
                { label: "Missing", share: 75, tone: "gone" },
              ],
            },
            {
              label: "Merged",
              parts: [
                { label: "The best", share: 12, tone: "value" },
                { label: "Good and medium hands too", share: 28, tone: "medium" },
                { label: "Missing", share: 60, tone: "gone" },
              ],
            },
            {
              label: "Condensed",
              parts: [
                { label: "Missing", share: 12, tone: "gone" },
                { label: "The middle", share: 46, tone: "medium" },
                { label: "Missing", share: 42, tone: "gone" },
              ],
            },
            {
              label: "Polar",
              parts: [
                { label: "The best", share: 13, tone: "value" },
                { label: "Missing", share: 69, tone: "gone" },
                { label: "Nothing much", share: 18, tone: "air" },
              ],
            },
          ],
          note: "Drawn to show the shape. The exact shares change from hand to hand.",
        },
        {
          kind: "text",
          text: "**Linear** starts at the top and works down with no gaps. **Merged** is its cousin after the flop: someone betting for value and carrying on into the medium hands. **Condensed** is all middle. **Polar** is the two ends with a hole where the middle should be.\n\n{capped|Capped} isn't a fifth one. It's a remark about the left-hand edge. A condensed range is capped by definition. A polar one hardly ever is.",
        },
      ],
    },
    {
      id: "same-size-linear",
      title: "Seventy combos, from the top",
      table: { spot: recThreeBet },
      blocks: [
        {
          kind: "text",
          text: "Preflop is the easiest place to see it, because the grid does the drawing. You raise, and someone re-raises you.\n\nHere's a {linear} way to do it: tens and up, A-J suited and up, K-Q suited, A-Q and A-K. Strong, then good, then decent, then stop. It's what you'd do against a person who calls too much, and it's what most recs do without ever having heard the word.",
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
          text: "Now do it the other way. A thinking player re-raising someone who *does* fold might keep only the very best, and then add a few hands that would like you to go away: small suited aces and suited connectors.\n\nTens and ace-queen don't get thrown out. They *call*, because a re-raise folds everything they beat and gets called by everything that beats them.",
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
          text: "To tell the two apart, don't look at the best hands. Both have those. Ask what the **medium** hands did. If they're in there, it's linear or merged. If they went somewhere else, it's polar.",
        },
      ],
    },
    {
      id: "all-middle",
      title: "And the one that's all middle",
      table: { spot: callCall },
      blocks: [
        {
          kind: "text",
          text: "Where did the medium hands go? They called. So calling lists look like the piece the polar list is missing. That's {condensed}.\n\nHere's one you've built already. She called the flop on [Qh 8h 3c], called the [4s], and checked the [2d]. The sets raised. The nothing-hands folded. Twice.",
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
              "One pair, nearly all of it, plus hearts that missed. She has very little you're afraid of, and very little that's giving up either. You'll see this picture a lot. Nearly everyone who checks and calls ends up holding it.",
          },
        },
      ],
    },
    {
      id: "what-did-the-middle-do",
      title: "Ask what the middle did",
      table: { spot: bigBet },
      blocks: [
        {
          kind: "text",
          text: "Back to king-ten. Same hand, same everything, except this time he bets **$160** into $82.\n\nPut yourself in his seat with [Qs Td]. Would you bet $160? What would call you that you beat?",
        },
        {
          kind: "question",
          question: {
            id: "which-size",
            think: "read",
            concepts: ["polar", "merged", "combo"],
            kind: "sort",
            prompt: "Which of his hands would bet either amount, and which would only bet the $60?",
            buckets: [
              { id: "both", label: "$60 or $160" },
              { id: "small", label: "Only the $60" },
              { id: "check", label: "Checks" },
            ],
            items: [
              {
                id: "tens",
                label: "Tens: Q-T, J-T, T-9",
                hands: "QT, JT, T9",
                in: "small",
                why: "$60 gets paid by sevens. $160 only gets paid by hands that beat a ten.",
              },
              {
                id: "missed",
                label: "Missed draws: J-9, J-8 suited",
                hands: "J9s, J8s",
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
              "Look at the tens. At $60 they're in, 24 combos of them, and the bet is {merged}. At $160 they've gone, and nothing's come in to replace them. Straights, sets and air. Same man, same river, and the shape changed because the *middle* got up and left.",
          },
        },
      ],
    },
    {
      id: "what-its-worth",
      title: "So what's your hand worth?",
      table: { spot: bigBet },
      blocks: [
        {
          kind: "text",
          text: "Here are those two numbers from the start, with a couple more, against each bet.",
        },
        {
          kind: "compare",
          head: ["You hold", "Vs the $60", "Vs the $160"],
          rows: [
            ["[Kh Th], top pair", "54%", "38%"],
            ["[9s Th], top pair, small kicker", "18%", "35%"],
            ["[Ah 7h], second pair", "9%", "41%"],
            ["[2s 2c], a set", "82%", "49%"],
          ],
          note: "Counted against 68 combos for the $60 and 32 for the $160: straights, sets, two pair, and J-9, J-8, Q-9 suited as bluffs. The small gaps in the last column are only card removal.",
        },
        {
          kind: "question",
          question: {
            id: "read-the-table",
            think: "read",
            concepts: ["polar", "bluff-catcher"],
            kind: "choice",
            prompt:
              "Read down the right-hand column. Why is ace-seven as good as king-ten all of a sudden?",
            options: [
              {
                id: "ace",
                label: "The ace kicker matters more on a big bet",
                verdict: "wrong",
                why: "Nobody in his range has a seven with a worse kicker. The ace plays against nobody.",
              },
              {
                id: "same-job",
                label: "Both beat all his bluffs and none of his real hands",
                verdict: "best",
                why: "There's nothing in between for the king-ten to beat. Its extra strength has no customers.",
              },
              {
                id: "looser",
                label: "He's bluffing more, so everything goes up",
                verdict: "wrong",
                why: "Then king-ten would've gone up too. It went down.",
              },
            ],
            explain:
              "Against a {polar} bet your top pair and your second pair are the same hand with different pictures on it. They're {bluff-catcher|bluff-catchers}. So “but I've got top pair” isn't an argument there, and the only question left is how many bluffs he has. Against the merged bet the rank was everything.",
          },
        },
      ],
    },
    {
      id: "what-to-do-with-it",
      title: "What each shape tells you",
      blocks: [
        {
          kind: "text",
          text: "You'll learn what to do about all this in the modules on betting and calling. But a shape already tells you which question to ask next, and which one is a waste of time.",
        },
        {
          kind: "compare",
          head: ["Shape", "Your medium hand", "So ask"],
          rows: [
            ["Linear, merged", "Beats part of it. Kickers count", "How much of it am I ahead of?"],
            [
              "Condensed",
              "Sits right in the crowd",
              "What do *they* call with? They're not raising",
            ],
            ["Polar", "Beats the air, loses to the rest", "How often is it air, from this person?"],
          ],
        },
        {
          kind: "text",
          text: "A solver goes polar with big bets and merged with small ones on purpose. Most people at your table never decided anything of the sort. They bet big because the hand is big, and a polar *looking* bet from them often has no bluffs in it at all. So the picture you want is what this person actually bets, not what the size ought to mean.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I can't fold top pair”",
          text: "Against a merged bet, sure. Against big-hands-or-nothing it isn't top pair any more. It's a guess about how often he bluffs, wearing a nice shirt.",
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
                prompt: "The reg bets $60 into $82. You have K-T.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're ahead of all his worse tens, and you only need 30%.",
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
                explain: "54% against a price of 30%. You can call this without reading his mind.",
              },
            },
            twists: [
              {
                id: "size",
                changes: "size",
                from: "start",
                say: "He bets $160 instead.",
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
                      label: "Seeing him show down a missed draw",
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
                    "You need 40% now and you've got about 38% if he bluffs with 12 combos. It's right on the line, so his habits decide it and your kicker doesn't.",
                },
                shift:
                  "The tens left, so there's nothing in the middle for you to beat. Your hand went from “ahead of plenty” to “good when he's lying”.",
              },
              {
                id: "cards",
                changes: "cards",
                from: "last",
                say: "Still $160. But you've got [Ah 7h].",
                table: { spot: bigBetAceSeven },
                question: {
                  id: "cards",
                  think: "read",
                  concepts: ["polar", "bluff-catcher"],
                  kind: "choice",
                  prompt: "Second pair instead of top pair. How different is this spot?",
                  options: [
                    {
                      id: "worse",
                      label: "Much worse. This one's an easy fold now",
                      verdict: "wrong",
                      why: "If K-T is a fold, so is this. If K-T is a call, so is this.",
                    },
                    {
                      id: "slightly",
                      label: "A bit worse, since some of his tens now beat you",
                      verdict: "wrong",
                      why: "His tens aren't betting $160. That's what makes it polar.",
                    },
                    {
                      id: "same",
                      label: "It isn't, really",
                      verdict: "best",
                      why: "It loses to the same hands and beats the same ones.",
                    },
                  ],
                  explain: "Whatever you decided a minute ago, decide it again.",
                },
                shift:
                  "Your cards look much worse and nothing moved. That's how you can tell you're facing a polar bet: swap your medium hand for another one and the answer stays put.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Back to K-T and a $60 bet. The man betting is a station. He's bet one river all night, and it was a straight.",
                table: { spot: stationBets },
                question: {
                  id: "station",
                  think: "read",
                  concepts: ["station", "merged"],
                  kind: "choice",
                  prompt: "What shape is his $60?",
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
                    "Same $60, much shorter list, and it's all from the left-hand end. If he's betting good tens as well you win a bit over a third of the time. If he isn't, hardly ever.",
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
    "To find the shape, ask what their medium hands just did.",
    "Linear or merged: your kicker matters. Polar: top pair and third pair are the same hand.",
    "Calls make condensed ranges. All middle, no monsters, not much rubbish.",
    "The size hints at the shape. The person confirms it.",
  ],
  drills: [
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
        title: "$130 on the river",
        start: {
          table: { spot: kingHigh },
          question: {
            id: "king-queen",
            think: "read",
            concepts: ["polar", "bluff-catcher"],
            kind: "choice",
            prompt:
              "This reg has checked top pair on two rivers tonight and called with it. Now he bets $130 into $92 on [Kd 9c 4s 2h 7d]. What's your K-Q ahead of?",
            options: [
              {
                id: "kings",
                label: "K-J, K-T and the missed hands",
                verdict: "wrong",
                why: "Most players, at a smaller size, yes. He's shown you where his kings go.",
              },
              {
                id: "air",
                label: "His missed hands and that's all",
                verdict: "best",
                why: "K-J and K-T check with him. You've watched it twice.",
              },
              {
                id: "nothing",
                label: "Nothing at all",
                verdict: "wrong",
                why: "He's a reg. Q-J and J-T called the flop, missed, and have to do something.",
              },
            ],
            explain:
              "You know what his middle does, because you've seen it: it checks and calls. So this bet has a hole in it exactly where you'd like some customers.",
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
      id: "aces-into-the-middle",
      table: { spot: callCall },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "shape",
          think: "read",
          concepts: ["condensed", "capped"],
          kind: "choice",
          prompt:
            "She's called twice on [Qh 8h 3c 4s] and checked the [2d]. Which of these describes what's left?",
          options: [
            {
              id: "ends",
              label: "A set or a busted draw",
              verdict: "wrong",
              why: "Where did all her queens go? She'd have to have folded top pair.",
            },
            {
              id: "top",
              label: "Two pair and better. She's called twice",
              verdict: "wrong",
              why: "On two hearts those raised the flop.",
            },
            {
              id: "middle",
              label: "One pair and missed hearts",
              verdict: "best",
              why: "The top raised, the bottom folded.",
            },
          ],
          explain: "Condensed: lots of queens and eights, no top, some hearts that never arrived.",
        },
        {
          id: "aces-worth",
          think: "read",
          concepts: ["condensed", "value-target"],
          kind: "choice",
          prompt: "Your aces beat nearly all of that. Why does the shape matter to them?",
          options: [
            {
              id: "customers",
              label: "The middle is where the calls come from",
              verdict: "best",
              why: "Lots of hands good enough to pay, very few that raise you.",
            },
            {
              id: "danger",
              label: "It means you should slow down",
              verdict: "wrong",
              why: "Slow down for what? The hands that beat you raised two streets ago.",
            },
            {
              id: "nothing",
              label: "It doesn't. Aces are aces",
              verdict: "wrong",
              why: "Put them against a polar list and they'd be a bluff-catcher too.",
            },
          ],
          explain:
            "Big pairs love a condensed range. It's full of second-best hands that don't want to believe it.",
        },
      ],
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
          concepts: ["linear"],
          kind: "choice",
          prompt:
            "He raised before the flop, then bet $12 into $32 on [Js 8d 4c]. He does that with nearly every flop. What did the flop bet do to his range?",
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
              why: "His middle bet as well. For $12, why not?",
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
            "River [Kd]. You bet $30 with A-J for value and he raises to $180. What shape is that?",
          options: [
            {
              id: "merged",
              label: "Merged: any king is raising",
              verdict: "wrong",
              why: "K-T calls $30. Six times your bet needs more than that, or a lot less.",
            },
            {
              id: "polar",
              label: "Polar: the king made him something, or he's at it",
              verdict: "best",
              why: "His eights and tens would call or fold. None of them makes it $180.",
            },
            {
              id: "same",
              label: "Still condensed. He checked the turn",
              verdict: "wrong",
              why: "That was before a king came and before he put in $180. The middle doesn't do this.",
            },
          ],
          explain:
            "One player, one hand, three shapes. So your ace-jack went from “ahead of most of it” to “beats a bluff” in a single raise. Whether to call is about how often this reg turns ace-high into a raise. Most don't, very often.",
        },
      ],
    },
    {
      id: "your-own-shape",
      table: { spot: yourBet },
      tags: tags(3, "river", "in", ["station"], { depth: "normal" }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["merged", "station"],
          kind: "say",
          prompt:
            "He's called two streets and checked. You're going to bet some hands here and check others. Name the shape of your betting range against him, and say which of your hands go in it.",
          model:
            "Merged. I bet everything from sets down through K-J, K-T, probably K-9 and maybe A-8, because he's called rivers with third pair. No bluffs, because he's called rivers with third pair. My missed hands check and lose quietly.",
          points: [
            "You said merged, or “value all the way down”",
            "You had medium hands in the bet, not only the big ones",
            "You left the bluffs out",
            "Your reason was about him",
          ],
          explain:
            "People bet polar here out of habit: the big hands for value, the busted ones as a bluff, and K-J checks because it's “only top pair”. Against him that's two mistakes out of three.",
        },
        {
          id: "do-it",
          think: "choose",
          concepts: ["merged", "value-target"],
          kind: "act",
          prompt: "So, K-J. $119 in the middle, $141 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You'd win what's there. He'd have paid with a worse king, an eight, sometimes a five.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Worse kings, eights and a stubborn pocket pair all look at $60 and find a reason.",
            },
            {
              id: "allin",
              act: "allin",
              verdict: "fine",
              why: "He might. You start to lose the eights, though, and they're most of your customers.",
            },
          ],
          explain:
            "If you'd seen him fold a river tonight you'd drop the size, and if you'd seen him raise one you'd still bet and then believe him.",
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

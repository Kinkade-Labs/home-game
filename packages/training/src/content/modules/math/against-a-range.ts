import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { jacks } from "./spots";

const jacksManiac = vary(jacks, {
  id: "math.jacks-maniac",
  villains: {
    BTN: {
      type: "maniac",
      notes: "Re-raised four times this hour. Turned over ace-six suited and nine-eight.",
    },
  },
});
const jacksReg = vary(jacks, { id: "math.jacks-reg", villains: { BTN: { type: "reg" } } });
const sixFive = vary(jacks, { id: "math.jacks-65", cards: "6s 5s" });

export const queensFlop: Spot = {
  id: "math.range-queens-flop",
  hero: "BTN",
  cards: "Qc Qs",
  villains: {
    BB: { type: "rec", stack: 100, notes: "Gets his money in fast on boards that scare him." },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Jd 7d 2c", acts: "BB allin" } },
};

export const jacksShove: Spot = {
  id: "math.range-jacks-shove",
  hero: "HJ",
  cards: "Jd Jh",
  villains: {
    CO: {
      type: "nit",
      stack: 120,
      notes: "Showed kings the last time he moved all in. That was Tuesday.",
    },
  },
  line: { pre: "HJ raise 10, CO allin, BTN fold, SB fold, BB fold" },
};
const jacksShoveManiac = vary(jacksShove, {
  id: "math.range-jacks-shove-maniac",
  villains: {
    CO: {
      type: "maniac",
      notes: "All in before the flop twice tonight: king-ten suited and fives.",
    },
  },
});
const aceQueenShove = vary(jacksShoveManiac, { id: "math.range-aq-shove-maniac", cards: "Ad Qh" });

export const AGAINST_A_RANGE: Lesson = {
  id: "math.against-a-range",
  title: "Your chances are against all of it",
  asks: "I'm “60% here”. Against what?",
  summary: "Four matchups to remember, and how to mix them in your head.",
  teaches: ["equity"],
  needs: ["math.outs"],
  steps: [
    {
      id: "jacks-re-raised",
      title: "But I had jacks",
      table: { spot: jacks },
      blocks: [
        {
          kind: "text",
          text: "You raise [Jc Js] to $10 and the button makes it $35. Three hours in, it's the first time he's re-raised anyone.\n\nPut him on a short list: queens or better, and ace-king. Say you both turned your cards over right now and let the board run out. The share of the time you'd win is your {equity}.",
        },
        {
          kind: "question",
          question: {
            id: "guess-jacks",
            think: "predict",
            concepts: ["equity"],
            kind: "number",
            prompt:
              "Against queens, kings, aces and ace-king, how often do jacks win? Have a guess.",
            answer: 36,
            within: 7,
            unit: "%",
            explain:
              "About 36%. A lot of people say 50 here because it's jacks. Jacks are a big hand against the deck. Against **this** list they're behind, and two screens from now you'll be able to get there without a computer.",
          },
        },
      ],
    },
    {
      id: "four-numbers",
      title: "80, 70, 60, 55",
      blocks: [
        {
          kind: "text",
          text: "Before the flop, almost any two hands fit one of four shapes. Learn the four numbers and you can estimate nearly everything else.",
        },
        {
          kind: "compare",
          head: ["Shape", "Favourite wins", "For example"],
          rows: [
            ["Pair over a smaller pair", "**80%**", "[Qh Qc] v [7d 7s]: 80%"],
            ["One of your cards is in trouble", "**70%**", "A-K v A-Q: 73%. Q-Q v A-J: 71%"],
            ["Two big cards v two small ones", "**60%**", "A-K v 7-6: 61%"],
            ["Pair v two bigger cards", "**55%**", "J-J v A-K: 56%"],
          ],
          note: "The real numbers wander three or four points either way with suits and gaps. Nobody has ever lost money because they said 70 when it was 73.",
        },
        {
          kind: "text",
          text: "The second one covers two things that feel different and cost the same: sharing a card and losing the kicker, or having one card under their pair and one over it. Either way you've got about three cards left to save you.\n\nFour shapes don't cover everything. A pair against two smaller cards is still about 80 ([Kc Ks] v [9d 8d]: 78%). A pair against somebody who needs the very card you've got two of is about 90 ([Ac As] v [Ad Kh]: 93%). And when both kickers are tiny, like ace-three against ace-deuce, the board usually plays for both of you and it's close to a coin.",
        },
        {
          kind: "question",
          question: {
            id: "kj-against-kq",
            think: "predict",
            concepts: ["equity", "domination"],
            kind: "choice",
            prompt: "You've got king-jack. He's got king-queen. How often do you win?",
            options: [
              {
                id: "half",
                label: "Nearly half: it's one kicker",
                verdict: "wrong",
                why: "It's one kicker, every time a king comes and every time nothing comes.",
              },
              {
                id: "forty",
                label: "About 40%",
                verdict: "wrong",
                why: "That's two small cards against two big ones. You'd be better off with those.",
              },
              {
                id: "quarter",
                label: "About a quarter",
                verdict: "best",
                why: "Same shape as A-K against A-Q, from the wrong side: 26%.",
              },
            ],
            explain:
              "One card in trouble, so he's about 70 and you're about 30. The exact figure is 26%. This is why pretty hands that share a card with better ones lose so much money.",
          },
        },
      ],
    },
    {
      id: "weigh-the-piles",
      title: "Two piles, and how big each one is",
      table: { spot: jacks },
      blocks: [
        {
          kind: "text",
          text: "Back to the jacks. His list is really two piles. Bigger pairs, where you're the 20. Ace-king, where you're the 55.\n\nHow big is each pile? Six ways to be dealt any pair, so three pairs is 18. Sixteen ways to be dealt ace-king. Near enough even. (Those counts are the next lesson. Take them on trust for a minute.)",
        },
        {
          kind: "range",
          title: "His short list",
          layers: [
            { label: "You win 20%", range: "QQ+", tone: "value" },
            { label: "You win 55%", range: "AK", tone: "medium" },
          ],
          note: "18 ways to have a bigger pair, 16 to have ace-king.",
        },
        {
          kind: "math",
          title: "Jacks against the list",
          lines: [
            { say: "Quick: halfway between 20 and 55", sum: "(20 + 55) / 2", is: 37.5, unit: "%" },
            {
              say: "Weighed properly: 18 at 19%, 16 at 56%",
              sum: "(18 * 19 + 16 * 56) / 34",
              is: 36,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "Dealt out in full it's 36%. You were a point and a half away, and all you did was find the middle.\n\nIf the piles aren't even, lean towards the big one. Twice as many hands at 20 as at 55? Go a third of the way up: a bit over 30.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Split, look up, lean",
          text: "Split his {range} into the hands you beat and the hands that beat you. Give each pile its number. Start in the middle and lean towards the bigger pile.",
        },
      ],
    },
    {
      id: "the-list-moves",
      title: "Same jacks, three people",
      table: { spot: jacks },
      blocks: [
        {
          kind: "text",
          text: "So what are jacks worth? It depends entirely on whose list you're holding them against.",
        },
        {
          kind: "compare",
          head: ["He re-raises with", "Jacks win"],
          rows: [
            ["Only aces and kings", "19%"],
            ["Queens or better, ace-king", "36%"],
            ["Tens or better, ace-queen or better", "47%"],
            ["Fives or better, any suited ace, ace-seven and up, most big cards", "65%"],
          ],
          note: "The first list is two hands long. The last is nearly a fifth of everything he can be dealt. Your cards are the same all the way down.",
        },
        {
          kind: "tool",
          tool: "equity",
          title: "Change his list and watch it move",
          preset: { hand: "Jc Js", range: "QQ+, AK" },
        },
        {
          kind: "question",
          question: {
            id: "eights-instead",
            think: "predict",
            concepts: ["equity", "overpair"],
            kind: "choice",
            prompt:
              "Keep him on queens or better and ace-king. Swap your jacks for eights. What happens to your 36%?",
            options: [
              {
                id: "drops",
                label: "Drops to about 25%",
                verdict: "wrong",
                why: "Which of his hands got better against you? Queens beat jacks and eights alike, and ace-king is still two {overcard|overcards}.",
              },
              {
                id: "same",
                label: "Hardly moves",
                verdict: "best",
                why: "36%. Every hand on his list treats a jack and an eight the same way.",
              },
              {
                id: "halves",
                label: "Halves",
                verdict: "wrong",
                why: "Eights are a much weaker hand in general. There's nothing on this list between them.",
              },
            ],
            explain:
              "Jacks, tens and eights all win 36%. There isn't a nine, ten or jack in his range for them to beat. Strength isn't something your cards have. It's how many of **his** hands they get past.",
          },
        },
      ],
    },
    {
      id: "after-the-flop",
      title: "The same idea with a flop out there",
      blocks: [
        {
          kind: "text",
          text: "After the flop there are a few more shapes. These are with two cards to come, against one pair unless it says otherwise.",
        },
        {
          kind: "compare",
          head: ["You have", "You win about", "Exact"],
          rows: [
            ["Pair and a flush draw", "Half", "51% v an {overpair}"],
            ["Flush draw", "2 in 5", "39%"],
            ["{open-ender|Open-ender}", "1 in 3", "34%"],
            ["Two {overcard|overcards}", "1 in 4", "26%"],
            ["One pair v two pair", "1 in 4", "26%"],
            ["Smaller pair, using the board", "1 in 5", "20%"],
            ["Smaller pair, both in your hand", "1 in 11", "9%"],
            ["Same pair, worse kicker", "1 in 8", "13%"],
          ],
          note: "Worked out for typical hands. Yours will be a couple of points either side, depending on backdoors and overcards. The two smaller pairs get mixed up a lot. Against a queen on [Qh 8s 3c], ace-eight has five cards that save it. Pocket nines have two.",
        },
        {
          kind: "question",
          question: {
            id: "mix-on-the-flop",
            think: "predict",
            concepts: ["equity"],
            kind: "number",
            prompt:
              "You have aces and he's all in on the flop. Half the time he has a worse pair and you win 80%. Half the time he's got two pair and you win about 25%. Overall?",
            hint: "Even piles, so halfway.",
            answer: 53,
            within: 4,
            unit: "%",
            explain:
              "Halfway between 80 and 25 is about 53%. Aces, and barely better than a coin. It's a perfectly good call at most prices, and it isn't the lock it looks like.",
          },
        },
      ],
    },
    {
      id: "same-number",
      title: "Two hands, both 38%",
      blocks: [
        {
          kind: "text",
          text: "An average can hide something. The flop is [Kh 7c 2h], and here are two hands that both win 38%.\n\nYou have [9h 8h] and he always has a king. Or you have [9c 9d], and he has a king half the time and ace-queen or ace-jack the other half.",
        },
        {
          kind: "spectrum",
          title: "How often you win against each part",
          rows: [
            {
              label: "[9h 8h] against his kings",
              parts: [{ label: "Kings", share: 100, tone: "value", does: "You win 38%" }],
            },
            {
              label: "[9c 9d] against kings and ace-high",
              parts: [
                { label: "Kings", share: 53, tone: "value", does: "You win 9%" },
                { label: "Ace-queen, ace-jack", share: 47, tone: "air", does: "You win 71%" },
              ],
            },
          ],
          note: "36 ways to have a king, 32 to have ace-high.",
        },
        {
          kind: "question",
          question: {
            id: "split-or-steady",
            think: "predict",
            concepts: ["equity"],
            kind: "choice",
            prompt:
              "He bets the flop, you call, and he bets again on a blank turn. Which 38% has gone off?",
            options: [
              {
                id: "nines",
                label: "The nines",
                verdict: "best",
                why: "Ace-queen mostly stops betting. What's left is kings, and against those you were 9% all along.",
              },
              {
                id: "hearts",
                label: "The heart draw",
                verdict: "wrong",
                why: "It lost a card, so it's worth less. But it was always up against a king, and his bet told it nothing new.",
              },
              {
                id: "both-same",
                label: "Both, by about the same amount",
                verdict: "wrong",
                why: "They started level. His second bet takes away only the hands the nines were beating.",
              },
            ],
            explain:
              "The draw is a steady underdog: it knows where it stands. The nines are way ahead or way behind, and every bet he makes is a hint about which. Same number, two different hands to play.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "It isn't what you'll win",
          text: "Equity is what you'd get if everybody put their chips away and let the cards come. Nobody does that. They bet, and you fold some of your 38% before the river. Take it as a starting point, and shade it down when you're first to act with money behind.",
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
            id: "jacks-run",
            title: "$25 more to see a flop",
            start: {
              table: { spot: jacks },
              question: {
                id: "start",
                think: "choose",
                concepts: ["equity", "pot-odds"],
                kind: "act",
                prompt:
                  "$48 in the middle, $25 to you. Two of those in there, plus yours: about one in three. It's the man who hasn't re-raised in three hours.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "If you think it's only ever aces or kings, you're at 19% and first to act. Hard to argue.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "36% against queens-plus and ace-king, and $365 behind him for the times you flop a jack.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 90,
                    verdict: "wrong",
                    why: "The hands that call or shove are the ones that have you at 20%. Ace-king might fold, and that was the pile you were doing fine against.",
                  },
                ],
                explain:
                  "Halfway between 20 and 55 is just past the price. Call, and don't get attached to jacks on a low flop: he still has the same list.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Same raise. This time it's the {maniac}, on his fifth of the hour.",
                table: { spot: jacksManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["equity", "maniac"],
                  kind: "act",
                  prompt: "He's shown you ace-six suited and nine-eight.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You're a clear favourite over that list.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Lets him keep bluffing. You'll be {out-of-position|out of position} with an overcard on the flop more than half the time, though.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 90,
                      verdict: "best",
                      why: "About 65% against what he does this with, and he isn't known for folding.",
                    },
                  ],
                  explain:
                    "Now most of his list is smaller pairs, one overcard and general nonsense. Your 20s became 80s. With the best hand and a customer, put more in.",
                },
                shift:
                  "Two jacks, $25, same seats. Your hand went from an underdog to nearly a two-to-one favourite because the list got longer.",
              },
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Now it's a {reg}. He re-raises tens and up, ace-king, ace-queen suited, and ace-five suited and below to keep people honest.",
                table: { spot: jacksReg },
                question: {
                  id: "reg",
                  think: "predict",
                  concepts: ["equity", "reg"],
                  kind: "choice",
                  prompt: "Where does that put your jacks?",
                  options: [
                    {
                      id: "third",
                      label: "Around a third",
                      verdict: "wrong",
                      why: "That's the nit. This list has tens, smaller aces and worse in it.",
                    },
                    {
                      id: "half",
                      label: "Around half",
                      verdict: "best",
                      why: "50%. Some 20s, a big pile of 55s, and a few 70s.",
                    },
                    {
                      id: "two-thirds",
                      label: "Around two-thirds",
                      verdict: "wrong",
                      why: "You'd need the maniac's list for that.",
                    },
                  ],
                  explain:
                    "Dead on 50%, and calling is the ordinary play: ahead of enough, behind enough. Raising again folds the wheel aces you beat and keeps the queens.",
                },
                shift:
                  "The middle case. Still a call, as it was against the nit, but there you were scraping past the price and here you're well clear of it.",
              },
              {
                id: "six-five",
                changes: "cards",
                from: "start",
                say: "The nit again. You raised with [6s 5s].",
                table: { spot: sixFive },
                question: {
                  id: "six-five",
                  think: "predict",
                  concepts: ["equity"],
                  kind: "number",
                  prompt:
                    "Queens or better, and ace-king. How often does six-high win if the cards just run out?",
                  hint: "Big pairs: about 20%. Ace-king: two small against two big.",
                  answer: 31,
                  within: 6,
                  unit: "%",
                  explain:
                    "22% against the pairs, 41% against ace-king, 31% overall. Jacks had 36%. That's a small gap for hands people think of as worlds apart.",
                },
                shift:
                  "You gave up two jacks for six-high and lost five points. Against a list this strong nearly everything's an underdog, so raw equity stops telling hands apart and what happens after the flop starts to matter.",
              },
            ],
            lesson: "Your two cards don't have a number. They have a number against somebody.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "80 pair over pair, 70 one card in trouble, 60 big cards over small, 55 pair against overcards.",
    "Split his range into piles, find the middle, lean towards the bigger pile.",
    "“But I had jacks” isn't finished until you say against what.",
  ],
  drills: [
    {
      id: "which-shape",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "shapes",
          think: "predict",
          concepts: ["equity", "domination"],
          kind: "sort",
          prompt: "How big a favourite is the hand on the left?",
          buckets: [
            { id: "eighty", label: "80" },
            { id: "seventy", label: "70" },
            { id: "sixty", label: "60" },
            { id: "fifty-five", label: "55" },
          ],
          items: [
            { id: "a", label: "Nines v fours", in: "eighty" },
            { id: "b", label: "Ace-queen v ace-jack", in: "seventy" },
            { id: "c", label: "Ace-king v queen-jack", in: "sixty" },
            { id: "d", label: "Eights v ace-king", in: "fifty-five" },
            {
              id: "e",
              label: "Tens v ace-seven",
              in: "seventy",
              why: "One card over the pair, one under it.",
            },
            { id: "f", label: "King-queen v eight-seven", in: "sixty" },
          ],
          explain:
            "Look for the pair first. Two pairs, 80. A pair against two bigger cards, 55; against only one bigger card, 70. No pair at all: 70 if they share a card, 60 if one hand's just bigger.",
        },
      ],
    },
    {
      id: "tens-weighed",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "tens",
          think: "predict",
          concepts: ["equity"],
          kind: "number",
          prompt:
            "You've got tens. He's all in with jacks or better, or ace-king: 24 ways to have a bigger pair, 16 to have ace-king. Roughly how often do you win?",
          hint: "The middle of 20 and 55 is about 37. Which pile is bigger?",
          answer: 34,
          within: 5,
          unit: "%",
          explain:
            "Middle is 37, lean down because the bad pile's bigger: 33 or 34. Dealt out, it's 33.6%. One more pair on his list cost you three points.",
        },
      ],
    },
    {
      id: "whose-list",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "queens-forty",
          think: "read",
          concepts: ["equity", "range"],
          kind: "choice",
          prompt:
            "You have queens, you're all in, and someone with a calculator says you're 40%. What must they think he has?",
          options: [
            {
              id: "aces-kings",
              label: "Aces and kings only",
              verdict: "wrong",
              why: "Then you'd be 18%.",
            },
            {
              id: "plus-ak",
              label: "Aces, kings and ace-king",
              verdict: "best",
              why: "12 ways at 20, 16 ways at 55. Lean up a bit from the middle: 40.",
            },
            {
              id: "wide",
              label: "Tens or better, ace-queen or better",
              verdict: "wrong",
              why: "There you're 55%. Tens and jacks are hands you crush.",
            },
          ],
          explain:
            "Run it backwards. 18% means only bigger pairs, 55% means mostly smaller stuff, 40% is a mix with ace-king as the bigger half. Any percentage somebody quotes you has a range hiding in it. Ask for the range.",
        },
      ],
    },
    {
      id: "who-got-stronger",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "limp-raise",
          think: "read",
          concepts: ["range", "equity"],
          kind: "choice",
          prompt: "You raise ace-king. Which of these should drop your estimate the most?",
          options: [
            {
              id: "station-raises",
              label: "A station who hasn't raised before the flop all night makes it $45",
              verdict: "best",
              why: "That's kings and aces, with the odd queens. You're 7% against aces and 30% against kings.",
            },
            {
              id: "rec-calls",
              label: "A rec calls, same as the last six times",
              verdict: "wrong",
              why: "He's got nearly anything, and most of it is worse than ace-king.",
            },
            {
              id: "maniac-raises",
              label: "A maniac re-raises for the third time in a row",
              verdict: "wrong",
              why: "His list is long. Ace-king is about 61% against it.",
            },
            {
              id: "reg-reraises",
              label: "A reg on the button re-raises",
              verdict: "fine",
              why: "It drops, to around 55. He does this with worse aces too.",
            },
          ],
          explain:
            "The rarer the action is for that person, the shorter the list. A station's first raise of the night shrinks it to almost nothing but aces and kings.",
        },
      ],
    },
    {
      id: "queens-all-in",
      table: { spot: queensFlop },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "piles",
          think: "read",
          concepts: ["range", "combo", "equity"],
          kind: "sort",
          prompt:
            "He called $10 and now shoves $90 into $21. Sort what he can have by how your queens do against it.",
          buckets: [
            { id: "crush", label: "I'm around 80%" },
            { id: "flip", label: "About even" },
            { id: "crushed", label: "I'm around 10%" },
          ],
          items: [
            {
              id: "top-pair",
              label: "Ace-jack, king-jack, Q-J and J-T suited",
              hands: "AJ, KJ, QJs, JTs",
              in: "crush",
            },
            {
              id: "diamonds",
              label: "Big diamonds like [Ad Kd] and [9d 8d]",
              hands: "AdKd, AdTd, Ad9d, Ad8d, Ad5d, KdTd, Td9d, 9d8d, 8d6d",
              in: "flip",
              why: "They have a flush draw and usually something else.",
            },
            { id: "sets", label: "Sevens and deuces", hands: "77, 22", in: "crushed" },
            {
              id: "slow",
              label: "Aces, kings and jacks he just called with",
              hands: "AA, KK, JJ",
              in: "crushed",
              why: "Most people re-raise these. Give him all of them for now and see if it matters.",
            },
          ],
          explain:
            "28 at about 80%, 9 at about even, 21 at about 10%. Half his list is hands you've got in bad shape, and that's with every slow-played monster left in.",
        },
        {
          id: "estimate",
          think: "predict",
          concepts: ["equity"],
          kind: "number",
          prompt: "Half the pile at 80, a third at 10, the rest at 50. Roughly what do you win?",
          answer: 50,
          within: 7,
          unit: "%",
          explain:
            "40 from the first pile, 3 or so from the second, about 8 from the third: 51. Dealt out in full it's 49%. You just did in your head what the software does, and you were two points off.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["equity", "pot-odds"],
          kind: "act",
          prompt: "$90 to win $111.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You'd need him to skip the worse jacks, and he plays those fast when there's a flush draw about.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 45% and you've got about 50. If he'd have re-raised kings, aces and jacks, it's over 60.",
            },
          ],
          explain:
            "A quarter of a bet was in there, plus two: 1 in 2.23, which is 45%. You clear it by four or five points against a range that includes every scary hand. Take king-jack and ace-jack away, though, and you'd be folding.",
        },
      ],
    },
    {
      id: "ahead-of-half",
      tags: { level: 3, street: "pre" },
      questions: [
        {
          id: "half-his-hands",
          think: "choose",
          concepts: ["equity", "pot-odds"],
          kind: "choice",
          prompt:
            "Jacks, facing an all-in, and you need 45%. He has a bigger pair 18 ways or ace-king 16 ways. A friend says call: “You're ahead of nearly half of it.” What's wrong with that?",
          options: [
            {
              id: "barely-ahead",
              label: "The good half only pays 55% and the bad half only 20%",
              verdict: "best",
              why: "Ahead of half isn't half. The good pile is nearly a coin flip and the bad pile is a disaster. 36%.",
            },
            {
              id: "nothing-wrong",
              label: "Nothing: half is more than 45%",
              verdict: "wrong",
              why: "That would be true if being ahead meant winning. Ace-king gets there a lot.",
            },
            {
              id: "not-half",
              label: "The count: ace-king is far less likely than a pair",
              verdict: "wrong",
              why: "16 against 18. The count's fine.",
            },
          ],
          explain:
            "Before the river “ahead” doesn't pay anything. You're ahead of ace-king by a hair and behind queens by a mile, so the average lands at 36% and it's a fold. On the river it's different: ahead is ahead, and beating half of it is winning half the time.",
        },
      ],
    },
    {
      id: "jacks-shoved-on",
      tags: { level: 2, street: "pre" },
      questions: [],
      whatIf: {
        id: "shoved-on",
        title: "Raised, and shoved on",
        start: {
          table: { spot: jacksShove },
          question: {
            id: "start",
            think: "choose",
            concepts: ["equity", "pot-odds", "nit"],
            kind: "act",
            prompt: "You made it $10 with jacks. He's all in for $120, and it's $110 to win $133.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "45% needed. Against queens-plus and ace-king you have 36, and he may not even have the ace-king.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "It's jacks, it's painful, and it's about $20 lost a time.",
              },
            ],
            explain:
              "He isn't doing this with nines. Middle of 20 and 55, and the price wants 45. Eight or nine points short, with nothing left to win later.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "It's the maniac's $120 instead.",
            table: { spot: jacksShoveManiac },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["equity", "maniac"],
              kind: "act",
              prompt: "King-ten suited and fives, the last two times.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You're close to a two-to-one favourite over his kind of list.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Sixty-something against a price of 45. Happy to.",
                },
              ],
              explain:
                "Smaller pairs at 80, one overcard at 70, two overcards at 55, and some bigger pairs. The middle of all that is about 65%.",
            },
            shift:
              "The price is what it was, 45%. Your jacks went from 36 to about 65 because he shoves things you beat.",
          },
          {
            id: "ace-queen",
            changes: "cards",
            from: "last",
            say: "Still the maniac. You raised with [Ad Qh].",
            table: { spot: aceQueenShove },
            question: {
              id: "ace-queen",
              think: "choose",
              concepts: ["equity"],
              kind: "act",
              prompt: "$110 to win $133.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "It feels loose with no pair. But look at how many worse aces and kings he turns up with.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "About 58% against that list. Against the nit's list it'd be 24%.",
                },
              ],
              explain:
                "Small pairs have you at 45, and all his worse aces and big cards are your 70s and 60s. It comes to 58%. Same two cards against the nit would be an easy fold.",
            },
            shift:
              "A few points less than the jacks and the same answer. When his list is that long, plenty of hands are good enough.",
          },
        ],
        lesson:
          "Nobody can say whether jacks or ace-queen are a call here until they've said who shoved.",
      },
    },
    {
      id: "small-and-suited",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "holds-up",
          think: "predict",
          concepts: ["equity", "domination"],
          kind: "sort",
          prompt:
            "Six-five suited or ace-queen? Drop each opponent on the hand that does better against it.",
          buckets: [
            { id: "six-five", label: "Six-five suited" },
            { id: "ace-queen", label: "Ace-queen" },
          ],
          items: [
            {
              id: "ace-king",
              label: "Ace-king",
              in: "six-five",
              why: "41% with six-five, 26% with ace-queen. Sharing the ace is poison.",
            },
            {
              id: "tens",
              label: "Tens",
              in: "ace-queen",
              why: "Two cards over the pair: about 45%. Six-five is down at 20.",
            },
            {
              id: "aces",
              label: "Aces",
              in: "six-five",
              why: "Neither's happy. Ace-queen is about 8%.",
            },
            {
              id: "jack-ten",
              label: "Jack-ten",
              in: "ace-queen",
              why: "Big cards over small ones, about 60%.",
            },
          ],
          explain:
            "Ace-queen is the better hand against nearly everybody. The exception is a list made of aces and ace-king, where it shares a card with everything that beats it.",
        },
      ],
    },
    {
      id: "say-the-number",
      tags: { level: 3, street: "pre" },
      questions: [
        {
          id: "say",
          think: "predict",
          concepts: ["equity", "range"],
          kind: "say",
          prompt:
            "Think of someone you play with who hardly ever re-raises. They re-raise you and you've got queens. Say their list out loud, split it, and give yourself a number.",
          model:
            "She does this with aces, kings and ace-king, and maybe jacks. Aces and kings is 12 ways and I'm 20% there. Ace-king is 16 and I'm 55%. So I'm a bit above the middle, about 40%. If jacks are in there too that's six more at 80, which gets me to 47 or so.",
          points: [
            "You named hands, and only ones you think they'd do this with",
            "You split them into behind and ahead",
            "You used 20, 55 and 80, or close to it",
            "You said what would change the number",
          ],
          explain:
            "The number at the end matters less than the list at the start. If you can argue about the list, you're doing this right.",
        },
      ],
    },
  ],
};

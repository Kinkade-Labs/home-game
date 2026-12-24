import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { kingJackFlush, tenEight, tenEightBig, tenEightFolder, tenEightStation } from "./spots";

const polarReg: Spot = {
  id: "facing-bets.ace-jack-polar-reg",
  stack: 300,
  hero: "BTN",
  cards: "Ah Jc",
  villains: {
    CO: {
      type: "reg",
      tendencies: ["barrels-too-much"],
      notes:
        "Bets a third of the pot with thin hands and nearly all of it with everything else, missed draws included.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jd 8s 3c", acts: "CO bet 12, BTN call" },
    turn: { card: "6h", acts: "CO bet 30, BTN call" },
    river: { card: "2d", acts: "CO bet 95" },
  },
};
const polarRegSet = vary(polarReg, { id: "facing-bets.eights-polar-reg", cards: "8h 8d" });
const thinReg = vary(polarReg, {
  id: "facing-bets.ace-jack-thin-reg",
  line: { river: { card: "2d", acts: "CO bet 35" } },
});
const missedAgainstPolar: Spot = {
  id: "facing-bets.eight-seven-missed-polar",
  stack: 400,
  hero: "BTN",
  cards: "8s 7s",
  villains: {
    CO: {
      type: "reg",
      tendencies: ["barrels-too-much"],
      notes: "Fires three streets with missed flush draws. Folds them without a fuss if you raise.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ks 9s 4d", acts: "CO bet 12, BTN call" },
    turn: { card: "Jc", acts: "CO bet 30, BTN call" },
    river: { card: "2h", acts: "CO bet 70" },
  },
};
/** The ace-eight hand from the very first module, dollar for dollar, with one fold seen. */
const aceEight: Spot = {
  id: "facing-bets.ace-eight-against-jacks",
  stack: 300,
  hero: "BB",
  cards: "Ac 8c",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets big hands on every street. Checks rivers when they miss. An hour ago they folded queens to a big raise and showed everyone.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "9c 8s 6h", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "Kc", acts: "BB check, HJ check" },
    river: { card: "2d", acts: "BB check, HJ bet 25" },
  },
};
/** Calling beats the worse tens, so a bluff has more to beat. */
const aceTenThin = vary(tenEight, { id: "facing-bets.ace-ten-thin", cards: "Ac Tc" });
const sevensRaise: Spot = {
  id: "facing-bets.sevens-value-raise",
  stack: 300,
  hero: "BB",
  cards: "7h 7c",
  villains: {
    CO: { type: "rec", notes: "Loves an ace. Bets small when the kicker worries them." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "As Td 7s", acts: "BB check, CO check" },
    turn: { card: "3h", acts: "BB bet 15, CO call" },
    river: { card: "2c", acts: "BB check, CO bet 22" },
  },
};
const whaleThin: Spot = {
  id: "facing-bets.nine-eight-whale-thin",
  hero: "BB",
  cards: "9h 8h",
  villains: { BTN: { type: "whale", notes: "Hasn't folded a pair on the river since Tuesday." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9s 6d 2c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Qh", acts: "BB check, BTN check" },
    river: { card: "3s", acts: "BB check, BTN bet 15" },
  },
};
const tenEightRaised: Spot = {
  id: "facing-bets.queens-river-raised-back",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Qh Qs",
  villains: { BB: { type: "station", notes: "First raise after the flop you can remember." } },
  line: {
    pre: "CO raise 20, BB call",
    flop: { cards: "Td 7d 5h", acts: "BB check, CO bet 28, BB call" },
    turn: { card: "2c", acts: "BB check, CO bet 55, BB call" },
    river: { card: "6d", acts: "BB check, CO bet 70, BB raise 340" },
  },
};

export const raiseBack: Lesson = {
  id: "facing-bets.raise-back",
  title: "Raise, call or let go",
  asks: "I think they're betting something middling. Should I raise?",
  summary:
    "Look at the shape of what's betting. It decides whether a raise has anybody to talk to.",
  teaches: ["polar", "merged", "bluff"],
  steps: [
    {
      id: "seventy-dollars",
      title: "A pair of tens and a $70 bet",
      table: { spot: tenEight },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. You defend the big blind with [Ts 8s]. The flop's [Td 7d 5h] and a rec bets $28, then $55 on the [2c]. You called both. The river's the [6d], which puts out three diamonds and a possible straight. You check. They bet **$70**, into $208.\n\nYou've played with them enough to know that their big hands come with big bets.",
        },
        {
          kind: "question",
          question: {
            id: "nuts-this-little",
            think: "read",
            concepts: ["bet-sizing-tell", "thin-value"],
            kind: "choice",
            prompt: "If they'd had a flush, how much would this person have bet?",
            options: [
              {
                id: "same",
                label: "About $70. A good hand wants to get called",
                verdict: "wrong",
                why: "That's a sensible idea, and it isn't how this person thinks.",
              },
              {
                id: "more",
                label: "More than this",
                verdict: "best",
                why: "Their big hands come with a big number. $70 into $208 isn't one.",
              },
              {
                id: "check",
                label: "Nothing. They'd have checked it",
                verdict: "wrong",
                why: "You've already checked, so they'd win nothing by checking. A big hand bets here.",
              },
            ],
            explain:
              "“If they had it, would they bet this little?” It's one of the best questions in poker and it takes two seconds. Here the answer points at a hand that's good, not great, and a bit worried: ace-ten, king-ten, jacks, queens.",
          },
        },
      ],
    },
    {
      id: "two-shapes",
      title: "Two shapes of bet",
      table: { spot: tenEight },
      blocks: [
        {
          kind: "spectrum",
          title: "What could be behind the river bet",
          rows: [
            {
              label: "$220: big or nothing",
              parts: [
                {
                  label: "Flushes, straights, sets",
                  share: 80,
                  tone: "value",
                  does: "Laughs at a raise",
                },
                {
                  label: "Missed hands",
                  share: 20,
                  tone: "air",
                  does: "Folds, and was losing anyway",
                },
              ],
            },
            {
              label: "$70: the middle",
              parts: [
                { label: "Something huge", share: 12, tone: "value", does: "Calls or re-raises" },
                { label: "One pair", share: 78, tone: "medium", does: "Hates a raise" },
                { label: "Missed hands", share: 10, tone: "air", does: "Folds" },
              ],
            },
          ],
          note: "Shares are rough. The gap in the middle of the first one is the point. A wilder player has far more missed hands in it.",
        },
        {
          kind: "text",
          text: "The first shape is {polar}. There's nothing in the middle. The second is thin, or {merged}: decent hands betting for a bit of value.\n\nA raise works on hands that aren't sure. So before you raise anything, find out whether there are any.",
        },
        {
          kind: "question",
          question: {
            id: "raise-into-polar",
            think: "predict",
            concepts: ["polar", "fold-equity"],
            kind: "choice",
            prompt: "Say they'd bet $220. You raise with your ten-eight. Who folds?",
            options: [
              {
                id: "tens",
                label: "Better tens, like ace-ten",
                verdict: "wrong",
                why: "They didn't bet $220 with ace-ten. It isn't there to fold.",
              },
              {
                id: "bluffs",
                label: "Only the hands you were already beating",
                verdict: "best",
                why: "The missed ones go. The flushes don't. You've paid for a pot you'd won.",
              },
              {
                id: "sets",
                label: "Sets, scared of the flush",
                verdict: "wrong",
                why: "Someone who's just bet $220 with a set isn't leaving.",
              },
            ],
            explain:
              "Against the big-or-nothing shape, a middling hand calls or folds. Raising turns it into a bluff that can only move other bluffs.",
          },
        },
      ],
    },
    {
      id: "who-moves",
      title: "Now raise the $70",
      table: { spot: tenEight },
      blocks: [
        {
          kind: "text",
          text: "You can't really call here. Your ten loses to every ten that's betting, to jacks, to queens. Calling $70 wins only when they've got nothing, and people rarely bet nothing for three streets.\n\nSo it's a fold, and that's fine. But before you let it go, look at who's in there.",
        },
        {
          kind: "question",
          question: {
            id: "fold-to-350",
            think: "predict",
            concepts: ["fold-equity", "merged", "combo"],
            kind: "sort",
            prompt: "Say you check-raised to $350. Who'd hate it, and who'd be pleased to see you?",
            buckets: [
              { id: "folds", label: "Hates it" },
              { id: "stays", label: "Isn't going anywhere" },
            ],
            items: [
              { id: "tens", label: "A-T, K-T, Q-T, J-T", hands: "AT, KT, QT, JT", in: "folds" },
              { id: "overs", label: "J-J, Q-Q", hands: "JJ, QQ", in: "folds" },
              {
                id: "bigger",
                label: "K-K, A-A",
                hands: "KK, AA",
                in: ["folds", "stays"],
                why: "One pair, but people get attached to these.",
              },
              {
                id: "flush",
                label: "A flush that bet small",
                hands: "AdKd, AdQd, KdQd, KdJd, QdJd",
                in: "stays",
              },
              { id: "sets", label: "A set that got nervous", hands: "TT, 77", in: "stays" },
            ],
            explain:
              "56 of the 65 are one pair, and 44 of those really don't want to see $350. Every one of them beats you right now. So there's a real bluff here, if this person lets go of hands like that. Hating it and folding aren't the same thing.",
          },
        },
        {
          kind: "math",
          title: "Does it work often enough?",
          lines: [
            { say: "You risk $350 to win what's there", sum: "208 + 70", is: 278, unit: "$" },
            { say: "It has to work", sum: "350 / (350 + 278)", is: 56, unit: "%" },
            { say: "So out of those 65 hands, this many have to go", sum: "0.56 * 65", is: 36 },
            { say: "And if every ten, jack and queen folds", sum: "44 / 65", is: 68, unit: "%" },
            {
              say: "If they only bet half of those tens a third time",
              sum: "28 / 49",
              is: 57,
              unit: "%",
            },
          ],
        },
      ],
    },
    {
      id: "four-conditions",
      title: "It takes four things",
      table: { spot: tenEight },
      blocks: [
        {
          kind: "text",
          text: "This raise looks clever, so people start seeing it everywhere. It needs all four of these.\n\n1. **The top's missing.** They'd have played a monster differently.\n2. **The size says middling.** Not big, not a token chip.\n3. **You could have it.** You called twice in the big blind. You can have diamonds, nine-eight, a set.\n4. **They can fold.** You've seen *this* one do it, more than once, at a price that hurt. Not “anybody would”.\n\nYou've got the first three. The fourth is a blank. 36 hands have to fold and only 44 ever would, so you need more than four in five of their good pairs to go, from somebody you've never seen raised.\n\nMiss any one and fold, and be pleased you looked.",
        },
        {
          kind: "text",
          text: "And at our stakes, count what's behind. With $200 stacks and the same bets cut in half, you'd have about $115 more to raise with. Ace-ten calls that. This play needs a number that hurts, which mostly means deep.",
        },
        {
          kind: "question",
          question: {
            id: "ten-eight-move",
            think: "choose",
            concepts: ["merged", "bluff", "fold-equity"],
            kind: "act",
            prompt: "$70 to call, $278 in the middle, $827 behind them.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Three boxes out of four. Most good players fold here and lose nothing by it.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "It feels like the safe middle, and it hardly ever wins. What betting three times does it beat?",
              },
              {
                id: "small",
                act: "raise",
                size: 0.25,
                verdict: "wrong",
                why: "To $155. Ace-ten sighs and calls. You need a number it can't pay.",
              },
              {
                id: "big",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "The right size, for the right reason, at somebody you know one thing about. You'd be guessing for $350.",
              },
            ],
            explain:
              "Fold, and remember what you were missing. The call is the trap: it *feels* like a compromise and it beats nearly nothing. The raise is a real idea waiting for a reason. If somebody raises this person on a river later tonight, watch what they do.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Three boxes out of four",
          text: "Nearly every bad river bluff had three good reasons. The missing one is usually the last: a lovely story, told to somebody who wasn't listening.",
        },
      ],
    },
    {
      id: "raise-for-value",
      title: "The same thing with a good hand",
      table: { spot: kingJackFlush },
      blocks: [
        {
          kind: "text",
          text: "Give yourself [Kd Jd] and the bet is exactly as thin. Now you'd like all those one-pair hands to *call*.\n\nSo use the same thought with the sign flipped. $350 is a number ace-ten hates. Bet less than that.",
        },
        {
          kind: "question",
          question: {
            id: "value-raise-size",
            think: "choose",
            concepts: ["value-target", "elastic"],
            kind: "size",
            prompt:
              "They bet $70 into $208. How much do you raise? (It's a share of the pot after you've called.)",
            from: 0.2,
            to: 1.4,
            bands: [
              { upTo: 0.25, verdict: "fine", why: "They'll call that all day. It's a small tip." },
              {
                upTo: 0.5,
                verdict: "best",
                why: "Somewhere around $170 to $240. One pair groans and pays.",
              },
              {
                upTo: 0.8,
                verdict: "fine",
                why: "Some of it calls. You're getting up to the price where good pairs give in.",
              },
              {
                upTo: 1.4,
                verdict: "wrong",
                why: "That's the bluff size. Ace-ten lets go, and you wanted it in.",
              },
            ],
            explain:
              "Size it for the hand that's paying, not for the hand you're proud of. Against a station the same flush can make it $500. This person listens to the number, so pick one they'll say yes to.",
          },
        },
      ],
    },
    {
      id: "your-four-hands",
      title: "All your hands at once",
      blocks: [
        {
          kind: "text",
          text: "Put it together. The shape of their bet decides what each kind of hand should do.",
        },
        {
          kind: "compare",
          head: ["You have", "They're big or nothing", "They're thin"],
          rows: [
            ["A monster", "All in. Half of it can't fold", "Raise what one pair will pay"],
            ["A good pair", "Call or fold, by the count", "Call. You beat some of it"],
            [
              "A weak pair",
              "Call or fold, same thing",
              "Fold, or a big raise if all four boxes are ticked",
            ],
            [
              "Nothing",
              "Fold. Now and then, a small raise",
              "Fold. If you must raise, make it big",
            ],
          ],
        },
        {
          kind: "text",
          text: "The odd one is the last row, against big-or-nothing. If half their range is a missed draw and your missed draw is *worse*, a small raise can fold hands that beat yours: their queen-high, their ace-high. It only has to move rubbish, so it doesn't have to be big. It's a nice trick for a regular who fires all their missed hands. It comes up about twice a year.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Ten-eight, four more times",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ten-eight",
            title: "Top pair, bad kicker, scary river",
            start: {
              table: { spot: tenEight },
              question: {
                id: "start",
                think: "choose",
                concepts: ["merged", "bluff"],
                kind: "act",
                prompt: "$70 into $208, from a rec who bets one pair small. That's all you know.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Every pair that bets here beats yours.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "Beats almost nothing that's betting.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.8,
                    verdict: "wrong",
                    why: "It needs 56%. You'd be hoping for it.",
                  },
                ],
                explain: "Three boxes ticked, and the empty one's the person.",
              },
            },
            twists: [
              {
                id: "seen-it",
                changes: "player",
                from: "start",
                say: "Now it's somebody you've played with for a year. You've seen them raised big on a river four times. They've folded a good pair every time.",
                table: { spot: tenEightFolder },
                question: {
                  id: "seen-it",
                  think: "choose",
                  concepts: ["merged", "bluff", "fold-equity"],
                  kind: "act",
                  prompt: "The same $70, the same ten-eight.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Still costs you nothing. It's a lot to know about somebody and not use.",
                    },
                    {
                      id: "small",
                      act: "raise",
                      size: 0.25,
                      verdict: "wrong",
                      why: "To $155. They fold to numbers that hurt, and that one doesn't.",
                    },
                    {
                      id: "big",
                      act: "raise",
                      size: 0.8,
                      verdict: "best",
                      why: "36 folds needed, 44 hands that hate this, and somebody who's four for four.",
                    },
                  ],
                  explain:
                    "The fourth box. It still only has to work 56% of the time, and it was always going to be the fold that decided it. Your cards are the least important thing here: seven-high would do.",
                },
                shift:
                  "What they have, what you have and the sum are all the same. The one thing you didn't know is now the thing you know best.",
              },
              {
                id: "big-bet",
                changes: "size",
                from: "last",
                say: "Same person, and they bet **$220** instead.",
                table: { spot: tenEightBig },
                question: {
                  id: "big-bet",
                  think: "choose",
                  concepts: ["polar", "bluff-catcher"],
                  kind: "act",
                  prompt: "$220 into $208, from somebody whose big hands come with big bets.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "That's a big-hand size from somebody with a big-hand size. And recs don't fill the other half with bluffs.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd need a third of it to be missed hands. From a rec, three streets, on this board?",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.7,
                      verdict: "wrong",
                      why: "There's no one-pair hand left to push out.",
                    },
                  ],
                  explain:
                    "Four folds out of four, and it doesn't help. Those were good pairs. There aren't any in this bet, so your two options are the ordinary ones.",
                },
                shift:
                  "Your hand and the person are the same. The size changed the shape, and the shape is what made the raise possible.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "$70 again, from a **station** who hasn't folded a pair all night.",
                table: { spot: tenEightStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "fold-equity"],
                  kind: "act",
                  prompt: "$70 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "When a station bets three streets, your eight kicker isn't winning. And they won't be moved.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "It's cheap, at 20%. You'd still need one hand in five to be worse than a ten with an eight, from a player who hardly ever bets.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "You'd win a lot of money from ace-ten folding, if ace-ten folded.",
                    },
                  ],
                  explain:
                    "The size still says one pair. That was box two. Box four's empty, so the read is true and useless.",
                },
                shift:
                  "What they've got hardly moved. What they'll *do* about a raise went from “hate it” to “sure”. Three boxes isn't enough.",
              },
              {
                id: "ace-ten",
                changes: "cards",
                from: "start",
                say: "One more. The first rec again, the one you don't know much about, and the same $70. You have [Ac Tc].",
                table: { spot: aceTenThin },
                question: {
                  id: "ace-ten",
                  think: "choose",
                  concepts: ["bluff-catcher", "showdown-value"],
                  kind: "act",
                  prompt: "$70 to call, and now you beat their king-ten, queen-ten and jack-ten.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need 20%, and you're good a bit under half the time.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "It makes about $80 on average, against a list with every worse ten in it. The raise has to beat that.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Jacks and queens might go. So do all the tens that were paying you.",
                    },
                  ],
                  explain:
                    "With ten-eight a call was worth nothing, so the raise only had to beat zero. That took 56% folds. Here a call is worth about $80, so $350 has to work about 68% of the time just to match it. Even the one who's four for four only gets you level, for five times the money.",
                },
                shift:
                  "Same bet, same person. What moved is the bar, because this time you're giving something up when you raise.",
              },
            ],
            lesson:
              "The shape says whether anybody's listening. The person says whether they'll move. Your hand says which way you want them to go.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "“If they had it, would they bet this little?” Ask it every time a river bet looks small.",
    "Big or nothing: medium hands call or fold. To bluff somebody off a better pair, you need a bet that has pairs in it.",
    "Bluff-raising needs four things: no top, a middling size, a story you could tell, and a person you've seen fold. Three isn't enough.",
    "When you raise for value, size it for the hand that's paying.",
  ],
  drills: [
    {
      id: "which-shape",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["polar", "merged"],
          kind: "sort",
          prompt: "Each of these is a river bet. Which shape is it?",
          buckets: [
            { id: "polar", label: "Big or nothing" },
            { id: "thin", label: "Middling" },
            { id: "strong", label: "Just strong" },
          ],
          items: [
            {
              id: "reg-pot",
              label: "A reg bets three streets, the last one the size of the pot",
              in: "polar",
            },
            {
              id: "rec-third",
              label: "A rec with top pair written all over them bets a third",
              in: "thin",
            },
            {
              id: "nit-pot",
              label: "A nit bets the pot",
              in: "strong",
              why: "In theory this is big-or-nothing. In practice the “nothing” never turned up.",
            },
            {
              id: "check-small",
              label: "They checked the turn, then bet a third of the pot",
              in: "thin",
            },
            { id: "maniac", label: "A maniac shoves when the draws miss", in: "polar" },
            { id: "station", label: "A station leads the river for the first time", in: "strong" },
          ],
          explain:
            "The third pile is the one the books leave out. You can call a polar bet and you can move a thin one. With “just strong” there's nothing to do but fold.",
        },
      ],
    },
    {
      id: "ace-jack-three-ways",
      questions: [],
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      whatIf: {
        id: "ace-jack",
        title: "A reg who bets big with both ends",
        start: {
          table: { spot: polarReg },
          question: {
            id: "ace-jack",
            think: "choose",
            concepts: ["polar", "bluff-catcher"],
            kind: "act",
            prompt:
              "$95 into $107, from a reg who bets big with the best and the worst of what they've got. You have top pair, ace kicker.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 32%, there are loads of missed ten-nines and queen-tens, and this one fires them.",
              },
              { id: "call", act: "call", verdict: "best", why: "You beat one whole end of it." },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "You fold the end you beat and pay the end you don't.",
              },
            ],
            explain: "Big or nothing, and enough nothing. That's a call and only a call.",
          },
        },
        twists: [
          {
            id: "set",
            changes: "cards",
            from: "start",
            say: "Now you have [8h 8d], a set.",
            table: { spot: polarRegSet },
            question: {
              id: "set",
              think: "choose",
              concepts: ["polar", "value-bet"],
              kind: "act",
              prompt: "Same $95. $248 behind.",
              options: [
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "Never awful. You're leaving money with everything they'd have called with.",
                },
                {
                  id: "small",
                  act: "raise",
                  size: 0.35,
                  verdict: "wrong",
                  why: "The bluffs are gone at any size, and the big hands would have paid it all.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Overpairs that bet this big, two pair and the smaller set can't let go. Jacks beat you; that's three combos.",
                },
              ],
              explain:
                "Against big-or-nothing, a small raise makes no sense: the nothing folds to $20 and the big end calls everything. So charge everything.",
            },
            shift:
              "The shape's the same. With one pair, their strong end was a reason not to raise. With a set it's the customer.",
          },
          {
            id: "thin",
            changes: "size",
            from: "start",
            say: "You've got ace-jack again. They bet **$35**.",
            table: { spot: thinReg },
            question: {
              id: "thin",
              think: "read",
              concepts: ["merged", "thin-value"],
              kind: "choice",
              prompt: "This reg bets a third with thin hands. What's your ace-jack now?",
              options: [
                {
                  id: "catcher",
                  label: "Still a bluff-catcher",
                  verdict: "wrong",
                  why: "King-jack and queen-jack are betting this for value. You beat them.",
                },
                {
                  id: "ahead",
                  label: "Ahead of some of what's betting for value",
                  verdict: "best",
                  why: "It's a comfortable call, and with a small raise you might even get paid by king-jack.",
                },
                {
                  id: "behind",
                  label: "Probably behind. A small bet is a trap",
                  verdict: "wrong",
                  why: "Not from this one. The big hands got $95.",
                },
              ],
              explain:
                "Top pair, top kicker went from catching bluffs to beating value, because they bet $60 less.",
            },
            shift:
              "Same cards, same board, same person. The smaller size let the middle back in, and you beat the middle.",
          },
        ],
        lesson:
          "Call the polar bet with one pair, shove it with a set, and enjoy the thin one with both.",
      },
    },
    {
      id: "which-box",
      tags: { level: 2 },
      questions: [
        {
          id: "missing",
          think: "predict",
          concepts: ["merged", "fold-equity"],
          kind: "sort",
          prompt: "Somebody wants to bluff-raise each of these river bets. Which box is empty?",
          buckets: [
            { id: "top", label: "The top isn't missing" },
            { id: "story", label: "No story" },
            { id: "person", label: "They don't fold" },
          ],
          items: [
            {
              id: "whale",
              label: "A whale bets $20 into $80 with, surely, one pair",
              in: "person",
            },
            {
              id: "trapper",
              label: "Someone who checks sets, then bets small on the end",
              in: "top",
            },
            {
              id: "checked",
              label: "You checked behind twice on a board with no draws, and nothing came",
              in: "story",
              why: "What are you saying you have? They'll ask themselves that too.",
            },
            { id: "station", label: "A station bets a third of the pot", in: "person" },
            {
              id: "threebet",
              label: "You re-raised before the flop, and only small cards made straights",
              in: "story",
              why: "They know you didn't re-raise six-five.",
            },
            {
              id: "slow",
              label: "Uncapped: their turn check is how they play full houses",
              in: "top",
            },
          ],
          explain:
            "Ticking three boxes is easy. Look for the empty one first, and most of these end quickly.",
        },
      ],
    },
    {
      id: "size-the-bluff",
      table: { spot: tenEightFolder },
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
          id: "size",
          think: "choose",
          concepts: ["fold-equity", "elastic"],
          kind: "size",
          prompt:
            "Ten-eight again, against the one who's folded a good pair to every big river raise you've seen. You've decided to raise the $70. How big? (A share of the pot after calling.)",
          from: 0.2,
          to: 2,
          bands: [
            {
              upTo: 0.5,
              verdict: "wrong",
              why: "Up to about $245. Ace-ten pays that and complains about it.",
            },
            { upTo: 0.7, verdict: "fine", why: "Getting there. Jacks go, the best tens think." },
            {
              upTo: 1.2,
              verdict: "best",
              why: "About $315 to $490. One pair can't call that and like itself.",
            },
            {
              upTo: 2,
              verdict: "fine",
              why: "It works. You're paying extra for folds you already had.",
            },
          ],
          explain:
            "You want the smallest number that one pair says no to. Too little is the expensive mistake: you pay more and nobody leaves.",
        },
      ],
    },
    {
      id: "size-the-value",
      table: { spot: sevensRaise },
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
          id: "read",
          think: "read",
          concepts: ["thin-value", "value-target"],
          kind: "choice",
          prompt:
            "You have a set on [As Td 7s 3h 2c]. They checked the flop, called $15, and bet $22 into $51 when you checked. “Loves an ace, bets small when the kicker worries them.” What is it?",
          options: [
            {
              id: "ace",
              label: "Ace-nine, ace-eight, that sort of thing",
              verdict: "best",
              why: "It's the hand their notes were written about.",
            },
            {
              id: "missed",
              label: "A missed spade draw",
              verdict: "wrong",
              why: "Some. But people like this bet missed draws less often than they have them.",
            },
            {
              id: "set",
              label: "Tens, playing it slow",
              verdict: "wrong",
              why: "Three combos. It'd be a shame, not a reason to stop.",
            },
          ],
          explain: "Thin, and it's the kind of thin that calls. There are a lot of aces.",
        },
        {
          id: "size",
          think: "choose",
          concepts: ["value-target", "elastic"],
          kind: "size",
          prompt: "Raise it. How much? (A share of the pot after calling.)",
          from: 0.2,
          to: 2.5,
          bands: [
            { upTo: 0.35, verdict: "fine", why: "Always called. You could have had more." },
            {
              upTo: 0.9,
              verdict: "best",
              why: "About $55 to $110. An ace grumbles and puts it in.",
            },
            {
              upTo: 1.3,
              verdict: "fine",
              why: "Good aces call. The so-so ones, which is what they've got, start to fold.",
            },
            {
              upTo: 2.5,
              verdict: "wrong",
              why: "You're only getting called by tens and a miracle five-four.",
            },
          ],
          explain:
            "Three sevens would love to play for all $275. The hand that's paying is ace-nine, and ace-nine has a limit. Ask what it calls.",
        },
      ],
    },
    {
      id: "this-little",
      tags: { level: 1 },
      questions: [
        {
          id: "which",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt:
            "Same river, same $40 into $150, three people. For which one does “they'd have bet more with a big hand” hold up best?",
          options: [
            {
              id: "reg",
              label: "A reg who uses $40 with everything",
              verdict: "wrong",
              why: "Then $40 tells you nothing. The nuts are in there with the rest.",
            },
            {
              id: "rec",
              label: "A rec who bet $130 when they made a flush earlier",
              verdict: "best",
              why: "You know what their big hands cost.",
            },
            {
              id: "new",
              label: "Somebody new",
              verdict: "wrong",
              why: "It's a fair guess about the room, but you haven't seen what their big hands look like.",
            },
          ],
          explain:
            "The question compares two bets from the *same* person. If you've only seen one of them, you're guessing at the other.",
        },
      ],
    },
    {
      id: "tiny-raise",
      table: { spot: missedAgainstPolar },
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "why-small",
          think: "predict",
          concepts: ["polar", "bluff"],
          kind: "choice",
          prompt:
            "You have [8s 7s], eight-high, and this reg has bet $70 into $107. They fire busted spades and fold them to a raise. If you raise to $150, who are you trying to beat?",
          options: [
            {
              id: "kings",
              label: "Kings. $150 looks strong",
              verdict: "wrong",
              why: "It's $80 more to win $327. Most kings that bet three times pay that.",
            },
            {
              id: "rubbish",
              label: "Missed hands that are better than eight-high",
              verdict: "best",
              why: "Ace-queen of spades, ace-five of spades. Rubbish, and it beats yours.",
            },
            {
              id: "sets",
              label: "Sets, if the raise is small enough to seem scary",
              verdict: "wrong",
              why: "Sets put in the rest.",
            },
          ],
          explain:
            "And that's why it's small. Those hands fold to $150 as fast as to $370, and the real hands don't fold to either. You're risking $150 to win $177, so about 46% of their bets need to be the missed kind.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff", "polar"],
          kind: "act",
          prompt: "So, for real money?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You're holding two of the spades you want them to have, and kings are everywhere. Nice idea. Next time.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Eight-high beats none of their bluffs. A bluff-catcher has to beat a bluff.",
            },
            {
              id: "small",
              act: "raise",
              size: 0.33,
              verdict: "fine",
              why: "Right size, right person. It's close, and your own two spades make it worse than it looks.",
            },
            {
              id: "big",
              act: "allin",
              verdict: "wrong",
              why: "It folds exactly what $150 folds, for $350.",
            },
          ],
          explain:
            "Knowing the trick and doing it are different. You need about half their bets to be missed spades, and you've got two of the spades. With the same rubbish in hearts it would be a better idea, and still not a great one.",
        },
      ],
    },
    {
      id: "ace-eight-again",
      table: { spot: aceEight },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "how-often",
          think: "predict",
          concepts: ["fold-equity", "break-even"],
          kind: "number",
          prompt:
            "You know this one, but there's something new in their notes. [Ac 8c], and they've bet $10, checked the king, and bet $25 into $41. If you raise to $210, how often do they have to fold?",
          hint: "What you risk, over what you risk plus what's out there.",
          answer: 76,
          within: 3,
          unit: "%",
          explain:
            "210 ÷ (210 + 66) is 76%. Ten-eight's raise only had to work 56% of the time, because there was a lot in the middle for the size of it. Here there's $66, and one pair still needs a big number before it goes.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["merged", "bluff", "fold-equity"],
          kind: "act",
          prompt: "So, for real money?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Losing $10 on the flop and nothing after it is fine. Good players fold here every night.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "They check rivers when they miss, so an eight beats nothing that's betting.",
            },
            {
              id: "small",
              act: "raise",
              size: 0.5,
              verdict: "wrong",
              why: "$70. Jacks and tens can pay that.",
            },
            {
              id: "big",
              act: "raise",
              to: 210,
              verdict: "wrong",
              why: "You've read the hand right. You also need three folds in four, and you've seen exactly one, ever.",
            },
          ],
          explain:
            "Run the boxes. Big hands bet that turn, so the top's gone. $25 is a one-pair size. You could easily have a king or better. That's three. And an hour ago they folded queens and showed everyone, which is half a tick: once is a story. Then there's the price. This one has to work three times in four, so you'd want to know they do it nearly every time, to about this much.",
        },
      ],
    },
    {
      id: "whale-fold",
      table: { spot: whaleThin },
      tags: {
        level: 1,
        players: ["whale"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["whale", "bluff-catcher"],
          kind: "act",
          prompt:
            "$15 into $41 on [9s 6d 2c Qh 3s]. You have [9h 8h]. This one last folded a pair on a river on Tuesday.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "They bet pairs of sixes, and worse. You need 21%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Second pair beats plenty of what a whale bets here. Nothing fancy.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "“They're thin, so I'll push them off it.” They don't get pushed off it.",
            },
          ],
          explain:
            "A thin bet from someone who can't fold is a thin bet you can call. The raise would need box four, and box four has been closed since Tuesday.",
        },
      ],
    },
    {
      id: "queens-raised",
      table: { spot: tenEightRaised },
      tags: {
        level: 2,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["station", "underbluff"],
          kind: "act",
          prompt:
            "Now it's you betting thin. You had queens, bet $70 on that same scary river, and the station makes it $340. It's the first raise you can remember from them.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The clever raise you've just learned about exists. This isn't who does it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“Maybe they've got ten-eight and read my size.” They have a flush.",
            },
            { id: "raise", act: "allin", verdict: "wrong", why: "To fold out what?" },
          ],
          explain:
            "Knowing a play makes you see it in other people's hands. A station's river raise is a big hand. Fold, and don't be sorry you bet: $70 with queens was good.",
        },
      ],
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, aceQueen80, aceQueen500, aceQueen1200, gutshot } from "./spots";

const gutshot500 = vary(gutshot, { id: "depth.gutshot-500", stack: 500 });
const gutshotLow = vary(gutshot, { id: "depth.gutshot-low", cards: "8s 7s" });
/** The same hand from the big blind: you bet, the button raised. */
const gutshotFirst: Spot = {
  ...gutshot,
  id: "depth.gutshot-first",
  hero: "BB",
  villains: {
    BTN: { type: "rec", notes: "Two raises after the flop tonight. Showed two pair both times." },
  },
  line: {
    pre: "BTN raise 25, BB call",
    flop: { cards: "Jh 9c 2d", acts: "BB bet 25, BTN raise 85" },
  },
};

const nineHighFlush: Spot = {
  id: "depth.nine-high-flush",
  blinds: [2, 5],
  stack: 1500,
  hero: "BTN",
  cards: "9s 8s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Ks 6s 2d", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "4s", acts: "BB check, BTN bet 70, BB raise 230" },
  },
};
const aceHighFlush = vary(nineHighFlush, { id: "depth.ace-high-flush", cards: "As 8s" });
const nineHighShort = vary(nineHighFlush, { id: "depth.nine-high-flush-short", stack: 300 });

const acesRaised: Spot = {
  id: "depth.aces-raised",
  blinds: [2, 5],
  stack: 1500,
  hero: "BTN",
  cards: "Ah Ac",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "9s 7s 3d", acts: "BB check, BTN bet 30, BB call" },
    turn: { card: "6h", acts: "BB check, BTN bet 80, BB raise 260" },
  },
};

const riverBluff: Spot = {
  id: "depth.deep-river-bluff",
  blinds: [2, 5],
  stack: 1500,
  hero: "BTN",
  cards: "7d 6d",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes: "Called $80 on a turn with top pair, then folded it to $450 on the river and showed.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Ks 8s 3d", acts: "BB check, BTN bet 30, BB call" },
    turn: { card: "5c", acts: "BB check, BTN bet 80, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};
const riverBluffShort = vary(riverBluff, { id: "depth.short-river-bluff", stack: 300 });

/** Seven-six suited facing a raise, at the module's four stacks. */
const sevenSix: Spot = {
  id: "depth.76-80",
  stack: 80,
  hero: "BTN",
  cards: "7h 6h",
  villains: { HJ: { type: "rec" } },
  line: { pre: "UTG fold, HJ raise 12, CO fold" },
};
const sevenSix200 = vary(sevenSix, { id: "depth.76-200", stack: 200 });
const sevenSix500 = vary(sevenSix, { id: "depth.76-500", stack: 500 });
const sevenSix1200 = vary(sevenSix, { id: "depth.76-1200", stack: 1200 });

const kingTen: Spot = {
  id: "depth.kt-deep-first",
  blinds: [2, 5],
  stack: 1500,
  hero: "BB",
  cards: "Kd Tc",
  villains: { CO: { type: "reg" } },
  line: { pre: "CO raise 20, BTN fold, SB fold" },
};

const fives: Spot = {
  id: "depth.55-deep-set",
  blinds: [2, 5],
  stack: 1500,
  hero: "BTN",
  cards: "5s 5h",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 20, BB call", flop: { cards: "Th 9h 5d", acts: "BB check" } },
};

export const deep: Lesson = {
  id: "depth.deep",
  title: "Three hundred blinds",
  asks: "We've both got a mountain. What changes?",
  summary: "Every bet threatens the ones behind it. The best hands and the last seat get richer.",
  teaches: ["deep", "reverse-implied-odds"],
  steps: [
    {
      id: "gutshot",
      title: "Four outs and a thousand dollars",
      table: { spot: gutshot },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, $1,000 each. You raise [Ks Ts] on the button, the big blind calls, and the flop gives you a {gutshot}: any queen is a straight, and the best one there is. You bet $25. They check-raise to $85.\n\nYou've seen this rec raise twice after the flop. Two pair, both times.",
        },
        {
          kind: "question",
          question: {
            id: "first-look",
            think: "choose",
            concepts: ["implied-odds", "deep"],
            kind: "act",
            prompt: "It's $60 more. The pot's $162 and they have $890 behind.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "You won't go broke folding a gutshot. You are leaving a little behind, though.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're a long way behind and you have the button, the best draw of its kind, and $890 to aim at.",
              },
              {
                id: "raise",
                act: "raise",
                to: 260,
                verdict: "wrong",
                why: "The two hands you've seen them do this with were two pair. Those don't fold on the flop.",
              },
            ],
            explain:
              "This isn't a call because of the $162. On the pot alone it's a bad one: you need 27% and you'll hit the turn 9% of the time. It's a call because of what's behind the pot. Let's see how much that has to be.",
          },
        },
      ],
    },
    {
      id: "arithmetic",
      title: "What the queen has to pay",
      table: { spot: gutshot },
      blocks: [
        {
          kind: "math",
          title: "Calling $60 to see one card",
          lines: [
            { say: "Four queens in the 47 cards you can't see", sum: "4 / 47", is: 8.5, unit: "%" },
            { say: "Misses for each hit", sum: "43 / 4", is: 10.75, unit: ":1" },
            { say: "So each queen has to win back", sum: "60 * 10.75", is: 645, unit: "$" },
            { say: "There's this much in the pot already", sum: "162", is: 162, unit: "$" },
            { say: "The rest has to come later", sum: "645 - 162", is: 483, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "$483 more, on average, every time the queen lands. They have $890. If they really have jack-nine or a set, a queen doesn't scare them much, and $180 on the turn and $400 on the river gets you there.\n\nNow the same hand with $500 each. After the raise they'd have $390 left. You need $483. They could hand you every chip in front of them, on every queen, and you'd still have lost money.\n\nSame cards, same bet, same person. One is a call and one can't be.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "The shortcut",
          text: "For a gutshot on the flop, multiply the call by eleven, take off the pot, and ask if you could really win that much from **them**. If it's more than they have left, you're done thinking.",
        },
      ],
    },
    {
      id: "threats",
      title: "Every bet has friends",
      blocks: [
        {
          kind: "text",
          text: "That's money you win by hitting. Depth does something else, too. When somebody bets $60 with $60 behind, you're being asked for $120. When they bet $60 with $890 behind, you're being asked a longer question: *are you ready for $200, and then $600?*\n\nSo a deep bet leans on you with money that hasn't been bet. Whoever can make that threat gains. Whoever has to sit there wondering loses.",
        },
        {
          kind: "question",
          question: {
            id: "who-gains",
            think: "goal",
            concepts: ["deep", "position", "nuts"],
            kind: "sort",
            prompt: "The stacks triple. Who's pleased about it?",
            buckets: [
              { id: "gains", label: "Gains" },
              { id: "loses", label: "Loses" },
            ],
            items: [
              {
                id: "last",
                label: "The person acting last",
                in: "gains",
                why: "Three bets decided with full information, and now they're big ones.",
              },
              {
                id: "first",
                label: "The person acting first",
                in: "loses",
                why: "Each guess costs more.",
              },
              { id: "nut", label: "A hand that can make the best straight or flush", in: "gains" },
              {
                id: "overpair",
                label: "Pocket aces on a wet board",
                in: "loses",
                why: "Still ahead most of the time. Just not when the third big bet goes in.",
              },
              {
                id: "second",
                label: "A hand that makes a small flush",
                in: "loses",
                why: "Second-best is where deep money goes to live with other people.",
              },
              {
                id: "small-pair",
                label: "Pocket fours before the flop",
                in: "gains",
                why: "Seven misses in eight, and now the eighth can pay for them. Against someone who pays off, that is.",
              },
            ],
            explain:
              "You can see it's the opposite list from $80. Short, you wanted hands that were good right now. Deep, you want hands that can be **the best** later, from the seat that decides last.",
          },
        },
      ],
    },
    {
      id: "glad",
      title: "Would you be glad?",
      table: { spot: nineHighFlush },
      blocks: [
        {
          kind: "text",
          text: "One question sorts deep hands faster than anything: **if a whole stack went in right now, would I be glad?**\n\n$1,500 each. You bet twice with [9s 8s], the flush got there on the turn, and the rec check-raised you to $230. There's another $1,225 behind that.",
        },
        {
          kind: "question",
          question: {
            id: "flush-raised",
            think: "choose",
            concepts: ["reverse-implied-odds", "nuts", "deep"],
            kind: "act",
            prompt: "You have a flush. It's $160 to call, with $392 in the middle.",
            hint: "Which hands call if you put it all in?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Sets, two pair and a few smaller flushes are in that raise too. You're ahead of it a bit more than half the time.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You beat plenty that raises. You have the button, and you've kept the next $1,225 as their problem.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "Bigger flushes call at once. A set might, with ten outs. The two pair you were beating says goodnight.",
              },
            ],
            explain:
              "Ahead of the raise, behind the call. Every better flush puts $1,225 in, and most of what you beat doesn't. Winning small and losing big with a hand that *got there* has a name: {reverse-implied-odds}.",
          },
        },
        {
          kind: "text",
          text: "With [As 8s] in the same seat the answer's a raise, and you'd be thrilled about every dollar. With [9s 8s] and only $300 to start, also get it in: at that depth top pair with a big spade is in there too.\n\nSo “do I have a flush?” is the $80 question. The $1,500 question is **which flush?**",
        },
      ],
    },
    {
      id: "top-pair",
      title: "Top pair at four stacks",
      blocks: [
        {
          kind: "text",
          text: "Here's the run to keep. One hand, one board, one opponent who has shown up with real raises and silly ones on the turn. Only the stacks move.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "ace-queen",
            title: "Ace-queen on the turn",
            start: {
              table: { spot: aceQueen80 },
              question: {
                id: "eighty",
                think: "choose",
                concepts: ["commitment", "effective-stack"],
                kind: "act",
                prompt:
                  "$80 each to start. You bet the flop, the reg called, and checks the turn. $51 in the middle, $55 left.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "One bet left, two flush draws out there, and worse queens that'll pay.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "fine",
                    why: "Most of the way there. $29 behind is an odd little leftover.",
                  },
                  {
                    id: "all-in",
                    act: "allin",
                    verdict: "best",
                    why: "The pot, once. Queens and eights call, and draws pay full price.",
                  },
                ],
                explain: "Your question about their raises never comes up. They can't make one.",
              },
            },
            twists: [
              {
                id: "two-hundred",
                changes: "depth",
                from: "start",
                say: "$200 each. Now there's $175 left.",
                table: { spot: aceQueen },
                question: {
                  id: "two-hundred",
                  think: "choose",
                  concepts: ["commitment", "spr"],
                  kind: "act",
                  prompt: "Same check. $51 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You skip a bet that all their queens and eights call.",
                    },
                    {
                      id: "three-quarters",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "It leaves $137 into $127 on the river. And if they shove now, you call.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "$175 into $51 folds the eights and the worse queens. Two bets get the same money in, with company.",
                    },
                  ],
                  explain:
                    "The shove is possible now, so decide before you bet: $137 more into $264 needs 34%. Against all their sets and two pairs plus all their draws you have about 43%. If they only do it with half the draws, 32%. Somewhere around break-even, and never a disaster. That's a stack where top pair can bet and stop worrying.",
                },
                shift:
                  "Same reasons to bet. It takes two bets instead of one, and you had to answer the question about a raise in advance.",
              },
              {
                id: "five-hundred",
                changes: "depth",
                from: "start",
                say: "$500 each. $475 left.",
                table: { spot: aceQueen500 },
                question: {
                  id: "five-hundred",
                  think: "choose",
                  concepts: ["pot-control", "check-raise", "deep"],
                  kind: "act",
                  prompt: "Same check, from the person who check-raises turns.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They can't raise a check. You get to the river with a good hand and call or bet once there.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "The queens and eights still pay. You'll hate it when they make it $90, and with this reg that comes up.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "It loses the eights and builds the pot you didn't want.",
                    },
                  ],
                  explain:
                    "Bet $26, get raised to $90, and there's $385 more waiting for the river. You can't call that down happily and you can't fold it happily, and they have both hands. Against somebody who only calls, keep betting. Against this one, one street of checking costs you a little and takes away their best move.",
                },
                shift:
                  "Your hand didn't get worse. The raise did: at $200 it was all their chips, and now it's a down payment.",
              },
              {
                id: "twelve-hundred",
                changes: "depth",
                from: "start",
                say: "$1,200 each. $1,175 left.",
                table: { spot: aceQueen1200 },
                question: {
                  id: "twelve-hundred",
                  think: "goal",
                  concepts: ["deep", "pot-control"],
                  kind: "choice",
                  prompt:
                    "They check again. What's the most you'd like to put in with this hand from here, if they keep calling?",
                  options: [
                    {
                      id: "stack",
                      label: "All of it, I've got top pair and top kicker",
                      verdict: "wrong",
                      why: "Name the worse hand that puts in $1,175 here.",
                    },
                    {
                      id: "one-bet",
                      label: "One more decent bet, now or on the river",
                      verdict: "best",
                      why: "One bet's worth of worse queens and eights is what's out there. They won't call you for 23 pots.",
                    },
                    {
                      id: "nothing",
                      label: "Nothing, check it down",
                      verdict: "wrong",
                      why: "You still beat most of what called the flop. Collect once.",
                    },
                    {
                      id: "half-stack",
                      label: "About half my stack, to keep them honest",
                      verdict: "wrong",
                      why: "$600 is a number in search of a hand. What are they calling it with?",
                    },
                  ],
                  explain:
                    "The same as at $500, and for the same reasons. That's worth noticing: once the stack is bigger than the hand is worth, adding another $700 changes nothing about what the hand wants. It only makes the mistake bigger.",
                },
                shift:
                  "The number doubled and the play didn't move. Top pair was finished growing at about $250.",
              },
            ],
            lesson:
              "All in, then bet and don't fold, then keep it small, then keep it small. One pair is worth a certain amount of money. When the stack is less than that, get it in. When it's more, stop where the hand stops.",
          },
        },
      ],
    },
    {
      id: "river",
      title: "Folding top pair for $400",
      table: { spot: riverBluff },
      blocks: [
        {
          kind: "text",
          text: "If one pair is nervous when you have it, it's nervous when they have it. This is the part of deep poker that pays.\n\nYou had seven-six on [Ks 8s 3d], picked up a straight draw on the five, and missed. The rec has called twice. People call $80 on a turn without much thought, because there's a card to come. On the river there isn't one, and the number has a hundred in it.",
        },
        {
          kind: "spectrum",
          title: "What gets to this river",
          rows: [
            {
              label: "The rec's hands",
              parts: [
                { label: "Two pair, sets", share: 18, tone: "value", does: "Calls anything" },
                {
                  label: "One king",
                  share: 44,
                  tone: "medium",
                  does: "Calls $170, folds a lot to $400",
                },
                {
                  label: "Eights, nines to jacks",
                  share: 28,
                  tone: "accent",
                  does: "Folds to most bets",
                },
                { label: "Missed spades", share: 10, tone: "air", does: "Folds" },
              ],
            },
          ],
          note: "About 125 combos, counted from the hands a loose big blind calls with twice. The kings are the big group, and they're the ones who listen.",
        },
        {
          kind: "question",
          question: {
            id: "bluff",
            think: "choose",
            concepts: ["fold-equity", "overbet", "break-even"],
            kind: "act",
            prompt:
              "They check. $262 in the middle, $1,370 behind. You've seen this person fold a king to a big river bet and show it.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Seven-high wins nothing at showdown. Without that note on them, this would be the best play.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "The kings call $130 the way they called $80. You'd be bluffing the hands that already fold.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "best",
                why: "It has to work 60% of the time. The eights and missed draws are 38%, so you need about half the kings too. You've seen one go.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "It folds a few more kings than $400 does and risks another $970 to do it.",
              },
            ],
            explain:
              "This is a bluff you can only make with money behind. Start the hand with $300 and there's $170 left for a $262 pot. A king calls that before you've finished putting it in.",
          },
        },
      ],
    },
    {
      id: "changes",
      title: "Back to the gutshot",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "gutshot",
            title: "King-ten, facing the raise",
            start: {
              table: { spot: gutshot },
              question: {
                id: "start",
                think: "predict",
                concepts: ["implied-odds"],
                kind: "choice",
                prompt:
                  "$60 to call with $890 behind. What has to be true for the call to be right?",
                options: [
                  {
                    id: "price",
                    label: "The pot has to be giving you the price by itself",
                    verdict: "wrong",
                    why: "It isn't, and it won't be for a gutshot facing any real raise.",
                  },
                  {
                    id: "paid",
                    label: "A queen has to win you a good part of the $890",
                    verdict: "best",
                    why: "About $480 of it on average.",
                  },
                  {
                    id: "fold",
                    label: "They have to fold the turn when you miss",
                    verdict: "wrong",
                    why: "Nice when it happens. This person hasn't been folding the hands they raise.",
                  },
                ],
                explain:
                  "Best draw, last to act, big money, somebody who pays. Take one away and look again.",
              },
            },
            twists: [
              {
                id: "five-hundred",
                changes: "depth",
                from: "start",
                say: "$500 each. After their raise they have $390.",
                table: { spot: gutshot500 },
                question: {
                  id: "gutshot-five-hundred",
                  think: "choose",
                  concepts: ["implied-odds", "effective-stack"],
                  kind: "act",
                  prompt: "Still $60 to call, still $162 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You need $483 and there's $390 in the shop.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "It loses even if every queen gets paid in full, which it won't.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Two pair calls $390 a lot faster than it calls $890.",
                    },
                  ],
                  explain:
                    "Nothing on the felt is different. The part that made it a call was never on the felt.",
                },
                shift:
                  "Your odds of hitting are the same and so is the pot. The prize got cut in half.",
              },
              {
                id: "first",
                changes: "position",
                from: "start",
                say: "$1,000 again. You're in the big blind and it's the button who raised.",
                table: { spot: gutshotFirst },
                question: {
                  id: "first",
                  think: "choose",
                  concepts: ["out-of-position", "implied-odds"],
                  kind: "act",
                  prompt: "Same $60, same $890, and you act first from now on.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "When the queen comes you have to guess: check and hope, or bet and warn them. $483 gets hard to find.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You also lose the turns where you'd have checked behind for free, and the ones you'd have stolen.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 260,
                      verdict: "wrong",
                      why: "Two pair again, and now you're out of position with king-high and $700 behind.",
                    },
                  ],
                  explain:
                    "On the button you see what they do on the queen, then decide how much. In the blind you pay for the same card and get less for it. It was close with the button. It isn't close here.",
                },
                shift:
                  "The money's all still there. You just can't reach it as easily from this chair.",
              },
              {
                id: "low-end",
                changes: "cards",
                from: "start",
                say: "Back on the button with $1,000. Your gutshot is [8s 7s] now.",
                table: { spot: gutshotLow },
                question: {
                  id: "low-end",
                  think: "choose",
                  concepts: ["reverse-implied-odds", "nuts"],
                  kind: "act",
                  prompt: "A ten makes you a straight.",
                  hint: "Put the ten on the board. Who else has a straight?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "On jack-ten-nine, king-queen and queen-eight have better straights, and two pair stops paying.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Same four outs. The four cards just aren't worth the same.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 260,
                      verdict: "wrong",
                      why: "Eight-high against somebody who's raised two pair twice.",
                    },
                  ],
                  explain:
                    "When the queen gave you king-ten's straight, nothing beat you and the board looked safe enough to pay off. When the ten gives you seven-eight's, the board shows jack-ten-nine and everybody slows down except the people who have you beat.",
                },
                shift:
                  "The chance of hitting is identical. What a hit is worth went from their stack to yours.",
              },
            ],
            lesson:
              "The deep call needs all of it: the best version of the draw, the last seat, enough behind, and a person who pays. Three out of four is usually a fold.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“We're deep, so I can play anything”",
          text: "People hear “deep” and loosen up. King-ten offsuit and nine-six suited make second-best hands, and depth is what makes second-best expensive. Add hands that can make the **top** of something, on the button. Leave the rest where it was.",
        },
      ],
    },
  ],
  takeaways: [
    "Before you chase, find the money: what's behind has to pay for all the misses.",
    "Ask “if a stack went in, would I be glad?” before asking whether you're ahead.",
    "One pair is worth a certain amount. More behind doesn't make it worth more.",
    "People who shrug and call the turn do fold top pair to a big river. You need depth to ask them.",
  ],
  drills: [
    {
      id: "seven-six-four-stacks",
      tags: { level: 2, players: ["rec"], street: "pre", depth: "short" },
      questions: [],
      whatIf: {
        id: "seven-six",
        title: "Seven-six suited at four stacks",
        start: {
          table: { spot: sevenSix },
          question: {
            id: "eighty",
            think: "choose",
            concepts: ["implied-odds", "suited-connector"],
            kind: "act",
            prompt: "$80 each. A rec makes it $12 and it folds to you on the button.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "$68 behind can't pay for a hand that misses this often.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "15% of your stack to flop a pair of sevens and hate it.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "You'd be called by hands that have you at two to one or worse.",
              },
            ],
            explain:
              "You win 35% against their raising hands and nearly all of it needs later streets to collect.",
          },
        },
        twists: [
          {
            id: "two-hundred",
            changes: "depth",
            from: "start",
            say: "$200 each.",
            table: { spot: sevenSix200 },
            question: {
              id: "two-hundred",
              think: "choose",
              concepts: ["implied-odds", "position"],
              kind: "act",
              prompt: "Same $12.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Six blinds is a lot to pay with 94 behind and only one customer.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "Close. If one more person had called, or they'd made it $8, this would be the play.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 38,
                  verdict: "wrong",
                  why: "Recs call re-raises. You'd have seven-high in a big pot.",
                },
              ],
              explain:
                "The button's worth something and so is $188. At this price it's not quite enough. It's nearly even, so don't lose sleep either way.",
            },
            shift: "Same hand and same raise. You've gone from “no” to “nearly”.",
          },
          {
            id: "five-hundred",
            changes: "depth",
            from: "start",
            say: "$500 each.",
            table: { spot: sevenSix500 },
            question: {
              id: "five-hundred",
              think: "choose",
              concepts: ["implied-odds", "deep"],
              kind: "act",
              prompt: "Same $12.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "This is the spot the hand was built for.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "$12 to play for $500, last to act, against somebody who pays people off.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 38,
                  verdict: "wrong",
                  why: "It shrinks the thing you like, which is lots of money behind a small pot.",
                },
              ],
              explain:
                "40 times the call is sitting behind them. You'll still fold most flops, and now the good ones cover it.",
            },
            shift:
              "Nothing on the table changed except how tall the piles are, and a fold became an easy call.",
          },
          {
            id: "twelve-hundred",
            changes: "depth",
            from: "start",
            say: "$1,200 each.",
            table: { spot: sevenSix1200 },
            question: {
              id: "twelve-hundred",
              think: "predict",
              concepts: ["reverse-implied-odds", "deep"],
              kind: "choice",
              prompt:
                "You call, of course. At this depth, which good flop should worry you a little?",
              options: [
                {
                  id: "straight",
                  label: "[5c 4d 8s]: the best straight there is",
                  verdict: "wrong",
                  why: "Worry about how to get paid. That's all.",
                },
                {
                  id: "flush",
                  label: "[Kh 9h 2h]: a seven-high flush",
                  verdict: "best",
                  why: "Great at $80. When $1,200 goes in, a bigger heart is usually on the other side.",
                },
                {
                  id: "trips",
                  label: "[7c 7d 6s]: a full house",
                  verdict: "wrong",
                  why: "Sleep well.",
                },
              ],
              explain:
                "Eight-seven-six-five-four and sevens full can go all the way. A seven-high flush wants a medium pot. The more there is behind, the more it matters *which* good hand you made.",
            },
            shift:
              "Still a call. What changed is the list of hands you'd be glad to play for everything with.",
          },
        ],
        lesson:
          "Fold, nearly, call, call and be picky. The hand has one job, making something big, and that only pays when something big is available.",
      },
    },
    {
      id: "ace-high-flush",
      table: { spot: aceHighFlush },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "glad",
          think: "goal",
          concepts: ["nuts", "deep"],
          kind: "act",
          prompt: "The flush came in and they check-raise to $230. $1,225 behind.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "You have the best hand there is." },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Not terrible. But a fourth spade or a paired board can kill the action, and there's a lot of money to move in two streets.",
            },
            {
              id: "raise",
              act: "raise",
              to: 600,
              verdict: "best",
              why: "Smaller flushes and sets have to make a big mistake now. It leaves a pot-size-or-less river.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "fine",
              why: "The other flushes may still call. Sets find it easier to fold $1,225 than $370.",
            },
          ],
          explain:
            "If a stack goes in, you're glad. So the only question is how to help them put it there.",
        },
      ],
    },
    {
      id: "nine-high-short",
      table: { spot: nineHighShort },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["commitment", "reverse-implied-odds"],
          kind: "act",
          prompt:
            "Same board, a smaller game: you both started with $300. They raise your $70 to $230 and have $25 left.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "At 60 blinds they do this with a king and a big spade, with two pair, with sets.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "The last $25 goes in on the river anyway. Unless a spade comes and they get to feel clever.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "best",
              why: "It's $25 more. Charge the lone spades and stop thinking.",
            },
          ],
          explain:
            "A small flush is a big hand when the stack is small. Nothing about the flush changed. At this depth, top pair joins the hands that put it all in.",
        },
      ],
    },
    {
      id: "aces-raised",
      table: { spot: acesRaised },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-raises",
          think: "read",
          concepts: ["check-raise", "range"],
          kind: "pick",
          prompt:
            "They called the flop on nine-seven-three, and now they raise the six. Which of these does a rec play this way?",
          options: [
            { id: "t8", label: "[Td 8d]", right: true, why: "Drew to it, got there." },
            {
              id: "97",
              label: "[9c 7c]",
              right: true,
              why: "Two pair since the flop. It got nervous.",
            },
            { id: "66", label: "[6c 6d]", right: true },
            {
              id: "k9",
              label: "[Kd 9d]",
              right: false,
              why: "Top pair calls. It doesn't raise into a second bet.",
            },
            {
              id: "jj",
              label: "[Jc Jd]",
              right: false,
              why: "That was a raise before the flop, or a call here.",
            },
          ],
          explain:
            "Two pair or better, with the odd big draw. One pair is waiting to see what you do.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["deep", "overpair"],
          kind: "act",
          prompt: "$180 to call, $442 in the middle, and $1,190 still behind them.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You win about 7% against straights, sets and two pair with a couple of draws thrown in.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 29% and the river bet hasn't even arrived.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "“But I have aces” is not a reason they'll find persuasive.",
            },
          ],
          explain:
            "Aces were the best hand before the flop. They're one pair now. With $260 left instead, a rec might do this with tens or king-nine as well, and you'd shrug and call. At $1,450 they don't.",
        },
      ],
    },
    {
      id: "set-on-wet",
      table: { spot: fives },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["dynamic", "geometric", "spr"],
          kind: "size",
          prompt:
            "$42 in the middle, $1,480 behind each of you, and you've flopped a set on ten-nine-five with two hearts.",
          from: 0.25,
          to: 2,
          bands: [
            {
              upTo: 0.55,
              verdict: "wrong",
              why: "At this rate you'll finish the river with $1,200 still in front of you, and half the deck kills the action.",
            },
            {
              upTo: 0.8,
              verdict: "fine",
              why: "Called by everything. You'll need big turn and river bets to catch up.",
            },
            {
              upTo: 1.3,
              verdict: "best",
              why: "Tens, draws and overpairs all call around the pot, and three bets like that move $550 of your stack.",
            },
            {
              upTo: 2,
              verdict: "fine",
              why: "Some recs call this just the same with a ten or a draw. If yours does, better still.",
            },
          ],
          explain:
            "35 pots behind. Three pot-size bets only add up to 13 pots, so you can't get it all in politely, and you can't start late. It's also a board where a heart, an eight or a queen shuts the shop. Deep and moving: bet early, bet big.",
        },
      ],
    },
    {
      id: "short-river",
      table: { spot: riverBluffShort },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "You missed with seven-high. There's $262 in the middle and $170 behind. If you shove, how often does it have to work?",
          answer: 39,
          within: 3,
          unit: "%",
          explain: "$170 ÷ ($170 + $262) = 39%.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["fold-equity", "effective-stack"],
          kind: "act",
          prompt: "It's the person who folded a king to $450 last week.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They folded a king to $450. This is $170 with $262 out there.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.4,
              verdict: "wrong",
              why: "$105 folds missed spades and a few eights. That's not enough of them.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "39% sounds easy. Missed draws and most of the eights only come to about 30%, and no king folds for this.",
            },
          ],
          explain:
            "The read is real, and it's a read about **big** bets. You haven't got one to make.",
        },
      ],
    },
    {
      id: "kt-from-the-blind",
      table: { spot: kingTen },
      tags: { level: 2, players: ["reg"], street: "pre" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["reverse-implied-odds", "out-of-position", "domination"],
          kind: "act",
          prompt: "$1,500 each. A solid reg makes it $20 from the cutoff. $15 more to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Its good flops are top pair with a worse kicker, first to act, 300 blinds deep.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“I'm getting a price and we're deep.” Deep is the reason not to.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "Now you're deep, out of position, in a big pot, with king-ten.",
            },
          ],
          explain:
            "Extra money helps hands that make the best straight or flush. This one mostly makes a pair of kings and wonders. Against a loose player at $300 stacks it's a much better hand than it is here.",
        },
      ],
    },
    {
      id: "deep-hands",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["deep", "implied-odds", "reverse-implied-odds"],
          kind: "sort",
          prompt:
            "You're on the button with $1,200 at $1/$2, and so is a loose raiser. Compared with $200, which hands like it better?",
          buckets: [
            { id: "better", label: "Likes it better" },
            { id: "worse", label: "Likes it less" },
          ],
          items: [
            {
              id: "a5s",
              label: "A-5 suited",
              in: "better",
              why: "The best flush there is, now and then, and it gets paid.",
            },
            {
              id: "87s",
              label: "8-7 suited",
              in: "better",
              why: "The straights are the point. Be a bit careful with the flushes.",
            },
            { id: "44", label: "4-4", in: "better" },
            {
              id: "kjo",
              label: "K-J offsuit",
              in: "worse",
              why: "One pair hands, and often the second-best one.",
            },
            { id: "ato", label: "A-T offsuit", in: "worse" },
            {
              id: "q6s",
              label: "Q-6 suited",
              in: "worse",
              why: "“Suited” is doing a lot of work here. It makes the third-best flush.",
            },
          ],
          explain:
            "None of these moves from great to awful. The question is which way they lean when there's more to win and more to lose.",
        },
      ],
    },
    {
      id: "which-bet",
      tags: { level: 1, players: ["rec"], street: "turn" },
      questions: [
        {
          id: "scares",
          think: "predict",
          concepts: ["elastic", "fold-equity"],
          kind: "choice",
          prompt:
            "You're both 300 blinds deep, and a rec has top pair with a middling kicker. Which bet are they most likely to fold it to?",
          options: [
            {
              id: "flop",
              label: "The pot on the flop",
              verdict: "wrong",
              why: "They just hit top pair. This is the good bit.",
            },
            {
              id: "turn",
              label: "The pot on the turn",
              verdict: "wrong",
              why: "Some do. Most give it one more card.",
            },
            {
              id: "river",
              label: "One and a half pots on the river",
              verdict: "best",
              why: "The biggest number, no more cards, and you've bet three times.",
            },
          ],
          explain:
            "The river bet's the one with a real price on it, so that's where the bluff lives. The first two bets are what makes it big enough. (The first two are also what gets you out when they raise.)",
        },
      ],
    },
    {
      id: "how-much-to-find",
      tags: { level: 3, street: "turn" },
      questions: [
        {
          id: "needed",
          think: "predict",
          concepts: ["implied-odds", "gutshot"],
          kind: "number",
          prompt:
            "Turn. The pot's $100 after their $35 bet, and you have a gutshot to the nuts: 4 outs in 46. About how much more do you need to win on the river, each time you hit, for the $35 call to break even?",
          hint: "You miss 42 times for every 4 hits.",
          answer: 268,
          within: 25,
          unit: "$",
          explain:
            "42 ÷ 4 is 10½ misses per hit. 10½ × $35 is about $368. Take off the $100 that's already there: $268. If they have $150 left, fold. If they have $600 and can't let go of top pair, you're in business.",
        },
      ],
    },
  ],
};

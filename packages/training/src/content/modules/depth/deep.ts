import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, aceQueen80, aceQueen500, aceQueen1200, gutshot } from "./spots";

const gutshot200 = vary(gutshot, { id: "depth.gutshot-200", stack: 200 });
const gutshotLow = vary(gutshot, { id: "depth.gutshot-low", cards: "8s 7s" });
/** The same hand from the big blind: you bet, the button raised. */
const gutshotFirst: Spot = {
  ...gutshot,
  id: "depth.gutshot-first",
  hero: "BB",
  villains: {
    BTN: {
      type: "rec",
      notes:
        "Raised a flop with two pair an hour ago. A straight came in, and they paid a $170 river anyway.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 9c 2d", acts: "BB bet 10, BTN raise 34" },
  },
};

const nineHighFlush: Spot = {
  id: "depth.nine-high-flush",
  stack: 600,
  hero: "BTN",
  cards: "9s 8s",
  villains: {
    BB: { type: "rec", notes: "Check-raised two pair an hour ago, on the card that made a flush." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 6s 2d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4s", acts: "BB check, BTN bet 30, BB raise 100" },
  },
};
const aceHighFlush = vary(nineHighFlush, { id: "depth.ace-high-flush", cards: "As 8s" });
const nineHighShort: Spot = {
  ...nineHighFlush,
  id: "depth.nine-high-flush-short",
  stack: 120,
  line: {
    ...nineHighFlush.line,
    turn: { card: "4s", acts: "BB check, BTN bet 30, BB allin" },
  },
};

const acesRaised: Spot = {
  id: "depth.aces-raised",
  stack: 600,
  hero: "BTN",
  cards: "Ah Ac",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9s 7s 3d", acts: "BB check, BTN bet 13, BB call" },
    turn: { card: "6h", acts: "BB check, BTN bet 35, BB raise 110" },
  },
};

const riverBluff: Spot = {
  id: "depth.deep-river-bluff",
  stack: 600,
  hero: "BTN",
  cards: "7d 6d",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Calls turns without thinking about it. Has folded top pair to a big river bet more than once, and showed it.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 8s 3d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};
const riverStranger = vary(riverBluff, {
  id: "depth.deep-river-stranger",
  villains: { BB: { tendencies: [], notes: undefined } },
});
const riverBluffShort = vary(riverBluff, { id: "depth.short-river-bluff", stack: 120 });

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
  stack: 600,
  hero: "BB",
  cards: "Kd Tc",
  villains: { CO: { type: "reg" } },
  line: { pre: "CO raise 10, BTN fold, SB fold" },
};

const fives: Spot = {
  id: "depth.55-deep-set",
  stack: 600,
  hero: "BTN",
  cards: "5s 5h",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Th 9h 5d", acts: "BB check" } },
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
      title: "Four outs and six hundred dollars",
      table: { spot: gutshot },
      blocks: [
        {
          kind: "text",
          text: "Late in the evening, two people have run it up and you're both sitting on $600. You raise [Ks Ts] on the button, the big blind calls, and the flop gives you a {gutshot}: any queen is a straight, and the best one there is. You bet $10. They check-raise to $34.\n\nYou remember this rec. An hour ago they raised a flop with two pair, a straight came in, and they paid the river off anyway. $170, with a shrug.",
        },
        {
          kind: "question",
          question: {
            id: "first-look",
            think: "choose",
            concepts: ["implied-odds", "deep"],
            kind: "act",
            prompt: "It's $24 more. The pot's $65 and they have $556 behind.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "You won't go broke folding a gutshot, and against somebody who hadn't shown you they pay, it's the right play.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're a long way behind and you have the button, the best draw of its kind, and $556 to aim at in front of somebody who's paid this off before.",
              },
              {
                id: "raise",
                act: "raise",
                to: 100,
                verdict: "wrong",
                why: "Two pair and sets are what raises here, and neither of them folds on the flop.",
              },
            ],
            explain:
              "This isn't a call because of the $65. On the pot alone it's a bad one: you need 27% and you'll hit the turn 9% of the time. It's a call because of what's behind the pot. Let's see how much that has to be.",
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
          title: "Calling $24 to see one card",
          lines: [
            { say: "Four queens in the 47 cards you can't see", sum: "4 / 47", is: 8.5, unit: "%" },
            { say: "Misses for each hit", sum: "43 / 4", is: 10.75, unit: ":1" },
            { say: "So each queen has to win back", sum: "24 * 10.75", is: 258, unit: "$" },
            { say: "There's this much in the pot already", sum: "65", is: 65, unit: "$" },
            { say: "The rest has to come later", sum: "258 - 65", is: 193, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "$193 more, on average, every time the queen lands. They have $556. Say you get $70 on the turn and $170 on the river, which is what this one paid last time. That's $240. You need the spare, because the queen isn't always the end of it: jack-nine can still fill up on the river, and a set does it more often.\n\nSo it's a thin call, and it's a call on this *person*. If you'd just met them, fold.\n\nNow the same hand on an ordinary night, $200 each. After the raise they'd have $156 left. You need $193. They could hand you every chip in front of them, on every queen, and you'd still have lost money.",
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
          text: "That's money you win by hitting. Depth does something else, too. When somebody bets $25 with $25 behind, you're being asked for $50. When they bet $25 with $550 behind, you're being asked a longer question: *are you ready for $80, and then $250?*\n\nSo a deep bet leans on you with money that hasn't been bet. Whoever can make that threat gains. Whoever has to sit there wondering loses.",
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
          text: "One question sorts deep hands faster than anything: **if a whole stack went in right now, would I be glad?**\n\n$600 each. You bet twice with [9s 8s], the flush got there on the turn, and the rec check-raised you to $100. There's another $478 behind that.",
        },
        {
          kind: "question",
          question: {
            id: "flush-raised",
            think: "choose",
            concepts: ["reverse-implied-odds", "nuts", "deep"],
            kind: "act",
            prompt: "You have a flush. It's $70 to call, with $175 in the middle.",
            hint: "Which hands call if you put it all in?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Right against somebody who only ever raises a flush here. This one raised two pair an hour ago, on a card just like that.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 29% and it's close to an even split. You have the button, and the next $478 hasn't gone anywhere.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "Bigger flushes call at once. A set might, with ten outs. The two pair you were beating says goodnight.",
              },
            ],
            explain:
              "Count it. Thirteen of the flushes a loose big blind can have here beat a nine, and three don't. Sets, two pair and five-three make up another twenty or so, and this person raises some of them. So you're about even with the raise. Now put the $478 in: all thirteen better flushes call, and most of the rest goes home. About even against the raise, buried by the call. Winning small and losing big with a hand that *got there* has a name: {reverse-implied-odds}.",
          },
        },
        {
          kind: "text",
          text: "With [As 8s] in the same seat the answer's a raise, and you'd be thrilled about every dollar. With [9s 8s] and only $120 to start, get it in too: at that depth top pair with a big spade is in there with you.\n\nSo “do I have a flush?” is the $120 question. The $600 question is **which flush?**",
        },
      ],
    },
    {
      id: "top-pair",
      title: "Top pair at four stacks",
      blocks: [
        {
          kind: "text",
          text: "Here's the run to keep. One hand, one board, one opponent: a rec who called your $15 on the flop and pays off with nearly any queen. Only the stacks move.",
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
                  "$80 each to start. You bet the flop, the rec called, and checks the turn. $51 in the middle, $55 left.",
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
                    why: "Most of the way there. $30 behind is an odd little leftover.",
                  },
                  {
                    id: "all-in",
                    act: "allin",
                    verdict: "best",
                    why: "The pot, once. Queens and eights call, and the draws pay for their card.",
                  },
                ],
                explain:
                  "One bet left, a hand that's ahead, and somebody who calls. There's nothing to plan.",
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
                      why: "It leaves $135 into $131 on the river. This one pays off with nearly any queen.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "$175 into $51 folds the eights and the worse queens. Two bets get the same money in, with company.",
                    },
                  ],
                  explain:
                    "$40 now, and the last $135 on a quiet river is about the size of the pot. A big bet, and one you've seen this person's queens call. So at 100 blinds top pair can still play for the lot against them. It just takes two bets.",
                },
                shift:
                  "Same hands paying you, for the same reasons. It takes two bets instead of one.",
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
                  concepts: ["value-target", "deep"],
                  kind: "choice",
                  prompt:
                    "You bet $40 again and they call again. Say the river's a harmless deuce: $131 in the middle, $435 behind. How much of it are you putting in?",
                  options: [
                    {
                      id: "one-more",
                      label: "One more bet, somewhere from half the pot to all of it",
                      verdict: "best",
                      why: "$75 gets more calls, $135 gets fewer, and it comes to about the same. That's what a worse queen has in it.",
                    },
                    {
                      id: "rest",
                      label: "The $435. It was right at $200 to put in the rest",
                      verdict: "wrong",
                      why: "At $200 “the rest” was $135. When a rec calls $435 here, you lose more often than you win.",
                    },
                    {
                      id: "check",
                      label: "None. One pair is nervous this deep",
                      verdict: "wrong",
                      why: "They've called twice with queens and eights and they'll call again. Collect.",
                    },
                  ],
                  explain:
                    "The turn bet is the same $40, for the same people, and so is the river bet. At $200 you could put in $135 because their queen had about $135 in it. It still does. What's different is the other $300, and no queen is calling that.",
                },
                shift:
                  "Nothing changed about what they'll pay. At $200 their limit and their stack were nearly the same number, so you could aim at the stack.",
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
                  prompt: "Same turn, same check. What do you do differently from the $500 game?",
                  options: [
                    {
                      id: "bigger",
                      label: "Bet more on each street, there's more to win",
                      verdict: "wrong",
                      why: "More to win from whom? The same rec has the same queen-ten.",
                    },
                    {
                      id: "same",
                      label: "Nothing. $40, one more on the river, stop",
                      verdict: "best",
                      why: "The $700 you both added was never going to go in with one pair.",
                    },
                    {
                      id: "check",
                      label: "Check, it's too deep to bet one pair",
                      verdict: "wrong",
                      why: "You still beat most of what called the flop. Being deep doesn't make a $40 bet dangerous.",
                    },
                  ],
                  explain:
                    "Once the stack is bigger than the hand is worth, another $700 changes nothing about what the hand wants. It only makes the mistake bigger. The one thing to watch is a raise: with this much behind, a rec who suddenly wants more has you beat.",
                },
                shift:
                  "The number more than doubled and the play didn't move. Top pair was finished growing at about 100 blinds.",
              },
            ],
            lesson:
              "One pair is worth a certain amount of money against a certain person. When the stack is less than that, get it in. When it's more, stop where the hand stops.",
          },
        },
      ],
    },
    {
      id: "worth",
      title: "What one pair is worth",
      table: { spot: aceQueen500 },
      blocks: [
        {
          kind: "text",
          text: "Count that river properly. You bet $40, they called, the deuce came. They've got one of about 32 worse queens, king-queen down to queen-nine, or one of 17 two pairs and sets. Every one of those pays $75. As the bet grows, the queens drop out from the bottom. The other 17 don't.",
        },
        {
          kind: "compare",
          head: ["River bet", "Worse calls", "Better calls", "Each call is worth"],
          rows: [
            ["$75", "32", "17", "$23"],
            ["$135", "24", "17", "$23"],
            ["$435", "8", "17", "Minus $157"],
          ],
          note: "Say queen-nine gives up at $135, and at $435 only king-queen is that stubborn.",
        },
        {
          kind: "text",
          text: "Look for your stack in that table. It isn't there. How many worse queens call depends on what you *bet*, and it's the same queens whether you've got $435 behind or $1,135. With $200 stacks the last bet happened to be $135, so putting it all in was right, and it's easy to come away thinking it was right because it was all in.\n\nThe bottom row is what it costs to feel obliged to use the rest. That's most of what people mean when they say deep poker is dangerous. The hand didn't get worse. They stopped noticing where it ended.",
        },
      ],
    },
    {
      id: "river",
      title: "Can you make a king fold?",
      table: { spot: riverStranger },
      blocks: [
        {
          kind: "text",
          text: "If one pair is nervous when you have it, it's nervous when they have it. This is the part of deep poker that pays.\n\nYou had seven-six on [Ks 8s 3d], picked up a straight draw on the five, and missed. The rec has called twice. People call $35 on a turn without much thought, because there's a card to come. On the river there isn't one, and the number has a hundred in it.",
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
                  does: "Calls $60. $175 is the question",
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
          note: "About 125 combos, counted from the hands a loose big blind calls with twice. The kings are the big group, so it comes down to them.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "king-fold",
            title: "Seven-high, and $543 behind",
            start: {
              table: { spot: riverStranger },
              question: {
                id: "bluff",
                think: "choose",
                concepts: ["fold-equity", "break-even"],
                kind: "act",
                prompt:
                  "They check. $115 in the middle, $543 behind. You've played with this rec for an hour and never seen them face a big river bet.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Seven-high wins nothing at showdown, so you're giving up. You lose a couple of dollars against the small bet, and no sleep.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "best",
                    why: "The kings call $60 the way they called $35. The eights and the missed spades go. That's 38%, and $60 needs 34.",
                  },
                  {
                    id: "big",
                    act: "bet",
                    size: 1.5,
                    verdict: "wrong",
                    why: "It has to work 60% of the time, so half the kings have to go as well. Most people at our table pay with top pair more than they should.",
                  },
                  {
                    id: "all-in",
                    act: "allin",
                    verdict: "wrong",
                    why: "$543 to win $115. If they do have two pair, that's your evening.",
                  },
                ],
                explain:
                  "$60 never asks a king to fold. It only collects from hands that had given up anyway, and makes about $6 on average doing it. A small profit, honestly come by. The big bet collects from the same hands, then needs half the kings to go too just to break even. You've got no reason to think they will.",
              },
            },
            twists: [
              {
                id: "folds-kings",
                changes: "player",
                from: "start",
                say: "Same river. But this rec's a regular in your game, and you've seen them fold top pair to a big river bet more than once. They show it, looking for sympathy.",
                table: { spot: riverBluff },
                question: {
                  id: "folds-kings",
                  think: "choose",
                  concepts: ["fold-equity", "overbet"],
                  kind: "act",
                  prompt: "Still $115 in the middle, still $543 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You've got seven-high and a person who folds kings. They won't all come this well labelled.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "It still makes its $6. It just isn't the number they fold a king to.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "best",
                      why: "Now the kings are in play. If two thirds of them go, $175 works about two times in three, and it needs 60%.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "It folds a few more kings than $175 does and risks another $368 to do it.",
                    },
                  ],
                  explain:
                    "The eights and missed spades are still 38%, and they still go for any price. The other 22% has to come from kings, which is half of them. From a stranger that's a hope. From somebody who's shown you the fold, it's what they do.\n\nAnd you can only ask with money behind. Start this hand with $120 and there's $63 left for a $115 pot. A king calls that before you've finished putting it in.",
                },
                shift:
                  "Their cards are the same and so is the story you're telling. You found out who's listening, and the bet got three times bigger.",
              },
            ],
            lesson:
              "A small river bluff takes the pot from hands that had quit. A big one takes it from top pair, and for that you need a deep stack and a person you've seen do it.",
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
                  "$24 to call with $556 behind. What has to be true for the call to be right?",
                options: [
                  {
                    id: "price",
                    label: "The pot has to be giving you the price by itself",
                    verdict: "wrong",
                    why: "It isn't, and it won't be for a gutshot facing any real raise.",
                  },
                  {
                    id: "paid",
                    label: "A queen has to win you a good part of the $556",
                    verdict: "best",
                    why: "About $193 of it on average.",
                  },
                  {
                    id: "fold",
                    label: "They have to fold the turn when you miss",
                    verdict: "wrong",
                    why: "Nice when it happens. The hands they raise aren't the ones they fold.",
                  },
                ],
                explain:
                  "Best draw, last to act, big money, somebody who pays. Take one away and look again.",
              },
            },
            twists: [
              {
                id: "ordinary-night",
                changes: "depth",
                from: "start",
                say: "$200 each. After their raise they have $156.",
                table: { spot: gutshot200 },
                question: {
                  id: "gutshot-two-hundred",
                  think: "choose",
                  concepts: ["implied-odds", "effective-stack"],
                  kind: "act",
                  prompt: "Still $24 to call, still $65 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You need $193 and there's $156 in the shop.",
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
                      why: "Two pair calls $156 before you've let go of the chips.",
                    },
                  ],
                  explain:
                    "Nothing on the felt is different. The part that made it a call was never on the felt.",
                },
                shift:
                  "Your odds of hitting are the same and so is the pot. The prize got cut by nearly three quarters.",
              },
              {
                id: "first",
                changes: "position",
                from: "start",
                say: "$600 again. You're in the big blind and it's the button who raised.",
                table: { spot: gutshotFirst },
                question: {
                  id: "first",
                  think: "choose",
                  concepts: ["out-of-position", "implied-odds"],
                  kind: "act",
                  prompt: "Same $24, same $556, and you act first from now on.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "When the queen comes you have to guess: check and hope, or bet and warn them. $193 gets hard to find.",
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
                      to: 100,
                      verdict: "wrong",
                      why: "Two pair again, and now you're out of position with king-high and $490 behind.",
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
                say: "Back on the button with $600. Your gutshot is [8s 7s] now.",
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
                      to: 100,
                      verdict: "wrong",
                      why: "Eight-high, against somebody who's just said they like their hand.",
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
    "Some people shrug and call the turn, then fold top pair to a big river. You need depth to ask them, and you need to have seen them do it.",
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
                  why: "$12 to play for $500, last to act after the flop, against somebody who pays people off.",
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
          prompt: "The flush came in and they check-raise to $100. $478 behind.",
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
              to: 260,
              verdict: "best",
              why: "Smaller flushes and sets have to make a big mistake now. It leaves a pot-size-or-less river.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "fine",
              why: "The other flushes may still call. Sets find it easier to fold $478 than $160.",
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
            "Same board, a smaller game: you both started with $120. They've put in all $98 they had left, over your $30.",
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
              verdict: "best",
              why: "$68 to play for $241 is 28%, and you've got a good deal more than that.",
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
          prompt: "$75 to call, $192 in the middle, and $467 still behind them.",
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
              why: "You need 28% and the river bet hasn't even arrived.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "“But I have aces” is not a reason they'll find persuasive.",
            },
          ],
          explain:
            "Aces were the best hand before the flop. They're one pair now. With $100 left instead, a rec might do this with tens or king-nine as well, and you'd shrug and call. At $577 they don't.",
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
            "$21 in the middle, $590 behind each of you, and you've flopped a set on ten-nine-five with two hearts.",
          from: 0.25,
          to: 2,
          bands: [
            {
              upTo: 0.55,
              verdict: "wrong",
              why: "At this rate you'll finish the river with $500 still in front of you, and half the deck kills the action.",
            },
            {
              upTo: 0.8,
              verdict: "fine",
              why: "Called by everything. You'll need big turn and river bets to catch up.",
            },
            {
              upTo: 1.3,
              verdict: "best",
              why: "Tens, draws and overpairs all call around the pot, and three bets like that move about $270.",
            },
            {
              upTo: 2,
              verdict: "fine",
              why: "Some recs call this just the same with a ten or a draw. If yours does, better still.",
            },
          ],
          explain:
            "28 pots behind. Three pot-size bets only add up to 13 pots, so you can't get it all in politely, and you can't start late. It's also a board where a heart, an eight or a queen shuts the shop. Deep and moving: bet early, bet big.",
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
            "You sat down with $120 this time. You missed with seven-high, there's $115 in the middle and $63 behind. If you shove, how often does it have to work?",
          answer: 35,
          within: 3,
          unit: "%",
          explain: "$63 ÷ ($63 + $115) = 35%.",
        },
        {
          id: "move",
          think: "predict",
          concepts: ["fold-equity", "effective-stack"],
          kind: "choice",
          prompt:
            "It's the person who's shown you top pair on the way to the muck. What does your $63 fold?",
          options: [
            {
              id: "busted",
              label: "Missed spades and a good share of the eights",
              verdict: "best",
              why: "That's around a third of what they have, which is about what you needed. No better than a coin toss of a bluff.",
            },
            {
              id: "kings",
              label: "Kings too. They've shown they can fold one",
              verdict: "wrong",
              why: "To big ones. This is $63 with $115 lying there.",
            },
            {
              id: "nobody",
              label: "Nobody. Nobody folds for $63",
              verdict: "wrong",
              why: "The spades that missed do. They can't beat anything.",
            },
          ],
          explain:
            "The read is real, and it's a read about **big** bets. You haven't got one to make. Without the kings, the shove works about as often as it needs to, so shoving and checking come out nearly the same. With $600 you had a bluff worth making.",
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
          prompt: "$600 each. A solid reg makes it $10 from the cutoff. $8 more to you.",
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
              verdict: "fine",
              why: "The price is good: you need 38% and you have about 46% if you could see all five cards. You won't. With $100 each I'd call.",
            },
            {
              id: "raise",
              act: "raise",
              to: 40,
              verdict: "wrong",
              why: "Now you're deep, out of position, in a big pot, with king-ten.",
            },
          ],
          explain:
            "It's close, and depth is what tips it. Extra money helps hands that make the best straight or flush. This one mostly makes a pair of kings and wonders whose is better, first to act, with $590 behind. The deeper you are, the more of that 46% you'll never see. Against a loose player, or at $100 each, it's a fine call.",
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

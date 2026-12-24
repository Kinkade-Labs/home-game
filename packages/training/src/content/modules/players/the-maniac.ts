import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Against the maniac bot: folds about 69% to a raise to $60 on K-8-3, about 38% to $75 on J-9-8 with hearts. */
export const tensDown: Spot = {
  id: "players.maniac-top-pair",
  stack: 300,
  hero: "BB",
  cards: "Qs Ts",
  villains: {
    CO: {
      type: "maniac",
      tendencies: ["barrels-too-much"],
      notes:
        "Has raised ten of the last twenty-five hands. Called down twice, after three bets each time: jack-high, and ace-five with no pair.",
    },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Th 7c 2d", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "4s", acts: "BB check, CO bet 45, BB call" },
    river: { card: "9h", acts: "BB check, CO bet 110" },
  },
};
const thinBettor = vary(tensDown, {
  id: "players.maniac-or-thin",
  villains: {
    CO: {
      type: "reg",
      notes: "Bets a lot of rivers. Four shown so far: ace-ten, kings, a set, ace-ten. No bluffs.",
    },
  },
});
const heartsRiver = vary(tensDown, {
  id: "players.maniac-heart-river",
  line: {
    flop: { cards: "Th 7h 2d", acts: "BB check, CO bet 18, BB call" },
  },
});

/** A set on a dry board: a raise folds what you want betting. */
export const dryEights: Spot = {
  id: "players.maniac-dry-set",
  stack: 300,
  hero: "BB",
  cards: "8c 8d",
  villains: {
    BTN: {
      type: "maniac",
      notes:
        "Bets every flop that's checked to them, and most turns. Raised on the flop three times tonight, and folded all three.",
    },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Kd 8s 3h", acts: "BB check, BTN bet 18" },
  },
};
const wetNines = vary(dryEights, {
  id: "players.maniac-wet-set",
  cards: "9c 9d",
  line: { flop: { cards: "Jh 9h 8s", acts: "BB check, BTN bet 20" } },
});
const dryQueenHigh = vary(dryEights, {
  id: "players.maniac-dry-queen-high",
  cards: "Qh Jd",
  villains: {
    BTN: {
      notes:
        "Bets every flop that's checked to them. Raised twice on the flop tonight, and came back over the top both times, once with ace-high.",
    },
  },
});

const secondPairTurn: Spot = {
  id: "players.maniac-second-pair",
  stack: 300,
  hero: "BB",
  cards: "Ah 9h",
  villains: {
    CO: {
      type: "maniac",
      notes: "Two bluffs shown when called tonight. Also aces, once, bet exactly the same.",
    },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Qd 9s 4c", acts: "BB check, CO bet 16, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 40" },
  },
};
const secondPairRec = vary(secondPairTurn, {
  id: "players.rec-second-barrel",
  villains: {
    CO: {
      type: "rec",
      notes: "Calls a lot. The second bet has been a good hand each time you've seen it.",
    },
  },
});
const secondPairKingRiver = vary(secondPairTurn, {
  id: "players.maniac-king-river",
  line: {
    turn: { card: "2h", acts: "BB check, CO bet 40, BB call" },
    river: { card: "Kd", acts: "BB check, CO bet 100" },
  },
});

const riverJam: Spot = {
  id: "players.maniac-river-raise",
  stack: 300,
  hero: "BTN",
  cards: "As Jd",
  villains: {
    BB: { type: "maniac", notes: "Raises flops for fun. You haven't seen them raise a river." },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Jc 7h 3d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "6d", acts: "BB check, BTN bet 75, BB allin" },
  },
};

const preflopTens: Spot = {
  id: "players.maniac-preflop",
  stack: 300,
  hero: "BTN",
  cards: "Td Tc",
  villains: {
    CO: {
      type: "maniac",
      notes: "Raised eight of the last twenty. Sizes from $7 to $25, with no pattern you can find.",
    },
  },
  line: { pre: "CO raise 14" },
};
const preflopSuited = vary(preflopTens, { id: "players.maniac-preflop-seven-six", cards: "7s 6s" });

const shortStack: Spot = {
  id: "players.maniac-short",
  stack: 80,
  hero: "BB",
  cards: "As Kc",
  villains: {
    CO: { type: "maniac", notes: "Lost two buy-ins already. Bets whenever it's checked to them." },
  },
  line: {
    pre: "CO raise 10, BB raise 30, CO call",
    flop: { cards: "Kh 9h 5c", acts: "" },
  },
};

export const THE_MANIAC: Lesson = {
  id: "players.the-maniac",
  title: "The one who bets because it's their turn",
  asks: "They raise everything. Do I fight back?",
  summary: "Mostly you let them. Check good hands, call with decent ones, and decide early which.",
  teaches: ["maniac", "giving-rope"],
  steps: [
    {
      id: "set",
      title: "A set, and a very active neighbour",
      table: { spot: dryEights },
      blocks: [
        {
          kind: "text",
          text: "They've raised nearly half the hands since you sat down. This time it's $12 and you call with eights. The flop is [Kd 8s 3h]. You check, and before your hand's off the table they've bet $18.\n\nYou have a set, and somebody who can't stop betting. What now?",
        },
        {
          kind: "question",
          question: {
            id: "set-act",
            think: "choose",
            concepts: ["giving-rope", "set", "maniac"],
            kind: "act",
            prompt: "$43 in the middle, $18 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Three eights!",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "They bet the turn about two times in three from here, mostly with nothing. You don't have to do a thing.",
              },
              {
                id: "raise",
                act: "raise",
                to: 60,
                verdict: "wrong",
                why: "You've seen three raises and three folds. You win $43 and send home everything that was about to bet $45 on the turn.",
              },
            ],
            explain:
              "Their bet is a king or better about one time in four. The rest is small pairs, ace-seven, ten-five, and energy. A raise tells the energy to stop. There's hardly a card in the deck that hurts you, so let them carry on.",
          },
        },
      ],
    },
    {
      id: "what-a-raise-folds",
      title: "What a raise costs you",
      table: { spot: dryEights },
      blocks: [
        {
          kind: "text",
          text: "With most people, a big hand wants to raise: they've bet because they have something, and they'll pay. With a {maniac} the bet itself isn't information. So look at what your raise does to each part of it.",
        },
        {
          kind: "spectrum",
          title: "The maniac's $18 bet on K-8-3",
          rows: [
            {
              label: "You raise",
              parts: [
                {
                  label: "Kings and better",
                  share: 25,
                  tone: "value",
                  does: "Call, or raise again",
                },
                { label: "Small pairs", share: 15, tone: "medium", does: "Mostly fold" },
                { label: "Nothing", share: 60, tone: "air", does: "Fold" },
              ],
            },
            {
              label: "You call",
              parts: [
                { label: "Kings and better", share: 25, tone: "value", does: "Bet again" },
                { label: "Small pairs", share: 15, tone: "medium", does: "Bet or check" },
                {
                  label: "Nothing",
                  share: 60,
                  tone: "air",
                  does: "Bet again, more often than not",
                },
              ],
            },
          ],
          note: "Rough shares. The kings pay you on either road. The other three quarters only pay on one.",
        },
        {
          kind: "text",
          text: "This is {giving-rope|giving rope}. It's the whole answer to “do I fight back?” You do. You just do it by standing still.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Out-raising them",
          text: "It feels like standing up to them. Mostly it's putting in $60 with nothing against somebody who enjoys that more than you do.",
        },
      ],
    },
    {
      id: "when-to-raise",
      title: "When you do raise",
      table: { spot: wetNines },
      blocks: [
        {
          kind: "text",
          text: "Same person, same kind of hand. Now it's [9c 9d] on [Jh 9h 8s] and they bet $20.\n\nHalf the deck changes this board. A heart, a seven, a ten, a queen: any of them can beat you, or scare off the person who was about to pay you.",
        },
        {
          kind: "question",
          question: {
            id: "wet-act",
            think: "choose",
            concepts: ["dynamic", "set", "maniac"],
            kind: "act",
            prompt: "$45 in the middle, $20 to call.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "They'll keep betting. They'll also see a lot of cards cheaply, and you'll hate about twenty of them.",
              },
              {
                id: "raise",
                act: "raise",
                to: 75,
                verdict: "best",
                why: "Here they've got jacks, tens, queens and hearts to go with it, so three times in five they come along and pay.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$288 to win $45. Queen-ten and ten-seven say thank you.",
              },
            ],
            explain:
              "On the king-high board a raise folded about seven in ten. On this one it's under four in ten, because so much of it has a piece. So you're charging draws instead of chasing off nothing.\n\nTwo reasons to raise a maniac: the board's about to move, or the stacks are short enough to finish it now.",
          },
        },
      ],
    },
    {
      id: "pick-early",
      title: "Pick your hands before it hurts",
      table: { spot: tensDown, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "Sets are easy. Most of the time you'll have something like this: [Qs Ts] on [Th 7c 2d], top pair and an ordinary kicker. They bet $18.\n\nYou're going to call. But call *what*? If they do what they usually do, this hand costs $18, then about $45, then about $110. Decide now whether that's fine. On the river, with $110 staring at you, everybody remembers the time they had aces.",
        },
        {
          kind: "question",
          question: {
            id: "call-down-hands",
            think: "choose",
            concepts: ["bluff-catcher", "maniac"],
            kind: "sort",
            prompt:
              "[Th 7c 2d], and $170 or so of bets on the way. Which of these are you taking to the end, if the board stays quiet?",
            buckets: [
              { id: "down", label: "Call down" },
              { id: "once", label: "Call once, then see" },
              { id: "fold", label: "Fold now" },
            ],
            items: [
              { id: "at", label: "[As Tc]", in: "down" },
              { id: "qt", label: "[Qs Ts]", in: "down" },
              {
                id: "88",
                label: "[8h 8c]",
                in: ["down", "once"],
                why: "Beats every bluff. Loses to a few more real hands than a ten does.",
              },
              {
                id: "a7",
                label: "[Ad 7d]",
                in: "once",
                why: "It beats bluffs too. Second pair for the whole $170 is a lot to ask on every runout.",
              },
              {
                id: "qj",
                label: "[Qh Jh]",
                in: "fold",
                why: "You can't beat a bluff with queen-high. They bluff with king-high all the time.",
              },
              {
                id: "a3",
                label: "[Ac 3s]",
                in: "fold",
                why: "Ace-high beats some of it. You'd still be guessing for three streets.",
              },
            ],
            explain:
              "Hands that beat a bluff. Not hands you're holding on to because you're annoyed. The better your pair, the more of their *real* hands you beat as well, and the easier the river gets.",
          },
        },
      ],
    },
    {
      id: "river",
      title: "$110",
      table: { spot: tensDown },
      blocks: [
        {
          kind: "text",
          text: "The [4s], $45. The [9h], $110. Here it is.",
        },
        {
          kind: "math",
          title: "What the call needs",
          lines: [
            { say: "You pay $110 to play for", sum: "151 + 110 + 110", is: 371, unit: "$" },
            { say: "So you need to be good", sum: "110 / 371", is: 30, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "river-call",
            think: "choose",
            concepts: ["bluff-catcher", "maniac", "pot-odds"],
            kind: "act",
            prompt: "Queen-ten. The nine helped jack-eight and eight-six. $110 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Then what did you call the turn for? The hands you were calling against are still in there, and one card finished two of them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're good well over half the time against this person, and you need less than a third.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "The bluffs fold. The straights don't.",
              },
            ],
            explain:
              "Too many of their flop and turn bets had to go somewhere. Ace-five, king-six, five-three: they all got here by betting. You'll be shown the straight now and then, and aces about as often as anyone gets them. That's not a reason to do it differently next time.",
          },
        },
        {
          kind: "text",
          text: "{gto|The balanced answer} is on your side here. If they bet every flop and most turns, and you fold most of the time, that's their entire income. Calling a little more is nearly all of the fix.",
        },
      ],
    },
    {
      id: "before-the-flop",
      title: "Before it all starts",
      blocks: [
        {
          kind: "text",
          text: "Preflop it's the same thinking in another order. Hands that make a good top pair go **up**: ace-jack, king-queen, tens. Re-raise them. You're ahead, and you'd rather play with just the maniac.\n\nHands that need a cheap look go **down**. Seven-six suited wants to pay $5 and see what happens. At this table it costs $14, and then somebody makes it $45.",
        },
        {
          kind: "question",
          question: {
            id: "seat",
            think: "goal",
            concepts: ["position", "maniac"],
            kind: "choice",
            prompt:
              "Two seats are open. One's directly to the maniac's left, the other directly to their right. Which do you take?",
            options: [
              {
                id: "left",
                label: "Their left, so you act after them",
                verdict: "best",
                why: "You see the raise before you've put a chip in, and you can shut the others out by re-raising.",
              },
              {
                id: "right",
                label: "Their right, so you can check to them",
                verdict: "fine",
                why: "Trapping's fun from here, and everyone behind gets trapped too. But you put money in blind to what's coming, every hand.",
              },
              {
                id: "far",
                label: "Neither: stay across the table",
                verdict: "wrong",
                why: "You'd be giving the best seat in the house to somebody else.",
              },
            ],
            explain:
              "Storm first, then you. Anyone who likes the other seat is picturing their good hands. On their left, the *bad* ones are cheaper as well.",
          },
        },
      ],
    },
    {
      id: "one-page",
      title: "The maniac on one page",
      blocks: [
        {
          kind: "text",
          text: "**How you'd know.** Raising a third of the hands or more, from any seat. Three bets, then a hand with no pair in it. The whole table has started limping and waiting.",
        },
        {
          kind: "compare",
          head: ["Street", "What they usually do"],
          rows: [
            ["Before the flop", "Raises a third or more, re-raises light, sizes by feel"],
            ["Flop", "Bets nearly every time it's checked to them. Raises draws"],
            ["Turn", "Keeps firing when other people have stopped"],
            ["River", "Too many bluffs. A river *raise* is still mostly real"],
          ],
        },
        {
          kind: "compare",
          head: ["You", "What changes"],
          rows: [
            [
              "Value bets",
              "Check good hands and let them do it. Bet yourself once they've stopped",
            ],
            ["Size", "Whatever they pick. Raise big on boards that are about to change"],
            ["Bluffs", "Hardly any, unless you've seen this one fold to raises"],
            ["They bet", "Call with good pairs, all the way"],
            ["They raise", "Top pair, good kicker stays in. On the river it goes"],
          ],
        },
        {
          kind: "text",
          text: "**How sure?** Aces twice in one orbit looks just like this, so wait until you've seen the junk. Seen once, call a normal bet lighter. Seen twice or three times, call down and don't flinch when they turn over a real one, because they'll have it sometimes. If they go quiet for half an hour, start again.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Is it really a maniac?",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "queen-ten",
            title: "$18, $45, $110",
            start: {
              table: { spot: tensDown },
              question: {
                id: "start",
                think: "read",
                concepts: ["maniac", "read"],
                kind: "choice",
                prompt:
                  "You called them all the way with [Qs Ts]. Which thing you'd seen did most to make that right?",
                options: [
                  {
                    id: "raises",
                    label: "They've raised ten of the last twenty-five hands",
                    verdict: "fine",
                    why: "It says they come in with a lot. It doesn't say what they do on rivers.",
                  },
                  {
                    id: "junk",
                    label: "Two showdowns tonight: jack-high, and ace-high",
                    verdict: "best",
                    why: "The same line, with nothing in it. That's what you're calling against.",
                  },
                  {
                    id: "fast",
                    label: "They bet without thinking",
                    verdict: "wrong",
                    why: "People also bet a set without thinking.",
                  },
                ],
                explain:
                  "Two showdowns and a lot of raising. That's decent evidence, and at 30% you don't need it to be perfect. Now let's move things around.",
              },
            },
            twists: [
              {
                id: "heart",
                changes: "board",
                from: "start",
                say: "The flop was [Th 7h 2d], so the [9h] on the river puts three hearts out there.",
                table: { spot: heartsRiver },
                question: {
                  id: "heart",
                  think: "choose",
                  concepts: ["scare-card", "maniac"],
                  kind: "act",
                  prompt: "Same $110.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "It's got closer. If they'd been slowing down when draws arrive, this would be right.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "They'd be betting this river if it were a teacup. Hearts are a few of their hands, not most.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "Into a flush card, with a ten.",
                    },
                  ],
                  explain:
                    "Did they bet because the heart came, or because it's the river? This person bets rivers. You're still ahead more often than not, and you only need 30%.",
                },
                shift:
                  "The card looks frightening and did a little damage. Your reason for calling was all the hands with nothing, and those didn't pick up hearts.",
              },
              {
                id: "thin",
                changes: "player",
                from: "start",
                say: "Back to the first board. The person betting is somebody else: bets a lot of rivers, and the four you've seen were ace-ten, kings, a set and ace-ten.",
                table: { spot: thinBettor },
                question: {
                  id: "thin",
                  think: "choose",
                  concepts: ["thin-value", "reg"],
                  kind: "act",
                  prompt: "$18, $45, $110.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Everything they've shown you beats queen-ten. They bet often because they get called often.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "This is how they make their money: people think anyone who bets this much must be at it.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "Kings aren't folding now.",
                    },
                  ],
                  explain:
                    "Both of them bet all the time. One bets a lot of nothing, the other bets one good pair, relentlessly. You can only tell them apart by what gets turned over.",
                },
                shift:
                  "The betting's identical. How *often* somebody bets doesn't tell you what's in it, so wait until you've seen the junk before you call it junk.",
              },
            ],
            lesson: "“Bets a lot” gets you to the question. A showdown gets you the answer.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Let them bet. A raise folds the very hands you wanted to hear from.",
    "Raise when the board's about to change or the stacks are short.",
    "Pick your call-down hands on the flop: ones that beat a bluff. Then don't lose your nerve on the last bet.",
    "Make sure you've seen junk. Somebody who value bets every pair looks just the same until the cards go over.",
  ],
  drills: [
    {
      id: "queen-jack-high",
      table: { spot: dryQueenHigh },
      tags: {
        level: 1,
        players: ["maniac"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "queen-jack-high",
          think: "choose",
          concepts: ["maniac", "bluff-catcher"],
          kind: "act",
          prompt: "[Qh Jd] on [Kd 8s 3h]. You check, they bet $18 like they always do.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They probably have nothing. So do you, and yours is smaller.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "And when they bet $45 on a blank? You'd be calling with queen-high out of stubbornness.",
            },
            {
              id: "raise",
              act: "raise",
              to: 60,
              verdict: "wrong",
              why: "It has to work six times in ten, and this one's been raised twice tonight and hasn't folded yet.",
            },
          ],
          explain:
            "“They're bluffing” isn't enough to call. You need a hand that beats a bluff.\n\nIt isn't enough to raise, either. Some maniacs bet everything and let go the moment somebody raises. If you've watched that happen, $60 to win $43 is a fine bluff. This one fights back, so save the chips for a hand.",
        },
      ],
    },
    {
      id: "second-pair",
      tags: {
        level: 2,
        players: ["maniac"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "second-pair",
        title: "Ace-nine, second barrel",
        start: {
          table: { spot: secondPairTurn },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["bluff-catcher", "maniac"],
            kind: "act",
            prompt: "[Ah 9h] on [Qd 9s 4c 2h]. They bet $16, and now $40 into $57.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Second pair with an ace beats every hand they shouldn't be betting, and that's most of them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're winning about two times in three.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "The bluffs leave and the queens stay.",
              },
            ],
            explain:
              "The people who bluff once are resting by now. This one's getting comfortable.",
          },
        },
        twists: [
          {
            id: "rec",
            changes: "player",
            from: "start",
            say: "The same two bets from a {rec}.",
            table: { spot: secondPairRec },
            question: {
              id: "rec",
              think: "choose",
              concepts: ["rec", "population-read"],
              kind: "act",
              prompt: "$40 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "A second bet from most people is a queen or better. You're good about one time in seven.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd need them to be bluffing twice, and that's the thing they don't do.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.8,
                  verdict: "wrong",
                  why: "They like their hand.",
                },
              ],
              explain:
                "The flop call was fine against both. The turn is where these two people stop looking alike.",
            },
            shift:
              "Your hand beats a bluff either way. Only one of them has bluffs left on the turn.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "start",
            say: "Back to the maniac. You call. The river's the [Kd], and they bet $100 into $137.",
            table: { spot: secondPairKingRiver },
            question: {
              id: "river",
              think: "choose",
              concepts: ["bluff-catcher", "scare-card"],
              kind: "act",
              prompt: "Third bet. Third pair, now.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Some of their king-highs just became kings. It's the kind of river where giving up is allowed.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "It's closer than the turn. You're good about four times in ten and you need three.",
                },
                { id: "raise", act: "allin", verdict: "wrong", why: "No." },
              ],
              explain:
                "The king costs you something: it was in a lot of their nothing. There's still enough nothing.",
            },
            shift:
              "This card did hit them, unlike a deuce. You went from comfortable to close, and close at this price is a call.",
          },
        ],
        lesson:
          "Ask on each street whether *this* person still has bluffs. For the rec the answer changes on the turn. For the maniac it takes a bad river to even make it close.",
      },
    },
    {
      id: "river-raise",
      table: { spot: riverJam },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-changed",
          think: "read",
          concepts: ["maniac", "node", "line"],
          kind: "choice",
          prompt:
            "You bet all three streets with ace-jack. They called, called, and now they've moved in for $158 more on [Jc 7h 3d 5s 6d]. What's odd about it?",
          options: [
            {
              id: "nothing",
              label: "Nothing: they put money in all the time",
              verdict: "wrong",
              why: "They *bet* all the time. Tonight they've called you twice in one hand.",
            },
            {
              id: "calls",
              label: "The quiet part: they had two chances to raise and passed",
              verdict: "best",
              why: "A bluff from them usually starts on the flop. This one waited for a card.",
            },
            {
              id: "size",
              label: "The size: it's too big to be real",
              verdict: "wrong",
              why: "It's what was left.",
            },
          ],
          explain:
            "A call from a maniac is stranger than a bet. Then the six came and they woke up. Nine-eight just got there, and so did every hand with a four in it.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["maniac", "node"],
          kind: "act",
          prompt: "$158 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 26%. A river raise is mostly the goods, even here.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“But it's *them*” is about their bets. You haven't seen a river raise.",
            },
          ],
          explain:
            "All evening you've been right to call. It's hard to put a hand down to this person, so it's worth practising. Wide bets, much narrower river raises.",
        },
      ],
    },
    {
      id: "tens",
      table: { spot: preflopTens },
      tags: { level: 1, players: ["maniac"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "tens",
          think: "choose",
          concepts: ["3-bet", "linear", "maniac"],
          kind: "act",
          prompt: "They make it $14. You're on the button with [Td Tc].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're about 70% against what they raise.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Good hand, good seat, and the blinds get to join in.",
            },
            {
              id: "raise",
              act: "raise",
              to: 45,
              verdict: "best",
              why: "Worse pairs and king-jack come along, everyone else goes, and you're ahead with position.",
            },
          ],
          explain:
            "Against a tight raiser, tens are a call you're a bit nervous about. Against this raiser they're one of the best hands at the table.",
        },
      ],
    },
    {
      id: "seven-six",
      table: { spot: preflopSuited },
      tags: { level: 2, players: ["maniac"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "seven-six",
          think: "choose",
          concepts: ["suited-connector", "implied-odds", "maniac"],
          kind: "act",
          prompt: "Same raise, but you've got [7s 6s].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Perfectly good. It costs nearly three times what this hand wants to pay.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Deep enough and on the button. Just don't plan on taking it away from them later.",
            },
            {
              id: "raise",
              act: "raise",
              to: 45,
              verdict: "wrong",
              why: "They don't fold as much as you'd need, and then you're playing a big pot with seven-high against somebody who loves big pots.",
            },
          ],
          explain:
            "It's close, and it leans to calling only because you're last to act and there's $300 each. From the blinds, or with $120 in front of you, let it go.",
        },
      ],
    },
    {
      id: "short",
      table: { spot: shortStack },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        depth: "short",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "short",
          think: "choose",
          concepts: ["spr", "giving-rope", "maniac"],
          kind: "act",
          prompt:
            "You re-raised with [As Kc] and they called. [Kh 9h 5c]. $61 in the middle and $50 left each. You're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "The money's going in. They bet about three times in four when checked to, and then the queen-tens have paid too.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Pairs and draws call. Some of the nothing goes home early.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Gets it in against the pairs and charges the hearts. Folds a third of what they've got.",
            },
          ],
          explain:
            "Less than a pot-size bet left and top pair, top kicker. You're never folding, so the only question is who pushes it in. Against somebody who only calls, bet. Against somebody who bets for you, check.",
        },
      ],
    },
    {
      id: "whos-behind",
      tags: { level: 3, players: ["maniac"], multiway: true },
      questions: [
        {
          id: "whos-behind",
          think: "predict",
          concepts: ["multiway", "giving-rope"],
          kind: "choice",
          prompt:
            "You flop top two pair on a board with a flush draw. The maniac's on your left and will bet if you check. A station and a rec are behind the maniac. What's the best thing about checking?",
          options: [
            {
              id: "hide",
              label: "Nobody will suspect you",
              verdict: "wrong",
              why: "The station and the rec suspect nothing at any time.",
            },
            {
              id: "sandwich",
              label: "They bet, the other two call it, and then you raise all three",
              verdict: "best",
              why: "The trap catches everybody who walked in after the maniac.",
            },
            {
              id: "cheap",
              label: "You keep the pot small in case the flush gets there",
              verdict: "wrong",
              why: "It won't be small. And if you're worried about the flush, that's a reason to raise when it comes back.",
            },
            {
              id: "see",
              label: "You find out who's got something",
              verdict: "fine",
              why: "You do, and it's useful. It isn't where the money comes from.",
            },
          ],
          explain:
            "When somebody's sure to bet, a check is the start of a raise. The one thing that ruins it is a maniac who takes this moment to check.",
        },
      ],
    },
    {
      id: "gone-quiet",
      tags: { level: 2, players: ["maniac"] },
      questions: [
        {
          id: "gone-quiet",
          think: "read",
          concepts: ["maniac", "tilt", "read"],
          kind: "choice",
          prompt:
            "The maniac's lost $500 and has folded for forty minutes. Now they raise, bet the flop and bet the turn. How do you treat it?",
          options: [
            {
              id: "same",
              label: "The same as at nine o'clock: they're a maniac",
              verdict: "wrong",
              why: "The person who did that stopped forty minutes ago.",
            },
            {
              id: "tight",
              label: "More seriously: they've been waiting for a hand",
              verdict: "best",
              why: "Folding for forty minutes and then betting twice is what a tight player looks like.",
            },
            {
              id: "steam",
              label: "Less seriously: they're chasing their losses",
              verdict: "wrong",
              why: "Somebody chasing doesn't fold for forty minutes.",
            },
          ],
          explain:
            "People change during an evening. The next big bet from somebody who's gone quiet belongs to a different player who happens to be in the same chair.",
        },
      ],
    },
    {
      id: "say-the-plan",
      table: { spot: tensDown, at: { street: "flop", acts: 2 } },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say-the-plan",
          think: "choose",
          concepts: ["maniac", "bluff-catcher"],
          kind: "say",
          prompt:
            "[Qs Ts] on [Th 7c 2d]. They bet $18. Say the plan for all three streets before you call.",
          model:
            "I call, and I call again on most turns, because top pair beats their bluffs and they'll keep firing. I'm ready to put in about $170. A quiet river, I call. If an ace or a king comes and they bet big, it's closer. If they raise me after I've bet, or they suddenly check twice and then go big, I believe it. I don't raise, unless a card comes that makes me want to charge draws.",
          points: [
            "You know roughly what the whole hand costs",
            "You said why this hand is good enough: it beats a bluff",
            "You named a river that would worry you",
            "You're not raising and folding out the nothing",
          ],
          explain: "It's easier to be brave for $170 when you agreed to it at $18.",
        },
      ],
    },
  ],
};

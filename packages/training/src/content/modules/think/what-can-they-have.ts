import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { aceTen, aceTenNit, aceTenRaised, aceTenStation } from "./spots";

const aceKingDry: Spot = {
  id: "think.ak-count",
  hero: "CO",
  cards: "Ad Kc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 9s 4d", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "7c", acts: "BB check" },
  },
};

const jacksOver: Spot = {
  id: "think.jj-scared",
  hero: "BTN",
  cards: "Jc Jd",
  villains: {
    BB: { type: "rec", notes: "Raised a set the moment they flopped it, about an hour ago." },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Td 6s 2h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "4d", acts: "BB bet 30" },
  },
};

const aceQueenStation: Spot = {
  id: "think.aq-station-groups",
  hero: "BTN",
  cards: "Ac Qd",
  villains: { BB: { type: "station", notes: "Three hours, no raises, very few folds." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 9h 5c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

const nitReraise: Spot = {
  id: "think.aj-nit-reraise",
  hero: "CO",
  cards: "Ad Js",
  villains: { SB: { type: "nit", notes: "First re-raise of the night. It's ten o'clock." } },
  line: { pre: "CO raise 10, SB raise 38" },
};

const eightsBehind: Spot = {
  id: "think.88-under-king",
  hero: "BTN",
  cards: "8h 8c",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bets good hands straight away. Slows down when they stop liking it.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Ks 7d 2c", acts: "HJ bet 12, BTN call" },
    turn: { card: "5h", acts: "HJ check, BTN check" },
    river: { card: "3s", acts: "HJ check" },
  },
};

const heartRiver: Spot = {
  id: "think.ak-third-heart",
  hero: "CO",
  cards: "Ad Kd",
  stack: 300,
  villains: {
    BB: { type: "station", notes: "Calls and calls. Bets when it's a monster and not otherwise." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 4s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, CO bet 35, BB call" },
    river: { card: "6h", acts: "BB check" },
  },
};

const sayBoard: Spot = {
  id: "think.say-their-hands",
  hero: "BTN",
  cards: "7h 7s",
  villains: { UTG: { type: "rec", notes: "Limps, then calls raises. Raises when they like it." } },
  line: {
    pre: "UTG call, BTN raise 12, UTG call",
    flop: { cards: "Ac Td 4h", acts: "UTG check, BTN check" },
    turn: { card: "6s", acts: "UTG bet 10" },
  },
};

const HEARTS =
  "AhQh, AhJh, Ah9h, Ah7h, Ah6h, Ah5h, Ah3h, Ah2h, KhQh, KhJh, Kh9h, Kh7h, Kh6h, Kh5h, QhJh, Qh9h, Qh7h, Jh7h, 9h6h, 7h6h, 7h5h, 6h5h, 5h3h";

export const WHAT_CAN_THEY_HAVE: Lesson = {
  id: "think.what-can-they-have",
  title: "All of it, not the one you're scared of",
  asks: "What can they have?",
  summary: "Build the whole list, keep it in groups, and know which group is biggest.",
  teaches: ["combo", "read"],
  steps: [
    {
      id: "cover-your-cards",
      title: "Put your thumb over your cards",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "text",
          text: "Really, cover them. They're not what we're looking at.\n\nThe {rec} in the big blind called $10 before the flop, $12 on the flop and $30 on the turn. Now they've checked a third time. That's four things they've told you, and nobody's asked you to pay for any of it.",
        },
        {
          kind: "question",
          question: {
            id: "which-read",
            think: "read",
            concepts: ["range", "read"],
            kind: "choice",
            prompt: "What have they got?",
            options: [
              {
                id: "set",
                label: "A set. This is how traps look",
                verdict: "wrong",
                why: "It's possible, which is all a fear ever needs to be. It's also a small part of what gets here.",
              },
              {
                id: "king-ten",
                label: "King-ten. I can feel it",
                verdict: "wrong",
                why: "They might. You've picked one hand out of a hundred and fifty, and you'll play as if you'd seen it.",
              },
              {
                id: "anything",
                label: "Honestly, anything. They're a rec",
                verdict: "wrong",
                why: "Anything has folded by now. They paid $30 on the turn, and seven-three didn't.",
              },
              {
                id: "groups",
                label: "Mostly eights and tens, some missed draws, the odd set",
                verdict: "best",
                why: "You can do something with that.",
              },
            ],
            explain:
              "The set is a fear, king-ten's a guess and “anything” is a shrug.\n\nA {read} you can use has **more than one group** in it, says **which group is biggest**, and lets you ask **what each group does next**. Let's build this one from the start.",
          },
        },
      ],
    },
    {
      id: "before-the-flop",
      title: "It starts before the flop",
      table: { spot: aceTen, at: { street: "flop", acts: 0 } },
      blocks: [
        {
          kind: "text",
          text: "You raised, and a rec put in $8 more from the big blind. Ask two things about that. What would they have thrown away? What would they have re-raised?",
        },
        {
          kind: "range",
          title: "A rec calling $10 from the big blind",
          layers: [
            {
              label: "Suited anything",
              range: "A2s-AQs, K2s-KQs, Q5s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s",
              tone: "draw",
            },
            {
              label: "Big and connected cards",
              range: "A2o-AQo, K8o+, Q8o+, J8o+, T8o+, 98o, 87o",
              tone: "medium",
            },
            { label: "Pairs", range: "22-JJ", tone: "value" },
            { label: "Would have re-raised, mostly", range: "QQ+, AK", tone: "gone" },
          ],
          note: "This is from before the flop, and it's not far off half of all hands. A guess, but a fair one until they show you otherwise.",
        },
        {
          kind: "question",
          question: {
            id: "crossed-off",
            think: "read",
            concepts: ["range"],
            kind: "pick",
            prompt: "Which hands did that call cross off, or nearly?",
            options: [
              {
                id: "aces",
                label: "A-A",
                right: true,
                why: "Most people re-raise those. The odd trapper doesn't.",
              },
              {
                id: "ten-nine",
                label: "T-9 offsuit",
                right: false,
                why: "Ten-nine is why they came.",
              },
              {
                id: "nine-four",
                label: "9-4 offsuit",
                right: true,
                why: "Even at $8, that's a fold.",
              },
              { id: "threes", label: "3-3", right: false, why: "A cheap look for a set." },
              {
                id: "ace-four",
                label: "A-4",
                right: false,
                why: "It has an ace in it. In it goes.",
              },
            ],
            explain:
              "A call cuts from both ends. The worst hands folded and the best ones raised, so what's left is a wide middle.",
          },
        },
      ],
    },
    {
      id: "the-flop-bite",
      title: "Then the flop takes a bite",
      table: { spot: aceTen, at: { street: "flop", acts: 3 } },
      blocks: [
        {
          kind: "text",
          text: "[Th 8h 4c]. They check, you bet $12 into $21, they call. Go through what they had and ask what each part does with a $12 bet.",
        },
        {
          kind: "question",
          question: {
            id: "flop-sort",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt:
              "Where did each group go? The numbers are the {combo|combos}: how many ways each can be dealt.",
            buckets: [
              { id: "called", label: "Called" },
              { id: "folded", label: "Folded" },
              { id: "raised", label: "Would've raised" },
            ],
            items: [
              { id: "tens", label: "K-T, Q-T, J-T, T-9", hands: "KT, QT, JT, T9", in: "called" },
              {
                id: "eights",
                label: "Eights with a decent card",
                hands: "A8, K8, Q8, J8, 98, 87",
                in: "called",
              },
              {
                id: "hearts",
                label: "Two hearts",
                hands: HEARTS,
                in: "called",
                why: "The best ones raise now and then. Most just call and hope.",
              },
              {
                id: "straight-draws",
                label: "J-9 and 9-7 suited",
                hands: "J9, 9s7s, 9d7d, 9c7c",
                in: "called",
              },
              {
                id: "missed",
                label: "K-Q, K-J, A-6 with no hearts to speak of",
                hands: "KQo, KJo, A6o",
                in: "folded",
                why: "Some recs peel once with these. Fewer do it twice.",
              },
              {
                id: "big",
                label: "8-8, 4-4 and T-8",
                hands: "88, 44, T8",
                in: "raised",
                why: "They play big hands fast on a board like this, mostly. Keep a few of these in the back of your mind.",
              },
            ],
            explain:
              "Folding took the misses. **Not raising** took most of the monsters, and that's the half people forget. An action tells you about the hands that would have done something else.",
          },
        },
      ],
    },
    {
      id: "the-turn-bite",
      title: "And the turn takes a bigger one",
      table: { spot: aceTen, at: { street: "turn", acts: 3 } },
      blocks: [
        {
          kind: "text",
          text: "The [2d] changes nothing. You bet $30 and they call again.\n\nThirty is real money after twelve. It's a much better question to ask a hand than the flop bet was, so you learn more from the answer.",
        },
        {
          kind: "spectrum",
          title: "The rec's list, one street apart",
          rows: [
            {
              label: "After calling $12",
              parts: [
                { label: "Sets, two pair", share: 2, tone: "value" },
                { label: "Tens", share: 15, tone: "accent" },
                { label: "Eights", share: 32, tone: "medium" },
                { label: "Hearts and good straight draws", share: 23, tone: "draw" },
                { label: "Fours, small pairs, queen-jack", share: 28, tone: "air" },
              ],
            },
            {
              label: "After calling $30 as well",
              parts: [
                { label: "Sets, two pair", share: 3, tone: "value" },
                { label: "Tens", share: 20, tone: "accent" },
                { label: "Eights", share: 38, tone: "medium" },
                { label: "Hearts and good straight draws", share: 26, tone: "draw" },
                { label: "Fours, small pairs, queen-jack", share: 13, tone: "air" },
              ],
            },
          ],
          note: "Rough shares, counted off the list we just built.",
        },
        {
          kind: "question",
          question: {
            id: "who-left",
            think: "read",
            concepts: ["range"],
            kind: "choice",
            prompt: "If they'd folded to the $30, what would they have been holding, most likely?",
            options: [
              {
                id: "hearts",
                label: "Two hearts",
                verdict: "wrong",
                why: "They still have a card to come. Not many people fold a flush draw on the turn at this price.",
              },
              {
                id: "ten",
                label: "A ten with a bad kicker",
                verdict: "wrong",
                why: "Top pair's staying. It's top pair.",
              },
              {
                id: "bits",
                label: "A four, sixes, or queen-jack",
                verdict: "best",
                why: "Good enough for $12, not for $30. That's the group that shrank.",
              },
            ],
            explain:
              "Each bet you make sorts their hands a little finer. By now it's tens, eights and draws, with a sprinkle of everything else. Three groups. That's as much detail as you can use at the table.",
          },
        },
      ],
    },
    {
      id: "count-the-monster",
      title: "“But what about the set?”",
      table: { spot: aceTen, at: { street: "turn", acts: 3 } },
      blocks: [
        {
          kind: "text",
          text: "Somebody at every table folds here “because of the set”. So count it.\n\nA pair in the hole can be dealt six ways, and once one of those cards is on the board there are three. Two different cards can be dealt sixteen ways, fewer when you can see some of them.",
        },
        {
          kind: "math",
          title: "Tens you beat, sets you don't",
          lines: [
            { say: "K-T: four kings, and two tens you can't see", sum: "4 * 2", is: 8 },
            { say: "Same again for Q-T, J-T and T-9", sum: "4 * 8", is: 32 },
            { say: "8-8, 4-4, 2-2: three ways each", sum: "3 * 3", is: 9 },
          ],
        },
        {
          kind: "question",
          question: {
            id: "count-ace-eight",
            think: "read",
            concepts: ["combo"],
            kind: "number",
            prompt:
              "Your turn. You've got one ace, the board has one eight. How many ways can they have A-8?",
            hint: "Aces you can't see, times eights you can't see.",
            answer: 9,
            within: 0,
            unit: "combos",
            explain:
              "Three aces left, three eights left, nine ways. So a single kind of eight is as likely as all the sets put together, before you even remember that the sets mostly would have raised.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The hand you're scared of",
          text: "It's always in there somewhere. That's what makes it scary. When a hand jumps into your head, keep it and ask “**and what else?**” If you can't name a second group, you haven't got a read, you've got a bad feeling.",
        },
      ],
    },
    {
      id: "last-card",
      title: "One more card, one more look",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "text",
          text: "The river's the [6c], and they check. Before you do anything, run the list past that card. Who did it help, who did it finish off, and who doesn't care?",
        },
        {
          kind: "question",
          question: {
            id: "river-sort",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "Now you can uncover [As Ts]. Where does each group stand against it?",
            buckets: [
              { id: "pay", label: "Worse, might call" },
              { id: "gone", label: "Worse, can't call" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              { id: "tens", label: "K-T, Q-T, J-T, T-9", hands: "KT, QT, JT, T9", in: "pay" },
              {
                id: "eights",
                label: "Eights with a decent card",
                hands: "A8, K8, Q8, J8, 98, 87",
                in: "pay",
              },
              {
                id: "hearts",
                label: "Two hearts, no pair",
                hands:
                  "AhQh, AhJh, Ah9h, Ah7h, Ah5h, Ah3h, KhQh, KhJh, Kh9h, Kh7h, Kh5h, QhJh, Qh9h, Qh7h, Jh7h",
                in: "gone",
              },
              { id: "jack-nine", label: "J-9", hands: "J9", in: "gone" },
              {
                id: "straights",
                label: "9-7 and 7-5 suited",
                hands: "97s, 75s",
                in: "beats",
                why: "Six-seven-eight-nine-ten, and four to eight. They were drawing, and this was the card.",
              },
              {
                id: "slow",
                label: "8-8, 6-6, 4-4, 2-2, T-8",
                hands: "88, 66, 44, 22, T8",
                in: "beats",
                why: "Most of the ones that were already there would have raised by now, so count these for less than they look.",
              },
              {
                id: "river-help",
                label: "J-J, and suited 8-6 and T-6",
                hands: "JJ, 86s, T6s",
                in: "beats",
                why: "Jacks were ahead all along. The other two just turned one pair into two.",
              },
            ],
            explain:
              "About a hundred worse pairs against 35 hands that beat you, and a good half of those 35 would usually have raised you before now. The draws split up. Eight combos of them got there. The hearts and J-9 didn't, and they're worth nothing to you: they lose, and they can't pay.",
          },
        },
      ],
    },
    {
      id: "uncover",
      title: "So what's ace-ten worth?",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "text",
          text: "Notice how late your own cards arrived. You've done the whole read without them, and that's why you can trust it: nothing in it was bent to make ace-ten look good or bad.\n\nNow use it.",
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["value-bet", "range"],
            kind: "act",
            prompt: "$105 in the middle, $148 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You'd win, and leave a bet behind that thirty-odd tens and plenty of eights would have paid.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Nearly all the eights call it, which is nice. The tens were good for more.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "Worse tens nearly all call, and a good share of the eights still can't help it.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Closer than it looks, because plenty of recs won't fold a ten. But most of the eights go, and there are twice as many eights.",
              },
            ],
            explain:
              "Ask each group. Tens call. Some of the eights call. Missed draws fold to any bet. Straights and sets raise, and then you let it go.\n\nHow many eights is enough? There are 69 of them. If they'd all pay $35, about 25 have to pay $70 before it's the better bet. That's a bit over one in three, and somebody who hates letting a pair go gets you there. If you'd watched them fold second pair to a real bet, $35 would be the number. If you'd never seen them before, either's a good guess.\n\nTop pair was never the reason. Most of the list is worse than you and a good part of it pays, and that's a reason you could give out loud.",
          },
        },
      ],
    },
    {
      id: "when-calls-are-quiet",
      title: "When a call tells you nothing",
      blocks: [
        {
          kind: "text",
          text: "All of this works by crossing off what would have acted differently. So it only works if the action was a choice.\n\nCompare the rec with a {station}, the friend who calls because calling is what they came to do.",
        },
        {
          kind: "compare",
          head: ["They…", "Rec", "Station"],
          rows: [
            ["call before the flop", "Junk and big pairs go", "Only junk goes"],
            ["call $12", "Misses go", "A few misses go"],
            ["call $30", "Small stuff goes", "Not a lot goes"],
            ["check the river", "Nothing they love", "Nothing they love, probably"],
          ],
          note: "A {nit} is the other way round: they fold so much that each call takes a big bite.",
        },
        {
          kind: "text",
          text: "Somebody who calls with everything has told you nothing by calling. That isn't a problem. Their list stays long and weak, and you play against a long, weak list.\n\nYou're not aiming for the exact hand. Three or four groups, and which one's biggest. A solver keeps track of 1,326 combos. Nobody's asking you to.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same cards, different list",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "at",
            title: "Two calls and three checks",
            start: {
              table: { spot: aceTen },
              question: {
                id: "tens-or-eights",
                think: "predict",
                concepts: ["range"],
                kind: "choice",
                prompt:
                  "The rec's river again, and you bet $70. Which group is really deciding, one hand at a time?",
                options: [
                  {
                    id: "tens",
                    label: "The tens",
                    verdict: "wrong",
                    why: "Top pair calls this. They might sigh first.",
                  },
                  {
                    id: "eights",
                    label: "The eights",
                    verdict: "best",
                    why: "Second pair, a real bet, and nothing left to hope for. Some call, some don't.",
                  },
                  {
                    id: "hearts",
                    label: "The missed hearts",
                    verdict: "wrong",
                    why: "Queen-high isn't calling $70. It isn't calling $7.",
                  },
                ],
                explain:
                  "The eights are the biggest group **and** the one that could go either way, so they decide how much this bet is worth. Now keep the board, and change who's holding them.",
              },
            },
            twists: [
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Same line, same board, but the big blind is a {nit}. Third hand since dinner.",
                table: { spot: aceTenNit },
                question: {
                  id: "nit-list",
                  think: "read",
                  concepts: ["range", "nit"],
                  kind: "choice",
                  prompt: "What happened to the list?",
                  options: [
                    {
                      id: "same",
                      label: "Nothing. Same calls, same checks",
                      verdict: "wrong",
                      why: "Same actions, different person doing them. Eight-seven offsuit never got to the flop here.",
                    },
                    {
                      id: "shrank",
                      label: "The eights and bad tens shrank, the sets didn't",
                      verdict: "best",
                      why: "So the same nine sets are now a real slice.",
                    },
                    {
                      id: "monsters",
                      label: "It's all sets and jacks now",
                      verdict: "wrong",
                      why: "They call twice with A-T and K-T as well. Don't hand them the nuts because they're quiet.",
                    },
                  ],
                  explain:
                    "A nit who calls $30 has something: A-T like yours, K-T, jacks, a set that decided to wait. Your ace-ten went from “way ahead” to “ahead of some, level with some”. The tens you beat don't like paying three times either, so against this person checking the river is fine.",
                },
                shift:
                  "The groups are the same. Their sizes aren't, and the sizes are what you play against.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Now it's a station. Same two calls, same three checks.",
                table: { spot: aceTenStation },
                question: {
                  id: "station-bet",
                  think: "choose",
                  concepts: ["value-bet", "station"],
                  kind: "act",
                  prompt: "$105 in the middle, $148 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They've been trying to pay you since the flop.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "Called by everything. That's the hint.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Tens, eights, fours. If it's a pair, it's a call.",
                    },
                  ],
                  explain:
                    "Their calls told you very little, so the list is still full of eights and fours. It's the weakest of the three lists and it pays the most.",
                },
                shift:
                  "You know least about this hand and you bet the most with it. A long list of weak hands is good news.",
              },
              {
                id: "turn-raise",
                changes: "action",
                from: "start",
                say: "Back to the rec, and back to the turn. You bet $30, and this time they make it $90.",
                table: { spot: aceTenRaised },
                question: {
                  id: "raise-list",
                  think: "read",
                  concepts: ["range"],
                  kind: "choice",
                  prompt: "What's the biggest group now?",
                  options: [
                    {
                      id: "tens",
                      label: "Tens, same as before",
                      verdict: "wrong",
                      why: "K-T was a call a moment ago. It didn't get better.",
                    },
                    {
                      id: "strong",
                      label: "Sets and two pair",
                      verdict: "best",
                      why: "Eights, fours, deuces, ten-eight. Fifteen ways or so, and they all like this raise.",
                    },
                    {
                      id: "draws",
                      label: "Hearts and straight draws",
                      verdict: "wrong",
                      why: "Some. Most recs call with a draw; the ones who raise it exist, and there are fewer of them.",
                    },
                  ],
                  explain:
                    "One action, and the two biggest groups on the list nearly vanished. Folding is fine, and it's closer than it feels: a few of these are big draws. What you can't do is call because you “had them on a ten”.",
                },
                shift:
                  "The person, the board and your hand all stayed put. The read is only ever as good as the last thing they did.",
              },
            ],
            lesson:
              "The person sets how long the list is and how big each group is. What they do next moves hands on and off it. Your ace-ten was the same in all four, and you played it three different ways.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Say it in groups, and say which one's biggest.",
    "Ask what they'd have folded and what they'd have raised. What's left is the read.",
    "Scared of one hand? “And what else?” Then count.",
    "A call from someone who always calls tells you nothing. That's fine.",
  ],
  drills: [
    {
      id: "read-or-guess",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["read"],
          kind: "sort",
          prompt: "Things people say at the table. Which can you play a hand with?",
          buckets: [
            { id: "read", label: "A read" },
            { id: "guess", label: "A guess or a fear" },
          ],
          items: [
            { id: "flush", label: "“He's got the flush.”", in: "guess" },
            {
              id: "nines",
              label: "“Mostly nines, some straight draws, hardly any sets.”",
              in: "read",
            },
            {
              id: "wide",
              label: "“She could have anything.”",
              in: "guess",
              why: "Width without sizes. You can't do anything with it.",
            },
            {
              id: "king",
              label: "“A king about half the time, or hearts that missed.”",
              in: "read",
            },
            { id: "queens", label: "“Queens. I'm telling you, queens.”", in: "guess" },
            {
              id: "small-pairs",
              label: "“Small pairs and big cards. The big cards all missed.”",
              in: "read",
            },
            {
              id: "again",
              label: "“This guy has it every time.”",
              in: "guess",
              why: "It might be a good note about him. It isn't a list of hands.",
            },
          ],
          explain:
            "Look for two groups and some idea of which is bigger. The guesses might even turn out right, and you still couldn't have used them.",
        },
      ],
    },
    {
      id: "count-kq",
      table: { spot: aceKingDry },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "kq",
          think: "read",
          concepts: ["combo"],
          kind: "number",
          prompt: "You have a king, the board has a king. How many ways can they have K-Q?",
          hint: "Kings you can't see, times queens.",
          answer: 8,
          within: 0,
          unit: "combos",
          explain:
            "Two kings times four queens. Hold a king yourself and every worse king gets rarer.",
        },
        {
          id: "sets",
          think: "read",
          concepts: ["combo"],
          kind: "number",
          prompt:
            "And nines, sevens and fours together: how many ways to have flopped or turned a set?",
          hint: "Three of each rank are still out there. How many pairs do three cards make?",
          answer: 9,
          within: 0,
          unit: "combos",
          explain:
            "Three each. So K-Q alone is about as common as all three sets, and K-J, K-T and the nines haven't been counted yet.",
        },
      ],
    },
    {
      id: "because-of-the-set",
      table: { spot: jacksOver },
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
          id: "whats-missing",
          think: "read",
          concepts: ["read", "range"],
          kind: "choice",
          prompt:
            "The rec calls twice, then bets $30 into $125 on the [4d]. Your friend folds jacks here: “That's a set. They woke up.” What did he leave out?",
          options: [
            {
              id: "nothing",
              label: "Nothing. Big hands do bet rivers",
              verdict: "wrong",
              why: "They do. For more than $30, and this one raised a set the second they flopped it.",
            },
            {
              id: "strong",
              label: "That jacks are an overpair",
              verdict: "wrong",
              why: "They are, and that's a fact about him. He needs one about them.",
            },
            {
              id: "else",
              label: "Everything else that bets $30",
              verdict: "best",
              why: "Tens, pocket nines, a six with ideas, a nine-eight that missed. He named one group and stopped.",
            },
          ],
          explain:
            "A small bet like this from a rec is often one pair naming its own price. Three tens, three sixes and one pair of deuces were there on the flop, and this person has shown you what they do with those. Three pairs of fours got there on the river, if they paid $35 on the turn with fours. So it's ten ways in the deck and far fewer in the hand.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["read"],
          kind: "act",
          prompt: "$30 to call, $155 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need to be good one time in six. You're good far more than that.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ahead of the tens, nines, sixes and the misses, for a very small price.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Which worse hand calls? Hardly any, and the ones that beat you all do.",
            },
          ],
          explain: "A deuce or a set does turn up. It doesn't turn up five times in six.",
        },
      ],
    },
    {
      id: "station-groups",
      table: { spot: aceQueenStation },
      tags: {
        level: 2,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["range", "combo", "station"],
          kind: "sort",
          prompt: "A station called $15 on this flop. Put the groups in place.",
          buckets: [
            { id: "beats", label: "Beats you" },
            { id: "pair", label: "Worse pair" },
            { id: "draw", label: "Drawing" },
          ],
          items: [
            { id: "queens", label: "K-Q, Q-J, Q-T, Q-8", hands: "KQ, QJ, QT, Q8", in: "pair" },
            { id: "nines", label: "Nines", hands: "A9, K9, J9, T9, 98", in: "pair" },
            { id: "fives", label: "Fives", hands: "A5, K5s, 65, 54s", in: "pair" },
            {
              id: "hearts",
              label: "Two hearts",
              hands:
                "AhKh, AhJh, AhTh, Ah8h, Ah7h, Ah6h, Ah4h, Ah3h, KhJh, KhTh, Kh8h, Kh7h, JhTh, Jh8h, Th8h, 8h7h, 7h6h",
              in: "draw",
            },
            {
              id: "jack-ten",
              label: "J-T, not both hearts",
              hands: "JTo",
              in: "draw",
              why: "Any king or eight makes it.",
            },
            { id: "sets", label: "9-9, 5-5 and Q-9", hands: "99, 55, Q9", in: "beats" },
          ],
          explain:
            "The biggest group is nines, by a distance. Around 120 worse pairs, 30 draws, a dozen that beat you. Three groups, and you know which is biggest.",
        },
        {
          id: "biggest",
          think: "predict",
          concepts: ["station"],
          kind: "choice",
          prompt: "You bet $35 on the [2s]. Which group folds?",
          options: [
            {
              id: "nines",
              label: "The nines",
              verdict: "wrong",
              why: "It's a pair, and they'd like to see.",
            },
            {
              id: "none",
              label: "None of them, really",
              verdict: "best",
              why: "A few fives, on a careful day.",
            },
            { id: "draws", label: "The draws", verdict: "wrong", why: "With a card to come? No." },
          ],
          explain:
            "Which means the turn call will teach you nothing new. Bet for value anyway; that was never a reason not to.",
        },
      ],
    },
    {
      id: "paint-the-big-blind",
      tags: { level: 2 },
      questions: [
        {
          id: "paint",
          think: "read",
          concepts: ["range"],
          kind: "range",
          prompt:
            "You raise to $10 on the button. Paint the hands an ordinary rec calls with from the big blind. Leave out what they'd fold and what they'd re-raise.",
          hint: "Start with pairs and anything suited that looks nice.",
          must: "22-99, A2s-AJs, KTs+, QTs+, JTs, T9s, 98s, 87s, ATo-AJo, KTo+, QTo+, JTo",
          not: "KK+, 72o, 73o, 82o, 83o, 84o, 92o, 93o, 94o, 32o, 42o, 52o, 62o, 63o, T2o, T3o, J2o, J3o",
          explain:
            "It should look too big. Pairs, aces, suited cards, anything with two pictures. If yours came out small and tidy, you painted what you'd call with.",
        },
      ],
    },
    {
      id: "nit-wakes-up",
      table: { spot: nitReraise },
      tags: { level: 1, street: "pre", depth: "normal" },
      questions: [
        {
          id: "paint",
          think: "read",
          concepts: ["range", "nit"],
          kind: "range",
          prompt:
            "Ten o'clock, and the nit in the small blind re-raises for the first time, to $38. Paint it.",
          must: "KK+",
          not: "22-99, A2s-ATs, A2o-AJo, KTo+, QTo+, JTo, KTs, QTs+, JTs, T9s, 98s, 87s, 76s",
          explain:
            "Aces and kings for certain. Queens and A-K probably. With your ace out of the deck that's nine combos, or twenty-seven at the most, and you beat none of them with A-J.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "$28 more to call.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Quickly, and with respect." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "If an ace comes, it's A-K or a set of aces paying attention. If it doesn't, you're under a pair.",
            },
            { id: "raise", act: "raise", to: 90, verdict: "wrong", why: "To fold out what?" },
          ],
          explain:
            "A-J was a fine raise and it's a poor call. Against someone who re-raises for sport you'd think about it. You've waited until ten o'clock for this one.",
        },
      ],
    },
    {
      id: "limp-then-call",
      tags: { level: 1 },
      questions: [
        {
          id: "crossed-off",
          think: "read",
          concepts: ["range", "limp"],
          kind: "pick",
          prompt:
            "A rec limps in early, you make it $14, they call. Which of these got a lot less likely along the way?",
          options: [
            {
              id: "aces",
              label: "A-A and K-K",
              right: true,
              why: "Some people limp them on purpose, and then they re-raise. This one called.",
            },
            { id: "sixes", label: "6-6", right: false },
            {
              id: "ace-king",
              label: "A-K",
              right: true,
              why: "Most recs raise it, and raise it big.",
            },
            { id: "ace-nine", label: "A-9 suited", right: false },
            { id: "jack-ten", label: "J-T suited", right: false },
          ],
          explain:
            "They had two chances to say “I love my hand” and passed on both. Medium pairs, suited things, aces with a smaller friend.",
        },
      ],
    },
    {
      id: "eights-no-looking",
      tags: { level: 3, players: ["rec"], position: "in", pot: "single" },
      questions: [],
      whatIf: {
        id: "eights",
        title: "Three streets, one list",
        start: {
          table: { spot: eightsBehind, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop-read",
            think: "read",
            concepts: ["range"],
            kind: "choice",
            prompt:
              "The rec raised to $10, you called on the button, and they bet $12 into $23 straight away. What's in there?",
            options: [
              {
                id: "kings-and-more",
                label: "Kings, tens to queens, and some A-Q and A-J",
                verdict: "best",
                why: "They raised before the flop, so they start strong. The first bet hasn't cost them much thought.",
              },
              {
                id: "a-king",
                label: "A king. They bet, didn't they",
                verdict: "wrong",
                why: "Plenty of kings. Most people also bet once with queens and with A-Q.",
              },
              {
                id: "air",
                label: "Mostly nothing. It's half pot",
                verdict: "wrong",
                why: "They raise with good hands. Most of the pairs in there are ahead of you.",
              },
            ],
            explain:
              "You're ahead of the ace-highs and behind the rest. One call at this price is all right. Don't look at your eights again for a minute.",
          },
        },
        twists: [
          {
            id: "turn-check",
            changes: "action",
            next: true,
            from: "last",
            say: "You call. The turn is the [5h], and they check.",
            table: { spot: eightsBehind, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn-read",
              think: "read",
              concepts: ["range"],
              kind: "pick",
              prompt:
                "“Bets good hands straight away.” Which of these did the check make less likely?",
              options: [
                { id: "ace-king", label: "A-K", right: true },
                { id: "king-queen", label: "K-Q", right: true },
                { id: "sevens", label: "7-7", right: true, why: "A set would be charging you." },
                {
                  id: "jacks",
                  label: "J-J",
                  right: false,
                  why: "Jacks bet once, met a call, and lost interest.",
                },
                { id: "ace-queen", label: "A-Q", right: false },
              ],
              explain:
                "The top of the list walked out. What's left is tens to queens, and big cards that missed.",
            },
            shift:
              "No new information about you, no important card. One check did all of that, because this person bets what they like.",
          },
          {
            id: "river-check",
            changes: "action",
            next: true,
            from: "last",
            say: "You check too. The river is the [3s] and they check again.",
            table: { spot: eightsBehind },
            question: {
              id: "river-move",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "$47 in the middle. Now you can look at your eights.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "You beat the ace-highs, and they won't call. Turn them over.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "wrong",
                  why: "A-Q folds, jacks look you up. You've paid $25 to find the hands that beat you.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 1.5,
                  verdict: "wrong",
                  why: "Tens to queens might fold. This is a bluff with a hand that wins a lot by checking, against someone you haven't seen fold.",
                },
              ],
              explain:
                "Nines, tens, jacks and queens are ahead: 24 ways. A-Q, A-J and A-T are behind and won't pay. Neither group gives a bet anything to do. If you'd watched this person fold jacks to a big river bet, the big one would be worth a think.",
            },
            shift:
              "The list barely changed on the river. The question changed, from “what have they got” to “does any of it pay me”.",
          },
        ],
        lesson:
          "You knew more on the river than on the flop, and what you knew said check. Reading someone well often saves you a bet instead of winning you one.",
      },
    },
    {
      id: "third-heart",
      table: { spot: heartRiver },
      tags: {
        level: 3,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["range", "combo", "station"],
          kind: "sort",
          prompt: "Third heart on the river, and the station checks. Who's here after two calls?",
          buckets: [
            { id: "ahead", label: "You beat it" },
            { id: "behind", label: "Beats you" },
          ],
          items: [
            { id: "kings", label: "Worse kings", hands: "KQ, KJ, KT, K9, K7, K5", in: "ahead" },
            { id: "eights", label: "Eights", hands: "A8, Q8, J8, T8, 98, 87", in: "ahead" },
            { id: "pairs", label: "J-J, T-T, 9-9", hands: "JJ, TT, 99", in: "ahead" },
            {
              id: "flushes",
              label: "Two hearts",
              hands:
                "AhQh, AhJh, AhTh, Ah9h, Ah7h, Ah5h, Ah4h, Ah3h, Ah2h, QhJh, QhTh, Qh9h, Qh7h, JhTh, Jh9h, Jh7h, Th9h, Th7h, 9h7h, 7h5h, 5h4h, 5h3h",
              in: "behind",
            },
            {
              id: "two-pair",
              label: "K-8, K-6, sets",
              hands: "K8, K6, 88, 66, 44, 22",
              in: "behind",
            },
          ],
          explain:
            "The flush is the only thing you can see on that board, and it's 22 combos. The one-pair hands are 135. Most of the two pair and sets would have made some noise by now.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "act",
          prompt:
            "$121 in the middle, $240 behind. When this one has a monster, they usually bet it.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Safe, and it leaves money with a lot of kings and eights.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Every king calls and so do most eights. A raise means what you think it means.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Twice the pot, with a third heart out there. Even here the eights notice.",
            },
          ],
          explain:
            "The scary card arrived, and the count still favours you about three to one. A flush would mostly have bet for itself, too. So bet, and if they raise, let it go.",
        },
      ],
    },
    {
      id: "say-the-stab",
      table: { spot: sayBoard },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["read", "range"],
          kind: "say",
          prompt:
            "Thumb over your cards again. The rec limped, called $12, checked the flop, saw you check, and now bets $10 into $27. Tell the story of their hand.",
          model:
            "Limped and called, so no big pairs and probably no A-K. Checked an ace-high flop, and a good ace would often bet by now, or bet bigger. So it's a ten, a weak ace being careful, a six that just got there, or a straight draw taking a cheap shot. Mostly one pair. If I call, most of that checks the river.",
          points: [
            "You used what happened before the flop",
            "You said something the small size means",
            "You had at least two groups and picked a biggest one",
            "You said what they'd do next",
          ],
          explain:
            "Do this in hands you've folded. It's free, there's no pressure, and you often get to see the answer.",
        },
      ],
    },
  ],
};

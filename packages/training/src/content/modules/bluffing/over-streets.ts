import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { LAST_TO_ACT, queenNineDiamonds } from "./spots";

/**
 * Fred on the turn, as counted: KJ, KQs, KTs, K6s, 66 (20) never fold / AJ, QJ, JT, J9, J8s (45)
 * call both turn sizes / TT, 99, 88, 77, 55, 44, A6, 76s, 86s, 65s (54) and AQ, AT (28) call $40
 * and fold to $90. A9, A8, A7 fold to either, so they're left out of the comparison.
 *
 * The averages (about $39 for one shot; $57 to $65, $40 to $47 and $4 to $11 for two bets, by how
 * you count the queens and tens) play that range over every river
 * card: you give up on queens and jacks, a ten is your straight, on the rest you bet $120 and the
 * small pairs call one time in ten; the jacks fold three times in four, half the time, or never.
 */
export const queenNineBlank = vary(queenNineDiamonds, {
  id: "bluffing.q9-blank-river",
  line: {
    turn: { card: "Kd", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "4h", acts: "BB check" },
  },
});
export const queenNineAceRiver = vary(queenNineDiamonds, {
  id: "bluffing.q9-ace-comes",
  line: {
    turn: { card: "Kd", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "As", acts: "BB check" },
  },
});
export const queenNineStation = vary(queenNineDiamonds, {
  id: "bluffing.q9-pays-rivers",
  villains: { BB: { type: "station" } },
});
export const queenTenDiamonds = vary(queenNineDiamonds, {
  id: "bluffing.qt-open-ender",
  cards: "Qd Td",
});
export const queenNineShort = vary(queenNineDiamonds, { id: "bluffing.q9-short", stack: 150 });

export const eightSevenThree: Spot = {
  id: "bluffing.87-call-call-fold",
  stack: 300,
  hero: "BTN",
  cards: "8h 7h",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Peels flops and turns with small pairs and draws, and lets most of them go on the end.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 5h 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "9s", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "Qd", acts: "BB check" },
  },
};

/** The other kind of folder: turns yes, rivers no. And you have outs. */
export const jackTenTurnFolder: Spot = {
  id: "bluffing.jt-turn-folder",
  stack: 300,
  hero: "BTN",
  cards: "Jh Th",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Calls small turn bets and hates big ones. Once he's got as far as the river, he pays.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 4c 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Qh", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
};

export const overStreets: Lesson = {
  id: "bluffing.over-streets",
  title: "Call, call, fold",
  asks: "One big bet now, or two and a big one at the end?",
  summary: "Decide which hand folds on the river, and don't chase it out before then.",
  teaches: ["barrel", "elastic"],
  steps: [
    {
      id: "fred",
      title: "Queen-nine, against Fred",
      table: { spot: queenNineDiamonds },
      blocks: [
        {
          kind: "text",
          text: "You bet $30 on jack-six-trey with [Qd 9d] and Fred called, because Fred calls. The turn is the [Kd]. You've got queen-high and a {gutshot}: a ten makes a straight.\n\n$102 in the middle and he checks. You like the king. It's your sort of card. How much?",
        },
        {
          kind: "question",
          question: {
            id: "ninety-sort",
            think: "predict",
            concepts: ["fold-equity", "elastic"],
            kind: "sort",
            prompt: "Start with the big one. You bet $90. Who's still here afterwards?",
            buckets: [
              { id: "calls", label: "Calls $90" },
              { id: "folds", label: "Folds to $90" },
            ],
            items: [
              { id: "kings", label: "Kings and sets", hands: "KJ, KQs, KTs, K6s, 66", in: "calls" },
              {
                id: "jacks",
                label: "Jacks: A-J down to J-8",
                hands: "AJ, QJ, JT, J9, J8s",
                in: "calls",
                why: "They grumble about the king and put it in.",
              },
              {
                id: "pockets",
                label: "Pocket pairs, tens down to fours",
                hands: "TT, 99, 88, 77, 55, 44",
                in: "folds",
              },
              { id: "sixes", label: "Sixes", hands: "A6, 76s, 86s, 65s", in: "folds" },
              {
                id: "ace-queen",
                label: "A-Q and A-T",
                hands: "AQ, AT",
                in: "folds",
                why: "A gutshot and an overcard. Fine for $40. Not for $90.",
              },
              {
                id: "ace-high",
                label: "A-9, A-8, A-7",
                hands: "A9, A8, A7",
                in: "folds",
                why: "These go for any bet at all.",
              },
            ],
            explain:
              "$90 clears out 126 combos on the spot. The 65 that are left are jacks and better. If he calls, look at what you'd be bluffing on the river: jacks, for a lot more money, and hands that beat jacks.",
          },
        },
      ],
    },
    {
      id: "forty",
      title: "Now bet $40",
      table: { spot: queenNineDiamonds },
      blocks: [
        {
          kind: "text",
          text: "The ace-nines still go. They were never paying for anything. Everyone else calls: the sixes, the pocket pairs, the ace-queens. That feels like failure if you wanted a fold.\n\nLook at who's coming to the river with you, though. Hands that will fold there.",
        },
        {
          kind: "spectrum",
          title: "Who's left on the river",
          rows: [
            {
              label: "You bet $90 and he called",
              parts: [
                { label: "Kings and better", share: 31, tone: "value", does: "Never folds" },
                { label: "Jacks", share: 69, tone: "medium", does: "Might fold" },
              ],
            },
            {
              label: "You bet $40 and he called",
              parts: [
                { label: "Kings and better", share: 13, tone: "value", does: "Never folds" },
                { label: "Jacks", share: 31, tone: "medium", does: "Might fold" },
                {
                  label: "Sixes, small pairs, A-Q, A-T",
                  share: 56,
                  tone: "accent",
                  does: "Folds, mostly",
                },
              ],
            },
          ],
          note: "Fred's hands from the sort, counted in combos.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Keep your folders in",
          text: "Your next bet can only fold hands that called this one. So the size you choose now picks who you'll be bluffing later. Ask it before you bet: **does this chase out the hands I'm planning to fold on the river?**",
        },
      ],
    },
    {
      id: "what-each-pays",
      title: "What each plan wins and loses",
      table: { spot: queenNineDiamonds },
      blocks: [
        {
          kind: "text",
          text: "Say the river's a card that changes nothing. Go hand by hand. One shot means $90 and giving up. Two bets means $40 now and $120 on the river.",
        },
        {
          kind: "compare",
          head: ["He has", "One shot", "Two bets"],
          rows: [
            ["Sixes, small pairs, A-Q", "+$102", "+$142"],
            ["Jacks that fold the river", "−$90", "+$142"],
            ["Jacks that don't", "−$90", "−$160"],
            ["Kings and better", "−$90", "−$160"],
          ],
          note: "The extra $40 is his turn call. You get it back from everybody who folds later.",
        },
        {
          kind: "math",
          title: "Two bets, added up",
          lines: [
            { say: "What the plan costs when it fails", sum: "40 + 120", is: 160, unit: "$" },
            { say: "What it wins when it works", sum: "102 + 40", is: 142, unit: "$" },
            {
              say: "What the river bet needs by itself",
              sum: "120 / (120 + 182)",
              is: 40,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "which-group",
            think: "predict",
            concepts: ["fold-equity"],
            kind: "choice",
            prompt: "Look down that table. Which hand decides which plan is better?",
            options: [
              {
                id: "jacks",
                label: "The jacks",
                verdict: "best",
                why: "They cost you $90 in one plan, and either win you $142 or cost you $160 in the other. Nothing else swings like that.",
              },
              {
                id: "small",
                label: "The sixes and small pairs",
                verdict: "wrong",
                why: "They fold in both plans. You collect $40 extra by waiting, which is nice and not decisive.",
              },
              {
                id: "kings",
                label: "The kings",
                verdict: "wrong",
                why: "You lose to them either way. Two bets loses $70 more, and there are only 20 of them.",
              },
            ],
            explain:
              "The perfect bluffing target calls, calls and folds. In Fred's range that's a jack: too good to leave now, not good enough to stay.",
          },
        },
      ],
    },
    {
      id: "jacks-decide",
      title: "So: does Fred fold a jack?",
      table: { spot: queenNineDiamonds },
      blocks: [
        {
          kind: "text",
          text: "Now play it out over every river card, leaving out the ace-highs that fold either way. You stop on a queen or a jack, a ten is your straight, and on the rest you bet $120.",
        },
        {
          kind: "compare",
          head: ["Plan", "Worth, on average"],
          rows: [
            ["One shot, $90", "About $40"],
            ["Two bets, he folds 3 jacks in 4", "About $60"],
            ["Two bets, he folds half his jacks", "Low forties"],
            ["Two bets, he pays with all of them", "Under $10"],
          ],
          note: "Rough numbers. The order is what matters.",
        },
        {
          kind: "text",
          text: "“Small, small, big” isn't cleverer than one shot. It costs more, and it only beats the one shot against somebody who really does let go at the end. If you've no idea, they're about level, and the one shot has less money at risk.\n\nWith Fred you have half an idea: he likes calling, and he stops liking it on the river. That doesn't prove he folds a jack. It makes “more than half of them” a decent bet, and more than half is all you need.",
        },
        {
          kind: "question",
          question: {
            id: "turn-act",
            think: "choose",
            concepts: ["barrel", "fold-equity"],
            kind: "act",
            prompt: "$102 in the middle, $950 behind. Fred checks.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "It's a free look at four tens and the worst way to use a good card. His ace-highs were leaving for the price of a coffee.",
              },
              {
                id: "small",
                act: "bet",
                to: 40,
                verdict: "best",
                why: "The ace-highs go now, and everyone you want to fold on the river comes with you.",
              },
              {
                id: "big",
                act: "bet",
                to: 90,
                verdict: "fine",
                why: "It makes money. You take the pot from the small stuff today, and you're done if he calls.",
              },
              {
                id: "huge",
                act: "bet",
                to: 200,
                verdict: "wrong",
                why: "You fold a few more jacks, and pay $200 to the kings to do it.",
              },
            ],
            explain:
              "The $90 is a fine bluff, and against somebody you'd never met I'd call it level. The $40 is for people who come along cheerfully and then let go at the end. If you've got Fred wrong and he pays off with jacks, the $40 is the more expensive mistake.",
          },
        },
      ],
    },
    {
      id: "stop-signs",
      title: "Know your stop signs before you start",
      table: { spot: queenNineDiamonds },
      blocks: [
        {
          kind: "text",
          text: "If you're going to keep hands in, name the cards that turn them into something. You kept ace-queen and ace-ten around for $40. So an ace isn't a scare card for all of him any more.",
        },
        {
          kind: "question",
          question: {
            id: "river-cards",
            think: "predict",
            concepts: ["scare-card", "barrel"],
            kind: "sort",
            prompt: "He calls $40. Which rivers do what?",
            buckets: [
              { id: "fire", label: "Fire" },
              { id: "slow", label: "Slow down" },
              { id: "hand", label: "Not a bluff any more" },
            ],
            items: [
              { id: "four", label: "[4h]", in: "fire" },
              { id: "deuce", label: "[2c]", in: "fire" },
              {
                id: "ace",
                label: "[As]",
                in: ["fire", "slow"],
                why: "Ace-queen, ace-ten, ace-six and ace-jack all just got there, and his other jacks hate it. The folds drop from about 80% to about 50. You need 40, so it's still a bet, with much less room.",
              },
              {
                id: "jack",
                label: "[Jh]",
                in: "slow",
                why: "The hand you were going to fold has three of them.",
              },
              {
                id: "queen",
                label: "[Qh]",
                in: "hand",
                why: "You have a pair of queens, and it beats nearly all his jacks. Check it and look.",
              },
              {
                id: "ten",
                label: "[Ts]",
                in: "hand",
                why: "That's your straight. Ace-queen has a bigger one, which is annoying and doesn't come up much.",
              },
            ],
            explain:
              "Say it on the turn: “$40 now, $120 on most rivers, not on a jack. On an ace, only if I'm sure about his jacks.” That's the whole plan, and the river takes two seconds.",
          },
        },
      ],
    },
    {
      id: "big-first",
      title: "When big comes first",
      blocks: [
        {
          kind: "text",
          text: "Turn the question round. Suppose nobody folds now **whatever** you bet. Queen-eight-trey with two hearts, a blank turn, and a woman who has never in her life thrown away a queen or a flush draw with a card to come.\n\nThen a small bet isn't keeping anyone in. They're in. The size is choosing how much is in the middle when you bluff the river.\n\nBe careful with that. Every extra dollar she calls on the turn wins you one more dollar if a pot-size river bluff works, and costs you three if it doesn't. So betting big first needs a river fold three times in four. Her hearts fold when they miss. Her queens don't, so against her you'd check, or bet small.",
        },
        {
          kind: "compare",
          head: ["On the turn", "Bet now", "Why"],
          rows: [
            ["Some of your river folders would leave", "Small", "You need them later"],
            [
              "Nobody leaves, and most of them let go at the end",
              "Big",
              "They all pay, and the river fold is worth more",
            ],
            [
              "The folders would leave, and he pays rivers",
              "Big, once",
              "Now's the only time they fold",
            ],
          ],
          note: "The middle row is rare. Most people who won't fold a turn won't fold a river either.",
        },
        {
          kind: "question",
          question: {
            id: "which-row",
            think: "choose",
            concepts: ["elastic", "inelastic"],
            kind: "choice",
            prompt:
              "This one folds sixes and eights to a big turn bet, and has never folded a river in the three years you've known him. You've got nothing, and the turn's a good card for you. Which plan?",
            options: [
              {
                id: "once",
                label: "One big bet now, then stop",
                verdict: "best",
                why: "The fold you want exists today and won't exist tomorrow.",
              },
              {
                id: "two",
                label: "Small now, big on the river",
                verdict: "wrong",
                why: "You'd be keeping them in for the one street where he doesn't fold.",
              },
              {
                id: "three",
                label: "Big now and big on the river",
                verdict: "wrong",
                why: "The second one goes to somebody who called the first and calls rivers. That's two reasons.",
              },
            ],
            explain:
              "The plan follows the street they fold on. Fred folds rivers, so you save it for the river. This man folds turns.",
          },
        },
      ],
    },
    {
      id: "is-there-room",
      title: "Is there room for the last one?",
      blocks: [
        {
          kind: "text",
          text: "A bluff that needs a river bet needs chips to make it with. Do the subtraction before the turn bet. You want the last bet to be two-thirds of the pot at least, or it isn't asking anything.",
        },
        {
          kind: "math",
          title: "You started with $1,000, or with $150",
          lines: [
            { say: "Pot after $40 and a call", sum: "102 + 40 + 40", is: 182, unit: "$" },
            {
              say: "Behind, deep: the last bet can be anything",
              sum: "950 - 40",
              is: 910,
              unit: "$",
            },
            {
              say: "Behind, if you sat down with $150",
              sum: "150 - 20 - 30 - 40",
              is: 60,
              unit: "$",
            },
            { say: "$60 as a share of that pot", sum: "60 / 182", is: 33, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Nobody folds a jack for a third of the pot on the end. Short, you get one shot or none, so take it now or check. {spr|Counting the stack in bets} isn't only for good hands.\n\nOur game sits in between. At $1/$2 with $200, a $10 raise and a $12 flop bet leave $45 in the middle and $178 behind. Bet $20, get called, and you've got $158 for an $85 pot: all the room you need. Start that hand with $80 and you'd have $38 left. That's one shot.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The three-bet tour",
          text: "Betting small, small, big at somebody who pays off rivers, because it worked on Fred. It's the most expensive way there is to lose with queen-high.",
        },
      ],
    },
    {
      id: "out-loud",
      title: "The whole thing, out loud",
      table: { spot: queenNineDiamonds },
      blocks: [
        {
          kind: "text",
          text: "Here's how it sounds in your head, in the ten seconds before you reach for chips.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "He peels with anything, so it's jacks more than any other pair, then sixes, small pairs and ace-high. Not many kings.",
            },
            {
              think: "goal",
              text: "I can't win a showdown. I need some jacks to fold in the end, and rivers are where he folds.",
            },
            {
              think: "predict",
              text: "$90 gets rid of everything except jacks and kings, and then I'm bluffing the river at exactly those. $40 brings the lot along, and $120 on the end folds most of it.",
            },
            {
              think: "choose",
              text: "$40. Then $120, unless it's a jack. On an ace I'll count again. If he raises, I'm gone.",
            },
          ],
        },
      ],
    },
    {
      id: "what-if",
      title: "Take one piece away",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "q9-turn",
            title: "Queen-nine on the king",
            start: {
              table: { spot: queenNineDiamonds },
              question: {
                id: "start",
                think: "choose",
                concepts: ["barrel"],
                kind: "act",
                prompt: "Fred, who folds rivers. $102.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "You've a good card, a target and room.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    to: 40,
                    verdict: "best",
                    why: "First half of the bluff.",
                  },
                  {
                    id: "big",
                    act: "bet",
                    to: 90,
                    verdict: "fine",
                    why: "The whole bluff, in one go.",
                  },
                ],
                explain: "The jacks are the target, and they fold on the last street.",
              },
            },
            twists: [
              {
                id: "pays-rivers",
                changes: "player",
                from: "start",
                say: "Fred's gone home. It's the {station}, who pays rivers and turns and everything else.",
                table: { spot: queenNineStation },
                question: {
                  id: "pays-rivers",
                  think: "choose",
                  concepts: ["station", "free-card"],
                  kind: "act",
                  prompt: "Same cards, same king.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Take the free ten if it's there. You win some of these with queen-high or a pair, too.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 40,
                      verdict: "wrong",
                      why: "The first instalment of something you're never going to be able to finish.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      to: 90,
                      verdict: "wrong",
                      why: "Sixes call, eights call. You fold out the ace-highs and nothing else.",
                    },
                  ],
                  explain:
                    "Neither plan. The one-shot needs folds today, the two-shot needs folds tomorrow, and there aren't any on either day.",
                },
                shift:
                  "The board and your cards are as good as they were. There's no street this person folds on, so there's no plan.",
              },
              {
                id: "queen-ten",
                changes: "cards",
                from: "start",
                say: "Fred's back, and you have [Qd Td] instead: open-ended.",
                table: { spot: queenTenDiamonds },
                question: {
                  id: "queen-ten",
                  think: "choose",
                  concepts: ["semi-bluff"],
                  kind: "act",
                  prompt: "Any ace or nine makes your straight.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Eight good cards, a good turn card, and a man who folds later.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 40,
                      verdict: "best",
                      why: "Same plan as before, with twice the insurance. And the ace that used to slow you down is now the best card in the deck.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      to: 90,
                      verdict: "fine",
                      why: "Good too. When he calls you win some big pots, and you'd still rather keep the sixes along.",
                    },
                  ],
                  explain:
                    "The bet looks identical. But now it makes money two ways, so you don't need to be nearly as sure about his jacks.",
                },
                shift:
                  "The play's the same and the reason is sturdier. With queen-nine you're leaning on a read. With queen-ten you'd bet this against a stranger.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "Queen-nine again, and you both sat down with $150. There's $100 behind.",
                table: { spot: queenNineShort },
                question: {
                  id: "short",
                  think: "predict",
                  concepts: ["spr", "commitment"],
                  kind: "choice",
                  prompt: "You bet $40 and he calls. What does your river bluff look like?",
                  options: [
                    {
                      id: "sixty",
                      label: "$60 into $182, which folds nobody with a pair",
                      verdict: "best",
                      why: "The second half has no teeth. So shove the $100 now, or check.",
                    },
                    {
                      id: "fine",
                      label: "About the same as before, a bit smaller",
                      verdict: "wrong",
                      why: "It went from two-thirds of the pot to one third. That's a different question to a jack.",
                    },
                    {
                      id: "better",
                      label: "Better, since short stacks feel more pressure",
                      verdict: "wrong",
                      why: "All in for $60 more with a pair, getting four to one? Fred's never been so relaxed.",
                    },
                  ],
                  explain:
                    "With $100 behind there's one bet in this hand. All in now needs half his hands to go, and the sixes, small pairs and ace-highs cover that on our count. Checking is fine as well.",
                },
                shift:
                  "Who Fred folds and when didn't change. You ran out of chips to ask him with.",
              },
            ],
            lesson:
              "Pick the street they fold on. Then check that your cards, your size now and your stack all get you there.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "The best bluff gets called, gets called, and then doesn't. Know which hand does that.",
    "If a big bet now chases out the hands you'd fold on the river, bet smaller.",
    "Two bets cost more than one. Save them for people who let go at the end.",
    "Say your stop signs, and check there's room for the last bet, before the second one.",
  ],
  drills: [
    {
      id: "fred-river-blank",
      table: { spot: queenNineBlank },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["barrel", "bluff"],
          kind: "act",
          prompt: "Fred called $40. The river's the four of hearts and he checks. $182.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "This is the street you paid for.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "The ace-queens go. Sixes and jacks think it over and mostly call $60.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "best",
              why: "$120, as planned. Small pairs and ace-queen go, and some of the jacks lose heart.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$910 to win $182. A king is calling and the rest were going for $120.",
            },
          ],
          explain:
            "It needs 40%. The hands that fold for sure are over half of what he brought, before you count a jack.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "fred-river-ace",
      table: { spot: queenNineAceRiver },
      questions: [
        {
          id: "who-improved",
          think: "read",
          concepts: ["scare-card"],
          kind: "choice",
          prompt: "Instead the river is the [As]. Who's happiest among the hands that called $40?",
          options: [
            {
              id: "ace",
              label: "A-Q, A-T and A-6, the ones your small bet kept",
              verdict: "best",
              why: "Thirty combos that were your easiest folds a minute ago.",
            },
            {
              id: "jacks",
              label: "His jacks",
              verdict: "wrong",
              why: "Third pair now. They're having a rotten evening.",
            },
            {
              id: "kings",
              label: "Ace-king, which he slowplayed",
              verdict: "wrong",
              why: "He'd have re-raised it before the flop, and there's one or two of them if not.",
            },
          ],
          explain:
            "Scare cards scare whoever they miss. This one missed the jacks and landed on the ace-highs you'd invited.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["barrel", "bluff"],
          kind: "act",
          prompt: "$182, he checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Some of your surest folders turned into top pair. If you don't believe he lets go of a jack here, this is right.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "best",
              why: "Small pairs and sixes are 42 combos of 134. If half of his plain jacks go too, that's 58, or 43%. You need 40, and Fred ought to manage half.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "Ace-queen doesn't fold to $910 from a man who bet $40.",
            },
          ],
          explain:
            "It's thin where it was easy before, and it all rests on the jacks now. What you can't do is bet because aces are “your” card. You invited them.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "risk-and-win",
      questions: [
        {
          id: "wins",
          think: "predict",
          concepts: ["break-even", "barrel"],
          kind: "number",
          prompt:
            "The pot's $60 on the turn. Your plan is $25 now and $80 on the river. If he calls the $25 and folds the river, how much have you won that wasn't yours?",
          answer: 85,
          within: 0,
          unit: "$",
          explain:
            "The $60 that was there and his $25. And if he calls both, you're out $105. So the whole plan needs him to fold in the end about 55% of the time, less if some go straight away.",
        },
        {
          id: "river-only",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt: "He's called the $25. Now what does the $80 river bet need?",
          answer: 42,
          within: 3,
          unit: "%",
          explain: "80 ÷ (80 + 110). The first bet's in the pot now and has nothing to say.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "who-does-that",
      questions: [
        {
          id: "sort-people",
          think: "predict",
          concepts: ["fold-equity", "read"],
          kind: "sort",
          prompt: "You've got nothing and a good turn card. For each of these, what's the plan?",
          buckets: [
            { id: "later", label: "Small now, big at the end" },
            { id: "now", label: "One shot now" },
            { id: "none", label: "Neither" },
          ],
          items: [
            {
              id: "peeler",
              label: "Calls two streets with anything, folds rivers face up",
              in: "later",
            },
            {
              id: "nit",
              label: "Folds one pair to any real turn bet, but if he calls it he's staying",
              in: "now",
              why: "Whatever calls the turn doesn't leave. So there's no second half.",
            },
            { id: "station", label: "Hasn't folded a pair since he sat down", in: "none" },
            {
              id: "curious",
              label: "Folds turns when it's $80 or more, and always wants to “see it” on the river",
              in: "now",
            },
            {
              id: "maniac",
              label: "Raises whenever you show weakness",
              in: "none",
              why: "Your small bet is an invitation. Let him do the bluffing.",
            },
          ],
          explain:
            "It's the same nothing-hand each time. The plan is a description of when **they** let go.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "room",
      questions: [
        {
          id: "leftover",
          think: "predict",
          concepts: ["spr"],
          kind: "number",
          prompt:
            "$1/$2. There's $40 in the pot on the turn and $120 behind. You bet $30 and get called. How big is your last bet, all in, as a share of the pot?",
          answer: 90,
          within: 5,
          unit: "%",
          explain:
            "$90 left into $100. That's a proper question to ask a pair of nines. Bet $50 on the turn instead and it's $70 into $140, which is half and doesn't scare anyone.",
        },
        {
          id: "bigger-turn",
          think: "choose",
          concepts: ["barrel", "spr"],
          kind: "choice",
          prompt:
            "You're bluffing, and your target is a second pair that folds rivers. Which turn bet sets it up better?",
          options: [
            {
              id: "thirty",
              label: "$30, leaving $90 for a $100 pot",
              verdict: "best",
              why: "Cheap now, scary later.",
            },
            {
              id: "fifty",
              label: "$50, leaving $70 for a $140 pot",
              verdict: "wrong",
              why: "You've paid more for a river bet that's half as frightening.",
            },
            {
              id: "either",
              label: "Makes no difference, it all goes in",
              verdict: "wrong",
              why: "What goes in is the same $120. What he's looking at when he decides is very different.",
            },
          ],
          explain:
            "With bluffs you want the last bet big against the pot. That's bought by keeping the earlier ones small.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "three-streets-87",
      whatIf: {
        id: "87",
        title: "Eight-seven, flop to river",
        start: {
          table: { spot: eightSevenThree, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["semi-bluff"],
            kind: "act",
            prompt: "King-five-four. You've got a gutshot (any six) and he checks. $21.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Fine on a quiet day. You're letting his ace-deuce see a turn for free.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "King-high boards are easy to believe, and he peels light, so there'll be plenty in there to fold later.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "That folds the ace-highs and small pairs you were going to take $25 more from.",
              },
            ],
            explain: "The flop bet sets up the hand. Who calls it matters more than how many fold.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls. The turn's the [9s]. He checks.",
            table: { spot: eightSevenThree, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["barrel"],
              kind: "act",
              prompt: "$45. Still only the sixes help you.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "You can still bluff the river. You'll be bluffing for $45 instead of $95.",
                },
                {
                  id: "medium",
                  act: "bet",
                  size: 0.55,
                  verdict: "best",
                  why: "A third go right now. Ace-high and small pairs hang on, and they're the ones he lets go on rivers.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1.5,
                  verdict: "wrong",
                  why: "Chases out the lot except kings. Then you're on the river with kings.",
                },
              ],
              explain:
                "Name the river folder: ace-five, seven-five, pocket sixes. Does $25 keep them? Yes. Good.",
            },
            shift:
              "Nothing improved for you or for him. You're keeping his weak hands company for one more street.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls $25. The river's the [Qd]. He checks.",
            table: { spot: eightSevenThree },
            question: {
              id: "river",
              think: "choose",
              concepts: ["bluff"],
              kind: "act",
              prompt: "$95, eight-high.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "You've done the expensive part.",
                },
                {
                  id: "quarter",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "Cheap, and the missed draws do go. Fives and nines call $25 without looking.",
                },
                {
                  id: "three-quarters",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "It needs 42%. Fives, fours, small pairs and missed draws are about half of what called twice. A nine is third pair now, and some of those go as well.",
                },
                {
                  id: "all-in",
                  act: "allin",
                  verdict: "wrong",
                  why: "$253 into $95 to fold the same pair of fives.",
                },
              ],
              explain:
                "The queen didn't help any of the hands you kept. If it had been an ace you'd have a decision; here you've got a plan.",
            },
            shift:
              "This is the bet the other two were for. If you weren't going to make it, the turn bet was a gift.",
          },
        ],
        lesson:
          "Small enough to keep them, small enough again, then a real one. Three bets, one idea.",
      },
      questions: [],
      tags: { level: 2, players: ["rec"], street: "flop", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "big-turn-then-stop",
      table: { spot: jackTenTurnFolder },
      questions: [
        {
          id: "who-goes",
          think: "predict",
          concepts: ["fold-equity", "tendency"],
          kind: "sort",
          at: { street: "turn", acts: 1 },
          prompt:
            "He called $12 on nine-four-deuce. The turn's the [Qh] and he checks. You're thinking about $45, the whole pot. Read his note. Who stays?",
          buckets: [
            { id: "folds", label: "Folds" },
            { id: "stays", label: "Stays" },
          ],
          items: [
            {
              id: "queens",
              label: "Queens: A-Q down to Q-9 suited",
              hands: "AQ, KQ, QJs, QTs, Q9s",
              in: "stays",
            },
            {
              id: "nines",
              label: "Nines: A-9, K-9, T-9, 9-8",
              hands: "A9, K9s, T9s, 98",
              in: ["folds", "stays"],
              why: "Second pair now, and a big turn bet is the thing he doesn't like. Count on some of them, not all.",
            },
            {
              id: "pairs",
              label: "Pocket pairs, tens down to fives",
              hands: "TT, 88, 77, 66, 55",
              in: "folds",
            },
          ],
          explain:
            "32 queens stay, 27 small pairs go, and 29 nines are the ones you're asking. If half of them go, that's 41 folds out of 88, a bit under half. We've left out ace-high, because plenty of people fold that on the flop.",
        },
        {
          id: "the-straight",
          think: "predict",
          concepts: ["out", "semi-bluff"],
          kind: "number",
          at: { street: "turn", acts: 1 },
          prompt:
            "A pot-size bet with nothing needs half his hands to fold, and you're just short. But you have [Jh Th]. If he calls, how often does the river make your straight?",
          hint: "Kings and eights, out of 46 cards.",
          answer: 17,
          within: 2,
          unit: "%",
          explain:
            "Eight cards out of 46. And he's a man who pays rivers, so those eight are worth a lot more than the pot. That's what covers the times he calls.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["semi-bluff", "fold-equity"],
          kind: "act",
          at: { street: "turn", acts: 1 },
          prompt: "$45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Eight free cards. You give up all the small pairs that were about to leave.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "It keeps the nines and eights in for a river where he doesn't fold them.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "This is the street he folds on, and you've got eight cards when he doesn't.",
            },
          ],
          explain:
            "With Fred you kept everybody in and bet the end. This man's the other way round, so it all goes in the turn bet.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["bluff", "tendency"],
          kind: "act",
          prompt: "He calls. The river's the [3c]: no straight. He checks. $135 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "What's left paid $45, and he pays rivers. The bluff was the last street.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "It needs one fold in three from a queen or a stubborn nine, and he's come too far to stop now.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "You'd be risking three times the turn bet, on the street he doesn't fold.",
            },
          ],
          explain:
            "Big turn, then stop. Stopping is part of the plan. If a king or an eight had come you'd be betting, and he'd be paying.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "wrong-size-turn",
      questions: [
        {
          id: "what-happened",
          think: "predict",
          concepts: ["barrel", "elastic"],
          kind: "choice",
          prompt:
            "A friend bluffs the turn for the full pot, gets called, bluffs the river and gets called by top pair. “He never folds!” he says. What probably happened?",
          options: [
            {
              id: "own-size",
              label: "His turn bet folded all the folders",
              verdict: "best",
              why: "By the river he was betting at top pair and better. Everyone else was gone, and he'd done that himself.",
            },
            {
              id: "sticky",
              label: "He picked a station",
              verdict: "wrong",
              why: "Maybe. But someone who throws away his small pairs on the turn isn't one. Ask what he folded before.",
            },
            {
              id: "river-size",
              label: "The river bet was too small",
              verdict: "wrong",
              why: "Top pair that called a pot-size turn bet isn't waiting for a better number.",
            },
          ],
          explain:
            "Either bluff could have been right by itself. The second one was aimed at hands the first had already folded.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "write-the-plan",
      table: { spot: queenNineDiamonds },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["barrel", "fold-equity"],
          kind: "say",
          prompt:
            "Say the whole plan for this hand on the turn, stop signs included, before you put a chip in.",
          model:
            "$40 now. Ace-nine goes, and sixes, small pairs, ace-queen and jacks come along. On most rivers I bet $120, because he folds all of those except some jacks. Not on a jack, and I count again on an ace. If a ten comes I've got a straight. If he raises, I'm done.",
          points: [
            "You named the hands you want to fold on the river",
            "The turn size keeps them in",
            "You gave a river size",
            "You named at least one card that stops you",
            "You said what a raise means",
          ],
          explain: "If the plan has no stop sign, it's a hope with numbers on it.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "one-shot-or-two",
      table: { spot: queenNineStation },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["station", "barrel"],
          kind: "act",
          prompt:
            "Queen-nine again. The person who just checked called you down with a six last week and with king-high the week before.",
          options: [
            { id: "check", act: "check", verdict: "best", why: "Four tens and a free card." },
            {
              id: "small",
              act: "bet",
              size: 0.4,
              verdict: "wrong",
              why: "Half a plan. The other half needs a different opponent.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "wrong",
              why: "It needs nearly half to fold and he isn't folding sixes.",
            },
          ],
          explain: "The king's a great card against somebody. Not here.",
        },
      ],
      tags: { level: 1, players: ["station"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};

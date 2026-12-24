import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { eightSeven, eightSevenFive, eightSevenHero, eightSevenNine, stop } from "./spots";

const sixFive: Spot = {
  id: "whole-hand.65-missed-hearts",
  stack: 300,
  hero: "BTN",
  cards: "6h 5h",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Calls two ordinary bets, then folds one pair face up to a pot-sized one. You've seen it three times. Looks proud every time.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8c 3h", acts: "BB check, BTN bet 13, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Kc", acts: "BB check" },
  },
};

const aceJackAir: Spot = {
  id: "whole-hand.aj-king-high",
  stack: 300,
  hero: "BTN",
  cards: "Ah Js",
  villains: {
    BB: { type: "rec", notes: "Calls a flop bet most of the time. Fair player otherwise." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7h 3c", acts: "BB check, BTN bet 11, BB call" },
    turn: { card: "7s", acts: "BB check" },
  },
};
const aceJackAirQueen = vary(aceJackAir, {
  id: "whole-hand.aj-king-queen-high",
  line: { turn: { card: "Qh", acts: "BB check" } },
});

const queenJackAir: Spot = {
  id: "whole-hand.qj-station-nothing",
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    BB: {
      type: "station",
      tendencies: ["calls-any-size"],
      notes: "Hasn't folded a pair since you met, or a draw, or a feeling.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 7h 6c", acts: "BB check, BTN check" },
    turn: { card: "Ts", acts: "BB check, BTN check" },
    river: { card: "Kd", acts: "BB check" },
  },
};

const sixFiveSpades: Spot = {
  id: "whole-hand.65-count-first",
  stack: 300,
  hero: "CO",
  cards: "6s 5s",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Folds little pairs on rivers. Paid one off with second pair earlier and was pleased about it.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ts 9d 4s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "2c", acts: "BB check, CO bet 35, BB call" },
    river: { card: "Qd", acts: "BB check" },
  },
};

const kingQueenCrowd: Spot = {
  id: "whole-hand.kq-crowd-ace",
  hero: "BTN",
  cards: "Kh Qd",
  villains: {
    CO: { type: "rec", notes: "Limped, then called the raise with a shrug." },
    BB: { type: "station", notes: "In for the ride, as usual." },
  },
  line: {
    pre: "CO call, BTN raise 14, BB call, CO call",
    flop: { cards: "Ad 8s 5c", acts: "BB check, CO check" },
  },
};

export const stealingOne: Lesson = {
  id: "whole-hand.stealing-one",
  title: "A bluff, start to finish",
  asks: "Can I sell this, and should I?",
  summary:
    "A draw that grows, misses, and leaves you with eight-high and a decision about a person.",
  teaches: ["semi-bluff", "barrel"],
  steps: [
    {
      id: "flop",
      title: "Eight-high, with prospects",
      table: stop(eightSeven, "flop", 1),
      blocks: [
        {
          kind: "text",
          text: "Second hand, fewer questions. $1/$2, $300 each. You raised the button with [8s 7s], a rec called from the big blind, and the flop is [Kc 9s 6h]. They check.\n\nYou've got nothing. You've also got eight cards that make a straight.",
        },
        {
          kind: "question",
          question: {
            id: "flop-move",
            think: "choose",
            concepts: ["semi-bluff", "open-ender", "fold-equity"],
            kind: "act",
            prompt: "$21 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "A free card has its charms. But eight-high never wins by checking, and they'd fold a lot of better hands for $13.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "best",
                why: "Ace-highs and queen-highs fold, and they're all beating you. When you're called you've got eight outs and two cards coming.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "It gets the same folds from the junk and leaves you against kings with a bigger pot and no pair.",
              },
            ],
            explain:
              "Two ways to win, so it doesn't need either to work all the time. Nearly every hand they fold here was ahead of you, which is the nice thing about eight-high.",
          },
        },
      ],
    },
    {
      id: "turn",
      title: "It gets better",
      table: stop(eightSeven, "turn", 1),
      blocks: [
        {
          kind: "question",
          question: {
            id: "count-outs",
            think: "predict",
            concepts: ["out", "combo-draw"],
            kind: "number",
            prompt:
              "They call. The turn's the [2s], so now you've got spades too. How many cards make you a straight or a flush?",
            hint: "Nine spades, plus the fives and tens that aren't spades.",
            answer: 15,
            within: 0,
            unit: "outs",
            explain:
              "Nine spades. Then four fives and four tens, less the two that are spades you've already counted. 15 of the 46 cards you can't see, close to a third.",
          },
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["semi-bluff", "barrel"],
            kind: "act",
            prompt: "They check again. $47 in the middle, $277 behind. What do you do, and why?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Free look at fifteen outs, and it's the better play against somebody who won't fold anything here. When you miss, though, the river's a harder sell.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.85,
                verdict: "best",
                why: "The hands that called the flop out of habit start folding. The rest call into a pot you'll win a third of the time by drawing out.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$277 to win $47. Kings were calling, and now they're calling for everything.",
              },
            ],
            explain:
              "This bet does two jobs. It folds some hands now, and it makes the pot big enough that a river bet can hurt. Most of the time you'll miss and be holding eight-high with a decision, so think about that river **now**: do you like the idea of firing at this person?",
          },
        },
      ],
    },
    {
      id: "what-the-turn-costs",
      title: "What the turn bet has to do",
      table: stop(eightSeven, "turn", 1),
      blocks: [
        {
          kind: "math",
          title: "$40 into $47",
          lines: [
            {
              say: "With no outs at all, it has to work",
              sum: "40 / (40 + 47)",
              is: 46,
              unit: "%",
            },
            {
              say: "But called, the river still makes your hand",
              sum: "15 / 46",
              is: 33,
              unit: "%",
            },
            {
              say: "And called, the pot you're playing for is",
              sum: "47 + 40 + 40",
              is: 127,
              unit: "$",
            },
            { say: "A third of that is", sum: "127 * 15 / 46", is: 41, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "So the times they call, you roughly get your $40 back just from the cards you'll hit. Not to the dollar: once in a while you'll make a small flush and lose to a bigger one, and when you hit you'll often win another bet.\n\nIt's tempting to stop there and say every fold is free money.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Help first, then hope",
          text: "Bet the hands that can still get there. If they fold, good. If they call, you're buying a ticket, not begging.",
        },
      ],
    },
    {
      id: "or-take-the-card",
      title: "But the card was free",
      table: stop(eightSeven, "turn", 1),
      blocks: [
        {
          kind: "text",
          text: "Checking is worth something too. The same fifteen cards come, and they don't cost $40. So the bet has to do better than that, not better than nothing.",
        },
        {
          kind: "math",
          title: "Bet, or take the card?",
          lines: [
            { say: "Check: a third of the $47", sum: "47 * 15 / 46", is: 15, unit: "$" },
            { say: "Bet and get called: about", sum: "41 - 40", is: 1, unit: "$" },
            { say: "Bet and they fold", sum: "47", is: 47, unit: "$" },
            {
              say: "Folds the bet needs to beat the check",
              sum: "(15 - 1) / (47 - 1)",
              is: 30,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "Three folds in ten, where a hand with no outs needed nearly five. This person calls turns with any pair and any straight draw, so three in ten is about what you'll get, and the bet and the check are close. What tips it is the river: the bigger pot when you hit, and the missed {gutshot|gutshots} they brought along when you don't.",
        },
      ],
    },
    {
      id: "river-read",
      title: "And you miss",
      table: { spot: eightSeven },
      blocks: [
        {
          kind: "text",
          text: "Three of diamonds. You've got eight-high, there's $127 in the middle, and they check for the third time. On the flop the draw did half your thinking. Now it's only about them.",
        },
        {
          kind: "question",
          question: {
            id: "river-range",
            think: "read",
            concepts: ["range", "fold-equity"],
            kind: "sort",
            prompt: "They called $13 and $40. Say you bet about $95. Who folds?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "some", label: "Some fold" },
              { id: "calls", label: "Calls" },
            ],
            items: [
              {
                id: "missed",
                label: "Q-J, Q-T, J-T, T-8, 8-7",
                hands: "QJ, QT, JT, T8, 87",
                in: "folds",
                why: "All missed, and nearly all of it is winning if you check.",
              },
              {
                id: "sixes",
                label: "A-6, 8-6, 7-6 and 6-5 suited",
                hands: "A6, 86s, 76s, 65s",
                in: "folds",
              },
              { id: "small", label: "8-8, 7-7, 5-5, 4-4", hands: "88, 77, 44-55", in: "folds" },
              {
                id: "nines",
                label: "A nine, or T-T",
                hands: "A9, Q9, J9, T9, 98, TT",
                in: "some",
                why: "They let small pairs go on the river. A nine is the edge of it.",
              },
              { id: "kings", label: "A king", hands: "KQ, KJ, KT", in: "calls" },
              {
                id: "big",
                label: "K-9, sets and the odd K-6",
                hands: "K9, K6s, 66, 33, 22",
                in: "calls",
              },
            ],
            explain:
              "106 hands fold, 56 call, and 63 are thinking about it. Notice who's in the first pile: queen-high. Even their busted draws beat you, so they count as folds you need.",
          },
        },
      ],
    },
    {
      id: "river-move",
      title: "Finish, or let it go?",
      table: { spot: eightSeven },
      blocks: [
        {
          kind: "question",
          question: {
            id: "river-act",
            think: "choose",
            concepts: ["break-even", "bluff", "barrel"],
            kind: "act",
            prompt:
              "$127 in the middle, $237 behind. This person pays turns with all sorts, then lets the small stuff go on the river. What do you do, and why?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It costs nothing, and if you doubt they'd call the turn with a gutshot, there's a lot less to fold. Eight-high wins about one time in thirty, though.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Folds the busted draws, and that alone just pays for it. The small pairs might look you up for $40.",
              },
              {
                id: "most",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "Draws, sixes and small pairs all go. That's nearly half their hands, before a single nine has thought better of it.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "$237 to win $127 has to work 65% of the time. The first pile gets you to 47, so you'd need nearly every nine to go too. They might. It's a lot to hang on a guess.",
              },
            ],
            explain:
              "$95 into $127 needs to work 43% of the time. The draws, sixes and small pairs are 106 of the 225 hands, 47% by themselves. Add a third of the nines and you're at 56%.\n\nLook at what that leans on. More than half of those 106 are missed gutshots that paid $40 on the turn, and most people don't. This one does. Against somebody who calls the flop loosely and then tightens up, you'd be under 40% and you'd check.",
          },
        },
        {
          kind: "compare",
          head: ["You bet", "Needs", "Who goes", "Gets"],
          rows: [
            ["$40", "24%", "The busted draws", "About 31%"],
            ["$95", "43%", "Draws, sixes, small pairs, some nines", "47% to 60%"],
            ["$237", "65%", "All that, and nearly every nine", "75% at the very best"],
          ],
          note: "Counted from the hands above. It's a guess about a person written as a number, so leave some slack.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Holding their folds",
          text: "You've got an eight and a seven, so they have fewer T-8s and 8-7s to fold. It's a small thing: a few hands out of two hundred. It matters less than whether you're right about who called the turn.",
        },
      ],
    },
    {
      id: "before-they-act",
      title: "Your chips are in. Was it right?",
      table: { spot: eightSeven },
      blocks: [
        {
          kind: "text",
          text: "You slide out $95 and they go quiet. Before they do anything, answer this.",
        },
        {
          kind: "question",
          question: {
            id: "was-it-right",
            think: "choose",
            concepts: ["bluff", "variance"],
            kind: "choice",
            prompt: "What would make this a good bluff?",
            options: [
              {
                id: "they-fold",
                label: "They fold",
                verdict: "wrong",
                why: "They might fold a king to a phone call from home. You'd still want to know if $95 was a good idea.",
              },
              {
                id: "enough",
                label: "They'd fold often enough with the hands they get here with",
                verdict: "best",
                why: "And you know that part already. You did it before you bet.",
              },
              {
                id: "line",
                label: "I bet every street, so the story hangs together",
                verdict: "wrong",
                why: "It helps, against somebody listening. A rec with a king is mostly listening to the king.",
              },
            ],
            explain:
              "Say it works 55 times in 100. Then it loses 45 times, and you'll have to turn over eight-high for each of them. That's not a bad bluff caught. That's the 45.\n\nSo decide now. When the cards come up, the answer stays the same.",
          },
        },
      ],
    },
    {
      id: "replay",
      title: "Same hand, different endings",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "87-replay",
            title: "Eight-seven on the river",
            start: {
              table: { spot: eightSeven },
              question: {
                id: "87-start",
                think: "choose",
                concepts: ["bluff", "break-even"],
                kind: "act",
                prompt: "The [3d], $127 in the middle, the one who folds small pairs.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "You keep your $95. Nearly half their hands were ready to leave, though.",
                  },
                  {
                    id: "most",
                    act: "bet",
                    size: 0.75,
                    verdict: "best",
                    why: "Needs 43%, gets more than half.",
                  },
                  {
                    id: "third",
                    act: "bet",
                    size: 0.33,
                    verdict: "fine",
                    why: "Enough for the busted draws and not much else.",
                  },
                ],
                explain: "The number to beat, the hands that fold, a bet.",
              },
            },
            twists: [
              {
                id: "the-five",
                changes: "board",
                from: "start",
                say: "The river's the [5d]. You got there.",
                table: { spot: eightSevenFive },
                question: {
                  id: "87-five",
                  think: "choose",
                  concepts: ["value-target", "nuts"],
                  kind: "act",
                  prompt: "They check. Nine-high straight, the best hand there is.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You've got the nuts, last to act. Checking wins the pot and nothing else.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "Gets calls from nines and sixes. The kings had more in them.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "Kings pay it, and so do some of the nines. It's also what you'd have bet with nothing.",
                    },
                  ],
                  explain:
                    "Now you want the kings and nines you were hoping to lose. Handy that the size comes out about the same. This rec won't be comparing, but if there's a reg at the table, they are.",
                },
                shift:
                  "Their hands barely moved. You flipped sides: the people who made it a hard bluff make it a good value bet.",
              },
              {
                id: "the-nine",
                changes: "board",
                from: "start",
                say: "The river's the [9d]. You missed, and the nine paired.",
                table: { spot: eightSevenNine },
                question: {
                  id: "87-nine",
                  think: "choose",
                  concepts: ["bluff", "fold-equity", "scare-card"],
                  kind: "act",
                  prompt: "They check. $127 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "If you think they'd rarely call twice with a straight draw, this is right. There's less to fold than there was.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "best",
                      why: "The draws that missed are about a third of what's left, and they fold to $40 as happily as to $95.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "fine",
                      why: "Still works about often enough, if the sixes and small pairs go. You've lost the nines you were hoping to push.",
                    },
                  ],
                  explain:
                    "The group the big bet was leaning on was the nines. They've got three of a kind now and they're staying. What's left to fold is the busted draws, and those don't care about the price. So pay less for them.",
                },
                shift:
                  "Same eight-high, same person. The hands in the middle moved from “might fold” to “can't”, so the extra $55 stopped buying much.",
              },
              {
                id: "the-caller",
                changes: "player",
                from: "start",
                say: "Back to the [3d]. Now it's someone who called $90 with third pair an hour ago, and was right.",
                table: { spot: eightSevenHero },
                question: {
                  id: "87-caller",
                  think: "choose",
                  concepts: ["bluff", "read"],
                  kind: "act",
                  prompt: "Same pot. They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "The sixes and nines are calling tonight. You've got eight-high and nobody left to scare. Shrug, lose, next hand.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "If every busted draw on that list is really there, that's 31% against a price of 24%, and it beats checking by a few dollars. You've only seen this one call with pairs, though.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "You need 43% and you've got the busted draws. They got paid for a {hero-call|hero call} an hour ago. They're hoping for another.",
                    },
                  ],
                  explain:
                    "The flop and turn bets were fine. They had help. The river bet never had any, and this time the person has told you they don't fold pairs. Giving up here is the same skill as firing was in the first one.",
                },
                shift:
                  "The cards and the pot are the same. What went is everything you knew about the other person: they pay the turn with gutshots, and they fold small pairs. Those two sentences were holding the bluff up.",
              },
            ],
            lesson:
              "One draw, four rivers' worth of decisions, and your own hand decided only one of them. Ask who folds, count them, then either fire or don't. Both get full marks.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Flop and turn: bet because you can still get there. River: bet because of who folds.",
    "Name the hands that go, then check the number. No names, no bluff.",
    "Decide if it was right before they act. The answer doesn't change when they call.",
    "Giving up on the river after two good bets isn't chickening out.",
  ],
  drills: [
    {
      id: "one-to-finish",
      table: { spot: sixFive },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "65-flop",
          at: { street: "flop", acts: 1 },
          think: "choose",
          concepts: ["semi-bluff", "flush-draw"],
          kind: "act",
          prompt: "$1/$2, $300 each. A flush draw on the button. They check. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You'll see the turn. You'll also still have six-high.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Ace-highs and king-highs fold and nine hearts do the rest.",
            },
            {
              id: "big",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "This person folds to big bets, and you'd be using that up on a $21 pot.",
            },
          ],
          explain:
            "Bet with help. And notice what you know about them: small is fine, big is frightening. Keep that for later.",
        },
        {
          id: "65-turn",
          at: { street: "turn", acts: 1 },
          think: "choose",
          concepts: ["barrel", "semi-bluff"],
          kind: "act",
          prompt:
            "They call $13. The turn's the [2s], which gives you a straight draw as well. They check. $47 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Cheap, and it makes a river bluff look like exactly that.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Twelve cards help you, and it builds a pot that makes the river bet a serious number.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It would fold a lot. It also risks $277 for $47.",
            },
          ],
          explain: "Any heart, any four: twelve outs. The bet's for the river as much as for now.",
        },
        {
          id: "65-river",
          think: "choose",
          concepts: ["bluff", "break-even", "scare-card"],
          kind: "act",
          prompt:
            "They call $35. The river's the [Kc]. Nothing. They check. $117 in the middle, $242 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Six-high, and an overcard they're frightened of, and a person who folds top pair to big bets.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "They call that. They've been calling $35 all night. It's the number they like.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Has to work half the time. Eights, small pairs and missed draws are more than that, and the jacks are wobbling.",
            },
          ],
          explain:
            "Who called twice? Jacks, eights, pairs like tens, and draws. The king didn't help many of those, and you'd bet a king here. Against a person who's shown you that fold three times, it's a pot-sized bet. Against somebody you've never seen do it, you'd need them to let a good few jacks go on trust, and you'd check. Against a station it's a check, with the same cards and the same king.\n\nThe help ran out, so the reason had to change, and the new one came from watching a hand you weren't in.",
        },
      ],
    },
    {
      id: "one-to-stop",
      table: { spot: aceJackAir },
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
          id: "aj-air-flop",
          at: { street: "flop", acts: 1 },
          think: "choose",
          concepts: ["c-bet", "fold-equity"],
          kind: "act",
          prompt:
            "You raised, they called, and you've missed [Kd 7h 3c]. They check. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Ace-high wins a few of these for free.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "All the queen-highs, jack-highs and worse go for $11. That's a lot of what a big blind has.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "The same hands fold to $11. The kings and sevens don't fold to either.",
            },
          ],
          explain:
            "One cheap shot at a dry board. What matters is what you do after it gets called.",
        },
      ],
      whatIf: {
        id: "aj-stop-run",
        title: "Ace-jack with no pair",
        start: {
          table: { spot: aceJackAir },
          question: {
            id: "aj-air-turn",
            think: "choose",
            concepts: ["barrel", "showdown-value"],
            kind: "act",
            prompt:
              "They call $11. The turn's the [7s]. They check. $43 in the middle, $279 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Kings stay. Sevens have three of them. The hands that would fold are mostly worse aces, and you beat those already.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.55,
                verdict: "wrong",
                why: "Name the hand that folds and beats you. Fives, maybe. It's a short list for $25.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "Now you're turning ace-high into seven-high. The kings are still here.",
              },
            ],
            explain:
              "About four in ten of what called has a king or a seven, and isn't going anywhere. The rest is small pairs, which might fold, and ace-highs, which you're beating. You've got no draw to help you. This is where a bluff should end.",
          },
        },
        twists: [
          {
            id: "aj-air-queen",
            changes: "board",
            from: "last",
            say: "Say the turn had been the [Qh].",
            table: { spot: aceJackAirQueen },
            question: {
              id: "aj-air-queen",
              think: "choose",
              concepts: ["semi-bluff", "gutshot", "scare-card"],
              kind: "act",
              prompt: "Still $43 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Ace-high with four tens to hit. A free card isn't bad.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.65,
                  verdict: "best",
                  why: "Sevens and small pairs now have two bigger cards to look at, and any ten makes you the best straight.",
                },
                { id: "shove", act: "allin", verdict: "wrong", why: "It's still a pot of $43." },
              ],
              explain:
                "Two things turned up at once: hands that can fold (a seven, fives, eights) and a way to win when they don't (four tens). You need at least one of those to fire again. Both is better.",
            },
            shift:
              "Your hand still isn't a pair. But the seven made their middling hands stronger, and the queen makes the same hands weaker.",
          },
        ],
        lesson:
          "One bet is a question. The second needs a reason: somebody who folds, or a card you can hit. When you've got neither, check and mean it.",
      },
    },
    {
      id: "one-to-skip",
      table: { spot: queenJackAir },
      tags: {
        level: 1,
        players: ["station"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "qj-flop",
          at: { street: "flop", acts: 1 },
          think: "choose",
          concepts: ["station", "bluff"],
          kind: "act",
          prompt: "Queen-jack on [9h 7h 6c]. They check to you. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "On this board they've got a pair, a heart or two, or a card that might make a straight. All of it's staying.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "It has to work a quarter of the time. On a dry ace-high flop even a station misses and lets it go. Here maybe one hand in seven does.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "wrong",
              why: "They don't hear the volume. The same hands call, and you've paid more to find out.",
            },
          ],
          explain:
            "Two things kill this one: who they are, and how much of the deck fits this flop. Some bluffs need stopping. This one shouldn't start.",
        },
        {
          id: "qj-turn",
          at: { street: "turn", acts: 1 },
          think: "choose",
          concepts: ["free-card", "open-ender"],
          kind: "act",
          prompt:
            "It checks through. The turn's the [Ts], so now an eight or a king makes you a straight. They check. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Eight cards make your hand, and the next one's free.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "wrong",
              why: "Against someone who folds, a fine bet. Here you're paying for a card you could have for nothing, and anybody with an eight is already there.",
            },
          ],
          explain:
            "A draw is a reason to bet when they might also fold. Take that away and it's a reason to look for free.\n\nYour hand got a lot better and the answer didn't change. The reason for checking was never your hand.",
        },
        {
          id: "qj-river",
          think: "choose",
          concepts: ["inelastic", "value-target", "overbet"],
          kind: "act",
          prompt:
            "It checks through again. The river's the [Kd]. They check. King-high straight, the best hand there is, and $21 to show for it. $190 behind.",
          options: [
            {
              id: "small",
              act: "bet",
              size: 0.4,
              verdict: "wrong",
              why: "All that patience for eight dollars.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "Paid by anything with a pair. You've seen what they pay, though.",
            },
            {
              id: "triple",
              act: "bet",
              size: 3,
              verdict: "best",
              why: "Any eight has a straight, and there are kings, two pairs and tens as well. The pot's small, so bet what the hand's worth and forget the pot.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "The eights call this too, and one of those pays for a lot of folds. You'll lose the sevens and sixes, even here.",
            },
          ],
          explain:
            "The habit that made the flop bluff silly is the one paying you now. You didn't have to outplay anybody. You waited until you had something to sell them.",
        },
      ],
    },
    {
      id: "count-then-act",
      table: { spot: sixFiveSpades },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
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
            "You bet a flush draw twice and missed. $119 in the middle. If you bet $80 now, how often does it have to work?",
          hint: "The bet, over the bet plus the pot.",
          answer: 40,
          within: 2,
          unit: "%",
          explain: "80 out of 199, which is 40%.",
        },
        {
          id: "count",
          think: "read",
          concepts: ["fold-equity", "range"],
          kind: "sort",
          prompt:
            "They called $14 and $35 on ten-nine-high, and the river's the [Qd]. You've seen them pay a river with second pair. So $80 does what?",
          buckets: [
            { id: "folds", label: "Folds" },
            { id: "stays", label: "Stays" },
          ],
          items: [
            {
              id: "missed",
              label: "8-7, 7-6 suited and missed spades",
              hands: "87, 86s, 76s, J7s, As8s, As7s, As3s, Ks8s, Ks7s, Ks3s, 8s3s",
              in: "folds",
            },
            { id: "small", label: "8-8, 7-7, 6-6, 5-5, A-4", hands: "55-88, A4", in: "folds" },
            {
              id: "nines",
              label: "A nine",
              hands: "A9, K9, J9, 98",
              in: "stays",
              why: "It's third pair now, but they called twice with it and this is the person who pays with second.",
            },
            { id: "tens", label: "A ten", hands: "AT, KT, JT, T8", in: "stays" },
            {
              id: "queens",
              label: "A new pair of queens",
              hands: "KQ, QJ, Q8",
              in: "stays",
              why: "They were drawing on the flop. The card you were hoping would scare people is their hand.",
            },
            {
              id: "big",
              label: "Two pair, straights, sets",
              hands: "KJ, J8, QT, Q9, T9, 44, 22",
              in: "stays",
            },
          ],
          explain:
            "63 fold and 197 don't. That's 24%. Even if half the nines had second thoughts it'd be 87 out of 260, a third.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "break-even"],
          kind: "act",
          prompt: "So?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You need 40% and you've got something like a quarter. The queen was a good card for calling hands and a bad one for you.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.67,
              verdict: "wrong",
              why: "A missed draw isn't a reason to bluff by itself. You did the count. Believe it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$241 to win $119 needs to work two times in three.",
            },
          ],
          explain:
            "The queen looks scary, and it's their card: K-Q, Q-J and J-8 all improved. And there's nobody in particular you can name who lets go for $80. If you'd seen this person fold nines, count again: that pile's 48 hands and it changes the answer.",
        },
      ],
    },
    {
      id: "rivers-that-end-it",
      table: stop(sixFive, "turn", 1),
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
          id: "end-it",
          think: "predict",
          concepts: ["scare-card", "bluff"],
          kind: "pick",
          prompt:
            "Before you bet this turn, look ahead. You'll miss about three times in four. Which rivers would make you **give up**?",
          options: [
            {
              id: "eight",
              label: "[8s]",
              right: true,
              why: "The biggest pile of hands you wanted to fold just made three of a kind.",
            },
            {
              id: "ace",
              label: "[Ad]",
              right: false,
              why: "Eights and jacks hate it. You'd have some aces.",
            },
            {
              id: "king",
              label: "[Ks]",
              right: false,
              why: "An overcard to every pair they've got.",
            },
            {
              id: "ten",
              label: "[Ts]",
              right: true,
              why: "J-T and T-8 made two pair, Q-9 made a straight and T-9 a better pair. Their draws got there and yours didn't.",
            },
            {
              id: "four",
              label: "[4c]",
              right: false,
              why: "That's your straight. Bet, and enjoy yourself.",
            },
          ],
          explain:
            "A good river for bluffing leaves their eights and jacks where they are and puts something above them. A bad one improves them. If most rivers were bad ones, that would be a reason to check now.",
        },
      ],
    },
    {
      id: "which-one-checks",
      table: { spot: vary(eightSeven, { id: "whole-hand.a4-missed-spades", cards: "As 4s" }) },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "a4-beats",
          think: "read",
          concepts: ["showdown-value", "range"],
          kind: "pick",
          prompt:
            "Same board and bets as eight-seven, but you missed with [As 4s]. Which of the hands that would fold are you already beating?",
          options: [
            { id: "qj", label: "[Qh Jd]", right: true },
            { id: "jt", label: "[Jc Th]", right: true },
            {
              id: "a6",
              label: "[Ac 6d]",
              right: false,
              why: "A pair of sixes is a pair of sixes.",
            },
            { id: "t8", label: "[Td 8d]", right: true },
            { id: "sevens", label: "[7c 7d]", right: false },
          ],
          explain:
            "All the busted straight draws. With eight-high those folds were profit. With ace-high, you're buying pots you'd already won.",
        },
        {
          id: "a4-act",
          think: "choose",
          concepts: ["bluff", "showdown-value"],
          kind: "act",
          prompt: "$127 in the middle. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You win around three times in ten by turning it over. Only the pairs are worth folding out, and that's a smaller group.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "This one folds the busted draws and nothing else. You beat the busted draws.",
            },
            {
              id: "most",
              act: "bet",
              size: 0.75,
              verdict: "fine",
              why: "It can still make money if the sixes, small pairs and nines go. You're giving up a hand that wins sometimes to do it.",
            },
          ],
          explain:
            "Same story, same person, and a different answer, because ace-high has somewhere to go besides bluffing. Bluff the hands that can't win any other way first.",
        },
      ],
    },
    {
      id: "called-was-it-wrong",
      tags: { level: 1 },
      questions: [
        {
          id: "called",
          think: "choose",
          concepts: ["variance", "bluff"],
          kind: "choice",
          prompt:
            "You counted that about 55% of their hands fold, needed 43%, and bet. They called with a king and showed it to the table. What do you do with that?",
          options: [
            {
              id: "stop",
              label: "Stop bluffing this person",
              verdict: "wrong",
              why: "Because they called with top pair? You said they would. If they'd shown a six, now you've learned something.",
            },
            {
              id: "again",
              label: "Bluff the next one to get it back",
              verdict: "wrong",
              why: "The next one needs its own count. This one doesn't owe you anything.",
            },
            {
              id: "nothing",
              label: "Nothing. Kings were in the count",
              verdict: "best",
              why: "You had them down as calling. One of them called.",
            },
          ],
          explain:
            "The showdown tells you about **them**. A king is what you expected, so there's no news. A six or a pair of fives would be: they don't fold small pairs after all, and the next count changes.",
        },
      ],
    },
    {
      id: "nobody-to-fold",
      table: { spot: kingQueenCrowd },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "crowd-who",
          think: "predict",
          concepts: ["multiway", "bluff"],
          kind: "choice",
          prompt:
            "King-queen on ace-high. A station and a rec both check. For a bet to work, what has to happen?",
          options: [
            {
              id: "both",
              label: "Both of them have to miss, and both have to fold",
              verdict: "best",
              why: "And one of them hardly folds at all.",
            },
            {
              id: "rec",
              label: "The rec folds. The station will call and I'll outplay them",
              verdict: "wrong",
              why: "With king-high, to someone who calls you down with eights. There's no outplaying in that seat.",
            },
            {
              id: "ace",
              label: "Neither of them has an ace",
              verdict: "wrong",
              why: "It would be a start. Eights and fives call too.",
            },
          ],
          explain:
            "Even if each folded half the time, both would fold only a quarter of the time. This isn't half each.",
        },
        {
          id: "crowd-act",
          think: "choose",
          concepts: ["multiway"],
          kind: "act",
          prompt: "$43 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "No draw, no pair, no folds. You raised a good hand and missed. It happens more often than not.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "The rec might go. The station won't, and now you're in a bigger pot with king-high.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "wrong",
              why: "You'd need this to work almost half the time.",
            },
          ],
          explain:
            "One second, check, and watch the turn. You raised before the flop. That's not a loan you have to repay here.",
        },
      ],
    },
  ],
};

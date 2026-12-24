import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tag } from "./spots";

/** One quiet river, no straights and no flushes, and one caller who does the sum. */
const queenTen: Spot = {
  id: "bet-sizing.qt-two-prices",
  stack: 300,
  hero: "BTN",
  cards: "Qh Th",
  villains: { BB: { type: "reg", notes: "Counts the pot before every call, lips moving." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 9s 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "7c", acts: "BB check" },
  },
};
const threes = vary(queenTen, { id: "bet-sizing.33-two-prices", cards: "3h 3d" });
const jackTen = vary(queenTen, { id: "bet-sizing.jt-two-prices", cards: "Jh Th" });
const jacks = vary(queenTen, { id: "bet-sizing.jj-two-prices", cards: "Jh Jc" });
const queenTenStation = vary(queenTen, {
  id: "bet-sizing.qt-two-prices-station",
  villains: {
    BB: { type: "station", notes: "Called $20 with a nine tonight. Called $90 with a nine, too." },
  },
});
const jackTenStation = vary(queenTenStation, {
  id: "bet-sizing.jt-two-prices-station",
  cards: "Jh Th",
});

/** The drills' river: king-high, nothing gets there. */
const kingJack: Spot = {
  id: "bet-sizing.kj-three-people",
  hero: "CO",
  cards: "Kh Jh",
  villains: { BB: { type: "reg", notes: "Studies. Lets one pair go when the bet gets big." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd 8s 4c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 25, BB call" },
    river: { card: "Tc", acts: "BB check" },
  },
};
const kingJackStation = vary(kingJack, {
  id: "bet-sizing.kj-three-people-station",
  villains: { BB: { type: "station", notes: "Paid $100 with a pair of eights on Tuesday." } },
});
const kingJackScared = vary(kingJack, {
  id: "bet-sizing.kj-three-people-scared",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Slides top pair into the muck whenever a river bet gets near $90. Sighs. You've seen it four or five times.",
    },
  },
});
const sevenSixScared = vary(kingJackScared, {
  id: "bet-sizing.76-three-people-scared",
  cards: "7h 6h",
});

export const twoShapes: Lesson = {
  id: "bet-sizing.two-shapes",
  title: "Which hands come along?",
  asks: "If I'm betting this much, which of my hands should be in it?",
  summary:
    "Small bets take the whole top of your range. Big ones leave a hole, if they fold right.",
  teaches: ["linear", "polar", "balance"],
  steps: [
    {
      id: "queen-ten",
      title: "Queen-ten, two prices",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "So far the size has come from *their* hands. Now turn around and look at yours.\n\nTop pair, a so-so kicker, a river that changed nothing. $95 in the middle. This is a careful one: the more you ask, the better the hand they want before they pay.",
        },
        {
          kind: "question",
          question: {
            id: "thirty-or-ninety-five",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "value-target"],
            prompt: "They check. What do you do with it?",
            hint: "Which worse hands pay each one?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Safe, and there's a pile of nines over there that would have paid you something.",
              },
              {
                id: "small",
                act: "bet",
                to: 30,
                verdict: "best",
                why: "Nines and worse queens can live with $30.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Say the worse hand that this person calls $95 with. It's a short list.",
              },
            ],
            explain:
              "Nothing's wrong with your hand. It's just that a big bet, against somebody who folds properly, goes looking for people who beat it. Let's put numbers on that, because the same thing happens to a whole group of your hands at once.",
          },
        },
      ],
    },
    {
      id: "who-pays-what",
      title: "What they pay with",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "Here's what this person brings to the river, more or less. They'd have raised a set on some boards; on one this dry a few of them are still sitting there.",
        },
        {
          kind: "question",
          question: {
            id: "careful-caller",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "combo"],
            prompt: "$30 or $95 into $95. What does each group do?",
            buckets: [
              { id: "both", label: "Pays either" },
              { id: "small", label: "Pays $30 only" },
              { id: "neither", label: "Folds to both" },
            ],
            items: [
              {
                id: "monsters",
                label: "Two pair, and sets that kept quiet",
                hands: "Q9s, Q7s, 97s, 33, 22",
                in: "both",
              },
              { id: "good-queens", label: "K-Q and Q-J", hands: "KQo, QJ", in: "both" },
              {
                id: "weak-queens",
                label: "Q-T, Q-8, Q-6",
                hands: "QT, Q8s, Q6s",
                in: "small",
                why: "Top pair and not happy about it. They paid you twice already.",
              },
              { id: "nines", label: "Every nine", hands: "A9, K9, J9, T9, 98s", in: "small" },
              {
                id: "missed",
                label: "J-T, K-J, J-8 that missed",
                hands: "JT, KJs, J8s",
                in: "neither",
              },
            ],
            explain:
              "82 hands pay $30. 24 pay $95. The 58 that left were nearly all hands your queen-ten was beating.",
          },
        },
      ],
    },
    {
      id: "win-when-called",
      title: "How often you win when they call",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "compare",
          head: ["You hold", "Called for $30", "Called for $95"],
          rows: [
            ["3-3, a set", "100%", "100%"],
            ["A-Q", "87%", "56%"],
            ["K-Q", "84%", "44%"],
            ["Q-T", "67%", "0%"],
            ["J-J", "50%", "0%"],
            ["A-9", "36%", "0%"],
          ],
          note: "Against the two lists you just sorted.",
        },
        {
          kind: "text",
          text: "You're last to act on the river, so if you check, you see their cards for free. A bet for value has to improve on that: when it's called, you need to win **more than half** the time. Under half, you're paying better hands to call. (That assumes nobody raises you and nothing better folds, which is about right on this river.)\n\nRun your finger down each column and stop at 50%.",
        },
        {
          kind: "question",
          question: {
            id: "stop-at-half",
            kind: "pick",
            think: "choose",
            concepts: ["value-bet", "linear", "polar"],
            prompt: "Which of these win more than half the time when $95 gets called?",
            options: [
              { id: "threes", label: "[3h 3d]", right: true },
              { id: "ace-queen", label: "[Ah Qc]", right: true, why: "56%. Just." },
              {
                id: "king-queen",
                label: "[Kh Qc]",
                right: false,
                why: "44%. It's a lovely $30 bet, though.",
              },
              { id: "queen-ten", label: "[Qh Th]", right: false },
              {
                id: "jacks",
                label: "[Jh Jc]",
                right: false,
                why: "It goes from a coin flip to dead by asking for more.",
              },
            ],
            explain:
              "At $30 the line runs down past queen-ten. At $95 it stops at ace-queen. Your cards are the same in both columns. The line moved because *their* list got shorter.\n\nNow the second question, the one people skip. Clearing half says $95 beats checking. Does it beat $30? For ace-queen, count the calls you win less the calls you lose.",
          },
        },
      ],
    },
    {
      id: "best-price",
      title: "Passing isn't the same as best",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "math",
          title: "Ace-queen, over everything they could have",
          lines: [
            { say: "$30: wins 74, loses 11", sum: "(74 - 11) * 30", is: 1890, unit: "$" },
            { say: "$95: wins 14, loses 11", sum: "(14 - 11) * 95", is: 285, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Not close. Ace-queen *can* bet $95, and it gives away most of its money by doing it. It's a $30 hand here.\n\nThrees come out level: 99 calls at $30 is $2,970, 30 calls at $95 is $2,850. Pocket nines are the hand that truly wants the big one, because they're holding the nines that would have paid the small one.\n\nSo half is the first test. Then you compare prices.",
        },
      ],
    },
    {
      id: "small-list",
      title: "$30: straight down the list",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "range",
          title: "What you'd bet for $30",
          board: "Qd 9s 3c 2h 7c",
          layers: [
            { label: "Great", range: "99, 77, 33, 22, Q9s, Q7s, 97s", tone: "value" },
            { label: "Good", range: "AQ, KQ", tone: "accent" },
            { label: "Decent", range: "QJ, QT, Q8s", tone: "medium" },
          ],
          note: "69 hands. Jacks and tens are right on the line, so leave them out or put them in.",
        },
        {
          kind: "text",
          text: "Start at the best hand, work down, stop when worse hands stop paying. No gaps. That's a {linear} range, and it goes with a small bet because the small bet keeps the worse hands around for your decent ones to beat.\n\nNotice what it does for your good hands too. When you bet $30 with a set, it's in there with sixty other hands. A nine calls because $30 is cheap and you might have missed something.\n\nYou haven't, by the way. There isn't a bluff on that list, so against someone who worked it out a nine should fold. Until they do, leave it as it is.",
        },
      ],
    },
    {
      id: "big-list",
      title: "$95: a hole in the middle",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "range",
          title: "What you'd bet for $95",
          board: "Qd 9s 3c 2h 7c",
          layers: [
            { label: "For value", range: "99, 77, 33, 22, Q9s, Q7s, 97s", tone: "value" },
            { label: "Not this time", range: "AQ, KQ, QJ, QT, Q8s, JJ, TT", tone: "gone" },
            { label: "Missed draws", range: "JT", tone: "air" },
          ],
        },
        {
          kind: "text",
          text: "Eighteen hands for value, sets and two pair. King-queen down to tens have stepped out, since nothing worse pays them, and ace-queen has gone back to $30 where it earns more.\n\nAnd something has come *in*, from the very bottom: jack-ten, which missed. It hardly ever wins by checking, and $95 folds every nine and the shaky queens. Great hands, no middle, nothing hands. That's {polar}.",
        },
        {
          kind: "question",
          question: {
            id: "how-many-bluffs",
            kind: "number",
            think: "predict",
            concepts: ["balance", "bluff-to-value"],
            prompt:
              "Someone holding a nine is looking at $95 to win the $190 out there. You have 18 value hands in this bet. How many bluffs would leave that nine with no good answer, calling and folding worth the same?",
            hint: "How often does the nine have to be good? Make your bluffs that share of the whole bet.",
            answer: 9,
            within: 1,
            unit: "combos",
            explain:
              "They pay $95 for a $285 pot, so they need to be good one time in three. 9 bluffs out of 27 is a third: one for every two good hands. There are 16 ways to hold jack-ten, so that's about half of them.\n\nFewer bluffs and they can fold every nine and never regret it. More, and they should call with all of them. At one in three it makes no difference what they do, which is what people mean by {balance|balanced}. For $30 it'd be about one bluff to four good hands, because a small bet gives them a better price.",
          },
        },
      ],
    },
    {
      id: "both-sides-reprice",
      title: "The book, and this person",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "A balanced player on the other side does the same sum backwards. If they fold too much, you print money with jack-ten. If they call too much, you print it with threes. So the book says to keep this much:",
        },
        {
          kind: "math",
          title: "How much of their range should keep calling",
          lines: [
            { say: "Facing $30 into $95", sum: "95 / (95 + 30)", is: 76, unit: "%" },
            { say: "Facing $95 into $95", sum: "95 / (95 + 95)", is: 50, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Getting pickier as the price goes up is called **re-pricing**. Now hold this person up against it. When you have jack-ten they've got 105 hands. 90 of them pay $30, which is plenty. 30 of them pay $95, and that's 29%, a long way under half. Careful, and they've overdone it.\n\nThat's where the money in jack-ten comes from: $95 has to work half the time and works about seven times in ten. So forget nine bluffs. Against this person fire all sixteen, until they catch on.\n\nEither way the hole in your range is there because the caller got pickier. Keep hold of that, because we're about to change the caller.",
        },
      ],
    },
    {
      id: "nobody-told-them",
      title: "Now sit a station there",
      table: { spot: queenTenStation },
      blocks: [
        {
          kind: "text",
          text: "Same river, same queen-ten, same $95. This person paid $20 with a nine tonight and $90 with a nine. Nobody has told them they're supposed to get pickier.",
        },
        {
          kind: "question",
          question: {
            id: "queen-ten-again",
            kind: "act",
            think: "choose",
            concepts: ["inelastic", "station", "linear"],
            prompt: "They check. Queen-ten.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "The easiest customer in the room, and you're letting them look for free.",
              },
              {
                id: "small",
                act: "bet",
                to: 30,
                verdict: "fine",
                why: "Paid by all the right hands, at a third of what they'd have given you.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "The nines are still calling. So you still win two times in three, for $95.",
              },
            ],
            explain:
              "Their $95 list is the same as their $30 list, so queen-ten wins 67% at either price. King-queen, queen-jack, all the hands we threw out: they come straight back in. That's a big bet with a {linear} range.\n\nJack-ten goes the other way. A nine isn't folding, so it checks.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "The hole belongs to the caller",
          text: "A big bet goes polar when the caller gets pickier as the price goes up. If they don't get pickier, there's no hole: bet big with everything that beats what calls, and leave the bluffs at home.",
        },
      ],
    },
    {
      id: "three-callers",
      title: "Three people, one $95 bet",
      table: { spot: queenTenStation },
      blocks: [
        {
          kind: "compare",
          head: ["For $95 they…", "You bet it with", "Queen-ten"],
          rows: [
            ["Call only their best", "Great hands, some nothing", "$30"],
            ["Call the same as ever", "Anything that beats a nine", "$95"],
            ["Fold nearly everything", "Mostly nothing", "$30"],
          ],
          note: "The reg, the station, and the person who hates a big bet. That third one makes even your sets come down to $30.",
        },
        {
          kind: "text",
          text: "The first row is close to the solver's row. It assumes everybody gets pickier by the right amount, so its big river bets are mostly great-or-nothing, and its bluffs are counted out to the hand.\n\nMost of our table lives nearer the second row. People look at their cards, decide they like them, and then look at your chips. Against them the balanced answer isn't dangerous, it's just expensive: you check king-queen for no reason, and you fire jack-ten at somebody who was never going to fold a nine.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“My range needs some bluffs here”",
          text: "It does, against somebody who's counting. The station across from you doesn't know you have a range. They know they have a nine.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "river",
            title: "Queen-nine-three-deuce-seven",
            start: {
              table: { spot: threes },
              question: {
                id: "start",
                kind: "act",
                think: "choose",
                concepts: ["polar", "value-bet"],
                prompt: "The careful caller again. You have a set of threes, $95 in the middle.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "They've got a pair and they're willing to pay something for it.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    to: 30,
                    verdict: "best",
                    why: "More callers, less from each. It comes out level with the big one against this person.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "best",
                    why: "You beat every hand on the short list. It's also the bet your jack-ten wants to hide behind.",
                  },
                ],
                explain:
                  "$30 × 99 callers and $95 × 30 callers are within a few dollars of each other. A set doesn't mind who calls. The big bet has one thing going for it that the sum leaves out: against someone who's paying attention, it's what makes the bluffs believable. Either is a good bet.",
              },
            },
            twists: [
              {
                id: "queen-ten",
                changes: "cards",
                from: "start",
                say: "Same person, same river. You have [Qh Th].",
                table: { spot: queenTen },
                question: {
                  id: "queen-ten",
                  kind: "choice",
                  think: "goal",
                  concepts: ["linear", "value-target"],
                  prompt: "Which bet does queen-ten belong in?",
                  options: [
                    {
                      id: "small",
                      label: "The $30 one",
                      verdict: "best",
                      why: "Two times in three it's a nine or a worse queen paying you.",
                    },
                    {
                      id: "big",
                      label: "The $95 one: it's still top pair",
                      verdict: "wrong",
                      why: "Top pair is what you've got. King-queen and Q-J are what calls.",
                    },
                    {
                      id: "either",
                      label: "Either, as long as I'm consistent",
                      verdict: "wrong",
                      why: "Consistent is for hiding what you have. It doesn't make worse hands call.",
                    },
                  ],
                  explain:
                    "It lives in the middle of your range, and the middle goes with the small bet.",
                },
                shift:
                  "Their two lists are the same as a second ago. A set beats both of them. Queen-ten only beats the long one.",
              },
              {
                id: "jack-ten",
                changes: "cards",
                from: "start",
                say: "Still the careful one. You have [Jh Th], and it missed.",
                table: { spot: jackTen },
                question: {
                  id: "jack-ten",
                  kind: "act",
                  think: "choose",
                  concepts: ["bluff", "polar", "fold-equity"],
                  prompt: "Jack-high. They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You lose the $95 that's out there and nothing else.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 30,
                      verdict: "wrong",
                      why: "82 hands pay $30. That's why your good ones bet it.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Every nine goes, and so do the shaky queens. It needs one fold in two and gets about seven in ten.",
                    },
                  ],
                  explain:
                    "The worst hand you have and the best hand you have want the same bet, for opposite reasons. That's all a polar range is.",
                },
                shift:
                  "The set wanted that short list because it beats everyone on it. Jack-ten wants it because so many people aren't on it.",
              },
              {
                id: "jack-ten-station",
                changes: "player",
                from: "last",
                say: "Same jack-ten. The station sits down in that seat.",
                table: { spot: jackTenStation },
                question: {
                  id: "jack-ten-station",
                  kind: "act",
                  think: "choose",
                  concepts: ["station", "inelastic", "exploit"],
                  prompt: "They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "A nine calls. You have jack-high. That's the whole analysis.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 30,
                      verdict: "wrong",
                      why: "Cheaper, and still called by every pair.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "It was balanced a minute ago. Now it's a donation.",
                    },
                  ],
                  explain:
                    "The bluff was paid for by the nines that folded. These nines don't. No bluffs in the big bet, and it's fine that it's lopsided: they won't notice, and if they did they'd only call more.",
                },
                shift:
                  "Your cards, the board and the pot stayed. The folds went, and your worst hands went with them.",
              },
              {
                id: "queen-ten-station",
                changes: "cards",
                from: "last",
                say: "And the station against [Qh Th].",
                table: { spot: queenTenStation },
                question: {
                  id: "queen-ten-station",
                  kind: "act",
                  think: "choose",
                  concepts: ["linear", "inelastic", "station"],
                  prompt: "Last one. $95 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You'd be playing the reg's game with the station's nines.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 30,
                      verdict: "fine",
                      why: "It was the right size for somebody pickier.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Paid by the same nines, for three times the money.",
                    },
                  ],
                  explain:
                    "Against the reg this was the wrong size for the hand. Against someone whose list doesn't shrink, there's only one size and it's the big one.",
                },
                shift:
                  "The bluff left the big bet and the decent hands moved into it. Same $95, a completely different set of hands.",
              },
            ],
            lesson:
              "Against the careful caller: big with threes and jack-ten, small with queen-ten. Against the station: big with threes and queen-ten, nothing with jack-ten. The size didn't pick the hands. The person's folding did.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Last to act on the river, a value bet has to win more than half the times it's called. That's the first test. Then compare sizes: calls you win, less calls you lose, times the bet.",
    "Small bet: best hands, good hands, decent hands, straight down. That's linear.",
    "Big bet at someone who folds properly: the great ones and some nothing. The decent hands check or bet small. That's polar.",
    "If they call big as loosely as small, bet big with the decent hands too, and drop the bluffs.",
  ],
  drills: [
    {
      id: "paint-thirty",
      tags: { level: 1, players: ["reg"], multiway: false },
      questions: [
        {
          id: "paint",
          kind: "range",
          think: "choose",
          concepts: ["linear", "value-bet"],
          prompt:
            "River on [Qd 9s 3c 2h 7c]. A careful caller pays $30 with any queen and any nine. Paint your *one-pair* hands that bet $30 for value.",
          hint: "Which pairs beat more than half of “any queen, any nine”?",
          dead: "Qd 9s 3c 2h 7c",
          must: "AQ, KQ, QJ, QT",
          not: "A9, K9, J9, T9, 98, 88, 66, 55, 44",
          explain:
            "Your queens, from the top down. Q-8 is still all right at 62%. Jacks and tens are a coin flip, so nobody will argue either way. Nines are behind too much of it, and eights and below only beat the hands that fold.",
        },
      ],
    },
    {
      id: "king-high-lists",
      table: { spot: kingJack },
      tags: tag(2, "river", "in", "single", "normal", "reg"),
      questions: [
        {
          id: "sort-mine",
          kind: "sort",
          think: "choose",
          concepts: ["polar", "linear", "showdown-value"],
          prompt:
            "Forget the king-jack for a second. On this river, against this reg, what does each of these want to do: $95, $30 or nothing?",
          buckets: [
            { id: "big", label: "Bet $95" },
            { id: "small", label: "Bet $30" },
            { id: "check", label: "Check" },
          ],
          items: [
            { id: "eights", label: "[8h 8d]", in: "big" },
            {
              id: "king-ten",
              label: "[Ks Th]",
              in: "big",
              why: "Top two. Nothing on the short list scares it.",
            },
            { id: "king-jack", label: "[Kh Jh]", in: "small" },
            { id: "king-nine", label: "[Ks 9s]", in: "small" },
            {
              id: "nines",
              label: "[9h 9c]",
              in: "check",
              why: "Beats eights, loses to every king and ten. It'll win a showdown now and then.",
            },
            {
              id: "seven-six",
              label: "[7h 6h]",
              in: "big",
              why: "Missed a gutshot, can't win by checking, and this person lets one pair go.",
            },
          ],
          explain:
            "Two ends in the big bet, the good-not-great kings in the small one, and a middling pair that keeps its head down. A set and seven-high look odd standing next to each other. What they share is that neither minds K-9 folding: the set beats what stays, and seven-high needed it gone.",
        },
      ],
    },
    {
      id: "half-pot-bluffs",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "count",
          kind: "number",
          think: "predict",
          concepts: ["balance", "bluff-to-value"],
          prompt:
            "At half the pot, a balanced bet is a bluff one time in four. You've got 24 value hands you'd bet. How many bluffs go with them?",
          hint: "Three good ones for each bluff.",
          answer: 8,
          within: 1,
          unit: "combos",
          explain:
            "8 out of 32 is a quarter. Pot-sized would be one bluff to two good hands, a third of the pot about one to four. Bigger bet, more bluffs allowed, because they need to be right more often to call.\n\nCount it once at home so you know what it looks like. At the table, first ask whether this person folds at all.",
        },
      ],
    },
    {
      id: "one-river-three-people",
      tags: tag(2, "river", "in", "single", "normal", "reg"),
      questions: [],
      whatIf: {
        id: "king-jack",
        title: "King-jack, three callers",
        start: {
          table: { spot: kingJack },
          question: {
            id: "reg",
            kind: "act",
            think: "choose",
            concepts: ["linear", "reg", "elastic"],
            prompt: "Top pair, jack kicker. $95 in the middle, last to act.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Worse kings, tens and eights pay a small one.",
              },
              {
                id: "small",
                act: "bet",
                to: 30,
                verdict: "best",
                why: "The long list, and you beat most of it.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "K-9 and the tens go. K-Q and K-T stay.",
              },
            ],
            explain: "Decent hand, careful caller: the small bet's natural customer.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "The big blind is a station who paid $100 with a pair of eights on Tuesday.",
            table: { spot: kingJackStation },
            question: {
              id: "station",
              kind: "act",
              think: "choose",
              concepts: ["station", "inelastic"],
              prompt: "Same king-jack.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "On Tuesday they'd have paid you $100.",
                },
                { id: "small", act: "bet", to: 30, verdict: "fine", why: "Paid, cheaply." },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "best",
                  why: "Eights, tens, any king. Nobody left when the price went up.",
                },
              ],
              explain: "Their list didn't shrink, so your king-jack didn't have to get off.",
            },
            shift:
              "Same hand, three times the bet. What moved it was that eights and tens are still on the list at $95.",
          },
          {
            id: "scared",
            changes: "player",
            from: "start",
            say: "Now it's somebody who mucks top pair when a river bet gets near $90. You've seen it four or five times.",
            table: { spot: kingJackScared },
            question: {
              id: "scared",
              kind: "act",
              think: "choose",
              concepts: ["elastic", "value-target"],
              prompt: "King-jack again.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "They call small ones happily.",
                },
                {
                  id: "small",
                  act: "bet",
                  to: 30,
                  verdict: "best",
                  why: "Under the price that makes them sigh.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "They fold K-9, K-Q, all of it. You've turned top pair into a bluff.",
                },
              ],
              explain:
                "Same size as against the reg, and a stronger reason. With this person even a set bets $30 or $40, because the $95 bet has no customers at all.",
            },
            shift:
              "The reg kept the good half. This one keeps almost nothing. For a decent hand both of those say “small”.",
          },
          {
            id: "seven-six",
            changes: "cards",
            from: "last",
            say: "Same nervous person. You have [7h 6h]: seven-high.",
            table: { spot: sevenSixScared },
            question: {
              id: "seven-six",
              kind: "act",
              think: "choose",
              concepts: ["bluff", "fold-equity", "exploit"],
              prompt: "They check.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "No harm. You've seen what $90 does, though.",
                },
                {
                  id: "small",
                  act: "bet",
                  to: 30,
                  verdict: "wrong",
                  why: "That's the price they like.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "best",
                  why: "It has to work half the time. It'll work a good deal more than that.",
                },
              ],
              explain:
                "So this person's $95 list is nearly empty, and your $95 list is nearly all bluffs. A solver would faint. It only stops working when they notice, and then you'll see a call and you'll stop.",
            },
            shift:
              "Good hands small, nothing hands big. Against the station it was the other way up. The river never changed.",
          },
        ],
        lesson:
          "Reg: decent hands small, the two ends big. Station: big with anything good. Nervous: small with anything good, big with nothing. Three lists from one question, which is what $95 does to theirs.",
      },
    },
    {
      id: "only-the-nuts",
      tags: { level: 2, players: ["reg"], multiway: false },
      questions: [
        {
          id: "no-bluffs",
          kind: "choice",
          think: "predict",
          concepts: ["balance", "polar"],
          prompt:
            "You play every Friday with a reg who remembers things. For a year, your pot-sized river bets have been sets and better, and nothing else. What have they worked out?",
          options: [
            {
              id: "fold",
              label: "Fold one pair and move on",
              verdict: "best",
              why: "So your best hands get paid by the few hands that can't fold, and that's all.",
            },
            {
              id: "raise",
              label: "Raise them, since you're predictable",
              verdict: "wrong",
              why: "Raise a range that's all sets? Be their guest.",
            },
            {
              id: "nothing",
              label: "Nothing: they'd need to see your bluffs first",
              verdict: "wrong",
              why: "Never seeing one, for a year, is the information.",
            },
          ],
          explain:
            "Two repairs. Put some missed draws in there, about one for every two good hands, or bet the good hands at the size your king-queen bets. Either way the $95 stops being a confession. Against people who don't remember things, carry on: they're still paying.",
        },
      ],
    },
    {
      id: "friend-who-studies",
      table: { spot: jackTenStation },
      tags: tag(1, "river", "in", "single", "deep", "station"),
      questions: [
        {
          id: "advice",
          kind: "choice",
          think: "choose",
          concepts: ["exploit", "balance", "station"],
          prompt:
            "A friend who studies fires $95 here with jack-ten and gets called by a nine. “It's fine, I need some bluffs at that size.” What's the useful reply?",
          options: [
            {
              id: "against-whom",
              label: "“Against who?”",
              verdict: "best",
              why: "You need bluffs so that somebody can't just fold. This somebody doesn't fold.",
            },
            {
              id: "smaller",
              label: "“Bluff smaller, then”",
              verdict: "wrong",
              why: "The nine calls that too. The problem isn't the price.",
            },
            {
              id: "never",
              label: "“Nobody should bluff at $1/$2”",
              verdict: "wrong",
              why: "Plenty of people at this table fold a nine. It's just not this one.",
            },
          ],
          explain:
            "Bluffs in a big bet are there to stop a careful caller from folding everything. Without a careful caller they've got no job.",
        },
      ],
    },
    {
      id: "jacks-in-the-gap",
      table: { spot: jacks },
      tags: tag(3, "river", "in", "single", "deep", "reg"),
      questions: [
        {
          id: "jacks",
          kind: "act",
          think: "choose",
          concepts: ["showdown-value", "linear"],
          prompt: "Pocket jacks, the careful caller, $95 in the middle. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Beats every nine for free. Betting only finds out about the queens.",
            },
            {
              id: "small",
              act: "bet",
              to: 30,
              verdict: "fine",
              why: "50% when called, so it's worth about nothing. Now and then somebody check-raises and you're sorry.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Every nine folds and every queen that calls has you beat.",
            },
          ],
          explain:
            "This is the hand that's too good to bluff and not good enough to charge anyone. It's no better against the station: more nines call, and so does every ragged queen.",
        },
      ],
    },
    {
      id: "say-the-two-lists",
      table: { spot: kingJackStation },
      tags: tag(3, "river", "in", "single", "normal", "station"),
      questions: [
        {
          id: "say-it",
          kind: "say",
          think: "choose",
          concepts: ["linear", "polar", "inelastic"],
          prompt:
            "You bet $95 with king-jack here. On Friday, against the reg, you bet $30 with it on the same kind of river. Explain the difference.",
          model:
            "The reg gets pickier as the bet gets bigger, so $95 is only called by hands that beat K-J, and $30 gets the tens and eights and small kings. The station calls $95 with those same tens and eights. So against the station I'm ahead of what calls at either price, and I take the bigger one.",
          points: [
            "You named worse hands that call",
            "You said what happens to that list when the price goes up",
            "You said it's the caller that changed, and your hand that didn't",
          ],
          explain:
            "Name who calls each price, then count: calls you win, less calls you lose, times the bet. The bigger answer is the size. One worse hand that pays $95 isn't enough if $30 brings in ten.",
        },
      ],
    },
  ],
};

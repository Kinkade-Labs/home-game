import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tags, twoSizes } from "./spots";

const fortyFive = vary(twoSizes, {
  id: "ranging.forty-five-dollars",
  line: { turn: { card: "3s", acts: "CO bet 45" } },
});
const inACrowd = vary(twoSizes, {
  id: "ranging.fifteen-into-two",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call, BB call",
    flop: { cards: "Jc 8c 5d", acts: "BB check, CO bet 12, BTN call, BB call" },
    turn: { card: "3s", acts: "BB check, CO bet 15" },
  },
});
const oneSize = vary(twoSizes, {
  id: "ranging.fifteen-from-a-reg",
  villains: {
    CO: {
      type: "reg",
      notes: "Bets small on every street, win or lose. Six showdowns' worth.",
    },
  },
});

const outOfPosition: Spot = {
  id: "ranging.small-river-lead",
  hero: "BTN",
  cards: "As Td",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 7h 3d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "Kd", acts: "BB bet 15" },
  },
};
const inPosition: Spot = {
  id: "ranging.small-river-bet-last",
  hero: "BB",
  cards: "As Td",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 7h 3d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "Kd", acts: "BB check, BTN bet 15" },
  },
};

const kingQueenFlop: Spot = {
  id: "ranging.eight-or-twenty-five",
  hero: "BTN",
  cards: "Kh Qd",
  villains: { CO: { type: "rec" } },
  line: { pre: "CO raise 10, BTN call", flop: { cards: "Qs 9s 4d", acts: "CO bet 25" } },
};
const intoThree: Spot = {
  id: "ranging.small-into-three",
  hero: "BTN",
  cards: "8s 8d",
  villains: { SB: { type: "rec" }, BB: { type: "rec" }, HJ: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BTN call, SB call, BB call",
    flop: { cards: "Kd 9h 6c", acts: "SB check, BB bet 15, HJ call" },
  },
};
const pairedTiny: Spot = {
  id: "ranging.tiny-on-paired",
  stack: 300,
  hero: "BTN",
  cards: "Ah Kd",
  villains: {
    CO: {
      type: "rec",
      notes: "Bet $5 into $45 earlier with a full house and looked very innocent.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Kc 9s 9h", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "4d", acts: "CO bet 12" },
  },
};
const sizeStory: Spot = {
  id: "ranging.ten-ten-seventy",
  hero: "BTN",
  cards: "Ad Jc",
  villains: { UTG: { type: "rec" } },
  line: {
    pre: "UTG raise 10, BTN call",
    flop: { cards: "Js 7s 4h", acts: "UTG bet 8, BTN call" },
    turn: { card: "6d", acts: "UTG bet 10, BTN call" },
    river: { card: "2s", acts: "UTG bet 70" },
  },
};
const afterShowdown: Spot = {
  id: "ranging.one-showdown-size",
  stack: 250,
  hero: "BTN",
  cards: "9d 9c",
  villains: {
    BB: { type: "rec", notes: "An hour ago: bet $50 into $55 on the river and showed a set." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 8s 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "3h", acts: "BB check, BTN check" },
    river: { card: "2c", acts: "BB bet 12" },
  },
};
const nitBig: Spot = {
  id: "ranging.nit-goes-big",
  hero: "CO",
  cards: "Qh Jh",
  villains: { UTG: { type: "nit" } },
  line: {
    pre: "UTG raise 10, CO call",
    flop: { cards: "Qc 9d 5s", acts: "UTG bet 15, CO call" },
    turn: { card: "8c", acts: "UTG bet 55" },
  },
};

export const THEIR_SIZE: Lesson = {
  id: "ranging.their-size",
  title: "What the size says",
  asks: "Why that much?",
  summary: "Betting is one decision and the number is another. Most people let the number talk.",
  teaches: ["bet-sizing-tell"],
  needs: ["ranging.their-check"],
  steps: [
    {
      id: "fifteen",
      title: "Fifteen dollars",
      table: { spot: twoSizes },
      blocks: [
        {
          kind: "text",
          text: "A {rec} raised, you called on the button with [Jh Th]. He bet $12 on [Jc 8c 5d] and you called. The turn's the [3s], and now it's $15.\n\nThere's $47 in the middle. He could have bet $25, or $45. He looked down at his chips and picked fifteen.",
        },
        {
          kind: "question",
          question: {
            id: "why-fifteen",
            think: "read",
            concepts: ["bet-sizing-tell", "range"],
            kind: "choice",
            prompt:
              "This board's crawling with draws. If he had aces, or a set of eights, what would he have bet?",
            options: [
              {
                id: "this",
                label: "About this, to keep you in",
                verdict: "wrong",
                why: "It's what a trapper would do. Most recs with aces here are more worried about losing them.",
              },
              {
                id: "more",
                label: "A good deal more",
                verdict: "best",
                why: "Two clubs, straight cards everywhere. A big hand wants you to pay, and it wants this over with.",
              },
              {
                id: "check",
                label: "He'd have checked",
                verdict: "wrong",
                why: "With clubs out there? Remember what checking costs a hand like that.",
              },
            ],
            explain:
              "So fifteen dollars is mostly *not* those hands. It's hands that would like to see the river and hope this keeps you from asking for more.",
          },
        },
      ],
    },
    {
      id: "pick-the-number",
      title: "Two decisions",
      table: { spot: twoSizes },
      blocks: [
        {
          kind: "text",
          text: "Everyone reads *that* he bet. Hardly anyone reads *how much*. But it's a second choice, and you can treat it like any other: which of his hands would pick this number over the ones next to it?",
        },
        {
          kind: "question",
          question: {
            id: "sort-sizes",
            think: "read",
            concepts: ["bet-sizing-tell", "combo"],
            kind: "sort",
            prompt: "He bets this turn with all of these. Does each one reach for $15 or for $45?",
            buckets: [
              { id: "small", label: "$15" },
              { id: "big", label: "$45" },
            ],
            items: [
              {
                id: "clubs",
                label: "Two clubs",
                hands: "AcKc, AcQc, AcTc, Ac9c, KcQc, KcTc, Kc9c, QcTc, Tc9c",
                in: "small",
                why: "Setting his own price for the river.",
              },
              {
                id: "good-jacks",
                label: "A-J and K-J",
                hands: "AJ, KJ",
                in: "big",
                why: "Top pair he likes, on a board he doesn't.",
              },
              { id: "sets", label: "J-J and 8-8", hands: "JJ, 88", in: "big" },
              {
                id: "big-cards",
                label: "A-K and A-Q that missed",
                hands: "AKo, AQo",
                in: "small",
                why: "One more try, not very sincerely.",
              },
              {
                id: "weak-jacks",
                label: "Q-J and J-T",
                hands: "QJ, JTs",
                in: "small",
                why: "He'd like to know where he stands. Cheaply.",
              },
              { id: "pairs", label: "T-T, 9-9, 7-7, 6-6", hands: "TT, 99, 77, 66", in: "small" },
              {
                id: "overpairs",
                label: "Q-Q, K-K, A-A",
                hands: "QQ+",
                in: "big",
                why: "He's had these cracked and he remembers it.",
              },
            ],
            explain:
              "Big when he's greedy or scared: he wants to be paid, or he wants you gone. Small when he's hoping. He's shown you two of each tonight. Plenty of recs do the same, and it means you can hear quite a lot in a number.",
          },
        },
      ],
    },
    {
      id: "thirty-dollars-apart",
      title: "Thirty dollars apart",
      table: { spot: twoSizes },
      blocks: [
        {
          kind: "spectrum",
          title: "What's behind each bet",
          rows: [
            {
              label: "$15: about 77 combos",
              parts: [
                { label: "Q-J, J-T", share: 13, tone: "accent" },
                { label: "Pairs under the jack", share: 31, tone: "medium" },
                { label: "Draws", share: 17, tone: "draw" },
                { label: "A-K, A-Q", share: 39, tone: "air" },
              ],
            },
            {
              label: "$45: about 38 combos",
              parts: [
                { label: "Sets", share: 11, tone: "value" },
                { label: "{overpair|Overpairs}", share: 47, tone: "value" },
                { label: "A-J, K-J", share: 42, tone: "accent" },
              ],
            },
          ],
          note: "The sort above, counted, with a few straight draws and suited big cards added to the $15.",
        },
        {
          kind: "text",
          text: "Now look at your jack-ten. Same two cards, same board, same man.\n\nAgainst the hands that bet $15 it wins about **78%** of the time. Against the hands that bet $45 it wins about **8%**.\n\nReal life is messier. Let a third of his big hands bet $15 as well, and you're down to about 65%. Still a different planet from 8, and nothing on the table is different except a number he picked himself.",
        },
        {
          kind: "question",
          question: {
            id: "price-too",
            think: "read",
            concepts: ["pot-odds", "bet-sizing-tell"],
            kind: "choice",
            prompt:
              "Call $45 and you need to win 33%. Suppose you've got him slightly wrong and some draws bet big too. How many would it take before J-T is close?",
            options: [
              {
                id: "few",
                label: "Two or three would swing it",
                verdict: "wrong",
                why: "Three draws next to 38 big hands hardly moves the needle.",
              },
              {
                id: "never",
                label: "It can't get close: top pair's drawing thin",
                verdict: "wrong",
                why: "It can, against someone who bets draws big. You'd want to have seen it.",
              },
              {
                id: "many",
                label: "A lot: about two draws for every three big hands",
                verdict: "best",
                why: "Around 26 draws next to his 38. Put in all nine of his club draws and you're still only at 20%.",
              },
            ],
            explain:
              "That's a useful way to test a read. Ask how wrong you'd have to be before the answer changed. Here, very wrong. Either he bets piles of draws big, or most of his big hands bet some other number. So you can trust it even though it's rough.",
          },
        },
      ],
    },
    {
      id: "last-to-act",
      title: "When small stops meaning weak",
      table: { spot: inPosition },
      blocks: [
        {
          kind: "text",
          text: "“Small is weak” works because a weak hand *wants* to bet small. So look for spots where it wouldn't.\n\nHere's the big one. You're first to act on the river, you check, and the button bets $15 into $49. If he had nothing he could tap the table, see your cards and lose for free. He put out $15 anyway. Why?",
        },
        {
          kind: "question",
          question: {
            id: "small-last",
            think: "read",
            concepts: ["bet-sizing-tell", "thin-value", "in-position"],
            kind: "choice",
            prompt: "What picks $15 here, over checking for free?",
            options: [
              {
                id: "air",
                label: "Nothing, trying to steal it cheap",
                verdict: "wrong",
                why: "For $15 into $49 he knows you'll look. If he's stealing he'd ask for more, or not bother.",
              },
              {
                id: "thin",
                label: "A decent pair that wants one cheap call",
                verdict: "best",
                why: "It thinks it's ahead and it doesn't want to scare you. That's {thin-value}.",
              },
              {
                id: "monster",
                label: "A monster, sucking you in",
                verdict: "fine",
                why: "Sometimes. Most recs with a monster get greedy, though, and greedy is big.",
              },
            ],
            explain:
              "He had a free showdown and turned it down, so he wants a call. If he'd been *first* to act with the same hand and the same $15, checking would have meant letting you decide, and people bet small there with all sorts, nine-high included, just to not have to check.",
          },
        },
      ],
    },
    {
      id: "crowd-and-pairs",
      title: "Two more places it flips",
      blocks: [
        {
          kind: "text",
          text: "**Into a crowd.** A $15 stab at one person has to get past one person. Into three, it has to get past all of them, and somebody always has a pair. People with nothing can do that sum. So a small bet into a field is more often a real hand than the same bet heads-up.\n\n**On a paired board.** A big hand bets big when it's afraid. On [9s 9h Kc 4d] a full house has nothing to be afraid of. The reason to bet big has gone, so the biggest hand in the deck can turn up holding a $5 chip and an innocent face.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "One question under all of it",
          text: "Don't learn “small is weak” with a list of exceptions. Ask what this hand would have gained by doing something else: checking for free, betting big, giving up. The exceptions fall out by themselves.",
        },
        {
          kind: "question",
          question: {
            id: "believe",
            think: "read",
            concepts: ["bet-sizing-tell", "multiway", "paired-board"],
            kind: "sort",
            prompt: "All of these are ordinary recs. Which bets do you take seriously?",
            buckets: [
              { id: "serious", label: "Take it seriously" },
              { id: "doubt", label: "Doubt it" },
            ],
            items: [
              {
                id: "small-last",
                label: "Last to act on the river, $20 into $80",
                in: "serious",
                why: "He could have had a free showdown. It isn't always a big hand, but it's a hand.",
              },
              {
                id: "lead-river",
                label: "First to act, $10 into $70 on a river where hearts missed",
                in: "doubt",
                why: "Can't check, can't win. $10 is what's left.",
              },
              {
                id: "big-wet",
                label: "$60 into $60 on [Jh Th 7c 5h]",
                in: "serious",
                why: "Big on a scary board. It's the clearest one there is.",
              },
              { id: "small-wet", label: "$12 into $60 on [Jh Th 7c 5h]", in: "doubt" },
              { id: "big-turn", label: "$70 into $65 on [Ks Qd 8s Js]", in: "serious" },
              {
                id: "small-field",
                label: "$15 into $40, with three people behind him",
                in: "serious",
                why: "It has to get through everybody.",
              },
            ],
            explain:
              "Look at the three small ones. The number's the same kind of number each time. What he turned down to bet it isn't.",
          },
        },
      ],
    },
    {
      id: "one-showdown",
      title: "The size he didn't use",
      table: { spot: afterShowdown },
      blocks: [
        {
          kind: "text",
          text: "Here's a cheap trick. An hour ago this man bet $50 into $55 on a river and turned over a set. So you know one thing: **when he loves it, he goes big.**\n\nThat tells you about a different bet. He's now put $12 into $45. If his monsters go in the $50 pile, there aren't many left for the $12 pile.",
        },
        {
          kind: "question",
          question: {
            id: "other-pile",
            think: "read",
            concepts: ["bet-sizing-tell", "read"],
            kind: "choice",
            prompt: "One showdown. How far do you take it?",
            options: [
              {
                id: "lean",
                label: "Lean on it: big hands are now less likely here",
                verdict: "best",
                why: "People tend to do the same thing with the same feeling. It moves the odds. It doesn't settle anything.",
              },
              {
                id: "sure",
                label: "All the way: $12 can't be a set",
                verdict: "wrong",
                why: "He might have been bored, or read an article. It's one hand.",
              },
              {
                id: "ignore",
                label: "Not at all until you've seen it three times",
                verdict: "wrong",
                why: "You'd be throwing away the best thing anybody's told you tonight.",
              },
            ],
            explain:
              "The other way round works as well. If someone showed you a *small* bet with a big hand, their next big one gets a harder look. And if someone bets the same number with everything, you've learned something else: stop reading his sizes. Read when he bets, and when he doesn't.",
          },
        },
        {
          kind: "text",
          text: "A balanced player hides in one or two sizes so that none of this works. It costs them a little on each hand, and they pay it because somebody's watching. Nobody in your game thinks you're watching.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same turn, other numbers",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "turn-sizes",
            title: "Jack-ten and a turn bet",
            start: {
              table: { spot: twoSizes },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bet-sizing-tell"],
                kind: "act",
                prompt: "The rec bets $15 into $47. Top pair, ten kicker.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're ahead of most of it and he's charging 19%.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Easy, cheap, and you act last on the river.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.8,
                    verdict: "fine",
                    why: "It charges the clubs and the big cards. You do lose the pairs that were about to pay you again.",
                  },
                ],
                explain:
                  "Against what he bets $15 with, J-T wins nearly four times in five. Nothing to think about but whether to ask for more.",
              },
            },
            twists: [
              {
                id: "forty-five",
                changes: "size",
                from: "start",
                say: "He bets $45 instead.",
                table: { spot: fortyFive },
                question: {
                  id: "forty-five",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "domination"],
                  kind: "act",
                  prompt: "Same jack, same ten.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The jacks that bet this are A-J and K-J. The rest is worse news.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "33% to win, and it's 8% against the hands he does this with. And there's another bet coming.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "Name something worse that calls you.",
                    },
                  ],
                  explain:
                    "Folding top pair for one more bet feels silly. One flush draw shown at this size wouldn't change it, either. Give him all nine of his club draws and you're at 20% for a price of 33. And he's shown you what he does with those: he bets them small.",
                },
                shift:
                  "The board, the man and your cards stayed put. The number swapped one pile of hands for the other, and your hand is only as good as the pile in front of it.",
              },
              {
                id: "three-way",
                changes: "players",
                from: "start",
                say: "Back to $15. But the big blind came along too. He's checked, and he still gets to speak after you.",
                table: { spot: inACrowd },
                question: {
                  id: "three-way",
                  think: "read",
                  concepts: ["multiway", "bet-sizing-tell"],
                  kind: "choice",
                  prompt:
                    "Two people called him on the flop and he's bet $15 again. How does that change the read?",
                  options: [
                    {
                      id: "same",
                      label: "Same. He bets $15 when he's hoping",
                      verdict: "wrong",
                      why: "There's less to hope for with two callers. Some of those hands don't bother.",
                    },
                    {
                      id: "stronger",
                      label: "It's a bit stronger: he's betting into two callers",
                      verdict: "best",
                      why: "A-K gives up more often when it has two people to beat. What's left has a pair more often.",
                    },
                    {
                      id: "weaker",
                      label: "Weaker. $15 is even smaller next to this pot",
                      verdict: "wrong",
                      why: "It's a smaller share, yes. It's also a harder bet to make with nothing.",
                    },
                  ],
                  explain:
                    "You still call, at this price. But “he's got nothing” was carrying some of your confidence, and that part just got smaller.",
                },
                shift:
                  "The play's the same and the reason moved. Before, you were ahead of a lot of rubbish. Now you're getting a great price against a list with more pairs in it, with somebody else still to speak.",
              },
              {
                id: "one-size",
                changes: "player",
                from: "start",
                say: "Heads-up again, $15 again. It's a reg, and he's bet small on every street with every hand you've seen him show.",
                table: { spot: oneSize },
                question: {
                  id: "one-size",
                  think: "read",
                  concepts: ["balance", "bet-sizing-tell"],
                  kind: "choice",
                  prompt: "What does the $15 tell you now?",
                  options: [
                    {
                      id: "nothing",
                      label: "That he bets small. Nothing about his hand",
                      verdict: "best",
                      why: "Aces, clubs and king-high all pick the same number.",
                    },
                    {
                      id: "weak",
                      label: "That he's weak, or he'd charge the draws",
                      verdict: "wrong",
                      why: "It's what it'd mean from the rec. This man doesn't do it for that reason.",
                    },
                    {
                      id: "strong",
                      label: "That he's strong: regs don't bet small into draws for nothing",
                      verdict: "wrong",
                      why: "He does it with everything. You've seen six showdowns.",
                    },
                  ],
                  explain:
                    "Aces and sets are back in the list, so your J-T isn't winning 78% any more. Still a call. But you've gone from reading a book to looking at the cover.",
                },
                shift:
                  "Same number, no message. A size only talks if the person uses different ones.",
              },
            ],
            lesson:
              "The number is evidence when a *person* chose it over another number. Know who's choosing, and what else was on offer.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Hearing what you'd like to hear",
          text: "People believe small bets are weak and then decide that big ones are too: “he's trying to push me off it”. You can't have it both ways. If small means hoping, big means having.",
        },
      ],
    },
  ],
  takeaways: [
    "Ask which of their hands would pick this number over the one next to it.",
    "From most recs, big is greedy or frightened, and both of those have a hand.",
    "Small stops being weak when checking was free, when there's a crowd, or when the board has paired.",
    "One size for everything means stop listening to the size.",
  ],
  drills: [
    {
      id: "eight-or-twenty-five",
      table: { spot: kingQueenFlop },
      tags: tags(1, "flop", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "sort",
          prompt:
            "He bet $25 into $23 on [Qs 9s 4d]. Some of his hands would have bet $8 instead. Which?",
          buckets: [
            { id: "big", label: "The $25 hands" },
            { id: "small", label: "The $8 hands" },
          ],
          items: [
            { id: "ak", label: "A-K, A-J", hands: "AK, AJ", in: "small", why: "One polite stab." },
            { id: "nines", label: "A-9", hands: "A9", in: "small" },
            { id: "aq", label: "A-Q", hands: "AQ", in: "big" },
            { id: "aces", label: "A-A and K-K", hands: "AA, KK", in: "big" },
            { id: "sets", label: "Sets", hands: "QQ, 99", in: "big" },
            {
              id: "jacks",
              label: "J-J and T-T",
              hands: "JJ, TT",
              in: "small",
              why: "He doesn't love that queen.",
            },
          ],
          explain:
            "And he bet $25. So the crowd you beat stayed home: your K-Q is up against aces, kings, sets and A-Q far more than it'd like. It wins about one time in five against those, and about four in five against the $8 hands.",
        },
      ],
    },
    {
      id: "move-the-seat",
      whatIf: {
        id: "first-or-last",
        title: "$15 into $49",
        start: {
          table: { spot: outOfPosition },
          question: {
            id: "first",
            think: "read",
            concepts: ["bet-sizing-tell", "out-of-position"],
            kind: "choice",
            prompt:
              "You're on the button with A-T. The turn was checked through. The river is the [Kd], and the big blind leads $15 into $49. What's in there?",
            options: [
              {
                id: "king",
                label: "A king. It came and she bet",
                verdict: "wrong",
                why: "Some. A king from a rec usually asks for more than a third.",
              },
              {
                id: "monster",
                label: "A big hand looking for a raise",
                verdict: "wrong",
                why: "Greedy is big. This is a bet that hopes nobody notices it.",
              },
              {
                id: "all-sorts",
                label: "All sorts: a seven, a weak ten, a miss",
                verdict: "best",
                why: "She'd have to check and let you decide otherwise. $15 is how she avoids that.",
              },
            ],
            explain: "First to act, a small bet can be nearly anything that doesn't want to check.",
          },
        },
        twists: [
          {
            id: "last",
            changes: "position",
            from: "start",
            say: "Swap seats. You're in the big blind, she's on the button. You check the river and *then* she bets $15.",
            table: { spot: inPosition },
            question: {
              id: "last",
              think: "read",
              concepts: ["bet-sizing-tell", "thin-value"],
              kind: "choice",
              prompt: "Same $15. What fell out of it?",
              options: [
                {
                  id: "good",
                  label: "The good hands. She'd bet more",
                  verdict: "wrong",
                  why: "The very big ones, some of them. The decent pairs stay: they're the ones choosing this.",
                },
                {
                  id: "misses",
                  label: "The misses. They'd have checked and seen your cards",
                  verdict: "best",
                  why: "Free beats $15 when you've got nothing.",
                },
                {
                  id: "none",
                  label: "Nothing. It's the same bet",
                  verdict: "wrong",
                  why: "It's the same number. She turned down something different to make it.",
                },
              ],
              explain:
                "Now it's a king that isn't sure, or a ten. With A-T you can still call, since worse tens do this. You just shouldn't be expecting to see nine-high.\n\n(She got here differently as well, raising and betting the flop where last time she called twice. That changes which tens and sevens she has. It isn't what took the misses out.)",
            },
            shift:
              "The bet size, the board and the person didn't change, and her list is a bit different because she did the raising. The big change is her other option: checking used to mean handing you the decision, and now it means a free look.",
          },
        ],
        lesson: "Before you read a small bet, ask what checking would have done for her.",
      },
      questions: [],
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
    },
    {
      id: "through-a-field",
      table: { spot: intoThree },
      tags: tags(2, "flop", "in", ["rec"], { depth: "normal", multiway: true }),
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["multiway", "bet-sizing-tell"],
          kind: "choice",
          prompt:
            "Four of you on [Kd 9h 6c], $40 in the middle. The big blind bets $15, the raiser calls, and it's on you with eights. How do you take that $15?",
          options: [
            {
              id: "real",
              label: "As a pair, at least, probably a king",
              verdict: "best",
              why: "She led into the raiser and two others. That takes something.",
            },
            {
              id: "weak",
              label: "As a stab. It's barely a third of the pot",
              verdict: "wrong",
              why: "One on one, that'd be a fair read. Stabs don't get through three people.",
            },
            {
              id: "draw",
              label: "As a draw setting its own price",
              verdict: "fine",
              why: "An eight-seven could do this. There aren't many draws on that board, and you hold two of the eights.",
            },
          ],
          explain: "And then somebody called it. So there are two real hands in front of you.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["multiway"],
          kind: "act",
          prompt: "$15 to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A pair under the nine, against a bet and a call. There's very little left that you beat.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's a good price for a hand that has two clean outs.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You'd be raising two people who've both just said they like it.",
            },
          ],
          explain:
            "Heads-up against a $15 bet, eights call without a thought. The extra people did two things: they made the bet mean more, and one of them called it.",
        },
      ],
    },
    {
      id: "innocent-face",
      table: { spot: pairedTiny },
      tags: tags(3, "turn", "in", ["rec"], { pot: "3bet" }),
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["paired-board", "bet-sizing-tell"],
          kind: "choice",
          prompt:
            "A re-raised pot, [Kc 9s 9h 4d]. He check-called the flop and now bets $12 into $123. Earlier he bet $5 with a full house. What do you make of it?",
          options: [
            {
              id: "weak",
              label: "It's tiny, so it's weak",
              verdict: "wrong",
              why: "It would be on a board full of draws. Here the big hands have the same reason to bet small.",
            },
            {
              id: "king",
              label: "A worse king, blocking you",
              verdict: "fine",
              why: "Also in there, K-Q and K-J. It's why you're calling.",
            },
            {
              id: "careful",
              label: "Could easily be a nine, or kings full",
              verdict: "best",
              why: "No draws, nothing to fear, so nothing to bet big for. And you've seen him do exactly this.",
            },
          ],
          explain:
            "On a paired board the tiny bet loses its meaning, and from this man it might mean the opposite.",
        },
        {
          id: "do",
          think: "choose",
          concepts: ["paired-board"],
          kind: "act",
          prompt: "$12 to you, with A-K.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 8%. Even his traps don't fill that much of the list.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Cheap, ahead of his kings, and it doesn't walk into a nine.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.6,
              verdict: "wrong",
              why: "Worse kings fold. Nines thank you.",
            },
          ],
          explain:
            "Against someone whose small bets are always scared, you'd raise for value. He's shown you one that wasn't.",
        },
      ],
    },
    {
      id: "small-small-big",
      table: { spot: sizeStory },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "first-two",
          think: "read",
          at: { street: "turn", acts: 2 },
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt:
            "He raised under the gun, bet $8 into $23 on [Js 7s 4h], then $10 into $39 on the [6d]. What have those two bets been?",
          options: [
            {
              id: "strong",
              label: "A big hand building a pot",
              verdict: "wrong",
              why: "It's the slowest-built pot in history.",
            },
            {
              id: "nothing",
              label: "Impossible to say",
              verdict: "wrong",
              why: "You can say plenty. Aces had two chances to protect themselves and didn't.",
            },
            {
              id: "cheap",
              label: "Someone who'd like to see cards cheaply",
              verdict: "best",
              why: "A big pair on a two-spade board asks for more than $8. It would have done it by now.",
            },
          ],
          explain: "Spades, ace-high, pocket tens. The hands that set their own price.",
        },
        {
          id: "river-big",
          think: "read",
          concepts: ["bet-sizing-tell", "flush-draw"],
          kind: "choice",
          prompt: "The river is the [2s] and he bets $70 into $59. What changed?",
          options: [
            {
              id: "spades",
              label: "The spade came, and the number followed it",
              verdict: "best",
              why: "He was hoping, and now he isn't.",
            },
            {
              id: "bluff",
              label: "He missed, and he's trying to buy it",
              verdict: "wrong",
              why: "Which draw missed? The obvious one just got there.",
            },
            {
              id: "aces",
              label: "He's had aces all along",
              verdict: "wrong",
              why: "Then this is the first time he's bet them like aces, on the one card he'd hate.",
            },
          ],
          explain:
            "Small, small, enormous. When someone's size changes that much, something happened to their hand. Look for the card that did it.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bet-sizing-tell"],
          kind: "act",
          prompt: "$70 to call with A-J, no spade.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 35% and the story has a flush in it from start to finish.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's good against a bluff. He's a rec who's told you with every bet what he had.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Flushes don't fold, and nothing else is there.",
            },
          ],
          explain: "If he'd bet $15 a third time you'd call without looking up.",
        },
      ],
    },
    {
      id: "after-one-showdown",
      table: { spot: afterShowdown },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["bet-sizing-tell", "read"],
          kind: "act",
          prompt:
            "$12 into $45 on [Jd 8s 4c 3h 2c]. You have [9d 9c]. An hour ago he bet $50 with a set.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 17%. An eight or a missed ten-nine does this all night.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "His big hands have another size. This one's full of eights and hopes.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.9,
              verdict: "wrong",
              why: "You'd fold the eights and get called by the jacks. Take the cheap showdown.",
            },
          ],
          explain:
            "Without the showdown you'd call as well, at that price. What the showdown adds is that you won't be surprised to win.",
        },
        {
          id: "next-time",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt: "You call and he shows a set of fours. What do you do with your read?",
          options: [
            {
              id: "flip",
              label: "Turn it round: now small means strong",
              verdict: "wrong",
              why: "One hand each way makes “it depends”. It doesn't make a new rule.",
            },
            {
              id: "revise",
              label: "Trust his sizes less from here on",
              verdict: "best",
              why: "He's bet a set big and a set small. That's a man whose numbers don't mean much.",
            },
            {
              id: "keep",
              label: "Keep it. One hand doesn't prove anything",
              verdict: "wrong",
              why: "It was built on one hand. Another one gets the same vote.",
            },
          ],
          explain:
            "It isn't embarrassing to lose a read. It's embarrassing to lose it and go on paying for it.",
        },
      ],
    },
    {
      id: "nit-goes-big",
      table: { spot: nitBig },
      tags: tags(1, "turn", "in", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["nit", "bet-sizing-tell"],
          kind: "choice",
          prompt:
            "The nit opened under the gun, bet $15, and now bets $55 into $53 on [Qc 9d 5s 8c]. Which queens does he have?",
          options: [
            {
              id: "any",
              label: "Any queen, trying to end it",
              verdict: "wrong",
              why: "From a rec, perhaps. A nit with a weak queen checks and hopes.",
            },
            {
              id: "better",
              label: "A-Q and K-Q, and better things",
              verdict: "best",
              why: "He opened up front. He hasn't got Q-T to bet with.",
            },
            {
              id: "none",
              label: "None. He's on clubs",
              verdict: "wrong",
              why: "He'd check a club draw and be glad of a free card.",
            },
          ],
          explain:
            "Big number, late street, careful man. You're beaten by aces, kings, A-Q, K-Q, and the sets.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["nit", "domination"],
          kind: "act",
          prompt: "$55 to you, with Q-J.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Top pair, and behind every hand in his list that makes this bet.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You've got a gutshot and three jacks to go with it. That's not $55 worth of hope, and there's a river bet coming.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "He's been waiting since noon for this.",
            },
          ],
          explain:
            "Ask the same question as with the jack-ten: which hands pick $55? For him the list's even shorter.",
        },
      ],
    },
    {
      id: "same-number-every-time",
      table: { spot: oneSize },
      tags: tags(2, "turn", "in", ["reg"]),
      questions: [
        {
          id: "what-to-read",
          think: "read",
          concepts: ["bet-sizing-tell", "balance"],
          kind: "choice",
          prompt: "He bets small with everything. The size is no use to you. What is?",
          options: [
            {
              id: "timing",
              label: "How long he takes over it",
              verdict: "wrong",
              why: "You might get something. It's the shakiest evidence at the table, so don't start there.",
            },
            {
              id: "checks",
              label: "The times he doesn't bet",
              verdict: "best",
              why: "If the bet's always the same, the news is in the check.",
            },
            {
              id: "none",
              label: "Nothing. He's unreadable",
              verdict: "wrong",
              why: "He's unreadable in one place. He still has to choose which hands to bet.",
            },
          ],
          explain: "Everyone gives something away. If it's not how much, it's when.",
        },
        {
          id: "adjust",
          think: "predict",
          concepts: ["balance"],
          kind: "choice",
          prompt:
            "On the river he bets a third of the pot again, and you have a middling pair. Compared with the rec, how should you treat this small bet?",
          options: [
            {
              id: "less",
              label: "With less. Regs bluff more",
              verdict: "fine",
              why: "He does have more bluffs than the rec. He also has the monsters, and those cost more.",
            },
            {
              id: "same",
              label: "Exactly the same. Small is small",
              verdict: "wrong",
              why: "Small was only weak because somebody chose it for a weak hand.",
            },
            {
              id: "respect",
              label: "With more respect: his big hands bet small too",
              verdict: "best",
              why: "The rec's monsters were in another pile. His are right here.",
            },
          ],
          explain:
            "And the opposite holds. If this man ever bet the full pot, you'd sit up, because you've never seen it.",
        },
      ],
    },
    {
      id: "price-it",
      table: { spot: twoSizes },
      tags: tags(1, "turn", "in", ["rec"]),
      questions: [
        {
          id: "need",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "He bets $15 into $47. What share of the time does your call need to win?",
          hint: "Your $15, over everything that'll be in the middle once you've called.",
          answer: 19.5,
          within: 2,
          unit: "%",
          explain:
            "15 ÷ 77 is about 19%. At $45 it's 45 ÷ 137, about 33%. So the bigger bet hurts you twice: you need to win more often, and the hands behind it are better.",
        },
      ],
    },
    {
      id: "say-the-size",
      table: { spot: fortyFive },
      tags: tags(3, "turn", "in", ["rec"]),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "say",
          prompt:
            "$45 into $47. Talk it through: which hands pick this number, which hands would have picked a smaller one, and what would you have to have seen to change your mind?",
          model:
            "Overpairs, sets, A-J and K-J bet this, because the board's scary and they want it finished. Weak jacks, middle pairs, clubs and ace-king would've gone smaller, or checked. If I'd seen him bet a draw this big, or show a bluff at this size, I'd put the clubs back in and call.",
          points: [
            "You named hands for the big size, with a reason",
            "You said where the weaker hands went",
            "You named the one thing that would change it",
            "You didn't start with your own J-T",
          ],
          explain:
            "The last part matters most. A read you can't imagine changing is just a grudge.",
        },
      ],
    },
  ],
};

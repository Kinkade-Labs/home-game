import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { LAST_TO_ACT, sevenSix } from "./spots";

/**
 * Two counts here. The blank turn (5h), facing $70: jacks 51, club draws 15,
 * open-enders 30 and 55 3 stay; KTo, Q8o and 88, 77, 44 (39) go; the 42 nines and TT 6 go either way.
 * The river after the flush card and a $20 call: nines 42, missed straight draws 48, TT and 88 12
 * fold to $125; quiet flushes 7 and 55 3 call; the 51 jacks go either way.
 */
export const sevenSixBlank = vary(sevenSix, {
  id: "bluffing.76-blank-turn",
  line: { turn: { card: "5h", acts: "BB check" }, river: null },
});
export const sevenSixNoClub = vary(sevenSix, {
  id: "bluffing.76-no-club-river",
  line: { turn: { card: "5h", acts: "BB check, BTN bet 20, BB call" } },
});
export const sevenSixRaisedTurn = vary(sevenSix, {
  id: "bluffing.76-turn-raised",
  line: { turn: { card: "5c", acts: "BB check, BTN bet 20, BB raise 70" }, river: null },
});
export const sevenSixTrapper = vary(sevenSix, {
  id: "bluffing.76-trapper",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Just called with a set, then with a flush, twice in one night. Loved it both times.",
    },
  },
});

export const sixFiveProbe: Spot = {
  id: "bluffing.65-checked-twice",
  hero: "BB",
  cards: "6s 5s",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Td 8c 4h", acts: "BB check, BTN check" },
    turn: { card: "Jh", acts: "BB check, BTN check" },
    river: { card: "2c", acts: "" },
  },
};

export const fiveFourDiamonds: Spot = {
  id: "bluffing.54-diamond-turn",
  stack: 300,
  hero: "CO",
  cards: "5s 4s",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Raises straights and two pair on wet flops, and flushes as soon as he makes them. Folded a good top pair to a big river bet when three hearts were out.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Td 7d 6c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Kd", acts: "BB check, CO bet 18, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

export const setOfSevens: Spot = {
  id: "bluffing.777-capped-value",
  stack: 300,
  hero: "BTN",
  cards: "7s 7h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh Th 7c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};
export const sixFiveSameSpot = vary(setOfSevens, {
  id: "bluffing.65-same-capped-turn",
  cards: "6d 5d",
});

export const theCap: Lesson = {
  id: "bluffing.the-cap",
  title: "Attacking a capped range",
  asks: "They can't have it. Do I charge?",
  summary: "Capped says what's missing. What's still there decides whether you bluff it.",
  teaches: ["capped", "uncapped"],
  steps: [
    {
      id: "he-cant-have-it",
      title: "“He can't have it, go for it”",
      table: { spot: sevenSixBlank },
      blocks: [
        {
          kind: "text",
          text: "Jack-nine-deuce, two clubs. You bet $12 with [7d 6d], he called. He raises two pair and sets on boards like this, you've seen it, so he hasn't got one. The turn's the five of hearts: nothing.\n\nThis is what people call {capped}. And everyone's been told what you do to a capped range.",
        },
        {
          kind: "question",
          question: {
            id: "charge",
            think: "choose",
            concepts: ["capped", "fold-equity"],
            kind: "act",
            prompt: "He checks. $45 in the middle. You have seven-high and a {gutshot}.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Look at what he does have: jacks, nines, clubs and straight draws. Which of those is folding on a blank?",
              },
              {
                id: "small",
                act: "bet",
                to: 20,
                verdict: "wrong",
                why: "He calls that with everything that called the flop. Less than one in five go.",
              },
              {
                id: "huge",
                act: "bet",
                to: 70,
                verdict: "wrong",
                why: "It has to work 61% of the time. Gutshots and small pairs go, and the weaker nines. We'll count it, and it doesn't get there.",
              },
            ],
            explain:
              "He can't have the nuts and he isn't folding either. Both are true. “Capped” only told you the first.",
          },
        },
      ],
    },
    {
      id: "look-at-whats-there",
      title: "What's gone, and what's there",
      table: { spot: sevenSixBlank },
      blocks: [
        {
          kind: "text",
          text: "A cap is a hole at the top. You find it by asking what's **missing**: here it's the sets and jack-nine, which he'd have raised.",
        },
        {
          kind: "range",
          title: "What called $12 on jack-nine-deuce",
          board: "Jc 9c 2s 5h",
          dead: "7d 6d",
          layers: [
            { label: "Pairs under the jack", range: "TT, 88, 77, 55, 44", tone: "air" },
            { label: "Straight draws", range: "QT, T8, KTo, Q8o", tone: "draw" },
            { label: "Nines", range: "A9, K9s, Q9s, T9, 98", tone: "medium" },
            { label: "Jacks", range: "AJ, KJ, QJ, JT, J8s", tone: "value" },
            { label: "Gone: he raised them", range: "JJ, 99, 22, J9", tone: "gone" },
          ],
          note: "The grid can't show suits: another 15 club draws belong in here too.",
        },
        {
          kind: "text",
          text: "The bluff depends on what's **left**. That's a separate question, and it gets skipped because the first one felt so clever. So look at everything around the hole.",
        },
        {
          kind: "question",
          question: {
            id: "blank-turn-sort",
            think: "predict",
            concepts: ["capped", "range"],
            kind: "sort",
            prompt: "Say you did fire $70 on this turn. Who stays?",
            buckets: [
              { id: "stays", label: "Stays" },
              { id: "goes", label: "Goes" },
            ],
            items: [
              {
                id: "jacks",
                label: "Jacks: A-J to J-8",
                hands: "AJ, KJ, QJ, JT, J8s",
                in: "stays",
              },
              {
                id: "nines",
                label: "Tens, and nines: A-9 to 9-8",
                hands: "TT, A9, K9s, Q9s, T9, 98",
                in: ["stays", "goes"],
                why: "Some let go of second pair for $70 and some don't. We'll count it both ways.",
              },
              {
                id: "clubs",
                label: "Club draws",
                hands:
                  "AcQc, AcTc, Ac8c, Ac7c, Ac6c, Ac4c, Ac3c, KcTc, Kc8c, Kc7c, KcQc, Qc8c, Tc8c, 8c7c, 8c6c",
                in: "stays",
              },
              {
                id: "open",
                label: "Q-T and T-8, open-ended",
                hands: "QTo, T8o, QhTh, QdTd, QsTs, Th8h, Td8d, Ts8s",
                in: "stays",
              },
              {
                id: "strong",
                label: "5-5",
                hands: "55",
                in: "stays",
                why: "Fives just turned a set. Never mind the cap.",
              },
              { id: "gutshots", label: "Gutshots: K-T and Q-8", hands: "KTo, Q8o", in: "goes" },
              { id: "small", label: "8-8, 7-7, 4-4", hands: "88, 77, 44", in: "goes" },
            ],
            explain:
              "39 of 186 go for certain, which is 21%. Give yourself every single nine and pair of tens as well and it's 87, or 47%, for a bet that needs 61. The jacks and the draws are more than half of him, and they decided to stick around on the flop.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The most expensive half-thought in poker",
          text: "“He's capped, so I'll bluff him.” After a call on a wet flop he's capped at top pair and stuffed with draws. That's the best spot of the night **with a set** and one of the worst with seven-high.",
        },
      ],
    },
    {
      id: "one-word-two-plays",
      title: "One word, two plays",
      blocks: [
        {
          kind: "text",
          text: "What capped him tells you what's left. A call keeps the hands that wanted to continue. Checks keep the hands that didn't.",
        },
        {
          kind: "compare",
          head: ["What he did", "What's left", "So"],
          rows: [
            [
              "Called on a wet flop",
              "Top pairs, second pairs, live draws",
              "Bet big **with a good hand**",
            ],
            [
              "Checked twice",
              "Ace-high, small pairs, a weak ten",
              "**Bluff**, and it needn't be big",
            ],
            [
              "Called twice, draws missed",
              "Pairs, and a pile that missed",
              "Bluff the river, if the pairs can go",
            ],
            [
              "Called on a dry flop",
              "Maybe everything: nobody hurries on dry",
              "Not capped. Start again.",
            ],
          ],
        },
        {
          kind: "question",
          question: {
            id: "which-spot",
            think: "goal",
            concepts: ["capped", "value-target"],
            kind: "choice",
            prompt:
              "She just calls you on queen-ten-seven with two hearts, and the turn's a black deuce. She'd have raised a set. What do you want to be holding?",
            options: [
              {
                id: "set",
                label: "[7s 7h], a set",
                verdict: "best",
                why: "She can't beat it and she isn't folding queens, tens, hearts or king-jack. Bet a lot.",
              },
              {
                id: "air",
                label: "[6d 5d], since she can't have a big hand",
                verdict: "wrong",
                why: "She has a hundred medium ones, and they all just said they're staying.",
              },
              {
                id: "tens",
                label: "[Ac Tc], to protect it",
                verdict: "wrong",
                why: "It's fine, and it's a bit behind all her queens. It isn't what makes this spot special.",
              },
            ],
            explain:
              "Can't have the top and won't let go of the middle: that's a value bettor's dream. Hold on to the same read until the draws miss and it may turn into a bluffer's.",
          },
        },
      ],
    },
    {
      id: "the-flush-card",
      title: "Did that card take the lid off?",
      table: { spot: sevenSix, at: { street: "turn", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Back to seven-six, but the turn is the five of **clubs**. He was capped on the flop. Is he now?",
        },
        {
          kind: "question",
          question: {
            id: "uncapped",
            think: "read",
            concepts: ["uncapped", "capped"],
            kind: "choice",
            prompt: "What did the [5c] do to the hands that called your flop bet?",
            options: [
              {
                id: "flushes",
                label: "Gave him flushes, so there's a top to his range again",
                verdict: "best",
                why: "He raises sets on the flop. He calls with draws. So the draws were all still in there when the club came.",
              },
              {
                id: "still",
                label: "Nothing, he'd have raised a big hand on the flop",
                verdict: "wrong",
                why: "They weren't big hands on the flop. They were two clubs.",
              },
              {
                id: "weak",
                label: "Made him weaker, since everyone hates that card",
                verdict: "wrong",
                why: "His jacks hate it. His king-four of clubs is trying to look bored.",
              },
            ],
            explain:
              "A call keeps draws in. So the card that finishes the draw is the one that {uncapped|un-caps} him, and it's worth naming on the flop: “he's capped, unless a club comes”.",
          },
        },
        {
          kind: "text",
          text: "Which is awkward for you. He might have it, and his jacks have just got nervous. Both at once. If you bet $70 you fold some of the nervous ones, pay off the flushes, and never find out which it was.",
        },
      ],
    },
    {
      id: "small-question",
      title: "Ask with $20",
      table: { spot: sevenSix, at: { street: "turn", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Most people who make a flush here raise it. They've been waiting for it, and a fourth club would spoil it. Tap this man and you'll see he's one of them. So give him something to raise.",
        },
        {
          kind: "question",
          question: {
            id: "turn-size",
            think: "choose",
            concepts: ["uncapped", "bet-sizing-tell"],
            kind: "act",
            prompt: "$45 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It costs nothing and it tells you nothing. If he bets the river you'll be guessing whether it's the flush.",
              },
              {
                id: "forty",
                act: "bet",
                to: 20,
                verdict: "best",
                why: "Flushes raise and you fold for $20. Jacks and nines call. When he only calls, you've found something out.",
              },
              {
                id: "big",
                act: "bet",
                to: 70,
                verdict: "wrong",
                why: "The flushes call or shove, the rest are split, and you've spent $70 on it. There's a street left to use.",
              },
            ],
            explain:
              "The $20 won't win the pot often, and that's fine. It keeps his weak hands in and lets the strong ones put their hand up.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Small, then big",
          text: "When a card might have un-capped them, bet small. If they raise, thanks and goodnight. If they just call, the lid's back on, and **now** the river can be big.",
        },
      ],
    },
    {
      id: "river-count",
      title: "He just called",
      table: { spot: sevenSix },
      blocks: [
        {
          kind: "text",
          text: "The river's the [3h]. He checks. He didn't raise a big hand on the flop or a flush on the turn. This time the hole at the top is real, and the draws that kept him company have missed.",
        },
        {
          kind: "question",
          question: {
            id: "river-sort",
            think: "predict",
            concepts: ["fold-equity", "capped"],
            kind: "sort",
            prompt: "You're looking at $125 into $85. It needs 60%. Who goes?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "calls", label: "Calls" },
            ],
            items: [
              {
                id: "missed",
                label: "Missed straights: K-T, Q-T, T-8, Q-8",
                hands:
                  "KTo, KdTd, KhTh, KsTs, QTo, QdTd, QhTh, QsTs, T8o, Td8d, Th8h, Ts8s, Qd8d, Qh8h, Qs8s",
                in: "folds",
              },
              {
                id: "nines",
                label: "Nines",
                hands: "A9, K9s, Q9s, T9, 98",
                in: "folds",
              },
              { id: "tens", label: "T-T and 8-8", hands: "TT, 88", in: "folds" },
              {
                id: "jacks",
                label: "Jacks",
                hands: "AJ, KJ, QJ, JT, J8s",
                in: ["folds", "calls"],
                why: "Three clubs, a big bet, and he lets one pair go when a flush comes in. More fold than call.",
              },
              { id: "sets", label: "5-5", hands: "55", in: "calls" },
              {
                id: "quiet",
                label: "A flush that kept quiet",
                hands: "Ac8c, KcTc, Qc8c, Tc8c, 8c7c, Kc4c, Ac4c",
                in: "calls",
                why: "He raises them as a rule. Leave a few in, because nobody follows their own rule every time.",
              },
            ],
            explain:
              "102 fold before you even ask a jack. That's 63% of 163, already over the bar. Half the jacks going takes it to about 78%.",
          },
        },
        {
          kind: "question",
          question: {
            id: "river-act",
            think: "choose",
            concepts: ["bluff", "overbet"],
            kind: "act",
            prompt: "Seven-high. $85 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You paid $32 to find out he can't have it, and then didn't use it.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "fine",
                why: "Needs half and gets more. It's a bit easier for a jack to talk itself into $85.",
              },
              {
                id: "over",
                act: "bet",
                to: 125,
                verdict: "best",
                why: "Everything without a jack goes for less, so this extra bit is aimed at the jacks.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "$258 into $85 needs 75%. A jack that's folding goes for $125, so the other $133 is only for the times he has the quiet flush.",
              },
            ],
            explain:
              "Same man, same word “capped” as on the blank turn, and now it's a bluff, because the hands underneath the hole can go. That's what changed between the two.",
          },
        },
      ],
    },
    {
      id: "five-checks",
      title: "Five things before you fire",
      blocks: [
        {
          kind: "text",
          text: "Ten seconds, in this order. The first “no” ends it.\n\n1. **What's left?** Pairs and draws that like the price, or hands that can go?\n2. **Is he still capped?** Did this card finish what he called with?\n3. **Is it this person?** Some people's calls hide sets.\n4. **Is there a number?** What would a jack fold to? If you can't think of one, there isn't one.\n5. **Does your line make sense?** You're about to say you've got it. Would you have played it this way?",
        },
        {
          kind: "question",
          question: {
            id: "which-failed",
            think: "predict",
            concepts: ["capped", "line"],
            kind: "choice",
            prompt:
              "Ace-king-four. You check the flop, check the turn, and the river pairs the four. He's checked three times. You bet double the pot. Which of the five is shakiest?",
            options: [
              {
                id: "line",
                label: "Your line: what big hand checks twice and then does that?",
                verdict: "best",
                why: "An ace bets that flop. He won't put it in words, but it smells off, and curious people call when it smells off.",
              },
              {
                id: "left",
                label: "What's left: he has too many strong hands",
                verdict: "wrong",
                why: "Three checks. He has queens-high, eights, a five.",
              },
              {
                id: "card",
                label: "The card: the four un-capped him",
                verdict: "wrong",
                why: "How many fours does he have? One or two.",
              },
            ],
            explain:
              "The spot's a good bluff, for a third or a half of the pot. The story matters most when the number's big, since a small bet doesn't have to explain itself.",
          },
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
            id: "76-clubs",
            title: "Seven-six and the flush card",
            start: {
              table: { spot: sevenSix },
              question: {
                id: "start",
                think: "choose",
                concepts: ["capped", "bluff"],
                kind: "act",
                prompt: "Club on the turn, $20 called, blank river, check. $85.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Nines, missed straights and nervous jacks, and you let them all win.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "fine",
                    why: "Good. A shade kind to the jacks.",
                  },
                  {
                    id: "over",
                    act: "bet",
                    to: 125,
                    verdict: "best",
                    why: "The lid's on and what's under it can fold.",
                  },
                ],
                explain: "He had two chances to say he had something.",
              },
            },
            twists: [
              {
                id: "raised",
                changes: "action",
                from: "start",
                say: "Rewind to the turn. You bet $20 and he makes it $70.",
                table: { spot: sevenSixRaisedTurn },
                question: {
                  id: "raised",
                  think: "choose",
                  concepts: ["uncapped"],
                  kind: "act",
                  prompt: "$50 more to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "This is what the $20 was for. He's told you, and it was cheap.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "To hit what? An eight makes you a straight, and he's holding a flush.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "People don't raise the flush card and then fold. You'd be bluffing the one part of his range that isn't going anywhere.",
                    },
                  ],
                  explain:
                    "Folding for $20 is the good version of this hand. In the bad version you bet $70 and he waits for the river.",
                },
                shift:
                  "Capped was a guess that he was about to confirm or deny. He denied it. Nothing in your cards ever mattered here.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "River again, he just called the $20. But this one {slowplay|slowplays}: you've seen him flat a set and a flush tonight.",
                table: { spot: sevenSixTrapper },
                question: {
                  id: "trapper",
                  think: "predict",
                  concepts: ["capped", "slowplay"],
                  kind: "choice",
                  prompt: "What did his turn call tell you this time?",
                  options: [
                    {
                      id: "nothing",
                      label: "Nothing about the top: the flushes are all still there",
                      verdict: "best",
                      why: "The $20 question only works on people who'd have answered it.",
                    },
                    {
                      id: "same",
                      label: "The same: he'd have raised a flush",
                      verdict: "wrong",
                      why: "Not this one. You've watched him not do it.",
                    },
                    {
                      id: "strong",
                      label: "That he has a flush",
                      verdict: "wrong",
                      why: "He has nines and king-tens as well. He calls with a lot of things, that's rather the point of him.",
                    },
                  ],
                  explain:
                    "He still has a heap of missed hands, so a bluff isn't dead. But put twenty or so flushes and a few sets back in and it goes from a clear bet to a close one. If you fire, a pot-size bet is plenty. If you check, nobody can blame you.",
                },
                shift:
                  "The board, the price and the bottom of his range are the same. You've lost the lid, and with it the reason to go big.",
              },
              {
                id: "no-club",
                changes: "board",
                from: "start",
                say: "Your first man again, and the same bets. But the turn was the [5h], so the flush never came.",
                table: { spot: sevenSixNoClub },
                question: {
                  id: "no-club",
                  think: "choose",
                  concepts: ["capped", "elastic"],
                  kind: "act",
                  prompt: "Jack-nine-deuce, five, trey. He called $20 and checks. $85.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Clubs and straights all missed. A third of what he has can't beat a pair of deuces.",
                    },
                    {
                      id: "two-thirds",
                      act: "bet",
                      size: 0.66,
                      verdict: "best",
                      why: "It needs 40%. The missed draws are most of that and the worried nines are the rest.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      to: 125,
                      verdict: "fine",
                      why: "It makes money, since the nines go too. But the extra $70 was for jacks who were frightened of clubs, and there's nothing here to be frightened of.",
                    },
                  ],
                  explain:
                    "No flush card means top pair feels fine, so stop trying to fold it. But now the club draws are busted too, and busted draws are cheap.",
                },
                shift:
                  "He's more capped than before, and that didn't make the bet bigger. The jacks left the list, the clubs joined it, and the price followed.",
              },
            ],
            lesson:
              "“Capped” never gave you the play. Each time you had to look at the hands under the lid and ask if they'd go.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Capped is what's missing. Look at what's left before you put a chip in.",
    "Called on a wet flop: value-bet. Checked twice: bluff.",
    "If a card may have finished their draw, bet small and let the good hands raise.",
    "A cap is about this person. Some people's calls hide everything.",
  ],
  drills: [
    {
      id: "value-bluff-neither",
      questions: [
        {
          id: "sort-spots",
          think: "goal",
          concepts: ["capped", "value-bet", "bluff"],
          kind: "sort",
          prompt: "He's capped in all five. What's each one good for?",
          buckets: [
            { id: "value", label: "Value spot" },
            { id: "bluff", label: "Bluff spot" },
          ],
          items: [
            {
              id: "wet-call",
              label: "Called the flop on J-T-6 with two hearts. Turn's a black trey",
              in: "value",
            },
            {
              id: "two-checks",
              label: "Checked behind on the flop and the turn, on Q-7-4-2",
              in: "bluff",
            },
            {
              id: "missed",
              label: "Called twice on T-9-4 with two clubs. River's a red ace",
              in: "bluff",
              why: "The draws are dead and the tens have an ace to look at.",
            },
            {
              id: "station",
              label: "The station called the flop and turn on K-8-5-2. River's a trey",
              in: "value",
              why: "King-x, eights, fives. All staying.",
            },
            {
              id: "third-check",
              label: "Raised before the flop, then checked it all the way on 8-6-3-3-9",
              in: "bluff",
              why: "Ace-king and king-queen, mostly, wondering how it went wrong.",
            },
          ],
          explain:
            "Calls leave hands that like it there. Checks, and rivers that kill draws, leave hands that don't.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "which-cards-uncap",
      table: { spot: setOfSevens, at: { street: "flop", acts: 3 } },
      questions: [
        {
          id: "uncap",
          think: "read",
          concepts: ["uncapped", "capped"],
          kind: "pick",
          prompt:
            "Queen-ten-seven, two hearts. He called $15; he'd have raised a set or two pair. Which turn cards would give him a hand you can't push around?",
          options: [
            {
              id: "heart",
              label: "[4h]",
              right: true,
              why: "His heart draws called. They're flushes now.",
            },
            {
              id: "king",
              label: "[Kc]",
              right: true,
              why: "Ace-jack and jack-nine both make a straight, and both called the flop.",
            },
            { id: "nine", label: "[9d]", right: true, why: "King-jack and jack-eight get there." },
            {
              id: "three",
              label: "[3c]",
              right: false,
              why: "Nothing he called with cares about a trey.",
            },
            { id: "two", label: "[2d]", right: false },
          ],
          explain:
            "The cards that un-cap him are the ones his **calls** were waiting for. Name them on the flop and you won't be surprised by them.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "set-gets-paid",
      table: { spot: setOfSevens },
      questions: [
        {
          id: "set",
          think: "choose",
          concepts: ["capped", "value-bet"],
          kind: "act",
          prompt:
            "You have three sevens. He called the flop, the deuce of spades is a blank, and he checks. $51.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A third of the deck wrecks this for you or for the people paying you.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Called by all of them. They'd have called more.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.2,
              verdict: "best",
              why: "Queens, tens, hearts and king-jack are staying, and he can't beat you. That's the good kind of capped.",
            },
          ],
          explain:
            "No bluff in sight. It's the same read as always, he'd have raised the big ones, used by the right hand.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "same-turn-with-air",
      table: { spot: sixFiveSameSpot },
      questions: [
        {
          id: "air",
          think: "choose",
          concepts: ["capped", "fold-equity"],
          kind: "act",
          prompt: "Same flop call, same blank, same check. You have [6d 5d].",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "He has queens, tens and draws. There's a river coming that may kill half of them.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "It needs 54% and he folds a few middle pairs and small ones. The rest are the reason a set would love it here.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "Nobody who called $15 on the flop is folding to $17.",
            },
          ],
          explain:
            "If you wanted to bet because he can't have a set, that's half a reason. Say the other half: “…and he folds a queen.” He doesn't.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "checked-behind-twice",
      table: { spot: sixFiveProbe },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "He raised on the button, then checked behind on ten-eight-four and again on the jack. What's he mostly got?",
          options: [
            {
              id: "high",
              label: "Ace-high, king-high and small pairs",
              verdict: "best",
              why: "A rec who has a ten bets it. He had two chances.",
            },
            {
              id: "slow",
              label: "An overpair he's being careful with",
              verdict: "wrong",
              why: "On a board this wet? He'd have been betting it since the ten.",
            },
            {
              id: "tens",
              label: "Tens and jacks, keeping it small",
              verdict: "wrong",
              why: "Some. They're the part that calls, and they're the smaller part.",
            },
          ],
          explain:
            "Two checks from somebody who bets good hands fast. That's a cap with soft stuff under it.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "probe"],
          kind: "act",
          prompt: "The deuce of clubs. You're first to act with six-high and $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "His ace-nine checks behind and takes it. Six-high beats no hand in poker that isn't also six-high.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "best",
              why: "It needs 40% and about half of what he has is high cards.",
            },
            {
              id: "triple",
              act: "bet",
              size: 3,
              verdict: "wrong",
              why: "$65 to win $21. A pair of tens gets suspicious, and the ace-highs were going anyway.",
            },
          ],
          explain:
            "The targets are ace-nine and pocket fives, and $14 is enough for them. You don't need to scare the jacks; you need there to be fewer of them than of the rest.",
        },
      ],
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
    },
    {
      id: "small-then-big",
      whatIf: {
        id: "54-diamonds",
        title: "Five-four and the third diamond",
        start: {
          table: { spot: fiveFourDiamonds, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["uncapped", "bluff"],
            kind: "act",
            prompt:
              "Ten-seven-six with two diamonds. You bet $12 with five-four, he called. The turn's the king of diamonds and he checks. $45.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You still have an open-ender. But he'll have a pair or a diamond on most rivers and you'll be guessing.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "Flushes raise it, and he's the type. Everybody else calls and tells you they're worried.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "If he has the flush you've paid $70 for what $18 would have told you.",
              },
            ],
            explain:
              "The card that scares his pairs is also the one that may have made his hand. Find out cheaply.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls the $18. The river is the [2h] and he checks.",
            table: { spot: fiveFourDiamonds },
            question: {
              id: "river",
              think: "choose",
              concepts: ["capped", "bluff"],
              kind: "act",
              prompt: "Your straight didn't come. $81 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Five-high. He's just told you he hasn't got a flush.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "The busted jack-nines and queen-nines go. A ten calls $25.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 1.1,
                  verdict: "best",
                  why: "There's a king and three diamonds out there. You've seen him let a better pair than a ten go on a board like this.",
                },
              ],
              explain:
                "He raises flushes and he didn't raise. A nine-eight or two pair would have raised the flop. King-ten made two pair on the turn, so that can still be here, nine ways. Against it there are nearly 50 combos with a ten, and those are who the $90 is for.",
            },
            shift:
              "Your draw's dead, and the bet's much better than it was a street ago. He answered the question.",
          },
          {
            id: "raise",
            changes: "action",
            from: "start",
            say: "Go back. You bet the $18 on the turn and he makes it $60.",
            table: {
              spot: vary(fiveFourDiamonds, {
                id: "bluffing.54-diamond-raised",
                line: {
                  turn: { card: "Kd", acts: "BB check, CO bet 18, BB raise 60" },
                  river: null,
                },
              }),
            },
            question: {
              id: "raise",
              think: "choose",
              concepts: ["uncapped", "pot-odds"],
              kind: "act",
              prompt: "$42 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "You've got eight cards to a straight and he's got a flush. Two of the eight are diamonds.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You could hit and still lose, and pay for the privilege on the river.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "“He might fold a small flush.” Has he ever?",
                },
              ],
              explain: "The plan had two endings and this is the other one. $18, well spent.",
            },
            shift:
              "Same bet, opposite news. The size was chosen so that you could stand either answer.",
          },
        ],
        lesson:
          "Small when the lid might be off. Big once he's shown you it's on. Out when he's shown you it isn't.",
      },
      questions: [],
      tags: { level: 3, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "failed-check-one",
      questions: [
        {
          id: "which",
          think: "predict",
          concepts: ["capped", "slowplay"],
          kind: "choice",
          prompt:
            "Your friend tells you about a hand. Ace-seven-deuce, no draws, a stranger calls the flop and the turn, your friend shoves the river with jack-high and gets shown a set of sevens. “He was capped! He'd have raised it!” What went wrong?",
          options: [
            {
              id: "dry",
              label: "On a board that dry, a set has no reason to hurry",
              verdict: "best",
              why: "Nothing's coming. Calling twice with sevens there is what most people do, so the calls didn't cap him.",
            },
            {
              id: "unlucky",
              label: "Nothing, he just ran into it",
              verdict: "wrong",
              why: "He did run into it. He also shoved at a range full of aces that weren't folding.",
            },
            {
              id: "size",
              label: "He should have bet the river smaller",
              verdict: "wrong",
              why: "It would have been a cheaper mistake.",
            },
          ],
          explain:
            "A call caps someone when their big hands had a reason to raise. Wet boards give them one. Ace-seven-deuce doesn't. And even without the sets, he'd be bluffing aces.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "believable",
      questions: [
        {
          id: "story",
          think: "predict",
          concepts: ["line", "bluff"],
          kind: "choice",
          prompt:
            "Three rivers where he's got one pair and you've got nothing. In which one does a big bet look most like a real hand?",
          options: [
            {
              id: "barrels",
              label: "You bet the flop, bet the turn, and the river's an ace after you raised pre",
              verdict: "best",
              why: "That's how ace-king and ace-queen play. He's seen it a hundred times.",
            },
            {
              id: "sudden",
              label: "You checked the flop and turn, and the river's an offsuit deuce",
              verdict: "wrong",
              why: "Which hand got good on the deuce? He'll wonder about that.",
            },
            {
              id: "limp",
              label: "You limped, called two bets, and now the board pairs his card",
              verdict: "wrong",
              why: "He just made trips. No story helps.",
            },
          ],
          explain:
            "Only the players who think about you will check the plot. But even people who don't will call when something feels odd, and big sudden bets feel odd.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "say-the-cap",
      table: { spot: sevenSix },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["capped", "fold-equity"],
          kind: "say",
          prompt:
            "You're about to bet $125 with seven-high. Say why, without stopping at “he's capped”.",
          model:
            "He raises sets on the flop and flushes on the turn, and he did neither. What's left is nines, missed straights and some jacks. The first two fold to anything and he's folded a jack before when the flush came. I need 60% and I've got a bit more than that before a single jack folds.",
          points: [
            "You said what's missing and which action removed it",
            "You said what's left and which part goes",
            "You compared that to 60%",
            "You had a reason that's about him",
          ],
          explain: "“He's capped” is where the sentence starts.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};

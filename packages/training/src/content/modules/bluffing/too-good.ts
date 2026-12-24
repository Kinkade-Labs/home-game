import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceEight, aceJack, LAST_TO_ACT } from "./spots";

/**
 * Ace-jack's river, as counted: QT 16, 44 3 and AK 6 beat it; KJ 6 and A4 6 don't; AJ 4 splits
 * and is left out. The fours beat about 9% of a rec's range after two calls; the eights that
 * checked the turn beat about 60% of theirs (a rec's hands after each line, from the bots).
 */
export const aceJackTurnCall = vary(aceJack, {
  id: "bluffing.aj-turn-called",
  line: {
    turn: { card: "Ks", acts: "SB check, UTG bet 60, BTN fold, SB call" },
    river: { card: "8s", acts: "SB check" },
  },
});
export const ninesInstead = vary(aceJack, { id: "bluffing.99-same-river", cards: "9s 9d" });
export const aceJackNit = vary(aceJack, {
  id: "bluffing.aj-river-nit",
  villains: { SB: { type: "nit", stack: 625 } },
});

export const foursTwoBarrels: Spot = {
  id: "bluffing.54-third-pair",
  stack: 300,
  hero: "BTN",
  cards: "5d 4d",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Calls two bets with second pair, then gives it up when a bigger card lands. Doesn't pay for gutshots.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9d 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Qs", acts: "BB check" },
  },
};
export const eightsCheckedTurn: Spot = {
  id: "bluffing.87-checked-turn",
  stack: 300,
  hero: "BTN",
  cards: "8d 7d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 8h 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Ks", acts: "BB check, BTN check" },
    river: { card: "4d", acts: "BB check" },
  },
};

export const aceEightStation = vary(aceEight, {
  id: "bluffing.a8-station",
  villains: { HJ: { type: "station" } },
});
export const aceEightKnown = vary(aceEight, {
  id: "bluffing.a8-known",
  villains: {
    HJ: {
      notes:
        "Every Friday for years. Bets one pair small on the river, gets raised big, folds, and tells everyone about it.",
    },
  },
});
export const aceEightBigBet = vary(aceEight, {
  id: "bluffing.a8-big-bet",
  line: { river: { card: "2d", acts: "BB check, HJ bet 80" } },
});

export const aceQueenKing: Spot = {
  id: "bluffing.aq-king-river",
  stack: 300,
  hero: "BTN",
  cards: "Ad Qc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 7h 3d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "5c", acts: "BB check, BTN bet 32, BB call" },
    river: { card: "Kd", acts: "BB check" },
  },
};

export const tenEightPolar: Spot = {
  id: "bluffing.t8-big-river-bet",
  blinds: [2, 5],
  stack: 1000,
  hero: "BB",
  cards: "Ts 8s",
  villains: {
    BTN: {
      type: "reg",
      notes: "Checks one pair on rivers. When he bets big he has it or he hasn't.",
    },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Td 6c 3h", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "Jc", acts: "BB check, BTN bet 70, BB call" },
    river: { card: "2s", acts: "BB check, BTN bet 230" },
  },
};

export const tooGood: Lesson = {
  id: "bluffing.too-good",
  title: "Too good to bluff",
  asks: "I've got a pair. Should I turn it into a bluff?",
  summary: "What does a check beat? What does a bet fold? If they're the same hands, check.",
  teaches: ["showdown-value", "bluff"],
  steps: [
    {
      id: "clever-shove",
      title: "A clever shove",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "You've got aces and jacks. Five ways to the flop, three on the turn, and when the king came the small blind made just about the smallest raise allowed, $60 to $125. You called. The river's the [8s], and he checks before the card's stopped moving.\n\nHe looks weak. You've got the [As]. There are three spades. $430 in the middle and he has $450 left.",
        },
        {
          kind: "question",
          question: {
            id: "first-go",
            think: "choose",
            concepts: ["showdown-value", "bluff"],
            kind: "act",
            prompt: "What do you do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Two pair wins some of these. Turn them over.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.4,
                verdict: "wrong",
                why: "Which worse hand calls $170 on ace-king-jack with three spades? King-jack, if he's in the mood. Everything ahead of you calls every time.",
              },
              {
                id: "shove",
                act: "bet",
                to: 450,
                verdict: "wrong",
                why: "It tells a lovely story. Who's folding at the end of it?",
              },
            ],
            explain:
              "This was a real hand. The $450 went in. The small blind thought for two minutes and called with queen-ten, which he'd had since the turn. We'll go through what the shove was asking for.",
          },
        },
      ],
    },
    {
      id: "two-lists",
      title: "Make two lists",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "Before you bluff with something that isn't nothing, answer these. **What do I beat if I check? What folds if I bet?**\n\nHe called $35 on the flop and min-raised a king.",
        },
        {
          kind: "question",
          question: {
            id: "aj-sort",
            think: "predict",
            concepts: ["showdown-value", "fold-equity"],
            kind: "sort",
            prompt: "Sort what he can have by what happens when you shove $450.",
            buckets: [
              { id: "beat-and-folds", label: "You beat it, and it folds" },
              { id: "better-stays", label: "Beats you, and calls" },
              { id: "better-goes", label: "Beats you, and folds" },
            ],
            items: [
              {
                id: "queen-ten",
                label: "Q-T",
                hands: "QT",
                in: "better-stays",
                why: "The nuts, until the spade. He's worried, he thinks, he calls.",
              },
              { id: "ace-king", label: "A-K", hands: "AK", in: "better-stays" },
              { id: "fours", label: "4-4", hands: "44", in: "better-stays" },
              { id: "king-jack", label: "K-J", hands: "KJ", in: "beat-and-folds" },
              { id: "ace-four", label: "A-4", hands: "A4", in: "beat-and-folds" },
            ],
            explain:
              "The third bucket's empty, and it's the only one a bluff can live in. You fold 12 combos you were beating and get called by 25 you weren't.",
          },
        },
        {
          kind: "math",
          title: "What the cleverness costs",
          lines: [
            { say: "Check: you win 12 of 37", sum: "12 / 37 * 430", is: 139, unit: "$" },
            {
              say: "Shove, if king-jack and ace-four fold every time",
              sum: "12 / 37 * 430 - 25 / 37 * 450",
              is: -165,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "Three hundred dollars between them. And look at the first part of each line: it's the same number. The shove wins the pots you'd have won anyway, then pays $450 to the rest.",
        },
      ],
    },
    {
      id: "same-hands",
      title: "If the lists match, check",
      blocks: [
        {
          kind: "callout",
          tone: "key",
          title: "Two lists",
          text: "Hands a check beats. Hands a bet folds. If they're the same hands, check: you'd be chasing out people you'd already beaten. If the folding hands beat **you**, a bluff's allowed, and the showdown you're giving up wasn't worth much.",
        },
        {
          kind: "question",
          question: {
            id: "clever-or-tidy",
            think: "goal",
            concepts: ["showdown-value"],
            kind: "sort",
            prompt:
              "Folding out better hands is clever. Folding out worse ones is tidying up. Which is which?",
            buckets: [
              { id: "clever", label: "Clever" },
              { id: "tidy", label: "Tidying up" },
            ],
            items: [
              {
                id: "second-pair",
                label:
                  "Second pair bets big on the river into a range of missed draws and top pairs",
                in: "tidy",
                why: "Draws go, top pairs stay.",
              },
              {
                id: "fours",
                label: "Pocket fours raise a man who bets thin with top pair and hates big pots",
                in: "clever",
              },
              {
                id: "ace-king",
                label: "Ace-king high bets a dead river “to take it down”",
                in: "tidy",
                why: "It takes it down from ace-queen and king-ten.",
              },
              {
                id: "third",
                label:
                  "Third pair, after two bets were called, shoves at somebody who folds second pair",
                in: "clever",
                why: "Second pair's better than you, and it goes.",
              },
            ],
            explain:
              "Tidying up feels great because it nearly always works. They fold! Of course they do. You were winning.",
          },
        },
      ],
    },
    {
      id: "half-match",
      title: "When the lists half match",
      blocks: [
        {
          kind: "text",
          text: "Most rivers are messier than that. A check wins some of the time, and a bet folds a few hands you beat *and* a few you don't. So put a price on the check.\n\nSay there's $100 out there and your third pair wins three times in ten if nobody bets. That's $30 you already own, and a bluff has to make more than that. Breaking even isn't good enough any more.",
        },
        {
          kind: "math",
          title: "Betting $100 into that $100",
          lines: [
            { say: "It works half the time", sum: "0.5 * 100 - 0.5 * 100", is: 0, unit: "$" },
            { say: "It works 65% of the time", sum: "0.65 * 100 - 0.35 * 100", is: 30, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "So the bar went from 50% to 65%, just to draw level with doing nothing. There's a shortcut for a pot-size bet: take what a check wins and add half of it to 50. Win one in ten by checking and the bar's 55. Win four in ten and it's 70.",
        },
        {
          kind: "question",
          question: {
            id: "one-in-three",
            think: "choose",
            concepts: ["showdown-value", "break-even"],
            kind: "choice",
            prompt:
              "Your third pair wins about a third of the time by checking. You reckon a pot-size bet gets through 60% of the time. Bet or check?",
            options: [
              {
                id: "check",
                label: "Check: 60% isn't enough with this hand",
                verdict: "best",
                why: "50 plus half of 33 is about 67. You're seven points short.",
              },
              {
                id: "bet",
                label: "Bet: a pot-size bluff only needs 50%",
                verdict: "wrong",
                why: "With seven-high, yes. This hand was already winning a third of the pot.",
              },
              {
                id: "smaller",
                label: "Bet, but smaller, so it needs less",
                verdict: "wrong",
                why: "It needs less and gets less. And what still folds to a small bet is mostly the stuff you beat.",
              },
            ],
            explain:
              "The same 60% makes money with nothing in your hand and loses it with third pair. That's what people mean by a hand being too good to bluff.",
          },
        },
      ],
    },
    {
      id: "your-bets-did-it",
      title: "Your own bets spend it",
      table: { spot: foursTwoBarrels },
      blocks: [
        {
          kind: "text",
          text: "Now a pair you can bluff with. You had [5d 4d] on king-nine-four, bet $12, bet $35, and got two calls. The river's a queen. You've still got a pair of fours, so you've still got {showdown-value}. Haven't you?",
        },
        {
          kind: "question",
          question: {
            id: "fours-beat",
            think: "read",
            concepts: ["showdown-value", "range"],
            kind: "choice",
            prompt:
              "Of the hands that called both bets, roughly how many does a pair of fours beat?",
            options: [
              {
                id: "tenth",
                label: "About one in ten",
                verdict: "best",
                why: "A few stubborn ace-highs and a deuce. Everyone else you beat has gone home.",
              },
              {
                id: "third",
                label: "About one in three",
                verdict: "wrong",
                why: "On the flop, maybe. You've bet $47 at them since then.",
              },
              {
                id: "half",
                label: "About half, he calls with anything",
                verdict: "wrong",
                why: "With anything that's a pair. And all of those pairs are bigger than yours.",
              },
            ],
            explain:
              "“I've got a pair, I'll check it down” was true two bets ago. Your bets folded the hands that pair was beating. That's what they were for.",
          },
        },
        {
          kind: "text",
          text: "Here's what your bets did to that pair, against an ordinary rec's hands.",
        },
        {
          kind: "compare",
          head: ["When", "A pair of fours beats"],
          rows: [
            ["He checks the flop", "About 6 in 10"],
            ["He's called $12", "About 4 in 10"],
            ["He's called $35 more", "About 2 in 10"],
            ["The queen lands", "Fewer than 1 in 10"],
          ],
        },
        {
          kind: "text",
          text: "You can check it at the table. Picture him turning over a hand you beat: ten-eight, ace-six, a pair of treys. Would he have paid $47 to get here with that? If not, those hands are gone. You're not holding a pair any more, you're holding five-high with a story.\n\nSo it's allowed to bluff. Nines are a third of what he's got, all of them beat you, and a queen landing on top is what makes a man like this put one down.",
        },
      ],
    },
    {
      id: "same-pair-other-line",
      title: "Same pair, different road",
      table: { spot: eightsCheckedTurn },
      blocks: [
        {
          kind: "text",
          text: "Third pair again. [8d 7d] on queen-eight-trey. You bet $12, he called, the king came, and this time you checked it back. River four.",
        },
        {
          kind: "compare",
          head: ["", "Fours, bet twice", "Eights, checked the turn"],
          rows: [
            ["What the turn did", "Folded his weak hands", "Kept them in"],
            ["You beat", "About 1 in 10", "About 6 in 10"],
            ["Folding", "Nines, small pairs", "Ace-high, missed draws"],
            ["So", "**Bluff**, or give up", "**Check** and win"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "eights-act",
            think: "choose",
            concepts: ["showdown-value"],
            kind: "act",
            prompt: "$45, he's checked. You have the eights.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You win more than half of these and nobody has to do anything.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "Ace-nine and jack-ten fold, and you had them. Queens call.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "You could fold pocket nines, sure. You'd also fold everything that was about to pay you $45 for nothing.",
              },
            ],
            explain:
              "Your hand's as good as the hands you let stay. Bet a street and you've traded them away. Check one and they're still here, losing to you.",
          },
        },
      ],
    },
    {
      id: "the-time-its-right",
      title: "The time to do it",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "You know this one from the first module, where it was a fold. Ace-eight in the big blind. He bet the flop, checked the king, and now it's $25 into $41. Back then the choice was call or fold. There's a third button.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "He bets a big hand on that turn, and he checks a miss on the river. So this $25 is a pair wanting a little money: tens, jacks, queens, ace-nine.",
            },
            {
              think: "goal",
              text: "All of those beat my eight. A call wins next to nothing. If I'm winning this, it's because something better folds.",
            },
            {
              think: "predict",
              text: "$75 is a price a pair of queens pays, grumbling. $210 is a different conversation. Whether he has it, I don't know yet.",
            },
          ],
        },
        {
          kind: "math",
          title: "Raising to $210",
          lines: [
            { say: "What you win: the pot and his bet", sum: "41 + 25", is: 66, unit: "$" },
            { say: "How often it has to work", sum: "210 / (210 + 66)", is: 76, unit: "%" },
          ],
        },
        {
          kind: "what-if",
          whatIf: {
            id: "a8-river",
            title: "The third button",
            start: {
              table: { spot: aceEight },
              question: {
                id: "a8-act",
                think: "choose",
                concepts: ["fold-equity", "capped"],
                kind: "act",
                prompt: "You haven't seen him face a big raise with one pair. $25 to call.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "It costs nothing. The raise needs better than three folds in four, and you'd be guessing at all of them.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "He bets one pair here and you've got a smaller one.",
                  },
                  {
                    id: "small",
                    act: "raise",
                    to: 75,
                    verdict: "wrong",
                    why: "Queens and jacks look at $75, sigh, and put it in.",
                  },
                  {
                    id: "big",
                    act: "raise",
                    to: 210,
                    verdict: "fine",
                    why: "The right idea at the right size. Hardly any top to his range, all middle. Some recs drop queens here and some can't, and you don't know which you've got.",
                  },
                ],
                explain:
                  "The lists are finally different. A call beats almost nothing, and a raise is aimed at tens, jacks and queens, all better than you. That's what it looks like when a pair **could** bluff. But three in four is a lot to ask of somebody you haven't watched, so with an ordinary rec it's a fold and not a big mistake either way.",
              },
            },
            twists: [
              {
                id: "known",
                changes: "player",
                say: "Same bet, but you've played with him every Friday for years. He bets one pair small on the end, somebody raises big, he folds, and you hear about it in the car park.",
                from: "start",
                table: { spot: aceEightKnown },
                question: {
                  id: "a8-known",
                  think: "choose",
                  concepts: ["fold-equity", "capped"],
                  kind: "act",
                  prompt: "$25 to call. You've got ace-eight and a long memory.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Nobody will blame you. You're leaving a pot to a man you know lets it go.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Knowing him doesn't make your eight bigger than his jacks.",
                    },
                    {
                      id: "small",
                      act: "raise",
                      to: 75,
                      verdict: "wrong",
                      why: "It's the *big* raise he hates. This one he pays, and then complains about that instead.",
                    },
                    {
                      id: "big",
                      act: "raise",
                      to: 210,
                      verdict: "best",
                      why: "All middle, and a man who's shown you for years what he does with the middle at this price.",
                    },
                  ],
                  explain:
                    "Now a pair should bluff. It's rare, and it hangs on that one habit: this kind of bet from him, a big raise back, and a fold. Seeing it once would only tell you he **can** do it, and at three folds in four you break even.",
                },
                shift:
                  "His range didn't change, and neither did your eight or the price. You went from hoping the middle folds to knowing it does.",
              },
            ],
            lesson:
              "The shape of his bet says who a raise is aimed at. The person says whether it lands. You need both before you turn a pair into a bluff.",
          },
        },
      ],
    },
    {
      id: "big-or-nothing",
      title: "Don't raise a man who has it or doesn't",
      table: { spot: tenEightPolar },
      blocks: [
        {
          kind: "text",
          text: "One more look at shape. Ten-eight, second pair. This reg bets $25, $70, then $230. He checks one pair on rivers, so this is {polar}: pocket jacks, pocket sixes and jack-ten, or a king-queen that missed.",
        },
        {
          kind: "question",
          question: {
            id: "polar-raise",
            think: "predict",
            concepts: ["polar", "bluff-catcher"],
            kind: "choice",
            prompt: "Somebody suggests shoving, to “turn the pair into a bluff”. What folds?",
            options: [
              {
                id: "nothing-hands",
                label: "King-queen, which you already beat",
                verdict: "best",
                why: "Nine-seven too. And the sets call. You'd have done the same job by calling, for a lot less.",
              },
              {
                id: "sets",
                label: "A set, if he believes you",
                verdict: "wrong",
                why: "He's not folding a set to anybody who called twice and then woke up.",
              },
              {
                id: "jacks",
                label: "Ace-jack and king-jack",
                verdict: "wrong",
                why: "That would be the target. But he checks those, so they aren't in this bet.",
              },
            ],
            explain:
              "Against big-or-nothing you call or you fold. Against all-middle you can raise. Your hand's the same second pair in both. Look at what's **betting**.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Same river, both lists again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "aj-river",
            title: "Ace-jack, $430 in the middle",
            start: {
              table: { spot: aceJack },
              question: {
                id: "start",
                think: "goal",
                concepts: ["showdown-value"],
                kind: "choice",
                prompt: "What's the best thing about checking here?",
                options: [
                  {
                    id: "wins",
                    label: "It wins the same pots a shove wins, for free",
                    verdict: "best",
                    why: "King-jack and ace-four lose either way.",
                  },
                  {
                    id: "scared",
                    label: "I might be beaten, so I save money",
                    verdict: "wrong",
                    why: "True, and it isn't enough. You'd shove a beaten hand if better ones folded.",
                  },
                  {
                    id: "info",
                    label: "I get to see what he raised with",
                    verdict: "wrong",
                    why: "Nice to have. You'd get that by calling anything.",
                  },
                ],
                explain: "Same wins, no $450.",
              },
            },
            twists: [
              {
                id: "nines",
                changes: "cards",
                from: "start",
                say: "Same line, but you've got [9s 9d]. Now you beat nothing he can have.",
                table: { spot: ninesInstead },
                question: {
                  id: "nines",
                  think: "choose",
                  concepts: ["bluff", "fold-equity"],
                  kind: "act",
                  prompt: "No showdown value at all. So do you shove?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "It needs 51%. Queen-ten doesn't fold, fours don't, ace-king doesn't. King-jack and ace-four aren't half of him.",
                    },
                    {
                      id: "shove",
                      act: "bet",
                      to: 450,
                      verdict: "wrong",
                      why: "You passed the first test, you've nothing to lose at showdown. The second test is whether anyone leaves.",
                    },
                  ],
                  explain:
                    "Having nothing makes a bluff **allowed**. It doesn't make him fold a straight. Both lists have to work.",
                },
                shift:
                  "The check went from worth $140 to worth nothing, and it's still the play. The reason went from “I win some” to “he doesn't fold”.",
              },
              {
                id: "just-called",
                changes: "action",
                from: "start",
                say: "Your aces and jacks are back. On the turn he only **called** your $60.",
                table: { spot: aceJackTurnCall },
                question: {
                  id: "just-called",
                  think: "choose",
                  concepts: ["value-bet"],
                  kind: "act",
                  prompt: "$300 in the middle and he checks the eight.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "He hasn't raised anything. You've got the best hand nine times in ten and he likes his ace.",
                    },
                    {
                      id: "two-thirds",
                      act: "bet",
                      size: 0.66,
                      verdict: "best",
                      why: "Ace-ten, ace-nine and ace-seven look at $200, sigh and call. Some of the king-queens do too.",
                    },
                    {
                      id: "shove",
                      act: "bet",
                      to: 515,
                      verdict: "fine",
                      why: "Some aces can't help themselves, and those pay for a lot. But you've lost the kings, and more of the callers are two pair or better.",
                    },
                  ],
                  explain:
                    "Neither a bluff nor a check: worse hands call. Queen-ten would have raised the turn, so take that away and look at how many plain aces are left.",
                },
                shift:
                  "Your cards and the board didn't move. One action took the straight out of his hand, and a hand that was too good to bluff turned into one that's good enough to bet.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Back to the min-raise, and it's a {nit} who made it.",
                table: { spot: aceJackNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit"],
                  kind: "act",
                  prompt: "“But nits fold!” $430, he checks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "He raised a turn. Whatever a nit does with one pair, he isn't holding one pair.",
                    },
                    {
                      id: "shove",
                      act: "bet",
                      to: 450,
                      verdict: "wrong",
                      why: "It has to work half the time. Say he lays down every ace-king. That's 6 hands out of about 14, and the sets and the queen-tens are looking you up.",
                    },
                  ],
                  explain:
                    "Do the lists again. A nit doesn't min-raise king-jack or ace-four, so there's nothing left that you beat: it's ace-king, sets and the odd queen-ten. That makes a bluff allowed, for the same reason it was with nines. Then it needs him to fold top two *and* a set for one more bet, and “nits fold” is about their bad hands.",
                },
                shift:
                  "The hands you beat vanished, so the first list stopped being a reason to check. The second one, who leaves, is a guess you've got no evidence for.",
              },
            ],
            lesson:
              "A pair checks when it beats what would fold. It bluffs when better hands go. It value-bets when worse ones pay. The pair doesn't tell you which; the lists do.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Two lists: what a check beats, what a bet folds. Same hands? Check.",
    "Each bet you make folds hands your pair was beating. After two, third pair is mostly a memory.",
    "Bluff with a pair when their range is all middle and they've shown you they fold it.",
    "Against big-or-nothing, call or fold. Raising only folds the nothing.",
  ],
  drills: [
    {
      id: "fours-river",
      table: { spot: foursTwoBarrels },
      questions: [
        {
          id: "lists",
          think: "predict",
          concepts: ["fold-equity", "showdown-value"],
          kind: "sort",
          prompt:
            "King-nine-four, deuce, queen. He called twice. You have the five-four, so a pair of fours. You bet about $115. Where does each go?",
          buckets: [
            { id: "better-folds", label: "Better, folds" },
            { id: "better-calls", label: "Better, calls" },
            { id: "worse-folds", label: "Worse, folds" },
          ],
          items: [
            {
              id: "nines",
              label: "Nines like T-9 and 9-8",
              hands: "T9, 98, J9",
              in: "better-folds",
            },
            { id: "sevens", label: "8-8 and 7-7", hands: "88, 77", in: "better-folds" },
            { id: "kings", label: "K-J and K-T", hands: "KJ, KT", in: "better-calls" },
            {
              id: "queen-nine",
              label: "Q-9",
              hands: "Q9",
              in: "better-calls",
              why: "Two pair on the river, and so pleased about it.",
            },
            {
              id: "jack-ten",
              label: "J-T suited",
              hands: "JTs",
              in: "better-calls",
              why: "The queen made it a straight, nine to king. It called two bets hoping for exactly that.",
            },
            {
              id: "ace-trey",
              label: "A-3 suited",
              hands: "A3s",
              in: "worse-folds",
              why: "One of the last hands your four beats. There aren't many.",
            },
          ],
          explain:
            "48 combos that beat you leave, 37 stay, and only four that you beat go with them. That's a bluff. If the last pile were the big one it would be a tidy-up.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff"],
          kind: "act",
          prompt: "$115 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Checking wins about one in twenty here. If you don't think all the nines go, it's right: six of them calling is enough to spoil the bluff.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Nines call $60. You needed the nines.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Half would do with nothing in your hand. The fours win a few by checking, so call it 52%. You counted 52 folds in 89, which is 58.",
            },
          ],
          explain:
            "It rests on two habits: he gives up second pair when an overcard lands, and he doesn't chase gutshots for $35. You can be wrong about either. Against somebody who'd call the turn with any jack-ten, there are a dozen more straights here and you check. The part to remember is that “I've got a pair” isn't a reason to check any more.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "queens-under-a-king",
      table: { spot: aceQueenKing },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["thin-value", "showdown-value"],
          kind: "act",
          prompt: "Top pair, top kicker for two streets. Now a king. He checks. $113.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You win most of these at showdown. There's a little more to be had.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "Queens and sevens still call $35. How many kings called two bets on queen-seven-trey? King-queen, and that's about it.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.3,
              verdict: "wrong",
              why: "“I'll represent the king.” To fold whom? Everything that goes, you're beating.",
            },
          ],
          explain:
            "The king scares you more than it helps him. Big makes this a bluff with the best hand, which is the most common way to waste one.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "eights-tidy",
      table: { spot: eightsCheckedTurn },
      questions: [
        {
          id: "which-list",
          think: "goal",
          concepts: ["showdown-value"],
          kind: "choice",
          prompt:
            "You've got eights on queen-eight-trey-king-four, after the turn checked through. A friend would bet $50 “so I don't get shown a queen”. What does the $50 do to a queen?",
          options: [
            {
              id: "calls",
              label: "Nothing, it calls, and the hands you beat leave",
              verdict: "best",
              why: "The bet lets go of the customers and keeps the problem.",
            },
            {
              id: "folds",
              label: "Folds it often enough, with the king out there",
              verdict: "wrong",
              why: "One in five or so. A rec with a queen has been waiting to be bluffed.",
            },
            {
              id: "raises",
              label: "Makes it raise, so you can get away",
              verdict: "wrong",
              why: "You'd be paying $50 for a fold you could have for free.",
            },
          ],
          explain: "Getting shown a queen costs nothing. It only feels like something.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "second-pair-big-bet",
      table: { spot: tenEightPolar },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["polar", "bluff-catcher"],
          kind: "act",
          prompt:
            "$230 to call, $462 in the middle. He's a reg who can have a missed king-queen here.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Reasonable. You need one in three, and plenty of regs give up before the third bet.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "It beats the misses and loses to the rest, at a third. He doesn't bet one pair, so there's no in between.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$885 to fold hands you already beat. Everything better calls.",
            },
          ],
          explain:
            "Call or fold is close and depends on how often he fires with nothing. The shove isn't close, because no better hand goes anywhere.",
        },
      ],
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
    },
    {
      id: "ace-eight-walk",
      whatIf: {
        id: "a8-streets",
        title: "Ace-eight, start to finish",
        start: {
          table: { spot: aceEight, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["pot-odds", "showdown-value"],
            kind: "act",
            prompt: "Nine-eight-six. You have second pair with an ace, and he bets $10 into $21.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Second pair, top kicker, for $10. No.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "He bets most flops. You beat ace-king, king-queen and a lot of hopes.",
              },
              {
                id: "raise",
                act: "raise",
                to: 45,
                verdict: "wrong",
                why: "Two lists. The ace-kings you beat fold, and nines and tens stay.",
              },
            ],
            explain:
              "On the flop your pair beats plenty of what he bets. That's showdown value, so treat it like that.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You call. The turn's the [Kc]: check, check. The river's the [2d], you check, and he bets $25 into $41.",
            table: { spot: aceEight },
            question: {
              id: "river",
              think: "read",
              concepts: ["capped", "merged"],
              kind: "choice",
              prompt: "What's betting?",
              options: [
                {
                  id: "middle",
                  label: "One pair, nines to queens, wanting a bit of money",
                  verdict: "best",
                  why: "He'd have bet a king or a set on that turn. And about half the pot is what a pair costs from him.",
                },
                {
                  id: "polar",
                  label: "A monster or nothing",
                  verdict: "wrong",
                  why: "His monsters bet the turn, and his misses check.",
                },
                {
                  id: "king",
                  label: "Mostly kings that slowed down",
                  verdict: "wrong",
                  why: "A few. Most people who pair a king bet it.",
                },
              ],
              explain:
                "All middle. No top, because of the turn, and no bottom, because of the size. Your eight loses to it.",
            },
            shift:
              "Same pair of eights. On the flop it beat a lot of what was betting, and now it beats next to none.",
          },
          {
            id: "bigger",
            changes: "size",
            from: "last",
            say: "Same man, same cards. But on the river he makes it $80 instead of $25.",
            table: { spot: aceEightBigBet },
            question: {
              id: "bigger",
              think: "choose",
              concepts: ["polar"],
              kind: "act",
              prompt: "$80 into $41. With one pair he bets small.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Tens don't bet that. So the hands you were going to fold out aren't there.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd need him to have nothing about two times in five, from somebody who bets small when he's hoping.",
                },
                { id: "shove", act: "allin", verdict: "wrong", why: "To fold a set that waited?" },
              ],
              explain:
                "The size took the middle out of his range, and the middle was the whole reason to raise.",
            },
            shift:
              "He's no more likely to be strong as a person. But this bet is made by different hands from the $25 one.",
          },
        ],
        lesson:
          "Call with it, then maybe raise with it, or fold it. The pair stayed the same all hand. What was betting didn't.",
      },
      questions: [],
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
    },
    {
      id: "ace-eight-station",
      table: { spot: aceEightStation },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["station", "fold-equity"],
          kind: "act",
          prompt:
            "Ace-eight on nine-eight-six, king, deuce. The station bet the flop, checked the turn and has just put out $25.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They don't bet to move you, so you're beaten. They don't fold, so you can't move them.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "A bet from a station is a good hand nearly every time.",
            },
            {
              id: "raise",
              act: "raise",
              to: 210,
              verdict: "wrong",
              why: "They'd call with ace-nine and thank you.",
            },
          ],
          explain:
            "What's betting is the same as ever: a pair better than yours. The raise was a play against somebody who lets go of it, and without that, a pair of eights is just a losing pair.",
        },
      ],
      tags: {
        level: 1,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
    },
    {
      id: "polar-or-middle",
      questions: [
        {
          id: "sort-ranges",
          think: "read",
          concepts: ["polar", "capped"],
          kind: "sort",
          prompt:
            "You've got a weak pair and they've bet the river. Which bets could a big raise actually fold something better from?",
          buckets: [
            { id: "raise", label: "Maybe worth a raise" },
            { id: "not", label: "Call or fold, don't raise" },
          ],
          items: [
            {
              id: "small-cap",
              label: "$40 into $110, after he checked the turn on a scary card",
              in: "raise",
            },
            {
              id: "pot-bet",
              label: "The full pot, after betting the flop and the turn",
              in: "not",
              why: "Big or nothing. The nothing folds, and you beat that.",
            },
            { id: "station-bet", label: "Any bet from the station", in: "not" },
            {
              id: "reg-thin",
              label: "A third of the pot from a reg you've seen bet second pair for value",
              in: "raise",
            },
            {
              id: "lead",
              label: "A big bet out of nowhere when the flush came in",
              in: "not",
              why: "That's the flush.",
            },
          ],
          explain:
            "Small, after passing up a chance to bet bigger, from somebody who can fold. Take one of those away and leave it alone.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "who-sits-there",
      questions: [
        {
          id: "one-fact",
          think: "predict",
          concepts: ["fold-equity", "read"],
          kind: "choice",
          prompt:
            "You're thinking of raising a thin river bet with third pair. If you could know one thing about the other player, what would you ask?",
          options: [
            {
              id: "folded",
              label: "Has he ever folded top pair to a raise?",
              verdict: "best",
              why: "The whole play is that one event. Everything else can be perfect and it still needs him to do it.",
            },
            {
              id: "bluffs",
              label: "Does he bluff rivers?",
              verdict: "wrong",
              why: "That's for calling. If he's bluffing, you beat him already and you don't need to raise.",
            },
            {
              id: "loose",
              label: "How many hands does he play?",
              verdict: "wrong",
              why: "That tells you how he got here. You want to know if he leaves.",
            },
          ],
          explain:
            "If you don't know, don't raise. Fold, keep watching, and one night you'll see it.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "say-the-lists",
      table: { spot: aceJack },
      questions: [
        {
          id: "say",
          think: "goal",
          concepts: ["showdown-value", "bluff"],
          kind: "say",
          prompt:
            "The friend who shoved the ace-jack says: “He checked fast, I had the ace of spades, three spades out there. It's a great bluff.” Answer kindly.",
          model:
            "It's a great story. But what folds? King-jack and ace-four, and you were beating those. What calls is queen-ten, and he isn't folding a straight for one more bet. Your two pair wins about a third of the time by checking. It was too good to bluff.",
          points: [
            "You asked what folds, and named it",
            "You pointed out he was already beating it",
            "You said what calls",
            "You said what a check was worth",
          ],
          explain:
            "The ace of spades is a real blocker, to flushes he hardly ever has. He has queen-ten sixteen ways.",
        },
      ],
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
    },
    {
      id: "check-is-worth",
      questions: [
        {
          id: "bar-with-showdown",
          think: "predict",
          concepts: ["showdown-value", "break-even"],
          kind: "number",
          prompt:
            "$100 in the middle. Your third pair wins 20% of the time if you check. This time you'd only bet $50. How often does it have to work just to match checking?",
          hint: "Checking's worth $20. Find how often you'd need to win $100, losing $50 the rest, to make $20.",
          answer: 47,
          within: 4,
          unit: "%",
          explain:
            "Out of 100 goes: 47 folds win $4,700 and 53 calls lose $2,650, which leaves about $20 a time. With nothing in your hand it only had to work one time in three. The better your hand, the higher the bar.",
        },
      ],
      tags: { level: 3 },
    },
  ],
};

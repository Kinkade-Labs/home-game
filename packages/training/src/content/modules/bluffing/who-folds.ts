import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { LAST_TO_ACT, tenEightMissed } from "./spots";

/**
 * The river range the counts come from: 16 missed club draws, 21 missed straight draws, sevens
 * (A7, K7s, Q7s, 87: 27), nines (A9, K9, Q9, J9, T9, 98: 66), TT and 88 (6), and 65s and A5s,
 * which got there (8). 144 combos.
 */
export const tenEightStation = vary(tenEightMissed, {
  id: "bluffing.t8-missed-station",
  villains: { BB: { type: "station" } },
});
export const tenEightSevenRiver = vary(tenEightMissed, {
  id: "bluffing.t8-seven-river",
  line: { river: { card: "7h", acts: "BB check" } },
});
export const aceNine = vary(tenEightMissed, { id: "bluffing.a9-same-man", cards: "As 9s" });

export const jackTenAce: Spot = {
  id: "bluffing.jt-ace-turn",
  hero: "BTN",
  cards: "Jc Tc",
  villains: { BB: { type: "reg" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8s 3d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Ac", acts: "BB check" },
  },
};

export const sixesNoJob: Spot = {
  id: "bluffing.66-no-job",
  hero: "CO",
  cards: "6s 6c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd Th 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Td", acts: "BB check, CO check" },
    river: { card: "2c", acts: "BB check" },
  },
};

export const tenNineRiverFolder: Spot = {
  id: "bluffing.t9-river-folder",
  stack: 300,
  hero: "CO",
  cards: "Th 9h",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "In most pots. Four times tonight he called a flop and a turn, and he folded the river all four times. One was top pair.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qs 8d 3h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2s", acts: "BB check, CO bet 30, BB call" },
    river: { card: "Kc", acts: "BB check" },
  },
};

export const whoFolds: Lesson = {
  id: "bluffing.who-folds",
  title: "Who folds, and what?",
  asks: "Is there a better hand that goes away?",
  summary: "Loose is how many hands they show up with. Sticky is whether they let go.",
  teaches: ["fold-equity", "bluff"],
  steps: [
    {
      id: "he-calls-everything",
      title: "“Don't bother, he calls everything”",
      table: { spot: tenEightMissed },
      blocks: [
        {
          kind: "text",
          text: "You had [Ts 8s] and an {open-ender} from the flop. You bet $25, then $75, and he called both. The river missed you. $252 in the middle, he checks, and your neighbour leans over to say it isn't worth it, he calls everything.\n\nTap him on the table and read the note before you answer.",
        },
        {
          kind: "question",
          question: {
            id: "what-hes-shown",
            think: "read",
            concepts: ["read", "fold-equity"],
            kind: "choice",
            prompt: "What have you actually seen this player do?",
            options: [
              {
                id: "streets",
                label: "Call early streets with anything, then fold pairs on the river",
                verdict: "best",
                why: "Two facts about two different streets. The neighbour only noticed the first.",
              },
              {
                id: "everything",
                label: "Call everything, like your neighbour says",
                verdict: "wrong",
                why: "He folded two rivers tonight and showed a pair each time. People remember the calls.",
              },
              {
                id: "tight",
                label: "Play tight, since he folds when it gets big",
                verdict: "wrong",
                why: "He sees most flops. By the river he's holding a pile of hands a tight player never brought.",
              },
              {
                id: "nothing",
                label: "Nothing you can use, it's only two hands",
                verdict: "wrong",
                why: "Two is thin. But it's the same line, the same street and the same size you're about to ask him about, and it beats a label.",
              },
            ],
            explain:
              "“He calls everything” is about how he gets to the river. What matters for a bluff is what he does once he's there.",
          },
        },
      ],
    },
    {
      id: "two-words",
      title: "Two words people mix up",
      blocks: [
        {
          kind: "text",
          text: "**Loose** is how many hands somebody comes in with. **Sticky** is whether they'll put down the one they've got.\n\nThey get said in the same breath because one kind of player is both. But they do opposite things to your bluff. A loose player drags a sack of rubbish to the river: sevens, threes, missed {gutshot|gutshots}, king-high that liked its suit. That's more to fold, so it's **good**. A sticky one won't drop any of it, so it doesn't matter how much there is.",
        },
        {
          kind: "compare",
          head: ["", "Lets go", "Won't let go"],
          rows: [
            [
              "**Loose**",
              "Your favourite. A big pile of weak hands and a fold button.",
              "Don't bluff their pairs. Bet yours for value.",
            ],
            [
              "**Tight**",
              "Bluff early and small. By the river the weak part has left.",
              "Rare. Stay out of the way.",
            ],
          ],
          note: "Top left is a lot of recs. They're loose for $12 and tight for $250. Top right is the {station}.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "What to watch for",
          text: "When somebody folds a river, look at what they fold if they show it. When somebody calls one, look at what they called with. Hands per hour won't tell you either.",
        },
      ],
    },
    {
      id: "build-the-river",
      title: "What he brought with him",
      table: { spot: tenEightMissed },
      blocks: [
        {
          kind: "text",
          text: "So ask the useful question: what does he have **here**, and does **that** fold?\n\nOn a flop like nine-seven-deuce with two clubs, he raises sets and two pair straight away. He just called. Then he called $75 with a four on the turn, which cost him the ace-highs and most of the bottom pairs. What's left is nines, sevens, and draws. And the river didn't complete the clubs.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-river",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "Put his hands in three piles. Count as you go.",
            buckets: [
              { id: "missed", label: "Missed everything" },
              { id: "pair", label: "One pair" },
              { id: "there", label: "Got there" },
            ],
            items: [
              {
                id: "clubs",
                label: "Club draws like [Ac Jc] and [Kc Tc]",
                hands:
                  "AcQc, AcJc, AcTc, Ac8c, Ac6c, KcQc, KcJc, KcTc, Kc8c, Kc6c, QcJc, QcTc, Qc8c, JcTc, Jc8c, 8c6c",
                in: "missed",
              },
              {
                id: "straights",
                label: "J-T, T-8 and 8-6",
                hands: "JTo, JhTh, JdTd, T8o, Th8h, Td8d, 8d6d, 8h6h",
                in: "missed",
              },
              {
                id: "sevens",
                label: "Sevens: A-7, K-7, 8-7",
                hands: "A7, K7s, Q7s, 87",
                in: "pair",
              },
              {
                id: "nines",
                label: "Nines: A-9 down to 9-8",
                hands: "A9, K9, Q9, J9, T9, 98",
                in: "pair",
              },
              { id: "tens", label: "T-T and 8-8", hands: "TT, 88", in: "pair" },
              {
                id: "wheels",
                label: "6-5 suited and A-5 suited",
                hands: "65s, A5s",
                in: "there",
                why: "The three gave 6-5 a straight to the seven and A-5 a straight to the five. Easy to miss.",
              },
            ],
            explain:
              "37 missed, 99 have one pair, 8 got there. A quarter of his hands are worth nothing at all, and the best thing in most of the rest is a pair of nines.",
          },
        },
      ],
    },
    {
      id: "pick-the-target",
      title: "Which of them go, and for how much?",
      table: { spot: tenEightMissed },
      blocks: [
        {
          kind: "text",
          text: "The 37 that missed fold to anything. By themselves they're 26%. The 27 sevens are the next to go: they called $75 hoping, and it hasn't improved. That gets you to 64 of 144.\n\nThen the nines. All 66 of them, and they're the hand. He's shown you twice that he lets a pair go when the number's big, and one of those was top pair. You don't need every nine. If only one in four goes, that's 80 of 144, and still more than half.",
        },
        {
          kind: "math",
          title: "What each size needs, and who it has to fold",
          lines: [
            { say: "$125 needs", sum: "125 / (125 + 252)", is: 33, unit: "%" },
            { say: "Missed draws alone", sum: "37 / 144", is: 26, unit: "%" },
            { say: "$250 needs", sum: "250 / (250 + 252)", is: 50, unit: "%" },
            {
              say: "Missed, sevens and half the nines",
              sum: "(37 + 27 + 33) / 144",
              is: 67,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["fold-equity", "bluff"],
            kind: "act",
            prompt: "$252 in the middle, $875 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Ten-high beats an eight-six and that's about it. This is a very expensive shrug.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "Sevens and nines both call $125. You'd fold out the hands with nothing and get looked up by all the pairs.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Two-fifty is the kind of number he's folded a pair to. It needs half his hands and gets more than that.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "It folds more nines, but now it needs nearly four in five. You pay an extra $625 for the last few of them.",
              },
            ],
            explain:
              "The target is a nine that doesn't like itself. Two-fifty moves it. A hundred and twenty-five doesn't, and the whole stack is shouting.",
          },
        },
      ],
    },
    {
      id: "three-answers",
      title: "Three answers, and the third one's the leak",
      blocks: [
        {
          kind: "text",
          text: "“Does a better hand fold?” If yes, you've got a bluff. If no, there's a second question: “does a worse hand call?” If that's yes, you've got a {value-bet}.\n\nIf both are no, you've got neither, and that's the one that feels fine while it's costing you. It looks like a bluff. It sounds like “taking control”. It folds the hands you were beating and gets called by the ones you weren't.",
        },
        {
          kind: "question",
          question: {
            id: "which-of-three",
            think: "goal",
            concepts: ["bluff", "value-bet"],
            kind: "sort",
            prompt: "Four river bets. What is each one?",
            buckets: [
              { id: "bluff", label: "Better folds" },
              { id: "value", label: "Worse calls" },
              { id: "neither", label: "Neither" },
            ],
            items: [
              {
                id: "eights",
                label:
                  "Pocket eights bets $80 into $100 on K-Q-9-4-2. A nit called the flop and turn",
                in: "neither",
                why: "Kings and queens call. Sixes left two streets ago.",
              },
              {
                id: "missed",
                label: "Seven-high bets $90 into $100 at a rec who checked twice on A-J-6-6-2",
                in: "bluff",
                why: "Kings, eights and nines in the pocket all beat you and hate this board.",
              },
              {
                id: "second-pair",
                label: "Second pair bets $60 into $90 at the station, who has called two streets",
                in: "value",
                why: "Third pair calls. So does fourth.",
              },
              {
                id: "nut",
                label: "A straight bets $200 into $100 at a man holding one pair he adores",
                in: "value",
              },
            ],
            explain:
              "Pocket eights is the one people bet. It's a real hand, betting feels responsible, and nothing good can happen. That's a donation with extra steps.",
          },
        },
      ],
    },
    {
      id: "bad-news-good-news",
      title: "“Nothing folds him” is a value bet",
      table: { spot: tenEightMissed },
      blocks: [
        {
          kind: "text",
          text: "Say you ask “what would I have to bet to fold a nine?” about somebody else, and the answer's “there isn't a number”. That's awful for ten-eight. People respond by looking for a bigger number.\n\nDon't. You just learned the best thing you can learn about a player. Nines call any size. So the next time **you** have ace-nine here, bet the lot.",
        },
        {
          kind: "question",
          question: {
            id: "same-finding",
            think: "goal",
            concepts: ["fold-equity", "value-bet"],
            kind: "choice",
            prompt:
              "You find out this man never folds a nine for any amount. What changes most in how you play against him?",
            options: [
              {
                id: "both",
                label: "Ten-eight checks, and ace-nine bets everything",
                verdict: "best",
                why: "One fact, read twice. It moves the bluff to zero and the value bet to the ceiling.",
              },
              {
                id: "overbet",
                label: "Ten-eight has to shove now, since $250 doesn't work",
                verdict: "wrong",
                why: "If $250 doesn't fold a nine, and $875 doesn't, the problem isn't the number.",
              },
              {
                id: "avoid",
                label: "I should stay out of big pots with him altogether",
                verdict: "wrong",
                why: "You've found someone who'll pay $875 with a pair of nines. Stay close.",
              },
            ],
            explain:
              "A range that can't fold is the worst news your bluff can get and the best news your next good hand can get.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "The test",
          text: "Name a better hand that folds to this number, from this person. Can't? Name a worse one that calls. Can't do that either? Check.",
        },
      ],
    },
    {
      id: "change-one-thing",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "t8-river",
            title: "Ten-eight on the river",
            start: {
              table: { spot: tenEightMissed },
              question: {
                id: "start",
                think: "predict",
                concepts: ["fold-equity"],
                kind: "choice",
                prompt: "You bet $250 into $252. Which hand is the bet talking to?",
                options: [
                  {
                    id: "nines",
                    label: "The middling nines and sevens",
                    verdict: "best",
                    why: "The missed draws were folding to $50. These are the ones who needed the $250.",
                  },
                  {
                    id: "draws",
                    label: "The missed club draws",
                    verdict: "wrong",
                    why: "They're going, but they'd go for a lot less. You aren't paying for them.",
                  },
                  {
                    id: "straights",
                    label: "The straights, if I bet enough",
                    verdict: "wrong",
                    why: "Six-five would like to know if you have any more.",
                  },
                ],
                explain: "The size is for the hand on the fence. Here that's one pair.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "It's the {station} now. Same cards, same bets, same calls.",
                table: { spot: tenEightStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "bluff"],
                  kind: "act",
                  prompt: "$252, and a cheerful check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Loose and sticky. The sevens call, the fours call. Save the $250 for ace-nine.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Only the missed draws go. That's about a quarter, and you need half.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "The size doesn't come into it for them. It does for you.",
                    },
                  ],
                  explain:
                    "They got here with the same junk, so “loose” hasn't changed. What went is the letting go.",
                },
                shift:
                  "Same range, near enough. The nines and sevens went from “maybe not” to “sure”, and they were the bet.",
              },
              {
                id: "seven-river",
                changes: "board",
                from: "start",
                say: "Back to the first man. But the river's the [7h] instead of the three.",
                table: { spot: tenEightSevenRiver },
                question: {
                  id: "seven-river",
                  think: "choose",
                  concepts: ["paired-board", "fold-equity"],
                  kind: "act",
                  prompt: "Nine-seven-deuce, four, seven. He checks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Ten-eight isn't quite nothing now. It beats eight-six and six-five and splits with his own ten-eights. That's about $20 of this pot.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "The missed draws are the only folders left, and they're a third of his hands. If every one of them goes, this makes about $27, so it beats checking by a few dollars. If three of them look you up, it doesn't.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "The sevens you were folding are three of a kind. The nines have two pair and have stopped worrying.",
                    },
                  ],
                  explain:
                    "The card promoted the exact hands that $250 was for. Six-five and ace-five missed now too, so there's still a group that folds to a small bet. The trouble is that some of that group was losing to you anyway.",
                },
                shift:
                  "The pairs stopped listening, so the only target left is the missed draws. That's a small bet at most, and it has to beat what checking wins.",
              },
              {
                id: "ace-nine",
                changes: "cards",
                from: "start",
                say: "The three's back on the river. Now you have [As 9s].",
                table: { spot: aceNine },
                question: {
                  id: "ace-nine",
                  think: "choose",
                  concepts: ["value-bet", "elastic"],
                  kind: "act",
                  prompt: "Top pair, top kicker. Same man, same check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "King-nine, jack-nine and ace-seven would all have paid something.",
                    },
                    {
                      id: "less",
                      act: "bet",
                      size: 0.4,
                      verdict: "best",
                      why: "$100 is a call for king-nine and for ace-seven on a good day. It's under his number instead of over it.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "You just worked out that $250 folds his nines. That was the point of it.",
                    },
                  ],
                  explain:
                    "The $250 that made ten-eight money loses it for ace-nine. You know the number where he lets a nine go, so bluff over it and value-bet under it.",
                },
                shift:
                  "He didn't change and neither did his hands. You went from wanting nines to leave to wanting them to stay, so the number moved to the other side of the line.",
              },
            ],
            lesson:
              "One question, three times: who's still here, and does **that** hand fold to **this** number? The answer fires, checks, or turns into a value bet.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Loose brings weak hands to the river. Sticky keeps them. Only sticky is a reason not to bluff.",
    "Better folds: bluff. Worse calls: value. Neither: check.",
    "If no number folds them, stop looking for a number and go and find a good hand.",
  ],
  drills: [
    {
      id: "loose-or-sticky",
      questions: [
        {
          id: "sort-people",
          think: "read",
          concepts: ["read", "station"],
          kind: "sort",
          prompt: "Five things you saw tonight. What does each one tell you about?",
          buckets: [
            { id: "loose", label: "Loose: how they arrive" },
            { id: "sticky", label: "Sticky: whether they let go" },
          ],
          items: [
            { id: "limps", label: "Limped seven hands out of ten", in: "loose" },
            { id: "third-pair", label: "Called $80 on the river with third pair", in: "sticky" },
            {
              id: "t4",
              label: "Showed ten-four after folding a turn",
              in: ["loose"],
              why: "It says what he came in with. And he folded, so if anything he isn't sticky.",
            },
            {
              id: "same-face",
              label: "Called $15, then $60, then $150 with a pair of fives",
              in: "sticky",
            },
            { id: "any-suit", label: "Calls raises with any two of a suit", in: "loose" },
          ],
          explain:
            "The loose facts tell you there's junk in the range at the end. Only the sticky ones tell you it's staying.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "ace-on-the-turn",
      table: { spot: jackTenAce },
      questions: [
        {
          id: "who-minds",
          think: "predict",
          concepts: ["scare-card", "fold-equity"],
          kind: "pick",
          prompt:
            "He called $12 on king-eight-trey. The turn's an ace and he checks. You bet about $30. Which of these go away?",
          options: [
            {
              id: "eights",
              label: "Eights",
              right: true,
              why: "Second pair a minute ago, third pair now.",
            },
            { id: "sixes", label: "6-6, 5-5 and 4-4", right: true },
            {
              id: "kings",
              label: "K-J and K-T",
              right: false,
              why: "Not for one bet, mostly. Folding those takes another bet on the river.",
            },
            {
              id: "aces",
              label: "A-8 and A-3 suited",
              right: false,
              why: "They just made two pair.",
            },
            { id: "deuces", label: "5-3 and 4-3 suited", right: true },
          ],
          explain:
            "The ace pushed all his small pairs down a place without helping them. This is a reg: he called the flop hoping you'd slow down, and he can let an eight go.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["barrel", "semi-bluff"],
          kind: "act",
          prompt: "You've picked up a gutshot, too: any queen. $45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "A free look at four queens. It lets all his eights off the hook.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Eights and small pocket pairs fold, and when a king calls you still have four cards for the nuts.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$178 into $45 folds the same eights that $30 folds. The hands that call have you drawing to four outs.",
            },
          ],
          explain:
            "There's a list, the card made it longer, and you've got a little insurance. A deuce instead of the ace would have given his eights no reason to move. And a rec's eights mostly don't move anyway, so this one's for people who fold second pair.",
        },
      ],
      tags: { level: 2, players: ["reg"], street: "turn", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "sixes-feel-responsible",
      table: { spot: sixesNoJob },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["showdown-value", "bluff"],
          kind: "act",
          prompt:
            "King, ten, four, ten, deuce. He called the flop and checked twice. You have sixes.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You beat his queen-jack, his ace-nine and his fours. Look at them for free.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Kings and tens call. Queen-jack folds, and you were winning that one already.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "To bluff a king? From someone who called with it on the flop, at this price, with a hand that sometimes wins anyway?",
            },
          ],
          explain:
            "A better hand that folds: pocket nines, once in a while. A worse one that calls: a four, once in a while. Neither list is long enough to pay for the bet.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "river", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "stubborn-rivers",
      table: { spot: tenEightMissed, at: { street: "turn", acts: 3 } },
      questions: [
        {
          id: "which-rivers",
          think: "predict",
          concepts: ["paired-board", "scare-card"],
          kind: "pick",
          prompt:
            "Rewind: he's just called your $75 on the turn, and the river isn't out yet. The plan is a big bet to fold his nines and sevens. Which rivers spoil it?",
          options: [
            {
              id: "nine",
              label: "[9h]",
              right: true,
              why: "All his nines are three of a kind.",
            },
            {
              id: "seven",
              label: "[7d]",
              right: true,
              why: "Trips for the sevens, two pair for the nines.",
            },
            {
              id: "ace",
              label: "[Ad]",
              right: false,
              why: "Helps ace-nine and ace-seven, so you lose a couple of dozen combos. Every other nine and seven likes it less.",
            },
            {
              id: "king",
              label: "[Kh]",
              right: false,
              why: "King-nine is happy. The rest of the nines just got worse.",
            },
            {
              id: "deuce",
              label: "[2h]",
              right: false,
              why: "It pairs the board, but nobody here called $75 with a deuce. A nine has two pair now and so does anyone else.",
            },
          ],
          explain:
            "The question isn't “did the board pair?” It's “did it pair **his** card?” A nine and a seven do. A deuce doesn't.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "call-call-fold",
      whatIf: {
        id: "t9-river-folder",
        title: "Three streets at a man who folds on the last one",
        start: {
          table: { spot: tenNineRiverFolder, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["semi-bluff"],
            kind: "act",
            prompt: "Queen-eight-trey. You have a gutshot and one heart out there. He checks.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Free card, sure. But he's loose, he misses a lot of flops, and he's never made to pay for it if you check.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "Folds his total misses now and keeps his weak pairs in for later, which is where he makes his mistake.",
              },
            ],
            explain:
              "You want him to arrive at the river with a sack of small pairs. This starts it.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls. The [2s] comes and he checks.",
            table: { spot: tenNineRiverFolder, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "predict",
              concepts: ["barrel", "fold-equity"],
              kind: "choice",
              prompt: "You're thinking about $30. How often will he fold right now?",
              options: [
                {
                  id: "not-much",
                  label: "Not often, and the bet's still good",
                  verdict: "best",
                  why: "It's an instalment, and it's only good because of those four river folds. There's $30 more of his to win when the fifth one comes.",
                },
                {
                  id: "often",
                  label: "Often enough that the $30 pays for itself",
                  verdict: "wrong",
                  why: "You've seen him call turns all night. He'll call this one with an eight.",
                },
                {
                  id: "so-check",
                  label: "Not often, so I should check",
                  verdict: "fine",
                  why: "Check, then bet $45 at the river, and you risk far less. If he folds rivers three times in four or less, this is the better plan.",
                },
              ],
              explain:
                "He calls twice and folds the third time. So the second bet isn't trying to win. It's filling the pot he's about to give you.\n\nThat has a price. Bet $30, then $105, and you win $75 or lose $135. Check, then bet $45, and you win $45 or lose $45. The bigger plan only comes out ahead if he folds the river more than three times in four.",
            },
            shift:
              "The bet got worse at folding him today and stayed right, because the fold's coming on the river.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls $30. The river is the [Kc] and he checks again.",
            table: { spot: tenNineRiverFolder },
            question: {
              id: "river",
              think: "choose",
              concepts: ["bluff", "fold-equity"],
              kind: "act",
              prompt: "$105 in the middle, ten-high in your hand.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "You paid $42 to get to the part where he folds, and then left before it.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "wrong",
                  why: "$35 is another turn bet, and he calls those. It's the big ones he folds to.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 1,
                  verdict: "best",
                  why: "Eights, pocket nines and queen-six all beat you, and all of them hate a king and $105.",
                },
              ],
              explain:
                "He's folded this exact spot four times out of four. The king helps, since his queens and eights both feel smaller, but the habit is why you're here.",
            },
            shift:
              "The hand still has nothing in it. He's reached the street where he lets go, so now the size goes up.",
          },
        ],
        lesson:
          "Loose early, tight late: small, medium, then big. Every extra dollar he calls on the turn wins you one when he folds and costs you three when he doesn't, so be sure about the river before you pay for it.",
      },
      questions: [],
      tags: { level: 3, players: ["rec"], street: "flop", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "how-many-go",
      table: { spot: tenEightMissed },
      questions: [
        {
          id: "share",
          think: "predict",
          concepts: ["combo", "fold-equity"],
          kind: "number",
          prompt:
            "Say he has 40 combos of missed draws, 25 of sevens and 65 of nines. You bet, and the draws, the sevens and one nine in three fold. What share of his hands is that?",
          hint: "A third of 65 is about 22.",
          answer: 67,
          within: 5,
          unit: "%",
          explain:
            "40 + 25 + 22 is 87 out of 130, about two in three. Enough for a pot-size bet with room to be wrong about the nines. Only just enough for twice the pot.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "good-for-which",
      questions: [
        {
          id: "bluff-or-value",
          think: "goal",
          concepts: ["fold-equity", "value-bet"],
          kind: "choice",
          prompt:
            "Queen-ten-four, two hearts. She calls $20 on the flop, then $80 on a blank turn. Her range is queens, ten-x and heart draws. Before the river comes, which hand do you wish you had?",
          options: [
            {
              id: "aces",
              label: "Aces, because she's calling again",
              verdict: "best",
              why: "Queens and draws are here to pay. That's a value spot wearing a big sign.",
            },
            {
              id: "nothing",
              label: "Seven-high, because she's shown no strength",
              verdict: "wrong",
              why: "Not raising isn't the same as folding. She's put in $100 without blinking.",
            },
            {
              id: "tens",
              label: "Pocket eights, because I can bluff her off a ten",
              verdict: "wrong",
              why: "Maybe on some rivers. But a pair of queens isn't leaving, and she has more of those.",
            },
          ],
          explain:
            "Same range, two readings. Hands that won't fold are bad for a bluff and lovely for a big pair. If the hearts miss, the bluff gets better on the river, once a third of her hands turn into nothing.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "a9-price",
      table: { spot: aceNine },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["value-target", "elastic"],
          kind: "size",
          prompt:
            "Ace-nine, for value, against the man who folds one pair to a big river bet. Set the number.",
          from: 0.1,
          to: 2,
          bands: [
            {
              upTo: 0.25,
              verdict: "fine",
              why: "Gets called by everything with a pair. He'd have gone higher.",
            },
            {
              upTo: 0.6,
              verdict: "best",
              why: "The most a nine or a decent seven pays without thinking about folding.",
            },
            {
              upTo: 0.9,
              verdict: "fine",
              why: "King-nine still calls, probably. The sevens have gone.",
            },
            { upTo: 2, verdict: "wrong", why: "That's the size you'd use to get rid of him." },
          ],
          explain:
            "It sits under his number. A pot-size bet is for ten-eight, half of it or less is for ace-nine, and he isn't comparing notes.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "same-range-station",
      table: { spot: tenEightStation },
      questions: [
        {
          id: "say",
          think: "predict",
          concepts: ["station", "fold-equity"],
          kind: "say",
          prompt:
            "The station has just checked this river to your ten-high. A friend says “go big, he can't call $250 with a seven”. Answer them.",
          model:
            "He can. He's called $100 already with a seven, and size has never bothered him. Only the missed draws fold, that's about a quarter of his hands, and $250 needs half. I'd rather have ace-nine here and bet the same $250.",
          points: [
            "You said which hands fold and roughly how many",
            "You compared that with what the bet needs",
            "You said what you'd want to be holding instead",
          ],
          explain:
            "“He can't call with that” is what people say right before he does. Ask what he's done, not what he should do.",
        },
      ],
      tags: { level: 1, players: ["station"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};

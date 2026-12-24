import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, tags } from "./spots";

const onTurn = { street: "turn", acts: 0 } as const;
const checkedTurn = { street: "turn", acts: 1 } as const;

const trapper = vary(aceQueen, {
  id: "ranging.ace-queen-trapper",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Flopped a set on J-T-8 last week, called twice and check-raised the river.",
    },
  },
});
const tenTurn = vary(aceQueen, {
  id: "ranging.ace-queen-ten",
  line: { turn: { card: "Ts", acts: "BB check" } },
});
const kingTurn = vary(aceQueen, {
  id: "ranging.ace-queen-king-diamonds",
  line: { turn: { card: "Kd", acts: "BB check" } },
});
const deep = vary(aceQueen, { id: "ranging.ace-queen-deep", stack: 2500 });

const queenEight: Spot = {
  id: "ranging.eight-flop",
  hero: "CO",
  cards: "Qh Qd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9s 8s 6d", acts: "BB check, CO bet 15" },
  },
};
const tenEightFour: Spot = {
  id: "ranging.kings-ten-high",
  stack: 300,
  hero: "BTN",
  cards: "Kh Kd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 9d 5s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "8s", acts: "BB bet 75" },
  },
};
const buttonFlat: Spot = {
  id: "ranging.button-calls-dry",
  stack: 300,
  hero: "HJ",
  cards: "As Kh",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 10, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Ac 8d 3s", acts: "HJ bet 12, BTN call" },
    turn: { card: "Jh", acts: "" },
  },
};
const trapRaise: Spot = {
  id: "ranging.trapper-raises",
  stack: 300,
  hero: "BTN",
  cards: "Ad As",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Twice tonight: called two streets with a set, then raised the river.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jc 8c 5h", acts: "BB check, BTN bet 12, BB raise 40" },
  },
};
const fastRaise = vary(trapRaise, {
  id: "ranging.fast-player-raises",
  villains: {
    BB: {
      type: "rec",
      tendencies: [],
      notes: "Raised the flop with bottom set earlier, before you'd let go of your chips.",
    },
  },
});
const youCheckBack: Spot = {
  id: "ranging.you-check-back",
  hero: "BTN",
  cards: "Kc Td",
  villains: {
    BB: {
      type: "reg",
      notes: "Likes to overbet the turn when somebody checks back a flop.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 9h 6c", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB bet 30" },
  },
};

export const CAPPED: Lesson = {
  id: "ranging.capped",
  title: "Is the top of it gone?",
  asks: "Can they have the big hands here?",
  summary:
    "Name what their big hands would have done. If they didn't do it, the range has a lid on it.",
  teaches: ["capped", "uncapped", "slowplay"],
  needs: ["ranging.cards-move-it"],
  steps: [
    {
      id: "can-she-have-it",
      title: "The scariest flop in the building",
      table: { spot: aceQueen, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "You have [Ah Qc] on the button. The big blind called your $20 with her usual quarter of the deck, and the flop is [Qs Jd 9d].\n\nThink of everything that beats you: K-T, T-8, J-J, 9-9, Q-J, Q-9, J-9. That's 36 combos, about one in seven of the hands she brought. She checks, you bet $20 and she calls.\n\nThe last time she had two pair on a {wet} flop she couldn't get the raise in fast enough.",
        },
        {
          kind: "question",
          question: {
            id: "does-she",
            think: "read",
            concepts: ["capped"],
            kind: "choice",
            prompt: "How worried are you about K-T now?",
            options: [
              {
                id: "less",
                label: "Less than before she called",
                verdict: "best",
                why: "This is the board where she'd have raised it, and she had the chance.",
              },
              {
                id: "same",
                label: "The same. The board hasn't changed",
                verdict: "wrong",
                why: "The board hasn't. She passed up a raise, and that tells you plenty about K-T.",
              },
              {
                id: "more",
                label: "More. She'd only call on this board with something big",
                verdict: "wrong",
                why: "She'll call $20 with any pair and any draw. On this board that's most of what she has.",
              },
            ],
            explain:
              "The board is frightening, and that's exactly why you can relax a bit. With a card to come that could wreck K-T or two pair, big hands raise here. She called.",
          },
        },
      ],
    },
    {
      id: "take-the-lid",
      title: "Take the top off",
      table: { spot: aceQueen, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "Do it by hand once. Painted below is what she'd continue with, the calls and the raises together. Then she calls.",
        },
        {
          kind: "question",
          question: {
            id: "cut-the-top",
            think: "read",
            concepts: ["capped", "range"],
            kind: "range",
            prompt: "Take off the hands she'd have raised.",
            hint: "Two straights, two sets, three kinds of two pair.",
            start:
              "KT, T8s, JJ, 99, QJ, Q9s, J9s, AQ, KQ, QT, Q8s, AJ, KJ, JT, J8s, A9, K9s, T9, 98, 97s, TT, 88, AT",
            must: "AQ, KQ, QT, AJ, KJ, JT, A9, K9s, T9, 98, TT, AT",
            not: "KT, T8s, JJ, 99, QJ",
            explain:
              "Off come K-T, T-8, jacks, nines and Q-J, with Q-9 and J-9 for the same reason. Look at the corner you've just emptied. What's left is one pair and draws, and your ace-queen beats every one of those pairs or ties. That's what {capped} looks like.",
          },
        },
      ],
    },
    {
      id: "the-test",
      title: "One sentence decides it",
      table: { spot: aceQueen, at: onTurn },
      blocks: [
        {
          kind: "spectrum",
          title: "Her hands on Q-J-9",
          rows: [
            {
              label: "Before she calls, 261 combos",
              parts: [
                { label: "Beats you", share: 14, tone: "value" },
                { label: "Queens", share: 9, tone: "accent" },
                { label: "Smaller pairs", share: 33, tone: "medium" },
                { label: "Draws", share: 11, tone: "draw" },
                { label: "Little pairs and nothing", share: 33, tone: "air" },
              ],
            },
            {
              label: "After the call, about 139",
              parts: [
                { label: "Queens", share: 17, tone: "accent" },
                { label: "Smaller pairs", share: 63, tone: "medium" },
                { label: "Draws", share: 20, tone: "draw" },
              ],
            },
          ],
          note: "Counted, with the big hands taken out completely. Really she'll wait with one now and then, so read “none” as “not many”.",
        },
        {
          kind: "text",
          text: "To call someone capped you need one sentence: **“Her big hands would have ___, and she didn't.”** If you can fill in the blank from what you know about her, the cap is real. It's as good as your read on her, no better.\n\nIf you can't fill it in, you've got a hope. “She probably doesn't have it” is what people say just before they're shown it.",
        },
      ],
    },
    {
      id: "who-and-where",
      title: "When the sentence holds",
      blocks: [
        {
          kind: "text",
          text: "Three things make people play big hands fast, and all three were true just now. The board was **dangerous**. She was **first to act**, so if she'd waited you might have checked behind and seen a {free-card}. And she's **someone who raises** when she's nervous.\n\nTake those away and the sentence stops working. On a {dry} board there's no hurry. Someone on the button can wait, because they'll always get another say. And some people love a {slowplay} more than they love money.",
        },
        {
          kind: "question",
          question: {
            id: "how-sure",
            think: "read",
            concepts: ["capped", "slowplay", "dry"],
            kind: "sort",
            prompt:
              "Each of these people just called a flop bet. How sure are you that the top's gone?",
            buckets: [
              { id: "sure", label: "Pretty sure" },
              { id: "unsure", label: "Not sure at all" },
            ],
            items: [
              {
                id: "station",
                label: "A station who's never raised a flop",
                in: "unsure",
                why: "You can't use a raise he doesn't make. His big hands call too.",
              },
              {
                id: "dry-button",
                label: "Rec on the button, [Ac 8d 3s]",
                in: "unsure",
                why: "Dry *and* last to act. The most comfortable place in poker to sit on a set.",
              },
              { id: "wet-first", label: "Rec, first to act, [Jh Th 8c]", in: "sure" },
              {
                id: "trapper",
                label: "A known trapper, [Jh Th 8c]",
                in: "unsure",
                why: "What you've seen from her beats what the board says.",
              },
              {
                id: "wet-paired-reg",
                label: "{reg|Reg}, first to act, [9s 8s 6d]",
                in: "sure",
                why: "He knows how fast that board goes bad.",
              },
              {
                id: "dry-first",
                label: "Rec, first to act, [Kc 7d 2s]",
                in: "unsure",
                why: "What would a set be afraid of?",
              },
            ],
            explain:
              "“A call caps them” is only true with a person and a board attached. Four of these six aren't capped, and all six did the same thing.",
          },
        },
      ],
    },
    {
      id: "not-weak",
      title: "Capped isn't weak",
      table: { spot: aceQueen, at: checkedTurn },
      blocks: [
        {
          kind: "text",
          text: "The turn is the [5h], and she checks. You're now fairly sure there's nothing in there that beats you by much. So here comes the idea everybody has: *she's capped, so I can blow her off it.*",
        },
        {
          kind: "question",
          question: {
            id: "how-many-fold",
            think: "predict",
            concepts: ["capped", "inelastic"],
            kind: "choice",
            prompt:
              "Say you had nothing here and bet $80. Which of the hands she called with is in a hurry to fold?",
            options: [
              {
                id: "most",
                label: "Most of them, with no big hands left to call",
                verdict: "wrong",
                why: "She doesn't need a big hand to call you. She needs K-Q, and she has it.",
              },
              {
                id: "few",
                label: "Not many: she has a pair or a draw every time",
                verdict: "best",
                why: "That's what the flop call selected for. The hands that fold already did.",
              },
              {
                id: "all",
                label: "Anything below top pair",
                verdict: "wrong",
                why: "K-J has a pair and a {gutshot}, J-T has a pair and an {open-ender}. A rec takes those to the river.",
              },
            ],
            explain:
              "Capped says what's **missing**. Weak would say what **folds**. After calling on a wet board she holds queens, jacks with something extra, and draws, and that's about the hardest collection of hands to move in poker.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The expensive one",
          text: "Reading the cap correctly and then firing a huge bluff into a pile of top pairs. The read was right. It was the answer to a different question. What to *do* with a capped range is its own lesson, in Bluffing.",
        },
      ],
    },
    {
      id: "putting-it-back",
      title: "The dealer can take the lid off",
      table: { spot: aceQueen, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "A cap lasts until a card says otherwise. She called with every draw she had, so any card that finishes one gives her the top back, and she doesn't have to do a thing.\n\nThe habit is to name those cards **as you make the read**. Then when one lands you're looking it up instead of working it out with everybody watching.",
        },
        {
          kind: "question",
          question: {
            id: "uncapping-cards",
            think: "read",
            concepts: ["uncapped", "runout"],
            kind: "pick",
            prompt:
              "She's called your bet on [Qs Jd 9d]. Which turn cards put big hands back in her list?",
            options: [
              {
                id: "king",
                label: "[Kc]",
                right: true,
                why: "Now every ten is a straight, and she kept A-T, Q-T, J-T and T-9.",
              },
              {
                id: "four",
                label: "[4s]",
                right: false,
                why: "Same list, one card fewer to come.",
              },
              {
                id: "diamond",
                label: "[3d]",
                right: true,
                why: "All those diamond draws just got there: 20 combos.",
              },
              { id: "deuce", label: "[2c]", right: false, why: "Nobody was waiting for that." },
              {
                id: "ten",
                label: "[Ts]",
                right: true,
                why: "Any king or eight is a straight. She has loads of both.",
              },
            ],
            explain:
              "A ten is the worst of them. Of the 125 combos she'd still have, 51 are straights. You'd go from ahead of everything to behind four hands in ten, on a check.",
          },
        },
        {
          kind: "compare",
          head: ["Turn", "Straights or flushes", "So the cap is"],
          rows: [
            ["[2c] or [5h]", "None", "still on"],
            ["[3d]", "20 of 138", "off, a bit"],
            ["[Kc]", "50 of 133", "gone"],
            ["[8c]", "50 of 132", "gone"],
            ["[Ts]", "51 of 125", "gone"],
          ],
          note: "Counted from the list that called the flop. The board pairing does it too: a second nine or jack turns about a fifth of her list into trips.",
        },
      ],
    },
    {
      id: "theory",
      title: "What the textbook calls it",
      blocks: [
        {
          kind: "text",
          text: "If you've studied a little you've heard of {nut-advantage}: who has more of the very best hands, worked out from the two starting ranges and the board. On [Qs Jd 9d] it'll tell you the big blind has plenty of straights and two pairs.\n\nThat's true before she acts, and it's the same answer for every big blind in the world. The fast player, the trapper and the station all get one number. So keep it as a starting point, and then ask the thing it leaves out: what did *this one* do with them?",
        },
        {
          kind: "text",
          text: "And when your friend says “but she *could* have it”, he's right. She could. That's true of every hand ever played, so it can't decide this one. A cap says **not often**. If she turns over K-T, you'll lose a bit, and you'll have learned something about her that's worth more than the pot.",
        },
      ],
    },
    {
      id: "what-if",
      title: "On, off, on again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "cap",
            title: "Ace-queen on queen-jack-nine",
            start: {
              table: { spot: aceQueen, at: checkedTurn },
              question: {
                id: "start",
                think: "read",
                concepts: ["capped"],
                kind: "choice",
                prompt:
                  "She called the flop and checks the [5h]. What's the best hand you'd expect to see?",
                options: [
                  {
                    id: "straight",
                    label: "K-T, waiting for the river",
                    verdict: "wrong",
                    why: "First to act on this board, with diamonds out? From her, that's a raise.",
                  },
                  {
                    id: "set",
                    label: "A set of nines",
                    verdict: "wrong",
                    why: "Same sentence, same answer. She'd have raised it.",
                  },
                  {
                    id: "ace-queen",
                    label: "A-Q, the same as yours, or K-Q",
                    verdict: "best",
                    why: "Everything better had a reason to raise twenty dollars ago.",
                  },
                ],
                explain: "The top of her list is your own hand. That's a cap you can see.",
              },
            },
            twists: [
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "Same cards, same action. But she flopped a set on J-T-8 last week, called twice, and check-raised the river.",
                table: { spot: trapper, at: checkedTurn },
                question: {
                  id: "trapper",
                  think: "read",
                  concepts: ["slowplay", "uncapped"],
                  kind: "choice",
                  prompt: "Now what's the best hand you'd expect?",
                  options: [
                    {
                      id: "aq",
                      label: "Still A-Q. Nobody slowplays this board",
                      verdict: "wrong",
                      why: "She did, on one just like it. You watched.",
                    },
                    {
                      id: "kt",
                      label: "K-T. All the big ones are back",
                      verdict: "best",
                      why: "Her big hands call. So calling took nothing off the top.",
                    },
                    {
                      id: "none",
                      label: "You can't say anything about her",
                      verdict: "wrong",
                      why: "You can say a lot. Her calls hide monsters and her *raises* don't have many.",
                    },
                  ],
                  explain:
                    "She isn't capped at all. It's still 36 big combos in about 175, so she has one about one time in five.",
                },
                shift:
                  "The action, the board and the price are the same. The sentence broke, because her big hands *wouldn't* have raised. And notice it flips her raise as well: when she raises this flop, it's less likely to be the top.",
              },
              {
                id: "ten",
                changes: "board",
                from: "start",
                say: "Back to the first player. The turn is the [Ts].",
                table: { spot: tenTurn, at: checkedTurn },
                question: {
                  id: "ten",
                  think: "read",
                  concepts: ["uncapped"],
                  kind: "choice",
                  prompt: "She checks. Is she capped?",
                  options: [
                    {
                      id: "no",
                      label: "No. Any king or any eight she called with is a straight",
                      verdict: "best",
                      why: "K-Q, K-J, 9-8, 8-8. She has them all.",
                    },
                    {
                      id: "yes",
                      label: "Yes. She'd have raised the flop with a straight",
                      verdict: "wrong",
                      why: "She didn't have one on the flop. She does now.",
                    },
                    {
                      id: "check",
                      label: "Yes. She'd bet a straight instead of checking",
                      verdict: "wrong",
                      why: "Maybe next street. Right now she's checking to the person who's been betting, like nearly everybody does.",
                    },
                  ],
                  explain:
                    "51 of 125 combos are straights. Her flop call capped her on the flop. It can't say anything about a card that hadn't been dealt.",
                },
                shift:
                  "She did nothing different. The card walked straight past your read. That's why you say the bad cards out loud before they come.",
              },
              {
                id: "deep",
                changes: "depth",
                from: "start",
                say: "The [5h] again, and the first player. Only now you both sat down with $2,500.",
                table: { spot: deep, at: checkedTurn },
                question: {
                  id: "deep",
                  think: "read",
                  concepts: ["capped", "deep"],
                  kind: "choice",
                  prompt: "What does the extra money do to the read?",
                  options: [
                    {
                      id: "little",
                      label: "Very little. She'd still have raised the big ones",
                      verdict: "best",
                      why: "If anything she'd want to start building the pot sooner.",
                    },
                    {
                      id: "opens",
                      label: "Deep players trap more, so the cap's off",
                      verdict: "wrong",
                      why: "Some do. She hasn't. Go back to the sentence: what would she have done?",
                    },
                    {
                      id: "stronger",
                      label: "She needs a better hand to call, so she's stronger",
                      verdict: "wrong",
                      why: "To call $20? She didn't look at the stacks.",
                    },
                  ],
                  explain:
                    "It feels like everything should change when the stacks get tall. Your *plans* will. Her list was made by a $20 bet on a scary flop, and that hasn't changed.",
                },
                shift:
                  "Nothing in the read moved. What being wrong would cost you moved a lot, and that's a question for later.",
              },
            ],
            lesson:
              "A cap is a claim about one person, after one action, until the next card. Any of the three can change it. The size of the stacks mostly doesn't.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "“Their big hands would have ___, and they didn't.” Fill the blank or don't use the word.",
    "Capped tells you what's missing. It doesn't tell you they'll fold.",
    "Name the cards that take the lid off while you're putting it on.",
  ],
  drills: [
    {
      id: "six-lines",
      tags: tags(1, "flop", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["capped"],
          kind: "sort",
          prompt: "Lid on, or lid off?",
          buckets: [
            { id: "capped", label: "Capped" },
            { id: "not", label: "Not capped" },
          ],
          items: [
            {
              id: "reg-flat",
              label: "Reg who re-raises a lot just calls your raise",
              in: "capped",
            },
            {
              id: "flush-card",
              label: "She called a two-spade flop, and a spade came",
              in: "not",
              why: "She was. Then the flush draws got there.",
            },
            {
              id: "raiser",
              label: "Nit re-raises before the flop, then bets a king-high flop",
              in: "not",
              why: "Everything he's done so far is what aces and kings do.",
            },
            {
              id: "maniac",
              label: "Maniac bets the flop, bets the turn",
              in: "not",
              why: "His big hands do that. So does everything else he has.",
            },
            {
              id: "limp-call",
              label: "Rec limps the button, then calls a raise",
              in: "capped",
              why: "Two chances to raise a good hand and he used neither.",
            },
            {
              id: "check-back",
              label: "Rec checks behind on [Jh Th 8c] after raising before the flop",
              in: "capped",
              why: "Sets and two pair would have bet. She's got a pair or a miss.",
            },
          ],
          explain:
            "In each one, ask what the monsters would have done. If the answer is “exactly this”, there's no cap.",
        },
      ],
    },
    {
      id: "what-would-they-do",
      table: { spot: queenEight },
      tags: tags(1, "flop", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "big-hands",
          think: "read",
          concepts: ["capped", "wet"],
          kind: "choice",
          prompt:
            "You bet $15 into $21 on [9s 8s 6d] and it's on her. What does 9-9 or 7-5 want to do here?",
          options: [
            {
              id: "call",
              label: "Call and let you keep betting",
              verdict: "wrong",
              why: "A nice idea on king-seven-deuce. Here the next card could kill it.",
            },
            {
              id: "either",
              label: "It depends how brave she feels",
              verdict: "fine",
              why: "With a stranger, a fair doubt. The board does push almost everyone the same way.",
            },
            {
              id: "raise",
              label: "Raise, now",
              verdict: "best",
              why: "Any spade, seven, five or ten can spoil it. Not far off half the deck.",
            },
          ],
          explain:
            "You've now written the sentence before she's acted: her big hands would raise. If she calls, you're done.",
        },
        {
          id: "then-she-calls",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt: "She calls. So how do your queens stand against her list?",
          options: [
            {
              id: "safe",
              label: "Safely ahead. She's capped",
              verdict: "wrong",
              why: "Capped *today*. Look how many cards change that.",
            },
            {
              id: "ahead",
              label: "Ahead of nearly all of it, with a lot of cards to dodge",
              verdict: "best",
              why: "Pairs, pair-plus-draws, flush draws. All behind now and few of them drawing dead.",
            },
            {
              id: "behind",
              label: "Probably behind on a board like this",
              verdict: "wrong",
              why: "The hands that beat you were the ones that raise.",
            },
          ],
          explain:
            "Both halves matter. You're ahead of the list, and the list is full of hands with eight or nine cards to catch.",
        },
      ],
    },
    {
      id: "still-the-top",
      table: { spot: buttonFlat, at: onTurn },
      tags: tags(2, "turn", "out", ["rec"]),
      questions: [
        {
          id: "best-hand",
          think: "read",
          concepts: ["capped", "dry"],
          kind: "choice",
          prompt:
            "He called $10 before the flop and $12 on [Ac 8d 3s], on the button both times. The turn is the [Jh]. What's the best hand he can still have?",
          options: [
            {
              id: "one-pair",
              label: "A-Q. He'd have raised better",
              verdict: "wrong",
              why: "On a board with no draws? What would raising have saved him from?",
            },
            {
              id: "aces",
              label: "A-A",
              verdict: "wrong",
              why: "There's one combo left and most recs re-raise it. Don't build a read on it.",
            },
            {
              id: "set",
              label: "A set, 8-8 or 3-3, or now J-J or A-J",
              verdict: "best",
              why: "Dry board, last to act. He had no reason to hurry with any of them.",
            },
          ],
          explain:
            "He called on two quiet boards in the most comfortable seat. Neither call took the top off. If anything's capped here it's his preflop range, and sets are allowed in that.",
        },
      ],
    },
    {
      id: "two-raisers",
      whatIf: {
        id: "who-raised",
        title: "She raises",
        start: {
          table: { spot: fastRaise },
          question: {
            id: "fast",
            think: "read",
            concepts: ["check-raise", "set"],
            kind: "choice",
            prompt: "You bet $12 with aces on [Jc 8c 5h] and she makes it $40. Where are her sets?",
            options: [
              {
                id: "calls",
                label: "In her calls",
                verdict: "wrong",
                why: "You've seen them go in fast.",
              },
              {
                id: "here",
                label: "Right here, in this raise",
                verdict: "best",
                why: "She raised bottom set before you'd let go of your chips. This is what it looks like.",
              },
              {
                id: "nowhere",
                label: "Sets are rare. She has a jack",
                verdict: "wrong",
                why: "She calls with a jack. Rare or not, the sets are in this pile.",
              },
            ],
            explain:
              "Sets, J-8 and now and then a big club draw. Her calls are missing all of that.",
          },
        },
        twists: [
          {
            id: "trap",
            changes: "player",
            from: "start",
            say: "Different woman, same raise. Twice tonight this one has *called* two streets with a set and then raised the river.",
            table: { spot: trapRaise },
            question: {
              id: "trap",
              think: "read",
              concepts: ["slowplay", "capped"],
              kind: "choice",
              prompt: "Where are her sets?",
              options: [
                {
                  id: "here",
                  label: "In this raise. A raise is strong",
                  verdict: "wrong",
                  why: "It was for the last player. This one tells you she's strong by doing nothing.",
                },
                {
                  id: "not-here",
                  label: "Mostly in the calls she makes, not in this",
                  verdict: "best",
                  why: "She waits with sets. So a quick raise is something she's worried about: a jack, two clubs, J-8.",
                },
                {
                  id: "even",
                  label: "Half and half",
                  verdict: "fine",
                  why: "Two hands isn't a lifetime of evidence. It does lean one way, though.",
                },
              ],
              explain:
                "For a trapper it's the raise that's missing its top and the call that isn't. You ask the same question and the answer turns upside down.",
            },
            shift:
              "The bet, the raise and your aces are the same. All that moved is where she keeps her sets, and that decides which of her actions should scare you.",
          },
        ],
        lesson:
          "Big hands have to be somewhere. Find out which pile this person puts them in, and the other pile is capped.",
      },
      questions: [],
      tags: tags(3, "flop", "in", ["rec"]),
    },
    {
      id: "pick-the-lid",
      table: { spot: tenEightFour, at: { street: "flop", acts: 2 } },
      tags: tags(1, "flop", "in", ["rec"]),
      questions: [
        {
          id: "cards",
          think: "read",
          concepts: ["uncapped", "runout"],
          kind: "pick",
          prompt:
            "You bet $15 on [Ts 9d 5s] and say she calls. She raises sets and two pair here. Which turns give her big hands again?",
          options: [
            { id: "nine", label: "[9c]", right: true, why: "All her nines are trips now." },
            { id: "deuce", label: "[2h]", right: false, why: "Nothing she kept wanted a two." },
            { id: "spade", label: "[4s]", right: true, why: "The flush draws she called with." },
            {
              id: "king",
              label: "[Kc]",
              right: true,
              why: "Q-J got there. Good for you as well, since it gives you a set, but her top is back.",
            },
            {
              id: "eight",
              label: "[8h]",
              right: true,
              why: "Q-J and J-7 make straights, and T-8 and 9-8 make two pair.",
            },
          ],
          explain:
            "Spades, anything that finishes Q-J or J-8, and any card that pairs the board. That's a lot of the deck, so a cap on a board like this has a short life.",
        },
      ],
    },
    {
      id: "kings-all-the-way",
      table: { spot: tenEightFour },
      tags: tags(2, "river", "in", ["rec"]),
      questions: [
        {
          id: "flop",
          think: "read",
          at: { street: "flop", acts: 3 },
          concepts: ["capped"],
          kind: "choice",
          prompt: "Flop [Ts 9d 5s]. She check-calls $15. An ordinary rec. What do you write down?",
          options: [
            {
              id: "one-pair-draws",
              label: "One pair and draws, few big hands",
              verdict: "best",
              why: "Wet board, first to act, no raise.",
            },
            {
              id: "anything",
              label: "Anything. It's just a call",
              verdict: "wrong",
              why: "It's a call on a board where the good hands and the bad ones both had somewhere better to be.",
            },
            {
              id: "strong",
              label: "A strong hand, to call on that board",
              verdict: "wrong",
              why: "Strong hands raised. This is the bit underneath.",
            },
          ],
          explain:
            "Tens, nines, spades, straight draws. And you say the bad cards now: spades, jacks, eights, sevens.",
        },
        {
          id: "turn",
          think: "read",
          at: { street: "turn", acts: 3 },
          concepts: ["capped", "brick"],
          kind: "choice",
          prompt: "Turn [2h]. You bet $40, she calls again. Has the cap changed?",
          options: [
            {
              id: "tighter",
              label: "It's still on, and the list is better than it was",
              verdict: "best",
              why: "The weak nines and small pairs didn't pay $40. The top is still missing and the bottom's gone now.",
            },
            {
              id: "off",
              label: "It's off. Calling twice means a big hand",
              verdict: "wrong",
              why: "What big hand called twice on this board? You'd need one that likes giving spades away.",
            },
            {
              id: "weaker",
              label: "She's weaker, because she still won't raise",
              verdict: "wrong",
              why: "A second call for real money doesn't come from her worst hands.",
            },
          ],
          explain:
            "Tens and good draws, mostly. Capped, and with a lot of hands waiting for the river.",
        },
        {
          id: "river",
          think: "read",
          concepts: ["uncapped", "flush-draw"],
          kind: "choice",
          prompt:
            "The river is the [8s] and she bets $75 into $131 without being asked. What happened to her list?",
          options: [
            {
              id: "same",
              label: "Nothing. She's capped, so this is a bluff",
              verdict: "wrong",
              why: "She was capped on the two of hearts. That was a different board.",
            },
            {
              id: "tens",
              label: "She has a ten and wants to see where she's at",
              verdict: "wrong",
              why: "For $75, into three spades and ten-nine-eight? Her tens check and hope.",
            },
            {
              id: "arrived",
              label: "Everything she was waiting for came in at once",
              verdict: "best",
              why: "Spades make a flush. Q-J, J-7 and 7-6 make straights. She stopped checking the moment it landed.",
            },
          ],
          explain:
            "Two streets of checking and calling, then the worst card in the deck, then a bet. The read you made on the flop told you this card was coming. It didn't tell you to argue with it.",
        },
        {
          id: "choose",
          think: "choose",
          concepts: ["overpair"],
          kind: "act",
          prompt: "$75 to you, with two red kings.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "One pair, no spade, and the draws are home. You'd need her to do this with a ten more than one time in four.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The price is 27%. Fine against someone who bluffs missed draws, but which draw missed?",
            },
            { id: "raise", act: "allin", verdict: "wrong", why: "A flush isn't folding to you." },
          ],
          explain:
            "You were right on the flop and right on the turn, and you still fold the river. Those go together more often than people think.",
        },
      ],
    },
    {
      id: "weak-or-just-capped",
      tags: tags(2, "turn", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["capped", "elastic"],
          kind: "sort",
          prompt:
            "All four of these have lost their best hands. Which are also *weak*: full of hands that would let go of a decent bet?",
          buckets: [
            { id: "weak", label: "Capped and weak" },
            { id: "sticky", label: "Capped, not weak" },
          ],
          items: [
            {
              id: "twice",
              label: "Rec who called two big bets on [Ts 9d 5s 2h]",
              in: "sticky",
              why: "The weak part folded to one of them.",
            },
            {
              id: "double-check",
              label: "Reg who raised, then checked [8s 7s 5d] and checked the turn",
              in: "weak",
              why: "Two chances to bet a hand worth betting. That's ace-high, and he knows how to fold it.",
            },
            {
              id: "small-call",
              label:
                "Nit who raised both his sets on dry flops tonight, and just called $6 into $40 on [Kd 7c 2h]",
              in: "weak",
              why: "Pocket sixes for the price of a coffee. Ask him for $30 and he's gone. If you hadn't seen him raise those sets, you'd have to leave 7-7 and 2-2 in here: it's the board people wait on.",
            },
            { id: "wet-call", label: "Rec who called on [Qs Jd 9d]", in: "sticky" },
          ],
          explain:
            "What made the cap makes the difference. Calling real money on a wet board leaves good, sticky hands. Checking twice, or calling pennies, leaves the ones nobody wants to fight for.",
        },
      ],
    },
    {
      id: "are-you-capped",
      table: { spot: youCheckBack },
      tags: tags(3, "turn", "in", ["reg"], { depth: "normal" }),
      questions: [
        {
          id: "your-range",
          think: "read",
          concepts: ["capped", "reg"],
          kind: "choice",
          prompt:
            "You raised, then checked behind on [Th 9h 6c]. The turn is the [2s] and he bets $30 into $21. He's a thinking player. What does he believe about you?",
          options: [
            {
              id: "trap",
              label: "That you're trapping",
              verdict: "wrong",
              why: "On two hearts and three cards in a row, hardly anybody traps, and he knows it.",
            },
            {
              id: "capped",
              label: "That you'd have bet anything big",
              verdict: "best",
              why: "He's run the sentence on you: “sets and overpairs would have bet that flop”.",
            },
            {
              id: "nothing",
              label: "Nothing. He just likes his hand",
              verdict: "wrong",
              why: "From a rec, maybe. A pot-and-a-half bet from him at someone who checked is aimed at you.",
            },
          ],
          explain:
            "All of this works in both directions. You're holding top pair with a good kicker, close to the best hand he thinks you can have. That tells you what he thinks of you. It doesn't tell you what he's holding, and that's the part you're paying for.",
        },
        {
          id: "call-it",
          think: "choose",
          concepts: ["capped", "bluff-catcher"],
          kind: "act",
          prompt: "So, K-T. $30 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Right against anybody you don't know. The $30 needs 37%, and against sets, two pair and a few big draws you'd have about 25.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "He does this a lot, and nobody's dealt sets that often. If he brings all his Q-J and most of his hearts, you're over 40%.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "It tells him exactly where he went wrong, and only the hands that beat you stay to discuss it.",
            },
          ],
          explain:
            "Having the best hand he thinks you can have isn't a reason to call by itself. What he bets like this is. For a man who makes a habit of it, there have to be draws in there. It's still close, and against a nit, or somebody new, you'd fold with a clear conscience.\n\nKnow what happens next, too. A heart, or any seven, eight, jack or queen, gets one of his draws there: if he bets big again you're finished. On a blank his draws have missed, and you call an ordinary bet.",
        },
      ],
    },
    {
      id: "count-the-lid",
      table: { spot: kingTurn, at: checkedTurn },
      tags: tags(2, "turn", "in", ["rec"]),
      questions: [
        {
          id: "groups",
          think: "read",
          concepts: ["capped", "combo"],
          kind: "sort",
          prompt:
            "A new turn: the [Kd]. Here's what called your flop bet. What did that card make each group?",
          buckets: [
            { id: "big", label: "A straight or a flush" },
            { id: "two-pair", label: "Two pair" },
            { id: "pair", label: "Still one pair" },
          ],
          items: [
            { id: "tens", label: "Anything with a ten", hands: "AT, QT, JT, T9, TT", in: "big" },
            {
              id: "diamonds",
              label: "Two diamonds, no pair",
              hands: "Ad8d, Ad7d, Ad6d, Ad5d, Ad4d, Ad3d, Ad2d, 8d7d, 7d6d, 6d5d, 8d6d, 7d5d, 5d4d",
              in: "big",
            },
            { id: "kings", label: "K-Q, K-J, suited K-9", hands: "KQ, KJ, K9s", in: "two-pair" },
            { id: "queens", label: "A-Q, suited Q-8", hands: "AQ, Q8s", in: "pair" },
            {
              id: "small",
              label: "Jacks, nines and eights",
              hands: "AJ, J8s, A9, 98, 97s, 88",
              in: "pair",
            },
          ],
          explain:
            "Two of the five groups just got the best hands back, and the kings went past your ace-queen too.",
        },
        {
          id: "share",
          think: "read",
          concepts: ["capped", "combo"],
          kind: "number",
          prompt: "So roughly what percent of the time does she have a straight or a flush now?",
          hint: "The first two groups, over all five.",
          answer: 48,
          within: 6,
          unit: "%",
          explain:
            "63 out of 131, just under half. On the flop it was close to none. That's what one card can do to a list full of tens and diamonds.",
        },
      ],
    },
  ],
};

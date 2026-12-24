import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Ace-king, re-raised from the small blind, on a flop that hit. */
const topPair: Spot = {
  id: "depth.ak-sb-ace-high",
  stack: 400,
  hero: "SB",
  cards: "As Kd",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, SB raise 40, BB fold, BTN call",
    flop: { cards: "Ad 9c 2h", acts: "" },
  },
};
const missed = vary(topPair, {
  id: "depth.ak-sb-queen-high",
  line: { flop: { cards: "Qh 7c 4d", acts: "" } },
});
const low = vary(topPair, {
  id: "depth.ak-sb-low",
  line: { flop: { cards: "7s 6d 3c", acts: "" } },
});
const topPairShort = vary(topPair, { id: "depth.ak-sb-200", stack: 200 });
const topPairDeep = vary(topPair, { id: "depth.ak-sb-1200", stack: 1200 });
const missedSmall = vary(topPair, {
  id: "depth.ak-sb-small-stab",
  line: { flop: { cards: "Qh 7c 4d", acts: "SB check, BTN bet 22" } },
});
const missedBig = vary(topPair, {
  id: "depth.ak-sb-big-stab",
  line: { flop: { cards: "Qh 7c 4d", acts: "SB check, BTN bet 52" } },
});
const setOfNines = vary(topPair, { id: "depth.99-sb-400", cards: "9s 9h" });
const setOfNinesDeep = vary(topPair, { id: "depth.99-sb-1200", stack: 1200, cards: "9s 9h" });
const setOfNinesReg = vary(setOfNinesDeep, {
  id: "depth.99-sb-1200-reg",
  villains: { BTN: { type: "reg", notes: "Hasn't let a check go by since they sat down." } },
});
const queensAceHigh = vary(topPair, {
  id: "depth.qq-sb-ace-high",
  cards: "Qs Qd",
  line: { flop: { cards: "Ad 9c 2h", acts: "SB check, BTN bet 56" } },
});
const acesLow = vary(topPair, {
  id: "depth.aa-sb-low",
  cards: "As Ah",
  line: { flop: { cards: "7s 6d 3c", acts: "SB check, BTN bet 24" } },
});
const jacksWet = vary(topPair, {
  id: "depth.jj-sb-nine-high",
  cards: "Jh Jd",
  line: { flop: { cards: "9s 5s 2d", acts: "" } },
});
const nutDraw = vary(topPair, {
  id: "depth.a5-sb-king-high",
  cards: "Ac 5c",
  villains: { BTN: { type: "reg", notes: "Hasn't let a check go by since they sat down." } },
  line: { flop: { cards: "Kc 8c 3d", acts: "SB check, BTN bet 40" } },
});
const topPairTurn = vary(topPair, {
  id: "depth.ak-sb-turn",
  line: {
    flop: { cards: "Ad 9c 2h", acts: "SB bet 25, BTN call" },
    turn: { card: "5s", acts: "" },
  },
});
const shortKings: Spot = {
  id: "depth.kk-sb-short",
  hero: "SB",
  cards: "Kc Kh",
  villains: { BTN: { type: "station" } },
  line: {
    pre: "BTN raise 12, SB raise 42, BB fold, BTN call",
    flop: { cards: "Td 7s 2c", acts: "" },
  },
};

export const threeBetOutOfPosition: Lesson = {
  id: "depth.three-bet-out-of-position",
  title: "You re-raised, you're first",
  asks: "I've got ace-king, I re-raised from the blind, and the flop's queen-high. Help?",
  summary:
    "Does this person bet if you check? Then how much is behind? Two questions cover most flops.",
  teaches: ["out-of-position"],
  steps: [
    {
      id: "whiff",
      title: "The most common bad flop in poker",
      table: { spot: missed },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $400 each. The button raises to $10, you make it $40 from the small blind with [As Kd], they call. The flop is [Qh 7c 4d].\n\n$82 in the middle, $360 behind, and you're first. You will be in this spot a hundred times in your life, so it's worth having an answer ready.",
        },
        {
          kind: "question",
          question: {
            id: "whiffed",
            think: "choose",
            concepts: ["out-of-position", "c-bet"],
            kind: "act",
            prompt: "Your move.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Ace-high can win a small pot or catch an ace. It can't do much with a big one.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "fine",
                why: "The standard answer, and it's close. It works against people who fold flops. Most people who call $30 more before the flop don't fold sevens for $25.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "$60 into somebody with pairs and queens. You're hoping, for sixty dollars.",
              },
            ],
            explain:
              "The automatic small bet isn't a disaster. But see what it buys you against a rec: every pair calls, ace-jack calls because why not, and nobody has told you anything. You're on the turn, first again, with ace-high and about $130 in the middle.",
          },
        },
      ],
    },
    {
      id: "why-small-fails",
      title: "Same bet, other chair",
      blocks: [
        {
          kind: "text",
          text: "On the button, a small bet with a medium hand was cheap, because you'd see the next card on your own terms. From here you don't, and the only thing that's changed is who acts next.",
        },
        {
          kind: "compare",
          head: ["They call. Then...", "You're last", "You're first"],
          rows: [
            [
              "You missed the turn",
              "See if they check, take a free card",
              "Check, and now they bet",
            ],
            ["You have a medium pair", "Check behind, showdown gets closer", "Check and guess"],
            ["They're strong", "They check-raised, so you know", "They're sitting there smiling"],
            ["They're weak", "They checked twice", "They bet anyway, and it looks strong"],
          ],
          note: "In position people don't raise their big hands as fast, either. They're last. They can wait.",
        },
        {
          kind: "text",
          text: "So from the first seat, turn it round. The check is how you find out. Lots of players can't resist betting when a re-raiser checks, and their **size** tells you far more than their call would have.",
        },
      ],
    },
    {
      id: "their-size",
      title: "You check. They bet. How much?",
      table: { spot: missedSmall },
      blocks: [
        {
          kind: "text",
          text: "Same hand, and you've checked. They put out $22, about a quarter of the pot.",
        },
        {
          kind: "question",
          question: {
            id: "small-stab",
            think: "choose",
            concepts: ["stab", "bet-sizing-tell", "pot-odds"],
            kind: "act",
            prompt: "$22 to call, $104 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 18%. Six cards make top pair, and you're already beating ace-jack and jack-ten.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Small is worried pairs and hopeful big cards. You're about even with it, for a small price.",
              },
              {
                id: "raise",
                act: "raise",
                to: 80,
                verdict: "fine",
                why: "Tens and eights often fold, and you have six outs when they don't. A good play now and then against the right person.",
              },
            ],
            explain:
              "Ask what they'd bet $22 with. A rec with ace-queen doesn't bet a quarter of the pot, they want paid. This is eights, jack-ten, ace-jack.",
          },
        },
        {
          kind: "text",
          text: "And if they'd made it $52 instead? Then it's queens, mostly, with some jacks and tens looking after themselves. You'd have about 15% and need 28%. Fold, and lose the $40 you put in.\n\nThat last bit is hard, so say it plainly: **ace-king on queen-high, facing a real bet, is a fold.** It was a great hand before the flop. That's what the $40 was for.",
        },
      ],
    },
    {
      id: "will-they-bet",
      title: "Question one: does this person bet?",
      blocks: [
        {
          kind: "text",
          text: "A check from the front is only useful if something happens next. So before you choose between checking a big hand and betting it, ask what *this* button does when it's checked to them.\n\nRoughly how often you get a bet out of each of them, in a re-raised pot where you check the flop:",
        },
        {
          kind: "compare",
          head: ["On the button", "[7s 6d 3c]", "[Ad 9c 2h]"],
          rows: [
            ["Maniac", "Most of the time", "Most of the time"],
            ["Reg", "Two in three", "Two in three"],
            ["Rec", "One in three", "Two in five"],
            ["Station", "One in five", "When they have an ace"],
          ],
          note: "A starting guess for somebody you haven't watched. Yours will differ. The order won't, much.",
        },
        {
          kind: "text",
          text: "The gap between people is far bigger than the gap between boards. What the board changes is *what* they bet: on ace-nine-deuce it's nearly all aces, and on seven-six-three any pair feels like a hand that needs looking after.",
        },
        {
          kind: "question",
          question: {
            id: "gets-bet",
            think: "predict",
            concepts: ["stab", "slowplay"],
            kind: "sort",
            prompt:
              "You re-raised aces from the small blind and it comes [7s 6d 3c]. You want the money in. Against each of these, how do you start?",
            buckets: [
              { id: "check", label: "Check, then raise" },
              { id: "bet", label: "Bet it yourself" },
            ],
            items: [
              { id: "maniac", label: "Maniac", in: "check" },
              {
                id: "reg",
                label: "Reg who bets when you look weak",
                in: "check",
                why: "Two times in three they put in $25 with king-queen that wouldn't have called.",
              },
              {
                id: "rec",
                label: "Ordinary rec",
                in: ["check", "bet"],
                why: "It's close either way. If you bet, make it a proper one, $55 or so. The pairs that call $25 here call that too.",
              },
              {
                id: "station",
                label: "Station",
                in: "bet",
                why: "They'll check back a pair of eights and thank you.",
              },
            ],
            explain:
              "If you do check a hand like aces, check everything else on that board too, so your check isn't a confession. The people who bet at it are the ones you'd need to fool.",
          },
        },
      ],
    },
    {
      id: "ace-nine-deuce",
      title: "Question two: how much is behind?",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "Same hand, better flop. [Ad 9c 2h]. No draws, nothing to scare anybody, and a rec who's more likely to check behind than to bet.\n\nSo you do the betting. $360 is 4.4 pots.",
        },
        {
          kind: "question",
          question: {
            id: "bet-it",
            think: "choose",
            concepts: ["value-target", "geometric"],
            kind: "act",
            prompt: "First to act with top pair, top kicker.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Tens and jacks check back happily, and you've lost one of the three bets.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.31,
                verdict: "fine",
                why: "$25. Everybody who calls $55 calls this, and it leaves the turn and river a lot to do.",
              },
              {
                id: "real",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "$55. Worse aces call, most tens to queens call once, and it's the first step to $360.",
              },
              {
                id: "huge",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "$165. The ace-queens still call. The tens, jacks and queens are gone, and that's most of your customers.",
              },
            ],
            explain:
              "Worse aces, and pairs that hope you have kings. You're nearly 80% against what calls. The person across from you isn't choosing between $25 and $55, so take the bigger one.",
          },
        },
        {
          kind: "text",
          text: "Does the flop size matter that much? It depends on the stacks. Say you bet 60% of the pot on the turn and again on the river, and they call you down. Here's how much has gone in, for three ways of starting.",
        },
        {
          kind: "compare",
          head: ["Flop", "$200 each", "$400 each"],
          rows: [
            ["Check", "$157", "$157"],
            ["$25", "All $160", "$278"],
            ["$55", "All $160", "All $360"],
          ],
          note: "From each of you, after the flop. $160 and $360 are the whole stack.",
        },
        {
          kind: "text",
          text: "At $200 there are two pots behind. Start how you like, it gets there. At $400 there are four and a half, and a $25 start leaves $80 in front of them at the end that they'd have paid you.",
        },
      ],
    },
    {
      id: "which-hands",
      title: "Which hands start, which ones wait",
      table: { spot: topPair },
      blocks: [
        {
          kind: "question",
          question: {
            id: "sort-range",
            think: "goal",
            concepts: ["value-target", "showdown-value"],
            kind: "sort",
            prompt:
              "Your whole re-raising range on [Ad 9c 2h], against this rec. Which hands bet, and which check?",
            buckets: [
              { id: "bet", label: "Bet" },
              { id: "check", label: "Check" },
            ],
            items: [
              { id: "sets", label: "9-9 and A-9 suited", in: "bet" },
              {
                id: "aq",
                label: "A-Q",
                in: "bet",
                why: "A few aces are worse and none have raised yet.",
              },
              {
                id: "kk",
                label: "K-K, Q-Q, J-J",
                in: "check",
                why: "Behind every ace and ahead of every nine. That's a showdown hand.",
              },
              { id: "kq", label: "K-Q and K-J suited", in: "check" },
              {
                id: "a5",
                label: "A-5 suited",
                in: "check",
                why: "Top pair, no kicker. One street, not three.",
              },
              { id: "ak", label: "The other A-K combos", in: "bet" },
            ],
            explain:
              "The hands that want three streets start now. Kings check, and if a small bet comes, call it. This leaves your checks weak, and a sharp reg would lean on that. The rec's thinking about their own cards.",
          },
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "**Does this person bet when I check?** Yes: check, with everything. No, or I don't know them: I'm the one betting.",
            },
            {
              think: "goal",
              text: "**How many pots are behind?** Two: any bet gets it in. Four or five: the hands that want it all bet properly from the flop.",
            },
            {
              think: "choose",
              text: "The middle checks either way: kings on an ace, sevens, ace-king that missed.",
            },
          ],
        },
      ],
    },
    {
      id: "changes",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-king",
            title: "Ace-king from the small blind",
            start: {
              table: { spot: topPair },
              question: {
                id: "start",
                think: "predict",
                concepts: ["stab", "static"],
                kind: "choice",
                prompt:
                  "Ace-nine-deuce. If you check, what does an average rec do with pocket jacks?",
                options: [
                  {
                    id: "check",
                    label: "Checks, and hopes nobody mentions the ace",
                    verdict: "best",
                    why: "You re-raised. They've put you on ace-king, correctly.",
                  },
                  {
                    id: "bet",
                    label: "Bets big to find out where they're at",
                    verdict: "wrong",
                    why: "Once in a while. More of them would rather not know.",
                  },
                  {
                    id: "small",
                    label: "Bets small so it doesn't look weak",
                    verdict: "wrong",
                    why: "Some will. Not enough to build a plan on.",
                  },
                ],
                explain: "So on this board a check just loses a street.",
              },
            },
            twists: [
              {
                id: "queen-high",
                changes: "board",
                from: "start",
                say: "The flop's [Qh 7c 4d].",
                table: { spot: missed },
                question: {
                  id: "queen-high",
                  think: "goal",
                  concepts: ["showdown-value", "out-of-position"],
                  kind: "choice",
                  prompt: "What's the most you'd like to put in on this flop?",
                  options: [
                    {
                      id: "sixty",
                      label: "One small bet, theirs or yours",
                      verdict: "best",
                      why: "There's an $82 pot and you've got six outs and ace-high. That's worth a look, at a small price.",
                    },
                    {
                      id: "nothing",
                      label: "Nothing at all, ever",
                      verdict: "wrong",
                      why: "You're ahead of a lot of what bets $22.",
                    },
                    {
                      id: "all",
                      label: "Whatever it takes, I re-raised",
                      verdict: "wrong",
                      why: "They were there. They called anyway.",
                    },
                  ],
                  explain:
                    "Dry and still, like the last one, against the same person. The board didn't change type. It just stopped being yours to bet.",
                },
                shift:
                  "The two questions got the same answers. What moved is which pile ace-king's in: from “wants three streets” to “check and see”.",
              },
              {
                id: "low",
                changes: "board",
                from: "start",
                say: "Now it's [7s 6d 3c].",
                table: { spot: low },
                question: {
                  id: "low",
                  think: "choose",
                  concepts: ["dynamic", "stab"],
                  kind: "act",
                  prompt: "First to act. And think about what you'd do with aces here, too.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "A free look at six outs, and their size tells you what you've run into.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.31,
                      verdict: "fine",
                      why: "It folds some king-queens, and it's about as good as checking. Eights and sevens call or raise, and then you're first again with ace-high.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Which pair folds? They called $30 more before the flop with it.",
                    },
                  ],
                  explain:
                    "Any pair here wants to bet: it's probably best and could be behind by the river. So you find out cheaply. If they check behind, the ace or king you catch gets paid.",
                },
                shift:
                  "They'd bet a different set of hands here, pairs instead of aces. And ace-king has nothing to charge them for, so how deep you are never comes up.",
              },
              {
                id: "two-hundred",
                changes: "depth",
                from: "start",
                say: "Ace-nine-deuce again. An ordinary night: $200 each.",
                table: { spot: topPairShort },
                question: {
                  id: "two-hundred",
                  think: "choose",
                  concepts: ["commitment", "geometric"],
                  kind: "act",
                  prompt: "$82 in the middle and $160 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Two bets are left whether you start now or on the turn. It comes out the same against this rec.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.31,
                      verdict: "best",
                      why: "$25 leaves $135 for a $132 pot. The turn shove is just a pot-size bet.",
                    },
                    {
                      id: "real",
                      act: "bet",
                      size: 0.61,
                      verdict: "best",
                      why: "$50 leaves $110 for a $182 pot. Also a normal shove.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Aces call. Tens and jacks had $25 or $50 for you and not $160.",
                    },
                  ],
                  explain:
                    "Two pots behind forgives nearly everything. This is the depth our game is at most of the time, and it's why the $25 habit doesn't seem to cost people anything.",
                },
                shift:
                  "Same hand, same customers. The flop size stopped mattering, because the turn shove tidies up after it.",
              },
              {
                id: "very-deep",
                changes: "depth",
                from: "start",
                say: "Late night. You've both got $1,200.",
                table: { spot: topPairDeep },
                question: {
                  id: "very-deep",
                  think: "choose",
                  concepts: ["deep", "value-target"],
                  kind: "act",
                  prompt: "14 pots behind, and you have ace-king.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "To check-raise? With one pair, for $1,160?",
                    },
                    {
                      id: "real",
                      act: "bet",
                      size: 0.67,
                      verdict: "best",
                      why: "Same $55, same customers. It just isn't a down payment on your stack any more.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "The tens don't have more money for you because they brought more money.",
                    },
                  ],
                  explain:
                    "Two or three ordinary bets from worse aces and stubborn pairs is still what ace-king's worth. If they raise you, that's not a worse ace.",
                },
                shift:
                  "Looks like a different game, and this hand makes the same first bet as at $400. What's gone is the plan to call a shove at the end of it.",
              },
            ],
            lesson:
              "Who bets if I don't? How much is behind? Which pile is this hand in? In that order, and most flops from the small blind sort themselves out.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Losing $40 properly",
          text: "Ace-king misses the flop two times in three, and from the small blind that usually costs the forty you put in. It's part of the price. People who can't stand losing the forty turn it into a hundred and forty.",
        },
      ],
    },
  ],
  takeaways: [
    "Does this person bet when I check? Yes: check, aces too. No: bet it myself.",
    "Two pots behind, any size gets it in. Four or five, big hands bet properly from the flop.",
    "A small stab gets called or raised. A big one gets believed.",
    "Ace-king that missed checks, and folds to real money. That's allowed.",
  ],
  drills: [
    {
      id: "big-stab",
      table: { spot: missedBig },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt: "You checked and the rec bets $52 into $82. What's that, mostly?",
          options: [
            {
              id: "queen",
              label: "A queen, or a pair that wants it over with",
              verdict: "best",
              why: "Big is a hand they want paid or protected.",
            },
            {
              id: "air",
              label: "Nothing: they saw weakness",
              verdict: "wrong",
              why: "Recs do bluff at checks, usually for less than this.",
            },
            {
              id: "set",
              label: "A set, nearly always",
              verdict: "wrong",
              why: "Some. There are many more queens than sets.",
            },
          ],
          explain: "Ace-queen, king-queen, queen-jack, and jacks and tens feeling protective.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "out-of-position"],
          kind: "act",
          prompt: "$52 to call. You've got ace-king.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "About 15% against that. You need 28%, and there's more to pay later.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Six outs, first to act, and when the ace comes you still won't know about queen-seven.",
            },
            {
              id: "raise",
              act: "raise",
              to: 150,
              verdict: "wrong",
              why: "You'd be asking a queen to fold to somebody who checked.",
            },
          ],
          explain:
            "If they'd bet $22 it would be a call. The number changed what they have, so it changed what you do.",
        },
      ],
    },
    {
      id: "aces-low-board",
      table: { spot: acesLow },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["check-raise", "commitment"],
          kind: "act",
          prompt:
            "You checked aces on seven-six-three and they bet $24. $106 in the middle, $336 behind them.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Keeps the junk in. It also gives fives, eights and nine-eight another card, and you don't act last on it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 95,
              verdict: "best",
              why: "Eights to queens call. If they do there's $272 in the middle and $265 behind: one bet left.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$360 at once. Tens would have paid it in two.",
            },
          ],
          explain:
            "You checked so they'd put money in, and they have. Now take over: many turns make this hand worse and the betting slower.",
        },
      ],
    },
    {
      id: "queens-ace-high",
      table: { spot: queensAceHigh },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value", "bluff-catcher"],
          kind: "act",
          prompt: "Queens, on an ace-high flop. You checked, they bet $56 into $82.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They called a re-raise with aces and now they're betting big on an ace. You win about 8% against that. Even if jacks and tens do it half the time, it's 17%, and you need 29%.",
            },
            { id: "call", act: "call", verdict: "wrong", why: "You have two outs and a feeling." },
            {
              id: "raise",
              act: "raise",
              to: 160,
              verdict: "wrong",
              why: "Which ace folds? You checked.",
            },
          ],
          explain:
            "For $20 you'd call: that's nines, tens and king-queen having a go. For $56 it's ace-queen telling you about ace-queen.",
        },
      ],
    },
    {
      id: "three-sizes",
      table: { spot: topPairTurn },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "turn-size",
          think: "choose",
          concepts: ["geometric", "value-target"],
          kind: "size",
          prompt:
            "You started small, $25, and got called. The turn's a five, $132 in the middle, $335 behind. You want the river to be a bet of about the pot or a bit less. How much now?",
          from: 0.2,
          to: 1.8,
          bands: [
            {
              upTo: 0.4,
              verdict: "wrong",
              why: "$40 leaves $295 into $212. They'll look at that river bet for a long time.",
            },
            {
              upTo: 0.8,
              verdict: "best",
              why: "Around $80 leaves $255 into $292. Aces call both.",
            },
            {
              upTo: 1.1,
              verdict: "fine",
              why: "Gets there easily. You lose some of the kings and tens that had one more call.",
            },
            {
              upTo: 1.8,
              verdict: "wrong",
              why: "Only the good aces are left, and you wanted the mediocre ones.",
            },
          ],
          explain:
            "This is the bill for the $25 flop: the turn has to be a proper bet or the river turns into a strange one. Start with $55 and you'd be choosing between comfortable numbers here.",
        },
      ],
    },
    {
      id: "nines-two-depths",
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "nines",
        title: "A set on ace-nine-deuce",
        start: {
          table: { spot: setOfNines },
          question: {
            id: "four-hundred",
            think: "choose",
            concepts: ["geometric", "slowplay"],
            kind: "act",
            prompt: "$400 stacks: $82 in the middle, $360 behind. An ordinary rec.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "If they have an ace they'll often bet it, and you can raise. If they have jacks you've lost a payment.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.31,
                verdict: "fine",
                why: "It gets there if the turn and river are both big.",
              },
              {
                id: "real",
                act: "bet",
                size: 0.73,
                verdict: "best",
                why: "$60. The same hands call, and it all fits without a strange river.",
              },
            ],
            explain:
              "4.4 pots, nothing out there to fear. All three get most of it. The proper bet gets a little more, because it doesn't need them to do anything except call.",
          },
        },
        twists: [
          {
            id: "twelve-hundred",
            changes: "depth",
            from: "start",
            say: "You've both got $1,200.",
            table: { spot: setOfNinesDeep },
            question: {
              id: "twelve-hundred",
              think: "choose",
              concepts: ["geometric", "deep"],
              kind: "act",
              prompt: "$82 in the middle, $1,160 behind.",
              hint: "Bet the pot three times and you've put in 13 pots. How many are there?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "A check-raise is an extra bet, and at 14 pots an extra bet is worth having. This rec only bets about two times in five, though.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.31,
                  verdict: "wrong",
                  why: "Now it costs you. Give each start the same two 60% bets afterwards, and $25 has $278 in by the river. $60 has about $450.",
                },
                {
                  id: "real",
                  act: "bet",
                  size: 0.73,
                  verdict: "best",
                  why: "$60, then about the pot, then as much as they'll stand.",
                },
              ],
              explain:
                "14 pots. Three pot-size bets only reach 13, so you're already behind schedule and a small start never catches up. A worse ace doesn't notice $60.",
            },
            shift:
              "The small bet went from slightly worse to much worse. Nothing about the hand or the person moved. There's more to collect, and each street has to carry its share.",
          },
          {
            id: "reg",
            changes: "player",
            from: "last",
            say: "$1,200 again. The button's a reg who hasn't let a check go by all night.",
            table: { spot: setOfNinesReg },
            question: {
              id: "reg",
              think: "choose",
              concepts: ["check-raise", "stab"],
              kind: "act",
              prompt: "Same nines, same flop.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "They bet, you raise, and there are four bets in the hand instead of three.",
                },
                {
                  id: "real",
                  act: "bet",
                  size: 0.73,
                  verdict: "fine",
                  why: "Close behind. It gets called by aces and lets everything else go.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.31,
                  verdict: "wrong",
                  why: "The worst of both: no raise, and no pot.",
                },
              ],
              explain:
                "When somebody bets for you, the check-raise finds the extra bet that deep stacks need. When they don't, you're waiting for a bus that isn't running.",
            },
            shift:
              "The arithmetic is the same 14 pots. You found a different way to add a bet, because this person supplies one.",
          },
        ],
        lesson:
          "How many pots are behind tells a monster how much it has to get done. The person tells it whether to ask or to wait.",
      },
    },
    {
      id: "short-kings",
      table: { spot: shortKings },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["station", "geometric"],
          kind: "act",
          prompt:
            "$1/$2, $200 each. You re-raised kings and a station called. $86 in the middle, $158 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Checking to be bet at, by a person who doesn't bet.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.55,
              verdict: "best",
              why: "$45, then $113 into $176 on the turn. Any ten, seven or pair comes along.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "fine",
              why: "Under two pots. Plenty of stations call it with a ten.",
            },
          ],
          explain: "Will it get bet? No. How much is behind? Under two pots. So: bet, bet, done.",
        },
      ],
    },
    {
      id: "jacks-nine-high",
      table: { spot: jacksWet },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "which-pile",
          think: "goal",
          concepts: ["overpair", "value-target"],
          kind: "choice",
          prompt: "You re-raised jacks and it's [9s 5s 2d]. Which pile are they in?",
          options: [
            {
              id: "money",
              label: "Wants money in, starting now",
              verdict: "best",
              why: "Tens, eights, nines and spades all call, and any ace, king or queen makes this a worse hand.",
            },
            {
              id: "showdown",
              label: "Wants a cheap showdown, like queens on an ace",
              verdict: "wrong",
              why: "Those queens had an ace over them. Nothing's over these.",
            },
            {
              id: "all-in",
              label: "Wants all $360 in, whatever comes",
              verdict: "wrong",
              why: "On a deuce, maybe. There are twelve cards bigger than a jack and eight more spades.",
            },
          ],
          explain:
            "Ahead of nearly everything that called you before the flop, and unlikely to look this good again.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["equity-denial", "out-of-position"],
          kind: "act",
          prompt: "$82 in the middle, $360 behind. An ordinary rec on the button.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "They bet about one time in three. The other two, ace-queen gets a free look at six cards you'd hate.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.31,
              verdict: "wrong",
              why: "$25 is what a spade draw would have asked for if you'd let it choose.",
            },
            {
              id: "real",
              act: "bet",
              size: 0.73,
              verdict: "best",
              why: "$60. Every smaller pair and every draw still calls, and the pot's ready for one more on a good turn.",
            },
          ],
          explain:
            "Does this person bet if you check? Not enough. So you do it. Sets aside, the hands that like this flop are smaller pairs and draws, and they pay today.",
        },
      ],
    },
    {
      id: "what-it-costs",
      tags: { level: 1, street: "flop" },
      questions: [
        {
          id: "plan",
          think: "goal",
          concepts: ["out-of-position", "showdown-value"],
          kind: "choice",
          prompt:
            "You re-raised to $40 with ace-king from the blind and missed. Over many of these, what's a good result?",
          options: [
            {
              id: "win",
              label: "Winning most of them with a good bluff",
              verdict: "wrong",
              why: "Recs called with pairs. They're not leaving most of the time.",
            },
            {
              id: "small",
              label: "Losing the $40 often, and rarely much more",
              verdict: "best",
              why: "The times you hit and get paid three streets cover it.",
            },
            {
              id: "never",
              label: "Not re-raising ace-king from there at all",
              verdict: "wrong",
              why: "Then you call and play it from the same bad seat with less in the middle and more people.",
            },
          ],
          explain:
            "Ace-king makes a pair by the flop one time in three. The other two are the running cost, and keeping them cheap is a skill.",
        },
      ],
    },
    {
      id: "nut-draw-and-a-stabber",
      table: { spot: nutDraw },
      tags: {
        level: 3,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "start",
          at: { street: "flop", acts: 0 },
          think: "predict",
          concepts: ["stab", "nut-draw"],
          kind: "choice",
          prompt:
            "Ace-five of clubs, re-raised from the small blind, and it's [Kc 8c 3d]. The button's a reg who hasn't let a check go by all night. Why check a hand you'd happily bet?",
          options: [
            {
              id: "hide",
              label: "To hide how strong the draw is",
              verdict: "wrong",
              why: "It's ace-high. There isn't much to hide yet.",
            },
            {
              id: "their-money",
              label: "They'll bet hands that would have folded to me",
              verdict: "best",
              why: "Queen-jack folds to your $25. It bets $40 at your check.",
            },
            {
              id: "free",
              label: "To see the turn for free",
              verdict: "wrong",
              why: "From this seat, with this person? They don't give those out.",
            },
          ],
          explain:
            "It isn't only aces and sets that check to people who bet. Everything does, and the draws get to raise.",
        },
        {
          id: "raise",
          think: "choose",
          concepts: ["check-raise", "semi-bluff", "nut-draw"],
          kind: "act",
          prompt: "They bet $40 into $82. $320 behind them.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 25% and you've got more than that against a king.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "The price is fine. You're first on the turn, though, and they'll bet again.",
            },
            {
              id: "raise",
              act: "raise",
              to: 130,
              verdict: "best",
              why: "Everything they were stabbing with goes, and when a king calls you've still got nine clubs and three aces.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$360 to win $122. The same hands fold to $130.",
            },
          ],
          explain:
            "$90 more than a call buys you all of their nothing. Against a rec who only bets kings here it's a call instead, because there'd be nobody to fold.",
        },
      ],
    },
  ],
};

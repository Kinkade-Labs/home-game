import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Ace-king, re-raised from the small blind, on a flop that hit. */
const topPair: Spot = {
  id: "depth.ak-sb-ace-high",
  blinds: [2, 5],
  stack: 1000,
  hero: "SB",
  cards: "As Kd",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 25, SB raise 100, BB fold, BTN call",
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
const topPairDeep = vary(topPair, { id: "depth.ak-sb-4000", stack: 4000 });
const missedSmall = vary(topPair, {
  id: "depth.ak-sb-small-stab",
  line: { flop: { cards: "Qh 7c 4d", acts: "SB check, BTN bet 55" } },
});
const missedBig = vary(topPair, {
  id: "depth.ak-sb-big-stab",
  line: { flop: { cards: "Qh 7c 4d", acts: "SB check, BTN bet 130" } },
});
const setOfNines = vary(topPair, { id: "depth.99-sb-1000", cards: "9s 9h" });
const setOfNinesDeep = vary(topPair, { id: "depth.99-sb-4000", stack: 4000, cards: "9s 9h" });
const queensAceHigh = vary(topPair, {
  id: "depth.qq-sb-ace-high",
  cards: "Qs Qd",
  line: { flop: { cards: "Ad 9c 2h", acts: "SB check, BTN bet 140" } },
});
const acesLow = vary(topPair, {
  id: "depth.aa-sb-low",
  cards: "As Ah",
  line: { flop: { cards: "7s 6d 3c", acts: "SB check, BTN bet 60" } },
});
const topPairTurn = vary(topPair, {
  id: "depth.ak-sb-turn",
  line: {
    flop: { cards: "Ad 9c 2h", acts: "SB bet 65, BTN call" },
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
    "Will they bet it if you check? Then how much is behind? Two questions cover most flops.",
  teaches: ["out-of-position"],
  steps: [
    {
      id: "whiff",
      title: "The most common bad flop in poker",
      table: { spot: missed },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, $1,000 each. The button raises to $25, you make it $100 from the small blind with [As Kd], they call. The flop is [Qh 7c 4d].\n\n$205 in the middle, $900 behind, and you're first. You will be in this spot a hundred times in your life, so it's worth having an answer ready.",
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
                why: "The standard answer. It works against people who fold flops. Most people who call $75 more before the flop don't fold sevens for $60.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "$155 into somebody with pairs and queens. You're hoping, for a hundred and fifty-five dollars.",
              },
            ],
            explain:
              "The automatic small bet isn't a disaster. But see what it buys you against a rec: every pair calls, ace-jack calls because why not, and nobody has told you anything. You're on the turn, first again, with ace-high and about $330 in the middle.",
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
          text: "On the button, that small bet was close to free money. From here it isn't, and the only thing that's changed is who acts next.",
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
          text: "Same hand, and you've checked. They put out $55, about a quarter of the pot.",
        },
        {
          kind: "question",
          question: {
            id: "small-stab",
            think: "choose",
            concepts: ["stab", "bet-sizing-tell", "pot-odds"],
            kind: "act",
            prompt: "$55 to call, $260 in the middle.",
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
                to: 200,
                verdict: "fine",
                why: "Tens and eights often fold, and you have six outs when they don't. A good play now and then against the right person.",
              },
            ],
            explain:
              "Ask what they'd bet $55 with. A rec with ace-queen doesn't bet a quarter of the pot, they want paid. This is eights, jack-ten, ace-jack.",
          },
        },
        {
          kind: "text",
          text: "And if they'd made it $130 instead? Then it's queens, mostly, with some jacks and tens looking after themselves. You'd have about 15% and need 28%. Fold, and lose the $100 you put in.\n\nThat last bit is hard, so say it plainly: **ace-king on queen-high, facing a real bet, is a fold.** It was a great hand before the flop. That's what the $100 was for.",
        },
      ],
    },
    {
      id: "two-questions",
      title: "Two questions for any flop",
      blocks: [
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "**Will this get bet if I check?** Wet and shifting, yes: pairs want protecting, draws want to look busy. So check, and check all of it, aces included. Dry and still, or a passive person: probably not.",
            },
            {
              think: "goal",
              text: "**If it won't get bet, how many pots are behind?** Four or five: three bets get everything in, so the hands that want that start now.",
            },
            {
              think: "predict",
              text: "Fifteen or more: three normal bets don't reach. The monsters need a raise in there somewhere, so they check and hope to use it.",
            },
            {
              think: "choose",
              text: "Everything in the middle checks either way: kings on an ace, sevens, ace-king that missed.",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "gets-bet",
            think: "read",
            concepts: ["stab", "dynamic", "static"],
            kind: "sort",
            prompt:
              "You re-raised from the small blind and check. Will an average rec on the button bet it for you?",
            buckets: [
              { id: "yes", label: "Usually bets" },
              { id: "no", label: "Usually checks" },
            ],
            items: [
              {
                id: "763",
                label: "[7s 6d 3c]",
                in: "yes",
                why: "Any pair feels like a hand that needs looking after.",
              },
              { id: "jt8", label: "[Jh Th 8c]", in: "yes" },
              {
                id: "a92",
                label: "[Ad 9c 2h]",
                in: "no",
                why: "If they don't have the ace they think you do.",
              },
              { id: "k72", label: "[Kc 7d 2s]", in: "no" },
              { id: "985", label: "[9s 8s 5d]", in: "yes" },
              { id: "aa4", label: "[Ac Ah 4d]", in: "no" },
            ],
            explain:
              "Boards where the next card matters make people act. Boards where nothing's going to happen make them tap the table. A maniac turns the whole second column into the first.",
          },
        },
      ],
    },
    {
      id: "ace-nine-deuce",
      title: "The one that sits still",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "Same hand, better flop. [Ad 9c 2h]. No draws, nothing to scare anybody, and a rec who'll check behind if you check, because you re-raised and there's an ace.\n\nIt won't get bet for you, and $900 is 4.4 pots.",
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
                size: 0.317,
                verdict: "best",
                why: "$65. Worse aces call, tens to queens call once, and it's the first step to $900.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.9,
                verdict: "wrong",
                why: "The ace-queens still call. The tens, jacks and queens are gone, and that's most of your customers.",
              },
            ],
            explain:
              "Worse aces, and pairs that hope you have kings. You're nearly 80% against what calls $65. Small keeps all of them, and small is enough.",
          },
        },
        {
          kind: "math",
          title: "Small still gets there",
          lines: [
            { say: "$65 called: the turn pot", sum: "205 + 2 * 65", is: 335, unit: "$" },
            {
              say: "$200 on the turn, called: the river pot",
              sum: "335 + 2 * 200",
              is: 735,
              unit: "$",
            },
            { say: "And you have left", sum: "900 - 65 - 200", is: 635, unit: "$" },
            { say: "As a share of the pot", sum: "635 / 735", is: 86, unit: "%" },
          ],
        },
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
                    why: "One in a while. More of them would rather not know.",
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
                      why: "There's a $205 pot and you've got six outs and ace-high. That's worth a look, at a small price.",
                    },
                    {
                      id: "nothing",
                      label: "Nothing at all, ever",
                      verdict: "wrong",
                      why: "You're ahead of a lot of what bets $55.",
                    },
                    {
                      id: "all",
                      label: "Whatever it takes, I re-raised",
                      verdict: "wrong",
                      why: "They were there. They called anyway.",
                    },
                  ],
                  explain:
                    "Dry and still, like the last one, and they'll often check behind too. The board didn't change type. It just stopped being yours to bet.",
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
                      why: "They'll bet it. With aces you raise, with ace-king you see how much.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.3,
                      verdict: "wrong",
                      why: "Eights and sevens call or raise, and you've got ace-high from the front.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Which pair folds? They called $75 more before the flop with it.",
                    },
                  ],
                  explain:
                    "Any pair here wants to bet: it's probably best and could be behind by the river. So check the lot. If they stab small, aces make it $220 or so. If they check behind, the ace or king you catch gets paid.",
                },
                shift:
                  "The first question changed its answer, so the second one never got asked. When they'll bet for you, how deep you are can wait.",
              },
              {
                id: "very-deep",
                changes: "depth",
                from: "start",
                say: "Ace-nine-deuce again. You both sat down with $4,000.",
                table: { spot: topPairDeep },
                question: {
                  id: "very-deep",
                  think: "choose",
                  concepts: ["deep", "value-target"],
                  kind: "act",
                  prompt: "19 pots behind, and you have ace-king.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "To check-raise? With one pair, for $3,900? Leave that to the sets.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.317,
                      verdict: "best",
                      why: "Same $65, same customers. It just isn't a down payment on your stack any more.",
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
                    "Two or three ordinary bets from worse aces and stubborn pairs is still what ace-king's worth. It's the *nines* that change: three normal bets can't move $3,900, so a set checks and hopes to raise.",
                },
                shift:
                  "Looks like a different game, and this hand plays the same first bet. What's gone is the plan to call a shove at the end of it.",
              },
            ],
            lesson:
              "Will it get bet? How much is behind? Which pile is this hand in? In that order, and most flops from the small blind sort themselves out.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Losing $100 properly",
          text: "Ace-king misses the flop two times in three, and from the small blind that usually costs the hundred you put in. It's part of the price. People who can't stand losing the hundred turn it into three hundred.",
        },
      ],
    },
  ],
  takeaways: [
    "Will they bet if I check? Yes: check everything, aces too.",
    "No, and there are four or five pots behind? Big hands bet small and get it in over three streets.",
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
          prompt: "You checked and the rec bets $130 into $205. What's that, mostly?",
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
          prompt: "$130 to call. You've got ace-king.",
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
              to: 380,
              verdict: "wrong",
              why: "You'd be asking a queen to fold to somebody who checked.",
            },
          ],
          explain:
            "If they'd bet $55 it would be a call. The number changed what they have, so it changed what you do.",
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
            "You checked aces on seven-six-three and they bet $60. $265 in the middle, $840 behind them.",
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
              to: 240,
              verdict: "best",
              why: "Eights to queens call. If they do there's $685 in the middle and $660 behind: one bet left.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$900 at once. Tens would have paid it in two.",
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
          prompt: "Queens, on an ace-high flop. You checked, they bet $140 into $205.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They called a re-raise with aces and now they're betting big on an ace. You win about 8% against that.",
            },
            { id: "call", act: "call", verdict: "wrong", why: "You have two outs and a feeling." },
            {
              id: "raise",
              act: "raise",
              to: 400,
              verdict: "wrong",
              why: "Which ace folds? You checked.",
            },
          ],
          explain:
            "For $50 you'd call: that's nines, tens and king-queen having a go. For $140 it's ace-queen telling you about ace-queen.",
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
            "Your $65 got called. The turn's a five, $335 in the middle, $835 behind. You want the river to be a bet of about the pot or a bit less. How much now?",
          from: 0.2,
          to: 1.8,
          bands: [
            {
              upTo: 0.4,
              verdict: "wrong",
              why: "$100 leaves $735 into $535. They'll look at that river bet for a long time.",
            },
            {
              upTo: 0.8,
              verdict: "best",
              why: "Around $200 leaves $635 into $735. Aces call both.",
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
            "Halfway between “too little left” and “too much now”. The pot was $205 three bets ago, and nothing you've done looks big.",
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
            id: "thousand",
            think: "choose",
            concepts: ["geometric", "slowplay"],
            kind: "act",
            prompt:
              "$1,000 stacks: $205 in the middle, $900 behind. The rec tends to check when checked to.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They check back, and now two bets have to do the work of three.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.317,
                verdict: "best",
                why: "Same as ace-king. Every ace pays and it all fits.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "You own the nines. The aces call; they were calling anyway, and the jacks leave.",
              },
            ],
            explain:
              "4.4 pots, nothing out there to fear and nobody to bet it for you. Start small, finish with everything.",
          },
        },
        twists: [
          {
            id: "four-thousand",
            changes: "depth",
            from: "start",
            say: "You both sat down with $4,000.",
            table: { spot: setOfNinesDeep },
            question: {
              id: "four-thousand",
              think: "choose",
              concepts: ["check-raise", "deep"],
              kind: "act",
              prompt: "$205 in the middle, $3,900 behind.",
              hint: "Bet the pot three times and you've put in 13 pots. How many are there?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "When an ace does bet, you raise, and there are four bets in the hand instead of three.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.317,
                  verdict: "fine",
                  why: "Never wrong to start. If they check back a lot, this is better. You'll finish with a couple of thousand unspent.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 2,
                  verdict: "wrong",
                  why: "$410 on a board where they need an ace. Mostly they don't have one.",
                },
              ],
              explain:
                "19 pots. Three pot-size bets only reach 13, so a hand that wants everything needs an extra raise somewhere. It costs you a street when they check behind. The deeper it is, the more that raise is worth.",
            },
            shift:
              "At $1,000 the check lost a bet you needed. At $4,000 the bet loses a raise you need. The set and the board are the same.",
          },
        ],
        lesson:
          "How many pots are behind tells the monsters whether they need help. The medium hands never needed to know.",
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
              why: "$47, then $111 into $180 on the turn. Any ten, seven or pair comes along.",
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
      id: "who-else",
      tags: { level: 2, street: "flop" },
      questions: [
        {
          id: "person",
          think: "read",
          concepts: ["stab", "exploit"],
          kind: "choice",
          prompt:
            "Ace-nine-deuce, you have ace-king from the small blind, four pots behind. Against which button do you **check**?",
          options: [
            {
              id: "station",
              label: "The station",
              verdict: "wrong",
              why: "They'd check back a set out of politeness.",
            },
            {
              id: "maniac",
              label: "The maniac",
              verdict: "best",
              why: "They'll bet the board nobody bets. Let them do it three times.",
            },
            {
              id: "rec",
              label: "The ordinary rec",
              verdict: "wrong",
              why: "That board makes them sit still. Bet.",
            },
            {
              id: "nit",
              label: "The nit",
              verdict: "wrong",
              why: "If a nit bets here you're not happy about it anyway. Bet small.",
            },
          ],
          explain:
            "“Dry boards don't get bet” is about most people. The first question is always about this one.",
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
            "You re-raised to $100 with ace-king from the blind and missed. Over many of these, what's a good result?",
          options: [
            {
              id: "win",
              label: "Winning most of them with a good bluff",
              verdict: "wrong",
              why: "Recs called with pairs. They're not leaving most of the time.",
            },
            {
              id: "small",
              label: "Losing the $100 often, and rarely much more",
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
      id: "low-pair-flops",
      table: { spot: low },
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
          id: "who-owns",
          think: "read",
          concepts: ["range-advantage", "range"],
          kind: "pick",
          prompt:
            "Seven-six-three. Which of these does a rec have after calling your re-raise, and like on this flop?",
          options: [
            { id: "88", label: "[8s 8d]", right: true },
            { id: "66", label: "[6h 6s]", right: true },
            { id: "99", label: "[9c 9d]", right: true },
            {
              id: "76",
              label: "[7d 6c]",
              right: false,
              why: "Offsuit seven-six for $75 more? A whale, maybe.",
            },
            { id: "kq", label: "[Ks Qs]", right: false, why: "They have it. They don't like it." },
          ],
          explain:
            "Lots of pairs that are proud of themselves. Proud pairs bet when you check, and that's the whole plan.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["stab", "dynamic"],
          kind: "act",
          prompt: "You're first with ace-king.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You've nothing to charge anybody for.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "You'd be betting into the hands that fit this flop, from the seat that hears about it last.",
            },
          ],
          explain: "Six outs and some ace-high value. See what they do and how much.",
        },
      ],
    },
  ],
};

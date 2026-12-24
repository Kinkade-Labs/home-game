import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";

const queens: Spot = {
  id: "depth.cp-queens-300",
  stack: 300,
  hero: "BTN",
  cards: "Qc Qh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 4d", acts: "BB check, BTN bet 15, BB raise 45" },
  },
};
const queens80 = vary(queens, { id: "depth.cp-queens-80", stack: 80 });
const queens1200 = vary(queens, { id: "depth.cp-queens-1200", stack: 1200 });

/** Ace-king on ace-eight-three, after two, three and four bets. */
const single: Spot = {
  id: "depth.cp-ak-single",
  stack: 400,
  hero: "BTN",
  cards: "As Ks",
  villains: { SB: { type: "rec" } },
  line: { pre: "BTN raise 10, SB call, BB fold", flop: { cards: "Ad 8c 3h", acts: "SB check" } },
};
const reraised: Spot = {
  ...single,
  id: "depth.cp-ak-reraised",
  line: {
    pre: "HJ raise 10, BTN raise 35, HJ call",
    flop: { cards: "Ad 8c 3h", acts: "HJ check" },
  },
  villains: { HJ: { type: "rec" } },
};
const fourBet: Spot = {
  ...single,
  id: "depth.cp-ak-four-bet",
  villains: { SB: { type: "reg" } },
  line: {
    pre: "BTN raise 10, SB raise 40, BB fold, BTN raise 95, SB call",
    flop: { cards: "Ad 8c 3h", acts: "SB check" },
  },
};

const threes: Spot = {
  id: "depth.cp-threes",
  stack: 240,
  hero: "BTN",
  cards: "3c 3h",
  villains: { HJ: { type: "rec", stack: 90 } },
  line: { pre: "UTG fold, HJ raise 12, CO fold" },
};

const straddle: Spot = {
  id: "depth.cp-straddle",
  stack: 400,
  hero: "CO",
  cards: "Kd Ks",
  villains: { UTG: { type: "whale" }, HJ: { type: "station", stack: 150 } },
  line: { pre: "UTG straddle, HJ call" },
};

const jacks: Spot = {
  id: "depth.cp-jacks",
  stack: 400,
  hero: "SB",
  cards: "Jh Jd",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, SB raise 40, BB fold, BTN call",
    flop: { cards: "Kc 7s 2h", acts: "SB check, BTN bet 20" },
  },
};

const aceNine: Spot = {
  id: "depth.cp-ace-nine",
  stack: 400,
  hero: "CO",
  cards: "Ad 9d",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bet kings once on an ace-high flop earlier, then checked them down.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 32, SB fold, BB fold, CO call",
    flop: { cards: "Ac Tc 5h", acts: "CO check, BTN bet 20, CO call" },
    turn: { card: "2s", acts: "CO check, BTN bet 70" },
  },
};

const kingsManiac: Spot = {
  id: "depth.cp-kings",
  hero: "SB",
  cards: "Kh Kd",
  villains: { CO: { type: "maniac" } },
  line: {
    pre: "CO raise 12, BTN fold, SB raise 40, BB fold, CO call",
    flop: { cards: "8c 6d 2s", acts: "" },
  },
};

const kingTen: Spot = {
  id: "depth.cp-king-ten",
  hero: "BTN",
  cards: "Ks Tc",
  stack: 250,
  villains: {
    SB: {
      type: "whale",
      stack: 75,
      notes: "“If I lose this I'm going home.” Has said it three times.",
    },
  },
  line: {
    pre: "BTN raise 10, SB call, BB fold",
    flop: { cards: "Kh 8h 5c", acts: "SB check, BTN bet 15, SB allin" },
  },
};

export const checkpoint: DrillItem[] = [
  {
    id: "queens-three-stacks",
    tags: {
      level: 3,
      players: ["rec"],
      street: "flop",
      depth: "short",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "queens",
      title: "Queens, raised on the flop",
      start: {
        table: { spot: queens80 },
        question: {
          id: "eighty",
          think: "choose",
          concepts: ["commitment", "overpair"],
          kind: "act",
          prompt:
            "$80 each to start. You bet $15 on jack-nine-four, they check-raise to $45, and that leaves them $25.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "At this depth they do it with king-jack and every big draw.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "The last $25 goes in next street. A spade or a ten might make you wish it had gone in now.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "best",
              why: "You win nearly 60% against what they shove at 40 blinds, and draws can't wait to find out.",
            },
          ],
          explain:
            "Most of the money's in already. An overpair is a long way up the list of hands people have here with $80.",
        },
      },
      twists: [
        {
          id: "three-hundred",
          changes: "depth",
          from: "start",
          say: "$300 each. They have $245 behind the raise.",
          table: { spot: queens },
          question: {
            id: "three-hundred",
            think: "choose",
            concepts: ["check-raise", "pot-odds"],
            kind: "act",
            prompt: "$30 to call, $81 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 27%. Against sets, two pair, draws and the odd ace-jack you've got 36%, and more if this rec raises any jack.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "The price is good, you have the button, and the next bet will tell you more than this one.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "$245 more. Weak jacks might fold and jack-nine won't.",
              },
            ],
            explain:
              "The one-pair hands have mostly gone from their raise, so it isn't a stack-off. They have enough draws that it isn't a fold.",
          },
          shift:
            "Your price is fine at both stacks. The hands that would pay you off for everything stayed home at the bigger one.",
        },
        {
          id: "twelve-hundred",
          changes: "depth",
          from: "start",
          say: "$1,200 each. $1,145 behind the raise.",
          table: { spot: queens1200 },
          question: {
            id: "twelve-hundred",
            think: "predict",
            concepts: ["deep", "reverse-implied-odds"],
            kind: "choice",
            prompt:
              "Suppose you call the $30, the turn's a deuce, and they bet $100 into $111. What now?",
            options: [
              {
                id: "fold",
                label: "Fold. One pair, and the big bet hasn't come yet",
                verdict: "best",
                why: "The $100 is a deposit on a much larger river. They've raised and bet, and it's a rec.",
              },
              {
                id: "call",
                label: "Call it down. Overpairs don't fold to one bet",
                verdict: "wrong",
                why: "It's never one bet at this depth. Add the $300 that's next.",
              },
              {
                id: "raise",
                label: "Raise to $300 and find out where you are",
                verdict: "wrong",
                why: "You'll find out for $300, and it'll be what you thought.",
              },
            ],
            explain:
              "Folding the flop is fine here too. If you peel for $30 it's to see a cheap card in position, and one real turn bet is where it ends.",
          },
          shift:
            "All in, call, get out by the turn. Three stacks, one pair of queens, and the board didn't move.",
        },
      ],
      lesson:
        "“Is an overpair good?” doesn't have an answer until somebody tells you what's behind.",
    },
  },
  {
    id: "ak-ordinary-pot",
    table: { spot: single },
    tags: {
      level: 1,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "bet",
        think: "choose",
        concepts: ["value-target", "single-raised-pot"],
        kind: "act",
        prompt: "One raise, one call. $22 in the middle and $390 behind. They check.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Worse aces and eights are ready to pay.",
          },
          {
            id: "tiny",
            act: "bet",
            size: 0.11,
            verdict: "wrong",
            why: "$2. They'll think you dropped it.",
          },
          {
            id: "good",
            act: "bet",
            size: 0.65,
            verdict: "best",
            why: "About $14. Any ace, any eight, and it starts a pot that's small for the stacks.",
          },
          {
            id: "huge",
            act: "bet",
            size: 2,
            verdict: "wrong",
            why: "Eights go, and the weak aces think about it.",
          },
        ],
        explain:
          "18 pots behind. You want two or three proper bets from worse aces, and you don't want $390 in the middle with one pair.",
      },
    ],
  },
  {
    id: "ak-reraised-pot",
    table: { spot: reraised },
    tags: {
      level: 2,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "3bet",
      multiway: false,
    },
    questions: [
      {
        id: "bet",
        think: "choose",
        concepts: ["3-bet-pot", "geometric"],
        kind: "act",
        prompt: "The same flop after a re-raise. $73 in the middle, $365 behind. They check.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "You need three bets to get $365 in, and that's one gone.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "$25. Everyone who's calling calls. You'll need to bet the turn harder.",
          },
          {
            id: "real",
            act: "bet",
            size: 0.67,
            verdict: "best",
            why: "$50. Aces call, tens and jacks sigh and call, and three ordinary bets get everything in.",
          },
          {
            id: "huge",
            act: "bet",
            size: 2,
            verdict: "wrong",
            why: "Only the aces are left, and they'd have paid you anyway.",
          },
        ],
        explain:
          "Five pots. Now you do want it all in: worse aces are a big part of what calls a re-raise, and strange two pairs aren't.",
      },
    ],
  },
  {
    id: "ak-four-bet-pot",
    table: { spot: fourBet },
    tags: {
      level: 2,
      players: ["reg"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "4bet",
      multiway: false,
    },
    questions: [
      {
        id: "bet",
        think: "choose",
        concepts: ["4-bet", "value-target"],
        kind: "act",
        prompt:
          "Once more, with four bets in before the flop. $192 in the middle, $305 behind. The reg checks.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Not far off. You miss a small call from queens.",
          },
          {
            id: "tiny",
            act: "bet",
            size: 0.11,
            verdict: "best",
            why: "$20. It's what jacks and queens can stand, and ace-queen isn't going anywhere.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.6,
            verdict: "fine",
            why: "$115 collects from ace-queen and ace-jack now, and loses 18 combos of pairs to do it. Better if this reg calls with a lot of aces.",
          },
        ],
        explain:
          "$14 into $22, $50 into $73, $20 into $192. Same two cards and the same flop. What's behind and who's still here did all of that.",
      },
    ],
  },
  {
    id: "threes",
    table: { spot: threes },
    tags: { level: 1, players: ["rec"], street: "pre" },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["set-mining", "effective-stack"],
        kind: "act",
        prompt: "You have $240 and a pair of threes. A rec with $90 makes it $12.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You flop a set one time in eight, and there's $78 to win when you do.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You counted your $240. Count theirs.",
          },
          {
            id: "raise",
            act: "raise",
            to: 90,
            verdict: "wrong",
            why: "Every hand that calls has you beaten or flipping.",
          },
        ],
        explain:
          "A small pair needs a big stack on the other side. Seven misses at $12 is $84, before you allow for the sets that don't get paid. Nothing clever here: fold and wait.",
      },
    ],
  },
  {
    id: "kings-straddle",
    table: { spot: straddle },
    tags: { level: 2, players: ["whale", "station"], street: "pre" },
    questions: [
      {
        id: "raise",
        think: "choose",
        concepts: ["straddle", "isolation"],
        kind: "act",
        prompt: "The whale straddles $4, the station calls. You have kings and $400.",
        options: [
          {
            id: "ten",
            act: "raise",
            to: 10,
            verdict: "wrong",
            why: "Two and a half blinds. Five people say thank you.",
          },
          {
            id: "twenty-five",
            act: "raise",
            to: 25,
            verdict: "best",
            why: "Five straddles and one for the caller.",
          },
          { id: "all-in", act: "allin", verdict: "wrong", why: "100 blinds to win $11." },
        ],
        explain: "Count in $4s. Bigger's fine with these two in the pot. Smaller isn't.",
      },
      {
        id: "plan",
        think: "predict",
        concepts: ["effective-stack", "spr"],
        kind: "choice",
        prompt:
          "Say they both call $25 and the flop's ten-high and dry. There's $78 in the middle. Who's all in soonest, and does it settle the hand?",
        options: [
          {
            id: "station-only",
            label: "The station, and the whale's a separate question",
            verdict: "best",
            why: "$125 behind for one of them, $375 for the other. You're happy with the first and careful with the second.",
          },
          {
            id: "both",
            label: "Both, it's a short-stack hand now",
            verdict: "wrong",
            why: "The whale has nearly five pots.",
          },
          {
            id: "neither",
            label: "Neither, I've got $375 to play with",
            verdict: "wrong",
            why: "So has one of them.",
          },
        ],
        explain:
          "Two opponents, two depths, in one pot. Kings on ten-high want the station's whole stack and two good bets from the whale.",
      },
    ],
  },
  {
    id: "jacks-from-the-blind",
    table: { spot: jacks },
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
        id: "read",
        think: "read",
        concepts: ["bet-sizing-tell"],
        kind: "choice",
        prompt:
          "You re-raised jacks, checked a king-high flop, and the rec bets $20 into $82. What's most of that?",
        options: [
          {
            id: "king",
            label: "Kings, being careful not to scare you",
            verdict: "wrong",
            why: "Recs with a king in an $82 pot aren't usually careful.",
          },
          {
            id: "smaller",
            label: "Smaller pairs and ace-high having a look",
            verdict: "best",
            why: "A bet that hopes.",
          },
          {
            id: "sets",
            label: "Sevens and deuces, trapping",
            verdict: "wrong",
            why: "Six combos at most, against dozens.",
          },
        ],
        explain: "Small, after a check, from somebody whose bets match their hands.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["showdown-value", "stab"],
        kind: "act",
        prompt: "$20 to call.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You're well ahead of small bets here and it's costing you a quarter of the pot.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "Keep the tens and ace-queens in. They might bet again, and if it's $80, that's a new conversation.",
          },
          {
            id: "raise",
            act: "raise",
            to: 72,
            verdict: "wrong",
            why: "It folds what you beat. Kings call.",
          },
        ],
        explain:
          "You checked to hear a number, and it was a small one. Jacks don't need to do anything about it except call.",
      },
    ],
  },
  {
    id: "ace-nine-turn",
    table: { spot: aceNine },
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
        id: "move",
        think: "choose",
        concepts: ["domination", "barrel"],
        kind: "act",
        prompt: "They re-raised you, bet $20 on ace-ten-five, and now it's $70 on the deuce.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "This rec stops with kings when there's an ace. So two bets is ace-king, ace-queen or better, and your ace is the wrong one.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "“I have an ace” was worth $20. The second bet asked which ace.",
          },
          {
            id: "raise",
            act: "raise",
            to: 190,
            verdict: "wrong",
            why: "They've got top pair too, and they're prouder of it.",
          },
        ],
        explain:
          "The flop call was good. It bought a look at whether they'd stop. They didn't. Against ace-king, ace-queen and better you win one time in 25. Throw in the big club draws and half their pairs of kings, and you're still under one in five. You need 28%, with a river bet to come. If you'd seen them fire *twice* with kings and queens, add all of those, and then it's a call.",
      },
    ],
  },
  {
    id: "kings-against-maniac",
    table: { spot: kingsManiac },
    tags: {
      level: 1,
      players: ["maniac"],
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
        concepts: ["slowplay", "commitment"],
        kind: "act",
        prompt: "$82 in the middle, $160 behind, first to act on eight-six-deuce.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "They've never met a check they didn't bet at.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.45,
            verdict: "fine",
            why: "Good against most people. Here it lets queen-ten off the hook.",
          },
          {
            id: "all-in",
            act: "allin",
            verdict: "wrong",
            why: "They'd have put this in for you with much worse.",
          },
        ],
        explain:
          "Two pots, so it's going in. You need to decide who does it, and there's a volunteer.",
      },
    ],
  },
  {
    id: "king-ten-shoved",
    table: { spot: kingTen },
    tags: {
      level: 2,
      players: ["whale"],
      street: "flop",
      depth: "short",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "price",
        think: "predict",
        concepts: ["pot-odds", "effective-stack"],
        kind: "number",
        prompt:
          "They had $75 to start. You bet $15 and they shove for $65 in all. $102 in the middle, $50 to you. What do you need?",
        answer: 33,
        within: 3,
        unit: "%",
        explain: "$50 for a $152 pot.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["commitment", "kicker"],
        kind: "act",
        prompt: "Top pair, and a ten to go with it.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "With $600 behind and the same action, yes. With $75 and their coat half on, it's worse kings, eights and hearts too.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You're around 45% against that, and you need a third.",
          },
        ],
        explain:
          "King-ten would hate this at 150 blinds. At 37 it's a normal call, against this person. A careful rec shoving the same $65 has you beat more often, and that one's close. Sometimes it's king-queen, and you say “nice hand”.",
      },
    ],
  },
  {
    id: "say-why",
    tags: { level: 2, street: "flop" },
    questions: [
      {
        id: "explain-it",
        think: "goal",
        concepts: ["deep", "effective-stack", "commitment"],
        kind: "say",
        prompt:
          "A friend asks: “You shoved top pair with $80 last week, and tonight you checked it back with $1,200. Which one was wrong?” What do you tell them?",
        model:
          "Neither. At $80 there's one bet left and worse pairs call it, so I want it in. At $1,200 the worse pairs still only pay one or two bets, and whoever puts in the rest has me beat. The hand's worth about the same money both times. It's just that once, that was their whole stack.",
        points: [
          "You said who calls at each stack, and with what",
          "You said top pair is worth a certain amount, whatever's behind",
          "You mentioned the bets still to come, or that there weren't any",
          "You didn't say “it depends” and stop there",
        ],
        explain:
          "If you can say this in your own words, you've got the module. The rest is remembering to look at the stacks before the cards.",
      },
    ],
  },
];

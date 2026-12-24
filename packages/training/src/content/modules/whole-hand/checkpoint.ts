/**
 * The end of the course: eighteen whole hands, every module in them somewhere, nothing said about
 * which. Most are played a street at a time; a few are asked at the last decision.
 */
import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";
import { stop } from "./spots";

const jacksLimp: Spot = {
  id: "whole-hand.final-jj-limp",
  stack: 300,
  hero: "HJ",
  cards: "Js Jd",
  villains: { UTG: { type: "nit", notes: "First limp of the night. They usually fold or raise." } },
  line: { pre: "UTG call, HJ raise 12, UTG raise 55" },
};

const aceKingHearts: Spot = {
  id: "whole-hand.final-ak-heart-river",
  hero: "HJ",
  cards: "Ad Ks",
  villains: {
    BB: { type: "nit", notes: "Called two raises since you sat down. This is one of them." },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kc Td 4h", acts: "BB check, HJ bet 14, BB call" },
    turn: { card: "7h", acts: "BB check, HJ bet 30, BB call" },
    river: { card: "Th", acts: "BB bet 70" },
  },
};

const nutHearts: Spot = {
  id: "whole-hand.final-at-hearts",
  stack: 250,
  hero: "BTN",
  cards: "Ah Th",
  villains: {
    CO: { type: "reg", notes: "Bets most flops after raising. Has checked a few turns." },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kh 8h 3c", acts: "CO bet 15, BTN call" },
    turn: { card: "2s", acts: "CO bet 40, BTN call" },
    river: { card: "Jd", acts: "CO bet 90" },
  },
};

const twoLimpers: Spot = {
  id: "whole-hand.final-kq-limpers",
  stack: 250,
  hero: "BTN",
  cards: "Ks Qd",
  villains: {
    UTG: { type: "station", notes: "Hasn't raised after the flop in three weeks of this game." },
    CO: { type: "rec", notes: "Limps, calls, folds the flop about half the time." },
  },
  line: {
    pre: "UTG call, CO call, BTN raise 16, SB fold, BB fold, UTG call, CO call",
    flop: { cards: "Kd 9c 5h", acts: "UTG check, CO check, BTN bet 25, UTG call, CO fold" },
    turn: { card: "9s", acts: "UTG check, BTN bet 60, UTG raise 170" },
  },
};

const fives: Spot = {
  id: "whole-hand.final-55-blind",
  stack: 400,
  hero: "BB",
  cards: "5s 5c",
  villains: {
    UTG: { type: "nit", notes: "Two raises tonight, both shown down: queens, and ace-king." },
  },
  line: {
    pre: "UTG raise 12, BB call",
    flop: { cards: "Kd 5d 2c", acts: "BB check, UTG bet 18, BB raise 60, UTG call" },
    turn: { card: "8s", acts: "BB bet 100, UTG call" },
    river: { card: "Jc", acts: "" },
  },
};

const queensJob: Spot = {
  id: "whole-hand.final-qq-hearts",
  stack: 300,
  hero: "HJ",
  cards: "Qs Qd",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets when checked to if they've got something. Rarely twice without a good hand.",
    },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "9h 8h 4c", acts: "HJ bet 20, BTN call" },
    turn: { card: "Jh", acts: "HJ check, BTN bet 45, HJ call" },
    river: { card: "2d", acts: "HJ check, BTN bet 120" },
  },
};

const sevenSix: Spot = {
  id: "whole-hand.final-76-turn-check",
  blinds: [2, 5],
  stack: 600,
  hero: "BB",
  cards: "7c 6c",
  villains: {
    HJ: {
      type: "reg",
      tendencies: ["gives-up-turns"],
      notes: "Bets flops on a timer. When they check a turn, they've usually meant it.",
    },
  },
  line: {
    pre: "HJ raise 20, BB call",
    flop: { cards: "Qh 8s 5d", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, HJ check" },
    river: { card: "3h", acts: "" },
  },
};

const tensReraised: Spot = {
  id: "whole-hand.final-tt-reraised",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ts Th",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Calls re-raises with anything they raised. Took a stab at a checked pot earlier and showed ace-high.",
    },
  },
  line: {
    pre: "CO raise 25, BTN raise 80, CO call",
    flop: { cards: "Kd 7c 2s", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "5h", acts: "CO check, BTN check" },
    river: { card: "9d", acts: "CO bet 90" },
  },
};

const kingsNit: Spot = {
  id: "whole-hand.final-kk-nit",
  stack: 250,
  hero: "CO",
  cards: "Kc Kd",
  villains: {
    BTN: { type: "nit", notes: "Folded jacks to a pot-sized bet an hour ago, with regret." },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jh 6d 2s", acts: "CO bet 14, BTN call" },
    turn: { card: "5c", acts: "CO bet 25, BTN call" },
    river: { card: "9s", acts: "" },
  },
};

const queensAce: Spot = {
  id: "whole-hand.final-qq-ace-high",
  stack: 300,
  hero: "BB",
  cards: "Qs Qc",
  villains: {
    CO: {
      type: "maniac",
      tendencies: ["barrels-too-much"],
      notes: "Fired three times into an ace earlier with king-jack, no pair.",
    },
  },
  line: {
    pre: "CO raise 12, BB raise 45, CO call",
    flop: { cards: "Ad 9c 4h", acts: "BB check, CO bet 45, BB call" },
    turn: { card: "6s", acts: "BB check, CO bet 100, BB call" },
    river: { card: "2d", acts: "BB check, CO allin" },
  },
};

const aceNine: Spot = {
  id: "whole-hand.final-a9-station",
  hero: "BTN",
  cards: "Ac 9c",
  villains: {
    BB: { type: "station", notes: "Called a river with ace-high on Friday. It was good, sadly." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 5s 3d", acts: "BB check, BTN bet 16, BB call" },
    turn: { card: "Kd", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "5d", acts: "BB check" },
  },
};

const shortStack: Spot = {
  id: "whole-hand.final-aj-short",
  hero: "BTN",
  cards: "Ad Js",
  villains: {
    HJ: { type: "rec", stack: 75, notes: "Down to their last $75 and limping everything." },
  },
  line: {
    pre: "HJ call, BTN raise 12, SB fold, BB fold, HJ call",
    flop: { cards: "Jc 8c 3d", acts: "HJ check, BTN bet 20, HJ call" },
    turn: { card: "5c", acts: "HJ check" },
  },
};

const aceQueenRaise: Spot = {
  id: "whole-hand.final-aq-flop-raise",
  hero: "CO",
  cards: "Ah Qs",
  villains: { BB: { type: "nit", notes: "Has been in five pots all night." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qd 7s 2c", acts: "BB check, CO bet 14, BB raise 50" },
  },
};
const aceQueenRaiseManiac = vary(aceQueenRaise, {
  id: "whole-hand.final-aq-flop-raise-maniac",
  villains: {
    BB: { type: "maniac", notes: "Has raised three flops in the last hour. One was a hand." },
  },
});

const eightSevenBlind: Spot = {
  id: "whole-hand.final-87-two-pair",
  stack: 300,
  hero: "BB",
  cards: "8c 7c",
  villains: {
    BTN: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes: "Raises most buttons. Bets most flops that get checked to them.",
    },
  },
  line: {
    pre: "BTN raise 8, BB call",
    flop: { cards: "8h 7d 2h", acts: "BB check, BTN bet 12, BB raise 45, BTN call" },
    turn: { card: "Ks", acts: "BB bet 70, BTN call" },
    river: { card: "3c", acts: "" },
  },
};

const limpedQueen: Spot = {
  id: "whole-hand.final-q8-limped",
  hero: "BB",
  cards: "Qd 8c",
  villains: {
    SB: { type: "nit", notes: "Completed for a dollar. Hasn't raised after the flop tonight." },
    UTG: { type: "rec", notes: "Limped. Limps." },
    CO: { type: "station", notes: "Limped too, and is already looking for the snacks." },
  },
  line: {
    pre: "UTG call, CO call, SB call, BB check",
    flop: { cards: "Qs Td 4h", acts: "SB check, BB bet 6, UTG call, CO fold, SB raise 24" },
  },
};

const smallFlush: Spot = {
  id: "whole-hand.final-87-flush-deep",
  blinds: [2, 5],
  stack: 1500,
  hero: "CO",
  cards: "8h 7h",
  villains: {
    BB: {
      type: "rec",
      notes: "Three hours, plenty of calls, one river raise. It was the best hand possible.",
    },
  },
  line: {
    pre: "CO raise 20, BB call",
    flop: { cards: "Kh 9h 4c", acts: "BB check, CO bet 30, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 80, BB call" },
    river: { card: "5s", acts: "BB check, CO bet 180, BB raise 650" },
  },
};

const jackTenReraised: Spot = {
  id: "whole-hand.final-jt-reraised",
  blinds: [2, 5],
  stack: 800,
  hero: "HJ",
  cards: "Jh Th",
  villains: {
    BTN: {
      type: "reg",
      notes:
        "Re-raises a fair bit from the button. Bets small on most flops, then slows down or doesn't.",
    },
  },
  line: {
    pre: "HJ raise 20, BTN raise 70, HJ call",
    flop: { cards: "Qh 8c 3d", acts: "HJ check, BTN bet 45, HJ call" },
    turn: { card: "2s", acts: "HJ check, BTN bet 160" },
  },
};
const jackTenChecked = vary(jackTenReraised, {
  id: "whole-hand.final-jt-turn-checked",
  line: { turn: { card: "2s", acts: "HJ check, BTN check" }, river: { card: "5c", acts: "" } },
});

const aceKingSqueeze: Spot = {
  id: "whole-hand.final-ak-squeeze",
  stack: 300,
  hero: "SB",
  cards: "Ah Kh",
  villains: {
    CO: { type: "rec", notes: "Raises a bit too often and folds when it gets serious." },
    BTN: { type: "whale", notes: "Hasn't folded before the flop since the snacks arrived." },
  },
  line: {
    pre: "CO raise 10, BTN call, SB raise 50, BB fold, CO fold, BTN call",
    flop: { cards: "Ks 9c 4d", acts: "SB bet 45, BTN call" },
    turn: { card: "7h", acts: "" },
  },
};

export const checkpoint: DrillItem[] = [
  {
    id: "kings-queen-and-limpers",
    tags: { level: 2, players: ["station", "rec"] },
    questions: [],
    whatIf: {
      id: "final-kq",
      title: "King-queen and two limpers",
      start: {
        table: stop(twoLimpers, "pre", 2),
        question: {
          id: "kq-pre",
          think: "choose",
          concepts: ["isolation", "limp"],
          kind: "act",
          prompt: "Two limps. $1/$2, $250 each. You're on the button.",
          options: [
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "Five people to a flop with a hand that likes one or two.",
            },
            {
              id: "small",
              act: "raise",
              to: 8,
              verdict: "fine",
              why: "A raise is right. This one buys you both limpers and probably a blind.",
            },
            {
              id: "raise",
              act: "raise",
              to: 16,
              verdict: "best",
              why: "Bigger with two limps in front. They both call too much, with hands you're beating.",
            },
          ],
          explain:
            "King-queen makes strong top pairs, you'll be last to act, and these are the two people you'd like to be playing against.",
        },
      },
      twists: [
        {
          id: "kq-flop",
          changes: "action",
          from: "last",
          say: "They both call. The flop's [Kd 9c 5h], and they both check.",
          table: stop(twoLimpers, "flop", 2),
          question: {
            id: "kq-flop",
            think: "choose",
            concepts: ["multiway", "value-target"],
            kind: "act",
            prompt: "$51 in the middle, $234 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Neither of them is going to bet a nine for you.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Worse kings, nines, fives and gutshots pay it, and there are two people to have one.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "With two of them in, somebody has a piece. You'd like the weak pieces to call.",
              },
            ],
            explain:
              "Top pair, good kicker, two callers by nature. Bet something a nine can stand.",
          },
          shift: "You raised to play against worse kings and nines. Here they are.",
        },
        {
          id: "kq-turn",
          changes: "action",
          from: "last",
          say: "The station calls $25, the other one folds. The turn's the [9s]. The station checks, you bet $60, and they make it $170.",
          table: { spot: twoLimpers },
          question: {
            id: "kq-turn",
            think: "choose",
            concepts: ["station", "paired-board"],
            kind: "act",
            prompt: "$110 more. $331 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Three weeks without a raise, and the nine just paired. You're good about one time in fourteen, and you need one in four.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "To beat what? They call with kings. They call with everything. This isn't that.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "They've got $39 left and three nines.",
              },
            ],
            explain:
              "They called the flop with every nine they had. The turn brought another one and they've stopped calling. It isn't a mystery.",
          },
          shift:
            "Your hand's the same. A person who only ever calls did something else, and that's worth more than anything on the board.",
        },
      ],
      lesson:
        "Raise the limps, bet for the worse pairs, believe the station. $101 lost with two good bets and a good fold in it.",
    },
  },
  {
    id: "jacks-and-a-limp",
    table: { spot: jacksLimp },
    tags: { level: 2, players: ["nit"], street: "pre" },
    questions: [
      {
        id: "jj-price",
        think: "predict",
        concepts: ["set-mining", "implied-odds"],
        kind: "number",
        prompt:
          "The nit limped, you made it $12 with jacks, and now it's $55. $70 in the middle and $43 to call. They'd have $245 left after that. If you flop a set and win their whole stack, how much do you win?",
        hint: "What's out there now, plus everything they've got left.",
        answer: 315,
        within: 10,
        unit: "$",
        explain:
          "$70 and $245. You flop a set about one time in eight and a half, so you'd need to win about $320 when it happens just to break even. That's assuming they pay it all, each time.",
      },
      {
        id: "jj-act",
        think: "choose",
        concepts: ["nit", "limp", "3-bet"],
        kind: "act",
        prompt: "So what do you do?",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "First limp all night, then a re-raise. It's aces or kings. Even the set doesn't pay for the call.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You'd be seeing a low flop and hoping it's ace-king. They'd have raised that.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "They'd call before you'd finished pushing it in.",
          },
        ],
        explain:
          "Pretty hand, finished hand. If a maniac had done this, jacks would be happy to play for all of it.",
      },
    ],
  },
  {
    id: "ace-ten-of-hearts",
    tags: {
      level: 2,
      players: ["reg"],
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-at",
      title: "Ace-ten of hearts",
      start: {
        table: stop(nutHearts, "flop", 1),
        question: {
          id: "at-flop",
          think: "choose",
          concepts: ["flush-draw", "pot-odds"],
          kind: "act",
          prompt: "The reg raised, you called on the button. They bet $15 into $23.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Nine cards make the best flush, and an ace might be good too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "A fair price, position, and the best version of this draw.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "fine",
              why: "This is somebody who can fold, and you've got plenty of help if they don't.",
            },
          ],
          explain:
            "Calling keeps their weaker bluffs in and costs you very little. Raising's reasonable too against this person. Folding isn't.",
        },
      },
      twists: [
        {
          id: "at-turn",
          changes: "action",
          from: "last",
          say: "You call. The turn's the [2s]. They bet $40 into $53.",
          table: stop(nutHearts, "turn", 1),
          question: {
            id: "at-turn",
            think: "choose",
            concepts: ["pot-odds", "implied-odds", "clean-out"],
            kind: "act",
            prompt: "$185 behind for each of you after this.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Flush cards alone come 20% of the time and the price is 30%. It's close enough that you're not giving much away.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Hearts, some aces, and a good chunk of $185 when a heart comes. That covers the gap.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "They've bet twice, and they had a turn to slow down on. Kings aren't folding for the rest.",
              },
            ],
            explain:
              "On the pot by itself, nine outs falls short. You need the money that comes later, and against somebody with a king, there is some.",
          },
          shift:
            "One card to come instead of two, so the same nine outs are worth half as much. What's in their stack is doing the work now.",
        },
        {
          id: "at-river",
          changes: "action",
          from: "last",
          say: "You call. The river's the [Jd]. They bet $90.",
          table: { spot: nutHearts },
          question: {
            id: "at-river",
            think: "choose",
            concepts: ["bluff-catcher", "reg"],
            kind: "act",
            prompt: "$90 into $133.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You missed. Ace-high beats a few bluffs, and three streets from this person isn't mostly bluffs.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You hold the hearts they'd be bluffing with.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$95 more on top of a bet they've already made. There's no fold in it.",
              },
            ],
            explain: "Nothing clever. Two fair calls, a brick and a fold.",
          },
          shift: "The draw was the reason to be here. It's gone, and nothing's come to replace it.",
        },
      ],
      lesson: "Two calls were right because of what could come. The last one had nothing coming.",
    },
  },
  {
    id: "fives-in-the-blind",
    tags: { level: 2, players: ["nit"] },
    questions: [],
    whatIf: {
      id: "final-55",
      title: "Pocket fives in the big blind",
      start: {
        table: stop(fives, "pre", 1),
        question: {
          id: "fives-pre",
          think: "choose",
          concepts: ["set-mining", "implied-odds", "nit"],
          kind: "act",
          prompt: "The nit raises to $12 under the gun and it folds round. You've both got $400.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You'll be out of position with a hand that mostly misses. With $100 stacks it'd be right.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "$10 for a shot at $400, from somebody whose big pairs don't fold.",
            },
            {
              id: "raise",
              act: "raise",
              to: 40,
              verdict: "wrong",
              why: "They raise under the gun with hands that like being raised.",
            },
          ],
          explain:
            "You'll miss seven times in eight and let it go. It's worth it because of how much is behind and what they've got.",
        },
      },
      twists: [
        {
          id: "fives-flop",
          changes: "action",
          from: "last",
          say: "You call. The flop's [Kd 5d 2c]. You check and they bet $18.",
          table: stop(fives, "flop", 2),
          question: {
            id: "fives-flop",
            think: "choose",
            concepts: ["check-raise", "set"],
            kind: "act",
            prompt: "$18 into $25. $370 behind them.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Keeps ace-queen in. It also leaves you $370 to get in over two streets from the front.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.7,
                verdict: "best",
                why: "Ace-king and aces call. That's who you came for, and you need to start now to get all of it.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Even a nit's aces stop to think about $388.",
              },
            ],
            explain:
              "Count the money. If you call, the pot's $61 and there's $370 behind. Raise and it's $145 with $328, which is two sensible bets.",
          },
          shift:
            "Before the flop you were hoping. Now the job's getting $400 in, and the nit's kings and aces are the reason you called.",
        },
        {
          id: "fives-turn",
          changes: "action",
          from: "last",
          say: "You make it $60 and they call. The turn's the [8s].",
          table: stop(fives, "turn", 0),
          question: {
            id: "fives-turn",
            think: "choose",
            concepts: ["spr", "barrel"],
            kind: "act",
            prompt: "$145 in the middle, $328 behind. You're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They've gone quiet since you raised. They'll check back and you'll be short a street.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Ace-king calls, aces call, diamonds pay too much. And it leaves $228 for the river.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Aces probably call. Ace-king and king-queen might find a fold for twice the pot.",
              },
            ],
            explain:
              "$100 now, about $230 into $345 later. Two bets they can talk themselves into.",
          },
          shift: "Nothing on the board. You're picking the size by what it leaves for the river.",
        },
        {
          id: "fives-river",
          changes: "action",
          from: "last",
          say: "They call. The river's the [Jc].",
          table: { spot: fives },
          question: {
            id: "fives-river",
            think: "choose",
            concepts: ["value-target", "commitment"],
            kind: "act",
            prompt: "$345 in the middle, $228 left.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They'll be relieved, and you'll win $228 less.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "fine",
                why: "Called for sure. So was most of what you left behind.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Two-thirds of the pot, against ace-king and aces, with $172 of theirs already in. This is the hand you waited for.",
              },
            ],
            explain:
              "Only kings and jacks beat you, five or six hands at the most, and they've got twenty-odd big kings and aces.",
          },
          shift:
            "The plan from the flop, finished. When it goes this well there's not much to think about.",
        },
      ],
      lesson:
        "Cheap in, raise early because of the stacks, then two bets their good hands could call.",
    },
  },
  {
    id: "queens-on-a-bad-turn",
    tags: {
      level: 3,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-qq-job",
      title: "Queens, first to act",
      start: {
        table: stop(queensJob, "flop", 0),
        question: {
          id: "qq-flop",
          think: "choose",
          concepts: ["overpair", "wet"],
          kind: "act",
          prompt: "A rec called your raise on the button. $27 in the middle, $288 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Nines, eights and hearts all want to pay you, or see a card for free.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "They'd call twice this.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Lots of worse hands, all calling, and half the deck might ruin it. Get paid now.",
            },
          ],
          explain:
            "An overpair on a board that moves. The best time to charge is before the next card.",
        },
      },
      twists: [
        {
          id: "qq-turn",
          changes: "action",
          from: "last",
          say: "They call $20. The turn's the [Jh]. You check, and they bet $45.",
          table: stop(queensJob, "turn", 2),
          question: {
            id: "qq-turn",
            think: "choose",
            concepts: ["scare-card", "bluff-catcher", "pot-odds"],
            kind: "act",
            prompt: "$45 into $67. You've got no heart.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Flushes, straights and two pair all got there. It isn't a bad fold. You're just getting a decent price against someone with jacks as well.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 29% and you've got around 40%. Jacks, a nine with a heart, pair and draw: they bet those too.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "You're beating their medium hands. The medium hands fold.",
              },
            ],
            explain:
              "An ugly card, and the hand's a different hand now. It was three bets of value. Now it catches, once.",
          },
          shift:
            "Queens went from charging draws to being beaten by some of them. The plan from the flop is over. The price makes one call right.",
        },
        {
          id: "qq-river",
          changes: "action",
          from: "last",
          say: "You call. The river's the [2d]. You check, and they bet $120.",
          table: { spot: queensJob },
          question: {
            id: "qq-river",
            think: "choose",
            concepts: ["rec", "bluff-catcher"],
            kind: "act",
            prompt: "$120 into $157.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "A jack bets the turn and checks the river. This is the second bet, and bigger.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You called once because medium hands were in there. They don't bet $120.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "You'd be bluffing into a flush with an overpair.",
              },
            ],
            explain:
              "Calling the turn didn't sign you up for the river. The deuce changed nothing on the board. The second bet took the jacks and nines out of their range, and those were why you called.",
          },
          shift:
            "Same board, near enough. Their range lost its middle, and your call was relying on the middle.",
        },
      ],
      lesson: "Bet, call, fold, and each one was right with the same two queens.",
    },
  },
  {
    id: "seven-six-and-a-check",
    tags: {
      level: 3,
      players: ["reg"],
      street: "flop",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-76",
      title: "Seven-six from the big blind",
      start: {
        table: stop(sevenSix, "flop", 2),
        question: {
          id: "76-flop",
          think: "choose",
          concepts: ["open-ender", "pot-odds"],
          kind: "act",
          prompt:
            "$2/$5. The reg raised, you called with seven-six of clubs, and they bet $15 into $42.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Eight outs at 21%. They're nearly giving it to you.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "A cheap look, with fours and nines to hit and a person who often stops on the turn.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "fine",
              why: "They bet this flop with everything, so plenty folds. You're first to act for the rest of it if they don't.",
            },
          ],
          explain:
            "A small bet from someone who bets most flops. The price is enough by itself, and there may be a second way to win.",
        },
      },
      twists: [
        {
          id: "76-river",
          changes: "action",
          from: "last",
          say: "You call. The turn's the [2c], and it goes check, check. The river's the [3h].",
          table: { spot: sevenSix },
          question: {
            id: "76-river",
            think: "choose",
            concepts: ["capped", "bluff", "probe"],
            kind: "act",
            prompt: "$72 in the middle. You're first, with seven-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Seven-high beats nothing. They've got ace-high and they'll gladly show it.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Ace-king, ace-jack, king-ten: well over half of what checks that turn has no pair, and it folds to $50.",
              },
              {
                id: "over",
                act: "bet",
                size: 2,
                verdict: "fine",
                why: "Gets the eights and nines as well. The big cards were folding for a third of that.",
              },
            ],
            explain:
              "A reg with a queen or better usually bets that turn. They checked, so most of it is ace-high and king-high, and a few small pairs. $50 needs to work 41% of the time.",
          },
          shift:
            "You came for a straight and it didn't come. They gave you the other reason by checking.",
        },
      ],
      lesson: "A good price on the flop, then the check on the turn told you who was unhappy.",
    },
  },
  {
    id: "tens-in-a-big-pot",
    tags: {
      level: 3,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "3bet",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-tt",
      title: "Tens in a re-raised pot",
      start: {
        table: stop(tensReraised, "flop", 1),
        question: {
          id: "tt-flop",
          think: "choose",
          concepts: ["3-bet-pot", "c-bet"],
          kind: "act",
          prompt:
            "$2/$5, $1,000 each. You re-raised with tens and they called. They check. $167 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Tens don't hate a free card. You do let ace-queen look for nothing.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "best",
              why: "You've got ace-king, kings and aces here, so a small bet takes it from a lot of ace-highs, and nines and eights pay.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Kings call $165. Nines don't.",
            },
          ],
          explain:
            "It's a board you're supposed to like, whatever you've got. Small does nearly all the work.",
        },
      },
      twists: [
        {
          id: "tt-turn",
          changes: "action",
          from: "last",
          say: "They call $50. The turn's the [5h], and they check.",
          table: stop(tensReraised, "turn", 1),
          question: {
            id: "tt-turn",
            think: "choose",
            concepts: ["showdown-value", "pot-control"],
            kind: "act",
            prompt: "$267 in the middle, $870 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Ahead of about seven in ten, and none of the other three are folding. See a river.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "$135 folds out ace-queen and eights. You were beating those.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "“Protecting” tens from ace-high, for $265, into the kings.",
              },
            ],
            explain:
              "Name the worse hands that call a real bet here. Nines, on a good day. It isn't enough, so take the free card.",
          },
          shift:
            "The flop bet could be made with anything. The second one has to be about tens, and tens would like to see this end.",
        },
        {
          id: "tt-river",
          changes: "action",
          from: "last",
          say: "The river's the [9d]. They bet $90.",
          table: { spot: tensReraised },
          question: {
            id: "tt-river",
            think: "choose",
            concepts: ["bluff-catcher", "stab", "pot-odds"],
            kind: "act",
            prompt: "$90 into $267.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You checked so you could get here. Now you're here, and it costs $90.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "One in five is all you need. Ace-high stabs at this, and they've shown you one.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Kings call. Ace-high doesn't.",
              },
            ],
            explain:
              "A king is a big part of it. So is ace-queen that thinks you've given up. At a third of the pot you can be wrong four times in five.",
          },
          shift:
            "Your check invited this. If you'd planned to fold to it, the check was the mistake.",
        },
      ],
      lesson:
        "Bet small because the board's yours, check because the hand's medium, call because the check asked for it.",
    },
  },
  {
    id: "kings-and-the-nit",
    tags: {
      level: 2,
      players: ["nit"],
      street: "flop",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-kk",
      title: "Kings, and a careful caller",
      start: {
        table: stop(kingsNit, "flop", 0),
        question: {
          id: "kk-flop",
          think: "choose",
          concepts: ["nit", "elastic"],
          kind: "act",
          prompt: "Kings. A nit called on the button. $23 in the middle, $240 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They check back tens and see the turn for nothing.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Jacks and pocket pairs call one of these.",
            },
            {
              id: "over",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "They fold jacks to that. You've heard about it.",
            },
          ],
          explain:
            "Jack-x, tens, nines, eights. All worse, and all willing to put in a reasonable amount.",
        },
      },
      twists: [
        {
          id: "kk-turn",
          changes: "action",
          from: "last",
          say: "They call $14. The turn's the [5c].",
          table: stop(kingsNit, "turn", 0),
          question: {
            id: "kk-turn",
            think: "choose",
            concepts: ["elastic", "value-target"],
            kind: "size",
            prompt: "$51 in the middle. Set the second bet.",
            from: 0.2,
            to: 1.5,
            bands: [
              { upTo: 0.34, verdict: "fine", why: "They all stay. There was a bit more in it." },
              {
                upTo: 0.65,
                verdict: "best",
                why: "A jack calls and so do tens. It's a number they can live with.",
              },
              {
                upTo: 0.9,
                verdict: "fine",
                why: "Jacks, mostly. The pocket pairs have started folding.",
              },
              {
                upTo: 1.5,
                verdict: "wrong",
                why: "They folded jacks to this exact bet an hour ago.",
              },
            ],
            explain:
              "Nearly half of what's left is tens, nines and eights. Those are the ones listening to the price, so $25 to $30 keeps everybody.",
          },
          shift:
            "The board didn't move. You just have to keep the bet at a size that second-best hands can say yes to.",
        },
        {
          id: "kk-river",
          changes: "action",
          from: "last",
          say: "They call $25. The river's the [9s].",
          table: { spot: kingsNit },
          question: {
            id: "kk-river",
            think: "choose",
            concepts: ["thin-value", "nit"],
            kind: "act",
            prompt: "$101 in the middle, $201 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Two streets from a nit is a good result. You're leaving a small one from ace-jack.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.35,
                verdict: "best",
                why: "Ace-jack and king-jack find $35. If they raise, you fold and thank them for the information.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.9,
                verdict: "wrong",
                why: "Now the jacks fold, and the sets are very pleased.",
              },
            ],
            explain:
              "Most of what's left is a jack, and a few sets. A small one gets paid by the jacks. A big one only gets paid by the sets.",
          },
          shift:
            "Tens and nines have dropped off, so there's one group left to charge. They set the price, and it's low.",
        },
      ],
      lesson:
        "Three bets from a nit, each one small enough to be called by worse. Against a station you'd have bet about twice as much on every street.",
    },
  },
  {
    id: "queens-under-an-ace",
    tags: {
      level: 3,
      players: ["maniac"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "3bet",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-qq-maniac",
      title: "Queens, and an ace on the flop",
      start: {
        table: stop(queensAce, "flop", 0),
        question: {
          id: "qa-flop",
          think: "choose",
          concepts: ["giving-rope", "maniac"],
          kind: "act",
          prompt:
            "You re-raised the maniac to $45 and they called. $91 in the middle, $255 behind. You're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They'll bet nearly everything for you. If you bet, you hear from the aces and lose the rest.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Gets a call from nines and stray pairs. It also gets raised by someone who doesn't need a reason.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "wrong",
              why: "Only an ace is glad to see that.",
            },
          ],
          explain:
            "An ace came. They do have some. They also have every king-jack they'd have called with, and those bet if you let them.",
        },
      },
      twists: [
        {
          id: "qa-turn",
          changes: "action",
          from: "last",
          say: "They bet $45 and you call. The turn's the [6s]. You check, they bet $100.",
          table: stop(queensAce, "turn", 2),
          question: {
            id: "qa-turn",
            think: "choose",
            concepts: ["maniac", "commitment"],
            kind: "act",
            prompt: "$100 into $181. You'd have $110 left.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "This is when it feels real, and it's what they rely on. Nearly half the time you're in front.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 26%. And decide now that you're calling the last $110 as well.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Same money, except the bluffs get to fold.",
              },
            ],
            explain:
              "They've done this with king-jack and you've seen it. Call this one knowing what the river will cost.",
          },
          shift:
            "There are more aces in it than on the flop, because aces keep betting and some junk gives up. There's still plenty of junk.",
        },
        {
          id: "qa-river",
          changes: "action",
          from: "last",
          say: "The river's the [2d]. You check, and in it goes: $110.",
          table: { spot: queensAce },
          question: {
            id: "qa-river",
            think: "choose",
            concepts: ["pot-odds", "bluff-catcher", "commitment"],
            kind: "act",
            prompt: "$110 to call. $491 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 18%. Folding here means the turn call was for nothing.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You'll lose this more often than you win it. At this price that's fine, by a long way.",
              },
            ],
            explain:
              "About one time in three they've got nothing, and you need less than one in five. When an ace turns over, that isn't a bad call. That's the other two.",
          },
          shift: "Your chances went down a bit each street. The price went down faster.",
        },
      ],
      lesson:
        "Check, call, call, call. Against anyone else at the table you'd have folded the turn, with the same queens.",
    },
  },
  {
    id: "ace-nine-and-a-believer",
    tags: {
      level: 2,
      players: ["station"],
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-a9",
      title: "Ace-nine of clubs",
      start: {
        table: stop(aceNine, "flop", 1),
        question: {
          id: "a9-flop",
          think: "choose",
          concepts: ["station", "inelastic"],
          kind: "act",
          prompt: "Top pair, top kicker. They check. $21 in the middle.",
          options: [
            { id: "check", act: "check", verdict: "wrong", why: "They came to call." },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called, along with everything that would've called more.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "Any pair, any gutshot, some ace-highs. Seventeen dollars is the same to them as seven.",
            },
          ],
          explain: "They keep any pair and most hopes. Charge them.",
        },
      },
      twists: [
        {
          id: "a9-turn",
          changes: "action",
          from: "last",
          say: "They call $16. The turn's the [Kd], and they check.",
          table: stop(aceNine, "turn", 1),
          question: {
            id: "a9-turn",
            think: "choose",
            concepts: ["scare-card", "value-target"],
            kind: "act",
            prompt: "$53 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Careful. A bit too careful, for a card that mostly missed them.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "Nines, fives, threes, small pairs and draws all call again. That's a lot more than the kings.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "A pair of threes does have a limit, and it's under $80.",
              },
            ],
            explain:
              "You're ahead of more than four hands in five. The king scares you more than it helped them.",
          },
          shift:
            "You've got second pair now instead of top pair. What they call with is nearly the same.",
        },
        {
          id: "a9-river",
          changes: "action",
          from: "last",
          say: "They call $30. The river's the [5d]. They check.",
          table: { spot: aceNine },
          question: {
            id: "a9-river",
            think: "choose",
            concepts: ["thin-value", "showdown-value"],
            kind: "act",
            prompt: "$113 in the middle, $144 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "The fives have three, the diamonds got there, and the kings are still here. Your call list is no better than even now.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Nines and pocket pairs still pay. So does everything that beats you. It's about level.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "Three big streets from second pair, on the card that helped them most.",
              },
            ],
            explain:
              "You're still winning this most of the time, because plenty of what they've got missed. It just won't be calling. Two good streets, then turn it over.",
          },
          shift:
            "The king looked bad and wasn't. The five looks like nothing and it's the worst card so far, because fives were calling.",
        },
      ],
      lesson: "Even a station's river isn't an automatic bet. Who's calling, and are they worse?",
    },
  },
  {
    id: "seventy-five-dollars",
    tags: {
      level: 2,
      players: ["rec"],
      street: "flop",
      depth: "short",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-short",
      title: "Somebody with $75",
      start: {
        table: stop(shortStack, "flop", 1),
        question: {
          id: "short-flop",
          think: "choose",
          concepts: ["spr", "commitment"],
          kind: "act",
          prompt:
            "They limped with $75, called your raise to $12, and check. $27 in the middle, $63 left in front of them.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "There are two bets to be made here and you've skipped one.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Eights, jacks, clubs and hopes all call $20, and the rest goes in on the turn.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Not silly: you're playing for it all. Some eights would call $20 and not $63.",
            },
          ],
          explain:
            "Top pair with $63 behind is a hand you play for everything. You're only choosing how to make it easy for them.",
        },
      },
      twists: [
        {
          id: "short-turn",
          changes: "action",
          from: "last",
          say: "They call. The turn's the [5c], a third club. They check.",
          table: { spot: shortStack },
          question: {
            id: "short-turn",
            think: "choose",
            concepts: ["commitment", "scare-card"],
            kind: "act",
            prompt: "$67 in the middle, and they've got $43.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You can't fold for $43 on the river anyway, and you'd be letting eights and single clubs off.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.4,
                verdict: "wrong",
                why: "It leaves $16. Nobody's ever known what to do with $16.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Worse pairs and one-club hands call this at $43. Flushes do too. There are a lot fewer of those.",
              },
            ],
            explain:
              "Flushes are something like one hand in ten. With $300 behind, that club would slow you down. With $43 it's a shrug.",
          },
          shift:
            "A card that would change the plan with deep stacks doesn't change this one. There's no river to be careful for.",
        },
      ],
      lesson:
        "Two bets, top pair, done. Short stacks take most of the later decisions away, so the early ones are simple.",
    },
  },
  {
    id: "ace-queen-gets-raised",
    tags: {
      level: 2,
      players: ["nit"],
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-aq",
      title: "Ace-queen, and a raise",
      start: {
        table: stop(aceQueenRaise, "flop", 1),
        question: {
          id: "aq-flop",
          think: "choose",
          concepts: ["value-target", "nit"],
          kind: "act",
          prompt: "Top pair, top kicker, dry board. The nit checks. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "King-queen and tens would pay you once.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Worse queens and pocket pairs. There aren't many, and they'll call this.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.3,
              verdict: "wrong",
              why: "Tens and nines go straight away.",
            },
          ],
          explain: "A plain value bet.",
        },
      },
      twists: [
        {
          id: "aq-raised",
          changes: "action",
          from: "last",
          say: "You bet $14. The nit raises to $50.",
          table: { spot: aceQueenRaise },
          question: {
            id: "aq-raised",
            think: "choose",
            concepts: ["nit", "set"],
            kind: "act",
            prompt: "$36 more. $85 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "On queen-seven-deuce that's sevens or deuces. There's no draw for it to be. King-queen calls.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You need 30% now, and there's more to come on the turn. You're looking at about 15%.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "It would be a kind thing to do.",
              },
            ],
            explain:
              "Top pair, top kicker, folding to one raise. It feels weak. Five pots all night, and this is what they chose to raise.",
          },
          shift:
            "Everything you were betting for just calls. So the raise is the part of their range you weren't thinking about.",
        },
        {
          id: "aq-maniac",
          changes: "player",
          from: "last",
          say: "Same raise. Now it's somebody who's raised three flops in the last hour, and had it once.",
          table: { spot: aceQueenRaiseManiac },
          question: {
            id: "aq-maniac",
            think: "choose",
            concepts: ["maniac", "giving-rope"],
            kind: "act",
            prompt: "$36 more.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "They'd do this with seven-six, queen-four and king-three. You've got the best top pair there is.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're ahead about seven times in eight. Let them have the turn and the river too.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Worse queens call. The nonsense folds, and most of it's nonsense.",
              },
            ],
            explain:
              "Same bet, same board, same cards. One of them needs a set to do this and the other needs a pulse.",
          },
          shift:
            "Only the person changed. The raise went from “nearly always sets” to “nearly anything”, so you went from fold to happy.",
        },
      ],
      lesson: "A raise doesn't mean anything until you say who made it.",
    },
  },
  {
    id: "eight-seven-from-the-front",
    tags: {
      level: 2,
      players: ["reg"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-87",
      title: "Two pair, out of position",
      start: {
        table: stop(eightSevenBlind, "flop", 0),
        question: {
          id: "87-lead",
          think: "choose",
          concepts: ["check-raise", "out-of-position"],
          kind: "act",
          prompt:
            "The reg raised the button and you called with [8c 7c]. You've flopped two pair. $17 in the middle, and you're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They bet most flops that get checked to them. Take that bet first.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.6,
              verdict: "fine",
              why: "Gets money in on a board that'll change. It loses the bets they'd have made with nothing.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "Folds the junk you wanted to hear from.",
            },
          ],
          explain:
            "Somebody who bets when you check is a good reason to check. Just don't stop there.",
        },
      },
      twists: [
        {
          id: "87-raise",
          changes: "action",
          from: "last",
          say: "You check and they bet $12.",
          table: stop(eightSevenBlind, "flop", 2),
          question: {
            id: "87-raise",
            think: "choose",
            concepts: ["check-raise", "wet"],
            kind: "act",
            prompt: "$12 into $17. $280 behind.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Hearts, nines, tens, sixes: half the deck makes this harder. And you're first again on the turn.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "best",
                why: "Overpairs, eights and draws all pay. It's wet, you're out of position, and the hand's as good as it'll get.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$292 into $29. Overpairs might even fold.",
              },
            ],
            explain:
              "Check, then raise. You got a bet from their whole range and now you're charging the part that's any good.",
          },
          shift:
            "You've had what you wanted from the check. Now it's a value hand on a board that won't stay still.",
        },
        {
          id: "87-turn",
          changes: "action",
          from: "last",
          say: "You make it $45 and they call. The turn's the [Ks].",
          table: stop(eightSevenBlind, "turn", 0),
          question: {
            id: "87-turn",
            think: "choose",
            concepts: ["barrel", "value-target"],
            kind: "act",
            prompt: "$107 in the middle, $247 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They'll take the free card with every draw they've got.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "Nines and tens, hearts, eights, and now some kings. All behind, nearly all calling.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Draws have to pay full price. A few overpairs and eights get away.",
              },
            ],
            explain:
              "The king doesn't beat you. King-eight does, and there aren't many. Everyone else owes you $70.",
          },
          shift:
            "Overcard, same story. You're ahead of about nine in ten and a lot of them are drawing.",
        },
        {
          id: "87-river",
          changes: "action",
          from: "last",
          say: "They call. The river's the [3c].",
          table: { spot: eightSevenBlind },
          question: {
            id: "87-river",
            think: "choose",
            concepts: ["value-target", "commitment"],
            kind: "act",
            prompt: "$247 in the middle, $177 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "A reg with tens checks behind and says “good hand”.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "fine",
                why: "Paid by nearly everybody. You've got $115 left that wanted to come too.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Every draw missed, which is exactly what makes tens and kings look you up.",
              },
            ],
            explain:
              "From where they're sitting you check-raised a wet board and bet twice, and nothing came in. They'll wonder. Let them.",
          },
          shift: "The draws can't pay now, but they're the reason the pairs will.",
        },
      ],
      lesson:
        "Check to get a bet, raise to get paid, keep going. Being first was only a problem if you'd let the turn come cheaply.",
    },
  },
  {
    id: "queen-eight-for-free",
    tags: {
      level: 1,
      players: ["nit", "rec", "station"],
      street: "flop",
      depth: "normal",
      position: "middle",
      pot: "limped",
      multiway: true,
    },
    questions: [],
    whatIf: {
      id: "final-q8",
      title: "A free look at the flop",
      start: {
        table: stop(limpedQueen, "flop", 1),
        question: {
          id: "q8-flop",
          think: "choose",
          concepts: ["multiway", "kicker"],
          kind: "act",
          prompt:
            "Three limps, and you checked queen-eight in the big blind. Four of you see [Qs Td 4h]. The small blind checks. $8 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Nobody'd blame you. Jack-nine gets a free look.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Tens, fours and straight draws will pay $6. It's a small pot, so it's a small bet.",
            },
            {
              id: "big",
              act: "bet",
              size: 3,
              verdict: "wrong",
              why: "You've got an eight for a kicker and three people to get through.",
            },
          ],
          explain: "Top pair in a limped pot is worth a small bet. It isn't worth falling in love.",
        },
      },
      twists: [
        {
          id: "q8-raised",
          changes: "action",
          from: "last",
          say: "You bet $6. One call, one fold, and now the small blind, who checked, makes it $24.",
          table: { spot: limpedQueen },
          question: {
            id: "q8-raised",
            think: "choose",
            concepts: ["nit", "check-raise", "multiway"],
            kind: "act",
            prompt: "$18 more, $44 in the middle, and somebody still to act behind you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "A nit check-raising into two people. Queen-ten, fours, a better queen. You've put in $8 altogether.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "It's $18 now, and two more bets later, with the worst queen going.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "To find out where you're at? You're behind.",
              },
            ],
            explain:
              "Ten seconds, no drama. The best thing about a hand you got for free is that you can give it back.",
          },
          shift:
            "Nobody had claimed the pot. Then the tightest person in it did, with two of you still in.",
        },
      ],
      lesson: "Not every hand goes to the river. Most of the good ones don't.",
    },
  },
  {
    id: "small-flush-big-raise",
    table: { spot: smallFlush },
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
        id: "flush-read",
        think: "read",
        concepts: ["range", "rec", "reverse-implied-odds"],
        kind: "sort",
        prompt:
          "$2/$5, $1,500 deep. You made a flush on the turn and bet $180 on the river. They've made it $650. What do these hands do when you bet $180?",
        buckets: [
          { id: "raise", label: "Makes it $650" },
          { id: "call", label: "Calls" },
          { id: "fold", label: "Folds" },
        ],
        items: [
          {
            id: "nut",
            label: "Flushes with the ace of hearts",
            hands: "AhQh, AhJh, AhTh, Ah6h, Ah5h, Ah4h, Ah3h",
            in: "raise",
          },
          {
            id: "big",
            label: "Queen-high and jack-high flushes",
            hands: "QhJh, QhTh, JhTh",
            in: ["raise", "call"],
            why: "Some raise, some just call and hope. All of them beat you.",
          },
          { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "call" },
          { id: "nines", label: "A-9, T-9", hands: "A9, T9", in: ["call", "fold"] },
          {
            id: "small",
            label: "Small flushes, like [6h 5h]",
            hands: "6h5h, 5h3h, 6h4h",
            in: "call",
            why: "They've got what you've got, and they aren't raising it either.",
          },
        ],
        explain:
          "The hands you beat are all in the calling pile. Go down the raising pile and look for one that's worse than an eight-high flush.",
      },
      {
        id: "flush-act",
        think: "choose",
        concepts: ["pot-odds", "deep", "rec"],
        kind: "act",
        prompt: "$470 more to call, $1,092 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "The price asks for 30% and you've got well under 20%. It's a flush, and it's the wrong flush.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "It's only 22 hands that beat you. It's also only about 22 hands that raise.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "You'd be folding out their bluffs, if they had any, and paying the rest.",
          },
        ],
        explain:
          "With $200 stacks this money's in long ago and you don't mind. With $1,500, ask what they'd put $650 in with. One river raise in three hours, and it was the best hand there was.",
      },
      {
        id: "flush-line",
        think: "choose",
        concepts: ["line", "read"],
        kind: "say",
        prompt: "One line for the notebook, whichever way you went.",
        model:
          "Thought: they call $180 with kings, two pair and small flushes, and raise only bigger flushes. Trying to: get paid by the kings. Good bet, and I fold to the raise. Want to know: do they ever raise a river without the best hand?",
        points: [
          "What calls $180 and what raises it, as two different lists",
          "What your bet was for",
          "Whether the bet was good, kept apart from how it ended",
          "Something to watch them for",
        ],
        explain: "The river bet was right. Being raised doesn't change that.",
      },
    ],
  },
  {
    id: "jack-ten-in-a-big-pot",
    tags: {
      level: 3,
      players: ["reg"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "3bet",
      multiway: false,
    },
    questions: [],
    whatIf: {
      id: "final-jt",
      title: "Jack-ten of hearts, re-raised",
      start: {
        table: stop(jackTenReraised, "flop", 2),
        question: {
          id: "jt-flop",
          think: "choose",
          concepts: ["3-bet-pot", "gutshot", "backdoor"],
          kind: "act",
          prompt:
            "$2/$5, $800 each. The reg re-raised to $70 and you called. You check, they bet $45 into $147.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Jack-high, first to act. You won't lose sleep. But they bet this flop with nearly everything, and it's 19%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Four nines, a heart draw that could turn up, and jacks and tens that sometimes win. For $45 that's enough.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "fine",
              why: "Folds ace-king and the rest of their air. It costs about $290 when they've got aces.",
            },
          ],
          explain:
            "A small bet that says very little, at a very good price. Take one card and see what they do next. The **next** bet's the one that means something.",
        },
      },
      twists: [
        {
          id: "jt-turn",
          changes: "action",
          from: "last",
          say: "You call. The turn's the [2s]. You check and they bet $160.",
          table: { spot: jackTenReraised },
          question: {
            id: "jt-turn",
            think: "choose",
            concepts: ["pot-odds", "gutshot"],
            kind: "act",
            prompt: "$160 into $237.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Four outs, 9%, for a price of 29%. The hearts didn't come and they've bet twice.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Even if they paid you their whole stack when you hit, it doesn't add up.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "Queens and better make up most of the second bet. They're not folding for the rest.",
              },
            ],
            explain:
              "Loose on the flop, honest on the turn. You paid $45 to find out whether they'd bet again.",
          },
          shift:
            "The price went from 19% to 29%, and their hands got stronger while yours got a card closer to nothing.",
        },
        {
          id: "jt-checked",
          changes: "action",
          from: "start",
          say: "Or: you call the flop, and the turn's checked through. The river's the [5c].",
          table: { spot: jackTenChecked },
          question: {
            id: "jt-checked",
            think: "choose",
            concepts: ["bluff", "capped", "probe"],
            kind: "act",
            prompt: "$237 in the middle. You're first, with jack-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Ace-king wins this for free if you let it.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "Ace-king and ace-jack are close to half of what checks that turn. They don't call $155, and neither do most tens.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$685 to fold out hands that were leaving for $155.",
              },
            ],
            explain:
              "With a queen or better they bet that turn. They checked, so it's mostly big cards that missed, and a few pairs like tens. Needs about 40%, and you've got more than that.",
          },
          shift:
            "Same hand with the same miss. The turn bet told you to go. The turn check told you to stay and take it.",
        },
      ],
      lesson: "One cheap call, then let their next move decide it for you.",
    },
  },
  {
    id: "ace-king-and-the-whale",
    tags: { level: 2, players: ["rec", "whale"] },
    questions: [],
    whatIf: {
      id: "final-ak",
      title: "Ace-king in the small blind",
      start: {
        table: stop(aceKingSqueeze, "pre", 2),
        question: {
          id: "ak-pre",
          think: "choose",
          concepts: ["squeeze", "whale"],
          kind: "act",
          prompt:
            "$1/$2, $300 each. A raise to $10 and a call from the whale. You're in the small blind with [Ah Kh].",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Four ways, first to act, with a hand that was best.",
            },
            {
              id: "small",
              act: "raise",
              to: 25,
              verdict: "fine",
              why: "Right idea. They'll all call that, and you'd rather have one of them.",
            },
            {
              id: "big",
              act: "raise",
              to: 50,
              verdict: "best",
              why: "Big, because you're out of position and there's a caller. The raiser may fold. The whale won't, and that's the pot you want.",
            },
          ],
          explain:
            "Worse hands call, and one person in particular. Make them pay for it now, while you're a big favourite.",
        },
      },
      twists: [
        {
          id: "ak-flop",
          changes: "action",
          from: "last",
          say: "The raiser folds and the whale calls. The flop's [Ks 9c 4d].",
          table: stop(aceKingSqueeze, "flop", 0),
          question: {
            id: "ak-flop",
            think: "choose",
            concepts: ["spr", "value-target", "whale"],
            kind: "act",
            prompt: "$112 in the middle, $250 behind. You're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They bet when it's fun. They call all the time. Go with the reliable one.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "Any pair and any gutshot calls, and it leaves $205 to put into $202.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Kings call, maybe nines. You'll have lost the fours and the gutshots for the sake of tidiness.",
              },
            ],
            explain:
              "About two times the pot behind. Top pair, top kicker is playing for all of it, so it's just a matter of two bets instead of one.",
          },
          shift:
            "The money that went in before the flop has made this simple. No streets to plan beyond the next one.",
        },
        {
          id: "ak-turn",
          changes: "action",
          from: "last",
          say: "They call $45. The turn's the [7h].",
          table: { spot: aceKingSqueeze },
          question: {
            id: "ak-turn",
            think: "choose",
            concepts: ["commitment", "whale"],
            kind: "act",
            prompt: "$202 in the middle, $205 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You're ahead of about nineteen in twenty. Ask them for the money.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "It'll all go in on the river anyway, unless a bad card comes and somebody gets sensible.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Kings, nines and straight draws call it now. Half those draws won't be paying on the river.",
              },
            ],
            explain:
              "One pot-sized bet left, a person who doesn't fold pairs, and draws that still think they're live. That's the time.",
          },
          shift:
            "The seven changed nothing. What matters is that this is the last street on which everyone with a hope will pay.",
        },
      ],
      lesson:
        "Get in a big pot with the right person and the right hand, before the flop if you can. After that it was two easy bets.",
    },
  },
  {
    id: "the-last-one",
    table: { spot: aceKingHearts },
    tags: {
      level: 1,
      players: ["nit"],
      street: "river",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "last-read",
        think: "read",
        concepts: ["range", "nit"],
        kind: "pick",
        prompt:
          "Last hand. A nit called $14 and $30, checking each time. The river's the [Th], and they bet $70. Which of these is that?",
        options: [
          { id: "flush", label: "[Qh Jh]", right: true },
          {
            id: "trips",
            label: "[As Tc]",
            right: true,
            why: "Third ten. Some of them would just check-call, but it's in there.",
          },
          { id: "kq", label: "[Kd Qs]", right: false, why: "They'd check, and hope you did too." },
          { id: "boat", label: "[4c 4s]", right: true },
          {
            id: "missed",
            label: "[Qs Jd]",
            right: false,
            why: "They missed. A nit checks and waits for the next hand.",
          },
        ],
        explain: "Whatever just got there, or was waiting. Nothing you beat has a reason to bet.",
      },
      {
        id: "last-act",
        think: "choose",
        concepts: ["nit", "pot-odds"],
        kind: "act",
        prompt: "Top pair, top kicker. $70 to call, $179 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You need 28% and you've got about 6%.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You've come a long way to pay off a nit.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "They wait all night for a hand like this, and then for somebody to do that.",
          },
        ],
        explain:
          "What can they have? Hearts, tens and a full house. What are you trying to do? Get paid by worse kings, and you did, twice. What happens if you call? You lose, nineteen times in twenty. So what's your play?\n\nFold, and it takes about four seconds. See you Friday.",
      },
    ],
  },
];

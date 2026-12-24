import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";
import { IN_3BET, IN_100, OUT, OUT_100 } from "./spots";

const acesManiac: Spot = {
  id: "bet-or-check.cp-aces-ten-high",
  hero: "CO",
  cards: "Ah Ad",
  villains: { BTN: { type: "maniac", notes: "Has bet every flop that was checked to them." } },
  line: { pre: "CO raise 10, BTN call", flop: { cards: "Ts 6d 2c", acts: "" } },
};
const acesStation = vary(acesManiac, {
  id: "bet-or-check.cp-aces-ten-high-station",
  villains: { BTN: { type: "station", notes: "Has called every flop bet since nine o'clock." } },
});

const sevensReraised: Spot = {
  id: "bet-or-check.cp-sevens-reraised",
  stack: 300,
  hero: "BTN",
  cards: "7s 7d",
  villains: { CO: { type: "rec", notes: "Folds when they miss. Hasn't raised after a flop yet." } },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Kd 8s 3c", acts: "CO check" },
  },
};

const kingJack: Spot = {
  id: "bet-or-check.cp-kj-turn",
  hero: "BTN",
  cards: "Ks Jc",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh Td 6s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
};

const eightsCrowd: Spot = {
  id: "bet-or-check.cp-eights-crowd",
  hero: "BTN",
  cards: "8s 8h",
  villains: { CO: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call, BB call",
    flop: { cards: "Qh Jd 4c", acts: "BB check, CO check" },
  },
};

const queenJackNit: Spot = {
  id: "bet-or-check.cp-qj-nit-river",
  hero: "BTN",
  cards: "Qc Jc",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 9d 4h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "4s", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};

const kingHighRiver: Spot = {
  id: "bet-or-check.cp-kj-nobody-bets",
  hero: "BTN",
  cards: "Kh Js",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Bets a pair by the turn. Has thrown away ace-high to a single river bet three times tonight, face up.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9c 6c 2d", acts: "BB check, BTN check" },
    turn: { card: "3h", acts: "BB check, BTN check" },
    river: { card: "5s", acts: "BB check" },
  },
};

const bottomPair: Spot = {
  id: "bet-or-check.cp-a5-station-river",
  hero: "BTN",
  cards: "Ad 5d",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9c 5h", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB check" },
  },
};

const jacksFront: Spot = {
  id: "bet-or-check.cp-jacks-front",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "Jd Jc",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["stabs-when-checked-to"],
      notes: "Three flops checked to them, three bets. One was ace-high.",
    },
  },
  line: {
    pre: "CO raise 20, BTN call",
    flop: { cards: "8h 7h 3s", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "2c", acts: "CO check, BTN check" },
    river: { card: "4d", acts: "" },
  },
};

const aceKing: Spot = {
  id: "bet-or-check.cp-ak-ace-high",
  hero: "BTN",
  cards: "Ac Ks",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Ah 8d 3s", acts: "BB check" } },
};
const aceKingReg = vary(aceKing, {
  id: "bet-or-check.cp-ak-ace-high-reg",
  villains: {
    BB: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes:
        "Three times tonight you've checked behind, and three times they've bet the pot at you.",
    },
  },
});
const tenNineAceHigh = vary(aceKing, { id: "bet-or-check.cp-t9-ace-high", cards: "Tc 9c" });
const tensAceHigh = vary(aceKing, { id: "bet-or-check.cp-tens-ace-high", cards: "Td Th" });

const tensLed: Spot = {
  id: "bet-or-check.cp-tens-king-lead",
  hero: "BTN",
  cards: "Tc Td",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 5s 2d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "7c", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "Kh", acts: "BB bet 110" },
  },
};

export const CHECKPOINT: DrillItem[] = [
  {
    id: "aces-two-people",
    tags: { ...OUT_100, level: 1, street: "flop", players: ["maniac"] },
    questions: [],
    whatIf: {
      id: "aces",
      title: "Aces, first to act",
      start: {
        table: { spot: acesManiac },
        question: {
          id: "maniac",
          think: "choose",
          concepts: ["giving-rope", "out-of-position"],
          kind: "act",
          prompt: "$23 in the middle. What do you do?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They bet every flop that's checked to them, and this board can't do much to you.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "fine",
              why: "You'll get called by a lot. You'd have been bet into by more.",
            },
          ],
          explain: "Quiet flop, patient hand, somebody who can't leave a check alone.",
        },
      },
      twists: [
        {
          id: "station",
          changes: "player",
          from: "start",
          say: "Different chair, different person.",
          table: { spot: acesStation },
          question: {
            id: "station",
            think: "choose",
            concepts: ["station", "value-bet"],
            kind: "act",
            prompt: "Same aces, same flop. What now?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Nobody's going to bet this for you. It gets checked through and you start over with two streets left.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Tens, sixes, deuces, sevens. They call, so you bet.",
              },
            ],
            explain: "One makes their mistakes betting and the other makes them calling.",
          },
          shift:
            "Aces both times, ten-high both times. You just moved your chips to where the mistake is.",
        },
      ],
      lesson:
        "If you answered the same for both, you were playing your aces and not your opponent.",
    },
  },
  {
    id: "sevens",
    table: { spot: sevensReraised },
    tags: { ...IN_3BET, level: 2, street: "flop", players: ["rec"] },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["range-bet", "equity-denial"],
        kind: "act",
        prompt: "You re-raised before the flop and they called. $73. Sevens.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "You'll win some showdowns. Queen-jack and ace-ten get two free cards to spoil it.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.34,
            verdict: "best",
            why: "Queen-jack gives up its six live cards some of the time, fives call, and nobody raises you. You'd make this bet with nearly anything.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.75,
            verdict: "wrong",
            why: "Most of what folds to $55 was folding to $25, and kings aren't folding to either.",
          },
        ],
        explain:
          "Last to act, one opponent, a calm king-high flop, and a person who folds or calls and doesn't raise. That's a spot where the whole range bets small, sevens included.",
      },
      {
        id: "then",
        think: "predict",
        concepts: ["range-bet"],
        kind: "choice",
        prompt: "Which of these would have made you check sevens?",
        options: [
          {
            id: "raises",
            label: "They'd check-raised two flops tonight",
            verdict: "best",
            why: "Sevens hate a raise, and “they don't raise” was holding the plan up.",
          },
          {
            id: "bigger",
            label: "You'd both had $600 instead of $300",
            verdict: "wrong",
            why: "A $25 bet doesn't care about the extra $300.",
          },
          {
            id: "suit",
            label: "The eight had been a different suit",
            verdict: "wrong",
            why: "Two diamonds would wake the board up a touch. It wouldn't change the bet.",
          },
        ],
        explain: "Knowing when a plan stops is most of having one.",
      },
    ],
  },
  {
    id: "kj-turn",
    table: { spot: kingJack },
    tags: { ...IN_100, level: 1, street: "turn", players: ["station"] },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["barrel", "value-target"],
        kind: "act",
        prompt: "They called the flop and check the [2c]. $49.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Checking here is a clever line for a worse hand against a different person.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.7,
            verdict: "best",
            why: "Tens, sixes, worse kings, queen-jack. The deuce sent nobody home.",
          },
          {
            id: "token",
            act: "bet",
            size: 0.2,
            verdict: "fine",
            why: "It's a bet, and they call it. They'd have called three of these.",
          },
        ],
        explain:
          "Nothing tricky. A good hand, a blank card, and someone who calls. Most of your winnings look like this.",
      },
    ],
  },
  {
    id: "eights-crowd",
    table: { spot: eightsCrowd },
    tags: {
      level: 1,
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: true,
      players: ["rec"],
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["showdown-value", "value-target"],
        kind: "act",
        prompt: "Two of them have checked to you. $31.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "Two people, two big cards on the board. Take the free one.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.35,
            verdict: "wrong",
            why: "So that who calls? Queens, jacks and king-ten. So that who folds? Sevens.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.75,
            verdict: "wrong",
            why: "They both have to miss, and this is the kind of flop people play hands for.",
          },
        ],
        explain: "The sentence doesn't finish, in either direction. Check, and hope for an eight.",
      },
    ],
  },
  {
    id: "qj-nit",
    table: { spot: queenJackNit },
    tags: { ...IN_100, level: 2, street: "river", players: ["nit"] },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["nit", "range"],
        kind: "choice",
        prompt: "They've called twice. What has a nit got by now?",
        options: [
          {
            id: "queens",
            label: "A better queen, more often than anything else",
            verdict: "best",
            why: "Ace-queen, king-queen, the odd slow set, and a pair of tens or two that couldn't let go.",
          },
          {
            id: "nines",
            label: "Nines and small pairs, still hoping",
            verdict: "wrong",
            why: "Those folded to the second bet. This person doesn't hope for money.",
          },
          {
            id: "draws",
            label: "Jack-ten and spades that just missed",
            verdict: "wrong",
            why: "A few. They won't be calling a river, so they don't help you.",
          },
        ],
        explain: "Who called matters as much as how many times.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["thin-value"],
        kind: "act",
        prompt: "They check. $99.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "Turn it over. You'll win some of these, and it's free.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.4,
            verdict: "wrong",
            why: "What calls $40 has you beaten about six times in seven.",
          },
        ],
        explain:
          "Top pair on a quiet river is a bet against most of the room. Against two calls from this seat it's a bluff-catcher that nobody's bluffing.",
      },
    ],
  },
  {
    id: "kj-air",
    table: { spot: kingHighRiver },
    tags: { ...IN_100, level: 2, street: "river", players: ["rec"] },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["bluff", "delayed-c-bet"],
        kind: "act",
        prompt: "Three checks from them, two from you. King-high. $21.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "King-high wins about three times in ten, so this is worth about $6. You can do a bit better.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.65,
            verdict: "best",
            why: "Ace-seven, ace-ten and king-queen all beat you, and you've seen this person fold them.",
          },
          {
            id: "big",
            act: "bet",
            size: 3,
            verdict: "wrong",
            why: "$65 for the same folds you'd get at $14.",
          },
        ],
        explain:
          "Checking isn't worth nothing: king-high wins about three times in ten, so call it $6. That means $14 has to work nearly six times in ten to be the better play, not the four in ten that break even against zero.\n\nHere it does. They'd have bet a pair, so most of what's left is big cards, and you've watched the best of those fold. Take the note away and it's a check.",
      },
    ],
  },
  {
    id: "a5-station",
    table: { spot: bottomPair },
    tags: { ...IN_100, level: 3, street: "river", players: ["station"] },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["thin-value", "showdown-value"],
        kind: "act",
        prompt: "Bottom pair, and nobody's bet a street. They check again. $21.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "You're ahead of what they have and behind what they'd call with: nines, sleepy kings, sixes and sevens in the pocket.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.5,
            verdict: "wrong",
            why: "“Stations call with worse.” They do. Go and find the worse: fours, threes, and fives without your ace. It's the shorter list.",
          },
          {
            id: "big",
            act: "bet",
            size: 1,
            verdict: "wrong",
            why: "The same list, with more of your money on it.",
          },
        ],
        explain:
          "“Bet thinner against a station” is right, and there's still a floor. Your ace does play, so you beat the other fives: 16 suited ones, if they've played them all. Add 12 combos of fours and threes. On the other side there are 24 pocket pairs from sixes to eights and tens, more nines than that, and the odd king that never bet. It takes a pair with more pairs underneath it.",
      },
    ],
  },
  {
    id: "jacks-streets",
    tags: { ...OUT, level: 2, street: "flop", players: ["rec"] },
    questions: [],
    whatIf: {
      id: "jacks",
      title: "Jacks from the front",
      start: {
        table: { spot: jacksFront, at: { street: "flop", acts: 0 } },
        question: {
          id: "flop",
          think: "choose",
          concepts: ["out-of-position"],
          kind: "act",
          prompt: "$47. You're first with an overpair on [8h 7h 3s].",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "First, a board that makes people twitchy, and somebody who's bet three out of three.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "fine",
              why: "Eights, nines and hearts all call. A good bet, with a slightly better check next to it.",
            },
          ],
          explain: "You'd check a set here, and ace-queen too. It's not about the jacks.",
        },
      },
      twists: [
        {
          id: "river",
          changes: "action",
          next: true,
          from: "start",
          say: "They bet $25, you call. The turn is the [2c] and you both check. The river is the [4d].",
          table: { spot: jacksFront },
          question: {
            id: "river",
            think: "choose",
            concepts: ["value-bet", "capped"],
            kind: "act",
            prompt: "$97, you're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "A missed heart draw might bluff. An eight checks behind and says “nice hand”.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "They stopped on a harmless turn, so the big hands are mostly gone. Eights, sevens and nines call.",
              },
            ],
            explain:
              "You checked while they were betting. They've stopped, so it's back to you, and there's a list of worse hands to bet at.",
          },
          shift:
            "Same hand, same seat. The person who was doing your betting has retired, which was the only reason you were checking.",
        },
      ],
      lesson: "Check to a bettor. When they stop being one, bet.",
    },
  },
  {
    id: "ace-high-three",
    tags: { ...IN_100, level: 3, street: "flop", players: ["rec"] },
    questions: [],
    whatIf: {
      id: "ace-high",
      title: "Ace-eight-trey",
      start: {
        table: { spot: aceKing },
        question: {
          id: "ak",
          think: "choose",
          concepts: ["value-target", "hand-category"],
          kind: "act",
          prompt: "Ace-king, and the rec checks. $21.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They have plenty of aces and they won't bet them for you.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called, and then you've got two streets to make up for it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Every worse ace pays it. A lot of eights do too.",
            },
          ],
          explain: "A three-bet hand with customers.",
        },
      },
      twists: [
        {
          id: "tens",
          changes: "cards",
          from: "start",
          say: "You have [Td Th].",
          table: { spot: tensAceHigh },
          question: {
            id: "tens",
            think: "choose",
            concepts: ["showdown-value"],
            kind: "act",
            prompt: "They check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Ahead of most of it, and most of it folds.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "King-queen gives up six live cards and an eight pays. So does every ace.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "You've borrowed ace-king's bet, and it doesn't fit.",
              },
            ],
            explain: "Different job, different move, same everything else.",
          },
          shift:
            "The people and the board stood still. Your hand went from having customers to having competitors.",
        },
        {
          id: "nine-eight",
          changes: "cards",
          from: "start",
          say: "Now it's [Tc 9c], which has nothing.",
          table: { spot: tenNineAceHigh },
          question: {
            id: "nine-eight",
            think: "choose",
            concepts: ["air", "showdown-value"],
            kind: "act",
            prompt: "They check. Ten-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You can try the turn if they check again. Ten-high isn't winning on its own, though.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.33,
                verdict: "best",
                why: "King-queen, queen-jack and king-ten all beat you and all go. $7 needs them to do that one time in four.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "More money at the same missed hands. An ace doesn't fold to either.",
              },
            ],
            explain: "One cheap shot. If they call, you're done with this pot.",
          },
          shift:
            "The hands that fold are the ones that folded a moment ago. Tens were already beating them, and ten-high wasn't.",
        },
        {
          id: "reg",
          changes: "player",
          from: "start",
          say: "Ace-king again. Someone else is in the big blind.",
          table: { spot: aceKingReg },
          question: {
            id: "reg",
            think: "choose",
            concepts: ["giving-rope", "balance"],
            kind: "act",
            prompt: "They check to you. Read the note.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Three checks, three pot-sized bets. Here's a fourth, and this time you've got ace-king.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.35,
                verdict: "fine",
                why: "Nothing wrong with it. You'll win a small pot from a small ace, and miss the big one they keep offering.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "This person folds eights and thinks about aces. You've switched off the thing that was about to pay you.",
              },
            ],
            explain:
              "Against the rec, a check has nobody on its list. This one bets the pot whenever you look uninterested, on a flop that can't hurt you.",
          },
          shift:
            "Same cards and same board as the first question, and the best play went from betting to checking. Only the person changed.",
        },
      ],
      lesson:
        "One flop, four answers. Big with ace-king, nothing with tens, small with ten-high, and a trap for the one who can't leave a check alone.",
    },
  },
  {
    id: "tens-king",
    table: { spot: tensLed },
    tags: { ...IN_100, level: 2, street: "river", players: ["rec"] },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["bluff-catcher", "giving-rope"],
        kind: "act",
        prompt: "You bet the flop and the turn. The river's the [Kh] and they bet $110 into $109.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You showed strength twice and they bet big anyway. That isn't somebody who thinks you're weak.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "It wants you to be good one time in three. For that you need missed draws that bet the pot into strength, and this isn't who does it.",
          },
        ],
        explain:
          "No rope, so not many bluffs. If you'd checked the turn and they'd bet $30, it's a different hand and you'd call. A plain fold, and on to the next one.",
      },
    ],
  },
  {
    id: "your-policy",
    tags: { level: 3 },
    questions: [
      {
        id: "sort-all",
        think: "choose",
        concepts: ["range-bet", "out-of-position", "hand-category"],
        kind: "sort",
        prompt:
          "Six spots, no cards shown. Can you say what you'd do before you look at your hand?",
        buckets: [
          { id: "bet", label: "Bet small with everything" },
          { id: "check", label: "Check everything" },
          { id: "look", label: "I need to see my cards" },
        ],
        items: [
          {
            id: "one",
            label: "Last to act, re-raised pot, [Qd 7c 2s], a rec who folds or calls",
            in: "bet",
          },
          {
            id: "two",
            label: "First to act, [Th 9h 4s], somebody who's bet every time it was checked to them",
            in: "check",
          },
          {
            id: "three",
            label: "First to act, [Th 9h 4s], somebody who's checked behind all night",
            in: "look",
            why: "Take away the bettor and the check has no reason.",
          },
          {
            id: "four",
            label: "Last to act, two callers, [Kd 8c 5s]",
            in: "look",
            why: "Two people don't miss together often enough.",
          },
          {
            id: "five",
            label: "Last to act, re-raised pot, [Qd 7c 2s], a reg who's check-raised twice",
            in: "look",
            why: "The first one again, minus the thing that made it work.",
          },
          {
            id: "six",
            label: "The turn, after your small bet got called",
            in: "look",
            why: "It was a plan for one street. They've told you something since.",
          },
        ],
        explain:
          "Two policies and four “let me look”. That's about the right mix. The policies are for when one answer is good for nearly everything you could hold, against this person, tonight.",
      },
    ],
  },
];

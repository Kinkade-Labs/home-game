/** One long orbit: every hand is from a blind or an early seat. No hint about which idea it is. */
import type { Spot } from "../../../spot";
import type { DrillItem } from "../../types";

const queenTenEarly: Spot = {
  id: "out-of-position.cp-qt-early",
  hero: "UTG",
  cards: "Qc Td",
  villains: { CO: { type: "station" }, BTN: { type: "rec" } },
  line: { pre: "" },
};

const acesStation: Spot = {
  id: "out-of-position.cp-aa-station",
  stack: 250,
  hero: "UTG",
  cards: "Ac As",
  villains: {
    BTN: { type: "station", notes: "Showed down third pair twice. Both times they'd only called." },
  },
  line: { pre: "UTG raise 12, BTN call", flop: { cards: "Jd 9d 4c", acts: "" } },
};

const nineEightBlind: Spot = {
  id: "out-of-position.cp-98-blind",
  stack: 300,
  hero: "BB",
  cards: "9d 8d",
  villains: { CO: { type: "rec", notes: "Bets most flops after raising." } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Ah Kd 5c", acts: "BB check, CO bet 12" } },
};

const sevenSixBlind: Spot = {
  id: "out-of-position.cp-76-blind",
  stack: 300,
  hero: "BB",
  cards: "7s 6s",
  villains: {
    CO: {
      type: "rec",
      notes: "Bets most flops after raising. Lets go when you play back at them.",
    },
  },
  line: { pre: "CO raise 10, BB call", flop: { cards: "8d 5c 2h", acts: "BB check, CO bet 12" } },
};

const jackSevenSmall: Spot = {
  id: "out-of-position.cp-j7-small-blind",
  hero: "SB",
  cards: "Jd 7d",
  villains: { BTN: { type: "rec" }, BB: { type: "rec" } },
  line: { pre: "BTN raise 10" },
};

const tensTurn: Spot = {
  id: "out-of-position.cp-tt-turn",
  blinds: [2, 5],
  stack: 800,
  hero: "UTG",
  cards: "Th Td",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bet big with a set and with top pair. Bet small with a pair of fives.",
    },
  },
  line: {
    pre: "UTG raise 20, BTN call",
    flop: { cards: "Qh 7s 3c", acts: "UTG check, BTN bet 15, UTG call" },
    turn: { card: "5d", acts: "UTG check, BTN bet 70" },
  },
};

const flushReg: Spot = {
  id: "out-of-position.cp-flush-reg",
  blinds: [2, 5],
  stack: 900,
  hero: "HJ",
  cards: "As 5s",
  villains: {
    BTN: {
      type: "reg",
      notes:
        "Bets top pair on rivers: three times this month, once with a flush card just out. Has turned over a bluff there too.",
    },
  },
  line: {
    pre: "HJ raise 20, BTN call",
    flop: { cards: "Qs 8s 3h", acts: "HJ check, BTN bet 25, HJ call" },
    turn: { card: "6d", acts: "HJ check, BTN bet 65, HJ call" },
    river: { card: "2s", acts: "" },
  },
};

const fivesCrowd: Spot = {
  id: "out-of-position.cp-55-crowd",
  stack: 300,
  hero: "HJ",
  cards: "5h 5c",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "Jd Td 5s", acts: "HJ check, CO bet 25, BTN call" },
  },
};

const aceKingCrowd: Spot = {
  id: "out-of-position.cp-ak-crowd",
  blinds: [2, 5],
  stack: 800,
  hero: "UTG",
  cards: "Ac Kh",
  villains: { HJ: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "UTG raise 20, HJ call, BTN call",
    flop: { cards: "8d 6d 4s", acts: "UTG check, HJ bet 35, BTN fold" },
  },
};

const eightsFull: Spot = {
  id: "out-of-position.cp-88-full",
  stack: 300,
  hero: "UTG",
  cards: "8h 8c",
  villains: {
    BTN: { type: "rec", notes: "Never folds a king. Folds draws when it gets expensive." },
  },
  line: {
    pre: "UTG raise 12, BTN call",
    flop: { cards: "Ks 8s 4d", acts: "UTG check, BTN bet 15, UTG raise 80, BTN call" },
    turn: { card: "4h", acts: "" },
  },
};

const nineSevenChecked: Spot = {
  id: "out-of-position.cp-97-checked",
  stack: 300,
  hero: "BB",
  cards: "9h 7h",
  villains: { CO: { type: "rec", notes: "Bets most flops after raising." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ts 7d 4c", acts: "BB check, CO check" },
    turn: { card: "2s", acts: "" },
  },
};

const aceKingRiver: Spot = {
  id: "out-of-position.cp-ak-river",
  blinds: [2, 5],
  stack: 900,
  hero: "UTG",
  cards: "As Kd",
  villains: {
    BTN: {
      type: "rec",
      notes: "You've seen five of their rivers. When they missed, they checked.",
    },
  },
  line: {
    pre: "UTG raise 25, BTN call",
    flop: { cards: "Kh Tc 6d", acts: "UTG check, BTN bet 40, UTG call" },
    turn: { card: "7s", acts: "UTG check, BTN bet 100, UTG call" },
    river: { card: "2c", acts: "UTG check, BTN bet 260" },
  },
};

export const CHECKPOINT: DrillItem[] = [
  {
    id: "qt-early",
    table: { spot: queenTenEarly },
    tags: { level: 1, street: "pre" },
    questions: [
      {
        id: "open",
        think: "choose",
        concepts: ["out-of-position", "domination"],
        kind: "act",
        prompt: "First hand of the orbit, first to act. $1/$2.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "The button comes round soon. It's a decent hand there.",
          },
          {
            id: "limp",
            act: "call",
            verdict: "wrong",
            why: "Five people behind you, any of whom can raise, and you're first when they don't.",
          },
          {
            id: "raise",
            act: "raise",
            to: 10,
            verdict: "wrong",
            why: "The station calls. You flop a queen or a ten, and spend three streets wondering about the kicker.",
          },
        ],
        explain:
          "Its good flops are a pair with a question. From the first seat the answer costs money on every street, so skip the question.",
      },
    ],
  },
  {
    id: "aa-station",
    table: { spot: acesStation },
    tags: {
      level: 2,
      players: ["station"],
      street: "flop",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "flop",
        think: "choose",
        concepts: ["station", "value-target"],
        kind: "act",
        prompt: "Aces, on a flop with plenty going on. $27 in the middle, $238 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "The plan would be to raise when they bet. When did they last bet?",
          },
          {
            id: "small",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "They call. They were calling $25 as well.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.9,
            verdict: "best",
            why: "Jacks, nines, fours, diamonds. All of them in, at full price.",
          },
        ],
        explain:
          "A board like this is usually a check from here, because somebody nervous will bet it. This somebody doesn't bet. Do it yourself, on all three streets.",
      },
    ],
  },
  {
    id: "98-blind",
    table: { spot: nineEightBlind },
    tags: {
      level: 1,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "flop",
        think: "choose",
        concepts: ["range-advantage", "backdoor"],
        kind: "act",
        prompt: "$12 to call, $33 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Nine-high, on a flop made of the cards they raise.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "One diamond and a dream. You'd need two good cards and a way to be first on both of them.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.75,
            verdict: "wrong",
            why: "They bet this one with nothing less than usual. An ace or a king is most of it.",
          },
        ],
        explain:
          "“They bet most flops” is worth a lot on eight-five-deuce. On ace-king-five, most of what they bet is good.",
      },
    ],
  },
  {
    id: "j7-small-blind",
    table: { spot: jackSevenSmall },
    tags: { level: 1, street: "pre" },
    questions: [
      {
        id: "pre",
        think: "choose",
        concepts: ["out-of-position", "pot-odds"],
        kind: "act",
        prompt: "You've posted $1. The button makes it $10, and the big blind is still to act.",
        options: [
          { id: "fold", act: "fold", verdict: "best", why: "A dollar. Let it go to a good home." },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "“Suited” is doing all the work. The flush comes about one time in fifteen, and it isn't even a big one.",
          },
          {
            id: "raise",
            act: "raise",
            to: 40,
            verdict: "wrong",
            why: "They raised to play a pot. You'd be playing it with jack-high, first.",
          },
        ],
        explain:
          "First to act against both of them, all the way down, with a hand whose best pair is a jack with a seven.",
      },
    ],
  },
  {
    id: "76-blind",
    table: { spot: sevenSixBlind },
    tags: {
      level: 2,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["range"],
        kind: "choice",
        prompt:
          "They raised from the cutoff and bet $12 on [8d 5c 2h]. How often do they have a pair or better?",
        options: [
          {
            id: "most",
            label: "Most of the time. They raised, then they bet",
            verdict: "wrong",
            why: "They'd have raised A-Q and K-J, and they bet those here too.",
          },
          {
            id: "never",
            label: "Hardly ever. Nobody raises eight-five",
            verdict: "wrong",
            why: "Nobody does. They do raise nines and up, and those are good here.",
          },
          {
            id: "third",
            label: "Something like one time in three",
            verdict: "best",
            why: "Eights, a five now and then, and the big pairs. The rest is overcards.",
          },
        ],
        explain: "Raising hands are high cards, and there aren't any on this board.",
      },
      {
        id: "flop",
        think: "choose",
        concepts: ["check-raise", "semi-bluff"],
        kind: "act",
        prompt: "[7s 6s]. $12 to call, $33 in the middle.",
        options: [
          { id: "fold", act: "fold", verdict: "wrong", why: "Any four or nine is a straight." },
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "It's a fair price. It also only wins when you hit.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.73,
            verdict: "best",
            why: "Two ways to win: A-Q leaves, or it doesn't and you have eight outs twice.",
          },
        ],
        explain:
          "A bettor who bets too much, a board they miss, a hand that improves, and someone who's folded to pressure before. It won't often line up better.",
      },
    ],
  },
  {
    id: "tt-turn",
    table: { spot: tensTurn },
    tags: {
      level: 2,
      players: ["rec"],
      street: "turn",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "flop-bet",
        at: { street: "flop", acts: 2 },
        think: "read",
        concepts: ["bet-sizing-tell"],
        kind: "choice",
        prompt: "They bet $15 into $47, and you have tens. What does that bet look like?",
        options: [
          {
            id: "queen",
            label: "A queen being careful",
            verdict: "wrong",
            why: "You've seen top pair from them. It was a big bet.",
          },
          {
            id: "small",
            label: "A seven, a small pair, or a poke at the pot",
            verdict: "best",
            why: "That's what their last small one was.",
          },
          {
            id: "none",
            label: "Impossible to say from one bet",
            verdict: "wrong",
            why: "You've seen three of theirs turned over, and the sizes lined up.",
          },
        ],
        explain: "Tens beat nearly all of that, so call it.",
      },
      {
        id: "turn",
        think: "choose",
        concepts: ["showdown-value", "bet-sizing-tell"],
        kind: "act",
        prompt: "The [5d]. You check, and it's $70 into $77.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Pocket fives just became a set. So did the size. This is what their good hands look like.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You'd be calling the big bet because of what the small one meant.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "Sevens fold, sets and queens don't.",
          },
        ],
        explain:
          "Same person, new size, new range. A pair of tens was plenty against $15 and it's a guess against $70.",
      },
    ],
  },
  {
    id: "flush-reg",
    table: { spot: flushReg },
    tags: {
      level: 3,
      players: ["reg"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "if-check",
        think: "predict",
        concepts: ["thin-value", "reg"],
        kind: "choice",
        prompt:
          "The flush comes in and you're first. If you check, what does this player do with A-Q?",
        options: [
          {
            id: "bets",
            label: "Bets it for value, a decent amount of the time",
            verdict: "best",
            why: "You've watched them do it.",
          },
          {
            id: "checks",
            label: "Checks it back. Everybody hates the third spade",
            verdict: "wrong",
            why: "Most people. Read the note on this one again.",
          },
          {
            id: "folds",
            label: "It doesn't matter. They'd call a bet anyway",
            verdict: "wrong",
            why: "It matters a lot. If they'll bet it, you get to raise.",
          },
        ],
        explain: "What they'd do with one pair is the whole decision.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["check-raise", "donk-bet"],
        kind: "act",
        prompt: "$227 in the middle, $790 behind, and the nut flush.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "They bet queens and some misses. You raise, and the misses paid you something too.",
          },
          {
            id: "lead",
            act: "bet",
            size: 0.5,
            verdict: "fine",
            why: "A-Q calls. It's the right play against most of the room, and only second best here.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "Three and a half times the pot. They fold everything you could have been paid by.",
          },
        ],
        explain:
          "Leading is for people who go quiet when the draw gets there. This person bets worse hands and sometimes bluffs, so let them.",
      },
    ],
  },
  {
    id: "55-crowd",
    table: { spot: fivesCrowd },
    tags: {
      level: 2,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "flop",
        think: "choose",
        concepts: ["check-raise", "multiway"],
        kind: "act",
        prompt:
          "Bottom set. The cutoff bet $25, the button called. $89 in the middle, $288 behind.",
        options: [
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Diamonds, eights, nines, queens, kings and aces all make the turn worse, and two people see it cheaply.",
          },
          {
            id: "small",
            act: "raise",
            size: 0.35,
            verdict: "wrong",
            why: "To about $65. Both call, both are priced in, and you're first on a horrible turn.",
          },
          {
            id: "big",
            act: "raise",
            size: 1.1,
            verdict: "best",
            why: "About $150. A jack pays, a draw pays, and there's one more good bet behind.",
          },
        ],
        explain:
          "You can't raise light in a crowd. You can raise this. There's money from two people in the middle, a board that's about to change, and a hand that wants all of it.",
      },
    ],
  },
  {
    id: "ak-crowd",
    table: { spot: aceKingCrowd },
    tags: {
      level: 2,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "flop",
        think: "choose",
        concepts: ["multiway", "showdown-value"],
        kind: "act",
        prompt:
          "The hijack bet $35 with the button still to act. The button folded. $102 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "No pair, no draw, and a bet that had two people to get through.",
          },
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "Six outs and a fair price. You'd be first on the turn, still with ace-high, nearly nine times in ten.",
          },
          {
            id: "raise",
            act: "raise",
            size: 1.2,
            verdict: "wrong",
            why: "Eights, sevens and diamonds don't fold for ace-king's feelings.",
          },
        ],
        explain:
          "Against one shy little stab, ace-king plays on. This bet went into two people on a board full of eights, sevens and diamonds. Lose $20 and don't sigh about it.",
      },
    ],
  },
  {
    id: "88-full",
    table: { spot: eightsFull },
    tags: {
      level: 2,
      players: ["rec"],
      street: "turn",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "turn",
        think: "choose",
        concepts: ["value-target", "elastic"],
        kind: "act",
        prompt:
          "You raised a set, they called, and the board pairs fours. $187 in the middle, $208 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "A king might bet. If it doesn't, that's a bet you won't see again.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.33,
            verdict: "best",
            why: "$60 now and $148 on the river is the same $208 from a king. And the spades pay the first $60, which is lovely, since a flush loses.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "fine",
            why: "A king pays it. So it isn't a mistake against this one. But the draws go, and they were about to pay you for nothing.",
          },
        ],
        explain:
          "Only two kings in the deck can catch you, so there's no hurry. And the note says it twice: a king isn't going anywhere, whichever way you split the money, and a draw leaves when it gets expensive. So don't make it expensive yet. Shove today if you've seen this person pay turns and then get away from a king on an ugly river.",
      },
    ],
  },
  {
    id: "97-checked",
    table: { spot: nineSevenChecked },
    tags: {
      level: 1,
      players: ["rec"],
      street: "turn",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "turn",
        think: "choose",
        concepts: ["probe", "thin-value"],
        kind: "act",
        prompt:
          "They raised, and then checked behind on [Ts 7d 4c]. $21 in the middle, you're first.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Safe. It gives A-J and K-Q another go at you for nothing.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.55,
            verdict: "best",
            why: "They bet most flops and skipped this one. Sevens are good, and small pairs will look.",
          },
          {
            id: "big",
            act: "bet",
            size: 1.8,
            verdict: "wrong",
            why: "Only a ten calls $40. The small pairs you beat would have paid $12, and they've gone.",
          },
        ],
        explain:
          "Middle pair was a check when they might have had something. They've said they don't.",
      },
    ],
  },
  {
    id: "ak-river",
    table: { spot: aceKingRiver },
    tags: {
      level: 3,
      players: ["rec"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "left",
        think: "read",
        concepts: ["range", "underbluff"],
        kind: "pick",
        prompt:
          "They've bet $40, $100 and now $260. Which of these are still betting, going by what you've seen?",
        options: [
          {
            id: "kt",
            label: "[Ks Td]",
            right: true,
            why: "Two pair since the flop, betting like it.",
          },
          {
            id: "sets",
            label: "[6s 6c]",
            right: true,
            why: "Just the sort of hand that gets quietly bigger.",
          },
          {
            id: "qj",
            label: "[Qd Jd]",
            right: false,
            why: "Open-ended on the flop, and it missed. They check those.",
          },
          {
            id: "kj",
            label: "[Kc Jh]",
            right: false,
            why: "It bet twice. A third time for $260 isn't what one pair does.",
          },
          {
            id: "nine-eight",
            label: "[9s 8s]",
            right: true,
            why: "The seven on the turn made it a straight.",
          },
        ],
        explain: "Everything still betting has two pair or better, near enough.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["bluff-catcher", "underbluff"],
        kind: "act",
        prompt: "Top pair, top kicker. $260 to call.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You need nearly three in ten. Count the hands you beat: some K-Q, if they're feeling brave.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Good price, empty column. The bluffs you need are the hands they check.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "They're not folding a straight because you've got a kicker.",
          },
        ],
        explain:
          "Both calls were right, and so is this. If you'd seen them fire a missed draw even once, it'd be close. You've seen five, and none.",
      },
    ],
  },
];

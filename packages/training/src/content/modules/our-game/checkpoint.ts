import type { Spot } from "../../../spot";
import type { DrillItem } from "../../types";

/** Folded for a while, then a raise from the nit: four-handed, nines. */
const nines: Spot = {
  id: "our-game.cp-nines-nit",
  players: 4,
  hero: "BTN",
  cards: "9s 9h",
  villains: { BB: { type: "nit", notes: "Hasn't raised since the table got short." } },
  line: {
    pre: "CO fold, BTN raise 8, SB fold, BB call",
    flop: { cards: "8c 5d 2h", acts: "BB check, BTN bet 10, BB raise 32" },
  },
};
/** Two chips on the bounty, ten-seven suited, four people behind. */
const tenSeven: Spot = {
  id: "our-game.cp-t7-bounty",
  hero: "HJ",
  cards: "Th 7h",
  villains: {
    CO: { type: "rec" },
    BTN: { type: "nit" },
    SB: { type: "rec" },
    BB: { type: "station" },
  },
  line: { pre: "UTG fold" },
};
/** Your own straddle comes round, king-jack, and a station pays all the way. */
const kingJack: Spot = {
  id: "our-game.cp-kj-straddle",
  hero: "UTG",
  cards: "Ks Jd",
  villains: {
    HJ: { type: "station", notes: "Has called a bet on each street of nearly every hand." },
  },
  line: {
    pre: "UTG straddle, HJ call, CO fold, BTN fold, SB fold, BB fold, UTG raise 20, HJ call",
    flop: { cards: "Jc 7h 3s", acts: "UTG bet 30, HJ call" },
    turn: { card: "5d", acts: "" },
  },
};
const kingQueen: Spot = {
  id: "our-game.cp-kq-bomb",
  players: 4,
  bombPot: 5,
  hero: "BTN",
  cards: "Kd Qs",
  villains: {
    SB: { type: "rec" },
    BB: { type: "station", notes: "Second raise of the night." },
    CO: { type: "whale" },
  },
  line: { pre: "", flop: { cards: "Qc 9d 4s", acts: "SB bet 15, BB raise 50, CO fold" } },
};
const kingQueenBet: Spot = {
  ...kingQueen,
  id: "our-game.cp-kq-bomb-bet",
  line: { pre: "", flop: { cards: "Qc 9d 4s", acts: "SB check, BB check, CO bet 15" } },
};
const gutshot: Spot = {
  id: "our-game.cp-qj-twice",
  hero: "BTN",
  cards: "Qd Js",
  villains: { BB: { type: "rec", stack: 90, notes: "“Twice?”" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 9h 5s", acts: "BB check, BTN bet 12, BB allin" },
  },
};
const eightFour: Spot = {
  id: "our-game.cp-84-small-blind",
  hero: "SB",
  cards: "8h 4c",
  villains: {
    BB: {
      type: "nit",
      notes:
        "Four small-blind raises tonight, four folds. Shown down one hand since dinner: kings.",
    },
  },
  line: { pre: "UTG fold, HJ fold, CO fold, BTN fold" },
};
/** The missed straight draw, against a reg who's only ever seen you with it. */
const missed: Spot = {
  id: "our-game.cp-qj-only-value",
  stack: 300,
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    BB: {
      type: "reg",
      notes: "“You never bluff.” Folded top pair face up to your last big bet.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 9d 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "Ad", acts: "BB check" },
  },
};
const straddled: Spot = {
  id: "our-game.cp-q9s-straddle",
  hero: "UTG",
  cards: "Qs 9s",
  villains: { CO: { type: "reg", notes: "Raises straddles a lot, to the same $16." } },
  line: { pre: "UTG straddle, HJ fold, CO raise 16, BTN fold, SB fold, BB fold" },
};

export const checkpoint: DrillItem[] = [
  {
    id: "eight-four",
    table: { spot: eightFour },
    tags: { level: 1, players: ["nit"], street: "pre", position: "out" },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["fold-equity", "nit", "blinds"],
        kind: "act",
        prompt: "Folded round to the two of you.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "It saves you thinking, and costs a dollar. They were about to fold too, though.",
          },
          {
            id: "limp",
            act: "call",
            verdict: "wrong",
            why: "Now eight-four has to win a flop, from first to act.",
          },
          {
            id: "raise",
            act: "raise",
            to: 7,
            verdict: "best",
            why: "It needs folds two times in three. So far this person's four for four.",
          },
        ],
        explain:
          "One opponent, and one you've watched let it go each time. If they call, you're finished with it. With a rec there, or a tight player you hadn't seen fold to this, throw it away.",
      },
    ],
  },
  {
    id: "nines",
    table: { spot: nines },
    tags: { level: 1, players: ["nit"], street: "flop", position: "in", pot: "single" },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["check-raise", "nit", "range"],
        kind: "choice",
        prompt:
          "Four-handed, an overpair on eight-five-deuce, and they raise your $10 to $32. What is it?",
        options: [
          {
            id: "eights",
            label: "A good eight, protecting itself",
            verdict: "wrong",
            why: "This player calls with a good eight and worries about it.",
          },
          {
            id: "sets",
            label: "A set, or a bigger pair",
            verdict: "best",
            why: "It's nearly the whole list: eights, fives, deuces, and tens or jacks now and then.",
          },
          {
            id: "push",
            label: "Somebody who's noticed you're raising every button",
            verdict: "wrong",
            why: "They'd have to be noticing things. They've folded for an hour.",
          },
        ],
        explain:
          "Fewer players widens what people start with. It hasn't widened what this person raises.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["overpair", "pot-odds"],
        kind: "act",
        prompt: "$22 to call, $59 in the middle.",
        options: [
          { id: "fold", act: "fold", verdict: "best", why: "27% needed, about 12% in hand." },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "“It's an overpair, and we're four-handed.” Both true, neither helps.",
          },
          {
            id: "raise",
            act: "raise",
            to: 90,
            verdict: "wrong",
            why: "Tens and better are delighted.",
          },
        ],
        explain: "Dull, quick and right. You can have their blinds back in a couple of hands.",
      },
    ],
  },
  {
    id: "ten-seven",
    table: { spot: tenSeven },
    tags: { level: 2, players: ["rec", "nit", "station"], street: "pre" },
    questions: [
      {
        id: "number",
        think: "predict",
        concepts: ["bounty", "break-even", "ev"],
        kind: "number",
        prompt:
          "You're on two bounty chips, $5 from each of the five others if you win this one and show. You're thinking of raising to $10. How often would everyone have to fold for that to break even on its own?",
        answer: 26,
        within: 2,
        unit: "%",
        explain: "10 ÷ (10 + 3 + 25). Against $3 alone it'd be 77%.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["open-raise", "fold-equity"],
        kind: "act",
        prompt:
          "Four people behind you, one of whom doesn't fold. They all go away together about one time in six.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "On any other hand, yes. Here folding also throws away two chips and a shot at $25.",
          },
          {
            id: "limp",
            act: "call",
            verdict: "wrong",
            why: "Everyone comes, and you need to beat all of them at showdown.",
          },
          {
            id: "raise",
            act: "raise",
            to: 10,
            verdict: "best",
            why: "The folds don't get you to 26% alone. Being called by one person, with a hand that flops draws and $25 on top, covers the rest.",
          },
        ],
        explain:
          "Two ways to win and a $28 prize for a $10 raise. If ten-seven were offsuit and unconnected, or two people had already raised, the side money wouldn't save it.",
      },
    ],
  },
  {
    id: "king-jack",
    table: { spot: kingJack },
    tags: {
      level: 2,
      players: ["station"],
      street: "turn",
      position: "out",
      pot: "single",
      depth: "normal",
    },
    questions: [
      {
        id: "pre",
        at: { street: "pre", acts: 6 },
        think: "choose",
        concepts: ["straddle", "isolation"],
        kind: "act",
        prompt: "Your $4 straddle, one call from the station, and it's back to you.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "You've got the last word and a better hand than theirs.",
          },
          {
            id: "raise",
            act: "raise",
            to: 20,
            verdict: "best",
            why: "Five straddles, from somebody who'll call with king-four.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "They'd call $20 with all the hands you want.",
          },
        ],
        explain: "It's a value raise. Nobody's folding, and that's fine.",
      },
      {
        id: "flop",
        at: { street: "flop", acts: 0 },
        think: "goal",
        concepts: ["spr", "straddle"],
        kind: "choice",
        prompt: "Jack-seven-three, $43 in the middle, $180 behind. What's the plan for top pair?",
        options: [
          {
            id: "stacks",
            label: "Bet, bet again, and get it in by the river",
            verdict: "best",
            why: "Four pots behind, against somebody who calls with sevens. It's a stacks hand.",
          },
          {
            id: "small",
            label: "One bet, then keep it small with one pair",
            verdict: "wrong",
            why: "That's the 100-blind plan. There were only ever 50 here.",
          },
          {
            id: "trap",
            label: "Check, and let them bet it",
            verdict: "wrong",
            why: "They call. It's in the name.",
          },
        ],
        explain:
          "The straddle halved the depth before you looked at your cards. One good pair went up accordingly.",
      },
      {
        id: "turn",
        think: "choose",
        concepts: ["value-bet", "station"],
        kind: "act",
        prompt: "They called $30. A five. $103 in the middle, $150 left.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "You were going to get it in. This is the road.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.3,
            verdict: "wrong",
            why: "$30 from hands that would've paid three times that.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.7,
            verdict: "fine",
            why: "Good. It leaves about $80 for the river, which goes in too.",
          },
          {
            id: "all",
            act: "allin",
            verdict: "best",
            why: "Sevens, worse jacks and straight draws call this about as often as they'd call half of it.",
          },
        ],
        explain:
          "Against a station the size hardly changes who calls. When it's called, you're ahead about three times in four.",
      },
    ],
  },
  {
    id: "king-queen",
    tags: { level: 2, players: ["rec", "station"], street: "flop", pot: "bomb", multiway: true },
    questions: [],
    whatIf: {
      id: "top-pair-twice",
      title: "King-queen in a bomb pot",
      start: {
        table: { spot: kingQueenBet },
        question: {
          id: "bet",
          think: "choose",
          concepts: ["multiway", "value-bet"],
          kind: "act",
          prompt: "Four of you, $5 each. Queen-nine-four. Two checks, and the whale bets $15.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Top pair, great kicker, against a whale.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You're well ahead. You could be charging them, and the two behind you.",
            },
            {
              id: "raise",
              act: "raise",
              to: 50,
              verdict: "best",
              why: "About 73% against what they bet, and nines and worse queens will pay.",
            },
          ],
          explain:
            "One person has claimed a share of this pot and it's the one who claims most things.",
        },
      },
      twists: [
        {
          id: "raised",
          changes: "action",
          from: "start",
          say: "Different start to the same flop. The small blind bets $15, the station *raises* to $50, and the whale folds.",
          table: { spot: kingQueen },
          question: {
            id: "raise",
            think: "choose",
            concepts: ["multiway", "station"],
            kind: "act",
            prompt: "$50 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "37% needed, about 12% against the two of them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Queen-nine, nine-four, sets. Everybody was dealt in, remember.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "A station has raised. That's the whole message.",
              },
            ],
            explain:
              "Station plus raise is two pair or better in any pot. In this kind there's more two pair to have.",
          },
          shift:
            "Your hand was a raise and became a fold without a card changing. One of them bet; the other one raised a bet, into a crowd, for the second time tonight.",
        },
      ],
      lesson: "Top pair is there to charge people. When somebody charges you, look at who it is.",
    },
  },
  {
    id: "gutshot",
    table: { spot: gutshot },
    tags: {
      level: 1,
      players: ["rec"],
      street: "flop",
      position: "in",
      pot: "single",
      depth: "short",
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["pot-odds", "gutshot"],
        kind: "act",
        prompt: "$68 more to call, $113 in the middle, and they've offered to run it twice.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "38% needed. Four tens and some hope is about 17%.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "“Two goes at the ten.” For half each. It's still 17%.",
          },
        ],
        explain: "It's a fold with one board, so it's a fold with two. Be friendly about it.",
      },
    ],
  },
  {
    id: "queen-nine",
    table: { spot: straddled },
    tags: { level: 2, players: ["reg"], street: "pre", position: "out", depth: "normal" },
    questions: [
      {
        id: "need",
        think: "predict",
        concepts: ["pot-odds", "straddle"],
        kind: "number",
        prompt:
          "You straddled. The reg makes it $16, everyone folds, $23 in the middle. What do you need to call?",
        hint: "Your $4 is in there already.",
        answer: 34,
        within: 2,
        unit: "%",
        explain: "12 ÷ 35. If the $4 had been somebody else's it'd be 16 ÷ 39, or 41%.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["realize-equity", "straddle"],
        kind: "act",
        prompt: "Queen-nine of spades, first to act for the rest of the hand.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "Nobody loses much by folding here. Against a tighter raiser it'd be the answer.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "About 43% against somebody who raises straddles this much. That leaves room for being out of position.",
          },
          {
            id: "raise",
            act: "raise",
            to: 55,
            verdict: "wrong",
            why: "If they raise light they'll fold sometimes. If they don't, you've got a quarter of a stack in with queen-high.",
          },
        ],
        explain:
          "Nine points of room, less what the seat costs you. With nine-six offsuit there was none. It's the hand that's good enough, never the four dollars.",
      },
    ],
  },
  {
    id: "only-value",
    table: { spot: missed },
    tags: {
      level: 3,
      players: ["reg"],
      street: "river",
      position: "in",
      pot: "single",
      depth: "deep",
    },
    questions: [
      {
        id: "file",
        think: "read",
        concepts: ["table-image"],
        kind: "choice",
        prompt:
          "You had an open-ender on ten-nine-three and missed. The river's an ace and they check. What does this person believe about a big bet from you?",
        options: [
          {
            id: "have-it",
            label: "That you've got it",
            verdict: "best",
            why: "They told you so, and they folded top pair to prove it.",
          },
          {
            id: "bluff",
            label: "That the draw missed and you're trying it on",
            verdict: "wrong",
            why: "Somebody else might think that. This one's on record.",
          },
          {
            id: "nothing",
            label: "Nothing in particular",
            verdict: "wrong",
            why: "They quoted your habits at you. They've got a file.",
          },
        ],
        explain:
          "Two pieces of evidence, both things they did. That's better than anything you could guess.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["bluff", "table-image", "scare-card"],
        kind: "act",
        prompt: "Queen-high, $105 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "You keep your $80. Queen-high wins this almost never, though, and you've been handed a reputation.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.25,
            verdict: "wrong",
            why: "A ten calls that from anyone.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.75,
            verdict: "best",
            why: "It needs 43% folds. Tens and nines, an ace on the river, and somebody who's sure you never bluff.",
          },
        ],
        explain:
          "This works once. If they call, or you show it, the file changes, and the next thing you do is bet a good ten.",
      },
    ],
  },
  {
    id: "somebody-has-more",
    tags: { level: 2 },
    questions: [
      {
        id: "match",
        think: "choose",
        concepts: ["effective-stack", "tilt"],
        kind: "choice",
        prompt:
          "Half past ten. You've just lost $200 to a friend who plays tight and well, and now has $560, sitting on your left. The loosest player here has $180, two seats to your right. The app offers you up to $560.",
        options: [
          {
            id: "all",
            label: "$560: match the big stack",
            verdict: "wrong",
            why: "The only person it makes you deep with is the one who just beat you, and they act after you.",
          },
          {
            id: "two",
            label: "$200: it covers the person you want to play",
            verdict: "best",
            why: "The loose one has $180. More than that in front of you is for somebody else's benefit.",
          },
          {
            id: "forty",
            label: "$40, and get it in with any pair",
            verdict: "wrong",
            why: "It wins a quarter of what $200 does from the loose stack.",
          },
        ],
        explain:
          "Start from the person, then count their chips. The size of the biggest pile never comes into it.",
      },
    ],
  },
  {
    id: "last-button-raise",
    tags: { level: 2 },
    questions: [
      {
        id: "zero",
        think: "predict",
        concepts: ["ev", "read"],
        kind: "number",
        prompt:
          "The nit game started with five players, seven buttons at $2. One button's left. You've got none, and so does one other person. If somebody else takes it, how much do you pay in all?",
        hint: "All seven buttons will be sitting in front of other people.",
        answer: 14,
        within: 0,
        unit: "$",
        explain:
          "Seven buttons ahead of you, $2 each. If you take it, you collect $2 from the other one. So it's a $16 hand before anyone puts in a blind.",
      },
      {
        id: "their-raise",
        think: "read",
        concepts: ["range", "exploit"],
        kind: "choice",
        prompt:
          "It's the *other* person with none who raises, and you've got pocket tens. How do you treat that raise?",
        options: [
          {
            id: "respect",
            label: "Like any raise from them",
            verdict: "wrong",
            why: "On any other hand they'd have a reason involving cards.",
          },
          {
            id: "wide",
            label: "Like any two cards. Re-raise for value",
            verdict: "best",
            why: "They need this pot nearly as badly as you do, and tens are 75% against a random hand.",
          },
          {
            id: "chat",
            label: "Let them have it and split the pain",
            verdict: "wrong",
            why: "There's no splitting. If they win it, you pay the lot.",
          },
        ],
        explain:
          "Same rule whichever side game's running: who needs it, and what does that make them play?",
      },
    ],
  },
  {
    id: "half-past-one",
    tags: { level: 1 },
    questions: [
      {
        id: "go",
        think: "goal",
        concepts: ["variance", "tilt"],
        kind: "choice",
        prompt:
          "Half past one, down $150. Three of you left with $700 each, and the other two are the best players in the group. You just called a turn bet and can't remember why. Somebody deals.",
        options: [
          {
            id: "stay",
            label: "Stay till you're level. It's only $150",
            verdict: "wrong",
            why: "It's $150 now.",
          },
          {
            id: "orbit",
            label: "“Last orbit”: three hands and home",
            verdict: "best",
            why: "You can't say what they have, the soft money's gone, and it's 350 blinds deep. That's all three.",
          },
          {
            id: "tight",
            label: "Stay, but only play premium hands",
            verdict: "wrong",
            why: "At $1 a hand in blinds, to be the most predictable person at a three-handed table.",
          },
        ],
        explain: "You could be up $150 and it'd be the same answer. Good night.",
      },
    ],
  },
];

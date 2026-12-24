import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";

/**
 * One evening, three strangers, in order: what you see early is what decides the hands later.
 * Nobody's labelled, so they're all "unknown" until the last question. Behind the scenes:
 * Scarf calls early and quits on rivers. Cap is a nit. Mug is a reg who bets thin and doesn't
 * bluff, and everyone else thinks Mug is a maniac.
 */
const mugFirst: Spot = {
  id: "players.cp-mug-flop",
  stack: 300,
  hero: "BB",
  cards: "Ah Td",
  villains: { CO: { type: "unknown", notes: "Mug. Sat down five minutes ago." } },
  line: {
    pre: "CO raise 10, BTN fold, SB fold, BB call",
    flop: { cards: "Ts 6h 2c", acts: "BB check, CO bet 14" },
  },
};

const capBlind: Spot = {
  id: "players.cp-cap-blind",
  hero: "SB",
  cards: "Js 8s",
  villains: {
    BB: {
      type: "unknown",
      notes: "Cap. Five big blinds, five folds. One was a pair of fours, shown to a neighbour.",
    },
  },
  line: { pre: "UTG fold, HJ fold, CO fold, BTN fold" },
};

const scarfValue: Spot = {
  id: "players.cp-scarf-value",
  stack: 300,
  hero: "BTN",
  cards: "Ac Jh",
  villains: {
    BB: {
      type: "unknown",
      notes:
        "Scarf. Called a flop and a $40 turn with second pair, then folded it to a $60 river bet.",
    },
  },
  line: {
    pre: "BTN raise 10, SB fold, BB call",
    flop: { cards: "Jd 7s 4c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check" },
  },
};

const scarfBluff: Spot = {
  id: "players.cp-scarf-river",
  stack: 300,
  hero: "BTN",
  cards: "Kh Td",
  villains: {
    BB: {
      type: "unknown",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Scarf. Two river folds now: second pair to $60, and top pair to $90. Both after calling the flop and the turn.",
    },
  },
  line: {
    pre: "BTN raise 10, SB fold, BB call",
    flop: { cards: "Qc Jd 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "6c", acts: "BB check" },
  },
};

const mugTriple: Spot = {
  id: "players.cp-mug-river",
  stack: 300,
  hero: "BB",
  cards: "Jh 9h",
  villains: {
    CO: {
      type: "unknown",
      notes:
        "Mug. Bets all the time. Three rivers shown when called: queen-ten on queen-high, ace-eight on eight-high, kings.",
    },
  },
  line: {
    pre: "CO raise 10, BTN fold, SB fold, BB call",
    flop: { cards: "Qs 9d 4c", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "6h", acts: "BB check, CO bet 38, BB call" },
    river: { card: "2s", acts: "BB check, CO bet 95" },
  },
};
const mugChecks = vary(mugTriple, {
  id: "players.cp-mug-checks",
  cards: "9h 7h",
  line: {
    flop: { cards: "Ks 8d 6c", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "3d", acts: "BB check, CO check" },
    river: { card: "2s", acts: "" },
  },
});

const capRaises: Spot = {
  id: "players.cp-cap-raises",
  stack: 300,
  hero: "HJ",
  cards: "Ah Ks",
  villains: {
    BTN: {
      type: "unknown",
      notes: "Cap. Four hands played in two hours. This is the first raise.",
    },
  },
  line: {
    pre: "HJ raise 10, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Kd Tc 5h", acts: "HJ bet 16, BTN call" },
    turn: { card: "3s", acts: "HJ bet 40, BTN raise 120" },
  },
};

const capAdvert: Spot = {
  id: "players.cp-cap-advert",
  stack: 300,
  hero: "BB",
  cards: "Ac Jc",
  villains: {
    HJ: {
      type: "unknown",
      notes:
        "Cap. Ten minutes ago everyone folded to their river bet and they showed nine-high, grinning.",
    },
  },
  line: {
    pre: "HJ raise 10, CO fold, BTN fold, SB fold, BB call",
    flop: { cards: "Js 8h 3d", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "5c", acts: "BB check, HJ bet 40, BB call" },
    river: { card: "Qh", acts: "BB check, HJ bet 100" },
  },
};

const mugShakes: Spot = {
  id: "players.cp-mug-shakes",
  stack: 300,
  hero: "BTN",
  cards: "Kc Kh",
  villains: {
    CO: {
      type: "unknown",
      notes:
        "Mug. Their hand's shaking as they reach for chips. It shook when they stacked them, too.",
    },
  },
  line: {
    pre: "CO raise 10",
  },
};

export const CHECKPOINT: DrillItem[] = [
  {
    id: "first-orbit",
    table: { spot: mugFirst },
    tags: {
      level: 1,
      players: ["unknown"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "first-orbit",
        think: "choose",
        concepts: ["population-read"],
        kind: "act",
        prompt:
          "Eight o'clock, and you know nobody. Three people to keep an eye on: call them **Scarf**, **Cap** and **Mug**. Mug raises, you call with [Ah Td], and Mug bets $14 at [Ts 6h 2c].",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "Top pair, top kicker, one normal-sized bet.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "The raiser bets most flops, whoever they are. You're fine, and you'll learn something on the turn.",
          },
          {
            id: "raise",
            act: "raise",
            to: 45,
            verdict: "fine",
            why: "It gets value from worse tens and overcards that can't let go. It also folds a lot of what you're beating.",
          },
        ],
        explain:
          "Nothing to see. When you know nothing about somebody, the ordinary play for this kind of game is a perfectly good one.",
      },
    ],
  },
  {
    id: "watching-scarf",
    tags: { level: 1 },
    questions: [
      {
        id: "watching-scarf",
        think: "read",
        concepts: ["read", "node"],
        kind: "choice",
        prompt:
          "You're out of this one. Scarf calls a $15 flop bet and a $40 turn bet, then folds second pair face up to $60 on the river. What do you keep?",
        options: [
          {
            id: "tight",
            label: "“Scarf folds to big bets”",
            verdict: "wrong",
            why: "$40 on the turn was a big bet, and Scarf called it.",
          },
          {
            id: "node",
            label: "“Scarf calls early and quits on rivers”",
            verdict: "best",
            why: "Three streets, three answers. You'll use it before the night's out.",
          },
          {
            id: "loose",
            label: "“Scarf calls too much”",
            verdict: "wrong",
            why: "That one would stop you bluffing the river, and it's the river Scarf folds.",
          },
          {
            id: "nothing",
            label: "Nothing yet, it's one hand",
            verdict: "wrong",
            why: "It's one hand with the cards face up. That's a good hand to have.",
          },
        ],
        explain: "Street, action, cards.",
      },
    ],
  },
  {
    id: "cap-in-the-blind",
    table: { spot: capBlind },
    tags: { level: 1, players: ["unknown"], street: "pre", depth: "normal" },
    questions: [
      {
        id: "cap-in-the-blind",
        think: "choose",
        concepts: ["blinds", "exploit"],
        kind: "act",
        prompt: "Folded round to you in the small blind. Only Cap is left.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You'd be the first person tonight to make Cap play for it.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Then Cap gets to see a flop, and you're first to act for the rest of it.",
          },
          {
            id: "raise",
            act: "raise",
            to: 7,
            verdict: "best",
            why: "Five folds from five, one of them a pair. It costs $6 more and you'd know at once.",
          },
        ],
        explain:
          "Cheap if you're wrong and you find out straight away. If Cap calls, slow down: it won't be with nothing.",
      },
    ],
  },
  {
    id: "scarf-turn",
    table: { spot: scarfValue },
    tags: {
      level: 2,
      players: ["unknown"],
      street: "turn",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "when-do-they-pay",
        think: "predict",
        concepts: ["node", "value-target"],
        kind: "choice",
        prompt:
          "Top pair against Scarf. They called the flop and check the turn. Where's most of the money in this hand going to come from?",
        options: [
          {
            id: "river",
            label: "The river: get a big one in at the end",
            verdict: "wrong",
            why: "You've seen what second pair does with a river bet.",
          },
          {
            id: "turn",
            label: "Right here on the turn",
            verdict: "best",
            why: "It's the last street where Scarf's second pair still says yes.",
          },
          {
            id: "either",
            label: "Doesn't matter, they call",
            verdict: "wrong",
            why: "They call *here*.",
          },
        ],
        explain:
          "Same hands, same person, and a different answer one card later. So charge them while they're paying.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["value-bet", "exploit"],
        kind: "act",
        prompt: "$51 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "And bet the river, when they've stopped calling?",
          },
          {
            id: "third",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "Called. It could have been $30 more.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.9,
            verdict: "best",
            why: "They paid $40 on a turn with second pair. Get the big bet in now.",
          },
        ],
        explain:
          "Against somebody who pays rivers you'd spread it over two bets. With Scarf the turn's the last stop.",
      },
    ],
  },
  {
    id: "mug-reputation",
    tags: { level: 2 },
    questions: [
      {
        id: "mug-reputation",
        think: "read",
        concepts: ["read", "showdown"],
        kind: "choice",
        prompt:
          "Mug's bet every river tonight and the table's decided they're crazy. Three got called. You saw queen-ten on a queen-high board, ace-eight on an eight-high board, and kings. What is Mug?",
        options: [
          {
            id: "maniac",
            label: "A maniac: nobody bets that often with a hand",
            verdict: "wrong",
            why: "Three for three with a hand. You've seen no junk at all.",
          },
          {
            id: "lucky",
            label: "Too early to say anything",
            verdict: "wrong",
            why: "It's early for *how often*. It isn't early for *with what*.",
          },
          {
            id: "thin",
            label: "Somebody who bets one good pair all the way",
            verdict: "best",
            why: "The betting looks wild and the cards don't. And people keep paying.",
          },
          {
            id: "nit",
            label: "A nit on a good run",
            verdict: "wrong",
            why: "Nits don't bet queen-ten three times.",
          },
        ],
        explain: "The whole table is about to spend the evening calling Mug with third pair.",
      },
    ],
  },
  {
    id: "mug-river",
    table: { spot: mugTriple },
    tags: {
      level: 3,
      players: ["unknown"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "worst-bet",
        think: "read",
        concepts: ["thin-value", "range"],
        kind: "choice",
        prompt:
          "$14, $38, and now $95 on [Qs 9d 4c 6h 2s]. What's the *worst* hand Mug's likely to do this with?",
        options: [
          {
            id: "queen",
            label: "A queen with a so-so kicker",
            verdict: "best",
            why: "That's what the three you've seen look like: one good pair, bet to the end.",
          },
          {
            id: "missed",
            label: "Jack-ten that missed",
            verdict: "wrong",
            why: "Natural hand to bluff. You've never seen Mug do it.",
          },
          {
            id: "ace-queen",
            label: "Ace-queen",
            verdict: "wrong",
            why: "It goes lower than that. Queen-ten's already been shown.",
          },
        ],
        explain: "So draw the line at a queen, then see which side of it you're on.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff-catcher", "thin-value"],
        kind: "act",
        prompt: "You have [Jh 9h]. $95 to call into $220.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You don't beat the worst hand they bet.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "“They bet everything” is the table talking.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "It'd fold queen-ten, sure. Kings and sets are also here.",
          },
        ],
        explain:
          "With ace-queen this is a call: it beats queen-ten, queen-jack and king-queen. With queen-jack it's close, because only queen-ten is worse. With a nine it's a donation. If Mug shows you jack-high one day, come back and change the note.",
      },
    ],
  },
  {
    id: "scarf-river",
    table: { spot: scarfBluff },
    tags: {
      level: 2,
      players: ["unknown"],
      street: "river",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "scarf-river",
        think: "choose",
        concepts: ["bluff", "fold-equity", "node"],
        kind: "act",
        prompt:
          "You flopped a straight draw against Scarf. It missed. They've called $15 and $35, and they check the [6c]. $121 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "King-high loses to anything that called twice, and you've been given the answer to this one twice tonight.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.3,
            verdict: "wrong",
            why: "$35 is one more small call. Scarf's good at those.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.85,
            verdict: "best",
            why: "$60 folded second pair and $90 folded top pair, on this street, after these same two calls.",
          },
        ],
        explain:
          "It has to work 46% of the time and there's two-for-two on the exact spot. It'll fail sometimes. You'll see it when it does.",
      },
    ],
  },
  {
    id: "cap-wakes-up",
    table: { spot: capRaises },
    tags: {
      level: 1,
      players: ["unknown"],
      street: "turn",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "cap-wakes-up",
        think: "choose",
        concepts: ["check-raise", "read"],
        kind: "act",
        prompt: "You've bet twice with [Ah Ks] on [Kd Tc 5h 3s]. Cap raises to $120.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Tens, fives, threes. It takes about two seconds.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "$80 now, and the rest on the river, to look at a set.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "Which of Cap's four hands tonight do you think was worse than this one?",
          },
        ],
        explain:
          "Top pair, top kicker, and a fold you shouldn't tell anyone about, because there's nothing to tell.",
      },
    ],
  },
  {
    id: "mug-shakes",
    table: { spot: mugShakes },
    tags: { level: 1, players: ["unknown"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "mug-shakes",
        think: "choose",
        concepts: ["read", "3-bet"],
        kind: "act",
        prompt:
          "You look down at [Kc Kh]. Mug raises to $10, and you notice their hand's trembling.",
        options: [
          { id: "fold", act: "fold", verdict: "wrong", why: "Kings. No." },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You've let a wobble talk you out of $25. It was wobbling when they stacked their chips as well.",
          },
          {
            id: "raise",
            act: "raise",
            to: 35,
            verdict: "best",
            why: "What you'd do on any other night.",
          },
        ],
        explain:
          "They shake. That's their normal. And even if it weren't, this isn't close enough for a tell to have a say.",
      },
    ],
  },
  {
    id: "cap-advert",
    table: { spot: capAdvert },
    tags: {
      level: 2,
      players: ["unknown"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "cap-advert",
        think: "choose",
        concepts: ["showdown", "bluff-catcher"],
        kind: "act",
        prompt:
          "Cap has just shown the table a nine-high bluff that nobody called. Now Cap bets three streets into you: $15, $40, $100 on [Js 8h 3d 5c Qh]. You have [Ac Jc].",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "A person who plays four hands a night has bet three times, ten minutes after telling everyone they bluff.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You're setting one hand they chose to show against two hours of folding.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "Eights and queens aren't going to be bluffed off by the person they invited.",
          },
        ],
        explain:
          "The nine-high proves Cap can do it. It doesn't say how often, and Cap picked the hand you got to see. If you'd called and *then* seen nine-high, it would count for more, and you'd at least stop to think here.",
      },
    ],
  },
  {
    id: "mug-checks",
    table: { spot: mugChecks },
    tags: {
      level: 3,
      players: ["unknown"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "mug-checks",
        think: "choose",
        concepts: ["line", "bluff", "fold-equity"],
        kind: "act",
        prompt:
          "Mug bets the flop on [Ks 8d 6c], you call with a straight draw, and then Mug **checks** the [3d]. The river's the [2s], you missed, and you're first. $49 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Nine-high won't win, and you know where Mug's kings go.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.75,
            verdict: "best",
            why: "A king would have bet the turn. An eight probably would have. What's left folds.",
          },
          {
            id: "huge",
            act: "allin",
            verdict: "wrong",
            why: "$276 to win $49. Ace-queen folds for $35.",
          },
        ],
        explain:
          "Turn it round. The person who bets every decent pair has just told you, by checking, that they haven't got one.",
      },
    ],
  },
  {
    id: "who-are-they",
    tags: { level: 2, players: ["nit", "reg", "rec"] },
    questions: [
      {
        id: "who-are-they",
        think: "read",
        concepts: ["read", "exploit"],
        kind: "sort",
        prompt: "Midnight. Match each plan to the person it's for.",
        buckets: [
          { id: "scarf", label: "Scarf" },
          { id: "cap", label: "Cap" },
          { id: "mug", label: "Mug" },
        ],
        items: [
          {
            id: "turn-big",
            label: "Big value bets on the turn, bluffs on the river",
            in: "scarf",
            why: "A rec who calls early and quits late. Most of the table will call this a station.",
          },
          {
            id: "steal",
            label: "Raise the blinds, fold to any raise",
            in: "cap",
            why: "The nit. One bluff they chose to show doesn't change much.",
          },
          {
            id: "good-pairs",
            label: "Call three streets with a good top pair, not with second pair",
            in: "mug",
            why: "A reg who bets thin. The table still thinks it's a maniac.",
          },
          { id: "bluff-check", label: "Bluff when they check", in: "mug" },
          { id: "small-river", label: "One pair is worth two bets and a small one", in: "cap" },
        ],
        explain:
          "Three people, and the first word most of us would've used for each of them (loose, sneaky, crazy) would have lost you money. What you used instead was about ten things you saw.",
      },
      {
        id: "next-week",
        think: "choose",
        concepts: ["read", "node"],
        kind: "say",
        prompt:
          "They're all coming back next week. Write your note on one of them: two sentences, and what would make you tear it up.",
        model:
          "Mug bets one good pair on all three streets and hasn't shown a bluff, so I call with good top pairs, fold second pair, and bluff when Mug checks. If I ever see a river bet with nothing in it, I start again.",
        points: [
          "Something you saw, with the street and the cards",
          "What you'll do about it",
          "What would prove you wrong",
        ],
        explain:
          "Two sentences and an “unless”. You'll have forgotten the boards by Tuesday, but you'll still have that.",
      },
    ],
  },
];

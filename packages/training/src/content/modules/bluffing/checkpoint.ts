import type { Spot } from "../../../spot";
import type { DrillItem } from "../../types";
import { LAST_TO_ACT } from "./spots";

/** Four of these are bluffs: nitAce, queenJackPairedRiver, eightSevenReg, and sixFiveNine for a little. */
export const nitAce: Spot = {
  id: "bluffing.cp-76-nit-ace",
  hero: "BTN",
  cards: "7s 6s",
  villains: {
    BB: {
      type: "nit",
      notes:
        "Earlier the turn checked through, somebody bet the river, and he folded ace-nine face up on an ace-high board.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac Td 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Ks", acts: "BB check, BTN check" },
    river: { card: "2h", acts: "BB check" },
  },
};
export const kingTenHearts: Spot = {
  id: "bluffing.cp-kt-hearts",
  stack: 300,
  hero: "CO",
  cards: "Kh Th",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Qh 7h 2s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "9c", acts: "BB check, CO bet 40, BB call" },
    river: { card: "Qd", acts: "BB check" },
  },
};
export const queenJackDressed: Spot = {
  id: "bluffing.cp-qj-king-high",
  stack: 300,
  hero: "BTN",
  cards: "Qc Jc",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["calls-any-size"],
      notes:
        "Neat stacks, raises a normal amount, talks a good game. Called $90 on a river with fourth pair, and $140 with second pair half an hour later.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8d 4c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "6h", acts: "BB check" },
  },
};
export const aceKingHigh: Spot = {
  id: "bluffing.cp-ak-high",
  hero: "HJ",
  cards: "As Kd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Jh 7c 3s", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "3d", acts: "BB check, HJ check" },
    river: { card: "2c", acts: "BB check" },
  },
};
/** The river from bet-sizing.two-targets, with nothing in your hand. */
export const queenJackPairedRiver: Spot = {
  id: "bluffing.cp-qj-paired-river",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    CO: { type: "rec", notes: "Can fold a big pair on an ugly board if it costs enough." },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "5h 4c 2h", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "4d", acts: "CO check, BTN bet 95, CO call" },
    river: { card: "6h", acts: "CO check" },
  },
};
export const eightSevenReg: Spot = {
  id: "bluffing.cp-87-reg",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "8c 7c",
  villains: {
    BB: {
      type: "reg",
      notes: "Folded third pair to a normal river bet an hour ago, without much of a think.",
    },
  },
  line: {
    pre: "CO raise 15, BB call",
    flop: { cards: "Td 6c 3s", acts: "BB check, CO bet 20, BB call" },
    turn: { card: "Kc", acts: "BB check, CO bet 55, BB call" },
    river: { card: "Ad", acts: "BB check" },
  },
};
export const sixFiveNine: Spot = {
  id: "bluffing.cp-65-nine-pairs",
  stack: 300,
  hero: "BTN",
  cards: "6c 5c",
  villains: { SB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, SB call",
    flop: { cards: "9c 7d 2c", acts: "SB check, BTN bet 12, SB call" },
    turn: { card: "Js", acts: "SB check, BTN bet 30, SB call" },
    river: { card: "9h", acts: "SB check" },
  },
};
export const nineSevenStranger: Spot = {
  id: "bluffing.cp-97-stranger",
  stack: 300,
  hero: "CO",
  cards: "9h 7h",
  villains: {
    BTN: {
      type: "unknown",
      tendencies: ["calls-any-size"],
      notes:
        "Sat down an hour ago and said he plays tight. Called three streets with king-seven last orbit.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ah Th 4c", acts: "CO bet 12, BTN call" },
    turn: { card: "Js", acts: "CO bet 30, BTN call" },
    river: { card: "4d", acts: "" },
  },
};
export const nineEightTurnRaise: Spot = {
  id: "bluffing.cp-98-raised",
  stack: 300,
  hero: "CO",
  cards: "9s 8s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ks 7d 6h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2c", acts: "BB check, CO bet 30, BB raise 100" },
  },
};
export const ninesQuiet: Spot = {
  id: "bluffing.cp-99-quiet",
  hero: "BTN",
  cards: "9c 9d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs Jh 4d", acts: "BB check, BTN check" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "7s", acts: "BB check" },
  },
};
export const queenJackDiamonds: Spot = {
  id: "bluffing.cp-qj-three-streets",
  stack: 300,
  hero: "CO",
  cards: "Qd Jd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Td 9s 4c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "4h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "Th", acts: "BB check" },
  },
};

export const checkpoint: DrillItem[] = [
  {
    id: "seven-six-nit",
    table: { spot: nitAce },
    questions: [
      {
        id: "who",
        think: "predict",
        concepts: ["nit", "fold-equity"],
        kind: "choice",
        prompt:
          "Ace-ten-four, he called $12. The king came and it went check, check. Now he checks the deuce. You're seven-high with $45 out there. What's he likeliest to have?",
        options: [
          {
            id: "one-pair",
            label: "One pair, mostly an ace he doesn't trust",
            verdict: "best",
            why: "He'd have bet two pair by now, and he'd have folded less than a pair on the flop.",
          },
          {
            id: "trap",
            label: "A set he's waiting with",
            verdict: "wrong",
            why: "He's had two streets to get paid. Once in a while. Not often enough to play around.",
          },
          {
            id: "nothing",
            label: "Nothing at all",
            verdict: "wrong",
            why: "He's a nit and he called a bet.",
          },
        ],
        explain: "Weak aces, pocket pairs, the odd ten. All of it better than yours.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff", "nit"],
        kind: "act",
        prompt: "Your turn.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Seven-high beats nothing he'd call a flop with. But if he keeps all his aces, only about a third of his hands go, and you need 40%.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "It'll do. An ace might pay $15 to stop thinking about it.",
          },
          {
            id: "two-thirds",
            act: "bet",
            size: 0.66,
            verdict: "best",
            why: "Pocket jacks, nines and ten-x are gone, and you've watched him fold ace-nine in just this spot.",
          },
        ],
        explain:
          "The hands that fold: pocket jacks and nines, a ten, and his weak aces. Ace-queen and ace-jack stay. That's about half, and it needs 40%. The weak aces are what put it over, so without that fold you saw, it's a coin toss. If he'd called the turn too, you'd check.",
      },
    ],
    tags: { level: 2, players: ["nit"], street: "river", depth: "normal", ...LAST_TO_ACT },
  },
  {
    id: "king-ten-hearts",
    table: { spot: kingTenHearts },
    questions: [
      {
        id: "turn",
        at: { street: "turn", acts: 1 },
        think: "choose",
        concepts: ["semi-bluff", "barrel"],
        kind: "act",
        prompt:
          "Queen-seven-deuce, two hearts, and you've got two of them. He called $15. The nine gives you a gutshot as well. He checks, $55.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Twelve cards make your hand and this one's free. You let ace-high and the sevens off.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.73,
            verdict: "best",
            why: "Ace-high and weak sevens go, and when they don't you've got nine hearts and three jacks.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "$273 into $55. What calls that has you crushed until you hit.",
          },
        ],
        explain:
          "He folds about four times in ten and you get there about one time in four when he doesn't. Either one alone wouldn't pay for the bet.",
      },
      {
        id: "who",
        think: "predict",
        concepts: ["fold-equity", "paired-board"],
        kind: "pick",
        prompt:
          "He called $15 and $40. The queen pairs. You're thinking about a pot-size bet. Which of these go away?",
        options: [
          {
            id: "hearts",
            label: "Missed hearts",
            right: true,
            why: "Yes, though you're holding two of them.",
          },
          {
            id: "straights",
            label: "Jack-ten and ten-eight",
            right: true,
            why: "Yes, though you've got a ten.",
          },
          { id: "queens", label: "Queens", right: false, why: "Trips." },
          { id: "nines", label: "Nines", right: false, why: "Two pair now, and most of them pay." },
        ],
        explain:
          "The hands that fold are the hands you're holding pieces of, and everything with a queen just got a lot better.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["unblock", "bluff"],
        kind: "act",
        prompt: "$135 in the middle. King-high.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "King-high wins about one in ten, and there isn't much in there to fold.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "About the same as checking. It only talks to missed draws, and you have some of those yourself.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1,
            verdict: "wrong",
            why: "You need half. The queens were a good part of his range, and they aren't in that half.",
          },
        ],
        explain:
          "Bad river, wrong cards. If the river had been a trey you could argue. Here you check and say “nice hand”.",
      },
    ],
    tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
  },
  {
    id: "queen-jack-king-high",
    table: { spot: queenJackDressed },
    questions: [
      {
        id: "who",
        think: "predict",
        concepts: ["fold-equity", "read"],
        kind: "choice",
        prompt:
          "King-eight-four-deuce-six. He's called $10 and $25. Which better hand folds to a proper river bet from you?",
        options: [
          {
            id: "none",
            label: "None I can count on",
            verdict: "best",
            why: "He's called a river with fourth pair. Pairs are nearly all he has on a board with no draws.",
          },
          {
            id: "eights",
            label: "Eights, if it's big enough",
            verdict: "wrong",
            why: "He paid $140 with second pair half an hour ago.",
          },
          {
            id: "kings",
            label: "King-x with a bad kicker",
            verdict: "wrong",
            why: "From a man who won't fold an eight?",
          },
        ],
        explain: "Look at what he's done, not how he stacks his chips.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["station", "bluff"],
        kind: "act",
        prompt: "$91, queen-high.",
        options: [
          { id: "check", act: "check", verdict: "best", why: "No names, no bluff." },
          {
            id: "most",
            act: "bet",
            size: 0.66,
            verdict: "wrong",
            why: "He'll call with a four. He'll even be right.",
          },
          {
            id: "over",
            act: "bet",
            size: 1.5,
            verdict: "wrong",
            why: "The size was never what he was thinking about.",
          },
        ],
        explain:
          "He's a station in a nice shirt. If you'd bluffed him you'd have been fooled by everything except the two hands you saw.",
      },
    ],
    tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
  },
  {
    id: "ace-king-high",
    table: { spot: aceKingHigh },
    questions: [
      {
        id: "lists",
        think: "goal",
        concepts: ["showdown-value"],
        kind: "choice",
        prompt:
          "Jack-seven-trey-trey-deuce. He called the flop, then two checks. If you bet $25 into $41, what are the hands that fold?",
        options: [
          {
            id: "worse",
            label: "Mostly hands ace-king already beats",
            verdict: "best",
            why: "Ace-ten, king-nine, ten-nine, nine-eight. They were losing quietly.",
          },
          {
            id: "sevens",
            label: "Mostly sevens and pocket pairs",
            verdict: "wrong",
            why: "A few. The rest look at $25 and call, on a board this harmless.",
          },
          { id: "jacks", label: "Mostly jacks", verdict: "wrong", why: "Top pair for $25? No." },
        ],
        explain: "Two lists, nearly the same hands on both.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["showdown-value", "bluff"],
        kind: "act",
        prompt: "So?",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "The best nothing in the deck wins nearly half of these by itself.",
          },
          {
            id: "two-thirds",
            act: "bet",
            size: 0.66,
            verdict: "wrong",
            why: "It gets folds, from people you'd have beaten.",
          },
          {
            id: "over",
            act: "bet",
            size: 2,
            verdict: "wrong",
            why: "To get a seven out? For $80 to win $41, with a hand that was winning half the time?",
          },
        ],
        explain: "With nine-eight in your hand this same bet is a good one.",
      },
    ],
    tags: { level: 1, players: ["rec"], street: "river", depth: "normal", ...LAST_TO_ACT },
  },
  {
    id: "queen-jack-flush-river",
    table: { spot: queenJackPairedRiver },
    questions: [
      {
        id: "sort",
        think: "predict",
        concepts: ["fold-equity", "value-target"],
        kind: "sort",
        prompt:
          "A re-raised pot, five-four-deuce, a four, then the six of hearts. He's called $50 and $95 and checks. What does each group do if you bet $450?",
        buckets: [
          { id: "folds", label: "Folds" },
          { id: "calls", label: "Calls" },
        ],
        items: [
          {
            id: "pairs",
            label: "Pocket sevens to pocket tens",
            hands: "77, 88, 99, TT",
            in: "folds",
            why: "They pay about $275. $450 with four to a straight and three hearts out there is another matter.",
          },
          {
            id: "ace-high",
            label: "Ace-king and ace-queen without two hearts",
            hands: "AKo, AQo",
            in: "folds",
          },
          {
            id: "flushes",
            label: "Heart flushes",
            hands: "AhKh, AhTh, KhTh, AhQh, AhJh, KhQh",
            in: "calls",
          },
          {
            id: "straights",
            label: "Pocket treys",
            hands: "33",
            in: "calls",
            why: "Deuce to six.",
          },
          { id: "boats", label: "6-6, 5-5, 2-2", hands: "66, 55, 22", in: "calls" },
        ],
        explain:
          "The biggest single group is the pocket pairs, and ace-king goes with them. A lot folds here, at the right price.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff", "elastic"],
        kind: "act",
        prompt: "$437 in the middle. Queen-high.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "There's a list, a price and somebody who's been known to fold a pair.",
          },
          {
            id: "value-size",
            act: "bet",
            to: 275,
            verdict: "wrong",
            why: "That's what you bet with a flush, so the pairs call. They will.",
          },
          {
            id: "over-it",
            act: "bet",
            to: 450,
            verdict: "best",
            why: "Just past what a pair of nines can stand. It needs half and the pairs and ace-highs are more than that.",
          },
          {
            id: "all-in",
            act: "allin",
            verdict: "wrong",
            why: "$785 folds the same pairs as $450, and costs $335 more when he's got the flush.",
          },
        ],
        explain:
          "You may remember this river with eight-seven of hearts in your hand, when you wanted the pairs to call. Same number, other side of it.",
      },
    ],
    tags: {
      level: 3,
      players: ["rec"],
      street: "river",
      depth: "deep",
      position: "in",
      pot: "3bet",
      multiway: false,
    },
  },
  {
    id: "eight-seven-reg",
    table: { spot: eightSevenReg },
    questions: [
      {
        id: "turn",
        at: { street: "turn", acts: 1 },
        think: "choose",
        concepts: ["semi-bluff", "scare-card"],
        kind: "act",
        prompt:
          "Ten-six-trey. You bet $20 with a gutshot and the reg called. The king of clubs comes and he checks. $72 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "That king is your sort of card, and it gave you a flush draw. You'll seldom have a better one to bet.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.76,
            verdict: "best",
            why: "Sixes, small pairs and ace-high go now. Tens mostly stay, and you've got nine clubs and three nines against them.",
          },
          {
            id: "huge",
            act: "bet",
            size: 2,
            verdict: "wrong",
            why: "It folds a ten today, for more than you need to pay. And the kings and sets that call you have a lot of your stack.",
          },
        ],
        explain:
          "He folds about half the time here, which pays for the bet before you count a single club. The tens that call are the ones to think about on the river.",
      },
      {
        id: "who",
        think: "read",
        concepts: ["capped", "scare-card"],
        kind: "choice",
        prompt:
          "Ten-six-trey, king, ace. The reg called $20 and $55 and checks. What are most of his hands?",
        options: [
          {
            id: "tens",
            label: "Tens, which have been overtaken twice",
            verdict: "best",
            why: "Top pair on the flop, third pair now. He called the king because he's no pushover. The ace is different.",
          },
          {
            id: "aces",
            label: "Aces that just got there",
            verdict: "wrong",
            why: "Ace-high gave up on the king. He'd need ace-ten or ace-six.",
          },
          {
            id: "kings",
            label: "Kings",
            verdict: "wrong",
            why: "A king-ten here and there. King-queen didn't call the flop.",
          },
        ],
        explain: "What called the flop was tens and sixes, and neither overcard helped them.",
      },
      {
        id: "say",
        think: "choose",
        concepts: ["bluff", "barrel"],
        kind: "say",
        prompt:
          "You have eight-high and $182 in front of you. Say what you'd do and which hand it's aimed at.",
        model:
          "I bet about $120. He's got tens, they were top pair and now there's a king and an ace out there, and I raised before the flop. He's a reg, he can fold third pair. It needs 40% and tens are more than half of him.",
        points: [
          "You named tens, or at least a pair below the king",
          "You had a size and what it needs",
          "You gave a reason he folds, about him or the cards",
          "You knew you'd fold to a raise",
        ],
        explain:
          "Your eight and seven of clubs hold none of his tens and beat nothing. The hand could hardly be better for it.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff"],
        kind: "act",
        prompt: "Now do it.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Two overcards came, you've got nothing, and he's somebody who thinks. When, if not now?",
          },
          { id: "two-thirds", act: "bet", size: 0.66, verdict: "best", why: "Plenty for a ten." },
          {
            id: "pot",
            act: "bet",
            size: 1,
            verdict: "fine",
            why: "Folds the same tens and costs $60 more when he has ace-ten.",
          },
          {
            id: "all-in",
            act: "allin",
            verdict: "wrong",
            why: "$710. He'd start to wonder, and he's paid to.",
          },
        ],
        explain: "The hand that folds: a ten.",
      },
    ],
    tags: { level: 2, players: ["reg"], street: "river", depth: "deep", ...LAST_TO_ACT },
  },
  {
    id: "six-five-nine",
    table: { spot: sixFiveNine },
    questions: [
      {
        id: "river-did",
        think: "predict",
        concepts: ["paired-board", "fold-equity"],
        kind: "choice",
        prompt:
          "Nine-seven-deuce with two clubs, a jack, and now another nine. He called $12 and $30. Who's still there to be bluffed?",
        options: [
          {
            id: "draws",
            label: "Missed clubs and straight draws, and that's all",
            verdict: "best",
            why: "His nines are trips. His sevens have two pair and like it. The draws are as dead as yours.",
          },
          {
            id: "sevens",
            label: "Sevens, now that the board's scary",
            verdict: "wrong",
            why: "It got less scary for them. If you had a nine you'd be the first one tonight, they think.",
          },
          {
            id: "nines",
            label: "Nines with a bad kicker",
            verdict: "wrong",
            why: "Three of a kind with a bad kicker is three of a kind.",
          },
        ],
        explain: "The card took your main target off the board. There's a smaller one left.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff", "break-even"],
        kind: "act",
        prompt: "$106, six-high.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "You can't be blamed for it. You're leaving a few dollars there.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.33,
            verdict: "best",
            why: "It needs one in four, and the busted draws are about a third of him. They don't need to be asked for more.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1,
            verdict: "wrong",
            why: "All the extra money is aimed at nines and sevens.",
          },
        ],
        explain:
          "Thin, small and aimed at the only group that's leaving. A pot-size bet here is a bluff at trips.",
      },
    ],
    tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
  },
  {
    id: "nine-seven-stranger",
    table: { spot: nineSevenStranger },
    questions: [
      {
        id: "act",
        think: "choose",
        concepts: ["read", "bluff"],
        kind: "act",
        prompt:
          "Ace-ten-four, a jack, and the four pairs. Your flush didn't come and you're first to act with nine-high. $107 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "He said tight and showed king-seven. Believe the king-seven.",
          },
          {
            id: "three-quarters",
            act: "bet",
            size: 0.75,
            verdict: "wrong",
            why: "Aces, jacks and tens call. The missed hearts would fold, and you've got two of the hearts.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "“Tight players fold.” He isn't one, he just says so.",
          },
        ],
        explain:
          "Two reasons, and either would do. He doesn't fold pairs, and the hands he would fold are missed hearts, which you're holding.",
      },
      {
        id: "why",
        think: "read",
        concepts: ["read"],
        kind: "choice",
        prompt: "What would you need to see before you bluffed him here?",
        options: [
          {
            id: "fold",
            label: "Him folding a pair on a river",
            verdict: "best",
            why: "The exact thing you'd be asking him to do.",
          },
          {
            id: "tight",
            label: "An hour of him folding before the flop",
            verdict: "wrong",
            why: "That's how he arrives. He's here now.",
          },
          {
            id: "raise",
            label: "Him raising a good hand earlier on",
            verdict: "wrong",
            why: "Useful for reading his calls. It doesn't tell you what he lets go of.",
          },
        ],
        explain: "What people say about their own game is about the game they'd like to have.",
      },
    ],
    tags: {
      level: 2,
      players: ["unknown"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
  },
  {
    id: "turn-raise",
    table: { spot: nineEightTurnRaise },
    questions: [
      {
        id: "act",
        think: "choose",
        concepts: ["semi-bluff", "pot-odds"],
        kind: "act",
        prompt:
          "King-seven-six, deuce. You bet your open-ender twice and he made it $100. $70 to call.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Eight outs is 17% and you need 29. He'd have to give you nearly his whole stack each time you hit.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Closer than it feels, but he has $178 left and you'd need about $157 of it every time.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "He called the flop and then raised a blank. That's two pair or better, and it isn't folding for the rest.",
          },
        ],
        explain:
          "Both your bets were good. This is what the other times look like. Fold, and keep the $70 for the next one.",
      },
    ],
    tags: { level: 2, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
  },
  {
    id: "quiet-nines",
    table: { spot: ninesQuiet },
    questions: [
      {
        id: "act",
        think: "choose",
        concepts: ["showdown-value"],
        kind: "act",
        prompt:
          "Queen-jack-four, deuce, seven. Nobody's put in a dollar since the flop. He checks, you have pocket nines, $21.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "You beat all his ace-highs and small pairs. A jack was never folding.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "Sevens and fours might pay $7. That's a thin value bet, and it's allowed.",
          },
          {
            id: "over",
            act: "bet",
            size: 1.5,
            verdict: "wrong",
            why: "$30 to fold out ace-high. It would work beautifully and win you what you already had.",
          },
        ],
        explain: "Not every river needs an idea.",
      },
    ],
    tags: { level: 1, players: ["rec"], street: "river", depth: "normal", ...LAST_TO_ACT },
  },
  {
    id: "queen-jack-streets",
    whatIf: {
      id: "qj-streets",
      title: "Queen-jack, all the way down",
      start: {
        table: { spot: queenJackDiamonds, at: { street: "flop", acts: 1 } },
        question: {
          id: "flop",
          think: "choose",
          concepts: ["semi-bluff"],
          kind: "act",
          prompt: "Ten-nine-four. You're open-ended with two overcards, and he checks. $21.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "He'll call you light and you'll get there a lot. Build it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.55,
              verdict: "best",
              why: "A few folds, and six good overcards on top of eight straight cards when he calls.",
            },
            {
              id: "over",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "It folds the nines and eights you'd like to charge and keeps the tens.",
            },
          ],
          explain: "Plenty of help if he calls, so you don't need many folds.",
        },
      },
      twists: [
        {
          id: "turn",
          changes: "action",
          next: true,
          from: "last",
          say: "He calls $12. The turn's the [4h]. He checks.",
          table: { spot: queenJackDiamonds, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["barrel", "paired-board"],
            kind: "act",
            prompt: "$45, and the board's paired.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Free card for a good draw. Never terrible.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.66,
                verdict: "best",
                why: "Hardly anyone calls with a four, next to all his tens and nines. The nines and eights are as uncomfortable as they were.",
              },
              {
                id: "over",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "You'd be folding out all the hands a river bluff needs.",
              },
            ],
            explain: "Whose four is it? Almost nobody's. Carry on.",
          },
          shift:
            "Your hand's the same and so are his. A paired board only matters when it's his card that paired.",
        },
        {
          id: "river",
          changes: "action",
          next: true,
          from: "last",
          say: "He calls $30. The river's the [Th]. He checks.",
          table: { spot: queenJackDiamonds },
          question: {
            id: "river",
            think: "choose",
            concepts: ["bluff", "paired-board"],
            kind: "act",
            prompt:
              "$105. No straight, so you've got the board's two pair and a queen, like anyone else with a queen.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "This one is his card. Tens were the biggest group that called twice, and every one of them has a full house.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "At the missed eight-sevens and king-queens. There aren't so many, and you've got a queen and a jack yourself.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "You've got $42 in there and it's calling to you. Don't answer.",
              },
            ],
            explain: "Two paired boards, one hand, and only one of them stopped you.",
          },
          shift:
            "The four changed nothing and the ten changed everything. You'd put in the same $42 either way and it didn't get a vote.",
        },
      ],
      lesson: "Fire, fire, stop. All three for the same reason: where the folding hands were.",
    },
    questions: [],
    tags: { level: 2, players: ["rec"], street: "flop", depth: "deep", ...LAST_TO_ACT },
  },
];

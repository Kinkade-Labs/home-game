import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";
import { tags } from "./spots";

const recSpades: Spot = {
  id: "ranging.check-rec-spades",
  stack: 300,
  hero: "BTN",
  cards: "Ah Ks",
  villains: {
    BB: { type: "rec", notes: "Check-raised two pair on a flop with a flush draw earlier." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9s 8s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "3d", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "7s", acts: "BB check" },
  },
};
const nitStory: Spot = {
  id: "ranging.check-nit-story",
  stack: 300,
  hero: "BB",
  cards: "Kd Qd",
  villains: {
    UTG: {
      type: "nit",
      notes:
        "Bets two streets with any big pair: showed tens doing it, then queens, both under a king. The two third bets you've seen were aces and a set.",
    },
  },
  line: {
    pre: "UTG raise 10, BB call",
    flop: { cards: "Ks 8h 3d", acts: "BB check, UTG bet 12, BB call" },
    turn: { card: "6c", acts: "BB check, UTG bet 35, BB call" },
    river: { card: "2h", acts: "BB check, UTG bet 90" },
  },
};
const regStory: Spot = {
  id: "ranging.check-reg-story",
  stack: 300,
  hero: "BTN",
  cards: "Js Jd",
  villains: {
    CO: {
      type: "reg",
      notes: "Bets every flop small. Showed a missed draw after a big river bet.",
    },
  },
  line: {
    pre: "CO raise 8, BTN call",
    flop: { cards: "9h 6h 2c", acts: "CO bet 6, BTN call" },
    turn: { card: "4s", acts: "CO check, BTN check" },
    river: { card: "Kc", acts: "CO bet 50" },
  },
};
const acesTurnedOver: Spot = {
  id: "ranging.check-second-nine",
  hero: "CO",
  cards: "Ad Ac",
  villains: {
    BB: { type: "rec", notes: "Two hours in. Hasn't bet first into anybody until now." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9c 8h 3s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "2d", acts: "BB check, CO bet 35, BB call" },
    river: { card: "9h", acts: "BB bet 90" },
  },
};
const quietFlat: Spot = {
  id: "ranging.check-quiet-board",
  hero: "HJ",
  cards: "Ad Qc",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 10, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Qh 7c 2d", acts: "HJ bet 14, BTN call" },
    turn: { card: "4s", acts: "" },
  },
};
const loudFlat = vary(quietFlat, {
  id: "ranging.check-loud-board",
  line: {
    flop: { cards: "Qh Jh 9d", acts: "HJ bet 14, BTN call" },
    turn: { card: "4s", acts: "" },
  },
});
const quietTrap = vary(quietFlat, {
  id: "ranging.check-loud-trap",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Flopped a straight on this kind of board last week and called three streets.",
    },
  },
  line: {
    flop: { cards: "Qh Jh 9d", acts: "HJ bet 14, BTN call" },
    turn: { card: "4s", acts: "" },
  },
});
const smallAndLast: Spot = {
  id: "ranging.check-small-and-last",
  hero: "BB",
  cards: "9d 8d",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ac 9h 5s", acts: "BB check, CO check" },
    turn: { card: "3c", acts: "BB check, CO check" },
    river: { card: "Td", acts: "BB check, CO bet 7" },
  },
};
const squeeze: Spot = {
  id: "ranging.check-who-has-what",
  stack: 300,
  hero: "SB",
  cards: "Kc Kh",
  villains: {
    HJ: { type: "maniac" },
    BTN: { type: "reg", notes: "Has re-raised the maniac three times tonight." },
  },
  line: { pre: "HJ raise 12, CO fold, BTN call" },
};
const heartBlocker: Spot = {
  id: "ranging.check-ace-of-hearts",
  hero: "BTN",
  cards: "Ah Jd",
  villains: {
    BB: { type: "station", notes: "Three rivers bet tonight. A flush, a set, a flush." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8h 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "3c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "6h", acts: "BB bet 60" },
  },
};
const plainCall: Spot = {
  id: "ranging.check-plain-one",
  hero: "BTN",
  cards: "Ks Jc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7c 4h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "9s", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 20" },
  },
};
const checksTwice: Spot = {
  id: "ranging.check-twice",
  stack: 250,
  hero: "BB",
  cards: "6c 5c",
  villains: { BTN: { type: "reg" } },
  line: {
    pre: "BTN raise 8, BB call",
    flop: { cards: "Ts 9s 7d", acts: "BB check, BTN check" },
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "Kd", acts: "" },
  },
};

/** Whole hands and single spots, mixed. Nearly all of it asks what they have. */
export const CHECKPOINT: DrillItem[] = [
  {
    id: "rec-three-streets",
    table: { spot: recSpades },
    tags: tags(2, "river", "in", ["rec"]),
    questions: [
      {
        id: "flop",
        think: "read",
        at: { street: "flop", acts: 3 },
        concepts: ["range", "capped"],
        kind: "choice",
        prompt:
          "You raised, she called in the big blind. Flop [Kh 9s 8s], she check-calls $15. Choose her range.",
        options: [
          {
            id: "with-top",
            label: "All of that plus sets and two pair",
            verdict: "wrong",
            why: "You've seen what she does with two pair on a board like this.",
          },
          {
            id: "middle",
            label: "Kings, nines, eights, spades, straight draws",
            verdict: "best",
            why: "Wet board, first to act, someone who raises two pair. The top and the bottom are gone.",
          },
          {
            id: "tight",
            label: "Good kings and flush draws only",
            verdict: "wrong",
            why: "For $15 she's keeping her nines and eights. She's a rec with a pair.",
          },
        ],
        explain: "One pair and draws. Remember which draws.",
      },
      {
        id: "turn",
        think: "read",
        at: { street: "turn", acts: 3 },
        concepts: ["range"],
        kind: "choice",
        prompt: "The turn is the [3d]. She check-calls $35. Now?",
        options: [
          {
            id: "same",
            label: "Exactly the same as on the flop",
            verdict: "wrong",
            why: "The three didn't move it. $35 did.",
          },
          {
            id: "trimmed",
            label: "The same list with the weak pairs trimmed off",
            verdict: "best",
            why: "The card did nothing. The price took out the eights and the worst nines.",
          },
          {
            id: "strong",
            label: "Two pair or better: she's called twice",
            verdict: "wrong",
            why: "Nothing got stronger. Those raised the flop, and a three doesn't make any new ones worth having.",
          },
        ],
        explain: "Kings, good nines, spades, J-T. The draws have paid full price twice.",
      },
      {
        id: "river",
        think: "read",
        concepts: ["uncapped", "flush-draw"],
        kind: "choice",
        prompt: "River [7s]. She checks. Which of these is her range now?",
        options: [
          {
            id: "capped",
            label: "One pair. She was capped on the flop",
            verdict: "wrong",
            why: "She was. That's the card you should have been saying out loud since then.",
          },
          {
            id: "all-flush",
            label: "Nearly all flushes and straights",
            verdict: "wrong",
            why: "There are plenty of K-Q, K-J, K-T still here. 24 of them, against 14 suited spades.",
          },
          {
            id: "mixed",
            label: "One pair, and a good handful of flushes and straights",
            verdict: "best",
            why: "Spades and J-T both got there, and nobody had to do anything for it.",
          },
        ],
        explain:
          "Two cards moved it, two calls trimmed it. You're still ahead of the kings and behind a lot more than you were a minute ago.",
      },
    ],
  },
  {
    id: "loud-and-quiet",
    whatIf: {
      id: "three-flops",
      title: "He calls $14 on the button",
      start: {
        table: { spot: quietFlat, at: { street: "turn", acts: 0 } },
        question: {
          id: "quiet",
          think: "read",
          concepts: ["capped", "dry"],
          kind: "choice",
          prompt: "You bet A-Q on [Qh 7c 2d] and he didn't raise. Can he have a set?",
          options: [
            {
              id: "no",
              label: "No, he'd have raised it",
              verdict: "wrong",
              why: "To protect it from what?",
            },
            {
              id: "yes",
              label: "Yes, as easily as before he called",
              verdict: "best",
              why: "No draws, last to act. Sets wait here.",
            },
            {
              id: "likely",
              label: "It's his most likely hand",
              verdict: "wrong",
              why: "Six combos, next to a lot of queens, sevens and pocket pairs.",
            },
          ],
          explain: "The call took away his misses and nothing else.",
        },
      },
      twists: [
        {
          id: "loud",
          changes: "board",
          from: "start",
          say: "Same bet, same call. The flop was [Qh Jh 9d].",
          table: { spot: loudFlat, at: { street: "turn", acts: 0 } },
          question: {
            id: "loud",
            think: "read",
            concepts: ["capped", "wet"],
            kind: "choice",
            prompt: "And now, can he have a set or a straight?",
            options: [
              {
                id: "less",
                label: "Much less often: this board makes them hurry",
                verdict: "best",
                why: "Any heart, ten, king or eight. Most recs get it in while they can.",
              },
              {
                id: "same",
                label: "Same as on the quiet flop. It's still only a call",
                verdict: "wrong",
                why: "He turned down a raise that big hands badly want here.",
              },
              {
                id: "more",
                label: "More often. The board is full of them",
                verdict: "wrong",
                why: "It's full of ways to make them, and they'd have raised.",
              },
            ],
            explain:
              "Being last to act lets him wait a little more than the big blind could. It's still a board to be nervous on.",
          },
          shift:
            "One word, “call”, and two different meanings. The board told his big hands what to do.",
        },
        {
          id: "trap",
          changes: "player",
          from: "last",
          say: "Same loud flop. You remember he flopped a straight on one like it last week and called three streets.",
          table: { spot: quietTrap, at: { street: "turn", acts: 0 } },
          question: {
            id: "trap",
            think: "read",
            concepts: ["slowplay", "uncapped"],
            kind: "choice",
            prompt: "What does his call say now?",
            options: [
              {
                id: "nothing-top",
                label: "Nothing about the top. It's all still possible",
                verdict: "best",
                why: "You watched his big hands call. So a call can't rule them out.",
              },
              {
                id: "capped",
                label: "He's capped. The board's too wet to wait",
                verdict: "wrong",
                why: "It was too wet last week.",
              },
              {
                id: "straight",
                label: "He's got a straight",
                verdict: "wrong",
                why: "He *can* have one again. He still has queens and draws far more often.",
              },
            ],
            explain: "What you saw beats what the board says most people do.",
          },
          shift:
            "The board didn't change. One showdown put the top back where the board had taken it off.",
        },
      ],
      lesson:
        "A call says what it says because of what the big hands *would* have done. Board first, then the person, and the person wins.",
    },
    questions: [],
    tags: tags(2, "turn", "out", ["rec"], { depth: "normal" }),
  },
  {
    id: "who-has-what",
    table: { spot: squeeze },
    tags: tags(2, "pre", "out", ["maniac", "reg"], { pot: undefined }),
    questions: [
      {
        id: "sort",
        think: "read",
        concepts: ["capped", "range"],
        kind: "sort",
        prompt:
          "The maniac opens to $12, the reg just calls on the button. You're in the small blind. Whose hand could each of these be?",
        buckets: [
          { id: "maniac", label: "The maniac's" },
          { id: "reg", label: "The reg's" },
          { id: "neither", label: "Neither's, really" },
        ],
        items: [
          {
            id: "aces",
            label: "A-A",
            in: "maniac",
            why: "He opens it like he opens everything. The reg would have re-raised, as he's done three times.",
          },
          {
            id: "sevens",
            label: "7-7",
            in: ["reg", "maniac"],
            why: "The best single guess for the reg. The maniac can have it too.",
          },
          { id: "t9", label: "T-9 suited", in: ["reg", "maniac"] },
          { id: "j6", label: "J-6 suited", in: "maniac" },
          {
            id: "k2",
            label: "K-2 offsuit",
            in: ["maniac", "neither"],
            why: "The maniac at a push. Not the reg.",
          },
        ],
        explain:
          "The wide player's uncapped and the good player isn't. That feels backwards until you ask what each of them would have done with aces.",
      },
    ],
  },
  {
    id: "nit-three-bets",
    table: { spot: nitStory },
    tags: tags(2, "river", "out", ["nit"]),
    questions: [
      {
        id: "flop",
        think: "read",
        at: { street: "flop", acts: 2 },
        concepts: ["nit", "range"],
        kind: "choice",
        prompt:
          "A nit raises under the gun and bets $12 on [Ks 8h 3d]. You have K-Q. What's his range at this point?",
        options: [
          {
            id: "kings",
            label: "Only hands that beat K-Q",
            verdict: "wrong",
            why: "Too soon. Queens, jacks and A-Q bet this as well.",
          },
          {
            id: "wide",
            label: "Anything. It's a c-bet",
            verdict: "wrong",
            why: "Anything he *opened*, and that's a short list.",
          },
          {
            id: "all",
            label: "Most of what he opened up front",
            verdict: "best",
            why: "Big pairs, A-K, A-Q, tens. One small bet on a dry board, and nearly all of it fires once.",
          },
        ],
        explain: "Short, strong, and not yet narrowed.",
      },
      {
        id: "turn",
        think: "read",
        at: { street: "turn", acts: 2 },
        concepts: ["nit", "barrel"],
        kind: "choice",
        prompt: "Turn [6c]. He bets $35 into $45. Go by what you've seen him do. What came out?",
        options: [
          {
            id: "nothing",
            label: "Nothing. The six didn't help him",
            verdict: "wrong",
            why: "It didn't. The second bet did the cutting, not the card.",
          },
          {
            id: "top",
            label: "The sets. They'd slow down",
            verdict: "wrong",
            why: "On a board where you've shown you have something? He's betting.",
          },
          {
            id: "worse",
            label: "A-Q, nines and the rest of the one-bet hands",
            verdict: "best",
            why: "Those tried once and stopped. His tens, jacks and queens are still going.",
          },
        ],
        explain:
          "What's left is about 18 hands that beat you, aces, A-K and sets, and 15 pairs under the king. You need 30% for the $35 and you've got around 45, so you call. From a nit who stops with queens here, it'd be the 18 and nothing else, and you'd be folding now instead of on the river.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["nit", "polar"],
        kind: "act",
        prompt: "River [2h]. He bets $90 into $115.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Which hand that you beat bets three times, and more each time?",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You need 30%. The pairs you were calling for on the turn don't bet this one. It's aces, ace-king and sets.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "It folds out hands he doesn't have.",
          },
        ],
        explain:
          "It's boring and it's right. The second bet still had queens and tens in it, so you called. The third one doesn't, so you don't. Same hand, same man, one more bet.",
      },
    ],
  },
  {
    id: "second-nine",
    table: { spot: acesTurnedOver },
    tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
    questions: [
      {
        id: "count",
        think: "read",
        concepts: ["combo", "trips"],
        kind: "sort",
        prompt:
          "She check-called twice on [9c 8h 3s 2d]. The [9h] comes and for the first time all night she bets first: $90. Put her hands where they belong.",
        buckets: [
          { id: "bets", label: "Bets $90 here" },
          { id: "checks", label: "Checks again" },
        ],
        items: [
          {
            id: "straight-draws",
            label: "J-T that missed",
            hands: "JT",
            in: "checks",
            why: "A few recs would fire this one. She hasn't bet first in two hours.",
          },
          {
            id: "nines",
            label: "Nines: A-9, K-9, Q-9, J-9, T-9",
            hands: "A9, K9s, Q9s, J9s, T9",
            in: "bets",
          },
          {
            id: "tens-jacks",
            label: "J-J and T-T",
            hands: "JJ, TT",
            in: "checks",
            why: "They've been hoping for a cheap showdown since the flop.",
          },
          { id: "nine-eight", label: "9-8", hands: "98", in: "bets" },
          { id: "eights", label: "A-8, K-8, 8-7", hands: "A8, K8s, 87s", in: "checks" },
        ],
        explain:
          "Two dozen combos bet and they all beat aces. The nine turned her second-best hands into the best ones, and she stopped being shy the moment it did.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["trips", "bet-sizing-tell"],
        kind: "act",
        prompt: "$90 to call into $211. You have aces.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You need 30%, and you'd need J-T or an eight to be doing this. She checks those.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Fine against somebody who leads rivers with air. You've seen two hours of her not doing it.",
          },
          { id: "raise", act: "allin", verdict: "wrong", why: "A nine is not going anywhere." },
        ],
        explain:
          "24 hands bet for value, so you'd need 11 misses next to them to get your 30%. That's 11 of the 16 J-Ts, from somebody you've watched check for two hours. That's what you'd have to believe.",
      },
    ],
  },
  {
    id: "reg-changes-shape",
    table: { spot: regStory },
    tags: tags(3, "river", "in", ["reg"]),
    questions: [
      {
        id: "flop",
        think: "read",
        at: { street: "flop", acts: 1 },
        concepts: ["range"],
        kind: "choice",
        prompt:
          "He opens the cutoff and bets $6 on [9h 6h 2c], as he does on every flop. What do you know?",
        options: [
          {
            id: "nothing",
            label: "What he opened, and nothing new",
            verdict: "best",
            why: "A bet he makes with everything removes nothing.",
          },
          {
            id: "weak",
            label: "That he's weak: it's small",
            verdict: "wrong",
            why: "It's small every time, so the size is no help.",
          },
          {
            id: "strong",
            label: "That he has a nine or better",
            verdict: "wrong",
            why: "He'd have to check the rest for that.",
          },
        ],
        explain: "Write down zero and keep your jacks.",
      },
      {
        id: "turn",
        think: "read",
        at: { street: "turn", acts: 1 },
        concepts: ["condensed", "showdown-value"],
        kind: "choice",
        prompt: "Turn [4s]. This time he checks. Better: what shape is he now?",
        options: [
          {
            id: "middle",
            label: "Mostly middle, and lighter at the top",
            verdict: "best",
            why: "Middling pairs, ace-high, some misses. Overpairs and sets wanted a second bet with two hearts out.",
          },
          {
            id: "linear",
            label: "Unchanged. He's only slowing down",
            verdict: "wrong",
            why: "Slowing down is an action. Ask who does it.",
          },
          {
            id: "monster",
            label: "Trapping, mostly",
            verdict: "wrong",
            why: "On a board with a flush draw, that's the rare case.",
          },
        ],
        explain: "The first informative thing he's done in the hand was not betting.",
      },
      {
        id: "river",
        think: "read",
        concepts: ["polar", "bluff-catcher"],
        kind: "choice",
        prompt: "River [Kc], and he bets $50 into $31. What does that make your jacks?",
        options: [
          {
            id: "good",
            label: "A strong pair that's ahead of his middle pairs",
            verdict: "wrong",
            why: "It's ahead of them, and they checked.",
          },
          {
            id: "dead",
            label: "Dead. He has the king",
            verdict: "wrong",
            why: "Sometimes. He's also the man who showed you a missed draw at this size.",
          },
          {
            id: "catcher",
            label: "A hand that only beats a bluff, same as nines would be",
            verdict: "best",
            why: "Tens and eights aren't betting $50. It's a king or it's a missed draw.",
          },
        ],
        explain:
          "The middle left, so it's polar. Whether to call is about how often he's got hearts that missed. You've seen it once, and none of your cards is a heart, which helps a little.",
      },
    ],
  },
  {
    id: "seven-dollars",
    table: { spot: smallAndLast },
    tags: tags(1, "river", "out", ["rec"], { depth: "normal" }),
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["bet-sizing-tell", "thin-value"],
        kind: "choice",
        prompt:
          "It's checked twice on [Ac 9h 5s 3c]. The [Td] comes, you check, and he bets $7 into $21. What is it, most of the time?",
        options: [
          {
            id: "steal",
            label: "King-high having a go",
            verdict: "fine",
            why: "It's in there. $7 doesn't buy many pots, and he'd have seen a free showdown.",
          },
          {
            id: "small-pair",
            label: "A pair that wants one small call",
            verdict: "best",
            why: "A ten, or a shy ace. He could have turned his cards over for nothing. He's asking to be called instead.",
          },
          {
            id: "monster",
            label: "A set, playing you along",
            verdict: "wrong",
            why: "It had two streets to start building something.",
          },
        ],
        explain: "Small, last to act, on the river. That's when small usually has something.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["pot-odds"],
        kind: "act",
        prompt: "$7 to call with your pair of nines.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "You're probably behind. It isn't a crime.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You need one win in five. King-high and a worse pair get you about there, and you see his hand.",
          },
          {
            id: "raise",
            act: "raise",
            size: 1,
            verdict: "wrong",
            why: "You'd be bluffing with a hand that sometimes wins, at somebody who wanted a call.",
          },
        ],
        explain: "A small one, and close. If he'd bet $20 it'd be an easy fold.",
      },
    ],
  },
  {
    id: "ace-of-hearts",
    table: { spot: heartBlocker },
    tags: tags(2, "river", "in", ["station"], { depth: "normal" }),
    questions: [
      {
        id: "argument",
        think: "read",
        concepts: ["blocker", "station"],
        kind: "choice",
        prompt:
          "The station check-called twice, then the [6h] came and he bets $60 first. You have [Ah Jd]. Your friend says: “You've got the ace of hearts, he's less likely to have it.” What's the right reply?",
        options: [
          {
            id: "good-point",
            label: "Good point, that makes it a call",
            verdict: "wrong",
            why: "It's a call if there's a pile of bluffs to beat. He hasn't shown you one.",
          },
          {
            id: "bluffs",
            label: "Compared with what? There's nothing else he bets",
            verdict: "best",
            why: "Three river bets tonight, three real hands. Take a few flushes out and it's flushes and sets.",
          },
          {
            id: "no-effect",
            label: "The ace doesn't remove anything",
            verdict: "wrong",
            why: "It does. It removes A-x of hearts, and that's a good few combos. It just doesn't help.",
          },
        ],
        explain: "The friend's sum is right and his conclusion isn't. There's only one pile.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["station"],
        kind: "act",
        prompt: "$60 into $121.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "When he bets, he has it. It's the cheapest information in the building.",
          },
          { id: "call", act: "call", verdict: "wrong", why: "You're paying for confirmation." },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "Representing the nut flush to a man who doesn't fold.",
          },
        ],
        explain: "Against a reg this would be a conversation.",
      },
    ],
  },
  {
    id: "plain-one",
    table: { spot: plainCall },
    tags: tags(1, "river", "in", ["rec"], { depth: "normal" }),
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["range", "bet-sizing-tell"],
        kind: "sort",
        prompt:
          "[Kd 7c 4h], she calls $14. [9s], check, check. [2d], and she leads $20 into $49. Which of her hands do you beat with K-J?",
        buckets: [
          { id: "beat", label: "You beat it" },
          { id: "lose", label: "You don't" },
        ],
        items: [
          { id: "worse-kings", label: "K-T, K-8", hands: "KT, K8s", in: "beat" },
          {
            id: "nines",
            label: "9-7 suited",
            hands: "97s",
            in: "lose",
            why: "Two pair on the turn.",
          },
          { id: "sevens", label: "Sevens: A-7, 8-7, 7-6", hands: "A7s, 87s, 76s", in: "beat" },
          { id: "better", label: "K-Q", hands: "KQ", in: "lose" },
          { id: "pairs", label: "8-8, 6-6, 5-5", hands: "88, 66, 55", in: "beat" },
        ],
        explain: "Lots of small pairs, a few worse kings, not much that beats you.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["pot-odds"],
        kind: "act",
        prompt: "$20 to you.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You need 22% and you're ahead of most of it.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "No trick. Top pair, small bet, ordinary player.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "fine",
            why: "Some of her sevens pay a bit more. You'll hear from K-Q and 9-7 as well.",
          },
        ],
        explain: "Not every river has a story. This one's a call.",
      },
    ],
  },
  {
    id: "two-taps",
    table: { spot: checksTwice, at: { street: "river", acts: 0 } },
    tags: tags(2, "river", "out", ["reg"], { depth: "normal" }),
    questions: [
      {
        id: "cut",
        think: "read",
        concepts: ["capped", "range"],
        kind: "range",
        prompt:
          "A reg raised the button, then checked behind on [Ts 9s 7d] and again on the [2h]. Below is a slice of what he opened. Take out what he'd have bet by now.",
        hint: "Which of these would hate to give away two free cards on that board?",
        start: "TT+, 99, 77, ATs, KTs, QTs, T9s, AK, AQ, A5s-A2s, KQ, 55-33, K5s, Q6s",
        must: "AQ, AK, A5s-A2s, 55-33, K5s, Q6s",
        not: "JJ+, TT, 99, 77, T9s",
        explain:
          "Overpairs, sets and two pair go. The single tens would mostly have bet once too. What's left is ace-high, king-high and little pairs, with the kings freshly paired on the river.",
      },
      {
        id: "sure",
        think: "read",
        concepts: ["capped"],
        kind: "choice",
        prompt: "How sure are you, compared with if he'd only checked once?",
        options: [
          {
            id: "same",
            label: "The same. He's told you nothing new",
            verdict: "wrong",
            why: "He's told you twice, and the second time cost more.",
          },
          {
            id: "less",
            label: "Less sure. Two checks smells like a trap",
            verdict: "wrong",
            why: "A reg who traps wants to be raised or bet into. You'd checked to him twice.",
          },
          {
            id: "much",
            label: "A lot surer: dangerous board, two chances",
            verdict: "best",
            why: "One clever check is common enough. Two on this board isn't.",
          },
        ],
        explain:
          "It's about as capped as anybody gets. That still leaves every king he's just made, so say what's left before you say what's missing.",
      },
    ],
  },
  {
    id: "say-the-thread",
    table: { spot: recSpades },
    tags: tags(3, "river", "in", ["rec"]),
    questions: [
      {
        id: "say",
        think: "read",
        concepts: ["range", "line", "combo"],
        kind: "say",
        prompt:
          "The first hand again, at the river: [Kh 9s 8s 3d 7s], and she's checked. Tell it from the deal in one breath, then give two rough numbers: what beats your A-K and what doesn't.",
        model:
          "Quarter of the deck in the big blind, minus the biggest pairs. Called the flop, so a pair or a draw, and two pair would have raised. Called $35, so good pairs and good draws. The seven made the spades and jack-ten. So it's about 14 flushes and 15 or so straights that beat me, less whatever she'd have bet, against 24 kings and a couple of dozen nines.",
        points: [
          "Your story started before the flop",
          "Each street took something away for a reason",
          "You said the river card moved the draws up",
          "You gave both numbers, even rough ones",
        ],
        explain:
          "If yours was in the same neighborhood you can do this at a table, in the time it takes someone to stack a pot. It gets quieter and quicker from here.",
      },
    ],
  },
];

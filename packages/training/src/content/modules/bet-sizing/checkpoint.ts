import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";
import { tag } from "./spots";

/** One river, asked five ways. */
const fivesRiver: Spot = {
  id: "bet-sizing.check-55-river",
  stack: 400,
  hero: "BTN",
  cards: "5s 5d",
  villains: {
    BB: {
      type: "rec",
      notes: "Paid $85 on a river with king-nine. Folded king-queen to $170.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc Td 5c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "7h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};
const kingJackRiver = vary(fivesRiver, { id: "bet-sizing.check-kj-river", cards: "Ks Jd" });
const queenJackRiver = vary(fivesRiver, { id: "bet-sizing.check-qj-river", cards: "Qh Jh" });
const fivesStation = vary(fivesRiver, {
  id: "bet-sizing.check-55-river-station",
  villains: { BB: { type: "station", notes: "Called $150 with jack-ten on this kind of board." } },
});
const fivesShorter = vary(fivesRiver, { id: "bet-sizing.check-55-river-200", stack: 200 });

const aceKingTurn: Spot = {
  id: "bet-sizing.check-ak-turn",
  stack: 300,
  hero: "HJ",
  cards: "As Ks",
  villains: {
    BB: { type: "rec" },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kd 9d 6c", acts: "BB check, HJ bet 20, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

const sixFiveMissed: Spot = {
  id: "bet-sizing.check-65-river",
  hero: "BTN",
  cards: "6d 5d",
  villains: { BB: { type: "station", notes: "“I had a pair” is the usual explanation." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd Qh 8d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "3c", acts: "BB check, BTN check" },
    river: { card: "Js", acts: "BB check" },
  },
};

const jacksNit: Spot = {
  id: "bet-sizing.check-jj-nit",
  stack: 300,
  hero: "CO",
  cards: "Js Jh",
  villains: {
    BTN: { type: "nit" },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "8s 5d 2c", acts: "CO bet 12, BTN call" },
    turn: { card: "3h", acts: "" },
  },
};

const clubDraw: Spot = {
  id: "bet-sizing.check-aj-clubs",
  stack: 400,
  hero: "BTN",
  cards: "Ac Jc",
  villains: {
    CO: {
      type: "rec",
      notes: "Calls flops and turns with top pair. Folded it to a pot-sized river bet earlier.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Tc 8c 2d", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "5h", acts: "CO check" },
  },
};

const pairedTurn: Spot = {
  id: "bet-sizing.check-aq-paired",
  stack: 300,
  hero: "CO",
  cards: "As Qs",
  villains: {
    BB: { type: "rec", notes: "Gets quiet when the board pairs. Raises trips at once." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 8h 7c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "8d", acts: "BB check" },
  },
};

const whaleRiver: Spot = {
  id: "bet-sizing.check-aj-whale",
  stack: 400,
  hero: "BTN",
  cards: "Ad Jd",
  villains: {
    BB: {
      type: "whale",
      notes: "Called $150 on a river with ace-three, on an ace-high board.",
    },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Ah Js 6c", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "4d", acts: "BB check, BTN bet 60, BB call" },
    river: { card: "9s", acts: "BB check" },
  },
};

const limpedSet: Spot = {
  id: "bet-sizing.check-44-limped",
  hero: "BTN",
  cards: "4c 4h",
  villains: {
    UTG: { type: "rec", notes: "Will call $10 with any king." },
    CO: { type: "station" },
  },
  line: {
    pre: "UTG call, CO call, BTN call, SB fold",
    flop: { cards: "Kd 8h 4s", acts: "BB check, UTG check, CO check" },
  },
};

const aceQueenSplit: Spot = {
  id: "bet-sizing.check-aq-split",
  stack: 300,
  hero: "BTN",
  cards: "Ah Qd",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["slowplays"],
      notes:
        "Calls re-raises with suited cards and pairs. Calls with draws all the way. Checks a flush and waits for you.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Qs 7s 4h", acts: "CO check, BTN bet 30, CO call" },
    turn: { card: "2d", acts: "CO check, BTN bet 70, CO call" },
    river: { card: "9s", acts: "CO check" },
  },
};

export const checkpoint: DrillItem[] = [
  {
    id: "one-river-five-ways",
    tags: tag(3, "river", "in", "single", "deep", "rec"),
    questions: [],
    whatIf: {
      id: "five-ways",
      title: "One river, five ways",
      start: {
        table: { spot: fivesRiver },
        question: {
          id: "fives",
          kind: "size",
          think: "choose",
          concepts: ["value-target", "elastic"],
          prompt: "A set of fives. $115 in the middle, $343 behind. They check. How much?",
          from: 0.15,
          to: 2.5,
          bands: [
            {
              upTo: 0.3,
              verdict: "wrong",
              why: "They paid $85 with king-nine, and you're asking for $30.",
            },
            { upTo: 0.6, verdict: "fine", why: "Kings pay. They had more." },
            {
              upTo: 1.05,
              verdict: "best",
              why: "$75 to $120. A king's price, near the top of it.",
            },
            {
              upTo: 1.3,
              verdict: "fine",
              why: "Between a yes at $85 and a no at $170. Could go either way.",
            },
            { upTo: 2.5, verdict: "wrong", why: "King-queen went in the muck for this." },
          ],
          explain:
            "The customer is a king. It said yes to $85 and no to $170, so a bit past the yes and well short of the no.",
        },
      },
      twists: [
        {
          id: "kj",
          changes: "cards",
          from: "start",
          say: "You have [Ks Jd].",
          table: { spot: kingJackRiver },
          question: {
            id: "kj",
            kind: "act",
            think: "choose",
            concepts: ["thin-value", "value-target"],
            prompt: "Same river, same check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You win most of these. Tens would have paid a little to see it.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "best",
                why: "A-T, J-T, nines and eights look you up, along with K-9 and K-8.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.83,
                verdict: "wrong",
                why: "Only kings call $95, and about half of those have you beat.",
              },
            ],
            explain:
              "With the set your customers were kings. With king-jack a king is as likely to be ahead of you as behind, so your customers are the tens. Tens pay about $40.",
          },
          shift:
            "Nobody on the other side of the table changed. You did, and it moved you to a different customer with a smaller wallet.",
        },
        {
          id: "qj",
          changes: "cards",
          from: "start",
          say: "You have [Qh Jh]. The straight never came.",
          table: { spot: queenJackRiver },
          question: {
            id: "qj",
            kind: "act",
            think: "choose",
            concepts: ["fold-equity", "overbet"],
            prompt: "Queen-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Free. You don't know enough about their kings to spend $170 on them.",
              },
              {
                id: "under",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "The exact price they've paid with king-nine.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.5,
                verdict: "fine",
                why: "The right size: it's where king-queen gave up. Whether to do it is another matter.",
              },
            ],
            explain:
              "You need it to work a bit over 60% of the time, counting the odd busted club draw you'd beat by checking. Try it with numbers. Say 40 kings got here, and 45 tens, nines and misses that all fold: you need about ten of the kings to go. If only 25 of the others got here, it's about sixteen.\n\nYou've seen king-queen fold at this price, and most of these kings are worse than that. It's also one hand, on one night. Check. See it a second time and that's the bet to make, at that size.",
          },
          shift:
            "You're looking at a king's two numbers again. A bluff would need the far side of them, and more than one fold to go on.",
        },
        {
          id: "station",
          changes: "player",
          from: "start",
          say: "Fives again. The big blind called $150 with jack-ten on a board like this.",
          table: { spot: fivesStation },
          question: {
            id: "station",
            kind: "act",
            think: "choose",
            concepts: ["inelastic", "overbet"],
            prompt: "$115 in the middle.",
            options: [
              {
                id: "usual",
                act: "bet",
                size: 0.83,
                verdict: "fine",
                why: "Paid by everything, and light.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.6,
                verdict: "best",
                why: "A ten paid $150. A king will do this.",
              },
              { id: "small", act: "bet", size: 0.3, verdict: "wrong", why: "To this person?" },
            ],
            explain:
              "Two pair and better would mostly have raised you by now, and what's left doesn't fold. Go further than $185 if you like. $343 is where even they might stop and count.",
          },
          shift: "The hand you're betting for is the same. Its price has roughly doubled.",
        },
        {
          id: "shorter",
          changes: "depth",
          from: "start",
          say: "The rec again, and your fives. But you both started with $200, so there's $143 behind.",
          table: { spot: fivesShorter },
          question: {
            id: "shorter",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "commitment"],
            prompt: "$115 in the middle, $143 behind.",
            options: [
              {
                id: "same",
                act: "bet",
                size: 0.83,
                verdict: "best",
                why: "$95, the same as before. A king's price didn't change.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "It's tempting to round up. You're nearer the $170 they folded than the $85 they paid.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "wrong",
                why: "Nothing about shorter stacks makes a king cheaper.",
              },
            ],
            explain:
              "The last $50 feels as if it ought to go in. The shove is better if at least two in three of the kings that pay $95 would pay $143 as well. On what you've seen, a yes at $85 and a no at $170, that's a lot to ask.",
          },
          shift: "Nothing you used to choose the size was about the stack, so the size stayed.",
        },
      ],
      lesson:
        "Set, thin king, nothing, a station, a short stack. Five answers from one habit: whose hand is this for, and what's its number?",
    },
  },
  {
    id: "ak-blank",
    table: { spot: aceKingTurn },
    tags: tag(1, "turn", "in", "single", "deep", "rec"),
    questions: [
      {
        id: "size",
        kind: "size",
        think: "choose",
        concepts: ["inelastic", "wet"],
        prompt: "$61 in the middle, $270 behind. They check.",
        from: 0.2,
        to: 3,
        bands: [
          {
            upTo: 0.6,
            verdict: "wrong",
            why: "Nines and eights stay. Diamonds get a bargain on their last street.",
          },
          { upTo: 0.85, verdict: "fine", why: "Good. The kings and diamonds had more in them." },
          { upTo: 1.45, verdict: "best", why: "$55 to $90. K-Q, K-J and every diamond." },
          {
            upTo: 3,
            verdict: "fine",
            why: "The diamonds stay. K-T starts wondering what you've got.",
          },
        ],
        explain:
          "About 42 of their hands don't mind $25 or $70, and twenty would only pay the $25. You beat almost all of both. The diamonds won't be buying on the river, so go big now.",
      },
    ],
  },
  {
    id: "six-high-station",
    table: { spot: sixFiveMissed },
    tags: tag(1, "river", "in", "single", "normal", "station"),
    questions: [
      {
        id: "act",
        kind: "act",
        think: "choose",
        concepts: ["fold-equity", "station"],
        prompt: "$45 in the middle. Six-high. They check a third time.",
        options: [
          { id: "check", act: "check", verdict: "best", why: "You lose. It costs nothing more." },
          {
            id: "small",
            act: "bet",
            size: 0.4,
            verdict: "wrong",
            why: "An eight calls. A three calls.",
          },
          { id: "big", act: "bet", size: 1.5, verdict: "wrong", why: "“I had a pair.”" },
        ],
        explain:
          "Three checks can look like an invitation. From this person it means they have a pair and haven't thought of betting it.",
      },
    ],
  },
  {
    id: "paired-turn",
    table: { spot: pairedTurn },
    tags: tag(2, "turn", "in", "single", "deep", "rec"),
    questions: [
      {
        id: "piles",
        kind: "sort",
        think: "predict",
        concepts: ["elastic", "inelastic", "paired-board"],
        prompt: "$51 in the middle. You're between $20 and $60. What does each do?",
        buckets: [
          { id: "both", label: "Calls or raises both" },
          { id: "changes", label: "Changes its mind" },
        ],
        items: [
          { id: "queens", label: "K-Q and Q-J", hands: "KQ, QJ", in: "both" },
          { id: "eights", label: "9-8, 8-6 suited, A-8", hands: "98s, 86s, A8s", in: "both" },
          {
            id: "hearts",
            label: "Two hearts",
            hands: "AhKh, AhJh, AhTh, Ah5h, Ah4h, KhJh, KhTh, JhTh, 6h5h",
            in: "changes",
            why: "It would have called anything if the board hadn't paired.",
          },
          { id: "sevens", label: "A-7, 7-6 suited", hands: "A7s, 76s", in: "changes" },
          { id: "tens", label: "T-T and 9-9", hands: "TT, 99", in: "changes" },
        ],
        explain:
          "The eight moved two groups. Eights are trips now. The hearts were stubborn a card ago and now they're looking at the price.",
      },
      {
        id: "bet",
        kind: "act",
        think: "choose",
        concepts: ["elastic", "value-target"],
        prompt: "Your ace-queen. They've checked.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Careful. It lets a dozen or so draws in for nothing.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.4,
            verdict: "best",
            why: "Keeps the listeners, and an eight raises and tells you.",
          },
          {
            id: "big",
            act: "bet",
            size: 1.2,
            verdict: "best",
            why: "Loses the hearts and sevens, and gets $40 more from every worse queen. As good as the small one, as long as those queens stay.",
          },
        ],
        explain:
          "These come out level. $20 gets 26 extra calls from hearts, sevens and small pairs. $60 gets $40 more out of the 16 worse queens. Over all of it they're a couple of dollars a hand apart.\n\nWhat tips it is on their side. If a queen or two in four gives up at $60, or they'd play more eights than these, go small. If their queens never fold, go big.",
      },
    ],
  },
  {
    id: "nit-jacks",
    table: { spot: jacksNit },
    tags: tag(2, "turn", "out", "single", "deep", "nit"),
    questions: [
      {
        id: "size",
        kind: "size",
        think: "choose",
        concepts: ["nit", "elastic"],
        prompt: "Jacks, $47 in the middle, a very quiet board. You're first.",
        from: 0.15,
        to: 1.8,
        bands: [
          { upTo: 0.22, verdict: "fine", why: "Called. They had a little more." },
          {
            upTo: 0.55,
            verdict: "best",
            why: "$11 to $25. Tens and nines can live with that, even here.",
          },
          {
            upTo: 0.85,
            verdict: "fine",
            why: "Getting towards the price where a nit starts looking at the exits.",
          },
          {
            upTo: 1.8,
            verdict: "wrong",
            why: "Tens go. Eights and fives stay, and they've got sets.",
          },
        ],
        explain:
          "One group to aim at, tens, nines, sevens and sixes, and a nit's pairs only stand a small bill. They've got no draws to charge, so there's no hurry.",
      },
    ],
  },
  {
    id: "clubs-with-room",
    table: { spot: clubDraw },
    tags: tag(3, "turn", "in", "3bet", "deep", "rec"),
    questions: [
      {
        id: "sum",
        kind: "number",
        think: "predict",
        concepts: ["spr"],
        prompt:
          "$123 in the middle, $340 behind. If you bet $60 and get called, how many dollars are left behind?",
        answer: 280,
        within: 5,
        unit: "$",
        explain:
          "And there's $243 in the middle, so your last bet could be a bit more than the pot.",
      },
      {
        id: "turn",
        kind: "act",
        think: "choose",
        concepts: ["semi-bluff", "spr", "fold-equity"],
        prompt: "Nut flush draw and two overcards. They've checked.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "A free card with twelve or fifteen good ones. Nothing wrong with it.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.5,
            verdict: "best",
            why: "Top pair pays it, a few small pairs don't, and there's $280 left for when you get there.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1.1,
            verdict: "wrong",
            why: "Top pair still calls, and then $205 into $393 is one they call again.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "Nearly three times the pot, when there was room for two bets.",
          },
        ],
        explain:
          "They don't fold top pair on the turn and they have folded it on the river. So don't spend the big bet on the street where it gets called. If a club or an ace comes, get paid.\n\nIf you miss, $280 into $243 has to work a bit more than half the time. You've seen them let top pair go once. That's a reason to keep watching, and to give up the river unless you see it again. The half-pot bet is good without it: ten-high pairs pay, some small ones leave, and you've got a dozen cards or more to win with.",
      },
    ],
  },
  {
    id: "whale-top-two",
    table: { spot: whaleRiver },
    tags: tag(1, "river", "in", "single", "deep", "whale"),
    questions: [
      {
        id: "size",
        kind: "size",
        think: "choose",
        concepts: ["inelastic", "whale", "value-target"],
        prompt: "Top two pair. $185 in the middle, $308 behind.",
        from: 0.2,
        to: 1.6,
        bands: [
          {
            upTo: 0.6,
            verdict: "wrong",
            why: "They paid $150 with ace-three. That's the *bottom* of what you beat.",
          },
          {
            upTo: 0.8,
            verdict: "fine",
            why: "About what they've paid before. Try them a bit higher.",
          },
          { upTo: 1.35, verdict: "best", why: "$155 to $250. Any ace, any jack that feels lucky." },
          { upTo: 1.6, verdict: "best", why: "Nearly all of it. With this person, why not?" },
        ],
        explain:
          "The worst hand at the top is a bad ace, and it's paid $150 on a river before. Nobody's in the middle, so the only limit is their patience.",
      },
    ],
  },
  {
    id: "whose-big-bet",
    table: { spot: whaleRiver },
    tags: tag(3, "river", "in", "single", "deep", "whale"),
    questions: [
      {
        id: "which-hands",
        kind: "pick",
        think: "choose",
        concepts: ["linear", "polar", "whale"],
        prompt: "Same river, same person. Which of these would you *also* bet $150 or so with?",
        options: [
          { id: "set", label: "[6h 6d]", right: true },
          {
            id: "ace-ten",
            label: "[Ac Tc]",
            right: true,
            why: "Against a careful caller it'd be too much for one pair. This one pays it with bad aces and with jacks.",
          },
          {
            id: "king-queen",
            label: "[Kd Qd]",
            right: false,
            why: "In the textbook this is the bluff that goes with your sets. The textbook's caller folds a jack.",
          },
          {
            id: "tens",
            label: "[Th Ts]",
            right: false,
            why: "Too many aces and jacks in there. Check and see.",
          },
        ],
        explain:
          "Big hands and decent aces, no bluffs, no gap. A big bet only needs a hole in the middle when the caller gets fussier as it grows.\n\nThe ace-ten is the close one, and it's the jacks that make it. If only aces paid $150, 40 of them are worse and 40 have you beat.",
      },
    ],
  },
  {
    id: "limped-fours",
    table: { spot: limpedSet },
    tags: {
      level: 2,
      street: "flop",
      position: "in",
      pot: "limped",
      depth: "normal",
      players: ["rec", "station"],
      multiway: true,
    },
    questions: [
      {
        id: "size",
        kind: "size",
        think: "choose",
        concepts: ["elastic", "multiway"],
        prompt: "Nobody raised. Bottom set, $9 in the middle, three people have checked to you.",
        from: 0.35,
        to: 4,
        bands: [
          {
            upTo: 0.7,
            verdict: "wrong",
            why: "It'll take you until Sunday to win their stacks like this.",
          },
          {
            upTo: 1.6,
            verdict: "best",
            why: "$7 to $14. More than the pot, and to them it's ten dollars.",
          },
          { upTo: 2.5, verdict: "fine", why: "Kings still call. Eights begin to notice." },
          {
            upTo: 4,
            verdict: "wrong",
            why: "$30 into $9 wakes everybody up. A king might still call. An eight won't.",
          },
        ],
        explain:
          "The first bet has to be big enough that the next two can matter, and $9 is a tiny pot. Forget the fraction. A king calls $10.",
      },
    ],
  },
  {
    id: "split-river",
    table: { spot: aceQueenSplit },
    tags: tag(3, "river", "in", "3bet", "deep", "rec"),
    questions: [
      {
        id: "read",
        kind: "choice",
        think: "read",
        concepts: ["polar", "range"],
        prompt:
          "They called $30 and $70, and the [9s] has brought a third spade. They check. What's there?",
        options: [
          {
            id: "split",
            label: "Flushes, worse queens, a few misses",
            verdict: "best",
            why: "And this one checks the flushes.",
          },
          {
            id: "weak",
            label: "Nothing much, or they'd have bet",
            verdict: "wrong",
            why: "Some people would have. This one checks a flush and waits.",
          },
          {
            id: "flush",
            label: "A flush, nearly always",
            verdict: "wrong",
            why: "They have K-Q and Q-J as well. Don't see only the hand you're afraid of.",
          },
        ],
        explain:
          "Mixed, and the check doesn't rule out the top. That's the thing to carry into the next question.",
      },
      {
        id: "act",
        kind: "act",
        think: "choose",
        concepts: ["value-target", "slowplay"],
        prompt: "$273 in the middle, $165 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "You win a big pot most of the time and don't pay off the ones who are waiting.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.25,
            verdict: "fine",
            why: "$70, for K-Q and Q-J. Right if there are enough of them. You then have to fold to a shove without sulking.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "K-Q folds a lot of the time. The flushes were hoping you'd do this.",
          },
        ],
        explain:
          "Count the customers. If they only call re-raises with suited cards, K-Q and Q-J are four hands, and there are eight or ten flushes. Four against eight: check.\n\nIf they'd also call a re-raise with K-Q and Q-J offsuit, it's sixteen against the same eight or ten, and $70 is the better play. So what decides this river is something you learned before the flop.",
      },
    ],
  },
  {
    id: "same-friend",
    tags: { level: 2, players: [], multiway: false },
    questions: [
      {
        id: "watched",
        kind: "choice",
        think: "choose",
        concepts: ["balance", "exploit"],
        prompt:
          "You've bluffed $200 on two rivers tonight and value-bet $90 on three. All five got shown. There's $120 in the middle, you have the nuts, and the person across from you has been in every one of those hands. What do you bet?",
        options: [
          {
            id: "ninety",
            label: "$90, the usual",
            verdict: "wrong",
            why: "They know what $90 is now.",
          },
          {
            id: "two-hundred",
            label: "$200",
            verdict: "best",
            why: "It's what your bluffs look like. Let them be right about the pattern.",
          },
          {
            id: "one-forty",
            label: "$140, somewhere new",
            verdict: "fine",
            why: "Better than $90. It gives them something to think about instead of something they know.",
          },
        ],
        explain:
          "Under for value, over for bluffs is right until someone's keeping count, and this one's had a front-row seat. If they'd been on their phone the whole time, bet the $90.",
      },
    ],
  },
  {
    id: "say-the-path",
    table: { spot: aceKingTurn },
    tags: tag(2, "turn", "in", "single", "deep", "rec"),
    questions: [
      {
        id: "path",
        kind: "say",
        think: "choose",
        concepts: ["elastic", "capped", "wet", "polar"],
        prompt:
          "Talk it through from the top: the board, what they've got left, who minds the price, and your bet.",
        model:
          "It's wet, so sets and two pair probably raised the flop, and the diamonds are paying now or never. That leaves kings, diamonds, some straight draws and a few smaller pairs. Kings and draws call $25 or $70; nines and eights only call the $25. The first lot is twice the size and I beat most of it, so I bet about $70. A weaker king of my own would go smaller or check.",
        points: [
          "You started with the board and said what it does to people",
          "You said what's missing and what's left",
          "You tried two real dollar amounts on their hands",
          "Your size came from the biggest group",
          "Bonus: you said which of your own hands wouldn't bet this much",
        ],
        explain: "If you can do that out loud while the dealer's waiting for you, you've got it.",
      },
    ],
  },
];

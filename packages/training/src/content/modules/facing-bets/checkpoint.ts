import type { Spot } from "../../../spot";
import type { DrillItem } from "../../types";

/** Twelve bets to face, flop to river, at a dozen different sizes. Six are folds. */

const jacksAceQueen: Spot = {
  id: "facing-bets.check-jacks-ace-queen-flop",
  hero: "CO",
  cards: "Js Jd",
  villains: { UTG: { type: "nit", notes: "Second hand they've played in an hour." } },
  line: { pre: "UTG raise 10, CO call", flop: { cards: "Ah Qc 7s", acts: "UTG bet 14" } },
};
const smallSuited: Spot = {
  id: "facing-bets.check-five-four-flop",
  hero: "BB",
  cards: "5s 4s",
  villains: { CO: { type: "rec" } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Kh Jd 9c", acts: "BB check, CO bet 16" } },
};
const aceJackHearts: Spot = {
  id: "facing-bets.check-ace-jack-float",
  hero: "BTN",
  cards: "Ah Jh",
  villains: {
    HJ: {
      type: "reg",
      notes: "Has bet every flop they raised. Checked most of the turns, and folded two of them.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kh 8s 3d", acts: "HJ bet 8, BTN call" },
    turn: { card: "6c", acts: "HJ check" },
  },
};
const aceNine: Spot = {
  id: "facing-bets.check-ace-nine-turn",
  hero: "BTN",
  cards: "As 9s",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bet two turns tonight and showed both: ace-queen on a queen, and two pair.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Qd 9h 4c", acts: "HJ bet 12, BTN call" },
    turn: { card: "6s", acts: "HJ bet 38" },
  },
};
const queensRaised: Spot = {
  id: "facing-bets.check-queens-turn-raise",
  hero: "CO",
  cards: "Qc Qs",
  villains: {
    BB: { type: "unknown", notes: "Came over from another table half an hour ago. Mostly calls." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jd 7h 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 28, BB raise 90" },
  },
};
const nutDiamonds: Spot = {
  id: "facing-bets.check-diamonds-turn",
  stack: 400,
  hero: "BTN",
  cards: "Ad 4d",
  villains: {
    CO: {
      type: "rec",
      notes: "Pays off when the draw comes. Has done it twice tonight and sworn off it twice.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 9d 6c", acts: "CO bet 12, BTN call" },
    turn: { card: "2s", acts: "CO bet 35" },
  },
};
const sevensStab: Spot = {
  id: "facing-bets.check-sevens-river",
  hero: "BTN",
  cards: "7s 7c",
  villains: {
    BB: { type: "rec", notes: "Took a stab at a checked-down pot earlier with jack-nine." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 4c 2s", acts: "BB check, BTN check" },
    turn: { card: "Qd", acts: "BB check, BTN check" },
    river: { card: "2h", acts: "BB bet 10" },
  },
};
const kingJackManiac: Spot = {
  id: "facing-bets.check-king-jack-maniac",
  hero: "BB",
  cards: "Kc Jc",
  villains: { BTN: { type: "maniac", notes: "You've seen five rivers from them. Two were real." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7c 5s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "3h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "9h", acts: "BB check, BTN bet 100" },
  },
};
const fivesStation: Spot = {
  id: "facing-bets.check-fives-river-raise",
  hero: "BTN",
  cards: "5d 5c",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8s 5h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Qs", acts: "BB check, BTN bet 50, BB raise 110" },
  },
};
const nutFlush: Spot = {
  id: "facing-bets.check-nut-flush-river",
  stack: 300,
  hero: "BB",
  cards: "Ad 5d",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets rivers with one pair if it's top pair, and calls a raise with it if it isn't too rude.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd 8d 3c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "4s", acts: "BB check, CO check" },
    river: { card: "Jd", acts: "BB check, CO bet 20" },
  },
};
const acesLead: Spot = {
  id: "facing-bets.check-aces-river-lead",
  stack: 400,
  hero: "BTN",
  cards: "Ac Ah",
  villains: { CO: { type: "rec", notes: "Checks to whoever's betting." } },
  line: {
    pre: "CO raise 10, BTN raise 32, CO call",
    flop: { cards: "Qs Jh 4d", acts: "CO check, BTN bet 33, CO call" },
    turn: { card: "7c", acts: "CO check, BTN bet 75, CO call" },
    river: { card: "Ts", acts: "CO bet 100" },
  },
};
const queenTen: Spot = {
  id: "facing-bets.check-queen-ten-three-streets",
  hero: "BB",
  cards: "Qh Th",
  villains: {
    CO: {
      type: "reg",
      notes: "Bets most flops. When the turn goes check, check, usually has a go at the river.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qc 7d 3s", acts: "BB check, CO bet 7, BB call" },
    turn: { card: "5h", acts: "BB check, CO check" },
    river: { card: "2c", acts: "BB check, CO bet 24" },
  },
};

export const checkpoint: DrillItem[] = [
  {
    id: "jacks-ace-queen",
    table: { spot: jacksAceQueen },
    tags: {
      level: 1,
      players: ["nit"],
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["nit", "out"],
        kind: "act",
        prompt: "$14 into $23.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Both cards you didn't want to see, from a person who raises about twice an hour.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "What do you beat that bets? Tens, if they've gone mad.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "They've got an ace or a queen. They were told to wait for one, and they did.",
          },
        ],
        explain:
          "Somewhere from 8% to 18%, depending on whether they'd bet tens here, and the price is 27%. With jacks, something higher comes on more than half of all flops. This one brought two.",
      },
    ],
  },
  {
    id: "ace-jack-hearts",
    table: { spot: aceJackHearts },
    tags: {
      level: 2,
      players: ["reg"],
      street: "turn",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "flop",
        think: "choose",
        concepts: ["float", "backdoor"],
        at: { street: "flop", acts: 1 },
        kind: "act",
        prompt: "They bet $8 into $23, as they have on every flop they raised.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "Nobody's hurt. You're turning down a good price against somebody who stops.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "Ace-high is ahead of a lot of what bets every flop. You've got the button, a heart out there, and you've seen what they do on turns.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "fine",
            why: "It works too, for five times the money.",
          },
        ],
        explain:
          "You need 20%. About 45% against everything they raise, though you won't get to keep all of it. The real reason is the second half: they check a lot of turns.",
      },
      {
        id: "turn",
        think: "choose",
        concepts: ["float", "fold-equity"],
        kind: "act",
        prompt: "You called. The turn's the [6c], and they check. $39 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Ace-high wins some of these by itself, so it isn't a disaster. But fours, fives, sevens and ace-queen all beat you, and they go for $25.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.67,
            verdict: "best",
            why: "You called the flop for this.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.26,
            verdict: "wrong",
            why: "Pocket fours pay $10. You want them to give up.",
          },
        ],
        explain:
          "$25 has to work two times in five. Against somebody who bets every flop and folds turns, it does. And most of what folds is a small pair or a better ace, so you aren't just chasing off hands you'd beaten. If this person called turns with any pair, you'd check and hope ace-high is good.",
      },
    ],
  },
  {
    id: "five-four",
    table: { spot: smallSuited },
    tags: {
      level: 1,
      players: ["rec"],
      street: "flop",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["out-of-position"],
        kind: "act",
        prompt: "$16 into $21.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Five-high, no draw, first to act. Done.",
          },
          { id: "call", act: "call", verdict: "wrong", why: "For what? Name the card." },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "King-jack-nine, into the person who raised with big cards.",
          },
        ],
        explain:
          "Some of these are just folds. Do them quickly and nobody notices that you're good at it.",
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
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["barrel", "pot-odds"],
        kind: "act",
        prompt:
          "You called $12 with [As 9s] on [Qd 9h 4c]. The [6s] comes and they bet $38 into $47.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You called to beat hands that bet once. The two times you've seen this one bet twice, it was real.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Second pair and five outs, for $38 now and more on the river.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "It would have to fold a queen. They've just bet one twice.",
          },
        ],
        explain:
          "About 18% against queens, overpairs, sets and a few straight draws. The price asks for 31%. The flop call was right, and it's finished.",
      },
    ],
  },
  {
    id: "queens-turn-raise",
    table: { spot: queensRaised },
    tags: {
      level: 2,
      players: ["unknown"],
      street: "turn",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "why-now",
        think: "read",
        concepts: ["check-raise", "population-read"],
        kind: "choice",
        prompt:
          "They called the flop. The [2h] is about as blank as it gets, and they check-raise. What fits?",
        options: [
          {
            id: "slow",
            label: "A set or two pair that was waiting for you to bet again",
            verdict: "best",
            why: "It liked the flop, called, and got what it wanted: a second bet.",
          },
          {
            id: "jack",
            label: "King-jack, protecting itself",
            verdict: "wrong",
            why: "One pair that mostly calls keeps calling. This player mostly calls.",
          },
          {
            id: "nothing",
            label: "Nothing. The deuce didn't help anybody",
            verdict: "wrong",
            why: "It didn't have to help. They might have been there already.",
          },
        ],
        explain: "On a blank, the raise isn't about the card. So it was there on the flop.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["overpair", "check-raise"],
        kind: "act",
        prompt: "$62 more, into $163. You have an overpair.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You've got nothing on them personally, so use the room: a turn check-raise is two pair or better nearly every time.",
          },
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "If you'd let the river go, it's a small mistake at worst. Most people who call this call the river too.",
          },
          { id: "shove", act: "allin", verdict: "wrong", why: "Which worse hand calls?" },
        ],
        explain: "Roughly 19% if you give them a few heart draws, and you need 28%.",
      },
    ],
  },
  {
    id: "diamonds-turn",
    table: { spot: nutDiamonds },
    tags: {
      level: 2,
      players: ["rec"],
      street: "turn",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "extra",
        think: "predict",
        concepts: ["implied-odds", "pot-odds"],
        kind: "choice",
        prompt:
          "$35 into $47 with nine diamonds to come. The price needs 30%, and nine cards is about 20%. What fills the gap?",
        options: [
          {
            id: "nothing",
            label: "Nothing, so it's a fold",
            verdict: "wrong",
            why: "It would be, if this were for their last $35. They've got $343 after it.",
          },
          {
            id: "later",
            label: "What they pay later, on a diamond",
            verdict: "best",
            why: "They've paid it twice already tonight.",
          },
          {
            id: "ace",
            label: "The aces. That's twelve outs",
            verdict: "wrong",
            why: "An ace is good sometimes. When they have ace-king it's a disaster. It isn't enough on its own.",
          },
        ],
        explain:
          "You need about $60 more, on average, when you hit. Against this person that's one normal river bet.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["flush-draw", "implied-odds"],
        kind: "act",
        prompt: "So?",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You'd be right against someone with no money left, or no weakness for a river call.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "The best flush, a deep stack, and somebody who can't help it.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "They like their king. You'd be bluffing someone whose whole appeal is that they don't fold.",
          },
        ],
        explain:
          "Same fact, two uses: they pay too much on rivers. That makes the call good and the raise bad.",
      },
    ],
  },
  {
    id: "sevens-river",
    table: { spot: sevensStab },
    tags: {
      level: 1,
      players: ["rec"],
      street: "river",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["giving-rope", "stab"],
        kind: "act",
        prompt: "Nobody's bet until now. $10 into $21, and you have sevens on [Th 4c 2s Qd 2h].",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You checked twice. What else were they going to do with jack-nine?",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "Plenty missed, you've shown nothing, it's small, and you've seen them do it.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "Then only tens and queens stay.",
          },
        ],
        explain:
          "All four questions say call: something to bluff with, somebody who does it, a reason you gave them, and a size that looks like it. You need 24%.",
      },
    ],
  },
  {
    id: "king-jack-maniac",
    table: { spot: kingJackManiac },
    tags: {
      level: 2,
      players: ["maniac"],
      street: "river",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["maniac", "bluff-catcher"],
        kind: "act",
        prompt:
          "$15, $40, and now $100 into $131. You've seen five of their rivers, and two were real.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You called twice because of who it was. They're still that person.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You need 30%, and the evidence says something like 60.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "It only gets called by the two that were real.",
          },
        ],
        explain:
          "Top pair is a bluff-catcher here, and this is somebody with bluffs. Decide it on the flop next time and you'll sleep through the river.",
      },
    ],
  },
  {
    id: "fives-station",
    table: { spot: fivesStation },
    tags: {
      level: 2,
      players: ["station"],
      street: "river",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "beat",
        think: "read",
        concepts: ["station", "bluff-catcher"],
        kind: "sort",
        prompt:
          "They called twice, then made your $50 into $110 on the [Qs]. What does this station raise?",
        buckets: [
          { id: "raises", label: "Raises" },
          { id: "calls", label: "Just calls" },
        ],
        items: [
          {
            id: "flush",
            label: "Two spades",
            hands: "AsKs, AsTs, As9s, As7s, As4s, KsTs, Ks9s, Ts9s, 9s7s, 7s6s",
            in: "raises",
          },
          {
            id: "straight",
            label: "T-9 without spades",
            hands: "Th9h, Td9d, Tc9c, Th9d, Th9c, Td9h, Td9c, Tc9h, Tc9d",
            in: "raises",
          },
          {
            id: "two-pair",
            label: "Q-J, J-8",
            hands: "QJ, J8",
            in: "calls",
            why: "Pleased with themselves, and calling.",
          },
          { id: "jacks", label: "A-J, K-J", hands: "AJ, KJ", in: "calls" },
        ],
        explain:
          "Everything you beat is in the calling pile. That's what made your $50 a good bet, and it's what makes this a fold.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["station", "set"],
        kind: "act",
        prompt: "$60 more, $281 out there, and you have three fives.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "18% is a lovely price for something. This isn't it.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "“It's only $60” is how a set costs you $60.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "They aren't folding a flush. They don't fold jacks.",
          },
        ],
        explain:
          "They raise when they've got it. There are 19 flushes and straights in that pile, so for $60 you'd need about five of the 18 two pairs to be raising too. Seeing this station raise two pair once would tell you they can. You'd want to have seen it more than once.",
      },
    ],
  },
  {
    id: "nut-flush",
    table: { spot: nutFlush },
    tags: {
      level: 2,
      players: ["rec"],
      street: "river",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["thin-value", "value-target"],
        kind: "choice",
        prompt:
          "They bet the flop, checked the turn, and bet $20 into $45 on the third diamond. You're going to raise. Which hand are you setting the price for?",
        options: [
          {
            id: "king",
            label: "A king",
            verdict: "best",
            why: "It bet the flop, got nervous on the turn, and fancies a bit more now.",
          },
          {
            id: "flush",
            label: "A smaller flush",
            verdict: "wrong",
            why: "You'd love it, and it pays any price. There are too few of them to build the raise around.",
          },
          {
            id: "bluff",
            label: "Nothing, so I win now",
            verdict: "wrong",
            why: "You win $20 from nothing. There's more to be had.",
          },
        ],
        explain: "Small bet, checked turn: one pair, most of the time.",
      },
      {
        id: "size",
        think: "choose",
        concepts: ["value-target", "elastic"],
        kind: "size",
        prompt: "Check-raise. How much, as a share of the pot after you've called?",
        from: 0.25,
        to: 3,
        bands: [
          { upTo: 0.35, verdict: "fine", why: "They call. They'd have called more." },
          { upTo: 0.9, verdict: "best", why: "About $50 to $95. Not too rude." },
          { upTo: 1.4, verdict: "fine", why: "Some kings call, some have a think and don't." },
          {
            upTo: 3,
            verdict: "wrong",
            why: "Now it's only smaller flushes, and there are hardly any.",
          },
        ],
        explain:
          "You have the best hand there is. The person paying for it has king-ten. Price it for them.",
      },
    ],
  },
  {
    id: "aces-lead",
    table: { spot: acesLead },
    tags: {
      level: 3,
      players: ["rec"],
      street: "river",
      depth: "deep",
      position: "in",
      pot: "3bet",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["donk-bet", "bluff-catcher"],
        kind: "act",
        prompt:
          "You've bet $33 and $75 with aces. They called both, and on the [Ts] they lead $100 into $283.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "They check to whoever's betting. The ten made ace-king, king-nine, nine-eight and queen-ten, and *now* they've stopped checking.",
          },
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "21% is a price where you only need a few king-queens feeling brave. You haven't seen any.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "Aces were the favorite for three streets. This is the fourth.",
          },
        ],
        explain:
          "It's the river lead, after two bets from you, on the card that changed things. The price is tempting because the pot's big. It still needs a hand you beat that would do this.",
      },
    ],
  },
  {
    id: "queen-ten-whole",
    table: { spot: queenTen },
    tags: {
      level: 3,
      players: ["reg"],
      street: "river",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "flop",
        think: "choose",
        concepts: ["c-bet", "giving-rope"],
        at: { street: "flop", acts: 2 },
        kind: "act",
        prompt: "[Qh Th] on [Qc 7d 3s]. $7 into $21, from a reg who bets most flops.",
        options: [
          { id: "fold", act: "fold", verdict: "wrong", why: "Top pair, for seven dollars." },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "They bet everything here. Let them keep all of it.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "Ace-high and tens leave. Better queens thank you.",
          },
        ],
        explain: "Dry board, wide bettor, decent top pair. The call keeps the rubbish in.",
      },
      {
        id: "check-meaning",
        think: "read",
        concepts: ["capped", "giving-rope"],
        at: { street: "turn", acts: 2 },
        kind: "choice",
        prompt: "The turn is the [5h] and it goes check, check. What happened to their range?",
        options: [
          {
            id: "stronger",
            label: "It got stronger. They're setting a trap",
            verdict: "wrong",
            why: "Ace-queen and sets bet this turn. A few don't, but it's a few.",
          },
          {
            id: "capped",
            label: "The best hands got less likely, and the junk's still there",
            verdict: "best",
            why: "Good queens and overpairs mostly bet again. King-jack checked, and it's still in.",
          },
          {
            id: "same",
            label: "Nothing. A check could be anything",
            verdict: "wrong",
            why: "It could be a lot of things. It's rarely the hands that wanted a second street.",
          },
        ],
        explain:
          "And you've told them something as well: you called once and checked twice. They'll have noticed.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["giving-rope", "bluff-catcher"],
        kind: "act",
        prompt:
          "The river's the [2c]. You check, and they bet $24 into $35. They usually have a go when the turn's been checked through.",
        options: [
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "The checked turn took out most of what beats you and left in most of what you beat.",
          },
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "They didn't wait and then pounce. They gave up, and then you checked again.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "What worse hand calls $90? You'd fold ace-jack and hear from ace-queen.",
          },
        ],
        explain:
          "You need 29%. Against king-jack, ace-jack, sevens and tens on one side and a handful of queens on the other, you're far ahead of that.",
      },
    ],
  },
];

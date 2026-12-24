import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";

export const straightShoved: Spot = {
  id: "math.check-straight",
  hero: "BTN",
  cards: "Jc Th",
  villains: { BB: { type: "unknown", notes: "Your first hand with him." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 9s 3d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "8c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2s", acts: "BB allin" },
  },
};

export const spadesTurn: Spot = {
  id: "math.check-spades",
  hero: "BTN",
  cards: "As Js",
  villains: { CO: { type: "rec", notes: "Bets his kings until somebody stops him." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ks 8s 4d", acts: "CO bet 15, BTN call" },
    turn: { card: "Th", acts: "CO bet 30" },
  },
};

export const sevenHigh: Spot = {
  id: "math.check-seven-high",
  hero: "BTN",
  cards: "7h 6h",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets small on rivers with weak kings and nines. Has called both raises you've made at him.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kh 9h 5c", acts: "HJ bet 12, BTN call" },
    turn: { card: "Js", acts: "HJ check, BTN check" },
    river: { card: "2c", acts: "HJ bet 10" },
  },
};

export const queenRiver: Spot = {
  id: "math.check-aq-river",
  stack: 300,
  hero: "BTN",
  cards: "As Qh",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bets flops and turns with his draws. You haven't seen him bet a river yet.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Qd Ts 6h", acts: "HJ bet 12, BTN call" },
    turn: { card: "3c", acts: "HJ bet 35, BTN call" },
    river: { card: "2d", acts: "HJ bet 115" },
  },
};

export const sixesReRaised: Spot = {
  id: "math.check-sixes",
  hero: "HJ",
  cards: "6c 6d",
  villains: { BTN: { type: "nit", notes: "Has aces or kings written on his face." } },
  line: { pre: "HJ raise 10, BTN raise 35, SB fold, BB fold" },
};

export const eightSevenRiver: Spot = {
  id: "math.check-87-river",
  hero: "BTN",
  cards: "8c 7c",
  villains: {
    BB: {
      type: "rec",
      notes: "Pays small river bets with any old pair. Gets stingy when they're big.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh Td 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "4h", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB check" },
  },
};

export const coldShove: Spot = {
  id: "math.check-ak-shove",
  hero: "BTN",
  cards: "Ah Kc",
  villains: {
    CO: { type: "rec" },
    BB: {
      type: "nit",
      notes: "Hasn't re-raised anybody tonight.",
    },
  },
  line: { pre: "CO raise 10, BTN raise 35, SB fold, BB allin, CO fold" },
};

export const jacksShortStack: Spot = {
  id: "math.check-aj-short",
  hero: "CO",
  cards: "Ac Jd",
  villains: {
    BB: { type: "station", stack: 80, notes: "Hasn't folded a pair since he sat down." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Js 7h 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "4s", acts: "BB check" },
  },
};

export const fiveFour: Spot = {
  id: "math.check-54-diamonds",
  hero: "BTN",
  cards: "5d 4d",
  villains: { HJ: { type: "rec", notes: "Pays rivers with any king." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kd 9d 2s", acts: "HJ bet 15, BTN call" },
    turn: { card: "Tc", acts: "HJ bet 15" },
  },
};
const fiveFourBig = vary(fiveFour, {
  id: "math.check-54-diamonds-big",
  line: { turn: { card: "Tc", acts: "HJ bet 60" } },
});
const fiveFourNit = vary(fiveFour, {
  id: "math.check-54-diamonds-nit",
  villains: { HJ: { type: "nit", notes: "Checks when flushes come. Folds when they bet." } },
});

export const CHECKPOINT: DrillItem[] = [
  {
    id: "first-hand-with-him",
    table: { spot: straightShoved },
    tags: {
      level: 1,
      players: ["unknown"],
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
        concepts: ["nuts"],
        kind: "act",
        prompt:
          "He called twice, checked twice, and now he shoves $140 into $121. You've never seen him before.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "Look at the board again. Queen, nine, eight, three, two, no flush, no pair. Name a hand that beats queen-high straight.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You have the best hand there is. The price, his range and his face are all somebody else's problem.",
          },
        ],
        explain:
          "Jack-ten on [Qh 9s 3d 8c 2s] is the nuts. If you started working out what 140 into 121 needs, nice habit, wrong hand. Check what you've got before you check what it costs.",
      },
    ],
  },
  {
    id: "king-high-spades",
    table: { spot: spadesTurn },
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
        id: "count",
        think: "predict",
        concepts: ["out", "combo-draw"],
        kind: "number",
        prompt: "You have [As Js] on [Ks 8s 4d Th]. How many cards make you a straight or a flush?",
        hint: "What does a queen do?",
        answer: 12,
        within: 0,
        unit: "outs",
        explain:
          "Nine spades, plus queens for ace-high straight. The [Qs] is already in the spades, so three more.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["pot-odds", "rule-of-2-and-4", "implied-odds"],
        kind: "act",
        prompt: "He bets $30 into $53. $145 behind.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "It's 26% to call and you're 26% before counting the aces or the river.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You've got the price, nearly everything you make is the best hand, and he bets kings until he's stopped.",
          },
          {
            id: "raise",
            act: "raise",
            to: 90,
            verdict: "fine",
            why: "Lots of outs behind it. But he likes his kings, so mostly you'd be paying more for the same card.",
          },
        ],
        explain:
          "A bit over half pot: 30 ÷ 113 is 26 or 27%. Twelve outs doubled plus one is 25, really 26. Dead level on the cards, with $145 behind and next to nothing that beats you when it comes in.",
      },
    ],
  },
  {
    id: "ten-dollars",
    table: { spot: sevenHigh },
    tags: {
      level: 2,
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
        concepts: ["pot-odds", "bluff"],
        kind: "act",
        prompt: "The hearts missed. He bets $10 into $47, so you're getting nearly six to one.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Seven-high beats nothing he can have. Six to one on zero is zero.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "15% is all you need, and you don't have it. You'd lose to eight-high.",
          },
          {
            id: "raise",
            act: "raise",
            to: 60,
            verdict: "wrong",
            why: "Against someone who gives up those weak kings, sure. He's called both times you tried this.",
          },
        ],
        explain:
          "It's the best price of the night and it has nothing to do with your hand. Someone who folds nines to a raise would make this a bluffing spot. He isn't that person, so it's $10 you keep.",
      },
    ],
  },
  {
    id: "third-big-river",
    table: { spot: queenRiver },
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
        id: "sort",
        think: "read",
        concepts: ["combo", "range"],
        kind: "sort",
        prompt:
          "He's bet all three streets and this one's $115 into $117. Split up what does that.",
        buckets: [
          { id: "beats", label: "Beats me" },
          { id: "missed", label: "Missed" },
        ],
        items: [
          { id: "sets", label: "Tens, sixes, threes", hands: "TT, 66, 33", in: "beats" },
          { id: "overpairs", label: "Aces and kings", hands: "AA, KK", in: "beats" },
          { id: "two-pair", label: "Queen-ten suited", hands: "QTs", in: "beats" },
          {
            id: "straight-draws",
            label: "King-jack, jack-nine, nine-eight, all suited",
            hands: "KJs, J9s, 98s",
            in: "missed",
          },
        ],
        explain:
          "19 that beat you, 12 that missed. He'd check king-queen here, most of the time, so it isn't on the list.",
      },
      {
        id: "if-all",
        think: "predict",
        concepts: ["combo"],
        kind: "number",
        prompt: "Suppose he bluffs every one of the misses. How often is ace-queen good?",
        answer: 39,
        within: 4,
        unit: "%",
        explain: "12 out of 31. That would be plenty: a pot-size bet asks for one in three.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["pot-odds", "combo", "bluff-catcher"],
        kind: "act",
        prompt: "Now decide, with what you know about him.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "If he gives up on half the misses it's 6 out of 25: 24%, and you need 33. Most recs give up on more than half.",
          },
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "If he fires all of them it's right, and there are players who do: a reg with some nerve, any maniac. You'd be guessing that he's one.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "Sets call, missed draws fold. You'd win the pot you were winning and lose the stack you weren't.",
          },
        ],
        explain:
          "The arithmetic fits on a napkin: 39% if he bluffs them all, 24% if he bluffs half, and you need 33%. So it comes down to how often he bets his misses, and you don't know.\n\nWhen you don't know, use what most people like him do. Most recs bet a draw twice and then lose their nerve. If he turns over jack-nine here one day, remember it.",
      },
    ],
  },
  {
    id: "sixes-and-a-re-raise",
    table: { spot: sixesReRaised },
    tags: { level: 2, players: ["nit"], street: "pre" },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["set-mining", "implied-odds"],
        kind: "act",
        prompt: "You made it $10, he made it $35. $25 to call, and he'll have $165 behind.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Seven and a half misses at $25 is $188. Take off the $48 out there and you need $140 of his $165, every time you hit.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Right person, wrong stack. There's under seven times the call behind him.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "Aces and kings don't fold to $200.",
          },
        ],
        explain:
          "He's perfect for this: he has the big pair and he can't fold it. With $600 each you'd call and hope. With $165 behind there isn't enough at the end to pay for all the times you miss.",
      },
    ],
  },
  {
    id: "eight-high-river",
    table: { spot: eightSevenRiver },
    tags: {
      level: 2,
      players: ["rec"],
      street: "river",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "bar",
        think: "predict",
        concepts: ["break-even"],
        kind: "number",
        prompt:
          "$51 in the middle, and you're thinking about bluffing all $51 of it. How often does that have to work?",
        answer: 50,
        within: 2,
        unit: "%",
        explain: "One bet in there, plus one.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["fold-equity", "break-even"],
        kind: "act",
        prompt: "He called the flop and has checked twice since. You have eight-high.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Eight-high wins nothing. It gives up on a pot that's there to be won.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "His missed draws and ace-highs go, and that's enough to show a small profit. The tens and little pairs call, because $17 is his kind of price.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1,
            verdict: "best",
            why: "The missed draws and ace-highs go, and so do most of the tens and small pairs. You needed half.",
          },
        ],
        explain:
          "Split him three ways. Jacks and the odd four call, and that's about a quarter of it. Missed straights and ace-highs fold to anything. Tens and down are the ones listening to your number, and a full-pot bet is one they don't like.",
      },
    ],
  },
  {
    id: "ace-king-cold",
    table: { spot: coldShove },
    tags: { level: 3, players: ["nit", "rec"], street: "pre" },
    questions: [
      {
        id: "how-often",
        think: "predict",
        concepts: ["equity", "blocker"],
        kind: "choice",
        prompt:
          "The nit wakes up in the big blind and shoves $200 over a raise and a re-raise. How often does ace-king win?",
        options: [
          {
            id: "fifth",
            label: "About one in five",
            verdict: "best",
            why: "If it's only aces and kings: 7% against one, 30% against the other.",
          },
          {
            id: "forty",
            label: "About two in five",
            verdict: "fine",
            why: "That's right if he does this with queens and ace-king as well. Some nits do. Over a raise and a re-raise, many don't.",
          },
          {
            id: "half",
            label: "About half",
            verdict: "wrong",
            why: "Only against queens and down, and a nit doesn't shove those over two people who've already raised.",
          },
        ],
        explain:
          "Holding an ace and a king leaves three ways to have each pair, which makes them rarer. It doesn't make them something else.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["equity", "pot-odds"],
        kind: "act",
        prompt: "$165 more, and there's $246 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You need 40%, and you've got about 18 against aces and kings.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Even if you give him queens and ace-king too, it's 39%. The best case is break even.",
          },
        ],
        explain:
          "165 ÷ 411 is 40%. The generous guess gets you to the price and the likely one is half of it. Your $35 is already spent, and folding ace-king before the flop is allowed.",
      },
    ],
  },
  {
    id: "top-pair-short-stack",
    table: { spot: jacksShortStack },
    tags: {
      level: 1,
      players: ["station"],
      street: "turn",
      depth: "short",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["spr", "value-bet"],
        kind: "act",
        prompt: "$51 in the middle, and he's got $55 left.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "One bet left in the hand, against someone who calls them.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.3,
            verdict: "fine",
            why: "He calls. You'll just have to do it again on the river, and hope no spade or eight gives him a reason to stop.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "best",
            why: "It's a pot-size bet and it's all of it. Sevens, tens and worse jacks pay now.",
          },
        ],
        explain:
          "55 over 51 is one bet. Against someone who hasn't folded a pair, with top pair, top kicker, make it.",
      },
    ],
  },
  {
    id: "three-friends",
    tags: { level: 2 },
    questions: [
      {
        id: "who-should-worry",
        think: "choose",
        concepts: ["ev", "variance"],
        kind: "choice",
        prompt: "End of the night, three stories. Which one has something to fix?",
        options: [
          {
            id: "bluffer",
            label: "Bluffed half pot on three rivers. Two got called.",
            verdict: "wrong",
            why: "One in three is exactly break-even at half pot, and three tries tell you nothing.",
          },
          {
            id: "winner",
            label: "Called $40 into a $40 pot on the turn with a gutshot. Got there, won $300.",
            verdict: "best",
            why: "He needed one in three and had one in eleven. Ten misses at $40 is $400, so $300 doesn't cover it.",
          },
          {
            id: "caller",
            label:
              "Called a third-of-the-pot river bet three times with second pair. Lost all three.",
            verdict: "wrong",
            why: "Good one time in five is enough at that price. Losing three in a row is about even money.",
          },
        ],
        explain:
          "The only one who won is the only one with a problem. At $40 a go he'd have to win $400 or more *every* time he gets there, and he was pleased with $300. If the call had been $10, it'd be a different story.",
      },
    ],
  },
  {
    id: "small-diamonds",
    tags: { level: 3, players: ["rec"], street: "turn", pot: "single", position: "in" },
    questions: [],
    whatIf: {
      id: "five-four",
      title: "Five-four of diamonds",
      start: {
        table: { spot: fiveFour },
        question: {
          id: "start",
          think: "choose",
          concepts: ["pot-odds", "implied-odds"],
          kind: "act",
          prompt: "He bets $15 into $53, and he's got $160 behind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 18% and nine diamonds is nearly 20.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "The price is right on the cards alone, and he pays rivers.",
            },
          ],
          explain:
            "15 ÷ 83 is 18%, nine outs is 19 or 20. Anything he pays on the river is a bonus, less the odd time he has bigger diamonds.",
        },
      },
      twists: [
        {
          id: "sixty",
          changes: "size",
          from: "start",
          say: "He bets $60 instead.",
          table: { spot: fiveFourBig },
          question: {
            id: "sixty",
            think: "choose",
            concepts: ["pot-odds", "implied-odds"],
            kind: "act",
            prompt: "$60 into $53. He'd have $115 behind.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Four misses at $60 is $240, less $113: you'd need $127 on the river and he's only got $115.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "35% needed, 20% in hand, and not enough chips behind him to cover the difference.",
              },
            ],
            explain:
              "You don't have to wonder whether he pays. If he paid every last dollar every time, it still wouldn't be enough.",
          },
          shift:
            "Same draw, same payer. The bigger bet raised what you need and shrank what's left to win, both at once.",
        },
        {
          id: "nit",
          changes: "player",
          from: "start",
          say: "Back to $15. Now he's the kind who folds the moment a flush comes in.",
          table: { spot: fiveFourNit },
          question: {
            id: "nit",
            think: "choose",
            concepts: ["pot-odds", "implied-odds"],
            kind: "act",
            prompt: "$15 into $53. You won't get another dollar out of him.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You didn't need another dollar. The pot's paying you already.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "18% needed, nearly 20 in hand, and a third diamond he folds to is still $68 for you.",
              },
            ],
            explain:
              "Misses times the call, less the pot: 4 × 15 is 60, less 68. Below zero, so later money isn't part of this one. (If he does put money in after a diamond comes, believe him.)",
          },
          shift:
            "He went from a great customer to a terrible one and the answer stayed. You were only relying on the pot.",
        },
      ],
      lesson:
        "Do the price first. If it's enough, you can stop thinking about who pays. If it's nowhere near, you can stop too. The person matters in between.",
    },
  },
];

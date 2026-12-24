import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, aceQueenJack, aceQueenRaised, aceQueenStation, stop } from "./spots";

const sevens: Spot = {
  id: "whole-hand.77-wet-set",
  stack: 300,
  hero: "CO",
  cards: "7c 7d",
  villains: {
    BB: { type: "rec", notes: "Can't fold a jack. Has mentioned this about themselves." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jh 7h 6c", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "2s", acts: "BB check, CO bet 45, BB call" },
    river: { card: "Kh", acts: "BB check" },
  },
};

const kings: Spot = {
  id: "whole-hand.kk-dry-front",
  stack: 300,
  hero: "HJ",
  cards: "Kh Kc",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets when they like their hand, and has shown one river bluff in three hours.",
    },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "8d 4s 2c", acts: "HJ bet 18, BTN call" },
    turn: { card: "Js", acts: "HJ bet 45, BTN call" },
    river: { card: "Ad", acts: "HJ check, BTN bet 60" },
  },
};

const secondPair: Spot = {
  id: "whole-hand.aj-second-pair",
  hero: "CO",
  cards: "Ah Jh",
  villains: {
    BB: {
      type: "station",
      notes: "Called three streets with fours last week and still talks about it.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qc Jd 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "6h", acts: "BB check, CO bet 25, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};

const letThem: Spot = {
  id: "whole-hand.ak-let-them",
  hero: "BB",
  cards: "As Kd",
  villains: {
    CO: {
      type: "maniac",
      tendencies: ["barrels-too-much"],
      notes: "Bet all three streets with jack-high an hour ago and laughed when you called.",
    },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Ks 7d 2c", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "9h", acts: "BB check, CO bet 45, BB call" },
    river: { card: "4s", acts: "BB check, CO allin" },
  },
};
const letThemRec = vary(letThem, {
  id: "whole-hand.ak-lead-rec",
  villains: {
    CO: { type: "rec", notes: "Bets the flop after raising. Usually stops there without a hand." },
  },
});

const kingQueen: Spot = {
  id: "whole-hand.kq-queen-high",
  stack: 300,
  hero: "CO",
  cards: "Ks Qs",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls with any pair on the flop. By the river they'd like it to be a decent one.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qd 7c 3h", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "5s", acts: "BB check, CO bet 35, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};

const acesRaised: Spot = {
  id: "whole-hand.aa-river-raise",
  stack: 300,
  hero: "CO",
  cards: "As Ad",
  villains: {
    BB: { type: "rec", notes: "Plays every pot with a smile. Hasn't raised a river tonight." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Tc 8d 4s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "3h", acts: "BB check, CO bet 35, BB call" },
    river: { card: "Jd", acts: "BB check, CO bet 70, BB raise 210" },
  },
};

const kingTenWhale: Spot = {
  id: "whole-hand.kt-whale",
  hero: "CO",
  cards: "Kh Td",
  villains: {
    BB: { type: "whale", notes: "Won a pot with king-three an hour ago and would do it again." },
  },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Kc 7d 4s", acts: "BB check" } },
};
const kingTenNit = vary(kingTenWhale, {
  id: "whole-hand.kt-nit",
  villains: { BB: { type: "nit", notes: "Has shown two hands tonight: kings, and ace-king." } },
});

export const gettingPaid: Lesson = {
  id: "whole-hand.getting-paid",
  title: "A value hand, start to finish",
  asks: "Can I get three streets without scaring anyone?",
  summary: "One hand, from a limp to the last chip, with the same question asked on every street.",
  teaches: ["geometric"],
  steps: [
    {
      id: "before-the-flop",
      title: "One limp, and you've got ace-queen",
      table: stop(aceQueen, "pre", 1),
      blocks: [
        {
          kind: "text",
          text: "We're going to play this one all the way through, slowly, with every question asked. $1/$2, $300 each. Someone limps, and it folds to you on the button with [Ad Qd].",
        },
        {
          kind: "question",
          question: {
            id: "iso",
            think: "choose",
            concepts: ["isolation", "limp"],
            kind: "act",
            prompt: "The limper likes to see flops. It's on you.",
            options: [
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "Now the blinds are in too, and you've got a lovely hand in a tiny pot with three people.",
              },
              {
                id: "eight",
                act: "raise",
                to: 8,
                verdict: "fine",
                why: "It's a raise. It's also a price the blinds may come along for, and you wanted this one alone.",
              },
              {
                id: "fourteen",
                act: "raise",
                to: 14,
                verdict: "best",
                why: "They limped to see a flop and they'll pay $14 to see it. The blinds mostly won't.",
              },
              {
                id: "forty",
                act: "raise",
                to: 40,
                verdict: "wrong",
                why: "You've just folded out queen-jack, which is the hand you were hoping they had.",
              },
            ],
            explain:
              "The raise has a job already: a pot with this one person, with you last to act, while they still have king-nine and queen-ten in their hand. Everything good that happens later starts with who's here.",
          },
        },
      ],
    },
    {
      id: "flop-read",
      title: "What did they bring?",
      table: stop(aceQueen, "flop", 1),
      blocks: [
        {
          kind: "text",
          text: "They call. The flop is [Qs 9h 4c] and they check. Don't look at your queen yet. Look at theirs.",
        },
        {
          kind: "range",
          title: "Limps, calls $14, sees Q-9-4",
          board: "Qs 9h 4c",
          layers: [
            {
              label: "Nothing much",
              range: "A8-A5, A3-A2, K8s-K5s, 87s, 76s, 65s, 86s, T7s",
              tone: "air",
            },
            { label: "Straight draws", range: "KJ, KT, JT, J8s, T8s", tone: "draw" },
            { label: "Small pairs", range: "33, 55-88, A4, K4s, 54s, 64s", tone: "medium" },
            { label: "A nine", range: "A9, K9, J9, T9, 98, 97s", tone: "medium" },
            { label: "A worse queen", range: "QJ, QT, Q8, Q7s, Q6s", tone: "accent" },
            { label: "Beats you", range: "99, 44, Q9", tone: "value" },
          ],
          note: "A rough picture of a loose limper. They'd have raised aces, kings, ace-king and usually king-queen.",
        },
        {
          kind: "question",
          question: {
            id: "flop-goal",
            think: "goal",
            concepts: ["value-target", "hand-category"],
            kind: "choice",
            prompt: "So what does ace-queen want from this hand?",
            options: [
              {
                id: "three",
                label: "Three bets, from queens and nines",
                verdict: "best",
                why: "There are a lot of those, nearly all behind you, and this person pays with them.",
              },
              {
                id: "win-now",
                label: "To win it now, before a king or a ten comes",
                verdict: "wrong",
                why: "$31 is there. The other $100 is in their nines. A king helps a few hands; you can cope with that when it happens.",
              },
              {
                id: "cheap",
                label: "A cheap showdown, it's only one pair",
                verdict: "wrong",
                why: "One pair of queens with an ace, against somebody who limped king-nine. It's about as good as one pair gets.",
              },
            ],
            explain:
              "You've got a small list of hands that beat you and a long list that'll pay. That's a three-street hand until somebody says otherwise.",
          },
        },
      ],
    },
    {
      id: "flop-bet",
      title: "The first bet",
      table: stop(aceQueen, "flop", 1),
      blocks: [
        {
          kind: "question",
          question: {
            id: "flop-size",
            think: "choose",
            concepts: ["value-target", "geometric"],
            kind: "act",
            prompt: "$31 in the middle, $286 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You wanted three bets. That leaves two.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Everybody calls. Then the turn bet is smaller, and the river bet is smaller than that.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "A nine calls $20 on the flop without a second thought. So does king-jack.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.6,
                verdict: "wrong",
                why: "$50 into $31 loses the small pairs and starts losing nines. You need them for later.",
              },
            ],
            explain:
              "The people you want are happy at $20. It also sets the size of everything after it.",
          },
        },
        {
          kind: "math",
          title: "Start with $20 or start with $10, then bet 70% and 50%",
          lines: [
            { say: "$20 on the flop makes the pot", sum: "31 + 40", is: 71, unit: "$" },
            { say: "Then $50, and the river pot is", sum: "71 + 100", is: 171, unit: "$" },
            { say: "Three bets in all: $20, $50 and $85", sum: "20 + 50 + 85", is: 155, unit: "$" },
            { say: "$10 instead makes the pot", sum: "31 + 20", is: 51, unit: "$" },
            { say: "Then $36, and the river pot is", sum: "51 + 72", is: 123, unit: "$" },
            { say: "Three bets: $10, $36 and $61", sum: "10 + 36 + 61", is: 107, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Ten dollars less on the flop costs you $48 by the end. Pots grow by multiplying. Betting the same share each time so the money goes in smoothly has a name, {geometric|geometric sizing}, but the useful bit is simpler: the flop bet is the cheapest place to make the river bet bigger.",
        },
      ],
    },
    {
      id: "turn-read",
      title: "They called. Who's left?",
      table: stop(aceQueen, "turn", 1),
      blocks: [
        {
          kind: "question",
          question: {
            id: "who-is-left",
            think: "read",
            concepts: ["range", "value-target"],
            kind: "sort",
            prompt:
              "They called $20 and the turn is the [2h]. Take their flop hands and say what the call did to them.",
            buckets: [
              { id: "here", label: "Still here" },
              { id: "gone", label: "Mostly gone" },
              { id: "less", label: "Would have raised, mostly" },
            ],
            items: [
              { id: "queens", label: "Q-J, Q-T, Q-8", hands: "QJ, QT, Q8", in: "here" },
              {
                id: "nines",
                label: "A-9, K-9, J-9, T-9, 9-8",
                hands: "A9, K9, J9, T9, 98",
                in: "here",
              },
              { id: "draws", label: "K-J, K-T, J-T", hands: "KJ, KT, JT", in: "here" },
              {
                id: "air",
                label: "A-8, A-7, A-6, K-8 suited",
                hands: "A8, A7, A6, K8s",
                in: "gone",
              },
              {
                id: "monsters",
                label: "9-9, 4-4, Q-9",
                hands: "99, 44, Q9",
                in: "less",
                why: "Most recs raise these on the flop. Some just call, so leave a few in.",
              },
            ],
            explain:
              "Well over a hundred hands you're beating, and a dozen that beat you, half of which would have said so by now. A deuce helped nobody. The question for the turn is the same one, and the answer hasn't moved.",
          },
        },
      ],
    },
    {
      id: "turn-bet",
      title: "The second bet",
      table: stop(aceQueen, "turn", 1),
      blocks: [
        {
          kind: "question",
          question: {
            id: "turn-size",
            think: "choose",
            concepts: ["barrel", "value-target"],
            kind: "act",
            prompt: "They check. $71 in the middle, $266 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "The straight draws get a free card, and the nines get to keep their money.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "$23 when queens, nines and draws were going to call $50. There's nobody here who needs the discount.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Queens call. Most nines call. Draws pay a bad price to miss.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You'd get the queens. You'd lose the nines, and there are twice as many of those.",
              },
            ],
            explain:
              "Turns are where people who like their hand and people with a draw both say yes. After the river card, half of that audience goes home. Get paid while they're here.",
          },
        },
        {
          kind: "question",
          question: {
            id: "before-the-river",
            think: "predict",
            concepts: ["line", "scare-card"],
            kind: "pick",
            prompt:
              "They call $50. Before the river comes: which of these would change your last bet?",
            options: [
              {
                id: "jack",
                label: "[Jc]",
                right: true,
                why: "Q-J, J-9 and K-T all just passed you.",
              },
              {
                id: "ten",
                label: "[Td]",
                right: true,
                why: "K-J makes a straight, and Q-T and T-9 make two pair.",
              },
              { id: "seven", label: "[7s]", right: false, why: "Helps 9-7 and Q-7. A few hands." },
              {
                id: "nine",
                label: "[9s]",
                right: true,
                why: "The biggest group you were betting for has three of a kind.",
              },
              {
                id: "king",
                label: "[Kd]",
                right: true,
                why: "K-J, K-T and K-9 have caught up. You're not dead, but the last bet shrinks or goes away.",
              },
              { id: "three", label: "[3s]", right: false },
            ],
            explain:
              "Say it before the card lands and you'll believe yourself. Say it after and you'll find a reason.",
          },
        },
      ],
    },
    {
      id: "river-read",
      title: "The seven of spades",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "question",
          question: {
            id: "river-callers",
            think: "predict",
            concepts: ["elastic", "value-target", "thin-value"],
            kind: "sort",
            prompt:
              "$171 in the middle, $216 behind, and they check. Don't pick a size yet. Say you bet about $85: who does what?",
            buckets: [
              { id: "calls", label: "Calls" },
              { id: "torn", label: "Depends on the price" },
              { id: "folds", label: "Folds" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              { id: "queens", label: "Q-J, Q-T, Q-8", hands: "QJ, QT, Q8", in: "calls" },
              {
                id: "nines",
                label: "K-9, J-9, T-9, 9-8",
                hands: "K9, J9, T9, 98",
                in: "torn",
                why: "They paid with second pair before. They'd rather it was $60 than $160.",
              },
              { id: "small", label: "A-4, 6-6, 5-5", hands: "A4, 55, 66", in: "folds" },
              { id: "missed", label: "K-J, K-T, J-T", hands: "KJ, KT, JT", in: "folds" },
              {
                id: "beats",
                label: "4-4, 2-2, Q-9, 9-7 and Q-7 suited",
                hands: "44, 22, Q9, 97s, Q7s",
                in: "beats",
              },
            ],
            explain:
              "The queens are calling anything reasonable, and there are 24 of them. The nines are listening to the number, and there are 48. The draws you charged on the turn have nothing left to pay you with. So the size is a question for the nines.",
          },
        },
      ],
    },
    {
      id: "river-bet",
      title: "The last bet, to the dollar",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "question",
          question: {
            id: "river-size",
            think: "choose",
            concepts: ["elastic", "thin-value"],
            kind: "size",
            prompt: "Set it.",
            from: 0.2,
            to: 1.2,
            bands: [
              {
                upTo: 0.32,
                verdict: "fine",
                why: "You get nearly all the nines. The queens would have paid double.",
              },
              {
                upTo: 0.68,
                verdict: "best",
                why: "Queens call, and a good few nines sigh and call too. That's as much as those two groups will pay together.",
              },
              {
                upTo: 0.95,
                verdict: "fine",
                why: "Mostly queens now. It earns about as much as a smaller bet if they're in a calling mood.",
              },
              {
                upTo: 1.2,
                verdict: "wrong",
                why: "The nines are gone and so are the weaker queens. The hands that beat you stay for all of it.",
              },
            ],
            explain:
              "Somewhere around half the pot, $85 or so. Say half the nines call that: you're getting paid by about 48 hands and losing to 16. Bet the whole $216 and you'd need the queens to be braver than they are.",
          },
        },
        {
          kind: "question",
          question: {
            id: "if-raised",
            think: "predict",
            concepts: ["line", "rec"],
            kind: "choice",
            prompt:
              "One more thing, before your chips go in. If they shove over your $85, what are you doing?",
            options: [
              {
                id: "call",
                label: "Calling, for that price I'd have to",
                verdict: "wrong",
                why: "You'd need about 22%. Against this person it's closer to 3%.",
              },
              {
                id: "see",
                label: "Deciding when it happens",
                verdict: "wrong",
                why: "With $472 in the middle and a small crowd watching. You'll talk yourself into it.",
              },
              {
                id: "fold",
                label: "Folding",
                verdict: "best",
                why: "A rec who has called twice and then moves in on the river has two pair or better. There's nothing worse than ace-queen in there.",
              },
            ],
            explain:
              "Decide it now, when it's free. A bet you can fold after is still a good bet. You're betting for the queens and nines, and those just call.",
          },
        },
      ],
    },
    {
      id: "and-they-shove",
      title: "Same hand, worse night",
      table: { spot: aceQueenRaised },
      blocks: [
        {
          kind: "question",
          question: {
            id: "shoved-on",
            think: "choose",
            concepts: ["pot-odds", "rec"],
            kind: "act",
            prompt: "And they do shove. $131 more, $472 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You answered this a minute ago. Nothing's changed except the size of the pot, and that's supposed to tempt you.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd need them to do this with a worse queen about one time in four or five. They call with those.",
              },
            ],
            explain:
              "Q-7, 9-7, Q-9, deuces. They got there or they were hiding. If this person had ever shown up with a river bluff-raise we'd talk about the price. Until then it's a two-second fold, and all three of your bets were good.",
          },
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Built on the flop, trimmed by each call. By the river it was queens, nines and busted draws.",
            },
            { think: "goal", text: "Money from queens and nines, on all three streets." },
            {
              think: "predict",
              text: "Both pay $20. Both pay $50. On the end, queens pay anything sensible and nines want a price.",
            },
            { think: "choose", text: "$20, $50, $85. Fold to a shove." },
          ],
        },
      ],
    },
    {
      id: "replay",
      title: "Play it again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "aq-replay",
            title: "The river, twice more",
            start: {
              table: { spot: aceQueen },
              question: {
                id: "aq-again",
                think: "choose",
                concepts: ["elastic", "value-target"],
                kind: "act",
                prompt: "The rec, the [7s], $171 in the middle. You know this one.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Two groups were waiting to pay.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "best",
                    why: "All the queens, some of the nines.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "Loses the nines and half the queens.",
                  },
                ],
                explain: "Half the pot, because the biggest group left is one that cares.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same cards. Now it's the person who called $90 with third pair.",
                table: { spot: aceQueenStation },
                question: {
                  id: "aq-station",
                  think: "choose",
                  concepts: ["inelastic", "station"],
                  kind: "act",
                  prompt: "They check to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You'd have to explain this one to the rest of us.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "Paid. By people who'd have paid more.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Their nines, their queens, some of their fours. The number hardly comes into it.",
                    },
                  ],
                  explain:
                    "The nines were the ones listening to the price, and this person's nines aren't. So there's no reason to hold back. All $216 is reasonable too, if you think they'd shrug at it.",
                },
                shift:
                  "Your hand, the board and what they've got are about the same. One thing moved: the group that cared about the number stopped caring.",
              },
              {
                id: "jack-river",
                changes: "board",
                from: "start",
                say: "Back to the rec. The river's the [Jc] instead of the seven.",
                table: { spot: aceQueenJack },
                question: {
                  id: "aq-jack",
                  think: "choose",
                  concepts: ["scare-card", "thin-value"],
                  kind: "act",
                  prompt: "You named this card on the turn. They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You'll usually win it. Q-J, J-9 and K-T have all passed you, and checking keeps the bill down.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "best",
                      why: "Big hands often bet that jack themselves, so a check is good news. Queens, a pair of jacks and some nines still call $56.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "At $130 the nines and jacks are out. You're down to queens on one side, and straights and two pair on the other.",
                    },
                  ],
                  explain:
                    "It's a much worse card, and still not a disaster. About 47 hands you'd left in the back of your mind now beat you, though the best of them would often lead out here. So the big last bet goes and a small one, or none, replaces it. If they raise the small one, you're gone.",
                },
                shift:
                  "The plan said three bets unless something like this came. It came. You kept the reasoning, who pays and who doesn't, and got a smaller answer out of it.",
              },
            ],
            lesson:
              "The river's only easy because the flop and turn were done properly: you know who's left. Then the person sets the price and the card decides whether there's a bet at all.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "The raise picks who's here. The flop bet picks who's still here. The river's just the bill.",
    "On each street: who's left, what do they pay, did that card move anybody?",
    "Bet the early streets properly. $10 less on the flop can be $50 less by the end.",
    "Decide what you'll do against a raise before you bet.",
  ],
  drills: [
    {
      id: "set-of-sevens",
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "sevens-run",
        title: "A set on a wet board",
        start: {
          table: stop(sevens, "flop", 1),
          question: {
            id: "sevens-flop",
            think: "choose",
            concepts: ["set", "wet", "slowplay"],
            kind: "act",
            prompt:
              "You flop three sevens on [Jh 7h 6c]. They check. $21 in the middle, $290 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They came to call. Letting hearts and straight draws look for free is a gift to the wrong people.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Gets calls. Then you're trying to put $280 in over two streets.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.85,
                verdict: "best",
                why: "A jack, a six, hearts, nine-eight: they all call this, and you need to start early to get $290 in.",
              },
            ],
            explain:
              "Deep, wet, and against someone who can't fold a jack. All three say bet, and bet properly.",
          },
        },
        twists: [
          {
            id: "sevens-turn",
            changes: "action",
            from: "last",
            say: "You bet $18 and they called. The turn's the [2s]. They check.",
            table: stop(sevens, "turn", 1),
            question: {
              id: "sevens-turn",
              think: "choose",
              concepts: ["barrel", "value-target"],
              kind: "act",
              prompt: "$57 in the middle, $272 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "This is the last street where the draws will pay you.",
                },
                {
                  id: "good",
                  act: "bet",
                  size: 0.8,
                  verdict: "best",
                  why: "Jacks, hearts and straight draws are all still paying, and next street half of them won't be.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.35,
                  verdict: "wrong",
                  why: "$20 gives a flush draw close to the right price and leaves you $250 short of all in.",
                },
              ],
              explain:
                "Nobody left on a deuce. You're ahead of everything except the odd set of jacks, so the only mistake here is modesty.",
            },
            shift:
              "Nothing moved. It's worth noticing when that's true, because the answer is quick: same people, bigger pot, same share of it.",
          },
          {
            id: "sevens-river",
            changes: "action",
            from: "last",
            say: "They call $45. The river's the [Kh], and they check.",
            table: { spot: sevens },
            question: {
              id: "sevens-river",
              think: "choose",
              concepts: ["scare-card", "thin-value"],
              kind: "act",
              prompt: "The hearts got there. $147 in the middle, $227 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "One hand in eight or so is a flush. You're letting all the others off.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.4,
                  verdict: "best",
                  why: "A jack can still call $60. It might fold $150 with that board out there.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "On the turn a jack would have called nearly anything. With a king and three hearts up, it's flushes that call $227.",
                },
              ],
              explain:
                "The card you didn't want, and it still didn't put you behind. They've got far more jacks than flushes. It did change what jacks will pay, so the bet comes down. If they raise, let it go.",
            },
            shift:
              "You're still ahead most of the time. The price moved: your customers have seen the hearts as well.",
          },
        ],
        lesson:
          "Big early while the draws are paying, then a size a nervous jack can call. Monsters don't have to go all in to have done well.",
      },
    },
    {
      id: "kings-from-the-front",
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "kings-run",
        title: "Kings on a dry board, first to act",
        start: {
          table: stop(kings, "turn", 0),
          question: {
            id: "kings-turn",
            think: "choose",
            concepts: ["overpair", "barrel"],
            kind: "act",
            prompt:
              "You bet $18 on 8-4-2 and the button called. The turn's the [Js]. $63 in the middle, $270 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They mostly bet when they like their hand, so sevens and eights will happily check it back.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Eights, middle pairs and now some jacks. Nineteen hands in twenty that called are worse than kings.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "Folds the sevens and nines you were charging.",
              },
            ],
            explain:
              "First to act, you can't wait for them to bet it for you unless they're a person who does. This one isn't.",
          },
        },
        twists: [
          {
            id: "kings-ace",
            changes: "action",
            from: "last",
            say: "They call $45. The river's the [Ad].",
            table: stop(kings, "river", 0),
            question: {
              id: "kings-ace",
              think: "choose",
              concepts: ["scare-card", "showdown-value"],
              kind: "act",
              prompt: "$153 in the middle, $225 behind. You're first.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "A-8, A-J, A-4 and the A-5 and A-3 that came along with a gutshot: more than a third of what's left has you beat.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Eights and nines might pay $50, and it stops them picking a bigger number. It's close.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "wrong",
                  why: "Now nines are folding, and the ones who call $115 have an ace.",
                },
              ],
              explain:
                "People either ignore this card or panic at it. Count instead. On 8-4-2 a rec calls with plenty of aces: a pair and an ace, or a gutshot and an ace. That's a real group. You still win nearly two times in three, which makes kings a hand that wants a cheap showdown.",
            },
            shift:
              "Two bets for eights and nines became a hand that hopes nobody bets. Same kings, new job, and it took one card.",
          },
          {
            id: "kings-facing",
            changes: "action",
            from: "last",
            say: "You check. They bet $60.",
            table: { spot: kings },
            question: {
              id: "kings-facing",
              think: "choose",
              concepts: ["bluff-catcher", "pot-odds"],
              kind: "act",
              prompt: "$60 into $153.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Aces do bet here, and this person mostly has it. You only need to be right about one time in five, though.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "22% is the price. Busted seven-six and queen-ten, an eight that got ideas, a jack for thin value: that's enough.",
                },
                {
                  id: "raise",
                  act: "allin",
                  verdict: "wrong",
                  why: "Aces call and everything you beat folds.",
                },
              ],
              explain:
                "The size does it. At $60 you can be wrong three times out of four and not mind. If they'd bet $150, those same hands aren't enough and kings go in the muck.",
            },
            shift:
              "You already knew what they had. The only new thing was the price, and it was a good one.",
          },
        ],
        lesson:
          "Value, then showdown, then bluff-catcher. The cards in your hand were the same all along. Ask what they're for again each time something lands.",
      },
    },
    {
      id: "second-pair-two-streets",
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
        id: "second-pair-run",
        title: "Second pair and a station",
        start: {
          table: stop(secondPair, "flop", 1),
          question: {
            id: "sp-flop",
            think: "choose",
            concepts: ["thin-value", "station"],
            kind: "act",
            prompt: "Ace-jack on [Qc Jd 4s]. They check. $21 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Against most people, a decent plan. Against this one it's a missed payday.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "best",
                why: "Worse jacks, fours, small pairs, any gutshot. They'd call with a photo of a queen.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You'd still like the fours to come.",
              },
            ],
            explain:
              "More than four in five of their hands are worse than yours, and a big share of those call a bet.",
          },
        },
        twists: [
          {
            id: "sp-turn",
            changes: "action",
            from: "last",
            say: "They call $12. The turn's the [6h]. They check.",
            table: stop(secondPair, "turn", 1),
            question: {
              id: "sp-turn",
              think: "choose",
              concepts: ["thin-value", "barrel"],
              kind: "act",
              prompt: "$45 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Keeps it small. You're still ahead of about seven in ten, though, and they still call.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.55,
                  verdict: "best",
                  why: "Jacks, fours, pocket pairs and all the straight draws pay $25.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "Queens love it. A pair of fours has its limits, even here.",
                },
              ],
              explain:
                "The queens in there are why it's $25 and not $45. The draws are why it isn't a check.",
            },
            shift:
              "Queens are a bigger slice than they were on the flop, since they always call. You're still in front, by less.",
          },
          {
            id: "sp-river",
            changes: "action",
            from: "last",
            say: "They call again. The river's the [2c], and they check.",
            table: { spot: secondPair },
            question: {
              id: "sp-river",
              think: "choose",
              concepts: ["thin-value", "showdown-value"],
              kind: "act",
              prompt: "$95 in the middle, $153 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "The straight draws missed and won't pay. What does pay is about half queens or better.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "About a coin flip when they call. You're not losing much, and you're not making much.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "wrong",
                  why: "Second pair for three big bets, into somebody whose queens never leave.",
                },
              ],
              explain:
                "You win this pot most of the time by turning your hand over. That isn't the same as winning most of the time **when a bet gets called**, and the bet only cares about the second one.",
            },
            shift:
              "The hands that made the turn bet good were draws. The river took them away, and that left worse jacks against queens, about level.",
          },
        ],
        lesson:
          "Two streets of value from second pair is a fine result. Knowing the station calls three isn't a reason to bet three. It has to be worse hands calling.",
      },
    },
    {
      id: "let-them-do-it",
      tags: {
        level: 2,
        players: ["maniac"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "ak-rope",
        title: "Ace-king, and somebody who won't stop",
        start: {
          table: stop(letThem, "turn", 0),
          question: {
            id: "rope-turn",
            think: "choose",
            concepts: ["giving-rope", "maniac"],
            kind: "act",
            prompt:
              "The maniac raised, you called in the big blind with [As Kd]. King-high flop, you checked, they bet $18, you called. The turn's the [9h].",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They bet the turn with queen-high. They don't call with it.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "Kings and nines pay. The jack-highs, which is most of it, are gone and so is their next bet.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "You had somebody lighting money and you handed them a bucket of water.",
              },
            ],
            explain:
              "About half of what they hold is nothing at all. The only way to win money from nothing is to let it bet.",
          },
        },
        twists: [
          {
            id: "rope-river",
            changes: "action",
            from: "last",
            say: "You check, they bet $45, you call. The river's the [4s]. You check, and they're all in for $125.",
            table: { spot: letThem },
            question: {
              id: "rope-river",
              think: "choose",
              concepts: ["giving-rope", "bluff-catcher"],
              kind: "act",
              prompt: "$125 to call, $276 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "This is the bet you've been waiting for. You need it to be good about a third of the time, and it's good about four in five.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Missed straights, worse kings, a nine having an adventure. You decided this on the flop.",
                },
              ],
              explain:
                "The plan was to let them bet all three. They did. Call at a normal speed and don't make a speech either way.",
            },
            shift:
              "Nothing changed on the board or in the plan. The bet got bigger and scarier, and that was part of the plan too.",
          },
          {
            id: "rope-rec",
            changes: "player",
            from: "start",
            say: "Back to the turn. Now it's a rec who bets once and tends to stop.",
            table: stop(letThemRec, "turn", 0),
            question: {
              id: "rope-rec",
              think: "choose",
              concepts: ["value-target", "rec"],
              kind: "act",
              prompt: "$61 in the middle. First to act.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "They'll bet a king or better, and check back the sevens and tens you'd like to charge.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.6,
                  verdict: "best",
                  why: "They won't bet the turn for you, so ask. Kings, sevens, nines and pocket pairs can pay.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$170 into $61. They'll fold everything that was going to pay.",
                },
              ],
              explain: "If they'll bet it, check. If they'll only call it, bet.",
            },
            shift:
              "Same hand, same goal: get worse hands to put money in. The person decides who pushes it over the line.",
          },
        ],
        lesson:
          "Checking was the bigger bet against one of them and a missed street against the other. Ask who does the betting around here.",
      },
    },
    {
      id: "still-here-after-two",
      table: { spot: kingQueen },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "kq-left",
          think: "read",
          concepts: ["range", "combo"],
          kind: "sort",
          prompt:
            "You've bet $14 and $35 with king-queen, and they've called both. Who's still here?",
          buckets: [
            { id: "here", label: "Still here" },
            { id: "thin", label: "Mostly gone" },
          ],
          items: [
            { id: "queens", label: "Q-J, Q-T, Q-9, Q-8", hands: "QJ, QT, Q9, Q8", in: "here" },
            { id: "sevens", label: "A-7, 8-7, 7-6", hands: "A7, 87, 76", in: "here" },
            { id: "middle", label: "J-J to 8-8", hands: "88-JJ", in: "here" },
            {
              id: "ace-high",
              label: "A-J, A-T, A-9",
              hands: "AJ, AT, A9",
              in: "thin",
              why: "Good for one call out of curiosity. $35 cured it.",
            },
            {
              id: "broadway",
              label: "K-J, K-T, J-T",
              hands: "KJ, KT, JT",
              in: "thin",
              why: "No draw on this board to keep them company.",
            },
          ],
          explain:
            "Pairs, in short. On a dry board two calls means a pair, and most of theirs are under yours.",
        },
        {
          id: "kq-river",
          think: "choose",
          concepts: ["thin-value", "elastic"],
          kind: "act",
          prompt: "$119 in the middle, $241 behind. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You've just listed nearly a hundred hands that are worse and still interested.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Queens call it. Jacks and tens call it. A few sevens join in.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Most of the list is one pair below a queen. For $120 they'd like a decent one, and they've told you so.",
            },
          ],
          explain:
            "The river deuce finished a straight for ace-four and six-four. They could have it. They have far more of everything on your list.",
        },
      ],
    },
    {
      id: "aces-raised",
      table: { spot: acesRaised },
      tags: {
        level: 1,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "aa-read",
          think: "read",
          concepts: ["range", "rec"],
          kind: "choice",
          prompt:
            "Aces, three streets, and on the [Jd] they check-raise you to $210. What does that look like?",
          options: [
            {
              id: "jack",
              label: "A jack that's just made top pair",
              verdict: "wrong",
              why: "It's got a call button. Recs with a new pair are pleased, not furious.",
            },
            {
              id: "straight",
              label: "A straight or two pair that just arrived",
              verdict: "best",
              why: "Q-9 and 9-7 were drawing the whole way. Q-9 filled in on the jack, and so did 9-7. J-T and J-8 came along too.",
            },
            {
              id: "missed",
              label: "A busted draw taking a shot",
              verdict: "wrong",
              why: "First river raise of the night, for $210. It isn't the moment people pick.",
            },
          ],
          explain:
            "On T-8-4, the hands that call two bets and don't have a pair are the straight draws. This card was theirs.",
        },
        {
          id: "aa-act",
          think: "choose",
          concepts: ["pot-odds"],
          kind: "act",
          prompt: "$140 to call, $401 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The price asks for 26%. You've got about 4%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's aces, yes. It was also aces for $70, and they liked their hand more than that.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$30 more. Nobody's folding a straight for $30.",
            },
          ],
          explain:
            "You bet three times and got two calls from worse hands along the way. The third bet was fine as well. This is the bit that costs nothing if you do it quickly.",
        },
      ],
    },
    {
      id: "what-the-first-bet-bought",
      tags: { level: 2 },
      questions: [
        {
          id: "grow-1",
          think: "predict",
          concepts: ["geometric"],
          kind: "number",
          prompt:
            "There's $20 on the flop. You bet $20, then the size of the pot again on the turn, and get called both times. How big is the pot on the river?",
          hint: "Each pot-sized bet and call makes it three times as big.",
          answer: 180,
          within: 5,
          unit: "$",
          explain: "$20 becomes $60, and $60 becomes $180.",
        },
        {
          id: "grow-2",
          think: "predict",
          concepts: ["geometric"],
          kind: "number",
          prompt: "Same $20, but half-pot bets instead, both called. How big is it now?",
          hint: "Half the pot, called, doubles it.",
          answer: 80,
          within: 4,
          unit: "$",
          explain: "$20, $40, $80. Less than half as much, before you've even bet the river.",
        },
        {
          id: "which-street",
          think: "goal",
          concepts: ["geometric", "value-target"],
          kind: "choice",
          prompt: "In the ace-queen hand you made $20, $50 and $85. Which bet earned the most?",
          options: [
            {
              id: "river",
              label: "The river. It's the big one",
              verdict: "fine",
              why: "It's where the most chips moved. A lazy flop bet would have made it $61.",
            },
            {
              id: "all",
              label: "The river, but only because of the other two",
              verdict: "best",
              why: "$85 is half of $171. It was $171 because of the $20 and the $50.",
            },
            {
              id: "flop",
              label: "The flop. It's the one that kept them in",
              verdict: "wrong",
              why: "A nice thought. They were staying for $20 anyway, or for $10.",
            },
          ],
          explain:
            "People agonise over the river size and shrug at the flop size. It's worth a bit of the agonising the other way round.",
        },
      ],
    },
    {
      id: "king-ten-and-friends",
      tags: {
        level: 1,
        players: ["whale"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "kt-players",
        title: "How many streets is king-ten?",
        start: {
          table: { spot: kingTenWhale },
          question: {
            id: "kt-whale",
            think: "goal",
            concepts: ["value-target", "whale"],
            kind: "choice",
            prompt:
              "Top pair, ten kicker, and the whale checks to you. How many bets, if nothing scary comes?",
            options: [
              {
                id: "three",
                label: "Three",
                verdict: "best",
                why: "They've got king-three in there. And seven-five. And a story.",
              },
              {
                id: "two",
                label: "Two",
                verdict: "fine",
                why: "Safe and a bit shy. Any pair is calling the third as well.",
              },
              {
                id: "one",
                label: "One",
                verdict: "wrong",
                why: "The kicker looks weak next to the hands other people play. Not next to theirs.",
              },
            ],
            explain:
              "They play most hands and keep any pair. That's a lot of worse kings, sevens and fours, for three streets.",
          },
        },
        twists: [
          {
            id: "kt-nit",
            changes: "player",
            from: "start",
            say: "Same hand. Now it's the nit in the big blind.",
            table: { spot: kingTenNit },
            question: {
              id: "kt-nit",
              think: "goal",
              concepts: ["value-target", "nit"],
              kind: "choice",
              prompt: "How many bets now?",
              options: [
                {
                  id: "three",
                  label: "Three",
                  verdict: "wrong",
                  why: "By the third, the only kings left are K-Q and K-J, and they aren't worse.",
                },
                {
                  id: "two",
                  label: "Two",
                  verdict: "fine",
                  why: "A small one and maybe another. By then you're mostly hoping.",
                },
                {
                  id: "one",
                  label: "One, or none",
                  verdict: "best",
                  why: "Nines, eights and a seven pay once. After that you're the one paying.",
                },
              ],
              explain:
                "There's hardly a worse king in the building. Your kicker went from good to bad without either of you touching it.",
            },
            shift:
              "Same two cards and same flop. The number of streets came entirely from the other person's hands.",
          },
        ],
        lesson:
          "“How good is my hand?” means nothing on its own. How many worse hands call, how many times? That you can count.",
      },
    },
  ],
};

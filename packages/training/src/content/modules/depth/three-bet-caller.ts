import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** King-queen of hearts, facing the small bet after calling a re-raise. */
const kingQueen: Spot = {
  id: "depth.kq-caller",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Kh Qh",
  villains: { BTN: { type: "reg" } },
  line: {
    pre: "CO raise 25, BTN raise 95, SB fold, BB fold, CO call",
    flop: { cards: "Ac Jc 4d", acts: "CO check, BTN bet 50" },
  },
};
const bigger = vary(kingQueen, {
  id: "depth.kq-caller-big",
  line: { flop: { cards: "Ac Jc 4d", acts: "CO check, BTN bet 140" } },
});
const nit = vary(kingQueen, {
  id: "depth.kq-caller-nit",
  villains: { BTN: { type: "nit" } },
});
const tens = vary(kingQueen, { id: "depth.tt-caller", cards: "Th Td" });

const tensTurn: Spot = {
  ...tens,
  id: "depth.tt-caller-turn",
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "Ac Jc 4d", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "2s", acts: "CO check, BTN bet 190" },
  },
};
const setMoving: Spot = {
  ...kingQueen,
  id: "depth.66-caller-moving",
  cards: "6h 6c",
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "Td 9d 6s", acts: "CO check, BTN bet 60" },
  },
};
const setStill: Spot = {
  ...kingQueen,
  id: "depth.77-caller-still",
  cards: "7h 7c",
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "Ks 7d 2c", acts: "CO check, BTN bet 50" },
  },
};
const tensNit: Spot = {
  ...nit,
  id: "depth.tt-caller-nit",
  cards: "Th Td",
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "As 7d 4c", acts: "CO check, BTN bet 60" },
  },
};
const ninesRiver: Spot = {
  ...kingQueen,
  id: "depth.99-caller-checked",
  cards: "9h 9d",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "Kc 6s 2h", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "4d", acts: "CO check, BTN check" },
    river: { card: "3s", acts: "" },
  },
};
const jacksPre: Spot = {
  id: "depth.jj-called-reraise",
  hero: "CO",
  cards: "Js Jd",
  villains: { BTN: { type: "nit" } },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Td 5s 3c", acts: "CO check, BTN bet 40" },
  },
};
const aceQueen: Spot = {
  ...kingQueen,
  id: "depth.aq-caller",
  cards: "Ah Qd",
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "Qs 7d 2c", acts: "CO check, BTN bet 60" },
  },
};
const nothing: Spot = {
  ...kingQueen,
  id: "depth.t9-caller-nothing",
  cards: "Ts 9s",
  line: {
    pre: kingQueen.line.pre,
    flop: { cards: "Ac Kd 4h", acts: "CO check, BTN bet 50" },
  },
};

export const threeBetCaller: Lesson = {
  id: "depth.three-bet-caller",
  title: "You called the re-raise",
  asks: "They re-raised, I called, here comes the small bet. What's my plan?",
  summary:
    "The first bet says almost nothing. Call it with plenty, and save your respect for the second.",
  teaches: ["c-bet"],
  steps: [
    {
      id: "small-bet",
      title: "Here it comes",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "Now you're on the receiving end. $2/$5, $1,000 each. You raise [Kh Qh] in the cutoff, a reg on the button makes it $95, you call. The flop's [Ac Jc 4d]. You check and they bet $50 into $197.\n\nThis is the bet you've just learned to make yourself. So you know what it means.",
        },
        {
          kind: "question",
          question: {
            id: "what-it-means",
            think: "read",
            concepts: ["c-bet", "range-bet"],
            kind: "choice",
            prompt: "What does $50 from this reg tell you?",
            options: [
              {
                id: "ace",
                label: "They have an ace",
                verdict: "wrong",
                why: "They'd bet that. They'd also bet kings, eights and king-ten.",
              },
              {
                id: "nothing",
                label: "Next to nothing, they bet this with everything",
                verdict: "best",
                why: "The size goes with the board, and the board's an ace. Their cards come later.",
              },
              {
                id: "weak",
                label: "They're weak, or they'd have bet more",
                verdict: "wrong",
                why: "From a rec, maybe. A reg bets sets this size too.",
              },
            ],
            explain:
              "They still have everything they re-raised with. You haven't learned anything yet, and you haven't been charged much for it.",
          },
        },
        {
          kind: "question",
          question: {
            id: "move",
            think: "choose",
            concepts: ["pot-odds", "gutshot"],
            kind: "act",
            prompt: "$50 to call, $247 in the middle, $855 behind them.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 17%, and a ten gives you the best straight there is.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "A cheap card, and a look at whether they bet again.",
              },
              {
                id: "raise",
                act: "raise",
                to: 160,
                verdict: "fine",
                why: "A real option against someone who folds kings and tens to pressure. More on this in a minute.",
              },
            ],
            explain:
              "You're not calling because you like your hand. You're calling because this price is for *their whole range*, and a lot of it is about to stop.",
          },
        },
      ],
    },
    {
      id: "their-range",
      title: "What's in the $50",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "range",
          title: "A reg's re-raise from the button, on ace-jack-four",
          board: "Ac Jc 4d",
          layers: [
            { label: "Pairs under the ace", range: "KK, QQ, TT, 99, 88, 77", tone: "medium" },
            { label: "Big cards, no pair", range: "KTs, KQ", tone: "air" },
            { label: "A jack", range: "KJs, QJs, JTs", tone: "medium" },
            { label: "Weak aces", range: "ATs, A9s, A5s, A3s, A2s", tone: "accent" },
            { label: "Good aces and better", range: "AA, JJ, AJ, AQ, AK", tone: "value" },
          ],
          note: "About 100 combos after your cards and the board come out. The good aces and better are 33 of them.",
        },
        {
          kind: "text",
          text: "About a third can bet three times. Another good chunk, the weak aces and jacks, would like one more bet at most. And over 40% of it is pairs that hate the ace and big cards that missed: they've bet once because that's the script, and they have no idea what comes next.\n\nThat's why your price is so good. You're paying $50 to see which of the three groups they're in.",
        },
        {
          kind: "math",
          title: "The {gutshot}, done properly",
          lines: [
            { say: "What the call needs by itself", sum: "50 / 297", is: 17, unit: "%" },
            { say: "Four tens in 47 cards", sum: "4 / 47", is: 8.5, unit: "%" },
            {
              say: "So each ten has to win back this much more",
              sum: "50 * 10.75 - 247",
              is: 290,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "$290 of the $855 behind, when a ten comes. If one of the tens is a club, less. That isn't free money from the first seat, and with only the tens it'd be thin. What tips it is the turns where they check, because then the pot's for sale.",
        },
      ],
    },
    {
      id: "second-bet",
      title: "The second bet is a different sentence",
      table: { spot: tensTurn },
      blocks: [
        {
          kind: "text",
          text: "Say you had [Th Td] instead, and called the $50. The turn's a harmless [2s]. You check, and this time it's $190 into $297.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets-again",
            think: "read",
            concepts: ["barrel", "range"],
            kind: "sort",
            prompt: "Same reg. Which hands put in the $190, and which mostly checked?",
            buckets: [
              { id: "bets", label: "Bets again" },
              { id: "stops", label: "Mostly stops" },
            ],
            items: [
              { id: "big-aces", label: "A-K, A-Q, A-J", hands: "AK, AQ, AJ", in: "bets" },
              { id: "sets", label: "Aces and jacks", hands: "AA, JJ", in: "bets" },
              {
                id: "draws",
                label: "K-T suited and K-Q suited",
                hands: "KTs, KQs",
                in: "bets",
                why: "Some of them. A gutshot is a fair reason to carry on, and regs know it.",
              },
              {
                id: "weak-aces",
                label: "A-9 down to A-2, suited",
                hands: "A9s, A5s, A3s, A2s",
                in: "stops",
                why: "One pair, bad kicker. They'd like to get to the end now.",
              },
              {
                id: "under",
                label: "Kings, queens, nines, eights",
                hands: "KK, QQ, 99, 88",
                in: "stops",
              },
            ],
            explain:
              "The bettors are now mostly good aces. Your tens went from “fine against a bit of everything” to about one win in ten. Fold, and don't feel bad about the $50: it bought you this.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Call loosely, then honestly",
          text: "On the flop, continue with any pair, any draw, and big cards that can still become something. On the turn, ask again from the beginning. The hand that called $50 isn't obliged to call $190.",
        },
        {
          kind: "text",
          text: "Recs split even more neatly. Plenty of them bet the flop with ace-king because somebody told them to, then stop on the turn because nobody told them about that. When a rec re-raises and bets *twice*, they have it.",
        },
      ],
    },
    {
      id: "raising",
      title: "When to raise it",
      table: { spot: setMoving },
      blocks: [
        {
          kind: "text",
          text: "Sometimes you'd like more money in. Two different reasons, two different hands.\n\n**You've got a monster.** Look at the board before you decide. Here's a set of sixes on [Td 9d 6s]. Any diamond, seven, eight, jack or queen makes the next street awkward.",
        },
        {
          kind: "question",
          question: {
            id: "set",
            think: "choose",
            concepts: ["check-raise", "dynamic"],
            kind: "act",
            prompt: "They bet $60. $257 in the middle and $845 behind them.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You've been looking for this flop since you sat down.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "If they bet turns a lot. On this board they'll slow down on about half the deck.",
              },
              {
                id: "raise",
                act: "raise",
                to: 200,
                verdict: "best",
                why: "Jacks, queens and two diamonds all call. The money goes in while they still like their hand.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "Overpairs don't enjoy $905. They'd have paid it in pieces.",
              },
            ],
            explain:
              "On a still board, say king-seven-deuce, you'd call instead with the same kind of set. Nothing's coming to spoil it, and there's a reg doing the betting. **If the board moves, raise. If it sits, wait.**",
          },
        },
        {
          kind: "text",
          text: "**You've got nearly nothing, and they'll fold.** Back to king-queen on ace-jack-four. Make it $160 and it has to work about 39% of the time. The pairs under the ace and the missed big cards are 42 combos in 99. If this reg gives those up, you're already in front, and when you're called there's a ten.\n\nIt needs a person who bets every flop *and* folds. It's no use at all against somebody who re-raised with a hand they love.",
        },
      ],
    },
    {
      id: "changes",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-queen",
            title: "King-queen on ace-jack-four",
            start: {
              table: { spot: kingQueen },
              question: {
                id: "start",
                think: "goal",
                concepts: ["float", "gutshot"],
                kind: "choice",
                prompt: "You call $50. What are you hoping for on the turn?",
                options: [
                  {
                    id: "two-ways",
                    label: "A ten, or a check",
                    verdict: "best",
                    why: "One makes the best hand. The other says the pot might be yours anyway.",
                  },
                  {
                    id: "ten",
                    label: "A ten, and that's all",
                    verdict: "fine",
                    why: "That's half of it. Four cards on their own barely cover the call.",
                  },
                  {
                    id: "king",
                    label: "A king or a queen",
                    verdict: "wrong",
                    why: "Second pair on an ace-high board. It's an improvement in the way a scarf is a coat.",
                  },
                ],
                explain: "A call with a weak hand should have two ways to go right.",
              },
            },
            twists: [
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "The person who made it $95 is a nit.",
                table: { spot: nit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "implied-odds"],
                  kind: "act",
                  prompt: "Same $50, same flop.",
                  hint: "Which of your two hopes just left?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Kings, queens, aces, ace-king. They aren't checking an ace and they aren't folding one.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "If you really believe you'll win about $300 more each time the ten comes. From first seat, on ace-jack-ten, against a nit? Optimistic.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 160,
                      verdict: "wrong",
                      why: "You'd be bluffing ace-king on an ace-high board.",
                    },
                  ],
                  explain:
                    "About 19 combos, nearly all with an ace or a big pair. Your only way to win is the ten, and it's four cards.",
                },
                shift:
                  "The price is just as good. It was never only the price: it was a wide range that gives up.",
              },
              {
                id: "size",
                changes: "size",
                from: "start",
                say: "The reg is back, and bets $140 this time.",
                table: { spot: bigger },
                question: {
                  id: "size",
                  think: "choose",
                  concepts: ["pot-odds", "bet-sizing-tell"],
                  kind: "act",
                  prompt: "$140 to call, $337 in the middle, $765 behind them.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You need 29%, and each ten would have to win you well over a thousand.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "$1,168 more on each ten, says the sum. They have $765.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 420,
                      verdict: "wrong",
                      why: "They chose the size that means something. Believe them for now.",
                    },
                  ],
                  explain:
                    "Same gutshot, nearly three times the price. And regs who bet small with everything don't bet $140 with everything.",
                },
                shift:
                  "Two things moved together: what you pay, and what they have when you pay it. They usually do.",
              },
              {
                id: "tens",
                changes: "cards",
                from: "start",
                say: "$50 again. You're holding [Th Td].",
                table: { spot: tens },
                question: {
                  id: "tens",
                  think: "choose",
                  concepts: ["showdown-value", "pot-odds"],
                  kind: "act",
                  prompt: "Two cards on the board beat your pair.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You win 31% against all of that and you need 17%. That's a lot of room.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "One call. If they bet a proper amount on the turn, good night.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 160,
                      verdict: "wrong",
                      why: "It folds eights and king-queen. You were beating them.",
                    },
                  ],
                  explain:
                    "Nobody has to fold a pair for a quarter of the pot. What tens can't do is call *twice*.",
                },
                shift:
                  "King-queen called for a card that would change everything. Tens call hoping nothing happens. Same chip, different reason.",
              },
            ],
            lesson:
              "A cheap call needs a wide range on the other side and a plan for the next bet. Lose either and it's just a cheap way to lose $50.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Getting creative with a tight player",
          text: "They re-raised, there's an ace, and they keep betting. You notice that it would *look* terrible for them if you raised. They aren't looking. They have ace-king. Pick somebody else.",
        },
      ],
    },
  ],
  takeaways: [
    "A small first bet comes with everything they re-raised. Call it with pairs, draws and hope with a plan.",
    "The second bet comes with much less. Ask again from the start.",
    "Monsters raise on boards that move and wait on boards that don't.",
    "Remember who has the aces. If they're tight and still betting, it isn't you.",
  ],
  drills: [
    {
      id: "nines-one-more",
      table: { spot: ninesRiver },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "turn-check",
          think: "read",
          concepts: ["range", "barrel"],
          kind: "choice",
          prompt:
            "You called $50 with nines on king-six-deuce and the rec checked the turn. What does that check mostly take away?",
          options: [
            {
              id: "kings",
              label: "Kings: A-K, K-Q",
              verdict: "best",
              why: "A rec with top pair in a big pot bets it. They've stopped, so they mostly don't have it.",
            },
            {
              id: "aces-high",
              label: "Ace-queen and ace-jack",
              verdict: "wrong",
              why: "This is them. One bet for the look of it, then stop.",
            },
            {
              id: "pairs",
              label: "Queens and tens",
              verdict: "wrong",
              why: "They bet once and started worrying about the king.",
            },
          ],
          explain: "What's left is ace-high and pairs that don't like kings.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["showdown-value", "thin-value"],
          kind: "act",
          prompt: "The river's a three. $297 in the middle, you're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You beat ace-high, which can't call, and lose to tens and up, which can. Turn it over.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "$75 stops them having a go at it, and eights might look. Tens, jacks and queens will too.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "$225 clears out everything you beat.",
            },
          ],
          explain:
            "You called to see whether they'd stop, and they stopped. If they bet now after you check, think about it: small, you call.",
        },
      ],
    },
    {
      id: "set-still",
      table: { spot: setStill },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["slowplay", "static"],
          kind: "act",
          prompt: "A set of sevens on king-seven-deuce, three suits. The reg bets $50.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "No card hurts you, and queens and ace-high might bet again. A raise only talks to kings.",
            },
            {
              id: "raise",
              act: "raise",
              to: 160,
              verdict: "fine",
              why: "Good if they never fold ace-king and never bet twice without it.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "On this board? They'd want to know what you were protecting.",
            },
          ],
          explain:
            "It's a still board and they're the one betting. $297 in the middle on the turn with $855 behind is less than three pots. Plenty of time.",
        },
      ],
    },
    {
      id: "tens-nit",
      table: { spot: tensNit },
      tags: {
        level: 1,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "pot-odds"],
          kind: "act",
          prompt:
            "The nit re-raised, the flop's ace-seven-four and they bet $60 into $197. You have tens.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Queens or better and ace-king. You win about 8% and need 19%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Right against a reg. This person's range doesn't have the hands you're beating.",
            },
            {
              id: "raise",
              act: "raise",
              to: 180,
              verdict: "wrong",
              why: "Only queens and kings would fold. That's a lot of money to argue with ace-king.",
            },
          ],
          explain:
            "“Any pair calls a small bet” assumed they bet small with nothing. A nit doesn't have a nothing here.",
        },
      ],
    },
    {
      id: "jacks-overpair",
      table: { spot: jacksPre },
      tags: {
        level: 3,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "beats",
          think: "read",
          concepts: ["nit", "combo"],
          kind: "sort",
          prompt:
            "$1/$2, $200 each. You called a nit's re-raise with jacks and flopped an overpair. What do they have?",
          buckets: [
            { id: "ahead", label: "Beats you" },
            { id: "behind", label: "Doesn't" },
          ],
          items: [
            { id: "big", label: "Queens, kings, aces", hands: "QQ, KK, AA", in: "ahead" },
            { id: "ak", label: "A-K", hands: "AK", in: "behind" },
            {
              id: "aq",
              label: "A-Q suited",
              hands: "AQs",
              in: "behind",
              why: "If it's here at all.",
            },
            {
              id: "jj",
              label: "The other jacks",
              hands: "JJ",
              in: "behind",
              why: "One combo. You'd split it.",
            },
          ],
          explain: "18 beat you, and at most about 20 don't. Now ask which of them bets.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "overpair", "spr"],
          kind: "act",
          prompt: "They bet $40 into $73. They have $125 left after it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Cautious. They do bet ace-king here once, so you'd be giving up a bit.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ace-king bets this flop and usually stops on the turn. If the $125 comes in, you can let it go.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "Ace-king folds. Everything that calls has you at two outs.",
            },
          ],
          explain:
            "“Overpair, two pots behind, get it in” is right against most people. Being shallow makes one pair a stack hand when worse hands come along. A nit leaves those at home.",
        },
      ],
    },
    {
      id: "ace-queen-top-pair",
      table: { spot: aceQueen },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["slowplay", "value-target"],
          kind: "act",
          prompt: "Top pair, top kicker, on queen-seven-deuce. The reg bets $60 into $197.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're about 78% against what they bet here.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Let jacks and ace-king keep betting. Kings, aces and sets are the ones a raise finds.",
            },
            {
              id: "raise",
              act: "raise",
              to: 200,
              verdict: "wrong",
              why: "It clears out the $60 bets that had nothing and starts a big pot with the ones that had something.",
            },
          ],
          explain:
            "A very good hand and a very still board. Against a rec who won't fold a worse queen, a raise gets better. A reg has fewer of those and more bluffs.",
        },
      ],
    },
    {
      id: "nothing-at-all",
      table: { spot: nothing },
      tags: {
        level: 1,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "float"],
          kind: "act",
          prompt: "Ten-nine suited, on ace-king-four with none of your suit. $50 into $197.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "No pair, no draw, and the two cards they re-raise with are both up there.",
            },
            { id: "call", act: "call", verdict: "wrong", why: "“It's cheap.” So is not calling." },
            {
              id: "raise",
              act: "raise",
              to: 160,
              verdict: "wrong",
              why: "There are boards to do this on. Ace-king-high is their birthday.",
            },
          ],
          explain:
            "Calling loosely still means having something: a pair, a draw, or cards that can turn into one. This has none of them.",
        },
      ],
    },
    {
      id: "turn-they-check",
      tags: { level: 2, street: "turn", pot: "3bet" },
      questions: [
        {
          id: "whose-pot",
          think: "predict",
          concepts: ["capped", "stab"],
          kind: "choice",
          prompt:
            "You called a small flop bet on queen-eight-three with [Js Ts]. The turn's a five, you both check. The river's a deuce. You're first with jack-high and $300 in the middle, against a rec who re-raised before the flop. What does a $160 bet run into?",
          options: [
            {
              id: "queens",
              label: "Lots of queens that were trapping",
              verdict: "wrong",
              why: "Recs don't trap with top pair in a big pot. They'd have bet the turn.",
            },
            {
              id: "ace-high",
              label: "Mostly ace-king and ace-jack giving up, and some pairs",
              verdict: "best",
              why: "The ace-highs fold. Jacks and tens might not. You hold one of each, so there are fewer.",
            },
            {
              id: "sets",
              label: "Sets, they always slow down with those",
              verdict: "wrong",
              why: "Now and then. You can't plan a pot around it.",
            },
          ],
          explain:
            "It has to work 35% of the time, and checking wins nothing. When somebody re-raises, bets once and then checks, the pot's looking for an owner.",
        },
      ],
    },
    {
      id: "call-or-not",
      tags: { level: 2, street: "flop", pot: "3bet" },
      questions: [
        {
          id: "sort",
          think: "choose",
          concepts: ["pot-odds", "backdoor", "float"],
          kind: "sort",
          prompt:
            "A reg re-raised, you called, and they bet a quarter of the pot on [Jd 8s 3c]. What do you do with each?",
          buckets: [
            { id: "continue", label: "Continue" },
            { id: "fold", label: "Fold" },
          ],
          items: [
            {
              id: "qt",
              label: "[Qs Ts]",
              in: "continue",
              why: "A gutshot, an overcard and a backdoor flush draw. Lots of good turns.",
            },
            {
              id: "77",
              label: "[7h 7d]",
              in: "continue",
              why: "It's a pair and it's a quarter of the pot.",
            },
            {
              id: "ak",
              label: "[Ac Kh]",
              in: "continue",
              why: "Six outs, and it beats their missed hands right now.",
            },
            {
              id: "a5",
              label: "[Ah 5h]",
              in: "fold",
              why: "One overcard, no backdoor hearts, and the ace is trouble when it comes.",
            },
            { id: "kj", label: "[Kd Jh]", in: "continue" },
            {
              id: "76",
              label: "[7h 6h]",
              in: "fold",
              why: "It can become a straight if you're lucky twice. Twice is a lot.",
            },
          ],
          explain:
            "Pairs, real draws, and high cards with help. You'll fold plenty of these on the turn, and that's part of the plan.",
        },
      ],
    },
  ],
};

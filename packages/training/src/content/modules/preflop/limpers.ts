import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ISO_EARLY, ISO_LATE } from "./ranges";

/**
 * What a rec who limps a lot still has: about a third of all hands, without the ones he raises
 * (tens and up, A-J suited, K-Q suited, A-Q). 404 combos, 368 beside K-Q.
 */
const LOOSE_LIMP = {
  worseKingsQueens: "K4s-KJs, K9o-KJo, Q7s-QJs, Q9o-QJo",
  pairs: "22-99",
  aces: "A2s-ATs, A5o-AJo",
  rest: "J7s+, T7s+, 96s+, 86s+, 75s+, 65s, 54s, J9o+, T9o",
};

/** The recurring hand: K-Q over a limper. */
export const kingQueenLimper: Spot = {
  id: "preflop.king-queen-limper",
  blinds: [2, 5],
  stack: 1000,
  hero: "HJ",
  cards: "Kh Qc",
  villains: {
    UTG: { type: "rec", notes: "Limps from every seat, and calls the raise." },
    BTN: { type: "rec" },
    BB: { type: "rec" },
  },
  line: { pre: "UTG call" },
};
const sevenSixLimper = vary(kingQueenLimper, {
  id: "preflop.seven-six-limper",
  cards: "7s 6s",
});
const kingQueenNitLimper = vary(kingQueenLimper, {
  id: "preflop.king-queen-nit-limper",
  villains: {
    UTG: {
      type: "nit",
      notes:
        "Has limped twice tonight. Both times he re-raised the raiser, and showed aces and kings.",
    },
  },
});
const limpReraise = vary(kingQueenLimper, {
  id: "preflop.king-queen-limp-reraise",
  line: { pre: "UTG call, HJ raise 40, CO fold, BTN fold, SB fold, BB fold, UTG raise 140" },
});

const threeLimpers: Spot = {
  id: "preflop.ace-jack-three-limpers",
  hero: "BTN",
  cards: "As Jd",
  villains: { UTG: { type: "station" }, HJ: { type: "rec" }, CO: { type: "rec" } },
  line: { pre: "UTG call, HJ call, CO call" },
};

const fivesBehind: Spot = {
  id: "preflop.fives-four-limpers",
  stack: 300,
  hero: "BTN",
  cards: "5s 5d",
  villains: {
    UTG: { type: "station" },
    HJ: { type: "rec" },
    CO: { type: "whale" },
    BB: { type: "rec" },
  },
  line: { pre: "UTG call, HJ call, CO call" },
};

const kingTenSmall: Spot = {
  id: "preflop.king-ten-small-blind-station",
  hero: "SB",
  cards: "Ks Td",
  villains: { CO: { type: "station", notes: "Hasn't folded after the flop yet." } },
  line: { pre: "CO call, BTN fold" },
};

const aceNineButton: Spot = {
  id: "preflop.ace-nine-late-limp",
  hero: "BTN",
  cards: "Ac 9d",
  villains: { CO: { type: "rec", notes: "Limps the cutoff most of the time." } },
  line: { pre: "CO call" },
};
const aceNineEarlyLimp: Spot = {
  id: "preflop.ace-nine-early-limp",
  players: 9,
  hero: "MP",
  cards: "Ac 9d",
  villains: { UTG: { type: "unknown", notes: "First hand you've seen him play in an hour." } },
  line: { pre: "UTG call" },
};

const tensLimpReraised: Spot = {
  id: "preflop.jacks-limp-reraise",
  stack: 250,
  hero: "CO",
  cards: "Jh Jd",
  villains: { UTG: { type: "rec", notes: "Limps a lot. This is the first time he's done this." } },
  line: {
    pre: "UTG call, CO raise 14, BTN fold, SB fold, BB fold, UTG raise 55",
  },
};

const eightsTwoLimpers: Spot = {
  id: "preflop.ace-queen-big-blind-limpers",
  hero: "BB",
  cards: "Ad Qh",
  villains: { UTG: { type: "rec" }, CO: { type: "station" } },
  line: { pre: "UTG call, CO call, SB fold" },
};

const nineEightLimpers: Spot = {
  id: "preflop.nine-eight-whale-limper",
  stack: 400,
  hero: "BTN",
  cards: "Kc 8c",
  villains: { CO: { type: "whale", notes: "Plays every other hand and loves a flop." } },
  line: { pre: "CO call" },
};

const aceJackStation: Spot = {
  id: "preflop.ace-jack-station-limp",
  hero: "BTN",
  cards: "Ad Jh",
  villains: { CO: { type: "station", notes: "Called three bets with second pair earlier." } },
  line: { pre: "CO call" },
};
const aceJackFlop = vary(aceJackStation, {
  id: "preflop.ace-jack-station-flop",
  line: {
    pre: "CO call, BTN raise 14, CO call",
    flop: { cards: "Jc 7s 4d", acts: "CO check" },
  },
});
const aceJackTurn = vary(aceJackFlop, {
  id: "preflop.ace-jack-station-turn",
  line: {
    flop: { cards: "Jc 7s 4d", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "2c", acts: "CO check" },
  },
});
const aceJackRiver = vary(aceJackTurn, {
  id: "preflop.ace-jack-station-river",
  line: {
    turn: { card: "2c", acts: "CO check, BTN bet 60, CO call" },
    river: { card: "Qs", acts: "CO check" },
  },
});

export const LIMPERS: Lesson = {
  id: "preflop.limpers",
  title: "Someone limped",
  asks: "One or two people just called. Raise, join in, or let it go?",
  summary: "The most common decision in our game, and the easiest money in it.",
  teaches: ["limp", "isolation"],
  steps: [
    {
      id: "king-queen",
      title: "He just called $5",
      table: { spot: kingQueenLimper },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, a thousand each. The first player limps. You've sat with him for an hour and he does this constantly, and when somebody raises he shrugs and calls.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["isolation", "limp"],
            kind: "act",
            prompt: "You have [Kh Qc] in the hijack.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "He's told you he has an ordinary hand and wants company. You have a good one.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Then the button, the small blind and the big blind come too, and K-Q wins one pot in five instead of half of them.",
              },
              {
                id: "small",
                act: "raise",
                to: 15,
                verdict: "wrong",
                why: "Everyone behind is getting a bargain. You'll have four callers and a hand that likes one.",
              },
              {
                id: "iso",
                act: "raise",
                to: 40,
                verdict: "best",
                why: "Big enough to lose the people behind you, and he's calling anyway.",
              },
            ],
            explain:
              "This is an {isolation|isolation raise}. You want a bigger pot, with him, by yourselves, with you acting last. Everything else in the lesson is about when that's a good deal and when it isn't.",
          },
        },
      ],
    },
    {
      id: "his-limps",
      title: "What's he limping?",
      table: { spot: kingQueenLimper },
      blocks: [
        {
          kind: "text",
          text: "Take off the top first. Aces, kings, ace-king, ace-queen: he gets excited and raises those. What's left is a big, friendly pile of hands he likes the look of.",
        },
        {
          kind: "range",
          title: "His limps, next to your K-Q",
          layers: [
            { label: "Aces with a small kicker", range: LOOSE_LIMP.aces, tone: "accent" },
            { label: "Pairs", range: LOOSE_LIMP.pairs, tone: "draw" },
            { label: "Jack-high and down", range: LOOSE_LIMP.rest, tone: "air" },
            {
              label: "Worse kings and queens",
              range: LOOSE_LIMP.worseKingsQueens,
              tone: "value",
            },
          ],
          note: "About a third of all hands. He'd have raised tens and up, A-Q, and A-J and K-Q suited.",
        },
        {
          kind: "text",
          text: "Dealt out to the end, you're about 56% against all that, which is nice and isn't the point. Look at the gold squares. With K-Q in your hand there are 93 combos in there of a worse king or a worse queen, and next to nothing with a better one, since A-K and A-Q already raised.\n\nIn the opening lesson {domination} was what happened to you. Now it's what you do to him. When a king or a queen flops, he pays.",
        },
      ],
    },
    {
      id: "the-size",
      title: "How much?",
      table: { spot: threeLimpers },
      blocks: [
        {
          kind: "text",
          text: "The raise has a job: get everyone out except the limper. So it's bigger than an open. The rule we use is **six big blinds, plus one for each limper**. Make it seven when you'll be out of position, because you want even fewer of them.",
        },
        {
          kind: "math",
          title: "At $1/$2",
          lines: [
            { say: "One limper, you have position", sum: "6 * 2 + 1 * 2", is: 14, unit: "$" },
            { say: "One limper, you're in the blinds", sum: "7 * 2 + 1 * 2", is: 16, unit: "$" },
            { say: "At $2/$5, one limper", sum: "6 * 5 + 1 * 5", is: 35, unit: "$" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "three-limpers-size",
            think: "choose",
            concepts: ["isolation"],
            kind: "number",
            prompt:
              "$1/$2, three limpers in front, and you've got A-J on the button. By the rule, how much?",
            hint: "Six blinds, then one more for each of them.",
            answer: 18,
            within: 2,
            unit: "$",
            explain:
              "$12 plus $6. Each limper has made the pot bigger and their next call cheaper, so the price has to go up. If your table calls $18 with four people, the rule's too small for your table. Go to $25 and don't apologize.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Three callers means it failed",
          text: "You can win the pot and still have got the raise wrong. If you keep ending up four-way, raise more or raise less often.",
        },
      ],
    },
    {
      id: "where-from",
      title: "A limp up front isn't a limp from the cutoff",
      blocks: [
        {
          kind: "text",
          text: "Somebody you don't know limps first in at a full table. He has eight people left to get past and he chose to play. He's planning to call a raise, and once in a while he's got aces and a plan.\n\nThe cutoff limping after five folds has seen nobody want it, and would like to see a flop for $2. That's a much weaker pile of cards.",
        },
        {
          kind: "range",
          title: "What we raise, by where the limp came from",
          layers: [
            {
              label: "Add against a late limp, on the button (25%)",
              range: ISO_LATE,
              tone: "medium",
            },
            {
              label: "Against an early limp you know nothing about (8%)",
              range: ISO_EARLY,
              tone: "value",
            },
          ],
          note: "The button's version is still tighter than its 38% open. Somebody has already said they want to play.",
        },
        {
          kind: "text",
          text: "The small range is hands that beat a decent hand: eights and up, the big suited cards, A-Q. The large one adds every ace and pair and most suited kings, because against a cutoff limper any ace is often the best hand already.\n\nThese are for strangers. K-Q offsuit isn't in the small one, and we raised it a minute ago over a limp from the very first seat, because we knew he limps everything. What you've seen beats where they're sitting.",
        },
      ],
    },
    {
      id: "paint-iso",
      title: "Paint it from the button",
      table: { spot: aceNineButton },
      blocks: [
        {
          kind: "question",
          question: {
            id: "paint-late-iso",
            think: "choose",
            concepts: ["isolation", "range"],
            kind: "range",
            prompt:
              "The cutoff limps, as he does most of the time. Paint what you raise from the button.",
            hint: "Start with the hands that make a better top pair than his.",
            must: "44+, A5s+, K9s+, Q9s+, J9s+, T9s, 98s, A9o+, KTo+, QJo",
            not: "K2o-K7o, Q2o-Q8o, J2o-J8o, T2o-T8o, 92o-97o, 82o-86o, 72o-75o, 62o-64o, 52o-53o, 42o-43o, 32o, Q2s-Q5s, J2s-J6s, T2s-T6s, 92s-95s, 82s-84s, 72s-73s, 62s-63s",
            explain:
              "Pairs, aces, big cards, and the suited hands that touch. The free squares are small suited kings, tiny pairs and hands like A-6 offsuit, where it comes down to how badly he plays afterwards. If you filled in weak offsuit queens, ask what they do when a queen comes and he won't fold.",
          },
        },
      ],
    },
    {
      id: "join-in",
      title: "When to limp along",
      table: { spot: fivesBehind },
      blocks: [
        {
          kind: "text",
          text: "Three people have limped and you've got fives on the button. A raise won't get you heads-up: these three came to see a flop and they're going to see one. And fives in a four-way pot are nearly always hoping for a five.",
        },
        {
          kind: "question",
          question: {
            id: "fives-move",
            think: "choose",
            concepts: ["set-mining", "implied-odds", "limp"],
            kind: "act",
            prompt: "$2 to call, $9 in the middle, $300 stacks.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You can win $300 for $2, from the best seat, against people who pay.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You hit one time in eight, and there are four people who might like their hand when you do.",
              },
              {
                id: "raise",
                act: "raise",
                to: 18,
                verdict: "fine",
                why: "It builds a pot in position. But three of them call, and seven flops in eight you're looking at overcards.",
              },
            ],
            explain:
              "Limping along is for hands that want a crowd: small pairs, suited aces, suited cards that touch. You want several people in, deep stacks, and a table that won't raise behind you. In a room that takes $7 out of each pot, most of the profit goes down the slot, so fold more of these.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Limping along with K-T offsuit",
          text: "Five people in and K-T flops a king. Now what? Nobody folds a better king, and nobody pays much with a worse hand. Big offsuit cards want one opponent. If you can't get that, let them go.",
        },
      ],
    },
    {
      id: "wrong-seat",
      title: "Where's the profit coming from?",
      table: { spot: kingTenSmall },
      blocks: [
        {
          kind: "text",
          text: "There's a kind of raise that feels like it's punishing somebody. The station limps, you're in the small blind with [Ks Td], and he's terrible. Get him.",
        },
        {
          kind: "question",
          question: {
            id: "small-blind-iso",
            think: "predict",
            concepts: ["out-of-position", "station", "isolation"],
            kind: "choice",
            prompt: "You make it $16 and he calls. What happens on most flops?",
            options: [
              {
                id: "cbet",
                label: "I bet once and take it down",
                verdict: "wrong",
                why: "From someone else. His notes say he hasn't folded after a flop yet.",
              },
              {
                id: "miss",
                label: "I miss, I'm first to act, and he won't fold",
                verdict: "best",
                why: "Two flops in three. You bet and get called, or you check and give up. Neither pays.",
              },
              {
                id: "ahead",
                label: "I'm ahead of him and get paid three times",
                verdict: "wrong",
                why: "One flop in three, sure. You're describing the good part.",
              },
            ],
            explain:
              "Dealt out, K-T is barely ahead of what he limps. To make money with it you need one of three things: a better hand than that, position, or somebody who folds. From here you've got none of them. Call the dollar, or fold.",
          },
        },
        {
          kind: "thinking",
          lines: [
            { think: "goal", text: "Before you isolate anyone, name the profit." },
            {
              think: "read",
              text: "Better hands than his: raise A-J, raise nines, against anybody.",
            },
            {
              think: "predict",
              text: "Position: on the button, you can raise wider because the misses are cheap.",
            },
            {
              think: "choose",
              text: "He folds flops: then nearly anything works. A station doesn't, so bring a hand.",
            },
          ],
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-queen",
            title: "King-queen over a limp",
            start: {
              table: { spot: kingQueenLimper },
              question: {
                id: "start",
                think: "choose",
                concepts: ["isolation"],
                kind: "act",
                prompt: "The first player limps, as he always does.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're ahead of him and you'll have position.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "An invitation to everybody behind you.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 40,
                    verdict: "best",
                    why: "One opponent, bigger pot, better hand.",
                  },
                ],
                explain: "Worse kings and queens call. That's what the raise is for.",
              },
            },
            twists: [
              {
                id: "seven-six",
                changes: "cards",
                from: "start",
                say: "Same limper. You have [7s 6s].",
                table: { spot: sevenSixLimper },
                question: {
                  id: "seven-six",
                  think: "choose",
                  concepts: ["suited-connector", "multiway"],
                  kind: "act",
                  prompt: "Three people still to act behind you, then the big blind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Sensible if people behind you like to raise limpers. Then your $5 is a donation.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "It wants friends and a cheap flop, and at a passive table with $1,000 behind it gets both.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "wrong",
                      why: "He calls with ace-six and king-nine, and now you have the worst hand in a big pot against someone who doesn't fold.",
                    },
                  ],
                  explain:
                    "K-Q wanted one opponent and a big pot because it makes the better top pair. Nothing worse than seven-high is calling $40.",
                },
                shift:
                  "The limper has the same hands and will do the same things. What the raise was *for* disappeared: there's nobody left to dominate.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "K-Q again. This time the limper is a {nit}. He's limped twice tonight, got raised twice, and re-raised twice. He showed aces and kings.",
                table: { spot: kingQueenNitLimper },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "domination"],
                  kind: "act",
                  prompt: "He limps under the gun again.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "His limps hold A-J, pairs and the odd pair of aces. There's hardly a worse king in there to pay you.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Cheap, and you'll have position. Just don't fall in love with a king.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "wrong",
                      why: "The worse hands fold, the better ones call, and now and then he makes it $150 and you've lost $40.",
                    },
                  ],
                  explain:
                    "Against the first limper you were 56%. Against his pairs, his good suited cards and the occasional monster you're nearer 43%, and you'd be paying to make it a big pot.",
                },
                shift:
                  "Same cards, same limp, same seat. The pile of worse kings and queens was the reason to raise, and this player doesn't play them.",
              },
              {
                id: "reraise",
                changes: "action",
                from: "start",
                say: "Back to the loose one. You make it $40, everyone folds, and he makes it **$140**.",
                table: { spot: limpReraise },
                question: {
                  id: "reraise",
                  think: "choose",
                  concepts: ["limp", "3-bet"],
                  kind: "act",
                  prompt: "He's limped all night and hasn't done this before.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "He's been limping and calling with everything else. This is something else.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Against aces, kings, queens and ace-king suited you have about 18%.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 350,
                      verdict: "wrong",
                      why: "You'd be bluffing a man with aces.",
                    },
                  ],
                  explain:
                    "Loose limpers have one tight line, and you're looking at it. If the limp was wide, the re-raise isn't.",
                },
                shift:
                  "He's the same loose player. The *action* narrowed him, from about a third of the deck to one hand in sixty.",
              },
            ],
            lesson:
              "You raise a limper for the worse hands that call. Check they exist, for this person, before you do it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Raise a limper to play a big pot, alone, in position, with a better top pair than theirs.",
    "Six big blinds plus one per limper. Seven from the blinds. If three people call, go bigger next time.",
    "Limp along with hands that want a crowd: small pairs, suited cards. Not K-T offsuit.",
    "If the limper re-raises, believe it.",
  ],
  drills: [
    {
      id: "ace-nine-late",
      table: { spot: aceNineButton },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["isolation", "in-position"],
          kind: "act",
          prompt: "You're on the button, one limp in front.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Against someone who limps most cutoffs, an ace with a nine is a good hand.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd let the blinds in with junk that has two pair written all over it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 14,
              verdict: "best",
              why: "Six blinds plus one. He calls with worse aces and nines, and you're last.",
            },
          ],
          explain:
            "About 57% against a loose limper's range, with position on top. A few seats earlier you folded this hand first in. The difference is that you know who's coming.",
        },
      ],
    },
    {
      id: "ace-nine-early",
      table: { spot: aceNineEarlyLimp },
      tags: { level: 2, players: ["unknown"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "which-limp",
          think: "read",
          concepts: ["limp", "population-read"],
          kind: "choice",
          prompt:
            "Full table. The first player limps, and it's the first hand he's played in an hour. What do you put him on?",
          options: [
            {
              id: "anything",
              label: "Any two cards at all. A limp is a limp",
              verdict: "wrong",
              why: "From a guy who limps every hand. This one's folded for an hour.",
            },
            {
              id: "aces",
              label: "Aces or kings, and he's setting a trap",
              verdict: "wrong",
              why: "Once in a while. There are far more ways to have eights or ace-ten.",
            },
            {
              id: "decent",
              label: "Something decent: a pair, A-T, K-J suited",
              verdict: "best",
              why: "He picked the worst seat to get involved from, and he'll call a raise. That takes a hand he likes.",
            },
          ],
          explain:
            "Same action as the cutoff limper, different range. The seat and the hour of folding both count.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "isolation"],
          kind: "act",
          prompt: "You have A-9 in middle position with five people behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "His aces are better than yours, and somebody behind may have a better one still.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "A-9 offsuit in a crowd wins small pots and loses big ones.",
            },
            {
              id: "raise",
              act: "raise",
              to: 14,
              verdict: "wrong",
              why: "The hands that call $14 from there have you covered.",
            },
          ],
          explain:
            "On the button against a loose limper it's a raise. Here it isn't close. Same two cards.",
        },
      ],
    },
    {
      id: "size-from-the-blind",
      table: { spot: eightsTwoLimpers },
      tags: { level: 1, players: ["rec", "station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "how-much",
          think: "choose",
          concepts: ["isolation", "out-of-position"],
          kind: "number",
          prompt:
            "Two limpers, you're in the big blind with [Ad Qh], and you'll be first to act. By the rule, what do you make it?",
          answer: 18,
          within: 3,
          unit: "$",
          explain:
            "Seven blinds because you're out of position, plus one for each limper: $14 and $4. Checking to be sneaky lets them see a flop free with hands that would have paid $18.",
        },
        {
          id: "who-calls",
          think: "goal",
          concepts: ["domination", "value-target"],
          kind: "pick",
          prompt: "You raise. Which of these are you hoping will call?",
          options: [
            { id: "at", label: "A-T", right: true },
            { id: "qj", label: "Q-J", right: true },
            { id: "a5", label: "A-5 suited", right: true },
            {
              id: "88",
              label: "8-8",
              right: false,
              why: "It's a coin flip, and the coin leans his way.",
            },
            {
              id: "76",
              label: "7-6 suited",
              right: false,
              why: "You're ahead, but it's only 40-odd to your 60, and a ten-high flop with two spades isn't fun from first position.",
            },
          ],
          explain:
            "Hands that share a card with yours and have a worse one beside it. That's who this raise is for.",
        },
      ],
    },
    {
      id: "king-ten-out-front",
      table: { spot: kingTenSmall },
      tags: { level: 2, players: ["station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["out-of-position", "isolation"],
          kind: "act",
          prompt:
            "$1 to call from the small blind, with a station in and the big blind still to act.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You save a dollar and three uncomfortable streets.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "A dollar to win five. Bet when you hit, leave when you don't.",
            },
            {
              id: "raise",
              act: "raise",
              to: 16,
              verdict: "wrong",
              why: "It makes the pot bigger, from the worst seat, against someone who won't let you bluff.",
            },
          ],
          explain:
            "He's a bad player and this is still a bad place to play him. Wait for the button, or for ace-jack.",
        },
      ],
    },
    {
      id: "jacks-get-reraised",
      table: { spot: tensLimpReraised },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "what-is-it",
          think: "read",
          concepts: ["limp", "3-bet"],
          kind: "choice",
          prompt:
            "He limped, you made it $14 with jacks, and now it's $55. What does he usually have?",
          options: [
            {
              id: "monster",
              label: "Queens or better, now and then A-K",
              verdict: "best",
              why: "He set a trap up front and you stepped in it.",
            },
            {
              id: "annoyed",
              label: "A-T or eights, and he's fed up with being raised",
              verdict: "wrong",
              why: "It happens. When he's fed up he usually calls and mutters.",
            },
            {
              id: "bluff",
              label: "Nothing. It makes no sense to limp first",
              verdict: "wrong",
              why: "It makes sense to him: he wanted somebody to raise.",
            },
          ],
          explain:
            "With everything else, limping and calling was easy. He didn't take the easy option.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["set-mining", "implied-odds"],
          kind: "act",
          prompt: "$41 more to call. He started with $250, like you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You're playing for a jack, one flop in eight, and there's less than $200 to win when it comes.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "$41 to win about $195 more, plus what's out there. It needed to be about three times that.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Queens, kings and aces call. That's what he has.",
            },
          ],
          explain: "Jacks were a fine raise and they're a fine fold. Nothing went wrong.",
        },
      ],
    },
    {
      id: "king-eight-whale",
      table: { spot: nineEightLimpers },
      tags: { level: 3, players: ["whale"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["isolation", "whale", "exploit"],
          kind: "act",
          prompt: "The whale limps the cutoff. $400 each. You have [Kc 8c] on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "The best seat, on the best customer, with a playable hand.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You still get to play with them. So do the blinds, for a dollar or nothing.",
            },
            {
              id: "raise",
              act: "raise",
              to: 15,
              verdict: "best",
              why: "Buys you the whale to yourself, last to act, 200 blinds deep.",
            },
          ],
          explain:
            "K-8 suited is at the thin end. What makes it worth it is that the whale has half the deck and calls with worse kings all the way down.",
        },
      ],
    },
    {
      id: "three-came-along",
      tags: { level: 1 },
      questions: [
        {
          id: "what-went-wrong",
          think: "predict",
          concepts: ["isolation", "multiway"],
          kind: "choice",
          prompt:
            "One limper, you raise to $8 with A-T on the button, and both blinds and the limper call. What went wrong?",
          options: [
            {
              id: "hand",
              label: "A-T isn't good enough to raise a limp with",
              verdict: "wrong",
              why: "It's a fine hand to raise a limp with, for $14.",
            },
            {
              id: "size",
              label: "$8 was a price nobody minded paying",
              verdict: "best",
              why: "The blinds had $6 and $7 to add. For that they'll come with nearly anything.",
            },
            {
              id: "nothing",
              label: "Nothing. More callers means more money",
              verdict: "wrong",
              why: "More money in the middle and less of it yours. A-T wants one opponent.",
            },
          ],
          explain: "An isolation raise that doesn't isolate is just an expensive limp.",
        },
      ],
    },
    {
      id: "crowd-or-alone",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-hands",
          think: "goal",
          concepts: ["isolation", "multiway", "suited-connector"],
          kind: "sort",
          prompt:
            "Two limpers, you're on the button, stacks are $300 and the blinds are quiet. What does each hand want?",
          buckets: [
            { id: "alone", label: "Raise, get one opponent" },
            { id: "crowd", label: "Limp along" },
            { id: "neither", label: "Fold" },
          ],
          items: [
            { id: "aq", label: "A-Q", in: "alone" },
            { id: "tt", label: "T-T", in: "alone" },
            {
              id: "33",
              label: "3-3",
              in: ["crowd", "alone"],
              why: "Raising's fine too. It just rarely gets you alone with two of them in.",
            },
            { id: "65s", label: "6-5 suited", in: "crowd" },
            {
              id: "q7o",
              label: "Q-7 offsuit",
              in: "neither",
              why: "Doesn't want a crowd or a duel.",
            },
            { id: "kjs", label: "K-J suited", in: "alone" },
            {
              id: "j8o",
              label: "J-8 offsuit",
              in: "neither",
              why: "$2 is cheap, and it's cheap for a reason.",
            },
          ],
          explain:
            "Better top pair: raise. Hidden big hands: come along. Neither: the $2 isn't the cost, the flop is.",
        },
      ],
    },
    {
      id: "why-this-raise",
      tags: { level: 3 },
      questions: [
        {
          id: "say-it",
          think: "goal",
          concepts: ["isolation", "domination"],
          kind: "say",
          prompt:
            "A station limps in middle position. You're in the cutoff with Q-J suited. Say what you're going to do and where the money comes from.",
          model:
            "I raise to $14, so the button and the blinds go away. He calls with worse queens and jacks, and I act last. When I hit a pair I bet it and he pays. When I miss I mostly check, because he isn't folding, and it costs me one raise.",
          points: [
            "You raised big enough to get him alone",
            "You named worse hands that call",
            "You mentioned position",
            "You had a plan for missing that isn't bluffing him",
          ],
          explain:
            "If the only reason you can come up with is “he's bad”, look for a second one before you raise.",
        },
      ],
    },
    {
      id: "ace-jack-to-the-river",
      tags: { level: 2, players: ["station"], street: "pre", depth: "normal" },
      questions: [],
      whatIf: {
        id: "ace-jack",
        title: "Raise the station, then collect",
        start: {
          table: { spot: aceJackStation },
          question: {
            id: "pre",
            think: "choose",
            concepts: ["isolation"],
            kind: "act",
            prompt: "He limps the cutoff. You have ace-jack on the button.",
            options: [
              { id: "call", act: "call", verdict: "wrong", why: "He'd have paid $14 with J-8." },
              {
                id: "small",
                act: "raise",
                to: 6,
                verdict: "wrong",
                why: "The blinds call that too.",
              },
              {
                id: "iso",
                act: "raise",
                to: 14,
                verdict: "best",
                why: "Him, you, and the last word.",
              },
            ],
            explain: "As clean as an isolation raise gets.",
          },
        },
        twists: [
          {
            id: "flop",
            changes: "action",
            from: "last",
            say: "He calls, the blinds fold. The flop is [Jc 7s 4d] and he checks.",
            table: { spot: aceJackFlop },
            question: {
              id: "flop",
              think: "choose",
              concepts: ["value-bet", "station"],
              kind: "act",
              prompt: "$31 in the middle, $186 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "You raised to get paid by worse jacks. Here they are.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "He calls. He'd have called two and a half times that.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.8,
                  verdict: "best",
                  why: "K-J, J-T, sevens and any pair in his pocket all call.",
                },
              ],
              explain:
                "This is the hand you raised for: top pair, with the kicker he doesn't have.",
            },
            shift: "Nothing to rethink. The plan was worse jacks, and a jack came.",
          },
          {
            id: "turn",
            changes: "action",
            from: "last",
            say: "You bet $25, he calls. The turn is the [2c] and he checks.",
            table: { spot: aceJackTurn },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "barrel"],
              kind: "act",
              prompt: "$81 in the middle, $161 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "What are you afraid of? He raises when he has you beat.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Fine, and cheap. A seven would have paid more.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "The two changed nothing, and he hasn't folded a pair in his life.",
                },
              ],
              explain:
                "Same people, same cards, bigger pot. His call on the flop told you he has something, not that he has something good.",
            },
            shift: "He called once, and from a station that says very little. Keep charging.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "You bet $60, he calls. The river is the [Qs]. He checks again.",
            table: { spot: aceJackRiver },
            question: {
              id: "river",
              think: "choose",
              concepts: ["thin-value", "station"],
              kind: "act",
              prompt: "$201 in the middle, $101 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "One queen came. He has far more jacks and sevens than queens.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "fine",
                  why: "Called by any pair. He'd have called the other $40 as well.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "It's only half the pot, and he called $60 a minute ago with the same hand.",
                },
              ],
              explain:
                "Q-J got there, and once in a while he has a set he forgot to raise. The rest is jacks, sevens and pocket pairs: you're ahead of roughly four in five of the hands he calls with. Against a nit you'd check. This is the player who calls rivers with second pair.",
            },
            shift:
              "The queen moved a handful of his hands past you. It's still mostly jacks and sevens, and a card looking scary to you doesn't make it scary to him.",
          },
        ],
        lesson:
          "The money in this hand came from the raise before the flop. One person, worse jacks, and you with the last word three times.",
      },
    },
  ],
};

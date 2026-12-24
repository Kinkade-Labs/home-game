/** The module's closing lesson: one path from the board to the bet, on three hands that want different things. */
import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tag } from "./spots";

/** Everybody's hand wants the same small bet. */
const dryKing: Spot = {
  id: "bet-sizing.98-dry-king",
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    BB: { type: "rec", notes: "Comes along with most things. Lets go when the flop misses." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 6s 2c", acts: "BB check" },
  },
};

/** Everybody's hand wants the same check. */
const wetFront: Spot = {
  id: "bet-sizing.qq-wet-front",
  stack: 300,
  hero: "HJ",
  cards: "Qc Qd",
  villains: { BTN: { type: "rec", notes: "Can't watch a flop get checked without betting it." } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "9h 8h 6c", acts: "" },
  },
};

/** One pair on two streets: walked with `at`. */
const aceJack: Spot = {
  id: "bet-sizing.aj-two-streets",
  stack: 300,
  hero: "BTN",
  cards: "As Js",
  villains: { BB: { type: "rec", notes: "Pays about half the pot on a river with one pair." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8h 5c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 65, BB call" },
    river: { card: "3s", acts: "BB check" },
  },
};
const onTurn = { street: "turn", acts: 1 } as const;
const setOfFives = vary(aceJack, { id: "bet-sizing.55-two-streets", cards: "5s 5d" });
const sevenSix = vary(aceJack, { id: "bet-sizing.76-two-streets", cards: "7c 6c" });
const aceJackStation = vary(aceJack, {
  id: "bet-sizing.aj-two-streets-station",
  villains: {
    BB: { type: "station", notes: "Paid $190 with second pair tonight. Asked to see it." },
  },
});

/** The last screens: the whole path on one hand, a blank turn and then the worst river. */
const kingsPath: Spot = {
  id: "bet-sizing.kk-whole-path",
  hero: "BTN",
  cards: "Ks Kc",
  villains: {
    BB: { type: "rec" },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 9h 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 55, BB call" },
    river: { card: "Jh", acts: "BB check" },
  },
};
const kingsPathBlank = vary(kingsPath, {
  id: "bet-sizing.kk-whole-path-blank",
  line: { river: { card: "5d", acts: "BB check" } },
});

const fivesNit: Spot = {
  id: "bet-sizing.55-nit-ace-high",
  hero: "HJ",
  cards: "5c 5h",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ad 9s 4c", acts: "BB check" },
  },
};
const acesStation: Spot = {
  id: "bet-sizing.aa-wet-front-station",
  stack: 300,
  hero: "CO",
  cards: "Ac Ad",
  villains: {
    BTN: { type: "station", notes: "Calls flops with any pair. Two hours in, hasn't bet one." },
  },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Th 9h 7s", acts: "" },
  },
};
const kingsFull: Spot = {
  id: "bet-sizing.kk-full-over-flushes",
  stack: 300,
  hero: "BTN",
  cards: "Ks Kc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 9d 4c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "9s", acts: "BB check" },
  },
};
const jackTenMissed: Spot = {
  id: "bet-sizing.jt-missed-station",
  hero: "CO",
  cards: "Jd Td",
  villains: { BB: { type: "station" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 9c 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "4h", acts: "BB check, CO check" },
    river: { card: "2c", acts: "BB check" },
  },
};
const ninesMiddle: Spot = {
  id: "bet-sizing.99-between",
  hero: "CO",
  cards: "9s 9c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 7c 3d", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "Ks", acts: "BB check" },
  },
};
const aceQueenCrowd: Spot = {
  id: "bet-sizing.aq-dry-king-crowd",
  hero: "BTN",
  cards: "As Qc",
  villains: { SB: { type: "rec" }, BB: { type: "rec" }, CO: { type: "station" } },
  line: {
    pre: "CO call, BTN raise 12, SB call, BB call, CO call",
    flop: { cards: "Kd 6s 2h", acts: "SB check, BB check, CO check" },
  },
};

export const bigOrSmall: Lesson = {
  id: "bet-sizing.big-or-small",
  title: "So when is it big?",
  asks: "Big, small, everything, or just this hand?",
  summary: "The whole module as four questions, in the order you'd ask them.",
  teaches: ["elastic", "inelastic", "linear", "polar"],
  steps: [
    {
      id: "nine-eight",
      title: "Nine-high, and it doesn't matter",
      table: { spot: dryKing },
      blocks: [
        {
          kind: "text",
          text: "Three hands, one after another. They'll get three different answers from the same four questions.\n\nHere's the first. You raised [9h 8h] on the button, the big blind came along, and it's [Kd 6s 2c]. They check.",
        },
        {
          kind: "question",
          question: {
            id: "dry-king",
            kind: "act",
            think: "choose",
            concepts: ["range-bet", "dry", "c-bet"],
            prompt: "$21 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Nine-high isn't winning a showdown, and more than half of what they've got is about to fold.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "best",
                why: "$7 needs one fold in four. Queen-ten, jack-nine and ace-five were leaving for any price.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "The hands that missed fold to $7. The kings call $20. You've paid triple for the same folds.",
              },
            ],
            explain:
              "Now swap your cards for ace-king, or jacks, or a set of sixes. Ace-king gets paid $7 by a six. Jacks are happy to charge two overcards something. The set starts a pot. There's nothing you could hold that hates this bet.",
          },
        },
      ],
    },
    {
      id: "whole-range",
      title: "One: does every hand want the same thing?",
      table: { spot: dryKing },
      blocks: [
        {
          kind: "text",
          text: "Ask that before you look down. If the answer's yes, you don't have a hand to think about. You have a policy.\n\nHere it's yes, and the board is why. It's {dry}: no draws to chase, so they've either got a piece or they haven't, and mostly they haven't. You raised, so the big kings are more often yours. They fold what missed. So **bet everything, and bet it small**, because the folds are there already and the small price is the one your worst hands can afford.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "A policy for one bet",
          text: "It runs out the moment they call. What's left has something, and from then on it matters what you've got. It also needs one person who folds. Add a third player or a station and you're back to choosing.",
        },
      ],
    },
    {
      id: "check-it-all",
      title: "The other policy",
      table: { spot: wetFront },
      blocks: [
        {
          kind: "text",
          text: "Second hand. [Qc Qd], you're **first**, and it's [9h 8h 6c]. The button can't watch a flop get checked without betting it.\n\nSame question: does everything I could have want the same thing?",
        },
        {
          kind: "question",
          question: {
            id: "wet-front",
            kind: "act",
            think: "choose",
            concepts: ["out-of-position", "wet", "giving-rope"],
            prompt: "$27 in the middle, $288 behind. It's on you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They'll bet it for you, and you'll see how much before you put in a dollar.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "fine",
                why: "Nines and draws call, so it's no disaster. Any heart, seven, ten or jack and you're first again, with a bigger pot and no clue.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "Pair-and-a-draw isn't leaving. It's now a $107 pot with $248 behind, and you still speak first.",
              },
            ],
            explain:
              "It's {wet}, this flop suits somebody who calls more than somebody who raises, and there's a person behind you who likes to bet. Queens want that bet. So does a set, which will raise it. Ace-king wants to see a card without paying for it. They all want the check.\n\nChange the button to somebody who never bets and the policy's gone. Then queens have to do their own betting.",
          },
        },
        {
          kind: "text",
          text: "So that's when it's your whole range: **bet it all** when they've missed and will fold, **check it all** when they'll bet and you'd have to go first. If your hands want different things from this person, and most of the time they do, forget your range. Look at your cards.",
        },
      ],
    },
    {
      id: "turn-big",
      title: "Two and three: what do I want, and who's it for?",
      table: { spot: aceJack, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Third hand, and this one's about your two cards. [As Js] on [Jh 8h 5c]. You bet $15 and got called. The turn's the [2d]. $51 in the middle.\n\n**Do I want a call or a fold?** A call. You beat nearly everything that called the flop. **Then who's it for, and do they care what it costs?** Try it on them: $20, or $65.",
        },
        {
          kind: "question",
          question: {
            id: "turn-piles",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "inelastic"],
            prompt: "$20 or $65. Who does the same thing either way?",
            buckets: [
              { id: "both", label: "Calls both" },
              { id: "changes", label: "Changes its mind" },
            ],
            items: [
              {
                id: "jacks",
                label: "K-J, Q-J, J-T, J-9 suited",
                hands: "KJ, QJ, JT, J9s",
                in: "both",
              },
              {
                id: "hearts",
                label: "Two hearts",
                hands:
                  "AhKh, AhQh, AhTh, Ah9h, Ah7h, Ah6h, Ah4h, Ah3h, KhQh, KhTh, Kh9h, QhTh, Qh9h, 7h6h, 9h7h, Th9h",
                in: "both",
                why: "One card to come. It's now or not at all.",
              },
              {
                id: "straight-draws",
                label: "T-9, 9-7 and 7-6 suited",
                hands: "Tc9c, Td9d, Ts9s, 9c7c, 9d7d, 9s7s, 7c6c, 7d6d, 7s6s",
                in: "both",
              },
              {
                id: "eights",
                label: "A-8, K-8, 9-8, 8-7 suited",
                hands: "A8s, K8s, 98s, 87s",
                in: "changes",
              },
              { id: "pairs", label: "T-T, 9-9, 7-7, 6-6", hands: "TT, 99, 77, 66", in: "changes" },
            ],
            explain:
              "51 don't mind, 35 do. The bigger pile isn't looking at the price. That's {inelastic}, and you're ahead of nearly all of it.",
          },
        },
        {
          kind: "question",
          question: {
            id: "turn-bet",
            kind: "act",
            think: "choose",
            concepts: ["inelastic", "value-target"],
            prompt: "So?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "The draws were about to pay you.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.4,
                verdict: "wrong",
                why: "It keeps the eights, and gives everyone else $45 back.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.25,
                verdict: "best",
                why: "51 hands at $65 beats 86 hands at $20 by a mile.",
              },
            ],
            explain:
              "86 × $20 is about $1,700. 51 × $65 is about $3,300. **You bet big for value when the hands you're aiming at aren't looking at the price.** Wet boards make a lot of those on the turn, because it's the draws' last day of trading.",
          },
        },
      ],
    },
    {
      id: "river-small",
      title: "Same hand, one card later",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "They called $65 and the river's the [3s]. $181 in the middle, $210 behind. Your hand's the same. The person's the same.\n\nThe pile isn't. The hearts and the straight draws missed, and they're worth $0 to you at any price. What's left to pay you is a jack, and with no cards to come a jack starts looking at the number. This one stops at about half the pot.",
        },
        {
          kind: "question",
          question: {
            id: "river-bet",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "value-target"],
            prompt: "They check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You'd win. A worse jack would have paid you to.",
              },
              {
                id: "under",
                act: "bet",
                size: 0.45,
                verdict: "best",
                why: "$80: just under what a jack stands.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Yesterday's size. The draws were paying for it, and they've gone home.",
              },
            ],
            explain:
              "Now the hands you're aiming at are {elastic}: the price decides whether they call. **So you bet just under their number.** Nothing got scarier. Your customers got fussier.",
          },
        },
      ],
    },
    {
      id: "who-comes-along",
      title: "Four: who else belongs in it?",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "Say you'd bet $180 here anyway. Who'd be glad they were in your hand? A set of fives, if somebody can't let a jack go. Seven-high, if they can. Not ace-jack, which is too good to turn into a bluff and not good enough to be paid $180.\n\nThat's {polar}: the best and the worst, with the middle left out. A huge bet at somebody who folds properly looks like that.\n\nThe $80 is the other picture. Sets like it, two pair likes it, ace-jack and king-jack like it. Straight down from the top until worse hands stop paying. That's {linear}.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "It comes last for a reason",
          text: "You don't sit down to be polar. You pick the size for the person, and the size tells you which of your hands can live with it. Against someone who calls $180 with any jack, ace-jack goes in too, and the bluffs come out.",
        },
      ],
    },
    {
      id: "the-path",
      title: "The path, start to finish",
      blocks: [
        {
          kind: "compare",
          head: ["Ask", "If so", "The word"],
          rows: [
            [
              "1. Would everything I hold want the same thing?",
              "Missed, and they fold: bet it all, small. They'll bet and I'm first: check it all",
              "Dry, wet",
            ],
            ["2. Do I want a call or a fold?", "Neither: check", ""],
            [
              "3. Who's it for, and are they looking at the price?",
              "Not looking: big. Looking: just under their number, or past it if I want them gone",
              "Inelastic, elastic",
            ],
            [
              "4. Who else belongs at that price?",
              "Worse pays: from the top down. Only the best pays: great hands and some nothing",
              "Linear, polar",
            ],
          ],
        },
        {
          kind: "text",
          text: "Most hands are over by question three. And two of the answers are “check”, which people forget when they've been studying bet sizes for a week.\n\nBluffs use the same line. Hands that have already missed leave for a small bet. A pair leaves only past its number, if it leaves at all, and you need a reason to think so. Somebody who doesn't fold gets no bluff at any price.",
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
            id: "river",
            title: "Jack-eight-five-deuce-three",
            start: {
              table: { spot: aceJack },
              question: {
                id: "start",
                kind: "choice",
                think: "predict",
                concepts: ["value-target", "elastic"],
                prompt: "You're betting ace-jack for about $80. Why not $180?",
                options: [
                  {
                    id: "scared",
                    label: "Something better might call",
                    verdict: "wrong",
                    why: "It might call $80 too. There isn't much of it.",
                  },
                  {
                    id: "customer",
                    label: "A worse jack stops paying at about half the pot",
                    verdict: "best",
                    why: "It's the only customer you've got.",
                  },
                  {
                    id: "bluffy",
                    label: "It would look like a bluff",
                    verdict: "wrong",
                    why: "Then jacks would call it and you'd love it. They won't.",
                  },
                ],
                explain: "The size came from their jack. Hang on to that and change something.",
              },
            },
            twists: [
              {
                id: "fives",
                changes: "cards",
                from: "start",
                say: "You have [5s 5d]. A set.",
                table: { spot: setOfFives },
                question: {
                  id: "fives",
                  kind: "act",
                  think: "choose",
                  concepts: ["value-target", "elastic"],
                  prompt: "$181 in the middle, $210 behind. They check.",
                  options: [
                    {
                      id: "under",
                      act: "bet",
                      size: 0.45,
                      verdict: "best",
                      why: "Same customer, same wallet.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Priced for how much you like your hand. A jack doesn't know how much you like it.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They've checked. There's nobody left to bet it for you.",
                    },
                  ],
                  explain:
                    "They hold what they held a minute ago, and it's a jack that pays $80. If you'd seen them call off with one, you'd bet the lot with both hands.",
                },
                shift: "Your hand got a great deal better and the bet didn't move by a dollar.",
              },
              {
                id: "nothing",
                changes: "cards",
                from: "start",
                say: "You have [7c 6c]. The straight never came.",
                table: { spot: sevenSix },
                question: {
                  id: "nothing",
                  kind: "act",
                  think: "choose",
                  concepts: ["bluff", "fold-equity"],
                  prompt:
                    "Seven-high. The missed hearts and straight draws are still over there with the jacks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Seven-high loses even to the draws that missed.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "best",
                      why: "$60 needs one fold in four. The draws that missed are over a third of what's left.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "fine",
                      why: "Better than the small one if a third of their jacks fold to it. You've seen them stop paying around half the pot, so it's close. It's also $120 more when you're wrong.",
                    },
                  ],
                  explain:
                    "You want a fold now, so ask who's giving them away. The missed draws leave for any price, and there are enough of them that a small bet makes money by itself. Going after the jacks as well costs three times as much.",
                },
                shift:
                  "Same people over there. You stopped aiming at the jacks and aimed at the hands that had already given up, so the price dropped.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Ace-jack again, and it's a station in the big blind. Paid $190 with second pair tonight.",
                table: { spot: aceJackStation },
                question: {
                  id: "station",
                  kind: "act",
                  think: "choose",
                  concepts: ["inelastic", "station"],
                  prompt: "$181 in the middle, $210 behind.",
                  options: [
                    {
                      id: "under",
                      act: "bet",
                      size: 0.45,
                      verdict: "fine",
                      why: "Paid, with a smile, by somebody who had another hundred for you.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Any jack, any eight, and you're ahead of nearly all of them.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "The one person at the table who'd have paid you properly.",
                    },
                  ],
                  explain:
                    "Nobody over there is looking at the price any more. So the one-pair hand that was too thin for $180 belongs in it, and seven-six goes back to checking.",
                },
                shift:
                  "The cards and the board are what they were. Their jacks went from elastic to inelastic because of who's holding them.",
              },
            ],
            lesson:
              "A set and a pair bet the same. Seven-high bet smaller than either. The station got the big one. Not once did the size say how good your hand was.",
          },
        },
      ],
    },
    {
      id: "say-it",
      title: "Now you explain it",
      blocks: [
        {
          kind: "question",
          question: {
            id: "when-big",
            kind: "say",
            think: "choose",
            concepts: ["elastic", "inelastic", "polar", "linear"],
            prompt:
              "Somebody asks you on the drive home: “When do you bet big, and when do you bet small?” You've got until the next light.",
            model:
              "I look at who I'm betting at. If I want a call and they don't care about the price, I bet big: top pair and draws on a wet turn, or a station any time. If they do care, I find what they'll pay and stay under it. If I want a fold and they've already missed, I bet small, because they're leaving anyway. If they've got a pair they could let go, I go past the price that folds it. And if they don't fold, I don't bluff.",
            points: [
              "You started from what they'll do, not from how good your hand is",
              "Big for value: they pay either way, and you named a hand that does",
              "Small for a reason: to keep a weaker hand in, or because the folds are already there",
              "Big as a bluff: they can fold, and small wouldn't do it",
              "You had somebody you wouldn't bluff at any size",
            ],
            explain:
              "Most people answer with their own cards: “big when I've got it”. That's how the other half of the table can tell.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Everything wants the same thing? Then it's a policy: bet it all small when they've missed, check it all when they'll bet and you're first.",
    "Big for value when they aren't looking at the price. Just under their number when they are.",
    "Small to fold out what already missed. Past their number to fold a pair, and only at somebody you've seen do it.",
    "Want neither a call nor a fold? Check.",
  ],
  drills: [
    {
      id: "fives-and-a-nit",
      table: { spot: fivesNit },
      tags: tag(1, "flop", "in", "single", "normal", "nit"),
      questions: [
        {
          id: "move",
          kind: "act",
          think: "choose",
          concepts: ["c-bet", "fold-equity"],
          prompt: "$21 in the middle. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Fives win sometimes. They'd win more often if king-queen weren't allowed a free look.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "King-queen, jacks and sixes all go, and it costs $7.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Aces stay either way. Everything else had its coat on.",
            },
          ],
          explain:
            "You want a fold, and most of them have already decided to. That's a small bet, once. If they call, a nit has an ace and you're finished with it.",
        },
      ],
    },
    {
      id: "aces-first",
      table: { spot: acesStation },
      tags: tag(2, "flop", "out", "single", "deep", "station"),
      questions: [
        {
          id: "move",
          kind: "act",
          think: "choose",
          concepts: ["wet", "station", "out-of-position"],
          prompt: "Aces, first to act. $27 in the middle, $288 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You'd be waiting for a bet from somebody who hasn't made one in two hours.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "A discount for hearts and eights, on their favourite kind of flop.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Any ten, nine, seven or draw calls, and half the deck is bad for you.",
            },
          ],
          explain:
            "The board says “check, let them bet”. The person says they won't. The person wins. And since they call with any pair at any normal price, make it a proper one.",
        },
      ],
    },
    {
      id: "kings-full-and-flushes",
      table: { spot: kingsFull },
      tags: tag(2, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "who",
          kind: "sort",
          think: "predict",
          concepts: ["inelastic", "elastic", "value-target"],
          prompt: "Kings full on [Kd 9d 4c 2d 9s]. They check-called twice. $80, or all $230?",
          buckets: [
            { id: "both", label: "Calls both" },
            { id: "changes", label: "Calls $80, folds to $230" },
            { id: "neither", label: "Folds to both" },
          ],
          items: [
            {
              id: "flushes",
              label: "Flushes",
              hands:
                "AdQd, AdJd, AdTd, Ad8d, Ad7d, Ad6d, Ad5d, Ad3d, QdJd, QdTd, JdTd, Jd8d, Td8d, 8d7d, 7d6d, 6d5d",
              in: "both",
              why: "They've been waiting since the turn to be paid.",
            },
            { id: "nines", label: "Three nines", hands: "A9, T9s, 98s, J9s, Q9s", in: "both" },
            { id: "fours", label: "4-4", hands: "44", in: "both" },
            { id: "king", label: "The last king", hands: "AK, KQ, KJ, KT", in: "changes" },
            { id: "pairs", label: "T-T, 8-8, 7-7", hands: "TT, 88, 77", in: "neither" },
          ],
          explain:
            "35 that pay anything, 16 that pay $80. You've got three of the kings, so the usual customer is scarce and the stubborn ones are everywhere.",
        },
        {
          id: "bet",
          kind: "act",
          think: "choose",
          concepts: ["inelastic", "overbet"],
          prompt: "$141 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They already checked. This is your last turn to talk.",
            },
            {
              id: "eighty",
              act: "bet",
              size: 0.55,
              verdict: "wrong",
              why: "A flush would have paid three times that.",
            },
            {
              id: "jam",
              act: "allin",
              verdict: "best",
              why: "35 hands at $230 against 51 at $80. It isn't close.",
            },
          ],
          explain:
            "On most rivers one pair is the customer and you come in under its number. Here a flush is, and flushes don't have a number.",
        },
      ],
    },
    {
      id: "jack-high-river",
      table: { spot: jackTenMissed },
      tags: tag(1, "river", "in", "single", "normal", "station"),
      questions: [
        {
          id: "move",
          kind: "act",
          think: "choose",
          concepts: ["station", "bluff"],
          prompt: "Jack-high on [Qh 9c 4s 4h 2c]. $45 in the middle, and they check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You lose $0 more. It's a good price.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "Hardly a draw on this board to have missed. They've got a pair, and it's calling.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "More money, same nine, same call.",
            },
          ],
          explain:
            "You want a fold and there isn't one for sale. The small bet needs a pile of missed draws over there, and the only draw on that flop was yours.",
        },
      ],
    },
    {
      id: "nines-in-between",
      table: { spot: ninesMiddle },
      tags: tag(2, "turn", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "want",
          kind: "choice",
          think: "goal",
          concepts: ["showdown-value", "value-target"],
          prompt:
            "Nines on [Qh 7c 3d], they called $10, and here's the [Ks]. What would a bet of $30 get you?",
          options: [
            {
              id: "value",
              label: "A call from sevens and small pairs",
              verdict: "wrong",
              why: "They paid $10 on a queen-high flop. A king and $30 is a different conversation.",
            },
            {
              id: "folds",
              label: "A fold from queens, who hate the king",
              verdict: "wrong",
              why: "They hate it and call. It's one bet, and they've got a queen.",
            },
            {
              id: "neither",
              label: "Folds from hands I beat, calls from hands I don't",
              verdict: "best",
              why: "Which is the one thing you never want to pay for.",
            },
          ],
          explain: "Not a call and not a fold. That's question two, and it ends there.",
        },
        {
          id: "move",
          kind: "act",
          think: "choose",
          concepts: ["showdown-value"],
          prompt: "$41 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They're the best hand more often than not, and it costs nothing to find out.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "A seven might pay it once. A queen always will.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Clears out everybody you were beating.",
            },
          ],
          explain: "No size fixes a hand that has nobody to bet at.",
        },
      ],
    },
    {
      id: "ace-queen-in-a-crowd",
      table: { spot: aceQueenCrowd },
      tags: {
        level: 2,
        street: "flop",
        position: "in",
        pot: "single",
        depth: "normal",
        players: ["rec", "station"],
        multiway: true,
      },
      questions: [
        {
          id: "move",
          kind: "act",
          think: "choose",
          concepts: ["range-bet", "multiway"],
          prompt:
            "[Kd 6s 2h] again, more or less. Three people have checked to you. $48 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Three hands have to miss, and one belongs to a station. See if an ace comes.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "Against one person, automatic. Three of them have a king or a six between them most of the time.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "A king doesn't leave, and you've got ace-high.",
            },
          ],
          explain:
            "The board's as dry as it was with nine-eight. What made that bet automatic was one person who'd usually missed. Two extra people took that away.",
        },
      ],
    },
    {
      id: "one-line-spots",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "sort",
          kind: "sort",
          think: "choose",
          concepts: ["elastic", "inelastic", "value-target", "fold-equity"],
          prompt: "Somebody tells you each of these on the drive home. Big, small or check?",
          buckets: [
            { id: "big", label: "Big" },
            { id: "small", label: "Small, or middling" },
            { id: "check", label: "Check" },
          ],
          items: [
            {
              id: "set-turn",
              label: "Set, blank turn, flush draws about, a rec who called the flop",
              in: "big",
            },
            {
              id: "top-pair-nit",
              label: "Top pair, quiet river, a nit with some pair or other",
              in: "small",
            },
            {
              id: "middle",
              label: "Second pair, the ace just came, a rec who called",
              in: "check",
              why: "Worse folds, better calls.",
            },
            {
              id: "miss-dry",
              label: "Nothing, dry flop, one person who gives up easily",
              in: "small",
            },
            { id: "miss-station", label: "Nothing, river, a station", in: "check" },
            {
              id: "top-pair-whale",
              label: "Top pair, river, a whale who's called everything",
              in: "big",
            },
            {
              id: "nuts-weak",
              label: "The nuts, river, a rec with some small pair",
              in: "small",
              why: "It's their pair you're pricing. Your hand's just very relaxed about it.",
            },
          ],
          explain:
            "None of the big ones is big because of what you hold. They're big because of who's paying.",
        },
      ],
    },
    {
      id: "what-the-words-are-for",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "match",
          kind: "sort",
          think: "read",
          concepts: ["wet", "elastic", "polar"],
          prompt: "Which pair of words is each of these really about?",
          buckets: [
            { id: "wet", label: "Wet or dry" },
            { id: "elastic", label: "Elastic or inelastic" },
            { id: "polar", label: "Linear or polar" },
          ],
          items: [
            {
              id: "hurry",
              label: "“Two hearts and three in a row. Everyone's got a reason to stay.”",
              in: "wet",
            },
            { id: "sixes", label: "“Sixes pay $20 and not $60.”", in: "elastic" },
            { id: "any", label: "“He'd have called whatever I bet.”", in: "elastic" },
            {
              id: "gap",
              label: "“I'd shove a set or a missed draw there, but not a pair.”",
              in: "polar",
            },
            { id: "down", label: "“I'm betting my jacks, and my tens too.”", in: "polar" },
            { id: "nothing", label: "“King-six-deuce. You've got it or you haven't.”", in: "wet" },
          ],
          explain:
            "The board, their hands, your hands. In that order, and you never have to say the words out loud.",
        },
      ],
    },
    {
      id: "come-along",
      table: { spot: aceJack, at: onTurn },
      tags: tag(3, "turn", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "which",
          kind: "pick",
          think: "choose",
          concepts: ["linear", "polar", "semi-bluff"],
          prompt:
            "The turn, before anybody had missed. You're betting $65 into $51. Which other hands of yours belong in that bet?",
          options: [
            { id: "set", label: "[8s 8d]", right: true },
            {
              id: "king-jack",
              label: "[Kd Jd]",
              right: true,
              why: "Worse jacks and every draw still call it.",
            },
            {
              id: "nut-draw",
              label: "[Ah Th]",
              right: true,
              why: "Folds a pair of nines now and then, and gets there one time in five.",
            },
            {
              id: "nines",
              label: "[9s 9d]",
              right: false,
              why: "The eights and small pairs you beat are the ones that fold.",
            },
            {
              id: "nothing",
              label: "[Kc Qs]",
              right: false,
              why: "Jacks and draws aren't leaving. That's why you made it $65.",
            },
          ],
          explain:
            "Big, and still mostly from the top down, because so much that's worse pays it. The gap in the middle opens where worse hands stop calling, and here that's somewhere around tens.",
        },
      ],
    },
    {
      id: "whole-path-drill",
      tags: tag(3, "flop", "in", "single", "normal", "rec"),
      questions: [],
      whatIf: {
        id: "kings",
        title: "Kings, all the way through",
        start: {
          table: { spot: kingsPath, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            kind: "act",
            think: "choose",
            concepts: ["wet", "elastic"],
            prompt: "[Th 9h 4s], $21 in the middle, check to you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Half the deck is bad for you. Charge for looking at it.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Every pair and draw calls, and their big hands raise.",
              },
              {
                id: "over",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "Tens and draws stay, everything lighter goes, and you've got two more streets to get paid on.",
              },
            ],
            explain:
              "Wet board, lots of undecided hands. $15 gets calls from those and a raise from two pair, which is worth finding out.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "$15, called. The [2c]. $51 in the middle.",
            table: { spot: kingsPath, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              kind: "size",
              think: "choose",
              concepts: ["inelastic", "spr"],
              prompt: "$175 behind. Size it, and glance at what it leaves.",
              from: 0.2,
              to: 2.5,
              bands: [
                {
                  upTo: 0.6,
                  verdict: "wrong",
                  why: "Draws at a bargain, on their last paying street.",
                },
                { upTo: 0.85, verdict: "fine", why: "Solid. They'd pay more." },
                {
                  upTo: 1.4,
                  verdict: "best",
                  why: "$50 to $70. Leaves about the pot or less, which suits an overpair on a good river.",
                },
                { upTo: 2.5, verdict: "fine", why: "Draws still come. Q-T starts to have doubts." },
              ],
              explain:
                "$55 makes a pot of $161 with $120 behind. If the river's quiet, that's an easy last bet.",
            },
            shift:
              "The undecided hands have mostly left. What's here is tens and draws, so the price went from two-thirds to over the pot.",
          },
          {
            id: "bad-river",
            changes: "action",
            next: true,
            from: "last",
            say: "$55, called. The river is the [Jh]. $161 in the middle, $120 behind.",
            table: { spot: kingsPath },
            question: {
              id: "bad-river",
              kind: "choice",
              think: "predict",
              concepts: ["value-target", "scare-card"],
              prompt: "They check. You think about $100. Who calls it?",
              options: [
                {
                  id: "beats",
                  label: "Hearts, straights, J-T: things that beat you",
                  verdict: "best",
                  why: "And a brave A-T, on a good day.",
                },
                {
                  id: "tens",
                  label: "All the tens that called the turn",
                  verdict: "wrong",
                  why: "J-T does, with two pair. The others hate this card more than you do.",
                },
                {
                  id: "nobody",
                  label: "Nobody: it's too scary",
                  verdict: "wrong",
                  why: "It's only scary if you haven't got there.",
                },
              ],
              explain:
                "So $100 isn't a value bet with kings any more. Check, or $40 for a stubborn ten.",
            },
            shift:
              "Your hand didn't change. The hands that would pay $100 are now the ones that beat it.",
          },
          {
            id: "good-river",
            changes: "board",
            from: "last",
            say: "Try that river again. It's the [5d]. Nothing got there.",
            table: { spot: kingsPathBlank },
            question: {
              id: "good-river",
              kind: "act",
              think: "choose",
              concepts: ["value-target"],
              prompt: "$161 in the middle, $120 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Tens are still in there, and they paid $55.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "fine",
                  why: "$50, paid. Tens go higher than that for this person.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Three-quarters of the pot, at someone who pays with top pair.",
                },
              ],
              explain:
                "The draws have gone and the tens haven't. $120 into $161 is a bet a ten can call, and it's only that size because the turn bet was $55.",
            },
            shift:
              "One card's difference and it went from check to all in. The turn bet was right in both worlds.",
          },
        ],
        lesson:
          "Board, shape, piles, size. Four times over, and never the same answer twice in a row for the same reason.",
      },
    },
  ],
};

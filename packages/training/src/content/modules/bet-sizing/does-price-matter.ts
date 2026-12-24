import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  aceQueenPaired,
  aceQueenShorter,
  aceQueenStation,
  aceQueenTrapper,
  aceQueenWet,
  tag,
} from "./spots";

const aceKingEight: Spot = {
  id: "bet-sizing.ak-eight-turn",
  hero: "HJ",
  cards: "As Kd",
  villains: {
    BB: { type: "rec", notes: "Called two streets with second pair, folded the third." },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kh 8h 3s", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "4c", acts: "BB check" },
  },
};

const queensRiver: Spot = {
  id: "bet-sizing.qq-ten-river",
  hero: "CO",
  cards: "Qs Qh",
  villains: { BB: { type: "rec", notes: "Pays rivers with top pair. Small pairs, not so much." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Tc 6d 2s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, CO bet 25, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
};

const acesWhale: Spot = {
  id: "bet-sizing.aa-whale-turn",
  hero: "CO",
  cards: "As Ad",
  villains: {
    BTN: { type: "whale", notes: "On a third buy-in. Has called all of it off with a six." },
  },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Jh 8s 4c", acts: "CO bet 18, BTN call" },
    turn: { card: "2d", acts: "" },
  },
};

const aceJackNit: Spot = {
  id: "bet-sizing.aj-nit-flop",
  hero: "BTN",
  cards: "Ac Js",
  villains: { BB: { type: "nit", notes: "Has shown two hands since dinner. Both were aces." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 6s 3c", acts: "BB check" },
  },
};

const foursFullTurn: Spot = {
  id: "bet-sizing.44-full-turn",
  blinds: [2, 5],
  stack: 800,
  hero: "BTN",
  cards: "4d 4h",
  villains: { BB: { type: "rec", notes: "Raises the second they make trips. Can't help it." } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Ks 9s 4c", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "9h", acts: "BB check" },
  },
};

const missedSpades: Spot = {
  id: "bet-sizing.65-missed-river",
  hero: "BTN",
  cards: "6s 5s",
  villains: {
    BB: { type: "station", notes: "Called a river with bottom pair and said “I had to see it”." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9s 3d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Qh", acts: "BB check, BTN check" },
    river: { card: "8c", acts: "BB check" },
  },
};

const kingQueenFlop: Spot = {
  id: "bet-sizing.kq-two-hearts",
  hero: "CO",
  cards: "Kc Qd",
  villains: {
    BB: { type: "rec", notes: "Chases every draw, and tells you about the ones that got there." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh Th 4s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "3c", acts: "BB check, CO bet 45, BB call" },
    river: { card: "6d", acts: "BB check" },
  },
};
const kingQueenPaired = vary(kingQueenFlop, {
  id: "bet-sizing.kq-two-hearts-paired",
  line: {
    turn: { card: "4d", acts: "BB check, CO bet 45, BB call" },
  },
});

export const doesPriceMatter: Lesson = {
  id: "bet-sizing.does-price-matter",
  title: "Does the size change the answer?",
  asks: "If I bet more, does anybody do anything different?",
  summary: "Sort their hands into three piles. Only one of them is listening to the number.",
  teaches: ["elastic", "inelastic"],
  steps: [
    {
      id: "two-prices",
      title: "Forty, or a hundred and ten",
      table: { spot: aceQueenWet },
      blocks: [
        {
          kind: "text",
          text: "Top pair, best kicker, and the [5h] changed nothing. You're betting. Say it's between $40 and $110.\n\nLeave your own hand alone for a second and go through theirs. King-queen calls. $40, $110, they'd pay it in cab fare. A diamond draw has come this far and there's a card to come, so it calls too.\n\nAce-seven called the flop out of curiosity. The curiosity's over.",
        },
        {
          kind: "question",
          question: {
            id: "hears-the-number",
            kind: "choice",
            think: "predict",
            concepts: ["elastic"],
            prompt: "Which of these is most likely to do one thing for $40 and another for $110?",
            options: [
              {
                id: "kq",
                label: "[Ks Qh]",
                verdict: "wrong",
                why: "Top pair on the turn. They called the moment they saw the queen, and they'll look at your chips afterwards.",
              },
              {
                id: "diamonds",
                label: "[Ad 4d]",
                verdict: "wrong",
                why: "The nut draw with one card to come. They hate folding this at any price you'd normally bet.",
              },
              {
                id: "sevens",
                label: "[7s 7c]",
                verdict: "best",
                why: "$40 is “one more look”. $110 is “nah”.",
              },
              {
                id: "ace-seven",
                label: "[As 7h]",
                verdict: "wrong",
                why: "No pair, no draw. It folds to $40 as quickly as it folds to $110.",
              },
            ],
            explain:
              "Pocket sevens hasn't decided. It has something, not much, and it'll pay a small price to find out. The other three had an answer ready before you reached for chips.\n\nSo when you choose a size, sevens is the hand you're talking to. The others aren't listening.",
          },
        },
      ],
    },
    {
      id: "three-piles",
      title: "Three piles",
      table: { spot: aceQueenWet },
      blocks: [
        {
          kind: "text",
          text: "Now do it with everything they brought to this turn. They're loose, so there's a lot. The sets and two pairs mostly raised the flop, on a board this wet, so leave those out.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-turn",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "inelastic", "combo"],
            prompt: "$40 or $110. What does each group do?",
            hint: "Ask each one: would they even look at the amount?",
            buckets: [
              { id: "both", label: "Calls both" },
              { id: "changes", label: "Changes its mind" },
              { id: "neither", label: "Folds to both" },
            ],
            items: [
              {
                id: "queens",
                label: "K-Q, Q-T, Q-8 suited",
                hands: "KQ, QT, Q8s",
                in: "both",
                why: "A queen's a queen. Q-T has a straight draw on top.",
              },
              {
                id: "tens",
                label: "J-T and T-9",
                hands: "JT, T9",
                in: "both",
                why: "A pair and an open-ended straight draw. Nobody at our table folds that with a card to come.",
              },
              {
                id: "diamonds",
                label: "Two diamonds, like [Ad 4d] and [8d 7d]",
                hands:
                  "AdKd, AdTd, Ad8d, Ad7d, Ad6d, Ad5d, Ad4d, Ad3d, Ad2d, Kd8d, Kd7d, Kd6d, 8d7d, 7d6d, 6d5d",
                in: "both",
              },
              {
                id: "jacks",
                label: "A-J and jacks with a small card",
                hands: "AJ, J7s, J6s",
                in: "changes",
                why: "Second pair, nothing to improve it much. Fine for $40.",
              },
              {
                id: "nines",
                label: "A-9 and 9-7 suited",
                hands: "A9, 97s",
                in: "changes",
              },
              { id: "small-pairs", label: "8-8 and 7-7", hands: "88, 77", in: "changes" },
              {
                id: "ace-high",
                label: "A-7 offsuit",
                hands: "A7o",
                in: "neither",
                why: "It has ace-high and a memory of the flop.",
              },
            ],
            explain:
              "57 hands call either bet, 39 change their minds, 9 are leaving whatever you do. You could argue about a few: K-J has a pair and a {gutshot} and goes either way, so we left it out.\n\nYou don't need the exact numbers at the table. You need to know which pile is biggest, and whether the middle one is worth having.",
          },
        },
      ],
    },
    {
      id: "names",
      title: "The words for it",
      table: { spot: aceQueenWet },
      blocks: [
        {
          kind: "spectrum",
          title: "Their turn hands, by what they do",
          rows: [
            {
              label: "The rec, 105 hands",
              parts: [
                { label: "Queens and draws", share: 54, tone: "value", does: "Call $40 or $110" },
                {
                  label: "Jacks, nines, small pairs",
                  share: 37,
                  tone: "accent",
                  does: "Call $40, fold to $110",
                },
                { label: "Nothing", share: 9, tone: "air", does: "Fold to a cough" },
              ],
            },
          ],
          note: "Ordered by how stubborn they are, which isn't quite the order of how strong they are. A flush draw is behind a jack right now and much harder to move.",
        },
        {
          kind: "text",
          text: "Hands that do the same thing whatever you charge are {inelastic}. Hands whose answer moves with the price are {elastic}.\n\nSo both ends here are inelastic, for opposite reasons: one end can't fold, the other can't call. **Only the middle hears your bet size.** That's worth sitting with, because most people pick a size by looking at their own hand, and their own hand isn't the one deciding.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Sort first, size second",
          text: "Take two sizes you might really bet, in dollars. Put their hands in three piles: calls both, folds to both, changes its mind. If you do nothing else from this module, do that.",
        },
      ],
    },
    {
      id: "two-thirds",
      title: "And if you'd bet $55?",
      table: { spot: aceQueenWet },
      blocks: [
        {
          kind: "text",
          text: "Two-thirds of the pot, the most popular bet in the world. Say the jacks, nines and small pairs give up somewhere around $50.",
        },
        {
          kind: "question",
          question: {
            id: "worst-of-three",
            kind: "choice",
            think: "predict",
            concepts: ["elastic", "inelastic"],
            prompt: "$40, $55 or $110. Which one collects the least?",
            hint: "How many hands call each one?",
            options: [
              {
                id: "forty",
                label: "$40",
                verdict: "wrong",
                why: "It's the smallest, but 96 hands pay it.",
              },
              {
                id: "fifty-five",
                label: "$55",
                verdict: "best",
                why: "Same callers as $110, half the money.",
              },
              {
                id: "one-ten",
                label: "$110",
                verdict: "wrong",
                why: "It loses the middle pile and more than makes up for it with the rest.",
              },
            ],
            explain:
              "$55 is too much for the hands in the middle and too little for the hands at the top. You pay both costs and get neither prize.",
          },
        },
        {
          kind: "math",
          title: "What goes in, over all 105 hands",
          lines: [
            { say: "$40, called by 57 + 39", sum: "40 * 96", is: 3840, unit: "$" },
            { say: "$55, called by 57", sum: "55 * 57", is: 3135, unit: "$" },
            { say: "$110, called by the same 57", sum: "110 * 57", is: 6270, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "That's before their draws get there, so it flatters the big bet a bit: you win about 73% of the time against those 57, not all of it. Work that in and the order holds. $110 first, $40 not far behind, $55 last.\n\nReal people don't all quit at the same dollar, of course. But they do quit in groups.",
        },
      ],
    },
    {
      id: "empty-middle",
      title: "When nobody's in the middle",
      table: { spot: aceQueenStation },
      blocks: [
        {
          kind: "text",
          text: "Same cards, and now the big blind is the person who called $120 with third pair. Go through the piles again. The jacks and nines and small pairs get up and walk over to “calls both”.\n\nThe middle's empty. So the size isn't choosing *who* calls any more. All it decides is how much they pay.",
        },
        {
          kind: "question",
          question: {
            id: "empty-with-air",
            kind: "choice",
            think: "goal",
            concepts: ["inelastic", "fold-equity", "station"],
            prompt:
              "Same station, same board, but say you'd got here with [8h 7h] and no pair. How much do you bet?",
            options: [
              {
                id: "more",
                label: "More than $110: price the pairs out",
                verdict: "wrong",
                why: "There's no price that does it. You'd be paying extra to hear the same yes.",
              },
              {
                id: "less",
                label: "About $40: cheap, in case they fold",
                verdict: "wrong",
                why: "You'd need them to fold one time in three. Only A-7 and its friends fold, and that's about one in eleven.",
              },
              {
                id: "nothing",
                label: "Nothing: check",
                verdict: "best",
                why: "You need folds and this person is out of them. Your eight-high can try for its gutshot for free.",
              },
            ],
            explain:
              "An empty middle is great news with a good hand and terrible news with a bad one. With value, bet the most the callers will stand. With nothing, it says that paying more won't buy you a single extra fold. So the only bluff left is a cheap one, and that needs plenty of hands folding already. Here it's nine in a hundred.",
          },
        },
        {
          kind: "compare",
          head: ["Middle pile", "You want a call", "You want a fold"],
          rows: [
            [
              "Empty",
              "Bet as much as the callers will pay",
              "Paying more won't help. Cheap, or not at all",
            ],
            ["Small", "Same, near enough", "The same"],
            [
              "Big",
              "The size is the decision: keep them, or skip past them",
              "Go over their number",
            ],
          ],
        },
      ],
    },
    {
      id: "hand-on-a-street",
      title: "The same draw, four ways",
      blocks: [
        {
          kind: "text",
          text: "People say “draws are sticky” or “she's a station” as if stubbornness came with the cards or the person. Partly. It also comes with the *moment*. Take [Ad 4d] in this hand and move the clock.",
        },
        {
          kind: "question",
          question: {
            id: "same-draw",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "inelastic", "paired-board"],
            prompt:
              "The rec, on [Qs Jd 9d]. You bet either about half the pot or a bit over all of it.",
            buckets: [
              { id: "both", label: "Calls both" },
              { id: "changes", label: "Changes its mind" },
              { id: "neither", label: "Folds to both" },
            ],
            items: [
              {
                id: "blank",
                label: "[Ad 4d], turn [5h]",
                in: "both",
                why: "Decided on the flop.",
              },
              {
                id: "paired",
                label: "[Ad 4d], turn [9c]",
                in: "changes",
                why: "Somebody could have a full house already, and people feel that. They'll still pay a small price.",
              },
              {
                id: "missed",
                label: "[Ad 4d], river [2c]",
                in: "neither",
                why: "Ace-high. The draw is over and so is their interest.",
              },
              {
                id: "made",
                label: "[Ad 4d], river [2d]",
                in: "both",
                why: "The nut flush. You may even hear a raise.",
              },
              {
                id: "queen-river",
                label: "[Kh Qh], river [2c]",
                in: "changes",
                why: "On the turn it called anything. Now there's no card left to save it, and a really big bet makes even top pair think.",
              },
            ],
            explain:
              "One hand, all three piles, depending on the card and the street. So the sort isn't something you do once and remember. You do it again each time a card lands, with the hands that are left.\n\nTwo habits worth having: draws get fussy when the board pairs, and one pair gets fussy on the river when the bet gets big. Deep, more so.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Charge draws while they're draws",
          text: "[Ad 4d] pays $110 on the turn and $0 on a blank river. If the money from draws is part of your plan, now is when you collect it.",
        },
      ],
    },
    {
      id: "raising-counts",
      title: "Raising is a change of mind too",
      table: { spot: foursFullTurn },
      blocks: [
        {
          kind: "text",
          text: "Here you've turned a full house. $92 in the middle. Think about [Td 9d], which just made three nines and can hardly sit still.\n\nBet $35 and they raise. Bet $90 and a lot of people go quiet, look at the king and the spades, and only call. Same hand, two answers. It's in the middle pile, at the *top* of their range.",
        },
        {
          kind: "question",
          question: {
            id: "full-house-size",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "slowplay"],
            prompt: "Fours full. They've checked.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "They might bet a nine for you. They might also check it, and then you've lost a street from everything.",
              },
              {
                id: "small",
                act: "bet",
                to: 35,
                verdict: "best",
                why: "Nines raise it, spades and kings call it. Everybody does what you'd like.",
              },
              {
                id: "two-thirds",
                act: "bet",
                to: 65,
                verdict: "wrong",
                why: "The draws you'd love to see get there start folding, and the nines stop raising.",
              },
              {
                id: "big",
                act: "bet",
                to: 125,
                verdict: "wrong",
                why: "A king and a nine call. The spades, who are drawing dead and don't know it, leave.",
              },
            ],
            explain:
              "Two groups listen to the price here. Trips raise a small bet and flat a big one. Flush draws, now that the board has paired, call a small one and fold to a big one. Both want you to come down, so you come down.\n\nIf they were the type to just call with a nine whatever happened, half of that reason goes away, and betting bigger for kings and nines would make sense.",
          },
        },
      ],
    },
    {
      id: "the-path",
      title: "One path through it",
      table: { spot: aceQueenWet },
      blocks: [
        {
          kind: "text",
          text: "Wet, dry, capped, {polar}, {linear}, elastic. You've met all the words. Here's the order to use them in, and what each one hands to the next. Back to ace-queen.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "**The board.** Wet, and it moves. So strong hands hurry: sets and two pair raised the flop and they're gone. And draws pay now or not at all.",
            },
            {
              think: "read",
              text: "**Their shape.** Top missing, so {capped}. What's left is pairs and draws, mostly middle. Capped isn't the same as weak: that's a lot of hands that like themselves.",
            },
            {
              think: "goal",
              text: "**What I want.** Calls from worse. Queens, draws, pair-and-draw.",
            },
            {
              think: "predict",
              text: "**The piles.** Two prices: 57 don't care, 39 care, 9 are gone. The stubborn pile is the big one, and I beat it.",
            },
            {
              think: "choose",
              text: "**My shape.** At $110 I'm only betting hands happy to be called by a queen, plus some draws of my own. Big hands and bluffs: polar. A-J stays out of it and checks, or bets small.",
            },
          ],
        },
        {
          kind: "text",
          text: "That last line is where linear and polar earn their keep. A small bet can come from a **linear** range: great hands, good hands, decent hands, straight down the list, because plenty of worse ones still call. As the bet grows, the decent hands have to get off, since nothing worse is paying them. What's left is the top and the bluffs. That's **polar**.\n\nSo you don't decide to be polar. You pick a size for their hands, and the size tells you which of yours belong in it.",
        },
      ],
    },
    {
      id: "path-in-short",
      title: "The path on a napkin",
      table: { spot: aceJackNit },
      blocks: [
        {
          kind: "compare",
          head: ["You see", "So they", "So you"],
          rows: [
            [
              "Wet board, draws alive",
              "Raise the big stuff, call with the rest",
              "Bet big on blanks. Draws pay now",
            ],
            [
              "Dry board, ace on it",
              "Sit on big hands, fold the rest",
              "Big with value, or check. Small buys little",
            ],
            ["Mostly middling hands left", "Listen to the price", "Find their number"],
            ["Monsters or nothing", "Already know", "Big with the nuts. Bluff small or not at all"],
          ],
          note: "Starting points. The person across from you gets the last word.",
        },
        {
          kind: "question",
          question: {
            id: "nit-path",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "nit", "dry"],
            prompt:
              "Try it here. Top pair, dry flop, a nit who called your button raise. $21 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It keeps tens and nines around for a bet later. You do miss a small bet that they'd have called.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "Tens, nines, eights and sevens can live with $8. That's most of what they have that you beat.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "K-J and Q-J call. So do sixes and threes, who've been waiting all night. The pairs in between are gone.",
              },
            ],
            explain:
              "Dry board, so nobody's in a hurry and there are no draws to charge. Their shape: pocket pairs, a few jacks, a couple of sets, some big cards that missed. The biggest group you beat is pocket pairs under the jack, and against this person those listen very carefully to the price. So: a price they'll say yes to.\n\nSwap the nit for a station and the pairs stop listening. Then the $21 is better.",
          },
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
            id: "aq",
            title: "Ace-queen on Q-J-9-5",
            start: {
              table: { spot: aceQueenWet },
              question: {
                id: "start",
                kind: "act",
                think: "choose",
                concepts: ["inelastic", "value-target"],
                prompt: "The rec checks. $82 in the middle.",
                options: [
                  {
                    id: "small",
                    act: "bet",
                    to: 40,
                    verdict: "fine",
                    why: "Everything with a pair calls, which is a real plus. The big group would have paid much more.",
                  },
                  {
                    id: "middle",
                    act: "bet",
                    to: 55,
                    verdict: "wrong",
                    why: "Loses the small pairs and undercharges the queens and draws.",
                  },
                  {
                    id: "big",
                    act: "bet",
                    size: 1.35,
                    verdict: "best",
                    why: "57 hands call this without doing the division, and you beat them about three times in four.",
                  },
                ],
                explain:
                  "The biggest pile doesn't care about the price, you're ahead of it, and part of it stops paying on the river. Charge it now.",
              },
            },
            twists: [
              {
                id: "nine",
                changes: "board",
                from: "start",
                say: "Same everything, but the turn is the [9c]. The board has paired.",
                table: { spot: aceQueenPaired },
                question: {
                  id: "nine",
                  kind: "act",
                  think: "choose",
                  concepts: ["elastic", "paired-board"],
                  prompt: "They check again. Now?",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      to: 40,
                      verdict: "best",
                      why: "Diamonds stay, jacks stay, and a nine that raises has told you something for $40.",
                    },
                    {
                      id: "middle",
                      act: "bet",
                      to: 55,
                      verdict: "wrong",
                      why: "Draws are fussier now and this is where they start to go.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.35,
                      verdict: "wrong",
                      why: "Queens still pay, but so do nines, and the diamonds have gone. When this gets called you're about even money.",
                    },
                  ],
                  explain:
                    "T-9, A-9 and 9-7 were second-class citizens a card ago. Now they're trips, sixteen hands' worth, and they've moved from the middle pile to the top. The diamonds went the other way, from “any price” to “depends”.\n\nSo the group that pays $110 is smaller and full of hands that beat you, and the group that pays $40 is nearly everybody.",
                },
                shift:
                  "Your hand didn't move and neither did the person. Two groups swapped piles, and the size followed them down.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Back to the [5h]. The big blind is now the station with the third-pair habit.",
                table: { spot: aceQueenStation },
                question: {
                  id: "station",
                  kind: "act",
                  think: "choose",
                  concepts: ["inelastic", "station"],
                  prompt: "Check to you.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      to: 40,
                      verdict: "wrong",
                      why: "At the start this at least kept the small pairs. Here they were staying anyway, so it's just a discount.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.35,
                      verdict: "best",
                      why: "Called by everything from before, plus the jacks and nines.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They won't bet it for you. That's the one thing they don't do.",
                    },
                  ],
                  explain:
                    "Same bet as against the rec. But there it was a trade: you gave up the middle pile to charge the top one. Here you give up nothing, so if you want to push it further, to $125 or even $160, go ahead.",
                },
                shift:
                  "The size didn't move. The reason did: from “worth losing the jacks” to “the jacks come too”.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "Same board, and the rec now has a history: an hour ago they just called with a set on a board like this, then raised a small turn bet.",
                table: { spot: aceQueenTrapper },
                question: {
                  id: "trapper",
                  kind: "act",
                  think: "choose",
                  concepts: ["elastic", "capped", "slowplay"],
                  prompt: "They check.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      to: 40,
                      verdict: "best",
                      why: "Worse hands call, and the monsters raise. You fold to that and it cost $40.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.35,
                      verdict: "wrong",
                      why: "The sets and two pairs you'd ruled out are back, and they'd just call this. You find out on the river, for a lot more.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Keeps it small and gives a {free-card} to a pile of draws. A cautious version of the right idea.",
                    },
                  ],
                  explain:
                    "The $110 rested on one claim: their big hands raised the flop, so they don't have any. This person doesn't raise them. Take the claim away and the pile that calls $110 has sets, two pair and K-T in it.\n\nThey do raise small bets, though. That's useful to you. A small bet gets paid by all the same worse hands and lets the monsters introduce themselves.",
                },
                shift:
                  "The board, the draws and your hand are all the same. What went was “they're capped”, and the big bet was standing on it.",
              },
              {
                id: "shorter",
                changes: "depth",
                from: "start",
                say: "The first rec again, no history. You both sat down with $500 instead of $1,000.",
                table: { spot: aceQueenShorter },
                question: {
                  id: "shorter",
                  kind: "act",
                  think: "choose",
                  concepts: ["inelastic", "spr"],
                  prompt: "$82 in the middle, $460 behind.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      to: 40,
                      verdict: "fine",
                      why: "Same as before: called by lots, light on the ones who'd pay.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.35,
                      verdict: "best",
                      why: "Same piles, same price. It also leaves a pot-sized river, which suits you fine on a blank.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$460 into $82 is a price even a flush draw reads. You'd get called by the few hands that beat you.",
                    },
                  ],
                  explain:
                    "Half the money gone from the table and nothing to change on this street. The piles came from what they hold and how they feel about $110, and neither knows how many chips are behind. It matters next street, when a big river bet would be all of it.",
                },
                shift:
                  "Nothing moved on this street. A different stack looks like a different hand, and here it isn't one yet.",
              },
            ],
            lesson:
              "The card moved two groups. The station emptied the middle. The trapper refilled the top. The stack changed nothing you needed tonight. Each time the same sort, and then the size was easy.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Sizing by how you feel",
          text: "$110 when you're proud of your hand, $40 when you're nervous. They can't see your hand. They can only see the bet, and sevens doesn't care that you have a good kicker.",
        },
      ],
    },
  ],
  takeaways: [
    "Two real prices, three piles: calls both, folds to both, changes its mind.",
    "Your bet size is only talking to the hands in the middle. If there aren't any, charge the callers the most they'll stand.",
    "No middle and you need a fold? Betting more won't buy one. Go small if plenty fold anyway, otherwise check.",
    "Sort again on every street. The same draw calls anything on a blank, gets fussy when the board pairs and folds when it misses.",
  ],
  drills: [
    {
      id: "piles-king-high",
      table: { spot: aceKingEight },
      tags: tag(1, "turn", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "piles",
          kind: "sort",
          think: "predict",
          concepts: ["elastic", "inelastic"],
          prompt: "$45 in the middle. You might bet $20, you might bet $55. Three piles.",
          buckets: [
            { id: "both", label: "Calls both" },
            { id: "changes", label: "Changes its mind" },
            { id: "neither", label: "Folds to both" },
          ],
          items: [
            { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "both" },
            {
              id: "hearts",
              label: "Two hearts",
              hands:
                "AhQh, AhJh, AhTh, Ah7h, Ah6h, Ah5h, Ah4h, Ah2h, QhJh, QhTh, JhTh, Th9h, 9h7h, 7h6h, 6h5h",
              in: "both",
              why: "One card to come and a blank on the turn.",
            },
            { id: "eights", label: "A-8, 9-8, 8-7 suited", hands: "A8s, 98s, 87s", in: "changes" },
            {
              id: "tens",
              label: "T-T and 9-9",
              hands: "TT, 99",
              in: "changes",
              why: "Under the king and hoping. $20 of hope.",
            },
            { id: "ace-queen", label: "A-Q offsuit", hands: "AQo", in: "neither" },
          ],
          explain:
            "39 call either, 20 are listening, 9 are gone. The stubborn pile is about twice the middle one and you beat almost all of it, so this is a $55 turn.",
        },
        {
          id: "then-bet",
          kind: "act",
          think: "choose",
          concepts: ["inelastic", "value-target"],
          prompt: "So?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Kings and hearts are both ready to pay.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.45,
              verdict: "fine",
              why: "Keeps the eights and tens, at the cost of undercharging everyone else.",
            },
            {
              id: "big",
              act: "bet",
              to: 55,
              verdict: "best",
              why: "Kings and hearts pay it now. The hearts won't on a blank river.",
            },
          ],
          explain:
            "You're giving up 20 hands' worth of $20 to get an extra $35 from 39 others. That's a good trade.",
        },
      ],
    },
    {
      id: "piles-river",
      table: { spot: queensRiver },
      tags: tag(1, "river", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "piles",
          kind: "sort",
          think: "predict",
          concepts: ["elastic", "inelastic"],
          prompt: "River. $95 out there. You're thinking of $35 or $90.",
          buckets: [
            { id: "both", label: "Calls both" },
            { id: "changes", label: "Changes its mind" },
            { id: "neither", label: "Folds to both" },
          ],
          items: [
            { id: "tens", label: "A-T and K-T", hands: "ATs, ATo, KTs", in: "both" },
            { id: "nines", label: "A-9 and K-9 suited", hands: "A9s, K9s", in: "changes" },
            { id: "eights", label: "8-8 and 7-7", hands: "88, 77", in: "changes" },
            {
              id: "straight",
              label: "8-7 suited",
              hands: "87s",
              in: "both",
              why: "The nine made it a straight. It'd call $35 politely, then raise.",
            },
            {
              id: "missed",
              label: "Q-J and K-J",
              hands: "QJ, KJ",
              in: "neither",
              why: "They had a straight draw a minute ago. Now they have no pair and a phone.",
            },
          ],
          explain:
            "Rivers have a proper “folds to both” pile, because draws that missed have nothing to think about. On the turn those same hands would have called.",
        },
      ],
    },
    {
      id: "whale-aces",
      table: { spot: acesWhale },
      tags: tag(1, "turn", "out", "single", "normal", "whale"),
      questions: [
        {
          id: "which-pile",
          kind: "choice",
          think: "predict",
          concepts: ["inelastic", "whale"],
          prompt: "$63 in the middle. How much of their range is listening to your number?",
          options: [
            {
              id: "most",
              label: "Most of it: they have a lot of weak pairs",
              verdict: "wrong",
              why: "Weak, yes. Weak and willing.",
            },
            {
              id: "some",
              label: "The draws, since the turn was a blank",
              verdict: "wrong",
              why: "Draws with a card to come are about the last thing this person folds.",
            },
            {
              id: "hardly",
              label: "Hardly any, short of their whole stack",
              verdict: "best",
              why: "They've called it all off with a six. $30 and $70 are the same bet to them.",
            },
          ],
          explain:
            "A whale has loads of bad hands and very few hands that fold. Weak and {elastic} aren't the same word.",
        },
        {
          id: "bet",
          kind: "size",
          think: "choose",
          concepts: ["inelastic", "value-bet"],
          prompt: "How much?",
          from: 0.25,
          to: 2,
          bands: [
            { upTo: 0.65, verdict: "wrong", why: "Called, and so would twice as much have been." },
            { upTo: 0.95, verdict: "fine", why: "Good. There's more there." },
            {
              upTo: 1.6,
              verdict: "best",
              why: "They pay it with a jack, an eight, a four and a feeling.",
            },
            {
              upTo: 2,
              verdict: "fine",
              why: "Probably still called, though you're close to their whole stack, which is the one number they do notice.",
            },
          ],
          explain:
            "With nobody in the middle, the only question is where the callers stop. For this one it's somewhere north of the pot. $170 behind means a pot-sized bet now leaves about half a pot for the river.",
        },
      ],
    },
    {
      id: "draw-three-streets",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "draw",
          kind: "sort",
          think: "predict",
          concepts: ["elastic", "inelastic", "paired-board"],
          prompt:
            "A rec has [Th 9h]. The flop was [Kh 7h 2c] and they called. Now you're choosing between half pot and a pot-sized bet.",
          buckets: [
            { id: "both", label: "Calls both" },
            { id: "changes", label: "Changes its mind" },
            { id: "neither", label: "Folds to both" },
          ],
          items: [
            { id: "blank", label: "Turn [3s]", in: "both" },
            {
              id: "pair",
              label: "Turn [Kd]",
              in: "changes",
              why: "The board paired. “What if they already have it?”",
            },
            {
              id: "eight",
              label: "Turn [8s]",
              in: "both",
              why: "Flush draw and an open-ender. They're looking forward to it.",
            },
            { id: "bricks", label: "Turn [3s], river [4d]", in: "neither" },
            {
              id: "nine",
              label: "Turn [3s], river [9d]",
              in: "changes",
              why: "Second pair on the river. A small bet gets a sigh and a call.",
            },
          ],
          explain:
            "It's one hand all the way through and it lands in every pile. When you catch yourself saying “they have a draw, so…”, finish the sentence with the street and the card.",
        },
      ],
    },
    {
      id: "full-house-piles",
      table: { spot: foursFullTurn },
      tags: tag(3, "turn", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "who-moves",
          kind: "pick",
          think: "predict",
          concepts: ["elastic", "slowplay"],
          prompt: "Which of these do something different for $35 than for $125?",
          options: [
            {
              id: "nines",
              label: "[Td 9d]",
              right: true,
              why: "Raises the small one, usually just calls the big one.",
            },
            {
              id: "spades",
              label: "[As 5s]",
              right: true,
              why: "Calls $35. With the board paired, $125 looks like a bad idea to them.",
            },
            {
              id: "king",
              label: "[Kd Qc]",
              right: false,
              why: "Top pair on the turn. Calls either.",
            },
            {
              id: "ace-ten",
              label: "[Ac Tc]",
              right: false,
              why: "Gone for either price.",
            },
            {
              id: "eights",
              label: "[8h 8d]",
              right: true,
              why: "$35, one last time. Not $125.",
            },
          ],
          explain:
            "Three of the five are listening, from three different parts of the range: a monster, a draw and a small pair. All three do what you want for the small bet.",
        },
      ],
    },
    {
      id: "no-pile-no-bluff",
      table: { spot: missedSpades },
      tags: tag(1, "river", "in", "single", "normal", "station"),
      questions: [
        {
          id: "six-high",
          kind: "act",
          think: "choose",
          concepts: ["inelastic", "fold-equity", "station"],
          prompt: "Six-high. They check. $45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You lose the pot. You don't lose the pot and $60.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.45,
              verdict: "wrong",
              why: "A missed straight draw folds. Anything with a pair doesn't, and they've usually got a pair.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.4,
              verdict: "wrong",
              why: "Bigger is how you fold hands that are listening. A nine here isn't, and nor is a three.",
            },
          ],
          explain:
            "They had to see it with bottom pair. So any three, any eight, any nine is “calls both”, and the pile you needed is empty. Against someone whose nines fold to $60, this is a bet. Say who that is before you make it.",
        },
      ],
    },
    {
      id: "elastic-or-not",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "which",
          kind: "sort",
          think: "predict",
          concepts: ["elastic", "inelastic"],
          prompt: "Half pot against a pot-sized bet. Is this hand listening?",
          buckets: [
            { id: "yes", label: "Elastic: price matters" },
            { id: "no", label: "Inelastic: answer's fixed" },
          ],
          items: [
            {
              id: "nit-jacks",
              label: "A nit with [Jc Jd] on [Qh 7s 4c]",
              in: "yes",
              why: "Half pot's a maybe. A full pot is a fold and a story.",
            },
            {
              id: "station-jacks",
              label: "A station with [Jc Jd] on [Qh 7s 4c]",
              in: "no",
              why: "Same cards, other person.",
            },
            { id: "rec-combo", label: "A rec with [Jh Th] on [Qh 9h 3c]", in: "no" },
            {
              id: "rec-top",
              label: "A rec with [Kc Qc] on a river, $600 deep, [Qh 9h 3c 5s 2d]",
              in: "yes",
              why: "By the river one pair starts counting.",
            },
            {
              id: "anyone-air",
              label: "Anybody with [Ac Jd] on [9h 6s 6c]",
              in: "no",
              why: "Nothing's a fixed answer too. It's no.",
            },
            {
              id: "rec-sevens",
              label: "A rec with [7c 7d] on [Kh 9s 2c]",
              in: "yes",
            },
          ],
          explain:
            "Three things set it: the hand, the street and the person. Change any one and look again.",
        },
      ],
    },
    {
      id: "kq-whole-hand",
      tags: tag(3, "flop", "in", "single", "normal", "rec"),
      questions: [],
      whatIf: {
        id: "kq",
        title: "King-queen, street by street",
        start: {
          table: { spot: kingQueenFlop, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            kind: "choice",
            think: "predict",
            concepts: ["elastic", "wet"],
            prompt:
              "$21 in the middle, wet flop, they check. You might bet $10 or $20. Who's listening?",
            options: [
              {
                id: "tens-pairs",
                label: "Pairs without a draw: 9-9, 8-8, A-4",
                verdict: "best",
                why: "$10 is easy. $20 with 8-8 on this board isn't.",
              },
              {
                id: "hearts",
                label: "Two hearts",
                verdict: "wrong",
                why: "Two cards to come and a flush in mind. They're in for either.",
              },
              {
                id: "queens",
                label: "Q-J and Q-9",
                verdict: "wrong",
                why: "Top pair on the flop. In for either.",
              },
            ],
            explain:
              "The draws and queens don't care, and on this board there are a lot of them. That points to the bigger side: $15 to $20.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "last",
            say: "You bet $15 and got called. The turn is the [3c]. $51 in the middle.",
            table: { spot: kingQueenFlop, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              kind: "act",
              think: "choose",
              concepts: ["inelastic", "barrel"],
              prompt: "They check again.",
              options: [
                {
                  id: "small",
                  act: "bet",
                  size: 0.35,
                  verdict: "wrong",
                  why: "The small pairs stay, but the hearts and straight draws get a bargain on the last street they'll pay.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 0.9,
                  verdict: "best",
                  why: "Queens, hearts and K-J, J-9, A-J with their straight draws are all still in, and still not counting.",
                },
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "A free card to every draw in the deck.",
                },
              ],
              explain:
                "A blank after a wet flop call is the best turn there is for a big bet: lots of hands that can't fold, and half of them won't pay again.",
            },
            shift:
              "The listening pile shrank: your flop bet already sent some of it home. What's left is more stubborn, so the price went up.",
          },
          {
            id: "paired-turn",
            changes: "board",
            from: "last",
            say: "Wind it back. The turn is the [4d] instead, pairing the board.",
            table: { spot: kingQueenPaired, at: { street: "turn", acts: 1 } },
            question: {
              id: "paired",
              kind: "act",
              think: "choose",
              concepts: ["elastic", "paired-board"],
              prompt: "Check to you.",
              options: [
                {
                  id: "small",
                  act: "bet",
                  size: 0.45,
                  verdict: "best",
                  why: "Queens pay, tens pay, and the hearts can talk themselves into it.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 0.9,
                  verdict: "fine",
                  why: "Queens still pay. The draws wobble, so you get fewer callers and slightly better ones.",
                },
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "The four scares them more than it hurts you. Few people called the flop with one.",
                },
              ],
              explain:
                "It's the draws that moved, from “any price” to “depends”. You're nearly as far ahead as before, so you still bet. You just want them in it.",
            },
            shift:
              "Whether to bet didn't change. The draws got fussier, so the price that keeps them came down.",
          },
          {
            id: "river",
            changes: "action",
            from: "start",
            say: "The first turn again, the [3c]. You bet $45, they called, and the river is the [6d]. Every draw missed. $141 in the middle.",
            table: { spot: kingQueenFlop },
            question: {
              id: "river",
              kind: "choice",
              think: "predict",
              concepts: ["elastic", "value-target"],
              prompt: "They check. Who can still pay you?",
              options: [
                {
                  id: "one-pair",
                  label: "Worse queens, and a ten if the price is kind",
                  verdict: "best",
                  why: "That's the list. The queens go to maybe $80 or $90, the tens to about half that.",
                },
                {
                  id: "draws",
                  label: "The hearts, since they've put $70 in already",
                  verdict: "wrong",
                  why: "With what? Ace-high, at best. What they've put in doesn't make a pair.",
                },
                {
                  id: "nobody",
                  label: "Nobody worse: they'd have to have me beat by now",
                  verdict: "wrong",
                  why: "Sets and two pair raised a flop this wet. Q-J has been calling all along and it's still there.",
                },
              ],
              explain:
                "On the turn the big pile was draws. Now that pile is “folds to both”, and the people left with something have one pair on a river, which listens. So your river bet is aimed at Q-J and it's smaller, compared to the pot, than your turn bet was.",
            },
            shift:
              "Your hand's the same as it was on the flop. The sort has come out different on every street.",
          },
        ],
        lesson:
          "Flop: a few listeners. Blank turn: hardly any, so bet big. Paired turn: the draws start listening. River: the draws have gone and one pair is listening. Sort on every street.",
      },
    },
    {
      id: "explain-the-size",
      table: { spot: aceQueenWet },
      tags: tag(2, "turn", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "say-it",
          kind: "say",
          think: "choose",
          concepts: ["elastic", "inelastic", "value-target"],
          prompt:
            "A friend was watching and asks why you bet $110 here and not $55. Tell them, in two or three sentences.",
          model:
            "Everything that calls $55 also calls $110: queens, diamonds, jack-ten. The pairs I'd be trying to keep with a smaller bet have mostly gone by $55 anyway. And half of the people calling are drawing, so they pay now or never.",
          points: [
            "You named real hands that call both sizes",
            "You said what $55 loses, or fails to keep",
            "You mentioned that the draws stop paying after the river",
            "You didn't say “because I had top pair”",
          ],
          explain:
            "If the reason starts with their hands, it's a sizing decision. If it starts with yours, it's a mood.",
        },
      ],
    },
  ],
};

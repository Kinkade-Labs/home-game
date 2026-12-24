import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ask, best, drill, FLOP, key, move, no, tags, text, trap, wrong, yes } from "./kit";

/** Red aces on three diamonds, and not the diamond. */
const aces: Spot = {
  id: "boards.aa-three-diamonds",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ah Ac",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Qd Jd 2d", acts: "BB check, BTN bet 20, BB raise 80" },
  },
};
const acesWithDiamond = vary(aces, { id: "boards.aa-ace-of-diamonds", cards: "Ah Ad" });
const acesCalled = vary(aces, {
  id: "boards.aa-three-diamonds-called",
  line: {
    flop: { cards: "Qd Jd 2d", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "6c", acts: "BB check" },
  },
});
const setOnThree: Spot = {
  id: "boards.44-three-hearts",
  stack: 300,
  hero: "BTN",
  cards: "4c 4s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8h 4h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB bet 30" },
  },
};
const smallFlush: Spot = {
  id: "boards.76-three-clubs",
  stack: 300,
  hero: "CO",
  cards: "7c 6c",
  villains: { BB: { type: "rec" } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Kc 9c 3c", acts: "BB check" } },
};
const oneSpade: Spot = {
  id: "boards.kk-three-spades",
  stack: 300,
  hero: "HJ",
  cards: "Kd Kh",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ts 6s 3s", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "8s", acts: "BB check" },
  },
};
const middling: Spot = {
  id: "boards.tt-876",
  players: 9,
  blinds: [2, 5],
  stack: 800,
  hero: "UTG",
  cards: "Tc Ts",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "UTG raise 20, BB call",
    flop: { cards: "8h 7d 6c", acts: "BB check, UTG bet 25, BB raise 95" },
  },
};
const flushHand: Spot = {
  id: "boards.a9-hearts-hand",
  stack: 300,
  hero: "BTN",
  cards: "Ah 9h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7h 3h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "Kc", acts: "BB check" },
  },
};
const bluffMonotone: Spot = {
  id: "boards.monotone-river-jam",
  blinds: [2, 5],
  stack: 600,
  hero: "BB",
  cards: "As Qd",
  villains: { CO: { type: "rec", notes: "Turned over a flush the last time they bet this big." } },
  line: {
    pre: "CO raise 20, BB call",
    flop: { cards: "Qs 8s 5s", acts: "BB check, CO bet 25, BB call" },
    turn: { card: "2d", acts: "BB check, CO bet 70, BB call" },
    river: { card: "Jc", acts: "BB check, CO bet 240" },
  },
};

const REC_HERE =
  "22-JJ, A2s+, K2s+, Q5s+, J6s+, T6s+, 95s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K8o+, Q8o+, J8o+, T8o+, 98o";

export const oneSuitAndStraights: Lesson = {
  id: "boards.one-suit-and-straights",
  title: "Three of a suit, three in a row",
  asks: "Half the deck changes the winner. How do I play this?",
  summary: "Split them into made, one card short, and nothing, and notice who's in a hurry.",
  teaches: ["blocker"],
  steps: [
    {
      id: "have-they-got-it",
      title: "Everybody's got it",
      table: { spot: aces, at: FLOP },
      blocks: [
        text(
          "Red aces would be lovely here, if one of them were the right red. You have [Ah Ac] and the flop is three diamonds.\n\nIt feels as if they must have a flush. Put a number on the feeling.",
        ),
        ask({
          id: "flush-already",
          think: "read",
          concepts: ["monotone", "combo"],
          kind: "number",
          prompt:
            "A loose player called your raise. Before anyone bets, how often do they already have two diamonds?",
          hint: "Any two random cards would be about 1 time in 26. This person likes suited cards.",
          answer: 8,
          within: 4,
          unit: "%",
          explain:
            "36 {combo|combos} out of 447: 8%, or 1 time in 12. Even for somebody who can't fold suited cards. *One* diamond is another matter. That's 129 combos, nearly 3 in 10. So “they've got it” is usually “they've got a piece of it”.",
        }),
      ],
    },
    {
      id: "three-piles",
      title: "Made, short, or nothing",
      table: { spot: aces, at: FLOP },
      blocks: [
        text(
          "On these flops one big split does most of the work: who's already there, who's one card short, and who has neither. Everything they do from here makes sense once you know which pile you're talking to.",
        ),
        ask({
          id: "sort-diamonds",
          think: "read",
          concepts: ["monotone", "range"],
          kind: "sort",
          prompt: "Put each of these in its pile on [Qd Jd 2d].",
          buckets: [
            { id: "made", label: "Already there" },
            { id: "short", label: "One diamond" },
            { id: "none", label: "No diamond" },
          ],
          items: [
            {
              id: "small",
              label: "[9d 8d], [7d 6d], [6d 5d]",
              in: "made",
            },
            { id: "big", label: "[Ad 7d], [Ad 4d]", in: "made" },
            { id: "bare", label: "[Ad Tc], [Kd 9s]", in: "short" },
            {
              id: "pair-d",
              label: "[Qs Td], [Jc 9d]",
              in: "short",
              why: "A pair and a diamond. These call a lot.",
            },
            { id: "queen", label: "[Qs Tc], [Qh 9h]", in: "none" },
            { id: "nines", label: "[9s 9c], [8h 8c]", in: "none" },
          ],
          explain:
            "The first pile is small and won't fold. The second is big, and calls once to see a card. The third is the biggest, and most of it would like to go home. Queen-ten with no diamond is top pair, and it still hates this.",
        }),
      ],
    },
    {
      id: "who-hurries-now",
      title: "The small ones shout",
      blocks: [
        text(
          "Now give a normal live player a flush, and ask the question from the first lesson: is this hand in a hurry?",
        ),
        {
          kind: "compare",
          head: ["They have", "What a fourth diamond does", "So they"],
          rows: [
            ["[7d 6d]", "Beats them, or kills the action", "Bet, raise, get it over with"],
            ["[Kd 9d]", "Only the ace is a worry", "Raise mostly, some wait"],
            ["[Ad 7d]", "Nothing", "Call, look bored"],
            ["A set", "Costs them the pot, usually", "Raise now, or freeze"],
          ],
        },
        ask({
          id: "read-the-raise",
          think: "read",
          concepts: ["monotone", "check-raise"],
          kind: "choice",
          prompt: "You bet $20 into $42 and a {rec} makes it $80. What's under there?",
          options: [
            best(
              "made",
              "A made flush, usually not the best one, or a set",
              "Happy now, and afraid of the next card.",
            ),
            wrong(
              "nuts",
              "The ace-high flush",
              "It has no reason to raise. That one's in the calling pile.",
            ),
            wrong(
              "bluff",
              "The bare ace of diamonds, bluffing",
              "It's the natural bluff on this board. Most recs hold it and call.",
            ),
          ],
          explain:
            "So on three of a suit you read it upside down. A raise is strong and rarely the very best. A quiet call can be anything from second pair with a diamond to the hand you should be most afraid of.",
        }),
      ],
    },
    {
      id: "red-aces",
      title: "What do the aces do?",
      table: { spot: aces },
      blocks: [
        ask({
          id: "aces-raised",
          think: "choose",
          concepts: ["monotone", "pot-odds"],
          kind: "act",
          prompt: "$60 more to win $142. You have no diamond.",
          options: [
            move(
              "fold",
              "fold",
              "best",
              "Against flushes, sets and queen-jack you win about 1 time in 9. You need 30%.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "You're behind, any diamond makes it worse, and there are two more bets to come.",
            ),
            move(
              "shove",
              "allin",
              "wrong",
              "One pair, $900, three diamonds. Which part of that sounded good?",
            ),
          ],
          explain:
            "Put ace-of-diamonds bluffs and frightened king-queens in their {range} too, eight {combo|combos} of them, and you get to about 20%. Still not close. Against someone who raises any flop to see if you mean it, call. This is a rec who had an easier option and didn't take it.",
        }),
        trap(
          "“But I've got aces”",
          "You've got one pair with no way to improve that matters. On this flop [9d 8d] is a favourite over you and [Ad Kc] isn't far behind. It was a great hand two minutes ago. The board gets a vote.",
        ),
      ],
    },
    {
      id: "good-hand-now",
      title: "When you're the one with it",
      blocks: [
        text(
          "Say you've got the set, or the flush. Bet, and bet now. A fourth card of the suit either beats you or shuts everybody up. Both cost you money, and it comes about one turn in five.\n\nHow much depends on who you're after. A **small** bet gets called by all those one-diamond hands and by queens that can't quite let go. A **very big** one works when they've got something they won't fold and nothing better, the lower flushes in front of your nut flush. The one in the middle folds the one-diamond hands and still only gets a call from the flushes.",
        ),
        ask({
          id: "seven-six-bets",
          think: "choose",
          concepts: ["monotone", "value-bet"],
          kind: "act",
          prompt:
            "$1/$2. You raised [7c 6c], the flop came all clubs, and the rec checks. $21 in the middle.",
          options: [
            move(
              "check",
              "check",
              "wrong",
              "A fourth club comes 1 time in 6, and then your seven-high flush only beats bluffs.",
            ),
            move("small", "bet", "best", "Kings, nines and every lone club call this.", 0.4),
            move(
              "big",
              "bet",
              "fine",
              "Protects you, and the lone clubs start folding. Those were your customers.",
              1,
            ),
          ],
          explain:
            "You're ahead of nearly everything and you won't enjoy waiting. A small bet keeps the drawing hands in at a bad price for them. If they raise big, remember what raises: flushes, and yours isn't one of the good ones.",
        }),
      ],
      table: { spot: smallFlush },
    },
    {
      id: "three-in-a-row",
      title: "Three in a row",
      table: { spot: middling, at: FLOP },
      blocks: [
        text(
          "Eight-seven-six is the same story with straights. Already there: ten-nine, nine-five and five-four. One card short: every nine, ten and five in their hand, and that's a lot of hands. Nearly half of what a loose player calls with has a draw here.\n\nThe new bit is *whose* it is. You raised from the first seat, so you've got ten-nine suited and that's all: 4 straights in your whole range. They have 24. From the button you'd have about as many as they do.",
        ),
        {
          kind: "range",
          title: "The loose caller on eight-seven-six",
          board: "8h 7d 6c",
          layers: [
            { label: "Everything else", range: REC_HERE, tone: "air" },
            {
              label: "One card short, or a pair and a draw",
              range:
                "A9, K9, Q9, J9, A5s, A5o, K5s, Q5s, 75s, 65s, 98, 97s, 96s, 85s, JT, KT, QT, AT, T8, T7s, T6s, 99, TT, 55",
              tone: "draw",
            },
            { label: "Sets, two pair", range: "88, 77, 66, 87s, 86s, 76s", tone: "accent" },
            { label: "Straights", range: "T9, 95s, 54s", tone: "value" },
          ],
          note: "Roughly painted. On three of a suit you'd be counting suits; here you count ranks.",
        },
        text(
          "So with tens you're winning now, against a range that's mostly one card from beating you. It's worth a bet. It isn't worth a stack.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Swap one ace",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "aces-run",
            title: "Aces on three diamonds",
            start: {
              table: { spot: aces },
              question: {
                id: "start",
                think: "predict",
                concepts: ["monotone", "out"],
                kind: "choice",
                prompt:
                  "[Ah Ac], and a rec has raised you to $80. If they have a small flush, what saves you?",
                options: [
                  best(
                    "nothing",
                    "Next to nothing: I'd need a full house",
                    "Two cards, both perfect. It comes in about 1 time in 35.",
                  ),
                  wrong("ace", "Another ace", "Three aces lose to a flush."),
                  wrong(
                    "diamond",
                    "A fourth diamond",
                    "You don't have one. They'd have a better flush, and you'd have a pair.",
                  ),
                ],
                explain:
                  "Behind, with nowhere to go. That's the hand you folded a few screens ago.",
              },
            },
            twists: [
              {
                id: "the-diamond",
                changes: "cards",
                from: "start",
                say: "You have [Ah Ad]. One of your aces is the diamond.",
                table: { spot: acesWithDiamond },
                question: {
                  id: "with-diamond",
                  think: "choose",
                  concepts: ["blocker", "flush-draw"],
                  kind: "act",
                  prompt: "Same raise: $60 more to win $142.",
                  options: [
                    move(
                      "fold",
                      "fold",
                      "fine",
                      "Not a crime against somebody this honest. You're giving up a real chance, though.",
                    ),
                    move(
                      "call",
                      "call",
                      "best",
                      "Seven or more diamonds make you the best flush, and you win about 37% against flushes, sets and two pair. You need 30%.",
                    ),
                    move("shove", "allin", "wrong", "You're still behind everything that calls."),
                  ],
                  explain:
                    "The diamond gives you outs to the nuts. It also takes away the hand they'd most naturally be bluffing with, since you're holding it. So call for your *outs*. Don't call because “now they can't have it”.",
                },
                shift:
                  "Their range got a touch stronger, because their bluffs lost a card. Your hand got a lot stronger, because it can still win. Two effects from one card, pulling opposite ways, and the outs win.",
              },
              {
                id: "just-called",
                changes: "action",
                from: "start",
                say: "Back to no diamond. This time they just call your $20. The turn is the [6c] and they check.",
                table: { spot: acesCalled },
                question: {
                  id: "just-called",
                  think: "read",
                  concepts: ["monotone", "capped"],
                  kind: "choice",
                  prompt: "What does a call look like on this board?",
                  options: [
                    best(
                      "ends",
                      "Queens and lone diamonds, plus the odd nut flush",
                      "The small flushes mostly raised. The biggest one waited.",
                    ),
                    wrong(
                      "safe",
                      "No flushes at all, they'd have raised",
                      "The small ones would. The nut flush is happy where it is.",
                    ),
                    wrong(
                      "flush",
                      "Mostly flushes",
                      "There weren't many to begin with, and most of those raised.",
                    ),
                  ],
                  explain:
                    "So aces are good again, most of the time. A smallish bet for the queens and lone diamonds, and no big pot.",
                },
                shift:
                  "Same person, same flop. The raise showed you the made hands. The call leaves you a crowd of maybes with one shark in it.",
              },
            ],
            lesson:
              "What your card *adds to you* and what it *takes from them* are separate questions. Ask both, and give the first one more weight.",
          },
        },
        key(
          "The short version",
          "Three of a suit: raise means made, call means maybe. With no card of the suit, one pair is a small-pot hand.",
        ),
      ],
    },
  ],
  takeaways: [
    "They usually have a piece of it and not the thing itself.",
    "Small flushes raise. The biggest one calls quietly.",
    "One pair without the suit plays small pots.",
    "Got a big hand here? Bet it before a fourth one lands.",
  ],
  drills: [
    drill(
      "which-flush-raises",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sort-flushes",
        think: "predict",
        concepts: ["monotone", "dynamic"],
        kind: "sort",
        prompt: "[Js 8s 4s]. A normal live player faces a bet. Raise or call?",
        buckets: [
          { id: "raise", label: "Raises, usually" },
          { id: "call", label: "Just calls" },
        ],
        items: [
          { id: "65", label: "[6s 5s]", in: "raise" },
          { id: "a9", label: "[As 9s]", in: "call" },
          { id: "88", label: "[8d 8c]", in: "raise" },
          { id: "ask", label: "[As Kd]", in: "call" },
          { id: "97", label: "[9s 7s]", in: "raise" },
          { id: "jt", label: "[Jd Ts]", in: "call" },
        ],
        explain:
          "Good and nervous raises. Best and drawing both call. That's why the call is the harder one to read.",
      },
    ),
    drill(
      "one-spade-or-two",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "piece-of-it",
        think: "read",
        concepts: ["monotone"],
        kind: "choice",
        prompt:
          "Three of one suit on the flop. Deal two random cards from the rest of the deck. How often do they fit?",
        options: [
          best(
            "one",
            "One of the suit, about 1 in 3. Two of them, 1 in 26",
            "Pieces are common. Flushes aren't.",
          ),
          wrong(
            "even",
            "One or two of the suit, about equally often",
            "It takes two lucky cards rather than one, so it's far rarer.",
          ),
          wrong(
            "most",
            "At least one of the suit, most of the time",
            "Over six in ten have none at all.",
          ),
        ],
        explain:
          "Real players hold suited cards more often than random, so nudge both numbers up. The gap between them stays huge.",
      },
    ),
    drill(
      "set-and-a-fourth",
      { spot: setOnThree },
      tags(3, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "fourth-heart",
        think: "read",
        concepts: ["scare-card", "donk-bet"],
        kind: "choice",
        prompt:
          "You bet your set of fours on three hearts and got called. A fourth heart comes, and now they bet. What changed most?",
        options: [
          best(
            "lone",
            "All those one-card draws just became flushes",
            "That was the biggest group that called you.",
          ),
          wrong(
            "nothing",
            "Nothing: they had it or they didn't",
            "They mostly *didn't*. They had one heart, and that's now enough.",
          ),
          wrong(
            "bluff",
            "They're more likely to be bluffing, it's so scary",
            "Some people see it that way. A rec who's just hit a flush sees it as a good day.",
          ),
        ],
        explain:
          "It's why you bet the flop. A set on three hearts has one good street, sometimes two.",
      },
      {
        id: "set-vs-bet",
        think: "choose",
        concepts: ["pot-odds", "out"],
        kind: "act",
        prompt: "$30 to win $81. Ten cards fill you up or better.",
        options: [
          move(
            "fold",
            "fold",
            "fine",
            "Close. You're giving up about a 22% shot at a price that wants 27%, plus whatever they'd pay you.",
          ),
          move(
            "call",
            "call",
            "best",
            "You need 27% and you've got about 22% when you're behind, more if they're not always there. And a full house gets paid by a flush.",
          ),
          move("raise", "raise", "wrong", "Flushes don't fold. Neither would you.", 1),
        ],
        explain:
          "Call to hit, not because you think you're ahead. If the river doesn't pair the board and they bet again, let it go.",
      },
    ),
    drill("kings-and-a-nit", { spot: oneSpade }, tags(1, "turn", "in", "nit", { depth: "deep" }), {
      id: "four-spades",
      think: "choose",
      concepts: ["monotone", "showdown-value"],
      kind: "act",
      prompt:
        "Kings, no spade, and there are four of them on the board. The nit checks. $45 in the middle.",
      options: [
        move(
          "check",
          "check",
          "best",
          "If they've got a spade you're beaten, and if they haven't they're not calling.",
        ),
        move(
          "small",
          "bet",
          "wrong",
          "A nit calls $15 here with a spade. Which one were you hoping for?",
          0.33,
        ),
        move("big", "bet", "wrong", "Everything that calls beats you.", 0.8),
      ],
      explain: "Nobody worse pays and nobody better leaves. See if the river's free as well.",
    }),
    drill(
      "tens-get-raised",
      { spot: middling },
      tags(2, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "what-raised",
        think: "read",
        concepts: ["nut-advantage", "check-raise"],
        kind: "pick",
        prompt: "Which of these would a rec raise you with on eight-seven-six?",
        options: [
          yes("t9", "[Th 9h]"),
          yes("87", "[8s 7s]"),
          yes("66", "[6s 6h]"),
          no("a8", "[Ad 8d]", "Top pair and a very worried face. Calls."),
          no("kq", "[Ks Qd]", "Gone."),
        ],
        explain:
          "Straights, two pair, sets, and now and then a pair with a big draw. On a board like this they don't wait.",
      },
      {
        id: "tens-act",
        think: "choose",
        concepts: ["pot-odds", "overpair"],
        kind: "act",
        prompt: "$70 more into $162. You have tens, so any nine gives you a straight.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "Behind what raises, and the nine you're hoping for helps anybody with a ten or a five. You need 30%.",
          ),
          move(
            "call",
            "call",
            "fine",
            "Playable against someone who raises pair-plus-draw. You'll hate most turns.",
          ),
          move("shove", "allin", "wrong", "Straights and sets say yes, thank you."),
        ],
        explain:
          "It's the first-seat problem. They have the straights, the small sets and the two pairs, and you have an overpair. One bet was plenty.",
      },
    ),
    drill(
      "good-card-for-what",
      undefined,
      { level: 2, street: "river" },
      {
        id: "bare-ace-use",
        think: "read",
        concepts: ["blocker", "bluff-catcher"],
        kind: "choice",
        prompt:
          "Three hearts on board, you hold the bare [Ah] and a pair, and somebody makes a huge river bet. What does your ace of hearts tell you?",
        options: [
          best(
            "both",
            "It rules out the best flush and the likeliest bluff",
            "It takes something off both sides. For a *call*, losing their bluffs hurts more.",
          ),
          wrong(
            "call",
            "They can't have the nuts, so I should call",
            "They can have a king-high flush and be very pleased with it.",
          ),
          wrong(
            "nothing",
            "Nothing, blockers don't matter live",
            "They matter a little, on rivers. It's just that this one mostly argues for folding.",
          ),
        ],
        explain: "The bare ace is a great card to bluff *with*, and an overrated one to call with.",
      },
    ),
    drill(
      "spade-in-hand",
      { spot: bluffMonotone },
      tags(3, "river", "out", "rec", { depth: "normal" }),
      {
        id: "who-bluffs-here",
        think: "read",
        concepts: ["blocker", "underbluff"],
        kind: "choice",
        prompt:
          "Top pair, ace of spades, and they've bet all three streets. Which hand would they be bluffing with?",
        options: [
          best(
            "mine",
            "A bare ace of the suit, mostly, and I've got it",
            "It's the card everybody bluffs with here. Which leaves you facing the rest.",
          ),
          wrong(
            "missed",
            "Missed straight draws",
            "Seven-six got nowhere. It's a few combos, and somebody would have to fire $240 with them.",
          ),
          wrong(
            "king",
            "King-high spade draws that missed",
            "One spade, three bets, $240? It happens at other tables.",
          ),
        ],
        explain: "You came for the bluffs and you're sitting on them.",
      },
      {
        id: "fold-top-pair",
        think: "choose",
        concepts: ["bluff-catcher", "pot-odds"],
        kind: "act",
        prompt: "$240 to win $472. The last time they bet this much, it was a flush.",
        options: [
          move("fold", "fold", "best", "You need 34% and you can't find the hands."),
          move(
            "call",
            "call",
            "wrong",
            "“But I block the nut flush” is how people end up paying the king-high one.",
          ),
          move("shove", "allin", "wrong", "It'd be a bluff into a person holding a flush."),
        ],
        explain:
          "It's a call against a maniac. You'd need to have seen this one fire with nothing.",
      },
    ),
    {
      id: "nut-flush-paid",
      tags: tags(2, "flop", "in", "rec", { depth: "deep" }),
      questions: [],
      whatIf: {
        id: "nut-flush",
        title: "The good one, from start to finish",
        start: {
          table: { spot: flushHand, at: FLOP },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["monotone", "value-bet"],
            kind: "act",
            prompt: "[Ah 9h] on three hearts. Nothing can catch you. The rec checks.",
            options: [
              move(
                "check",
                "check",
                "fine",
                "Safe enough. But lone hearts and kings would call you *now*, and a brick turn makes half of them quit.",
              ),
              move("small", "bet", "best", "Kings, sevens, one heart. Everybody's welcome.", 0.45),
              move("big", "bet", "wrong", "You're scaring off people who can't beat you.", 1.5),
            ],
            explain:
              "You aren't in a hurry. They are the ones with a reason to pay, and it's best while they still have a card to hope for.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "start",
            say: "They call $10. The turn's the [5s], and they check.",
            table: { spot: flushHand, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "brick"],
              kind: "act",
              prompt: "$41 in the middle.",
              options: [
                move(
                  "check",
                  "check",
                  "wrong",
                  "The lone hearts have one card to come. After that they pay nothing.",
                ),
                move("bet", "bet", "best", "King-x and the bigger hearts call again.", 0.75),
                move(
                  "tiny",
                  "bet",
                  "fine",
                  "It gets called, and leaves the river as your only real bet.",
                  0.25,
                ),
              ],
              explain: "Charge the draws while they're draws.",
            },
            shift:
              "Nothing changed for you, nothing could. For them it's the last time the heart in their hand is worth money.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "They call $30. The river pairs the king, and they check.",
            table: { spot: flushHand },
            question: {
              id: "river",
              think: "choose",
              concepts: ["paired-board", "value-bet"],
              kind: "act",
              prompt: "$101 in the middle. Your flush isn't the nuts any more. Does it matter?",
              options: [
                move(
                  "check",
                  "check",
                  "wrong",
                  "Because of a few full houses? King-ten just made trips and it's in love.",
                ),
                move(
                  "bet",
                  "bet",
                  "best",
                  "Trip kings can't fold, and smaller flushes won't.",
                  0.75,
                ),
                move(
                  "shove",
                  "allin",
                  "fine",
                  "Kings might still call it. It's $250 into $101, so you lose some of them.",
                ),
              ],
              explain:
                "The full houses are a handful of combos. The other kings all pay. If they raise, *then* it matters.",
            },
            shift:
              "The first card all hand that could hurt you, and it helped the people paying you far more often.",
          },
        ],
        lesson:
          "A hand that can't be caught isn't a reason to be slow. Bet for the ones who are chasing.",
      },
    },
    drill(
      "straights-by-seat",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "whose-straight",
        think: "read",
        concepts: ["nut-advantage", "position"],
        kind: "choice",
        prompt:
          "The flop is [9c 8d 7s]. In which hand should the raiser be *least* comfortable with an overpair?",
        options: [
          best(
            "early",
            "Raised in the first seat, a loose rec called in the big blind",
            "The raiser's straights are jack-ten and not much else. The caller has those plus ten-six and six-five.",
          ),
          wrong(
            "button",
            "Raised on the button, the same rec called",
            "Still not comfy, but the button has a pile of these straights too.",
          ),
          wrong(
            "nit",
            "Raised in the first seat, a nit called in the big blind",
            "A nit has pairs and big cards. The straights are mostly in nobody's hand.",
          ),
        ],
        explain: "Same board, same overpair. What makes you nervous is who called.",
      },
    ),
  ],
};

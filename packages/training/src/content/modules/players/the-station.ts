import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * Checked against the station bot: how often it calls each river size, and how often the caller is
 * worse. K-6 is ahead of about 6 in 10 callers at any size. K-J on Q-J-5-3 is too when the river
 * pairs the queen, and behind two callers in three when it doesn't.
 */
export const weakKing: Spot = {
  id: "players.station-king-six",
  stack: 300,
  hero: "BTN",
  cards: "Ks 6s",
  villains: {
    BB: {
      type: "station",
      tendencies: ["calls-any-size"],
      notes: "Called $85 on a river with a pair of fives an hour ago. Looked pleased.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9c 4d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "7s", acts: "BB check, BTN bet 38, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};

export const secondPair: Spot = {
  id: "players.station-king-jack",
  stack: 300,
  hero: "BTN",
  cards: "Kd Jd",
  villains: {
    BB: {
      type: "station",
      notes: "Called $85 on a river with a pair of fives an hour ago. No raises yet tonight.",
    },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Qc Jh 5s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "3d", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "Qd", acts: "BB check" },
  },
};
const secondPairBlank = vary(secondPair, {
  id: "players.station-king-jack-blank",
  line: { river: { card: "8c", acts: "BB check" } },
});
const missedOpenEnder = vary(secondPairBlank, {
  id: "players.station-missed",
  cards: "Kd Td",
});
const missedQuitter = vary(missedOpenEnder, {
  id: "players.quits-on-rivers",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Calls every flop and most turns. Has folded to a river bet three times, once showing second pair.",
    },
  },
});
const secondPairRaised = vary(secondPair, {
  id: "players.station-raises-turn",
  line: { turn: { card: "3d", acts: "BB check, BTN bet 40, BB raise 120" }, river: null },
});

const tenEight: Spot = {
  id: "players.station-ten-eight",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Td 8d",
  villains: { BB: { type: "station", notes: "Has called four rivers. Won one of them." } },
  line: {
    pre: "BTN raise 25, BB call",
    flop: { cards: "Qs 6s 5c", acts: "BB check, BTN check" },
    turn: { card: "Th", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Qd", acts: "BB check" },
  },
};
const tenEightNit = vary(tenEight, {
  id: "players.nit-ten-eight",
  villains: { BB: { type: "nit", notes: "Third hand they've played in two hours." } },
});

const flopSet: Spot = {
  id: "players.station-set",
  hero: "HJ",
  cards: "7c 7d",
  villains: { BB: { type: "station", notes: "Called a flop with ace-high ten minutes ago." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ks 7h 2d", acts: "BB check" },
  },
};

const stationLeads: Spot = {
  id: "players.station-bets-river",
  hero: "CO",
  cards: "Ad Jd",
  villains: {
    BB: { type: "station", notes: "Checks and calls. You can't remember them betting." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jc 8s 4h", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "2s", acts: "BB check, CO bet 35, BB call" },
    river: { card: "9d", acts: "BB bet 80" },
  },
};

export const THE_STATION: Lesson = {
  id: "players.the-station",
  title: "The one who won't fold",
  asks: "They call everything. How do I get paid properly?",
  summary: "Bet more hands, bet them bigger, stop bluffing, and get out when they raise.",
  teaches: ["station", "thin-value"],
  steps: [
    {
      id: "weak-king",
      title: "King-six, and a customer",
      table: { spot: weakKing },
      blocks: [
        {
          kind: "text",
          text: "Top pair, terrible kicker. You've bet the flop and the turn and got two cheerful calls. Now they check the river, and there's $127 in the middle.\n\nAgainst most people you'd check and hope. This person called $85 with a pair of *fives*.",
        },
        {
          kind: "question",
          question: {
            id: "k6-river",
            think: "choose",
            concepts: ["thin-value", "station", "inelastic"],
            kind: "act",
            prompt: "Checked to you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Nines, sevens, tens, eights… they all wanted to pay to see it, and you showed them for nothing.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Called happily. By the same hands that would have called three times as much.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Same callers, more money. You'll lose to a better king sometimes and you'll still be glad you bet.",
              },
            ],
            explain:
              "Count who calls. Better kings, yes. Also every nine, most sevens, tens and jacks, and eights that have been hoping since the flop. Against a player like this you're ahead roughly six times in ten when the call comes, whether you bet $42 or $127.",
          },
        },
      ],
    },
    {
      id: "same-callers",
      title: "The size is free money",
      table: { spot: weakKing },
      blocks: [
        {
          kind: "text",
          text: "Here's why you don't stay small to be safe. Say you play this river a hundred times, once betting half the pot and once betting the whole thing. The bigger bet loses a handful of callers, the weakest ones. The others don't look at the number until after they've said “call”.",
        },
        {
          kind: "math",
          title: "A hundred of these rivers",
          lines: [
            { say: "$64 gets called about 68 times. You win 42 of those, they win 26." },
            { say: "So you make", sum: "42 * 64 - 26 * 64", is: 1024, unit: "$" },
            { say: "$127 gets called about 63 times. You win 37, they win 26." },
            { say: "So you make", sum: "37 * 127 - 26 * 127", is: 1397, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Rough numbers, but look at the shape. You lost five callers and earned more. It's called an {inelastic} range everywhere else. Here it's just Tuesday.\n\nThis was a weak king. With ace-king the gap is enormous.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "At the table",
          text: "Before you bet half the pot into this person, ask who you're giving the discount to.",
        },
      ],
    },
    {
      id: "whole-plan",
      title: "Bring the right hands",
      blocks: [
        {
          kind: "text",
          text: "All of that starts before the flop. You're going to show this hand down, so bring hands that make **big pairs**: ace-queen, king-jack, tens. Seven-six suited wants to win a few pots by betting people off them. This person isn't available for that.\n\nAnd get used to the {gutshot} arriving. If they're going to pay $50 to chase four cards, it'll come in about one time in twelve on each street, and you'll remember that one and forget the other eleven.",
        },
        {
          kind: "question",
          question: {
            id: "iso-range",
            think: "choose",
            concepts: ["isolation", "station", "range"],
            kind: "range",
            prompt: "The station limps and you're on the button. Paint the hands you'd raise.",
            hint: "You'll be going to showdown. What's nice to have there?",
            must: "99+, ATs+, AJo+, KQs, KJs, KQo",
            not: "76s, 65s, 54s, 86s, 75s, 87o, 76o, 65o, J7o, T7o, 96o, 85o",
            explain:
              "Pairs and big cards that make top pair with a decent kicker. If you added A-9, K-T, Q-J or sevens, fine: against this person, in position, they're raises too. The small suited connectors can limp along behind, cheaply, and hope for a big one.",
          },
        },
      ],
    },
    {
      id: "how-thin",
      title: "How thin is too thin?",
      table: { spot: secondPair },
      blocks: [
        {
          kind: "text",
          text: "People hear “bet wider” and start betting everything. Wider still has an edge, and you find it by counting.\n\nYou have [Kd Jd]. The flop was [Qc Jh 5s], you bet, they called. You bet the [3d], they called. The river is the [Qd] and they check. You've got jacks. Is this a bet?",
        },
        {
          kind: "question",
          question: {
            id: "count-callers",
            think: "predict",
            concepts: ["thin-value", "combo", "value-target"],
            kind: "sort",
            prompt: "You bet the river. These all call. Which side are they on?",
            buckets: [
              { id: "worse", label: "Worse, and calling" },
              { id: "better", label: "Better, and calling" },
            ],
            items: [
              { id: "jacks", label: "J-T, J-9, J-8, J-7", hands: "JT, J9, J8, J7", in: "worse" },
              {
                id: "pairs",
                label: "T-T down to 6-6",
                hands: "TT-66",
                in: "worse",
                why: "They've come this far with it.",
              },
              {
                id: "fives",
                label: "A-5 and K-5",
                hands: "A5, K5",
                in: "worse",
                why: "They called $85 with a pair of fives an hour ago. Take them at their word.",
              },
              { id: "queens", label: "A-Q, K-Q, Q-T, Q-9", hands: "AQ, KQ, QT, Q9", in: "better" },
              {
                id: "low-queens",
                label: "Q-8, Q-7, Q-6",
                hands: "Q8, Q7, Q6",
                in: "better",
              },
              { id: "ace-jack", label: "A-J", hands: "AJ", in: "better" },
            ],
            explain:
              "83 worse against 62 better. So when they call you're ahead a bit under six times in ten, and that's a bet.\n\nTwo things made it one. The fives, which nobody else pays with. And the second queen: with two on the board there are only two left for them to hold.",
          },
        },
        {
          kind: "question",
          question: {
            id: "kj-river",
            think: "choose",
            concepts: ["thin-value", "station"],
            kind: "act",
            prompt: "$135 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Never a disaster, and right against nearly everyone else. Here it costs you a few dollars each time.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "Jacks, tens and nines pay it. If they raise, fold: you know what that is.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$233 into $135. The queens love it, and even here some of the nines get off the bus.",
              },
            ],
            explain:
              "Second pair, betting a river for value. Against a nit this is close to lighting money on fire. It's a small, real profit here, and small because the queens are still around.",
          },
        },
      ],
    },
    {
      id: "they-raise",
      title: "The other half",
      table: { spot: secondPairRaised },
      blocks: [
        {
          kind: "text",
          text: "Back up a street. You bet $40 on the turn and the person who hasn't raised all night makes it $120.\n\nPeople find this one hard, and it's a strange kind of hard. They've spent the evening learning that this player calls with nothing. So when the raise comes they think “well, it's *them*”.",
        },
        {
          kind: "question",
          question: {
            id: "station-raise",
            think: "choose",
            concepts: ["station", "node"],
            kind: "act",
            prompt: "$80 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Queen-jack, fives, threes, queen-five. You're about one in ten against those.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd need 27%, and then you'd have the river to pay for.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Into the one time they have it.",
              },
            ],
            explain:
              "They call with everything, so there's no reason to raise unless it's special. Ace-queen folds here too, and it isn't a tough decision. It's the cheapest information in the building.",
          },
        },
      ],
    },
    {
      id: "real-thing",
      title: "Is this the real thing?",
      blocks: [
        {
          kind: "text",
          text: "“Station” covers two people, and you play them in opposite ways on the river.\n\nOne calls the flop, calls the turn and calls the river. That's the real thing.\n\nThe other calls the flop, calls the turn and **stops**. They got tired of losing big rivers years ago. All that early calling means they get to the end with a pile of tens, nines and missed draws, and then they fold most of it.",
        },
        {
          kind: "question",
          question: {
            id: "which-showdown",
            think: "read",
            concepts: ["station", "read", "node"],
            kind: "choice",
            prompt: "Which one of these tells you that you've got the first kind?",
            options: [
              {
                id: "flop",
                label: "They called a flop with bottom pair",
                verdict: "wrong",
                why: "Both of them do that.",
              },
              {
                id: "turn",
                label: "They called a big turn bet with a gutshot",
                verdict: "wrong",
                why: "Both again. It tells you about turns.",
              },
              {
                id: "river",
                label: "They called a big river bet with second pair",
                verdict: "best",
                why: "Same street, same question you'll be asking.",
              },
              {
                id: "vpip",
                label: "They've played fourteen of the last twenty hands",
                verdict: "wrong",
                why: "How they come in tells you nothing about how they leave.",
              },
            ],
            explain:
              "One light river call might have been curiosity. Two is a habit. The word you're after isn't “loose”: it's the street where they stop.",
          },
        },
      ],
    },
    {
      id: "one-page",
      title: "The station on one page",
      blocks: [
        {
          kind: "text",
          text: "**How you'd know.** Shows down third pair and looks pleased about it. Hasn't raised since you sat down. Calls quickly, for any amount, with the same face.",
        },
        {
          kind: "compare",
          head: ["Street", "What they usually do"],
          rows: [
            [
              "Before the flop",
              "Limps and calls with anything that has a face or a matching suit. A raise is a very big hand",
            ],
            ["Flop", "Any pair, any draw, sometimes just ace-high"],
            ["Turn", "The same"],
            ["River", "Calls with pairs other people fold. Bets only the good ones"],
          ],
        },
        {
          kind: "compare",
          head: ["You", "What changes"],
          rows: [
            ["Value bets", "More hands, all three streets"],
            ["Size", "Up. The price doesn't bother them"],
            ["Bluffs", "Close to none"],
            ["They bet", "A good hand, nearly every time"],
            ["They raise", "Fold one pair, and usually two"],
          ],
        },
        {
          kind: "text",
          text: "**How sure?** Two light river calls and you can lean on it. Until then you've got somebody who calls flops, and that isn't the same thing. And don't trap them: they were going to call.",
        },
      ],
    },
    {
      id: "what-if",
      title: "One card, one hand, one person",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "kj",
            title: "Second pair on the river",
            start: {
              table: { spot: secondPair },
              question: {
                id: "start",
                think: "choose",
                concepts: ["thin-value"],
                kind: "act",
                prompt: "[Kd Jd] on [Qc Jh 5s 3d Qd]. The station checks.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe. You had a customer, though.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.55,
                    verdict: "best",
                    why: "Jacks and tens pay.",
                  },
                ],
                explain: "Only two queens left for them to have.",
              },
            },
            twists: [
              {
                id: "blank",
                changes: "board",
                from: "start",
                say: "The river is the [8c] instead of the second queen.",
                table: { spot: secondPairBlank },
                question: {
                  id: "blank",
                  think: "choose",
                  concepts: ["thin-value", "combo"],
                  kind: "act",
                  prompt: "Same person, same check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Three queens left now, and this person has called you twice with every one of them.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "They'd call with worse, true. They'd call with better almost twice as often.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "The bigger it gets, the more of the callers are queens.",
                    },
                  ],
                  explain:
                    "With a queen gone from the board there's one more for each of their hands: A-Q goes from 8 combos to 12, and so do Q-T and Q-9. Eight-jack made two pair as well. When they call you're ahead about one time in three. “They call too much” is only good news if you beat the calls.",
                },
                shift:
                  "They're exactly as loose as before. One card changed how many of their calls beat you, and that's the only thing a value bet cares about.",
              },
              {
                id: "missed",
                changes: "cards",
                from: "last",
                say: "Same [8c] river. You have [Kd Td]: you flopped a straight draw and it never came.",
                table: { spot: missedOpenEnder },
                question: {
                  id: "missed",
                  think: "choose",
                  concepts: ["bluff", "fold-equity", "station"],
                  kind: "act",
                  prompt: "King-high. $135 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "It won't win. Nothing you can bet will either.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "The fives called $85 last time.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "A bigger bluff is scarier to people who get scared.",
                    },
                  ],
                  explain:
                    "The same habit that pays your king-six kills this. You can't have both, and you get the good half far more often.",
                },
                shift: "Their calls didn't move. You went from wanting them to needing folds.",
              },
              {
                id: "quitter",
                changes: "player",
                from: "last",
                say: "Same missed hand, same board. But this person calls flops and turns and then quits: three river folds you've seen, one of them second pair.",
                table: { spot: missedQuitter },
                question: {
                  id: "quitter",
                  think: "choose",
                  concepts: ["bluff", "fold-equity", "node"],
                  kind: "act",
                  prompt: "They check to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They've shown you three times what they do here.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "Cheap enough for one last look. Make it a real question.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.9,
                      verdict: "best",
                      why: "They got here with jacks, tens, nines and hopes, and rivers are where they let go.",
                    },
                  ],
                  explain:
                    "It has to work a bit under half the time and there's three-for-three evidence on this exact street. Everybody calls both of these people a station. One of them is the best river bluff in the room.",
                },
                shift:
                  "The flop and turn looked identical. The only fact that matters for a river bluff is about rivers.",
              },
            ],
            lesson:
              "“Station” told you to value bet and not to bluff. What decided each river was a count and a fact: how many of the callers beat you, and what this person has done on a river before.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Trying to teach them",
          text: "They call with rubbish, get there, and you spend the next hour trying to bluff them because “they have to fold eventually”. They don't. They'd rather lose a hand than miss one.",
        },
      ],
    },
  ],
  takeaways: [
    "More hands for value, bigger, all the way down. Put the bluffs away.",
    "Betting thin still means counting: are more of the callers worse than you, or better?",
    "They raise: one pair goes in the muck, no speech.",
    "Find the street where they stop calling. If they fold rivers, that's a different person.",
  ],
  drills: [
    {
      id: "set",
      table: { spot: flopSet },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "set",
          think: "choose",
          concepts: ["set", "slowplay", "station"],
          kind: "act",
          prompt: "A set of sevens on [Ks 7h 2d]. They check. $21 in the middle, $190 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You're setting a trap for somebody who's already sitting in it.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called. But three bets have to get $190 in, and this isn't a start.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Any king, any pocket pair, probably ace-high. $21 now makes the next two big enough to matter.",
            },
          ],
          explain:
            "Slowplaying is for people who'd fold now and bluff later. This person does neither.",
        },
      ],
    },
    {
      id: "ten-eight",
      table: { spot: tenEight },
      tags: {
        level: 2,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-has-it",
          think: "read",
          concepts: ["station", "range"],
          kind: "choice",
          prompt:
            "The flop checked through, they called $35 on the ten, and the river pairs the queen. Which is the biggest group they've got?",
          options: [
            {
              id: "queens",
              label: "Queens that just became three of a kind",
              verdict: "wrong",
              why: "Two queens left, and half of these players would have bet one by now.",
            },
            {
              id: "small-pairs",
              label: "Tens, sixes, fives and pocket pairs",
              verdict: "best",
              why: "That's what a $35 call with a shrug looks like.",
            },
            {
              id: "missed",
              label: "Spades and straight draws that missed",
              verdict: "fine",
              why: "Plenty of those as well. They aren't paying you anything.",
            },
          ],
          explain: "Second pair on the river, and most of what's still interested is smaller.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["thin-value", "station"],
          kind: "act",
          prompt: "They check. You have [Td 8d]. $122 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You win most of these and make nothing extra.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Sixes, fives and nines call $61 from this person. It's thin, and it's a bet.",
            },
            {
              id: "over",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "Now you've found the price where even they put down a five.",
            },
          ],
          explain:
            "You'd check this against almost anybody. It's a bet for one reason: you know the worst hand they'll call with.",
        },
      ],
    },
    {
      id: "ten-eight-nit",
      table: { spot: tenEightNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "ten-eight-nit",
          think: "choose",
          concepts: ["thin-value", "nit"],
          kind: "act",
          prompt:
            "The same ten-eight, the same board, a different chair. They called $35 and check the river.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Name a worse hand that calls. Nines, maybe, on a brave day.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "You hear from ace-ten and queens. Everything you beat says goodnight.",
            },
            {
              id: "over",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "It's a bluff with a hand that was winning by checking.",
            },
          ],
          explain:
            "Against the caller, that bet was built out of bad calls. This person doesn't make them.",
        },
      ],
    },
    {
      id: "pick-the-size",
      table: { spot: weakKing, at: { street: "turn", acts: 1 } },
      tags: {
        level: 1,
        players: ["station"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "pick-the-size",
          think: "choose",
          concepts: ["inelastic", "station"],
          kind: "size",
          prompt: "Turn. [Ks 6s] on [Kh 9c 4d 7s]. $51 in the middle, and the caller checks.",
          from: 0.2,
          to: 2,
          bands: [
            { upTo: 0.55, verdict: "fine", why: "It's a bet, so it's most of the way there." },
            {
              upTo: 1.25,
              verdict: "best",
              why: "Nines, sevens and every straight draw going. They'll pay the pot.",
            },
            {
              upTo: 2,
              verdict: "fine",
              why: "They may well call that too. With six-kicker you'd like fewer of the callers to be kings.",
            },
          ],
          explain:
            "Around the pot. The draws are still paying now, and they'll stop on the river when they miss.",
        },
      ],
    },
    {
      id: "bets-into-you",
      table: { spot: stationLeads },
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
          id: "bets-into-you",
          think: "choose",
          concepts: ["station", "node", "bluff-catcher"],
          kind: "act",
          prompt:
            "Top pair, top kicker. They've called twice. The river's a nine, and for the first time you can remember, they bet: $80 into $119.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Ten-seven got there, jack-nine and nine-eight made two pair. That's what a first bet looks like.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 29%, and they'd have to be betting king-jack. King-jack checks and calls. It's done that all night.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "They'll call. That's the problem.",
            },
          ],
          explain:
            "All evening the plan was “they call too much, so I bet”. When they take over the betting, the plan's finished. Folding here isn't giving up on the plan. It *is* the plan.",
        },
      ],
    },
    {
      id: "one-bluff",
      tags: { level: 2, players: ["station"] },
      questions: [
        {
          id: "one-bluff",
          think: "goal",
          concepts: ["station", "bluff", "semi-bluff"],
          kind: "choice",
          prompt:
            "Which of these bets still makes some sense against somebody who doesn't fold pairs?",
          options: [
            {
              id: "river-air",
              label: "A big river bet with a missed flush draw",
              verdict: "wrong",
              why: "Every pair calls. You had one way to win and they won't let you use it.",
            },
            {
              id: "flop-small",
              label: "A small flop bet with nothing on a dry board",
              verdict: "wrong",
              why: "It folds queen-high and gets called by everything that matters.",
            },
            {
              id: "nut-draw",
              label: "A turn bet with the nut flush draw and two overcards",
              verdict: "best",
              why: "It makes a big hand about a third of the time, and then they pay it off. The folds you do get are a bonus.",
            },
            {
              id: "triple",
              label: "Three bets, because nobody calls three",
              verdict: "wrong",
              why: "You've met nobody.",
            },
          ],
          explain:
            "It works because it doesn't need the fold. You're building a pot for the time you get there, against the one person sure to be in it.",
        },
      ],
    },
    {
      id: "which-hands",
      tags: { level: 1, players: ["station"] },
      questions: [
        {
          id: "which-hands",
          think: "predict",
          concepts: ["thin-value", "station"],
          kind: "sort",
          prompt:
            "River on [Ah 9d 6c 3s 2h]. You've bet twice, the station called twice. Bet again, or check?",
          buckets: [
            { id: "bet", label: "Bet again" },
            { id: "check", label: "Check" },
          ],
          items: [
            { id: "ak", label: "[As Kd]", in: "bet" },
            {
              id: "a5",
              label: "[Ac 5c]",
              in: "bet",
              why: "Any ace. Nines, sixes and pocket pairs are all still here, and they're paying.",
            },
            { id: "a9", label: "[Ad 9c]", in: "bet" },
            {
              id: "k9",
              label: "[Ks 9s]",
              in: "check",
              why: "Now the callers include every ace, and this person has a lot of aces. It wins by checking.",
            },
            { id: "qj", label: "[Qh Jh]", in: "check" },
            {
              id: "tt",
              label: "[Tc Td]",
              in: "check",
              why: "Close to the king-nine. You beat the nines and the sixes. The aces are most of what's left.",
            },
          ],
          explain:
            "The line runs just under top pair here, because people like this hold on to every ace. On a board where the top card has paired, you could go a step lower.",
        },
      ],
    },
    {
      id: "three-streets",
      tags: {
        level: 3,
        players: ["station"],
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "three-streets",
        title: "King-six from the flop",
        start: {
          table: { spot: weakKing, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["value-bet", "station"],
            kind: "act",
            prompt: "You raised [Ks 6s] on the button. [Kh 9c 4d]. They check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Keep the pot small with a weak kicker, say the books. The books haven't met this person.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Any nine, any four, any pocket pair, any gutshot. Start now.",
              },
              {
                id: "huge",
                act: "bet",
                size: 2.5,
                verdict: "wrong",
                why: "There's a price for everyone. You'd rather find it on the river.",
              },
            ],
            explain:
              "Against somebody who folds, top pair with a six is one bet, maybe two. Against somebody who doesn't, it's three.",
          },
        },
        twists: [
          {
            id: "raised",
            changes: "action",
            from: "last",
            say: "You bet $15 and they raise to $45.",
            table: {
              spot: vary(weakKing, {
                id: "players.station-king-six-raised",
                line: {
                  flop: { cards: "Kh 9c 4d", acts: "BB check, BTN bet 15, BB raise 45" },
                  turn: null,
                },
              }),
            },
            question: {
              id: "raised",
              think: "choose",
              concepts: ["station", "node"],
              kind: "act",
              prompt: "$30 more.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "King-nine, king-four, sets. If once in a blue moon it's king-queen, that beats you too.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "It's only $30, and then it's $80, and then it's your stack.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "What are you hoping they have?",
                },
              ],
              explain:
                "Three-street value hand to muck, in one action. It doesn't feel consistent. It's one read, used twice.",
            },
            shift:
              "“Calls with anything” got you betting. “Never raises” gets you out. You learned both by watching the same three hours.",
          },
          {
            id: "quiet",
            changes: "action",
            from: "start",
            say: "Rewind. They just call the flop, you bet $38 on the [7s], they call, and the [2c] comes. Check.",
            table: { spot: weakKing },
            question: {
              id: "quiet",
              think: "choose",
              concepts: ["thin-value", "inelastic"],
              kind: "act",
              prompt: "$127.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Two streets of evidence, and you stop at the one that pays the most.",
                },
                { id: "third", act: "bet", size: 0.33, verdict: "fine", why: "Paid, politely." },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "best",
                  why: "The last bet's the biggest one. Same callers.",
                },
              ],
              explain: "A blank river, a person who pays rivers, and a king.",
            },
            shift:
              "No raise, no reason to slow down. A kicker problem is only a problem against people who fold the hands you beat.",
          },
        ],
        lesson:
          "Three bets unless they raise, and none after they do. It isn't subtle and it doesn't need to be.",
      },
    },
  ],
};

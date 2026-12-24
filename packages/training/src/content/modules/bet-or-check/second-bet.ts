import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN, IN_100, tenEight } from "./spots";

const onTurn = { street: "turn", acts: 1 } as const;

const aceQueen = vary(tenEight, { id: "bet-or-check.aq-ten-eight-board", cards: "Ac Qh" });
const aceTurn = vary(tenEight, {
  id: "bet-or-check.ten-eight-ace-turn",
  line: { turn: { card: "As", acts: "BB check" }, river: null },
});
const maniacCalls = vary(tenEight, {
  id: "bet-or-check.ten-eight-maniac",
  villains: {
    BB: { type: "maniac", notes: "Has bet the river every time somebody checked the turn." },
  },
});
/** The same hand against a rec, who bets a quiet river. */
const riverStab = vary(tenEight, {
  id: "bet-or-check.ten-eight-river-stab",
  villains: { BB: { type: "rec" } },
  line: { river: { card: "3h", acts: "BB bet 45" } },
});
const riverBig = vary(riverStab, {
  id: "bet-or-check.ten-eight-river-big",
  line: { river: { card: "3h", acts: "BB bet 100" } },
});

const kingQueen: Spot = {
  id: "bet-or-check.kq-second-bet",
  hero: "BTN",
  cards: "Ks Qh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 9c 4h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

const tensOvercard: Spot = {
  id: "bet-or-check.tens-king-turn",
  hero: "BTN",
  cards: "Th Tc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 4s 2c", acts: "BB check, BTN bet 13, BB call" },
    turn: { card: "Kd", acts: "BB check" },
  },
};
const tensQuiet = vary(tensOvercard, {
  id: "bet-or-check.tens-quiet-turn",
  line: { turn: { card: "3d", acts: "BB check" } },
});
const tensAce = vary(tensOvercard, {
  id: "bet-or-check.tens-ace-turn",
  line: { turn: { card: "Ad", acts: "BB check" } },
});

const kingEightDry: Spot = {
  id: "bet-or-check.k8-flop-and-river",
  hero: "BTN",
  cards: "Kc 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7s 2h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "7h", acts: "BB check, BTN check" },
    river: { card: "4s", acts: "BB check" },
  },
};

const flushTurn: Spot = {
  id: "bet-or-check.aq-flush-turn",
  stack: 300,
  hero: "BTN",
  cards: "Ad Qs",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qc 8c 5d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
};
const flushRaise = vary(flushTurn, {
  id: "bet-or-check.aq-flush-turn-raised",
  line: { turn: { card: "2c", acts: "BB check, BTN bet 25, BB raise 85" } },
});

const secondBarrel: Spot = {
  id: "bet-or-check.jt-draw-reg",
  stack: 300,
  hero: "BTN",
  cards: "Jh Th",
  villains: {
    BB: { type: "reg", notes: "Calls the flop with any pair. Folds small pairs on the turn." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8h 3c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Qs", acts: "BB check" },
  },
};

const checkedThrough: Spot = {
  id: "bet-or-check.a8-checked-through",
  hero: "BTN",
  cards: "As 8s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 8c 3h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5d", acts: "BB check, BTN check" },
    river: { card: "2c", acts: "BB check" },
  },
};

export const SECOND_BET: Lesson = {
  id: "bet-or-check.second-bet",
  title: "They called. Again?",
  asks: "The flop got called. Do I bet the turn?",
  summary:
    "Count the bets left in your hand, look at what the card did, and don't bet out of momentum.",
  teaches: ["barrel", "pot-control"],
  steps: [
    {
      id: "ten-eight",
      title: "Second pair, one bet in",
      table: { spot: tenEight, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "You bet $25 with ten-eight on [Qs 6s 5c], mostly because it was checked to you. The {station} called. The turn is the [Th], which gives you second pair. They check.\n\nYour hand reaches for chips again. It got there before you did.",
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["barrel", "pot-control"],
            kind: "act",
            prompt: "$102 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "This hand has one good bet left in it. You can spend it now or on the river, and the river tells you more first.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Sixes, sevens and draws call, so it makes money, about as much as checking. Just know that it's your last one.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You win about half the times they call this. That's $155 of excitement for nothing.",
              },
            ],
            explain:
              "You beat a little more than half of what's calling. That's worth one more bet and it isn't worth two. So the real question isn't “bet or check?” It's **which street gets the last one?** Against this person the two are close to level. In a minute you'll meet people who tip it.",
          },
        },
      ],
    },
    {
      id: "three-things",
      title: "Three things to ask",
      table: { spot: tenEight, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "**Who called?** Not “a call”. This person, with these kinds of hands. They'd have raised a set, usually. They've got a queen, a six, a five, a pair in the pocket, spades.\n\n**What did the card do?** Did it help the hands that called, scare them, or nothing?\n\n**What does my hand still want?** Three bets, two, one, or just the end of the hand?",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Queens beat me. Sixes, fives, eights, sevens and draws don't.",
            },
            {
              think: "goal",
              text: "One more bet from the small pairs, without building a pot for a queen.",
            },
            {
              think: "predict",
              text: "Bet now: small pairs and draws call, and the river gets awkward. Check: they show up on the river with the same small pairs, feeling better about them.",
            },
            { think: "choose", text: "Check, and plan to bet the river if nothing ugly comes." },
          ],
        },
        {
          kind: "question",
          question: {
            id: "who-is-left",
            think: "read",
            concepts: ["range"],
            kind: "sort",
            prompt: "After the call and the ten, where does ten-eight stand?",
            buckets: [
              { id: "ahead", label: "I beat it" },
              { id: "behind", label: "It beats me" },
              { id: "draw", label: "Behind me, and drawing" },
            ],
            items: [
              { id: "queens", label: "K-Q, Q-J and Q-9", hands: "KQ, QJ, Q9", in: "behind" },
              { id: "better-tens", label: "A-T and J-T", hands: "AT, JT", in: "behind" },
              { id: "sixes", label: "A-6 and 7-6", hands: "A6, 76", in: "ahead" },
              { id: "pockets", label: "9-9, 8-8 and 7-7", hands: "99, 88, 77", in: "ahead" },
              {
                id: "straight",
                label: "8-7 and J-9, short of a straight",
                hands: "87, J9",
                in: "draw",
              },
              {
                id: "spades",
                label: "Two spades like [Ks 4s]",
                hands: "Ks4s, Ks3s, Ks7s, As2s, As3s, As4s, 4s3s",
                in: "draw",
              },
            ],
            explain:
              "Plenty behind you, plenty ahead. Nothing wrong with the hand. It just isn't one that wants $900 to go in.",
          },
        },
      ],
    },
    {
      id: "count-bets",
      title: "Some hands can't afford to wait",
      table: { spot: aceQueen, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Same flop bet, same call, same turn. You've got [Ac Qh].",
        },
        {
          kind: "question",
          question: {
            id: "aq-turn",
            think: "choose",
            concepts: ["barrel", "value-target"],
            kind: "act",
            prompt: "$102. They check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "The same clever-looking check, with a hand that had three bets in it. You just threw one away.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It's a bet, which is the main thing. They'd have called more.",
              },
              {
                id: "proper",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "Worse queens, tens, pairs and draws all pay, and there's still a river.",
              },
            ],
            explain:
              "Here's a rough way to see the difference. Take every hand in the sort you just did and have all of them call $100.",
          },
        },
        {
          kind: "compare",
          head: ["Your hand", "Wins by the river", "Each $100 they call earns"],
          rows: [
            ["[Tc 8c]", "54%", "$8"],
            ["[Ac Qh]", "88%", "$77"],
          ],
          note: "$100 out, and your share of the $200 that goes in. If only the better half of their hands called, both numbers would be smaller.",
        },
        {
          kind: "text",
          text: "With ten-eight it hardly matters. With ace-queen you can bet the river too, so a turn check throws away one whole bet, and you'd never notice, because you still won the pot.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "One line, two reputations",
          text: "Some people call “bet the flop, check the turn” the best line in poker. Others call it a leak. Look at what they were holding. With a two-bet hand it's the second bet, moved to a better street. With a three-bet hand it's a bet you never made.\n\nSolvers check medium hands back on turns all the time, for much the same reason. They'd mix in the odd monster as cover. You don't need cover from a station.",
        },
      ],
    },
    {
      id: "what-check-buys",
      title: "What the check does to the river",
      table: { spot: riverStab },
      blocks: [
        {
          kind: "text",
          text: "Here's why it has fans. Swap the station for an ordinary {rec}. You bet the flop, checked the turn, and now you look like somebody who gave up. The river's a quiet [3h] and they bet $45 into $102.\n\nMissed spades, eight-seven and nine-seven are all in there, along with sixes that have started to believe. A queen usually bets more than that.",
        },
        {
          kind: "question",
          question: {
            id: "call-45",
            think: "choose",
            concepts: ["bluff-catcher", "bet-sizing-tell"],
            kind: "act",
            prompt: "$45 to call into $147.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need to be good about one time in four. You're good about half the time.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "The check invited this. The invitation was addressed to missed draws and brave sixes.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "Bluffs fold, sixes fold, queens call. Take the money that's there.",
              },
            ],
            explain:
              "So the turn check gets your last bet in one of two ways. They check the river and you bet. Or they bet it for you, with hands that would have folded to a second barrel.",
          },
        },
        {
          kind: "text",
          text: "It works on people who bet when they smell weakness, and on calm rivers. The size matters too: at $100 instead of $45, most of the missed draws drop out and the queens drop in.",
        },
      ],
    },
    {
      id: "stop-cards",
      title: "When the card says stop",
      table: { spot: aceQueen, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Even three-bet hands have cards they don't bet into. There are two kinds. Cards that **help the callers**: they called with spades, and a spade came. And cards that **take the payers away**: they called with a pair they half liked, and now there's something on the board they hate.",
        },
        {
          kind: "question",
          question: {
            id: "pick-stops",
            think: "predict",
            concepts: ["scare-card", "brick"],
            kind: "pick",
            prompt:
              "Put the ten back. You bet ace-queen on [Qs 6s 5c] and got called. Which of these turns would make you slow down?",
            options: [
              {
                id: "9s",
                label: "[9s]",
                right: true,
                why: "The flushes got there, and eight-seven did as well.",
              },
              {
                id: "4s",
                label: "[4s]",
                right: true,
                why: "Flushes, and anyone with an eight-seven or a seven-trey made a straight.",
              },
              {
                id: "2h",
                label: "[2h]",
                right: false,
                why: "Changes nothing. Same customers, bigger bill.",
              },
              {
                id: "qd",
                label: "[Qd]",
                right: false,
                why: "Three queens. The small pairs like it a bit less, but you're delighted.",
              },
              {
                id: "kd",
                label: "[Kd]",
                right: false,
                why: "It looks bad and hits hardly anything they called with. King-spades hands, mostly.",
              },
            ],
            explain:
              "Ask who the card helped, not whether it looks frightening. A king is a big scary picture that missed most of the people who called a queen-high flop.\n\nSlowing down can mean a smaller bet as well as no bet. Against this station you still get paid by plenty of pairs on the [4s]. You just don't want $900 in there.",
          },
        },
      ],
    },
    {
      id: "momentum",
      title: "“I've started, so I'll finish”",
      blocks: [
        {
          kind: "callout",
          tone: "trap",
          title: "Betting the turn because you bet the flop",
          text: "It feels weak to bet and then check, like walking up to somebody and forgetting what you were going to say. So people fire again to be consistent. The pot doesn't care about consistent. If you wouldn't bet this turn having just sat down, don't bet it now.",
        },
        {
          kind: "question",
          question: {
            id: "reasons",
            think: "goal",
            concepts: ["barrel"],
            kind: "sort",
            prompt: "Reasons people give for a second bet. Which are reasons?",
            buckets: [
              { id: "reason", label: "A reason" },
              { id: "momentum", label: "Momentum" },
            ],
            items: [
              {
                id: "payers",
                label: "“Worse kings called the flop and they'll call again.”",
                in: "reason",
              },
              { id: "story", label: "“I have to keep telling the story.”", in: "momentum" },
              {
                id: "folds",
                label: "“This king makes their nines fold, and they do fold.”",
                in: "reason",
              },
              {
                id: "weak",
                label: "“If I check they'll know I'm weak.”",
                in: "momentum",
                why: "And then they'll bet a hand you beat. Terrible news.",
              },
              {
                id: "picked",
                label: "“I picked up a flush draw and they've been folding turns.”",
                in: "reason",
              },
              {
                id: "invested",
                label: "“I've already got $25 in there.”",
                in: "momentum",
                why: "You don't. The pot does.",
              },
            ],
            explain:
              "Every real one names a hand and what it does. If that rings a bell, it's the sentence from the first lesson. It never stopped being the question.",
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
            id: "ten-eight",
            title: "Ten-eight, called on the flop",
            start: {
              table: { spot: tenEight, at: onTurn },
              question: {
                id: "start",
                think: "goal",
                concepts: ["pot-control"],
                kind: "choice",
                prompt:
                  "The ten comes, the station checks. How many more bets does this hand want?",
                options: [
                  {
                    id: "one",
                    label: "One",
                    verdict: "best",
                    why: "Now or on the river. Either's fine.",
                  },
                  {
                    id: "two",
                    label: "Two",
                    verdict: "wrong",
                    why: "By the second one the small pairs have thinned out and the queens haven't.",
                  },
                  {
                    id: "none",
                    label: "None",
                    verdict: "wrong",
                    why: "This person pays with fours. Don't be shy.",
                  },
                ],
                explain: "One bet, and a choice of where to put it.",
              },
            },
            twists: [
              {
                id: "ace-queen",
                changes: "cards",
                from: "start",
                say: "You have [Ac Qh].",
                table: { spot: aceQueen, at: onTurn },
                question: {
                  id: "ace-queen",
                  think: "choose",
                  concepts: ["barrel"],
                  kind: "act",
                  prompt: "Your move on the turn.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "One whole bet less, for the pleasure of looking sneaky.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "Bet two of three.",
                    },
                  ],
                  explain:
                    "Top pair, top kicker, a station, and a board full of things to call with.",
                },
                shift:
                  "Their hands and the card are the same. The number of bets in your hand went from one to two, and with two streets left you need them both.",
              },
              {
                id: "ace-turn",
                changes: "board",
                from: "start",
                say: "Back to ten-eight. The turn is the [As] instead of the ten.",
                table: { spot: aceTurn },
                question: {
                  id: "ace-turn",
                  think: "choose",
                  concepts: ["scare-card", "station"],
                  kind: "act",
                  prompt: "Ten-high, an ace, a third spade, a station.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "No pair, no draw, and an audience that doesn't leave.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "“They'll think I have the ace.” They'll look at their six and call.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "An ace is a great bluffing card against somebody who's thinking about your hand.",
                    },
                  ],
                  explain:
                    "The flop bet didn't work, which happens most of the time you bet ten-high. It cost $25. The second one would cost $50.",
                },
                shift:
                  "The card went from giving you a pair to giving the story-tellers a story. Against this person there's nobody to tell it to.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "The [Th] again, and second pair. A maniac called this time.",
                table: { spot: maniacCalls, at: onTurn },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "giving-rope"],
                  kind: "act",
                  prompt: "They call flops with nearly anything. $102.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They bet the river whenever the turn is checked, with hands that would fold to you now. Check, then call.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "It gets called by plenty you beat. You've seen what this person does when you check, though, and that's worth more. Better if you'd also watched them call two bets with junk.",
                    },
                  ],
                  explain:
                    "The one thing you've watched them do is bet rivers after a check. So the last bet goes there, and they're the one who puts it in. You call it. Decide that now, because it won't feel comfortable when the $90 arrives.",
                },
                shift:
                  "Same tens, same board, one bet either way. With the station it hardly mattered which street got it. This person's habit decides it.",
              },
            ],
            lesson:
              "How many bets your hand has depends on who's paying. Where to put them depends on what the card did, and on who bets if you don't.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Who called, what did the card do, what does my hand still want?",
    "Two bets in the hand? You can skip the turn. Three? You can't.",
    "Slow down when the card helped the callers or chased off the payers.",
    "“I bet the flop” isn't a reason to bet the turn.",
  ],
  drills: [
    {
      id: "kq-again",
      table: { spot: kingQueen },
      tags: { ...IN_100, level: 1, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["barrel"],
          kind: "act",
          prompt: "King-queen on [Kd 9c 4h]. They called $14, the turn's a deuce, they check. $49.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Trappy with top pair against someone who calls. They'll check the river too and you'll win $49.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "Keeps going, at a discount nobody asked for.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Nines, worse kings and queen-jack are still here. The deuce wasn't invited and changed nothing.",
            },
          ],
          explain:
            "A three-bet hand on a card that did nothing. This is the easy one. Take the money.",
        },
      ],
    },
    {
      id: "tens-turns",
      tags: { ...IN_100, level: 2, street: "turn", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "tens",
        title: "Tens, three different turns",
        start: {
          table: { spot: tensQuiet },
          question: {
            id: "quiet",
            think: "choose",
            concepts: ["barrel", "overpair"],
            kind: "act",
            prompt: "You bet tens on [9h 4s 2c], they called, the turn is the [3d]. $47.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Nothing changed, they're still paying, and you'd rather not find out what the river does to them for free.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Nines, eights, sevens and fours all pay, and next street there may be an ace out there.",
              },
            ],
            explain:
              "A two-bet hand that takes its two bets **now**, while nines and eights still think they might be good.",
          },
        },
        twists: [
          {
            id: "king",
            changes: "board",
            from: "start",
            say: "The turn is the [Kd] instead.",
            table: { spot: tensOvercard },
            question: {
              id: "king",
              think: "choose",
              concepts: ["overcard", "barrel"],
              kind: "act",
              prompt: "They check again.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Understandable. But go through their hands and count the kings that called $13 on nine-high. King-nine, and then you're struggling.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "Nines, eights and sevens don't like the king much, and most of them still call $25. When they do, you're good about four times in five.",
                },
              ],
              explain:
                "The overcard everybody's afraid of. King-high mostly folded the flop, so the card hits very little of what's left. It does make small pairs a bit less willing, so bet a normal amount and don't get greedy.",
            },
            shift:
              "It looked like everything changed. You're as far ahead as you were on the three, and the same people are paying.",
          },
          {
            id: "ace",
            changes: "board",
            from: "start",
            say: "Now it's the [Ad].",
            table: { spot: tensAce },
            question: {
              id: "ace",
              think: "choose",
              concepts: ["overcard", "scare-card", "pot-control"],
              kind: "act",
              prompt: "One pip higher. They check.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Ace-five, ace-three and ace-jack all called the flop “just to see”. They've seen.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "A nine still pays $16. So does every ace, and it comes out level.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.7,
                  verdict: "wrong",
                  why: "Less than half of what calls this is worse than tens now.",
                },
              ],
              explain:
                "Loose players fold king-high to a flop bet and call with ace-high. So on a low flop the ace is the overcard to worry about, and the king mostly isn't.",
            },
            shift:
              "The king was a picture. The ace was in their hand. The difference is who called you on the flop, which you knew before either card came.",
          },
        ],
        lesson:
          "One hand, one opponent, three cards. Look at the card through their hands, not yours.",
      },
    },
    {
      id: "two-streets",
      tags: { level: 2 },
      questions: [
        {
          id: "which-two",
          think: "predict",
          concepts: ["pot-control", "dynamic"],
          kind: "sort",
          prompt:
            "Top pair with a so-so kicker, a rec, and two bets to spend. Which two streets, on each of these flops?",
          buckets: [
            { id: "now", label: "Flop and turn" },
            { id: "later", label: "Flop and river is fine" },
          ],
          items: [
            { id: "k72", label: "[Kd 7s 2h]", in: "later" },
            {
              id: "k98",
              label: "[Kh 9h 8c]",
              in: "now",
              why: "Hearts, straights, everything. They pay today.",
            },
            { id: "k33", label: "[Ks 3d 3c]", in: "later" },
            {
              id: "j85",
              label: "[Jh 8d 5h]",
              in: "now",
              why: "Any queen, king or ace, any heart, and your jack gets lonely.",
            },
            { id: "k64", label: "[Kc 6d 2s]", in: "later" },
          ],
          explain:
            "Can the next card take away the hand that's paying? If yes, collect now. If the board's asleep, a turn check costs you little.\n\nIt doesn't earn anything by itself, though. For the river to be the better street, the check has to change something: they bet at you because you looked weak, or they call a hand they'd have folded. If this person does neither, flop and turn is fine on the quiet ones too.",
        },
      ],
    },
    {
      id: "kj-dry-line",
      tags: { ...IN_100, level: 2, street: "turn", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "kj",
        title: "King-eight on a sleepy board",
        start: {
          table: { spot: kingEightDry, at: onTurn },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["pot-control"],
            kind: "act",
            prompt:
              "You bet king-eight on [Kd 7s 2h] and got called. The turn is the [7h] and they check. $41.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Two bets in the hand and one's in. The sevens just got better, and nothing on the river is likely to hurt you. Spend the other one there.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "Pocket pairs and a few worse kings call. So do every seven and every better king. It's about as good as checking.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "The pocket pairs leave. Sevens and better kings stay, and there's your whole audience.",
              },
            ],
            explain:
              "Level, and that's the point: with this hand on this board you lose nothing by waiting. With king-queen you would, because king-queen has three bets in it against somebody who calls.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "start",
            say: "You check. The river is the [4s] and they check again.",
            table: { spot: kingEightDry },
            question: {
              id: "river",
              think: "choose",
              concepts: ["thin-value", "value-target"],
              kind: "act",
              prompt: "$41. Last street.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "You skipped a street on the understanding that you'd bet this one.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.65,
                  verdict: "best",
                  why: "A seven would mostly have bet by now. Nines, sixes, fives and king-six call to see. So do king-nine and king-ten, and you still win six in ten.",
                },
                {
                  id: "huge",
                  act: "bet",
                  size: 2,
                  verdict: "wrong",
                  why: "The pairs leave and the better kings don't. When they call $80 you're winning half the time, so it earns nothing.",
                },
              ],
              explain:
                "Two checks from them took the sevens out, mostly. Your turn check made the rest think you had nothing. Bet two of two.",
            },
            shift:
              "Your hand's the same and the board's the same. They had a chance to bet a seven and didn't, so the list that beats you got shorter.",
          },
        ],
        lesson:
          "The line is flop, check, river. If you leave out the last part, all you did was check.",
      },
    },
    {
      id: "small-or-big",
      tags: { ...IN, level: 2, street: "river", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "river-size",
        title: "You checked the turn and they bet",
        start: {
          table: { spot: riverStab },
          question: {
            id: "small",
            think: "read",
            concepts: ["bet-sizing-tell"],
            kind: "choice",
            prompt: "Ten-eight, a quiet river, a rec bets $45 into $102. What's most of that?",
            options: [
              {
                id: "mix",
                label: "Missed draws, sixes and a few careful queens",
                verdict: "best",
                why: "Small means hope, or a pair with a question.",
              },
              {
                id: "queens",
                label: "Queens that want to be paid",
                verdict: "wrong",
                why: "Those tend to ask for more than $45.",
              },
              {
                id: "monster",
                label: "A set that's been waiting for you",
                verdict: "wrong",
                why: "Through a flop with two spades on it? They'd have raised.",
              },
            ],
            explain: "You beat about half of it and you need a quarter. Call.",
          },
        },
        twists: [
          {
            id: "big",
            changes: "size",
            from: "start",
            say: "Same river. They bet $100.",
            table: { spot: riverBig },
            question: {
              id: "big",
              think: "choose",
              concepts: ["bet-sizing-tell", "bluff-catcher"],
              kind: "act",
              prompt: "$100 into $102.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Now it's queens. Missed draws at this level rarely come with a hundred dollars attached.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You need one in three and you're getting about one in four. Close enough to hurt, slowly.",
                },
              ],
              explain:
                "You gave them rope, and some of them use it for $45. The ones who bet $100 brought a hand. If you've seen this rec bet big with nothing, go ahead and call.",
            },
            shift:
              "Your line and your hand are the same, and so is what they could have had before they bet. The size did the sorting.",
          },
        ],
        lesson:
          "Checking the turn commits you to listening on the river. It doesn't commit you to calling.",
      },
    },
    {
      id: "a8-checked",
      table: { spot: checkedThrough },
      tags: { ...IN_100, level: 2, street: "river", players: ["rec"] },
      questions: [
        {
          id: "what-now",
          think: "choose",
          concepts: ["thin-value"],
          kind: "act",
          prompt:
            "Second pair. You bet the flop, checked the turn, and nobody's done anything since. $41.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You win three in four of these at showdown. Look at who calls a bet, though, and it's a different story.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Worse eights and pocket sevens call. So does every shy jack, and the two lists are about the same length. You'd be betting to break even.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "$60 gets you jacks and an education.",
            },
          ],
          explain:
            "Checking the turn gives you the chance to bet the river. It doesn't oblige you to. Here about half of what calls is a jack that never felt sure of itself, so there's nothing in it. If you'd watched this person bet every jack they ever had, the jacks would be gone and you could bet happily.",
        },
      ],
    },
    {
      id: "aq-flush",
      tags: { ...IN, level: 2, street: "turn", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "aq-clubs",
        title: "Top pair and the wrong card",
        start: {
          table: { spot: flushTurn },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["scare-card", "barrel"],
            kind: "act",
            prompt:
              "[Ad Qs] on [Qc 8c 5d]. They called $15. The turn is the [2c] and they check. $51.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Nothing terrible happens. Queens and eights just saw a card they'd have paid for.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Worse queens, eights, and anybody with one big club. They outnumber the flushes by a long way.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "Queen-ten gets nervous and flushes don't. This is the size where the scary card starts working against you.",
              },
            ],
            explain:
              "The third club is a real card, and it's still only one card. About one call in ten is a flush. The rest are the people who were paying you a street ago. Bet, a bit smaller than you'd planned.",
          },
        },
        twists: [
          {
            id: "raised",
            changes: "action",
            from: "start",
            say: "You bet $25. They make it $85.",
            table: { spot: flushRaise },
            question: {
              id: "raised",
              think: "choose",
              concepts: ["check-raise", "scare-card"],
              kind: "act",
              prompt: "$60 more, for a $161 pot.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "A rec who called the flop and raises when the flush comes in has it, or two pair at the least.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You need to be good better than one time in four. Name the worse hand that raises here.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "They aren't folding a flush, and there's nothing else in there.",
                },
              ],
              explain:
                "The good part of betting is that you were told. If you'd checked, you'd be finding this out on the river for more.",
            },
            shift:
              "Your hand was worth a bet and isn't worth a raise. Both of those were true before you put the $25 out.",
          },
        ],
        lesson:
          "The flush card didn't make your hand bad. It made it smaller. Bet smaller, and believe the raise.",
      },
    },
    {
      id: "jt-barrel",
      table: { spot: secondBarrel },
      tags: { ...IN, level: 3, street: "turn", players: ["reg"] },
      questions: [
        {
          id: "what-card-did",
          think: "read",
          concepts: ["barrel", "scare-card"],
          kind: "choice",
          prompt:
            "You bet a flush draw on [Kh 8h 3c] and the reg called. The turn is the [Qs]. What did it do?",
          options: [
            {
              id: "both",
              label: "Gave you a straight draw, and their eights a headache",
              verdict: "best",
              why: "Aces and nines make a straight now, on top of the hearts. And an eight has two overcards to worry about.",
            },
            {
              id: "them",
              label: "Helped them: king-queen and queen-eight got there",
              verdict: "wrong",
              why: "A few hands. Eights, threes, nines and tens are more of what calls a small flop bet.",
            },
            {
              id: "nothing",
              label: "Nothing. You still have a flush draw",
              verdict: "wrong",
              why: "You've got a lot more than that: fifteen cards instead of nine.",
            },
          ],
          explain:
            "It did two good things at once. Turn cards like this are what second bets are for.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff", "barrel"],
          kind: "act",
          prompt: "$41. This reg folds small pairs on turns.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "A free look at fifteen outs is pleasant. You're giving up folds you've watched them make.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$10 doesn't bother an eight. If you want folds, ask for them.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Better hands fold, and when they don't you have about one river in three.",
            },
          ],
          explain:
            "Not momentum: you can name what folds and what comes in. Against a station you'd take the free card, since nothing folds.",
        },
      ],
    },
    {
      id: "good-for-line",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-line",
          think: "goal",
          concepts: ["pot-control", "showdown-value"],
          kind: "sort",
          prompt:
            "You bet [Kd 8c 3s] and a rec called. A quiet turn. Who checks and who keeps betting?",
          buckets: [
            { id: "bet", label: "Bets again" },
            { id: "check", label: "Checks, bets or calls the river" },
          ],
          items: [
            { id: "aa", label: "A-A", in: "bet" },
            { id: "kq", label: "K-Q", in: "bet" },
            {
              id: "threes",
              label: "3-3",
              in: "bet",
              why: "Especially this one. You need all three streets.",
            },
            {
              id: "k9",
              label: "K-9",
              in: ["check", "bet"],
              why: "Right on the edge. Either works.",
            },
            { id: "a8", label: "A-8", in: "check" },
            { id: "tt", label: "T-T", in: "check" },
          ],
          explain:
            "The check belongs to the middle. If you find yourself making it with aces because you saw somebody clever do it, look at what they had.",
        },
      ],
    },
    {
      id: "say-turn",
      table: { spot: kingQueen },
      tags: { ...IN_100, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "plan",
          think: "choose",
          concepts: ["barrel"],
          kind: "say",
          prompt:
            "You're about to bet this turn. Say who calls, which rivers you'll bet again, and which one stops you.",
          model:
            "Nines, worse kings and pocket tens call. On a deuce, a four, anything small, I bet again for the same people. An ace slows me down because the nines stop paying. A nine slows me down because they start winning. If I'm raised now, I'm folding to this person.",
          points: [
            "Two or more worse hands that called the flop",
            "You counted: this hand has a third bet in it",
            "A river that takes the payers away, or helps them",
            "What you do if they raise",
          ],
          explain:
            "If you can say the river before you bet the turn, you won't be betting the river because you bet the turn.",
        },
      ],
    },
  ],
};

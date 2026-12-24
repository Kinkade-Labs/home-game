import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { STRETCHED, STRONG } from "./ranges";

/** Against somebody who folds: the bottom of the strong list calls, and three bluffs go in. */
const POLAR_VALUE = "JJ+, AQs+, AKo";
const POLAR_BLUFFS = "A3s-A5s";
const POLAR_CALLS =
  "22-TT, A9s-AJs, A2s, A6s-A8s, KTs+, QTs+, JTs, T9s, 98s, 87s, 76s, AJo-AQo, KQo";

const aceFiveReg: Spot = {
  id: "preflop.ace-five-reg-open",
  stack: 300,
  hero: "BTN",
  cards: "Ad 5d",
  villains: {
    CO: {
      type: "reg",
      notes: "Opens a lot of cutoffs. Lets most of them go when somebody re-raises.",
    },
    SB: { type: "rec", notes: "Hasn't re-raised tonight." },
    BB: {
      type: "rec",
      notes: "Hasn't re-raised tonight. Lets his blind go when it gets expensive.",
    },
  },
  line: { pre: "CO raise 10" },
};
const aceFiveRec = vary(aceFiveReg, {
  id: "preflop.ace-five-rec-open",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Raises when it's folded to him with anything pretty. Has called every re-raise tonight.",
    },
  },
});
const kingQueenReg = vary(aceFiveReg, { id: "preflop.king-queen-suited-reg", cards: "Kd Qd" });
const aceQueenRec = vary(aceFiveRec, { id: "preflop.ace-queen-rec-open", cards: "As Qh" });

const jacksSmallBlind: Spot = {
  id: "preflop.jacks-small-blind-size",
  hero: "SB",
  cards: "Jd Js",
  villains: { BTN: { type: "rec", notes: "Raises a lot of buttons, doesn't like folding." } },
  line: { pre: "BTN raise 15" },
};
const aceQueenButton: Spot = {
  id: "preflop.ace-queen-button-size",
  hero: "BTN",
  cards: "As Qh",
  villains: { HJ: { type: "rec" } },
  line: { pre: "HJ raise 12" },
};
const sevenSixSuited: Spot = {
  id: "preflop.five-four-whale-open",
  stack: 300,
  hero: "BTN",
  cards: "5c 4c",
  villains: {
    HJ: { type: "whale", notes: "Hasn't folded before the flop since he sat down." },
  },
  line: { pre: "HJ raise 10" },
};

const tensThree: Spot = {
  id: "preflop.tens-loose-open",
  stack: 300,
  hero: "BTN",
  cards: "Ts Tc",
  villains: {
    CO: { type: "rec", notes: "Raises a lot of cutoffs and calls when somebody raises back." },
  },
  line: { pre: "CO raise 10" },
};
const tensNit = vary(tensThree, {
  id: "preflop.tens-nit-open",
  villains: { CO: { type: "nit", notes: "Plays about one hand in twelve." } },
});
const tensReg = vary(tensThree, {
  id: "preflop.tens-reg-open",
  villains: {
    CO: { type: "reg", notes: "Steals plenty from here. Folds or re-raises, seldom calls." },
  },
});

const aceFourManiac: Spot = {
  id: "preflop.ace-ten-maniac-open",
  stack: 250,
  hero: "BTN",
  cards: "Ah Th",
  villains: {
    CO: {
      type: "maniac",
      notes: "Raising half his hands. When somebody re-raises, he calls or shoves.",
    },
  },
  line: { pre: "CO raise 15" },
};

export const THREE_BET_SHAPE: Lesson = {
  id: "preflop.three-bet-shape",
  title: "Good, better, best… or best and worst",
  asks: "Which hands do I re-raise, and how much?",
  summary: "Two shapes, and one question that picks between them: can this person fold?",
  teaches: ["linear", "polar"],
  steps: [
    {
      id: "ace-five",
      title: "Ace-five, and an odd idea",
      table: { spot: aceFiveReg },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $300 each. A {reg} opens the cutoff to $10. You're on the button with [Ad 5d]. You could call; it's a fine hand to call with.\n\nTap his seat and read what you've seen of him before you choose.",
        },
        {
          kind: "question",
          question: {
            id: "ace-five-move",
            think: "choose",
            concepts: ["3-bet", "polar", "fold-equity"],
            kind: "act",
            prompt: "$13 in the middle, $10 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "He opens a lot here, you've got the button, and the hand makes the best flush.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Solid. It wins its share. It doesn't use what you know about him, though.",
              },
              {
                id: "raise",
                act: "raise",
                to: 30,
                verdict: "best",
                why: "He opens wide, lets go nearly every time, and the blinds are quiet. When he does call, you've still got an ace, a suit and the button.",
              },
            ],
            explain:
              "With this hand the re-raise is a bluff with a parachute. It makes money because he folds, and it survives when he doesn't. Change the man in the cutoff and the whole idea falls over, which we'll do shortly.",
          },
        },
      ],
    },
    {
      id: "two-shapes",
      title: "Two shapes",
      blocks: [
        {
          kind: "text",
          text: "Line up every hand you'd think about playing, best to worst. There are two sensible ways to choose which ones re-raise.\n\n{linear|Linear}: start at the top and go down until it stops being worth it. Good, better, best.\n\n{polar|Polar}: take the very top, then *skip*, and add a few from near the bottom. The middle just calls.",
        },
        {
          kind: "spectrum",
          title: "Your playable hands, best on the left",
          rows: [
            {
              label: "Linear",
              parts: [
                { label: "Strong and good", share: 35, tone: "value", does: "Re-raise" },
                {
                  label: "Pretty, not strong",
                  share: 40,
                  tone: "medium",
                  does: "Call, on the button",
                },
                { label: "The rest", share: 25, tone: "air", does: "Fold" },
              ],
            },
            {
              label: "Polar",
              parts: [
                { label: "The very best", share: 20, tone: "value", does: "Re-raise" },
                { label: "Good and pretty", share: 48, tone: "medium", does: "Call" },
                {
                  label: "A few suited aces",
                  share: 7,
                  tone: "accent",
                  does: "Re-raise as a bluff",
                },
                { label: "The rest", share: 25, tone: "air", does: "Fold" },
              ],
            },
          ],
          note: "Rough shares, to show where the gap goes.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "One question picks the shape",
          text: "Can this person fold to a re-raise? If they call too much, go linear, because worse hands pay you. If they fold a decent amount, polar works, because now a bluff has a job.",
        },
      ],
    },
    {
      id: "middle-calls",
      title: "Why the middle just calls",
      table: { spot: kingQueenReg },
      blocks: [
        {
          kind: "text",
          text: "Same reg, and this time you have [Kd Qd]. It's a much better hand than ace-five, so it's tempting to raise it for value. Follow it one step further. Say he folds about three opens in four when he's re-raised. Which ones?",
        },
        {
          kind: "question",
          question: {
            id: "reraise-reaction",
            think: "predict",
            concepts: ["polar", "3-bet"],
            kind: "sort",
            prompt: "You make it $30. What does this reg do with each of these?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "stays", label: "Calls or raises" },
            ],
            items: [
              { id: "kto", label: "K-T and K-J offsuit", in: "folds" },
              { id: "qto", label: "Q-T and Q-J offsuit", in: "folds" },
              { id: "a8", label: "A-8 to A-T offsuit", in: "folds" },
              { id: "smalls", label: "6-5 suited, 7-5 suited", in: "folds" },
              { id: "aq", label: "A-Q and A-K", in: "stays" },
              { id: "jj", label: "J-J, Q-Q, K-K, A-A", in: "stays" },
              { id: "tens", label: "T-T and 9-9", in: "stays" },
            ],
            explain:
              "The worse kings and queens go away, and those were the hands you'd have made money from. What stays is mostly A-K, A-Q and pairs. K-Q suited has about 33% against that. If you just call, all the dominated hands are still in the pot with you.",
          },
        },
        {
          kind: "text",
          text: "That's the reason for the hole in a polar range. A middling hand wins by being called by worse, and against someone who folds, the re-raise is exactly what stops it happening. Ace-five doesn't mind. It was hardly ahead of anything that stays.",
        },
      ],
    },
    {
      id: "why-ace-five",
      title: "Why that ace?",
      table: { spot: aceFiveReg },
      blocks: [
        {
          kind: "text",
          text: "If you're going to bluff, why not with seven-deuce? Because he calls sometimes, and because of the ace.",
        },
        {
          kind: "question",
          question: {
            id: "aces-left",
            think: "read",
            concepts: ["blocker", "combo"],
            kind: "number",
            prompt:
              "Nobody holding an ace: there are 6 combos of A-A and 16 of A-K. You hold the [Ad]. How many of those 22 are left?",
            hint: "Three aces left. Pairs of three cards, then three aces with four kings.",
            answer: 15,
            within: 0,
            unit: "combos",
            explain:
              "3 of A-A and 12 of A-K: 15. One card in your hand took a third off the hands that'd raise you again. That's a {blocker} doing something useful. It's still a tiebreaker. It can't turn a caller into a folder.",
          },
        },
        {
          kind: "math",
          title: "Does the bluff work often enough?",
          lines: [
            {
              say: "$30 to win the $13 out there, on folds alone",
              sum: "30 / (30 + 13)",
              is: 70,
              unit: "%",
            },
            {
              say: "If he opens about 330 combos and plays on with 90, he folds",
              sum: "240 / 330",
              is: 73,
              unit: "%",
            },
            {
              say: "The blinds have to fold as well. Give each a real hand 3 times in 100",
              sum: "(240 / 330) * 0.97 * 0.97",
              is: 68,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "So the folds nearly pay for it by themselves. What tips it into profit is the times he calls, because then you've got the button, an ace and a suit in a pot he isn't sure about. That's why the hand matters, and why it needs *this* man and quiet blinds. If he folded half the time you'd be giving money away, whatever you held.\n\nPick bluffs from hands *just* short of being a good call: small suited aces first. Hands you'd never have played don't become good because you're feeling creative.",
        },
      ],
    },
    {
      id: "the-grids",
      title: "The strong list, bent",
      blocks: [
        {
          kind: "range",
          title: "On the button against a reg who folds",
          layers: [
            { label: "Call", range: POLAR_CALLS, tone: "medium" },
            { label: "Re-raise, for value", range: POLAR_VALUE, tone: "value" },
            { label: "Re-raise, as a bluff", range: POLAR_BLUFFS, tone: "accent" },
          ],
          note: "44 combos for value, 12 bluffs. Tens, A-Q offsuit, A-J suited and K-Q suited slid down from the strong list into the calls.",
        },
        {
          kind: "range",
          title: "Against somebody who raises a lot and won't fold",
          layers: [
            {
              label: "The stretched list, when they're this loose",
              range: STRETCHED,
              tone: "medium",
            },
            { label: "The strong list", range: STRONG, tone: "value" },
          ],
          note: "No bluffs anywhere. It just goes further down. The last few, K-T and Q-J suited, are there because you've got the button.",
        },
        {
          kind: "text",
          text: "A solver plays something like the first grid from the button against a good opponent. You'll use it a few times a night at most. The second one is for nearly everyone else, from any seat, because at $1/$2 people don't raise in order to fold.\n\nMost of them don't raise a third of their hands, either. Against somebody who raises an ordinary amount and won't fold, the strong list is plenty, and even that has a soft end. Here's what's left when a rec raises the cutoff and then calls you.",
        },
        {
          kind: "compare",
          head: ["You re-raise", "Against what he raises", "Against what stays"],
          rows: [
            ["T-T", "59%", "56%"],
            ["A-Q", "56%", "51%"],
            ["A-J suited", "54%", "48%"],
            ["K-Q suited", "49%", "44%"],
          ],
          note: "He raises about one hand in six and lets about one in three of those go. Tens and A-Q make money when they're called. A-J and K-Q suited need the folds and the button as well.",
        },
      ],
    },
    {
      id: "who-folds",
      title: "Who gets the bluffs?",
      blocks: [
        {
          kind: "question",
          question: {
            id: "six-people",
            think: "predict",
            concepts: ["linear", "polar", "fold-equity"],
            kind: "sort",
            prompt:
              "Each of these opens to $10 and you have the button. Do any bluffs belong in your re-raise?",
            buckets: [
              { id: "some", label: "A few bluffs" },
              { id: "none", label: "Good hands only" },
            ],
            items: [
              { id: "reg", label: "A reg who opens wide and folds to re-raises", in: "some" },
              {
                id: "sticky-reg",
                label: "A reg who never believes you",
                in: "none",
                why: "The label says he can fold. He's shown you he won't.",
              },
              { id: "rec", label: "A rec who came to see flops", in: "none" },
              {
                id: "nit",
                label: "A nit who raised from the first seat",
                in: "none",
                why: "He can fold. But look what he opened with up there: hardly any of it is a hand he'd want to fold.",
              },
              { id: "whale", label: "A whale", in: "none" },
              {
                id: "maniac",
                label: "A maniac",
                in: "none",
                why: "He opens lots he should fold, then doesn't. Bring better hands and more of them.",
              },
            ],
            explain:
              "A bluff needs two things: hands in their range that ought to fold, and a person who'll fold them. The nit up front is missing the first. (He doesn't loosen up much on the button either, so don't go looking for it there.) Most people are missing the second. That mostly leaves a certain kind of reg.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Bluffing the man who came for a flop",
          text: "The classic: you've learned that ace-five suited is a bluffing hand, so you re-raise it against someone who's called every re-raise since Christmas. It isn't a bluffing hand. It's a hand that bluffs well against people who fold.",
        },
      ],
    },
    {
      id: "how-much",
      title: "How much?",
      table: { spot: jacksSmallBlind },
      blocks: [
        {
          kind: "text",
          text: "Start with **three times their raise when you'll act last, four times when you'll act first**. You charge more from the blinds because you want a shorter hand, and you'd like him to fold a bit more often.",
        },
        {
          kind: "question",
          question: {
            id: "size-from-blind",
            think: "choose",
            concepts: ["3-bet", "out-of-position"],
            kind: "number",
            prompt: "The button makes it $15 and you have jacks in the small blind. How much?",
            answer: 60,
            within: 7,
            unit: "$",
            explain:
              "Four times is $60. From the button against the same raise you'd say $45. Then adjust for the person: this one doesn't like folding, so with jacks $65 or $70 is even better.",
          },
        },
        {
          kind: "text",
          text: "Going bigger with value and smaller with bluffs works on people who aren't keeping track. In a group that plays together every week, somebody is, so use one size against them and save the big one for the visitors.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Swap the man, swap the hand",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-five",
            title: "On the button, facing $10",
            start: {
              table: { spot: aceFiveReg },
              question: {
                id: "start",
                think: "choose",
                concepts: ["polar"],
                kind: "act",
                prompt: "Ace-five suited, against the reg who folds.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "Too good a hand and too good a seat.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "A good call and a better bluff.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 30,
                    verdict: "best",
                    why: "He lets go, and you're fine when he doesn't.",
                  },
                ],
                explain: "The raise is aimed at the hands he folds.",
              },
            },
            twists: [
              {
                id: "rec",
                changes: "player",
                from: "start",
                say: "The reg's seat is taken by a **rec** who likes raising the cutoff and has called every re-raise tonight.",
                table: { spot: aceFiveRec },
                question: {
                  id: "rec",
                  think: "choose",
                  concepts: ["linear", "fold-equity"],
                  kind: "act",
                  prompt: "Still ace-five.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "No harm in it. You'll get him with a better hand soon.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Cheap look at a flop, in position, with a hand that can make the best flush against someone who pays.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 30,
                      verdict: "wrong",
                      why: "He calls. Now it's a $63 pot and your plan was for him to leave.",
                    },
                  ],
                  explain:
                    "The hand's worth the same in a showdown. The part of its value that came from him folding is gone, because he doesn't.",
                },
                shift:
                  "The cards, the seat and the $10 are the same. The bluff was worth making because the reg lets go. This man came to see the flop.",
              },
              {
                id: "aq-rec",
                changes: "cards",
                from: "last",
                say: "Same rec. You pick up [As Qh].",
                table: { spot: aceQueenRec },
                question: {
                  id: "aq-rec",
                  think: "choose",
                  concepts: ["linear", "domination"],
                  kind: "act",
                  prompt: "He's made it $10 again.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You're ahead of what he raises, with the button.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Good hand, good seat, small pot. He'd have paid for a bigger one.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 32,
                      verdict: "best",
                      why: "He brings A-J, A-T, K-Q and all their friends along, and you're the one with the better kicker.",
                    },
                  ],
                  explain:
                    "Linear: good, better, best. A-Q is in the “better” part. You're 56% against what he raised, still a shade ahead of what he calls with, and you've got the button.",
                },
                shift:
                  "Against him the bluffing hand calls and the good hand raises. Nothing clever: the person who calls gets the good hands.",
              },
              {
                id: "kq-reg",
                changes: "cards",
                from: "start",
                say: "The **reg** who folds is back in the cutoff, as at the start. This time you've got [Kd Qd].",
                table: { spot: kingQueenReg },
                question: {
                  id: "kq-reg",
                  think: "choose",
                  concepts: ["polar", "cold-call"],
                  kind: "act",
                  prompt: "$10 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "It's a very good hand to call with.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "K-J, K-T, Q-J and Q-T all stay in, and you act after him.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 30,
                      verdict: "fine",
                      why: "You'll win $13 most of the time. It's a decent bluff with a hand that didn't need to be one.",
                    },
                  ],
                  explain:
                    "The raise folds what you beat and keeps what beats you. The call does the opposite.",
                },
                shift:
                  "Better hand than ace-five, quieter play. Against someone who folds, it's what *they* throw away that decides what you raise.",
              },
            ],
            lesson:
              "Against the man who folds, the worst of your three hands raised and a better one called. Against the man who doesn't, it went the other way. Ask what the re-raise makes them do with the hands you beat.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Can they fold to a re-raise? No: good, better, best. Yes, and they open wide: the best hands and a few suited aces.",
    "Most people you play are a no.",
    "Hands in the middle call when a re-raise would only fold what they beat.",
    "Three times their raise in position, four times out of it.",
  ],
  drills: [
    {
      id: "paint-linear",
      tags: { level: 2 },
      questions: [
        {
          id: "paint-sticky",
          think: "choose",
          concepts: ["linear", "3-bet"],
          kind: "range",
          prompt:
            "Somebody's raising a third of his hands, and he's called every re-raise tonight. You're on the button. Paint your re-raises.",
          must: "88+, ATs+, KQs, AJo+",
          not: "A2s-A7s, A2o-A7o, K2s-K8s, K2o-K9o, Q2s-Q8s, J2s-J8s, T2s-T8s, 92s-97s, 82s-87s, 72s-76s, 62s-65s, 52s-54s, 42s-43s, 32s, Q2o-Q9o, J2o-JTo, T2o-T9o",
          explain:
            "One solid block in the top-left corner and the pairs running down out of it, no islands. If you painted ace-five or seven-six suited, ask what you want him to do when you raise it. Sevens, A-9 suited, K-J, K-T, Q-J suited and A-T offsuit are close and didn't count.",
        },
      ],
    },
    {
      id: "which-shape",
      tags: { level: 1 },
      questions: [
        {
          id: "name-it",
          think: "read",
          concepts: ["linear", "polar"],
          kind: "choice",
          prompt:
            "You find out what someone re-raises with: aces, kings, queens, A-K, 6-5 suited, A-4 suited. He calls with jacks, tens and A-Q. What shape is that?",
          options: [
            {
              id: "linear",
              label: "Linear",
              verdict: "wrong",
              why: "Then jacks and A-Q would be in before 6-5 is.",
            },
            {
              id: "neither",
              label: "Just loose",
              verdict: "wrong",
              why: "It's 40-odd combos, about 3%. He isn't doing it often, he's doing it on purpose.",
            },
            {
              id: "polar",
              label: "Polar",
              verdict: "best",
              why: "The top, a few small ones, and a hole where the good hands should be.",
            },
          ],
          explain:
            "Look for the gap. If the middle hands call and small ones raise, he's thinking about whether you fold.",
        },
      ],
    },
    {
      id: "jacks-size",
      table: { spot: aceQueenButton },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["3-bet", "in-position"],
          kind: "number",
          prompt: "The hijack makes it $12. You're re-raising A-Q on the button. How much?",
          answer: 36,
          within: 5,
          unit: "$",
          explain:
            "Three times, because you'll have position. $25 lets the blinds and everybody's cousin in. $70 is a third of your stack with ace-queen.",
        },
      ],
    },
    {
      id: "better-bluff",
      tags: { level: 2, players: ["reg"] },
      questions: [
        {
          id: "pick-bluff",
          think: "choose",
          concepts: ["polar", "blocker"],
          kind: "choice",
          prompt:
            "You've decided to add one bluff against a reg who opens the cutoff wide and gives up to re-raises. Which hand?",
          options: [
            {
              id: "ajs",
              label: "A-J suited",
              verdict: "wrong",
              why: "That one's happy calling. A re-raise folds A-T and A-9 and keeps A-K.",
            },
            {
              id: "a4s",
              label: "A-4 suited",
              verdict: "best",
              why: "An ace out of his hand, a flush and a few straights in yours, and not a hand you were desperate to call with.",
            },
            {
              id: "j4o",
              label: "J-4 offsuit",
              verdict: "wrong",
              why: "It works when he folds. When he calls, you've got J-4.",
            },
            {
              id: "77",
              label: "7-7",
              verdict: "fine",
              why: "It folds A-9 and K-J, which is worth something. It also turns a perfectly good call into a bluff.",
            },
          ],
          explain: "The best bluff is the best hand that wasn't quite good enough to call.",
        },
      ],
    },
    {
      id: "five-four-whale",
      table: { spot: sevenSixSuited },
      tags: { level: 1, players: ["whale"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["fold-equity", "whale"],
          kind: "act",
          prompt: "$300 each, and it's $10 to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Five-high. Nobody would blame you, and there'll be another whale hand in five minutes.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "On the button, deep enough, and when you make something he'll want to see it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 30,
              verdict: "wrong",
              why: "He hasn't folded before a flop all night. You'd be building a big pot with five-high.",
            },
          ],
          explain:
            "No folds, no bluffs. Whatever a chart says about 5-4 suited, the chart was opening against someone else.",
        },
      ],
    },
    {
      id: "ace-ten-maniac",
      table: { spot: aceFourManiac },
      tags: { level: 2, players: ["maniac"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "shape",
          think: "predict",
          concepts: ["linear", "maniac"],
          kind: "choice",
          prompt:
            "He opens half his hands, and answers a re-raise with a call or a shove. What should your re-raises look like?",
          options: [
            {
              id: "polar",
              label: "Monsters, and a few bluffs to balance them",
              verdict: "wrong",
              why: "Balance is for people who are keeping score. He shoves on your bluffs.",
            },
            {
              id: "only-monsters",
              label: "Queens and up, ace-king, nothing else",
              verdict: "wrong",
              why: "You'd wait an hour and a half for one. A-J is miles ahead of half the deck.",
            },
            {
              id: "wide-good",
              label: "Lots of good hands, straight down from the top",
              verdict: "best",
              why: "He pays with everything, so good hands gain and bluffs drown.",
            },
          ],
          explain: "Loose and unfolding: stretch the list down and leave the bluffs at home.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["3-bet", "maniac"],
          kind: "act",
          prompt: "He's made it $15. $250 each.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "This is a very good hand tonight." },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Letting him bet is a real plan. The blinds may come along, which spoils it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 45,
              verdict: "best",
              why: "A-T suited is ahead of most of what he plays, and you get him alone with the button.",
            },
          ],
          explain:
            "Decide what you'll do about a shove *before* you raise. If the other $205 would make you miserable, call the $15 and let him do the betting.",
        },
      ],
    },
    {
      id: "why-call-queens-up",
      table: { spot: kingQueenReg },
      tags: { level: 2, players: ["reg"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "who-is-left",
          think: "predict",
          concepts: ["polar", "domination"],
          kind: "pick",
          prompt:
            "If you call instead of re-raising, which hands stay in the pot that would've folded?",
          options: [
            { id: "kjo", label: "K-J offsuit", right: true },
            { id: "qts", label: "Q-T offsuit", right: true },
            { id: "a9o", label: "A-9 offsuit", right: true },
            {
              id: "ak",
              label: "A-K",
              right: false,
              why: "He'd have been there either way, probably raising again.",
            },
            { id: "qq", label: "Q-Q", right: false, why: "Also there either way." },
          ],
          explain:
            "Two of those three are drawing to three outs when you both hit. That's who the call is for.",
        },
      ],
    },
    {
      id: "tens-three-people",
      tags: { level: 3, players: ["rec"], street: "pre", depth: "deep" },
      questions: [],
      whatIf: {
        id: "tens",
        title: "Tens, three openers",
        start: {
          table: { spot: tensThree },
          question: {
            id: "rec",
            think: "choose",
            concepts: ["linear"],
            kind: "act",
            prompt: "A loose rec makes it $10, $300 each.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You have about 59% against what he raises.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Nothing wrong with it. He'd have paid $32.",
              },
              {
                id: "raise",
                act: "raise",
                to: 32,
                verdict: "best",
                why: "Eights, A-9 and K-Q all come along behind.",
              },
            ],
            explain: "Value. Worse hands call, lots of them.",
          },
        },
        twists: [
          {
            id: "reg",
            changes: "player",
            from: "start",
            say: "Now it's a reg who steals plenty and answers a re-raise by folding or raising again.",
            table: { spot: tensReg },
            question: {
              id: "reg",
              think: "choose",
              concepts: ["polar", "in-position"],
              kind: "act",
              prompt: "$10 to you.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "Tens on the button against a wide open is a lovely spot.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Keeps in every smaller pair and bad ace, and you never have to face a third raise.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 32,
                  verdict: "fine",
                  why: "Still ahead of him. But he folds the worse hands, and if he makes it $80 you're guessing.",
                },
              ],
              explain:
                "Tens are at the bottom of the strong list. When someone doesn't call re-raises, the bottom of the list becomes the top of your calls.",
            },
            shift:
              "Tens are ahead of both ranges. Against the rec the raise gets paid, against the reg the call does.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Now it's a nit who plays about one hand in twelve.",
            table: { spot: tensNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "set-mining"],
              kind: "act",
              prompt: "$10 to you.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "Too much. You've got a real hand, the button and $290 behind.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Good on low flops, great on a ten, and easy to give up on when he keeps betting a king.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 32,
                  verdict: "wrong",
                  why: "A-J folds. Jacks and up call or raise. You've sorted his range the wrong way round.",
                },
              ],
              explain:
                "Same call as against the reg, for a different reason. There you're keeping weak hands in. Here you're keeping the pot small until you see a flop.",
            },
            shift:
              "The answer matches the last one, and the thinking doesn't. Notice which flops you'd be happy on: any low one against the reg, mostly a ten against the nit.",
          },
        ],
        lesson:
          "Tens didn't change. The re-raise is only worth making for the person who calls it with worse.",
      },
    },
    {
      id: "linear-why",
      tags: { level: 2 },
      questions: [
        {
          id: "say-it",
          think: "goal",
          concepts: ["linear", "value-target"],
          kind: "say",
          prompt:
            "A friend asks why you re-raised A-J last hand and only called with A-5 suited, when “A-5's a standard bluff”. The raiser was a station-ish rec. What do you tell them?",
          model:
            "He calls re-raises, so I want hands that are ahead when he calls. A-J beats his A-9, K-J, J-T and small pairs often enough. A-5 needs him to fold, and he doesn't. Against someone who opens wide and folds, I'd have done it the other way round.",
          points: [
            "You said whether he folds",
            "You named worse hands that call A-J",
            "You said what A-5 needs",
            "You said who you'd do the opposite against",
          ],
          explain:
            "If you can explain it to somebody at the table in two sentences, you can do it with chips in your hand.",
        },
      ],
    },
  ],
};

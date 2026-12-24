import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { queenNine, tags } from "./spots";

const leadsFlushes = vary(queenNine, {
  id: "ranging.queen-nine-leads-flushes",
  villains: {
    CO: {
      type: "rec",
      notes: "When his flush came in earlier he'd bet before the dealer had let go of the card.",
    },
  },
});
const aceOfSpades = vary(queenNine, { id: "ranging.queen-nine-ace-of-spades", cards: "As Qc" });
const looseCaller = vary(queenNine, {
  id: "ranging.queen-nine-whale",
  villains: { CO: { type: "whale", notes: "Called a re-raise with 7-6 suited and enjoyed it." } },
});

const eightSeven: Spot = {
  id: "ranging.eight-seven-hearts",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "8h 7h",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "5h 4c 2h", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "4d", acts: "CO check, BTN bet 95, CO call" },
    river: { card: "6h", acts: "CO check" },
  },
};
const kingQueenEights: Spot = {
  id: "ranging.king-queen-eights",
  hero: "BTN",
  cards: "Kh Qd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 8c 5d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "8s", acts: "BB check" },
  },
};
const aceKingRaised: Spot = {
  id: "ranging.ace-king-turn-raise",
  hero: "CO",
  cards: "Ad Ks",
  villains: { BTN: { type: "nit" } },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Kc 8d 4s", acts: "CO bet 14, BTN call" },
    turn: { card: "Jh", acts: "CO bet 35, BTN raise 110" },
  },
};
const aceKingRaisedManiac = vary(aceKingRaised, {
  id: "ranging.ace-king-turn-raise-maniac",
  villains: {
    BTN: {
      type: "maniac",
      notes:
        "Calls flops with any two big cards: showed Q-J and Q-T that had nothing. Raised two turns tonight with just a straight draw.",
    },
  },
});
const flushCount: Spot = {
  id: "ranging.flushes-one-each",
  hero: "BTN",
  cards: "Qh Qc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 7s 2d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "9c", acts: "BB check, BTN check" },
    river: { card: "4s", acts: "BB check" },
  },
};

const easyOne: Spot = {
  id: "ranging.eight-into-forty-five",
  stack: 250,
  hero: "BTN",
  cards: "Jc Jd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 6s 2c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Qd", acts: "BB check, BTN check" },
    river: { card: "4h", acts: "BB bet 8" },
  },
};

export const COUNT_IT: Lesson = {
  id: "ranging.count-it",
  title: "When it's close, count",
  asks: "Is it mostly hands I beat?",
  summary: "Two piles, how many in each, and which one's bigger. Only when it matters.",
  teaches: ["combo"],
  needs: ["ranging.their-size"],
  steps: [
    {
      id: "gut-first",
      title: "Your gut goes first",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "You know this one. Re-raised pot, [Ac Qc], and the {rec} has called you on [Qs 9s 3c] and on the [8h]. The river's the [2s] and he checks. $407 in the middle.\n\nThree spades, and any jack-ten is a straight. It *looks* awful.",
        },
        {
          kind: "question",
          question: {
            id: "guess",
            think: "read",
            concepts: ["combo", "range"],
            kind: "choice",
            prompt:
              "Quick guess, no counting. For each hand of his that beats you, how many do you beat?",
            options: [
              {
                id: "fewer",
                label: "Fewer than one",
                verdict: "wrong",
                why: "That's the board talking. He'd need the board's best hands to be most of what he plays.",
              },
              {
                id: "two",
                label: "One or two",
                verdict: "fine",
                why: "It's the right answer if you only look at the cards. In a minute you'll look at what he did as well.",
              },
              {
                id: "five",
                label: "Around five or six",
                verdict: "best",
                why: "Few flushes, lots of single pairs, and the big hands told on themselves on the turn.",
              },
            ],
            explain:
              "It's nearer six than one. If you guessed low, good: you've just felt how much a board can lie, and why it's worth having a way to check.",
          },
        },
      ],
    },
    {
      id: "both-piles",
      title: "Count both piles",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "A pair can be dealt six ways, two suited cards four ways, two offsuit ones twelve. Every card you can see takes some away. You did that in Table Math.\n\nPeople usually count one pile, the scary one. It doesn't mean anything until it's next to the other.",
        },
        {
          kind: "question",
          question: {
            id: "sort-river",
            think: "read",
            concepts: ["combo", "range"],
            kind: "sort",
            prompt: "Everything that fits his cards so far. Which pile?",
            buckets: [
              { id: "beats", label: "Beats you" },
              { id: "tie", label: "Same hand" },
              { id: "loses", label: "You beat it" },
            ],
            items: [
              { id: "nines", label: "A-9, T-9", hands: "A9s, T9s", in: "loses" },
              { id: "queens", label: "K-Q, Q-J, Q-T", hands: "KQ, QJs, QTs", in: "loses" },
              { id: "ace-queen", label: "A-Q", hands: "AQ", in: "tie" },
              { id: "pairs", label: "J-J, T-T", hands: "JJ, TT", in: "loses" },
              { id: "straights", label: "J-T, not spades", hands: "JhTh, JdTd, JcTc", in: "beats" },
              { id: "sets", label: "Q-Q, 9-9, 8-8", hands: "QQ, 99, 88", in: "beats" },
              {
                id: "flushes",
                label: "Spades: A-K, A-J, A-T, K-J, K-T, J-T",
                hands: "AsKs, AsJs, AsTs, KsJs, KsTs, JsTs",
                in: "beats",
              },
            ],
            explain:
              "16 beat you, 29 don't, 6 are the same hand. That's what the *cards* allow: a bit under two to one your way. Now for the half people forget.",
          },
        },
      ],
    },
    {
      id: "second-cut",
      title: "Cards take a few. Actions take them all",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "Most of those 16 had a chance to say something and didn't.\n\nThe sets of queens and nines called on a two-spade flop. The eights and the straights called $80 on a scary turn. This man raises those. So take them out.",
        },
        {
          kind: "math",
          title: "What's left",
          lines: [
            { say: "Beats you, going by the cards", sum: "6 + 3 + 7", is: 16 },
            {
              say: "Take out J-T, all four suits. He'd have raised the turn",
              sum: "16 - 4",
              is: 12,
            },
            {
              say: "Take out the sets. They'd have raised the flop or the turn",
              sum: "12 - 7",
              is: 5,
            },
            {
              say: "You beat K-Q, Q-J, Q-T, the nines, jacks and tens",
              sum: "8 + 4 + 5 + 12",
              is: 29,
            },
            { say: "So for each one that beats you, you beat", sum: "29 / 5", is: 5.8 },
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "Two cuts",
          text: "Cards you can see take away one combo here and two there. What he *did* takes away whole hands. If you only make the first cut, you'll scare yourself every time.",
        },
      ],
    },
    {
      id: "one-suit-one-hand",
      title: "Flushes are one each",
      table: { spot: flushCount },
      blocks: [
        {
          kind: "text",
          text: "Flushes scare people because there seem to be so many of them. Here's the shortcut. A suited hand comes in four suits and only one of them is the flush. So don't count combos at all. Count **which suited hands this person plays**, one point each, and skip any that use a card you can see.",
        },
        {
          kind: "question",
          question: {
            id: "ace-flushes",
            think: "read",
            concepts: ["combo", "flush-draw"],
            kind: "number",
            prompt:
              "One raise before the flop, and this rec plays every suited ace. She'd have re-raised A-K. How many flushes with the ace of spades can she have on [Ks 7s 2d 9c 4s]?",
            hint: "A-Q, A-J, A-T, and on down. The seven, the four and the king of spades are on the board.",
            answer: 9,
            within: 0,
            unit: "combos",
            explain:
              "A-Q, A-J, A-T, A-9, A-8, A-6, A-5, A-3, A-2: nine. Add her Q-J, J-T, T-9, 9-8 sort of hands and you get to about 21 flushes in all.",
          },
        },
        {
          kind: "text",
          text: "Now put it next to something. In that same range there are 38 combos of a king: K-Q, K-J, K-T and a few suited ones. So even here, with a loose player and three spades up, one pair of kings outnumbers the flush nearly two to one.\n\nThen do the second cut. Would she have called two bets with K-8? Would she be checking a flush?",
        },
      ],
    },
    {
      id: "the-ratio",
      title: "The answer is a comparison",
      blocks: [
        {
          kind: "text",
          text: "Five flushes. Is that a lot? It isn't a question you can answer. Five flushes next to four other hands is a disaster. Five next to twenty-nine is Tuesday.\n\nSo never stop at one number. Say it as a pair: “five that beat me, twenty-nine that don't”.",
        },
        {
          kind: "question",
          question: {
            id: "which-ratio",
            think: "read",
            concepts: ["combo"],
            kind: "choice",
            prompt: "Four rivers. Where are you in the most trouble?",
            options: [
              {
                id: "nine-forty",
                label: "9 hands beat you, 40 don't",
                verdict: "wrong",
                why: "Three times as many bad hands and you're in much better shape.",
              },
              {
                id: "sixteen-eighty",
                label: "16 hands beat you, 80 don't",
                verdict: "wrong",
                why: "Five to one. It's the biggest number on the list and the least of your worries.",
              },
              {
                id: "six-twentyfour",
                label: "6 hands beat you, 24 don't",
                verdict: "wrong",
                why: "Four to one your way.",
              },
              {
                id: "three-four",
                label: "3 hands beat you, 4 don't",
                verdict: "best",
                why: "Beaten nearly half the time. The three looks harmless on its own.",
              },
            ],
            explain:
              "Tight lists are the dangerous ones, because there's so little to dilute the bad news. It's why a nit's three sets are scarier than a whale's ten.",
          },
        },
        {
          kind: "tool",
          tool: "combos",
          title: "Count a group yourself",
          preset: { range: "KQ, QJs, QTs, A9s, T9s, JJ, TT", dead: "Ac Qc Qs 9s 3c 8h 2s" },
        },
      ],
    },
    {
      id: "change-one-guess",
      title: "Now try to break it",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "29 to 5 looks very exact. It isn't. It's careful arithmetic sitting on top of some guesses: that he raises straights, that he plays only good suited cards, that tens would still be here.\n\nSo don't polish the count. **Change one guess and see if you'd do anything different.** Say he *doesn't* raise the turn with his straights and eights. Then it's 12 against 29. Still ahead more than two to one. Same plan. Stop counting and get on with it.",
        },
        {
          kind: "question",
          question: {
            id: "which-guess",
            think: "read",
            concepts: ["combo", "read"],
            kind: "choice",
            prompt: "Which wrong guess would hurt this count the most?",
            options: [
              {
                id: "one-more-flush",
                label: "He'd play Q-J of spades as well",
                verdict: "wrong",
                why: "The queen of spades is on the board. Even if it weren't, it's one combo.",
              },
              {
                id: "set-of-twos",
                label: "He might have 2-2",
                verdict: "wrong",
                why: "Three combos that would've had to call three bets with nothing. Forget them.",
              },
              {
                id: "pairs-folded",
                label: "He folded his jacks, tens and nines on the turn",
                verdict: "best",
                why: "That takes 17 out of the pile you beat: 12 against 5. The count loses more there than anywhere.",
              },
            ],
            explain:
              "People argue about the pile that beats them. The other pile is bigger, so it's where a mistake costs more. Ask if the hands you're beating are really still there.",
          },
        },
      ],
    },
    {
      id: "when-to",
      title: "When to bother",
      blocks: [
        {
          kind: "text",
          text: "Counting takes twenty seconds and some of your attention, so spend it where it buys something. There's an easy test: **does your answer flip when you change your mind about one thing?** If yes, it's close, so count. If you'd do the same either way, you're done already.",
        },
        {
          kind: "question",
          question: {
            id: "worth-counting",
            think: "read",
            concepts: ["combo"],
            kind: "sort",
            prompt: "Count it, or just play?",
            buckets: [
              { id: "count", label: "Count it" },
              { id: "play", label: "Just play" },
            ],
            items: [
              {
                id: "reg-river",
                label: "A reg bets the pot on the river and you have top pair",
                in: "count",
              },
              {
                id: "nuts",
                label: "You have the best possible hand",
                in: "play",
                why: "Count what *calls*, maybe. Not what beats you.",
              },
              {
                id: "shove",
                label: "All in for $400 with an {overpair}, and you've changed your mind twice",
                in: "count",
                why: "Changing your mind twice is what close feels like.",
              },
              {
                id: "nit-raise",
                label: "One pair. A nit raises your turn bet",
                in: "play",
                why: "You know. Counting won't make it better.",
              },
              {
                id: "tiny",
                label: "$15 to call for a $122 pot, with a decent pair",
                in: "play",
                why: "You need about one win in eight.",
              },
              {
                id: "paired",
                label: "Top pair, the second eight comes on the river, and a rec bets half the pot",
                in: "count",
                why: "How many eights got here, next to how many kings? That's a real question with a real answer.",
              },
            ],
            explain:
              "Most hands you can do in groups: “worse queens, some spades, not much else”. The count is for the few where the groups look about the same size.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Forty combos of nonsense",
          text: "A count feels like proof. If the list was wrong, though, it's precise proof of the wrong thing. When you catch yourself doing long sums, go back a step and ask if you believe the list.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same river, different sums",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "river-count",
            title: "Three spades, checked to you",
            start: {
              table: { spot: queenNine },
              question: {
                id: "start",
                think: "read",
                concepts: ["combo"],
                kind: "number",
                prompt:
                  "5 hands beat your A-Q, 6 are the same, 29 lose. What share of the time are you beaten?",
                hint: "Five out of all forty.",
                answer: 12.5,
                within: 2.5,
                unit: "%",
                explain: "5 ÷ 40 is one in eight. On a board where most people would say “half”.",
              },
            },
            twists: [
              {
                id: "leads",
                changes: "player",
                from: "start",
                say: "You remember something. When this man's flush came in earlier he'd bet before the dealer let go of the card.",
                table: { spot: leadsFlushes },
                question: {
                  id: "leads",
                  think: "read",
                  concepts: ["combo", "read"],
                  kind: "choice",
                  prompt: "He's checked. What happens to your five?",
                  options: [
                    {
                      id: "zero",
                      label: "Most of them go: he'd have bet them",
                      verdict: "best",
                      why: "The check is one more action, and it cuts like the others.",
                    },
                    {
                      id: "same",
                      label: "They stay. He could have changed his mind",
                      verdict: "wrong",
                      why: "He could. You've seen him do it one way and never the other.",
                    },
                    {
                      id: "more",
                      label: "He's trapping, so they count double",
                      verdict: "wrong",
                      why: "Hands don't count double. And trapping's what other people do.",
                    },
                  ],
                  explain:
                    "You're down to about one hand that beats you, next to twenty-nine that don't. You can practically see his cards.",
                },
                shift:
                  "The cards, the board and the pot stood still. One thing you'd noticed an hour ago took out nearly the whole losing pile.",
              },
              {
                id: "ace-of-spades",
                changes: "cards",
                from: "start",
                say: "Forget that. He's just an ordinary rec again. But the ace in your hand is the [As].",
                table: { spot: aceOfSpades },
                question: {
                  id: "ace-of-spades",
                  think: "read",
                  concepts: ["blocker", "combo"],
                  kind: "number",
                  prompt:
                    "His five flushes were A-K, A-J, A-T, K-J and K-T of spades. How many can he have now?",
                  hint: "He can't have a card that you're holding.",
                  answer: 2,
                  within: 0,
                  unit: "combos",
                  explain: "Only K-J and K-T. Three of the five needed your ace.",
                },
                shift:
                  "From five to two, which is more than half of them gone. And your plan? The same. You were already beating nearly everything. Next lesson's about when a card like that does change something.",
              },
              {
                id: "whale",
                changes: "player",
                from: "start",
                say: "You've got the [Ac] back. The man in the cutoff is now the whale, who calls re-raises with 7-6 suited and enjoys it.",
                table: { spot: looseCaller },
                question: {
                  id: "whale",
                  think: "read",
                  concepts: ["whale", "combo"],
                  kind: "choice",
                  prompt: "He's got a lot more spades. What happens to the comparison?",
                  options: [
                    {
                      id: "both-grow",
                      label: "Both piles grow, and you're still well ahead",
                      verdict: "best",
                      why: "About 17 flushes. Also Q-J and Q-T offsuit, every nine, and more.",
                    },
                    {
                      id: "much-worse",
                      label: "You're in trouble: three times as many flushes",
                      verdict: "wrong",
                      why: "And twice as many hands you beat. You counted one pile.",
                    },
                    {
                      id: "same",
                      label: "It's identical, five to one",
                      verdict: "wrong",
                      why: "It does get worse, to something over three to one. Suited hands grew faster than the rest.",
                    },
                  ],
                  explain:
                    "17 flushes against 57 queens, nines, jacks and tens. It's a bit over three to one, down from nearly six. Loose people have more of everything, and most of everything isn't a flush.",
                },
                shift:
                  "The number of flushes tripled and it moved you a lot less than it sounds, because the good pile got bigger at the same time.",
              },
            ],
            lesson:
              "What you noticed about him did more than any card did. Count the piles, but keep your eyes open while you do.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Always two numbers: what beats me, what doesn't.",
    "First the cards, then what he'd have done. The second cut is the big one.",
    "Change one guess. If you'd still do the same thing, stop counting.",
  ],
  drills: [
    {
      id: "count-the-group",
      table: { spot: kingQueenEights },
      tags: tags(1, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "king-jack",
          think: "read",
          concepts: ["combo"],
          kind: "number",
          prompt:
            "You have [Kh Qd] on [Ks 8c 5d 2h 8s]. How many combos of K-J can she have, suited and not?",
          hint: "How many kings are left? How many jacks?",
          answer: 8,
          within: 0,
          unit: "combos",
          explain: "Two kings and four jacks: 2 × 4 = 8.",
        },
        {
          id: "nines",
          think: "read",
          concepts: ["combo", "trips"],
          kind: "number",
          prompt: "And 9-8, suited and not?",
          hint: "Two eights are on the board.",
          answer: 8,
          within: 0,
          unit: "combos",
          explain:
            "Two eights left and four nines, so eight. Exactly as many as K-J, which might surprise you: one of them feels a lot more likely.",
        },
      ],
    },
    {
      id: "second-eight",
      table: { spot: kingQueenEights },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["combo", "trips"],
          kind: "sort",
          prompt:
            "She check-called $14 and $35, and then the eight paired. She plays about a quarter of her hands. Two piles.",
          buckets: [
            { id: "beats", label: "Beats K-Q" },
            { id: "loses", label: "Loses or ties" },
          ],
          items: [
            { id: "boats", label: "5-5, 2-2, K-8", hands: "55, 22, K8s", in: "beats" },
            {
              id: "suited-eights",
              label: "Suited eights: A-8, J-8, T-8, 9-8, 8-7",
              hands: "A8s, J8s, T8s, 98s, 87s",
              in: "beats",
            },
            { id: "kings", label: "K-Q, K-J, K-T, K-9", hands: "KQ, KJ, KT, K9s", in: "loses" },
            { id: "pairs", label: "J-J, T-T, 9-9", hands: "JJ, TT, 99", in: "loses" },
            { id: "fives", label: "A-5 suited", hands: "A5s", in: "loses" },
            { id: "offsuit-eights", label: "A-8 and 9-8 offsuit", hands: "A8o, 98o", in: "beats" },
          ],
          explain:
            "Going by the cards it's 29 against 45, so you're ahead, and not by as much as you'd like. Now make the second cut. Would a 9-8 have paid $35 on the turn? Would 5-5 have raised by now?",
        },
        {
          id: "second-cut",
          think: "read",
          concepts: ["combo", "range"],
          kind: "choice",
          prompt: "Which question does the most work on that count?",
          options: [
            {
              id: "eights-turn",
              label: "Did second pair really pay $35 on the turn?",
              verdict: "best",
              why: "22 of the 29 are eights. If the weak ones folded, your lead doubles.",
            },
            {
              id: "boats",
              label: "Would 2-2 have called the flop?",
              verdict: "wrong",
              why: "Three combos. It can't move much.",
            },
            {
              id: "kq",
              label: "Does she have the other K-Q?",
              verdict: "wrong",
              why: "That's a tie. It doesn't change who's winning.",
            },
          ],
          explain:
            "Always lean on the biggest group you're unsure of. A station keeps all the eights and it's close. A nit keeps hardly any and it isn't.",
        },
      ],
    },
    {
      id: "eight-seven-of-hearts",
      table: { spot: eightSeven },
      tags: tags(2, "river", "in", ["rec"], { pot: "3bet" }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["combo", "overpair"],
          kind: "sort",
          prompt:
            "You got there with [8h 7h]. He called your re-raise, called $50 and called $95. Two piles again.",
          buckets: [
            { id: "beats", label: "Beats your flush" },
            { id: "loses", label: "You beat it" },
          ],
          items: [
            { id: "middle-pairs", label: "9-9, 8-8, 7-7", hands: "99, 88, 77", in: "loses" },
            { id: "boats", label: "6-6, 5-5, 4-4", hands: "66, 55, 44", in: "beats" },
            {
              id: "aces",
              label: "A-K and A-Q, no hearts",
              hands:
                "AsKs, AsKd, AsKc, AdKs, AdKd, AdKc, AcKs, AcKd, AcKc, AsQs, AsQd, AsQc, AdQs, AdQd, AdQc, AcQs, AcQd, AcQc",
              in: "loses",
              why: "If they paid $95 on the turn, which most didn't.",
            },
            {
              id: "hearts",
              label: "Bigger hearts: two of A, K, Q, J, T",
              hands: "AhKh, AhQh, AhJh, AhTh, KhQh, KhJh, KhTh, QhJh, QhTh, JhTh",
              in: "beats",
            },
            { id: "big-pairs", label: "T-T, J-J, Q-Q", hands: "TT, JJ, QQ", in: "loses" },
          ],
          explain:
            "17 beat you and 30 pairs don't, before anyone's paid for anything. Take out the fives and fours that would have raised the flop, and it's nearer 13 to 30. A small flush in a re-raised pot is a good hand, and it's not the nuts.",
        },
        {
          id: "ratio-use",
          think: "read",
          concepts: ["combo"],
          kind: "choice",
          prompt:
            "You're beaten by about three hands in ten. Which fact would you most like to know next?",
          options: [
            {
              id: "sixes",
              label: "Would he play 6-6 this way?",
              verdict: "wrong",
              why: "Three combos. It's worth a thought, not a debate.",
            },
            {
              id: "check",
              label: "Would he check a big flush, or bet it?",
              verdict: "best",
              why: "Ten of the thirteen are big flushes. If he bets those, you're nearly alone at the top.",
            },
            {
              id: "nines",
              label: "Would he call with 9-9?",
              verdict: "fine",
              why: "It matters for what you win. It won't tell you if you're ahead.",
            },
          ],
          explain:
            "It's the same move every time: find the biggest group you're unsure about and ask what it would have done just now.",
        },
      ],
    },
    {
      id: "no-need",
      table: { spot: easyOne },
      tags: tags(1, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "count-or-not",
          think: "read",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt:
            "She bets $8 into $45. You've got jacks on [9h 6s 2c Qd 4h]. How much counting does this need?",
          options: [
            {
              id: "queens",
              label: "Count the queens, at least",
              verdict: "fine",
              why: "It won't hurt. It won't change anything either.",
            },
            {
              id: "full",
              label: "All of it. She might have two pair",
              verdict: "wrong",
              why: "She might. For $8 you're allowed to find out.",
            },
            {
              id: "none",
              label: "None. You need one win in eight",
              verdict: "best",
              why: "You could be wrong about nearly everything and still be right to call.",
            },
          ],
          explain: "Counting is for close ones. This isn't close.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["pot-odds"],
          kind: "act",
          prompt: "So?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You'd need to be beaten seven times in eight.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Easy. Look at her cards and remember them.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "wrong",
              why: "Nines fold, queens don't.",
            },
          ],
          explain: "The free showdown is worth more than the twenty seconds you'd have spent.",
        },
      ],
    },
    {
      id: "ace-king-raised",
      whatIf: {
        id: "who-raised-the-turn",
        title: "Your ace-king gets raised",
        start: {
          table: { spot: aceKingRaised },
          question: {
            id: "nit",
            think: "read",
            concepts: ["combo", "nit"],
            kind: "sort",
            prompt: "A nit raises your $35 to $110 on [Kc 8d 4s Jh]. Count what he does this with.",
            buckets: [
              { id: "in", label: "In the raise" },
              { id: "out", label: "Not in it" },
            ],
            items: [
              {
                id: "qt",
                label: "Q-T, the straight draw",
                hands: "QT",
                in: "out",
                why: "He doesn't raise draws. He mostly doesn't have them.",
              },
              { id: "sets", label: "J-J, 8-8, 4-4", hands: "JJ, 88, 44", in: "in" },
              {
                id: "kq",
                label: "K-Q",
                hands: "KQ",
                in: "out",
                why: "He calls with it, and he's a bit worried.",
              },
              {
                id: "kj",
                label: "K-J suited",
                hands: "KJs",
                in: "in",
                why: "If he plays it at all. It's one combo.",
              },
            ],
            explain:
              "Ten combos beat you, and nothing you beat is in there. 10 to 0 isn't a ratio you need to think about.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "Same raise, same board. It's the maniac. He's paid flops with two big cards and no pair, and raised two turns with a draw.",
            table: { spot: aceKingRaisedManiac },
            question: {
              id: "maniac",
              think: "read",
              concepts: ["combo", "maniac"],
              kind: "sort",
              prompt: "Count it again.",
              buckets: [
                { id: "in", label: "In the raise" },
                { id: "out", label: "Not in it" },
              ],
              items: [
                { id: "two-pair", label: "K-J, K-8 suited", hands: "KJ, K8s", in: "in" },
                {
                  id: "sets",
                  label: "J-J, 8-8, 4-4",
                  hands: "JJ, 88, 44",
                  in: "in",
                  why: "He's dealt sets as often as anybody.",
                },
                {
                  id: "qt",
                  label: "Q-T, the straight draw",
                  hands: "QT",
                  in: "in",
                  why: "It had nothing at all on the flop, and he's shown you he pays anyway. Then it's a draw on the turn, and he's shown you what he does with those.",
                },
                {
                  id: "junk",
                  label: "7-3, 5-2 with no piece of it",
                  hands: "73, 52",
                  in: "out",
                  why: "He got this far. Even he had something on the flop.",
                },
                {
                  id: "kq",
                  label: "K-Q and K-T",
                  hands: "KQ, KT",
                  in: ["in", "out"],
                  why: "Could be. He's been known to.",
                },
              ],
              explain:
                "16 or so beat you, and there are 16 combos of Q-T alone that don't, before you add any kings. Now it *is* close: you'd win about 44% and the call needs 28.\n\nIt rests on that flop call. Twelve of the sixteen Q-Ts are offsuit, and most people fold those for $14. Leave him only the suited four and you're at 20%, and it's a fold again. When you add bluffs to a raise, check they could have got there.",
            },
            shift:
              "The hands that beat you hardly grew. The other pile went from nothing to as big as the first, and that's all that separates a snap fold from a real decision.",
          },
        ],
        lesson:
          "The strong hands are about the same for everyone. When you count, count what *else* this person has.",
      },
      questions: [],
      tags: tags(2, "turn", "out", ["nit"], { depth: "normal" }),
    },
    {
      id: "possible-or-likely",
      table: { spot: queenNine },
      tags: tags(2, "river", "in", ["rec"], { pot: "3bet" }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["combo", "line"],
          kind: "sort",
          prompt:
            "All of these can be made from the cards you can't see. Which are likely, given everything he's done?",
          buckets: [
            { id: "likely", label: "Likely" },
            { id: "possible", label: "Only possible" },
          ],
          items: [
            { id: "kq", label: "[Kd Qh]", in: "likely" },
            { id: "tt", label: "[Tc Td]", in: "likely" },
            {
              id: "aa",
              label: "[Ad Ah]",
              in: "possible",
              why: "He'd have raised again before the flop. It's one hand in the deck, three stories to get here.",
            },
            {
              id: "a2",
              label: "[As 4s]",
              in: "possible",
              why: "Calls a $50 re-raise with ace-four? From this man it's a stretch.",
            },
            {
              id: "ks",
              label: "[Ks Js]",
              in: "likely",
              why: "One combo, and it fits every street.",
            },
            {
              id: "threes",
              label: "[3h 3d]",
              in: "possible",
              why: "Doesn't call the re-raise, and raises the flop if it did.",
            },
          ],
          explain:
            "“Could he have it?” is a question about the deck, and the answer's nearly always yes. “Would he be here with it?” is a question about him.",
        },
      ],
    },
    {
      id: "nine-and-forty",
      tags: tags(1, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "percent",
          think: "read",
          concepts: ["combo", "pot-odds"],
          kind: "number",
          prompt:
            "You count 9 combos that beat you and 21 that don't, and he's betting all of them. How often do you win if you call?",
          hint: "21 out of 30.",
          answer: 70,
          within: 3,
          unit: "%",
          explain:
            "21 ÷ 30 is 70%, and that's a call at any size. Even the biggest bet in the world only asks for just under half. What a bigger bet can do is change the 21, because people don't bet their medium hands huge. That's the next question.",
        },
        {
          id: "flip",
          think: "read",
          concepts: ["combo"],
          kind: "choice",
          prompt:
            "Then you remember he checks most of his medium hands on rivers. 15 of the 21 weren't bluffs, they were medium pairs. Now what?",
          options: [
            {
              id: "same",
              label: "Still 70%. He's got the same cards",
              verdict: "wrong",
              why: "He's got the same cards and he isn't betting them all.",
            },
            {
              id: "guess",
              label: "You can't count at all then",
              verdict: "wrong",
              why: "You just did. It went from 21 to 6.",
            },
            {
              id: "six",
              label: "It's 9 against 6, so you win 40%",
              verdict: "best",
              why: "The pairs left the bet and went to the check. The nine didn't move.",
            },
          ],
          explain:
            "One fact about what he does with medium hands took you from 70% to 40%. That's the second cut, and it's where the money is.",
        },
      ],
    },
    {
      id: "carry-the-count",
      table: { spot: looseCaller },
      tags: tags(3, "river", "in", ["whale"], { pot: "3bet" }),
      questions: [
        {
          id: "turn-raise",
          think: "read",
          concepts: ["whale", "combo"],
          kind: "choice",
          prompt:
            "On the turn, [Qs 9s 3c 8h], the whale called $80. There are 16 combos of J-T, suited and offsuit, and he plays them all. If he'd had one, how sure are you that he'd have raised?",
          options: [
            {
              id: "gone",
              label: "Completely. Everyone raises that",
              verdict: "wrong",
              why: "“Everyone” is how you lose to a whale.",
            },
            {
              id: "less-sure",
              label: "Less sure than with the rec. Keep some",
              verdict: "best",
              why: "He does things because they're fun. Calling with the nuts is fun.",
            },
            {
              id: "all-in",
              label: "Not at all. Keep all sixteen",
              verdict: "fine",
              why: "It's the careful answer. Half would be nearer.",
            },
          ],
          explain:
            "Weaker read, smaller cut. You don't have to choose between all and none: keep half.",
        },
        {
          id: "river-total",
          think: "read",
          concepts: ["combo"],
          kind: "number",
          prompt:
            "Now the [2s] river. J-T of spades is a flush, so it goes in that pile and only that one. So: 17 flushes, 7 other straights, and 57 hands you beat. Roughly how many do you beat for each one that beats you?",
          hint: "57 over 24.",
          answer: 2.4,
          within: 0.4,
          unit: "",
          explain:
            "57 ÷ 24 is about 2.4. Leave the A-Qs that tie you out of it, and you're ahead 70% of the time, down from about 85% against the rec. Same cards on the table.",
        },
        {
          id: "does-it-matter",
          think: "read",
          concepts: ["combo", "value-target"],
          kind: "choice",
          prompt: "Would being wrong about those straights change what you think of your hand?",
          options: [
            {
              id: "no",
              label: "No. All fifteen or none, you're ahead",
              verdict: "best",
              why: "57 to 32 at worst, 57 to 17 at best. Either way it's the good side.",
            },
            {
              id: "yes",
              label: "Yes. Fifteen more is a lot",
              verdict: "wrong",
              why: "It's a lot next to seventeen. Next to fifty-seven it still leaves you ahead.",
            },
          ],
          explain:
            "So you can stop. What he'll *pay* is another question, and it needs its own list.",
        },
      ],
    },
    {
      id: "count-out-loud",
      table: { spot: queenNine },
      tags: tags(2, "river", "in", ["rec"], { pot: "3bet" }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["combo", "range"],
          kind: "say",
          prompt:
            "Explain to a friend why A-Q is fine on this river. Two numbers, and the guess they rest on.",
          model:
            "About five flushes beat me, and twenty-nine worse queens, nines and pocket pairs don't. The sets and straights would have raised earlier. That's the bit I'm guessing. If I'm wrong about it, it's more like twelve against twenty-nine, and I'm still ahead.",
          points: [
            "You gave both piles, not only the scary one",
            "You took hands out because of what he did",
            "You said which guess it depends on",
            "You said what happens if that guess is wrong",
          ],
          explain:
            "If you can say the last part, you've really counted. The first three are only arithmetic.",
        },
      ],
    },
  ],
};

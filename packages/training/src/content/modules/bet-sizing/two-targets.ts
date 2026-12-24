import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { eightSevenHearts, eightSevenNit, nutHeartsRiver, queenJackRiver, tag } from "./spots";

const ninesFull: Spot = {
  id: "bet-sizing.99-full-river",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls about $60 with a pair on rivers. Goes to the wall with trips.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 9s 4d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "4c", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

/** The cheap customers mostly left on the turn, so the few dear ones are worth more. */
const foursFull: Spot = {
  id: "bet-sizing.44-full-river",
  stack: 300,
  hero: "BTN",
  cards: "4s 4c",
  villains: { BB: { type: "rec", notes: "Loose. Pays about $80 on a river with a king." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 8s 4d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "8h", acts: "BB check, BTN bet 60, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

const kingsSplit: Spot = {
  id: "bet-sizing.kk-split-river",
  stack: 300,
  hero: "BTN",
  cards: "Kd Kh",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Calls draws to the river. Quietly calls with a finished flush, too.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "9s 7s 2d", acts: "CO check, BTN bet 35, CO call" },
    turn: { card: "4h", acts: "CO check, BTN bet 70, CO call" },
    river: { card: "Qs", acts: "CO check" },
  },
};

const FLUSHES = "AhKh, AhQh, AhJh, AhTh, Ah9h, Ah3h, KhQh, KhJh, KhTh, QhJh, JhTh, Th9h";
const STRAIGHTS = "33, As3s, Ad3d, Ac3c, 8s7s, 8d7d, 8c7c";

export const twoTargets: Lesson = {
  id: "bet-sizing.two-targets",
  title: "You can't aim at both",
  asks: "Two groups would pay me, at different prices. Which one?",
  summary: "List them, count them, price them. Then pick one and let the other go.",
  teaches: ["value-target"],
  steps: [
    {
      id: "a-flush-at-last",
      title: "A flush, on an ugly board",
      table: { spot: eightSevenHearts },
      blocks: [
        {
          kind: "text",
          text: "You get there on the river. Eight-high flush. $437 in the middle, $785 behind, and they've checked.\n\nLook at the rest of the board, though. It's paired, any three makes a straight, and there are bigger hearts than yours. Don't pick a number yet.",
        },
        {
          kind: "question",
          question: {
            id: "who-is-ahead",
            kind: "sort",
            think: "read",
            concepts: ["range", "combo"],
            prompt: "They're loose, and they raise sets on the flop. Who's ahead of whom?",
            buckets: [
              { id: "worse", label: "You beat it" },
              { id: "better", label: "It beats you" },
            ],
            items: [
              { id: "pairs", label: "7-7 up to Q-Q", hands: "77-QQ", in: "worse" },
              {
                id: "small",
                label: "A-5, A-6, 7-6, 6-5 suited",
                hands: "A5s, A6s, 76s, 65s",
                in: "worse",
              },
              { id: "straights", label: "A three, or 8-7", hands: STRAIGHTS, in: "worse" },
              { id: "flushes", label: "Bigger hearts", hands: FLUSHES, in: "better" },
              {
                id: "sixes",
                label: "6-6",
                hands: "66",
                in: "better",
                why: "An overpair until just now. Sixes full.",
              },
            ],
            explain:
              "54 hands you beat, 15 that beat you. (A-4 made three of a kind on the turn and would have told you. [4h 3h] would be a straight flush, and it isn't calling a re-raise before the flop.) You're well ahead of what they've got. That doesn't mean you're well ahead of what *calls*.",
          },
        },
      ],
    },
    {
      id: "two-prices",
      title: "Two crowds, two prices",
      table: { spot: eightSevenHearts },
      blocks: [
        {
          kind: "text",
          text: "Ask each group what makes it fold. A pair of nines on this board? It's sick of it already. You've seen this person pay $260 with tens on a river like this and let jacks go for $500, so call it $275. A small pair pays about half that.\n\nA straight's different. They've made their hand, and it's a *straight*. It'll pay $450 and tell you about it.",
        },
        {
          kind: "question",
          question: {
            id: "at-each-price",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "inelastic", "value-target"],
            prompt: "$275 or $450?",
            buckets: [
              { id: "both", label: "Calls both" },
              { id: "changes", label: "Calls $275, folds to $450" },
              { id: "neither", label: "Folds to both" },
            ],
            items: [
              { id: "pairs", label: "7-7 up to Q-Q", hands: "77-QQ", in: "changes" },
              {
                id: "small",
                label: "A-5, A-6, 7-6, 6-5 suited",
                hands: "A5s, A6s, 76s, 65s",
                in: "neither",
                why: "$120, maybe.",
              },
              { id: "straights", label: "A three, or 8-7", hands: STRAIGHTS, in: "both" },
              { id: "flushes", label: "Bigger hearts", hands: FLUSHES, in: "both" },
              {
                id: "sixes",
                label: "6-6",
                hands: "66",
                in: "both",
                why: "Both, and it may well raise.",
              },
            ],
            explain:
              "So there are two groups of customers. 30 pairs who'll pay $275, and 12 straights who'll pay $450. You can have the pairs, or you can have the extra $175 from the straights. There's no size that gets both.",
          },
        },
      ],
    },
    {
      id: "add-it-up",
      title: "Add it up",
      table: { spot: eightSevenHearts },
      blocks: [
        {
          kind: "text",
          text: "Rough numbers are fine. For each size: worse hands that call, minus better hands that call, times the bet.",
        },
        {
          kind: "math",
          title: "$275 against $450",
          lines: [
            { say: "At $275, worse hands calling", sum: "30 + 12", is: 42 },
            { say: "Take off the 15 that beat you", sum: "42 - 15", is: 27 },
            { say: "So over all their hands", sum: "27 * 275", is: 7425, unit: "$" },
            { say: "At $450, worse hands calling", is: 12 },
            { say: "Take off the 15", sum: "12 - 15", is: -3 },
            { say: "Which comes to", sum: "-3 * 450", is: -1350, unit: "$" },
            {
              say: "And at $120, where the 12 small pairs come too",
              sum: "(30 + 12 + 12 - 15) * 120",
              is: 4680,
              unit: "$",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "what-went-wrong",
            kind: "choice",
            think: "predict",
            concepts: ["value-bet", "value-target"],
            prompt: "The straights really do pay $450. So why does the bigger bet *lose* money?",
            options: [
              {
                id: "fewer",
                label: "Fewer people call it",
                verdict: "fine",
                why: "True. That alone would only make it smaller, though, not negative.",
              },
              {
                id: "company",
                label: "Most of the callers beat me",
                verdict: "best",
                why: "12 worse, 15 better. You've used the size to send home everyone you beat.",
              },
              {
                id: "bluffs",
                label: "It looks like a bluff",
                verdict: "wrong",
                why: "If it did, the nines would call it, and you'd be delighted.",
              },
            ],
            explain:
              "At $450 more than half your callers have you beat. It stopped being a value bet somewhere in the middle, and nothing about your hand changed to tell you.",
          },
        },
      ],
    },
    {
      id: "how-sure",
      title: "How sure are you about the nines?",
      table: { spot: eightSevenHearts },
      blocks: [
        {
          kind: "text",
          text: "$275 wins if the pairs pay it. You've seen tens do it once, so it's a fair bet that nines and jacks do too. It isn't a promise. So before you put it in, see what happens when you're wrong.",
        },
        {
          kind: "question",
          question: {
            id: "half-the-pairs",
            kind: "choice",
            think: "choose",
            concepts: ["value-target", "elastic"],
            prompt:
              "Say only 15 of the 30 pairs would call $275, and everything else is as you had it. Every pair still pays $120. Which bet collects most now?",
            hint: "Worse hands that call, minus the 15 that beat you, times the bet.",
            options: [
              {
                id: "one-twenty",
                label: "$120",
                verdict: "best",
                why: "54 worse, 15 better: 39 × $120 is $4,680.",
              },
              {
                id: "two-seventy-five",
                label: "$275",
                verdict: "wrong",
                why: "15 pairs and 12 straights, less the 15 that beat you, is 12. That's $3,300: better than checking, and not as good as $120.",
              },
              {
                id: "check",
                label: "Nothing: check",
                verdict: "wrong",
                why: "You're still well ahead of what calls either bet.",
              },
            ],
            explain:
              "The switch comes at 21 pairs out of 30. If you think at least that many pay $275, bet it. If you'd guess half, bet $120 and take the small pairs along. You don't check because one price got shaky. You try the next one down.",
          },
        },
      ],
    },
    {
      id: "pick-one",
      title: "Pick one, properly",
      table: { spot: eightSevenHearts },
      blocks: [
        {
          kind: "question",
          question: {
            id: "set-the-price",
            kind: "size",
            think: "choose",
            concepts: ["value-target", "elastic"],
            prompt: "$437 in the middle. Bet it.",
            from: 0.15,
            to: 1.7,
            bands: [
              {
                upTo: 0.35,
                verdict: "fine",
                why: "Even the small pairs come. The nines would have paid double.",
              },
              { upTo: 0.5, verdict: "fine", why: "Close. A bit more in the nines yet." },
              {
                upTo: 0.7,
                verdict: "best",
                why: "$225 to $305: what a pair of nines will stand, and no more.",
              },
              {
                upTo: 0.95,
                verdict: "wrong",
                why: "The hole. The pairs have gone, and the straights would've paid more.",
              },
              {
                upTo: 1.7,
                verdict: "wrong",
                why: "You're playing for straights, and getting bigger flushes.",
              },
            ],
            explain:
              "It's the biggest group, they pay a decent price, and you beat all of them. Let the straights have their discount. If you'd never seen them pay off an ugly river, $120 or so would be the bet.\n\nThat's the hard part, emotionally. You'll bet $275, a three will snap-call, and you'll think “I could've had more”. From that one, yes.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Splitting the difference",
          text: "Two groups, $275 and $450, so $350? It loses the pairs and undercharges the straights. A compromise between two targets hits the space between them.",
        },
      ],
    },
    {
      id: "small-group-wins",
      title: "When the smaller group wins",
      table: { spot: ninesFull },
      blocks: [
        {
          kind: "text",
          text: "Biggest group usually wins, but it's arithmetic, not a rule. Nines full here. $101 in the middle, and the [2h] changed nothing.\n\nThe tens pay about $60. There are 30 of those. Somebody with a four has trips and will pay whatever's in front of them, up to $250. There are six of those. The straight draws and the spades have missed.",
        },
        {
          kind: "question",
          question: {
            id: "thirty-or-six",
            kind: "choice",
            think: "predict",
            concepts: ["value-target"],
            prompt: "$60 or all in for $250. Which collects more?",
            hint: "Every hand that calls $250 also calls $60.",
            options: [
              {
                id: "sixty",
                label: "$60: 36 hands call it",
                verdict: "best",
                why: "36 × $60 is $2,160. Six × $250 is $1,500.",
              },
              {
                id: "all-in",
                label: "$250: trips pay four times as much",
                verdict: "wrong",
                why: "They do, and there are six of them.",
              },
              {
                id: "level",
                label: "About the same",
                verdict: "wrong",
                why: "$2,160 to $1,500. Not really.",
              },
            ],
            explain:
              "Now move the numbers. Say the tens had mostly folded the turn and there were only 15 pairs left. $60 gets 21 × 60, which is $1,260, and the shove for $1,500 becomes right.\n\nAnd if a four would raise your $60 instead of calling it, the small bet gets the big money too.\n\nSo it's worth being precise about one thing: how many of the cheap ones are *still here*.",
          },
        },
      ],
    },
    {
      id: "nobody-to-aim-at",
      title: "Nobody in range",
      table: { spot: kingsSplit },
      blocks: [
        {
          kind: "text",
          text: "Kings. They called the flop and turn, and the [Qs] has brought the flush. $283 out there, $160 behind.\n\nThis person calls draws to the end and sits quietly when they get there. So there are finished spades, a few sets who never said anything, and missed eights and jacks with nothing at all. Hardly any pairs in between: they'd mostly have gone by the $70.",
        },
        {
          kind: "question",
          question: {
            id: "split-range",
            kind: "act",
            think: "choose",
            concepts: ["polar", "showdown-value", "value-target"],
            prompt: "They check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Turn them over. You win against everything that missed, and it was never going to pay.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.2,
                verdict: "fine",
                why: "There's the odd pair of tens or a queen that calls. The flushes call too, and one of them raises.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Who worse calls $160? Say the hand.",
              },
            ],
            explain:
              "When their hands are monsters or junk, a good pair has nobody to bet for. The junk folds to $5 and the monsters call everything. No size fixes that, so there isn't a sizing question here at all.\n\nWith the nut flush it's the opposite: half their range can't fold, so bet the lot.",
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
            id: "hearts",
            title: "One river, four hands",
            start: {
              table: { spot: eightSevenHearts },
              question: {
                id: "start",
                kind: "choice",
                think: "goal",
                concepts: ["value-target"],
                prompt: "Eight-high flush, $437 in the middle. Who are you betting for?",
                options: [
                  {
                    id: "pairs",
                    label: "Nines, tens, jacks",
                    verdict: "best",
                    why: "The most of them, and you beat them all.",
                  },
                  {
                    id: "straights",
                    label: "The threes",
                    verdict: "wrong",
                    why: "They pay more each, and they bring fifteen hands you don't want to see.",
                  },
                  {
                    id: "both",
                    label: "Both, somewhere in between",
                    verdict: "wrong",
                    why: "In between, there's nobody.",
                  },
                ],
                explain: "The pairs, at about $275.",
              },
            },
            twists: [
              {
                id: "nut-hearts",
                changes: "cards",
                from: "start",
                say: "You have [Ah Kh]. The best flush there is.",
                table: { spot: nutHeartsRiver },
                question: {
                  id: "nut-hearts",
                  kind: "act",
                  think: "choose",
                  concepts: ["value-target"],
                  prompt: "Now other flushes are paying *you*. $437 in the middle.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.3,
                      verdict: "fine",
                      why: "Called by everything. Light.",
                    },
                    {
                      id: "pairs",
                      act: "bet",
                      size: 0.65,
                      verdict: "best",
                      why: "36 pairs still fold to anything bigger, and there are only 16 straights and flushes to make up for them.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.05,
                      verdict: "fine",
                      why: "It makes money now, since worse flushes and threes pay. The pairs made more.",
                    },
                  ],
                  explain:
                    "At $285, 46 worse hands call. At $460, 16. The big bet went from a mistake to merely second-best, because the flushes swapped sides. The pairs are still the biggest group, so the size hasn't moved.\n\nYou'd need the pairs mostly gone, or a person who doesn't fold them, to go big.",
                },
                shift:
                  "Your hand got much better and your bet stayed where it was. It was priced for their nines, and their nines didn't notice.",
              },
              {
                id: "nothing",
                changes: "cards",
                from: "start",
                say: "You have [Qs Js]. You've been betting and you've got queen-high.",
                table: { spot: queenJackRiver },
                question: {
                  id: "nothing",
                  kind: "act",
                  think: "choose",
                  concepts: ["bluff", "fold-equity", "break-even"],
                  prompt:
                    "They hold just what they held before: 42 pairs, and about 28 hands that aren't folding to anybody.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Nearly every pair would have to go, and you've seen this person fold one once.",
                    },
                    {
                      id: "under",
                      act: "bet",
                      size: 0.65,
                      verdict: "wrong",
                      why: "We chose that number because nines call it.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.05,
                      verdict: "fine",
                      why: "The right size, if you're going to. It needs 36 of their 70 hands to fold, so only six of the 42 pairs can say no.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Needs 64%, and the straights weren't folding for that either.",
                    },
                  ],
                  explain:
                    "Now you'd like the pairs gone, so the bet you'd want is the one you threw out with the flush: past $275, past the pairs, $460 or so. It needs to work 51% of the time, and that takes six pairs in seven. They let jacks go to $500 once. Once is a story. If you'd seen it most times it came up, fire.",
                },
                shift:
                  "The groups and their prices are where you left them. You want the far side of the same number, and you'd need to be surer of it.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "[8h 7h] again. The cutoff is a nit: big pairs and ace-king, and that's the list.",
                table: { spot: eightSevenNit },
                question: {
                  id: "nit",
                  kind: "act",
                  think: "choose",
                  concepts: ["nit", "elastic"],
                  prompt: "$437 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You win what's there. A small bet gets a bit more out of queens.",
                    },
                    {
                      id: "modest",
                      act: "bet",
                      size: 0.25,
                      verdict: "best",
                      why: "$110, with $437 to win. That's about where a nit's queens can still talk themselves into it.",
                    },
                    {
                      id: "pairs",
                      act: "bet",
                      size: 0.65,
                      verdict: "wrong",
                      why: "Priced for a looser person's nines. This one lets queens go.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.05,
                      verdict: "wrong",
                      why: "The straights were never in it. So it's ace-king of hearts, or nobody.",
                    },
                  ],
                  explain:
                    "This person doesn't call a re-raise with A-3 or 3-3. So there's only one group on the river, overpairs, and hardly any big hearts. The question of which target goes away, and what's left is their number, which is a lot lower.",
                },
                shift:
                  "The second target disappeared. So did most of the hands that beat you, and that didn't make the bet bigger, since you were never betting for those.",
              },
            ],
            lesson:
              "The nut flush kept the same size. Queen-high wanted the size we'd just thrown out, and a better reason to use it. The nit had one group instead of two. The question each time was which group, and it never was how good your hand is.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Two groups at two prices? Pick one. The number in between hits nobody.",
    "Worse hands that call, minus better hands that call, times the bet. Rough is fine.",
    "The biggest group usually wins. If you're not sure they'll pay, halve them and add it up again against the next price down.",
    "Monsters or junk, nothing between: with one pair there's nobody to bet for.",
  ],
  drills: [
    {
      id: "nines-full-sort",
      table: { spot: ninesFull },
      tags: tag(2, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "groups",
          kind: "sort",
          think: "predict",
          concepts: ["value-target", "elastic"],
          prompt: "Nines full. $50 or $130?",
          buckets: [
            { id: "both", label: "Calls both" },
            { id: "changes", label: "Calls $50 only" },
            { id: "neither", label: "Folds to both" },
          ],
          items: [
            { id: "fours", label: "A-4, 6-4, 5-4 suited", hands: "A4s, 64s, 54s", in: "both" },
            {
              id: "tens",
              label: "Q-T, J-T, and A-T, K-T suited",
              hands: "ATs, KTs, QT, JT",
              in: "changes",
            },
            {
              id: "eights",
              label: "Pocket eights and sevens",
              hands: "88, 77",
              in: "changes",
              why: "$50 is about as brave as they get.",
            },
            {
              id: "missed",
              label: "Q-J, and small spades",
              hands: "QJ, KsQs, KsJs, As8s, As7s, As5s, 7s6s, 8s6s",
              in: "neither",
            },
          ],
          explain:
            "The changers outnumber the trips by about seven to one. So $50, or a little over, and if they happen to have a four they'll raise and do it for you.",
        },
        {
          id: "bet",
          kind: "size",
          think: "choose",
          concepts: ["value-target"],
          prompt: "“Calls about $60 with a pair on rivers.” Set it.",
          from: 0.15,
          to: 2.2,
          bands: [
            { upTo: 0.4, verdict: "fine", why: "Called. They'd told you $60." },
            {
              upTo: 0.66,
              verdict: "best",
              why: "$45 to $65. Tens, and a pair of eights that can't help itself.",
            },
            {
              upTo: 1,
              verdict: "fine",
              why: "A hopeful ten now and then. You're past the number.",
            },
            {
              upTo: 2.2,
              verdict: "wrong",
              why: "Six hands call this. You've got a full house and no audience.",
            },
          ],
          explain: "The full house is a wonderful hand. The bet's still for a pair of tens.",
        },
      ],
    },
    {
      id: "who-loves-it",
      table: { spot: eightSevenHearts },
      tags: tag(1, "river", "in", "3bet", "deep", "rec"),
      questions: [
        {
          id: "glad-to-see",
          kind: "pick",
          think: "predict",
          concepts: ["value-bet", "inelastic"],
          prompt: "You bet $450 with [8h 7h]. Who's glad to see it, *and* beats you?",
          options: [
            { id: "nut", label: "[Ah Jh]", right: true },
            { id: "boat", label: "[6s 6d]", right: true },
            {
              id: "three",
              label: "[As 3s]",
              right: false,
              why: "Glad, yes. Beaten, also yes.",
            },
            {
              id: "jacks",
              label: "[Jd Js]",
              right: false,
              why: "Not at all glad. That's the customer you've just lost.",
            },
            { id: "king-ten", label: "[Kh Th]", right: true },
          ],
          explain:
            "If you picture a bet being called and the first hands you see are ones that beat you, the size has gone too far for the hand you've got.",
        },
      ],
    },
    {
      id: "sum-of-two",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "which-earns",
          kind: "number",
          think: "predict",
          concepts: ["value-target"],
          prompt:
            "You have the nuts. 20 hands pay $80 and fold to more. Another 12 pay up to $200. Over all 32 hands, how many dollars more does $80 collect than $200?",
          hint: "The 12 also call $80.",
          answer: 160,
          within: 60,
          unit: "$",
          explain:
            "$80 gets 32 calls: $2,560. $200 gets 12: $2,400. Nearly level, so a small read tips it. If you think two or three of the 20 have already gone, bet $200.",
        },
      ],
    },
    {
      id: "biggest-group",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "aim",
          kind: "choice",
          think: "choose",
          concepts: ["value-target"],
          prompt:
            "You have a full house. They have 25 top pairs that pay $100, 6 flushes that pay $300, and 20 missed draws. What do you bet?",
          options: [
            {
              id: "hundred",
              label: "$100",
              verdict: "best",
              why: "31 calls, $3,100. The flushes at $300 come to $1,800.",
            },
            {
              id: "three-hundred",
              label: "$300",
              verdict: "wrong",
              why: "Six calls. It'll feel great one time in eight.",
            },
            {
              id: "two-hundred",
              label: "$200",
              verdict: "wrong",
              why: "Loses the 25, undercharges the 6.",
            },
            {
              id: "twenty",
              label: "$20, so the draws can call",
              verdict: "wrong",
              why: "The draws have nothing. They'd fold to a dirty look.",
            },
          ],
          explain:
            "Count, multiply, and ignore the twenty who weren't buying. If they had 6 top pairs and 12 flushes, you'd bet $300 without a second thought.",
        },
      ],
    },
    {
      id: "split-difference",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "friend",
          kind: "choice",
          think: "choose",
          concepts: ["value-target", "elastic"],
          prompt:
            "“Their pairs pay $60 and their two pairs pay $160. I couldn't decide, so I bet $110.” What happened?",
          options: [
            {
              id: "neither",
              label: "The pairs folded and the two pairs got a discount",
              verdict: "best",
              why: "Exactly between two good bets.",
            },
            {
              id: "average",
              label: "They got the average of both, which is fair",
              verdict: "wrong",
              why: "People don't call in averages. Each hand says yes or no.",
            },
            {
              id: "hidden",
              label: "They hid their hand well",
              verdict: "wrong",
              why: "Nobody was looking for it. They were looking at $110.",
            },
          ],
          explain: "$60 or $160. Either's fine if you can say which group, and why them.",
        },
      ],
    },
    {
      id: "kings-split",
      table: { spot: kingsSplit },
      tags: tag(3, "river", "in", "3bet", "deep", "rec"),
      questions: [
        {
          id: "whats-the-shape",
          kind: "choice",
          think: "read",
          concepts: ["polar", "range"],
          prompt:
            "They called $35 and $70 on [9s 7s 2d 4h] and the river's the [Qs]. They never raise with a finished flush. What shape is their range?",
          options: [
            {
              id: "split",
              label: "Flushes and a few traps, or busted draws",
              verdict: "best",
              why: "Not much between the two.",
            },
            {
              id: "pairs",
              label: "Mostly nines and sevens",
              verdict: "wrong",
              why: "$105 across two streets with a nine, in a re-raised pot? A couple of them. Not mostly.",
            },
            {
              id: "monsters",
              label: "All flushes: that's what the check means",
              verdict: "wrong",
              why: "T-8, 8-6 and J-T called too, and they've got nothing now.",
            },
          ],
          explain:
            "A range like that already knows its answer to any bet. Your kings beat the half that won't call and lose to the half that will.",
        },
        {
          id: "now-with-the-nuts",
          kind: "choice",
          think: "choose",
          concepts: ["overbet", "inelastic"],
          prompt: "Swap your kings for [As Js]. $283 in the middle, $160 behind. How much?",
          options: [
            {
              id: "all",
              label: "All of it",
              verdict: "best",
              why: "The flushes and sets call any number. The rest call none.",
            },
            {
              id: "half",
              label: "$80, to get called more often",
              verdict: "wrong",
              why: "By whom? There's no group between $80 and $160.",
            },
            {
              id: "check",
              label: "Check, and hope a busted draw bets",
              verdict: "fine",
              why: "They've already checked, and you're last. Your check ends the hand, so nobody gets to bet anything.",
            },
          ],
          explain:
            "Same range, no middle, so the price is free. That's bad for a pair and lovely for the nuts.",
        },
      ],
    },
    {
      id: "bluff-the-pairs",
      table: { spot: queenJackRiver },
      tags: tag(2, "river", "in", "3bet", "deep", "rec"),
      questions: [
        {
          id: "bluff",
          kind: "size",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          prompt:
            "Queen-high. Say you've watched this person long enough to be sure their pairs go when the bet is big, and you've decided to fire. $437 in the middle. How much?",
          from: 0.2,
          to: 1.75,
          bands: [
            { upTo: 0.75, verdict: "wrong", why: "This is the range of prices nines pay." },
            { upTo: 0.95, verdict: "fine", why: "On the edge. Some let go, some don't." },
            {
              upTo: 1.25,
              verdict: "best",
              why: "$420 to $545. Past the pairs. Not trying to move a straight.",
            },
            {
              upTo: 1.75,
              verdict: "wrong",
              why: "The pairs had gone already. Threes and hearts still call.",
            },
          ],
          explain:
            "Pick the group that folds, clear its number, and stop. Aiming at straights as well would take more chips than you have.",
        },
      ],
    },
    {
      id: "when-the-turn-was-dear",
      table: { spot: foursFull },
      tags: tag(3, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "groups",
          kind: "sort",
          think: "predict",
          concepts: ["value-target", "inelastic", "combo"],
          prompt:
            "Fours full. They called $60 on the turn, so king-ten and king-nine have probably gone. $80, or all in for $215?",
          buckets: [
            { id: "both", label: "Calls both" },
            { id: "changes", label: "Calls $80 only" },
          ],
          items: [
            { id: "kings", label: "K-Q and K-J", hands: "KQ, KJ", in: "changes" },
            {
              id: "eights",
              label: "Three eights: A-8, and 9-8, 8-7, 8-6, T-8 suited",
              hands: "A8, 98s, 87s, 86s, T8s",
              in: "both",
            },
            {
              id: "beats",
              label: "K-8 and 8-8",
              hands: "K8, 88",
              in: "both",
              why: "These have you beat. They'd usually have raised by now, but not always.",
            },
          ],
          explain:
            "24 kings against 16 eights you beat and 7 hands that beat you. On most rivers one pair is a much bigger crowd than that. The $60 thinned it out.",
        },
        {
          id: "which",
          kind: "choice",
          think: "choose",
          concepts: ["value-target"],
          prompt: "Worse hands that call, less better ones, times the bet. Which wins?",
          hint: "40 less 7, at $80. 16 less 7, at $215.",
          options: [
            {
              id: "eighty",
              label: "$80, by a bit",
              verdict: "best",
              why: "33 × $80 is $2,640. 9 × $215 is $1,935.",
            },
            {
              id: "jam",
              label: "All in, for the three eights",
              verdict: "fine",
              why: "If you're sure K-8 raised long ago it's 16 × $215, which is $3,440, and this is the bet.",
            },
            {
              id: "between",
              label: "$150, so they both feel tempted",
              verdict: "wrong",
              why: "Kings aren't. The eights are, and they had $65 more.",
            },
          ],
          explain:
            "Two things to be honest about: how many cheap ones are left, and how many of the dear ones beat you. Take the seven out and the answer flips. Raises matter as well. If three eights would raise your $80, the small bet gets the big money anyway.",
        },
      ],
    },
  ],
};

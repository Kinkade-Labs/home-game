import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { missed } from "./spots";

/** The same hand on the turn, checked to you. */
const onTurn = { street: "turn", acts: 1 } as const;
const eightSeven = vary(missed, { id: "math.missed-87", cards: "8s 7s" });

export const openEndTurn: Spot = {
  id: "math.bluff-jt-turn",
  hero: "CO",
  cards: "Jd Td",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls flops with any pair. Lets go of small ones when it gets expensive.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qc 9s 3h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2d", acts: "BB check" },
  },
};
const openEndRiver = vary(openEndTurn, {
  id: "math.bluff-jt-river",
  line: {
    turn: { card: "2d", acts: "BB check, CO check" },
    river: { card: "4c", acts: "BB check" },
  },
});
const openEndShort = vary(openEndTurn, {
  id: "math.bluff-jt-short",
  villains: { BB: { stack: 45 } },
});
/** The same draw, and now the check comes with somebody behind it. */
const openEndFirst = vary(openEndTurn, {
  id: "math.bluff-jt-first",
  hero: "HJ",
  villains: {
    BB: undefined,
    BTN: {
      type: "rec",
      notes: "Calls flops with any pair. Lets go of small ones when it gets expensive.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Qc 9s 3h", acts: "HJ bet 12, BTN call" },
    turn: { card: "2d", acts: "" },
  },
});

const sixes: Spot = {
  id: "math.sixes-queen-high",
  hero: "BTN",
  cards: "6c 6d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qc 9d 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "7h", acts: "BB check" },
  },
};

const heartsStation: Spot = {
  id: "math.a5-hearts-station",
  hero: "CO",
  cards: "Ah 5h",
  villains: {
    BB: { type: "station", notes: "Hasn't folded a pair tonight. Hasn't bet one either." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "9d", acts: "BB check" },
  },
};

const bigDraw: Spot = {
  id: "math.jt-spades-fifteen",
  hero: "BTN",
  cards: "Js Ts",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9s 8d 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4h", acts: "BB check" },
  },
};

export const BEAT_THE_CHECK: Lesson = {
  id: "math.beat-the-check",
  title: "Better than what?",
  asks: "I could just check. Is betting better than that?",
  summary: "A bet that makes money can still be a mistake. Find out what the check was worth.",
  teaches: ["semi-bluff", "free-card"],
  needs: ["math.break-even", "math.outs"],
  steps: [
    {
      id: "it-makes-money",
      title: "A bluff that works, and shouldn't be made",
      table: { spot: eightSeven },
      blocks: [
        {
          kind: "text",
          text: "A river you've seen before. $45 in the middle, he's checked three times, and a pot-size bluff needs to work half the time. You've been through his hands and he folds about six in ten. With nine-high you bet it and didn't look back.\n\nTonight you've got [8s 7s] instead. A pair of sevens, with a king and a jack over it.",
        },
        {
          kind: "question",
          question: {
            id: "sevens",
            think: "choose",
            concepts: ["break-even", "showdown-value"],
            kind: "act",
            prompt: "He still folds six in ten. Your move.",
            hint: "Which six?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You already beat his sixes, fives, threes and missed hearts. Turn it over and collect.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "Who calls and loses? A few sixes and fives. Everyone else who calls has you beaten.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "It works, and it makes money. Less money than doing nothing would have.",
              },
            ],
            explain:
              "Nearly everything that folds was losing to you. So the bet wins pots you'd have won anyway, and pays $45 to the ones you wouldn't.",
          },
        },
      ],
    },
    {
      id: "two-piles-of-money",
      title: "Nine dollars, or nineteen",
      table: { spot: eightSeven },
      blocks: [
        {
          kind: "math",
          title: "The same hand, two ways",
          lines: [
            {
              say: "Bet: win $45 six times in ten, lose $45 four times",
              sum: "0.6 * 45 - 0.4 * 45",
              is: 9,
              unit: "$",
            },
            { say: "Check: you're good 42% of the time", sum: "0.42 * 45", is: 19, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Half is what a bet needs to beat **folding**. Nobody's asking you to fold. You can check, and with a pair of sevens the check is worth $19. That's what the bet has to beat.\n\nSo put it on the bill. Your bet, plus what the check would have earned you, over the pot plus your bet.",
        },
        {
          kind: "math",
          title: "The bar that counts",
          lines: [
            {
              say: "With nine-high, a check earns nothing",
              sum: "(45 + 0) / (45 + 45)",
              is: 50,
              unit: "%",
            },
            { say: "With a pair of sevens", sum: "(45 + 19) / (45 + 45)", is: 71, unit: "%" },
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "Beat the check, not zero",
          text: "Nine-high had nothing to lose, which is why it was a good bluff. The better your hand does by checking, the more folds you need before betting is worth it. You won't work out 71% at the table. “This wins a fair bit by itself” is enough.",
        },
      ],
    },
    {
      id: "with-outs",
      title: "It needs less when you have outs",
      table: { spot: missed, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Back up one street. It's the turn, he's just checked, and you've still got nine hearts coming. If you bet the pot here and he calls, you're not dead. You win about one of those in five.\n\nThat's a {semi-bluff}, and the outs pay part of the bill.",
        },
        {
          kind: "math",
          title: "$45 into $45 with a one-in-five draw",
          lines: [
            { say: "The pot if he calls", sum: "45 * 3", is: 135, unit: "$" },
            { say: "Your fifth of it", sum: "135 / 5", is: 27, unit: "$" },
            { say: "So a call really costs you", sum: "45 - 27", is: 18, unit: "$" },
            { say: "It has to work", sum: "18 / (45 + 18)", is: 29, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "From one time in two to under one in three, just for holding a draw. (No river betting in that sum. If a heart comes and he pays you, it's lower still. If he might raise and make you fold, it's higher.)\n\nThe five-second version: with one card to come, a flush draw takes about 20 points off a pot-size bet. For half the pot it's about 10.",
        },
        {
          kind: "question",
          question: {
            id: "why-lower",
            think: "predict",
            concepts: ["semi-bluff", "break-even"],
            kind: "choice",
            prompt: "On the river the same bet with the same cards needs 50% again. What happened?",
            options: [
              {
                id: "no-cards",
                label: "No more cards: when he calls, I lose all of it",
                verdict: "best",
                why: "The fifth of the pot you owned on the turn is gone.",
              },
              {
                id: "stronger",
                label: "His {range} got stronger on the way",
                verdict: "wrong",
                why: "He checked again. If anything it's weaker. The bar doesn't care, though, only the belief does.",
              },
              {
                id: "bigger",
                label: "The pot got bigger, so the bluff costs more",
                verdict: "wrong",
                why: "It's the same $45 on both streets.",
              },
            ],
            explain:
              "Same bet, same person, twenty points dearer. A bluff costs least while there are still cards to come.",
          },
        },
      ],
    },
    {
      id: "free-card",
      title: "But the next card was free",
      table: { spot: missed, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "That 29% keeps you from losing money, and it's compared with giving up. You weren't going to give up. He's checked, you're on the button, and you can check behind and look at the river for nothing.\n\nSo what's checking worth? A fifth of the $45 is yours if nobody bets again.",
        },
        {
          kind: "math",
          title: "Bet, or take the free card?",
          lines: [
            { say: "Checking: a fifth of the pot", sum: "45 / 5", is: 9, unit: "$" },
            { say: "Betting, when he folds", sum: "45", is: 45, unit: "$" },
            { say: "Betting, when he calls: you're down", sum: "45 - 27", is: 18, unit: "$" },
            {
              say: "Folds you need for the bet to be better",
              sum: "(9 + 18) / (45 + 18)",
              is: 43,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "Two bars, then. Above 29% the bet makes money. Above 43% it makes **more** than the free card does. When you're last and he's checked, the second one is yours.\n\nIt's the pair of sevens again. The check was worth something, so the bet has more to beat.",
        },
      ],
    },
    {
      id: "is-it-free",
      title: "Is your check really free?",
      blocks: [
        {
          kind: "text",
          text: "That $9 only exists if you get to see the river. On the button, after he's checked, you do. In front of someone who bets every time you check, you tap the table and get a bill for $30.\n\nSo before you compare anything, ask what happens after you check.",
        },
        {
          kind: "question",
          question: {
            id: "free-or-not",
            think: "predict",
            concepts: ["free-card", "position"],
            kind: "sort",
            prompt: "You've got a flush draw on the turn. What's a check going to get you?",
            buckets: [
              { id: "free", label: "The river, for nothing" },
              { id: "bill", label: "A bill, quite often" },
            ],
            items: [
              { id: "button", label: "You're on the button and he's checked", in: "free" },
              { id: "maniac", label: "You're first, with a maniac behind you", in: "bill" },
              {
                id: "station",
                label: "You're first, and the one behind you never bets",
                in: "free",
                why: "Second-best seat in the house, if you picked who's behind you.",
              },
              {
                id: "middle",
                label: "One person checked, one still to act",
                in: "bill",
                why: "You aren't last. Somebody can still charge you.",
              },
              {
                id: "called-allin",
                label: "Everybody left in the hand is all in but you",
                in: "free",
              },
            ],
            explain:
              "The more likely the bill, the less your check is worth, and the closer you are to the lower bar. It's one reason people bet their draws from the front and take the free card from the back.",
          },
        },
      ],
    },
    {
      id: "change-it",
      title: "Jack-ten, betting without a pair",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "jack-ten",
            title: "Jack-ten, betting without a pair",
            start: {
              table: { spot: openEndTurn },
              question: {
                id: "start",
                think: "choose",
                concepts: ["semi-bluff", "fold-equity"],
                kind: "act",
                prompt: "He checks the turn. $45 in the middle, and any king or eight is yours.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "The free card's worth about $8. You're also letting threes and nines off the hook.",
                  },
                  {
                    id: "third",
                    act: "bet",
                    size: 0.33,
                    verdict: "wrong",
                    why: "“When it gets expensive” is the whole read. $15 isn't.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "best",
                    why: "It wants about 45% folds to beat the free card, and most of what he has is smaller than a queen.",
                  },
                ],
                explain:
                  "He called the flop with any pair, so split those. Queens are about 50 of his hands. Nines, threes and little pairs are about 100. If the threes and little pairs go, and half the nines with them, that's half of him, and you needed 45%. A king or an eight pays for some of the times you're wrong.",
              },
            },
            twists: [
              {
                id: "river",
                changes: "action",
                next: true,
                from: "start",
                say: "You check instead. The river's the [4c] and he checks again.",
                table: { spot: openEndRiver },
                question: {
                  id: "river",
                  think: "predict",
                  concepts: ["break-even"],
                  kind: "choice",
                  prompt:
                    "$45 into $45, same as you were thinking of a minute ago. What does it need now?",
                  options: [
                    {
                      id: "third",
                      label: "Still about a third",
                      verdict: "wrong",
                      why: "That included eight cards that could save you. There aren't any cards.",
                    },
                    {
                      id: "half",
                      label: "Half",
                      verdict: "best",
                      why: "One bet in the pot, plus one.",
                    },
                    {
                      id: "two-thirds",
                      label: "Two-thirds",
                      verdict: "wrong",
                      why: "That's for twice the pot.",
                    },
                  ],
                  explain:
                    "Fifty. You took the free card, it missed, and the bluff now costs full price. It might still be a good one: he's checked three times. It just has to clear a higher bar than the turn bet did.",
                },
                shift:
                  "It's still $45 at the same person. On the turn your outs were paying for 17 points of it, and they've run out.",
              },
              {
                id: "first",
                changes: "position",
                from: "start",
                say: "Back on the turn with your draw, but you've swapped sides. You raised from the hijack, he called on the button, and it's on you first.",
                table: { spot: openEndFirst },
                question: {
                  id: "first",
                  think: "choose",
                  concepts: ["semi-bluff", "out-of-position", "free-card"],
                  kind: "act",
                  prompt: "$47 in the middle. Say he bets about half the time when you check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Half the time you see the river. The other half you're paying, or folding the draw.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "He's still not letting a pair go for $16.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "The same bet to the same person, with less to beat.",
                    },
                  ],
                  explain:
                    "The $8 free card only turns up half the time now, so call it $4. That takes the bar from about 45% to 38%. He folded about half before, and he still does.",
                },
                shift:
                  "Same bet, better reason. Nothing about his hands changed. What you were giving up by betting got smaller.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "Back on the turn. He started with $45, so he has $23 left.",
                table: { spot: openEndShort },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["fold-equity"],
                  kind: "act",
                  prompt: "$45 in the middle and $23 behind him.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "For $23 into $45 he isn't folding a pair. Take the card.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "It only needs about 14% to break even, which sounds great. It needs nearly 30% to beat the free card, and he's calling with everything.",
                    },
                  ],
                  explain:
                    "He'd be getting three to one on his last $23. Betting costs you $23 for a card you can have for free. A bluff needs somebody with room to fold.",
                },
                shift:
                  "The bar dropped and so did the folds, further. Short stacks don't fold, so what you have left is the draw.",
              },
            ],
            lesson:
              "Three things pay for a bet like this: hands that fold, cards to come, and a check that wasn't worth much. The river took the cards away, the front seat took the free look away, and the short stack took the folds.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you bluff, ask what a check wins. The bet has to do better than that.",
    "Outs pay part of the bill. A flush draw takes about 20 points off a pot-size bluff on the turn.",
    "Last to act, the next card is free. In front of somebody who bets, it isn't.",
  ],
  drills: [
    {
      id: "what-you-give-up",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["showdown-value", "bluff"],
          kind: "sort",
          prompt:
            "River: [Kc 8d 4s 2h Js]. He called one bet on the flop and has checked since. What do you give up by bluffing each of these?",
          buckets: [
            { id: "nothing", label: "Nothing" },
            { id: "some", label: "A little" },
            { id: "lots", label: "A lot" },
          ],
          items: [
            { id: "sixfive", label: "[6h 5h]", in: "nothing" },
            { id: "tennine", label: "[Th 9h]", in: ["nothing", "some"] },
            {
              id: "acequeen",
              label: "[Ah Qc]",
              in: "some",
              why: "Beats a missed draw or two. He called with something, though.",
            },
            {
              id: "nines",
              label: "[9c 9h]",
              in: "lots",
              why: "Ahead of every eight and every small pair.",
            },
            { id: "eight", label: "[Ac 8c]", in: "lots" },
          ],
          explain:
            "Read it as a list of bluffs from best to worst. Six-high is at the top because it's the worst hand.",
        },
      ],
    },
    {
      id: "price-a-check",
      tags: { level: 1 },
      questions: [
        {
          id: "worth",
          think: "predict",
          concepts: ["showdown-value", "ev"],
          kind: "number",
          prompt:
            "$60 in the middle on the river. You think your pair is good three times in ten. What's a check worth?",
          answer: 18,
          within: 1,
          unit: "$",
          explain: "Three tenths of $60. Any bluff with this hand starts $18 behind.",
        },
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "Now you're thinking of bluffing $60 with it. How often do they have to fold before that beats checking?",
          hint: "$60 plus the $18, over $120.",
          answer: 65,
          within: 3,
          unit: "%",
          explain:
            "78 over 120. It was 50% with a hand that never wins. This one does, so it's 65%.",
        },
      ],
    },
    {
      id: "it-worked",
      tags: { level: 2 },
      questions: [
        {
          id: "sevens-folded",
          think: "goal",
          concepts: ["showdown-value", "bluff"],
          kind: "choice",
          prompt:
            "Your friend had pocket nines on [Ks 7d 5c 2h 3s] and bet the river as a bluff. She folded sixes and he showed the nines, delighted. What did the bet win him?",
          options: [
            {
              id: "pot",
              label: "The pot. It worked",
              verdict: "wrong",
              why: "It was his already. Nines beat sixes.",
            },
            {
              id: "nothing",
              label: "Nothing he wouldn't have had by checking",
              verdict: "best",
              why: "And if she'd had a king he'd have paid for the lesson.",
            },
            {
              id: "respect",
              label: "Respect, and calls later on",
              verdict: "wrong",
              why: "From her side it looked like he bet nines. She'll remember it as reasonable.",
            },
          ],
          explain:
            "When a bluff works, ask what folded. If you were beating it, you paid for something you owned.",
        },
      ],
    },
    {
      id: "sixes-on-a-river",
      table: { spot: sixes },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-loses",
          think: "read",
          concepts: ["showdown-value", "range"],
          kind: "pick",
          prompt:
            "He called $12 on [Qc 9d 4s] and it's been checked since. Which of these could he have that sixes beat?",
          options: [
            { id: "jt", label: "Jack-ten that never got there", right: true },
            { id: "four", label: "Five-four suited", right: true },
            {
              id: "nine",
              label: "Ten-nine",
              right: false,
              why: "A pair of nines. That one calls you, too.",
            },
            { id: "eights", label: "Pocket eights", right: false },
            { id: "t8", label: "Ten-eight suited", right: true },
          ],
          explain:
            "Missed straight draws, a four, fives and threes. It's a bit over a third of what he can have here.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value", "break-even"],
          kind: "act",
          prompt: "$45 in the middle. He checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Worth about $17 on average, and it costs nothing.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.55,
              verdict: "wrong",
              why: "$25 folds the hands you beat and gets called by nines.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Now some nines go too, and you'd need about seven folds in ten.",
            },
          ],
          explain:
            "If you'd had [Jh Tc] you'd be thinking hard about a bet. Sixes aren't much of a hand. They're enough of one to make bluffing a bad deal.",
        },
      ],
    },
    {
      id: "nut-draw-and-a-station",
      table: { spot: heartsStation },
      tags: {
        level: 2,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff", "free-card", "station"],
          kind: "act",
          prompt:
            "Nine hearts, and an ace that would probably be good. $51 in the middle, and they've checked.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "About one time in four you win this on the river, and you haven't paid to find out.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "You're paying $25 to be called. The folds were the point, and there aren't any.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Bigger bills for the same answer.",
            },
          ],
          explain:
            "The draw brings the bar down a long way, and this person still doesn't clear it. Take the card. If it's a heart, *then* they can go on never folding.",
        },
      ],
    },
    {
      id: "fifteen-cards",
      table: { spot: bigDraw },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "cost-of-a-call",
          think: "predict",
          concepts: ["semi-bluff", "combo-draw"],
          kind: "number",
          prompt:
            "Jack-ten of spades on [9s 8d 2s 4h]. Fifteen cards make a straight or a flush, so you get there about one time in three. You bet $45 into $45 and he calls. On average, what has that call cost you?",
          hint: "The pot's $135 by then. A third of it is yours.",
          answer: 0,
          within: 3,
          unit: "$",
          explain: "Nothing. A third of $135 is $45, and $45 is what you put in.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff", "fold-equity", "free-card"],
          kind: "act",
          prompt: "So, he checks. $45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "A third of $45 for free is $15. The bet beats it once he folds a third of the time.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Gets a bigger pot for when you hit. It doesn't fold much.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "He'd have to fold about one time in three to beat the free card, and sixes, fives and weak eights will.",
            },
          ],
          explain:
            "With this many outs the first bar is zero: you can't lose money by being called. So the only thing the bet has to beat is $15 of free card. Two overcards that sometimes win as well make it better than that.",
        },
      ],
    },
    {
      id: "which-bar",
      tags: { level: 2 },
      questions: [
        {
          id: "which",
          think: "predict",
          concepts: ["break-even", "showdown-value", "semi-bluff"],
          kind: "sort",
          prompt: "You're about to bet the pot. More than half folds needed, half, or less?",
          buckets: [
            { id: "more", label: "More than half" },
            { id: "half", label: "Half" },
            { id: "less", label: "Less than half" },
          ],
          items: [
            { id: "air", label: "River, seven-high", in: "half" },
            { id: "third-pair", label: "River, third pair", in: "more" },
            { id: "draw", label: "Turn, flush draw, you're last", in: "less" },
            {
              id: "ace-high",
              label: "River, ace-high, against somebody full of missed draws",
              in: "more",
              why: "It's beating most of what you'd be folding out.",
            },
            { id: "draw-first", label: "Turn, flush draw, a maniac behind you", in: "less" },
          ],
          explain:
            "Start at half. Outs pull it down. Anything you could win by checking pushes it up.",
        },
      ],
    },
    {
      id: "say-the-comparison",
      table: { spot: missed, at: onTurn },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["semi-bluff", "free-card"],
          kind: "say",
          prompt:
            "Back on the turn with [9h 8h], and he's checked. Talk yourself into betting or into checking. Either's allowed.",
          model:
            "If I check I see the river free, and that's worth about nine dollars. If I bet the pot I need him to fold a bit over four times in ten. He calls one bet with any pair and then looks for a way out, so I think sixes, fives and the missed ace-highs go. That's about enough. I'd bet, and if he were a station I'd take the card.",
          points: [
            "You said what checking gets you",
            "You said what happens when he calls",
            "You named hands that fold",
            "You said who'd change your mind",
          ],
          explain:
            "If your reason for betting was “I might win it right now”, that's half a reason. The other half is what you gave up for the chance.",
        },
      ],
    },
  ],
};

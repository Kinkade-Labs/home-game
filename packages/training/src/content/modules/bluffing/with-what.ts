import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { LAST_TO_ACT, sixFive } from "./spots";

/**
 * The river range behind the counts: 15 missed spade draws, A8, 98, 87 (36) and 77, 66, 55 fold to
 * $80; TT, 99, four suited jacks, KQ, KT, K9, K7s, KJ, 44 and 22 call. With 6h5h in your hand
 * that's 63 against 70. The same range is counted again for each of the other hands, with their
 * cards taken out: 7s5s 53/70, As7s 48/69, 9h8h 55/64, QsTs 62/59.
 */
export const sevenFiveSpades = vary(sixFive, { id: "bluffing.75-spades", cards: "7s 5s" });
export const aceSevenSpades = vary(sixFive, { id: "bluffing.a7-spades", cards: "As 7s" });
export const nineEightPair = vary(sixFive, { id: "bluffing.98-third-pair", cards: "9h 8h" });
export const queenTenSpades = vary(sixFive, { id: "bluffing.qt-spades", cards: "Qs Ts" });

export const sevenSixChecked: Spot = {
  id: "bluffing.76-checked-down",
  hero: "BTN",
  cards: "7h 6h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9c 8d 3h", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "Kd", acts: "BB check" },
  },
};

export const queenJackHearts: Spot = {
  id: "bluffing.qj-big-draw",
  hero: "CO",
  cards: "Qh Jh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Th 8h 2c", acts: "BB check" },
  },
};
export const fiveFourClubs = vary(queenJackHearts, { id: "bluffing.54-nothing", cards: "5c 4c" });
export const fiveFourNit = vary(fiveFourClubs, {
  id: "bluffing.54-nothing-nit",
  villains: { BB: { type: "nit" } },
});

export const fiveFourGivenUp: Spot = {
  id: "bluffing.54-given-up",
  hero: "BTN",
  cards: "5c 4c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh Qs 7d", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB check" },
  },
};

export const jackTenSpades: Spot = {
  id: "bluffing.jt-holding-folds",
  stack: 300,
  hero: "HJ",
  cards: "Js Ts",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Qs 7s 2h", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "3d", acts: "BB check, HJ bet 30, BB call" },
    river: { card: "Qd", acts: "BB check" },
  },
};

export const withWhat: Lesson = {
  id: "bluffing.with-what",
  title: "Which missed hand?",
  asks: "I have a few hands that can't win. Which one bets?",
  summary: "The one that beats nothing and isn't holding the cards you want them to have.",
  teaches: ["unblock", "air"],
  steps: [
    {
      id: "four-hands",
      title: "Pick one",
      table: { spot: sixFive },
      blocks: [
        {
          kind: "text",
          text: "King-eight-four with two spades, a deuce, a jack. He's called $12 and $30. The spades didn't come. $105 in the middle.\n\nYou could get here with a lot of hands that didn't work out. Here are four of them.",
        },
        {
          kind: "question",
          question: {
            id: "gut-pick",
            think: "choose",
            concepts: ["bluff", "unblock"],
            kind: "choice",
            prompt: "You're going to bluff $80 with exactly one of these. Which?",
            options: [
              {
                id: "sixfive",
                label: "[6h 5h]",
                verdict: "best",
                why: "Beats nothing, and it leaves all his missed spades where they are. It takes a few pocket sixes and fives with it, and that's a small price.",
              },
              {
                id: "sevenfive",
                label: "[7s 5s]",
                verdict: "wrong",
                why: "The one most people pick: “I missed my flush.” So did he, and you're holding two of his spades.",
              },
              {
                id: "aceseven",
                label: "[As 7s]",
                verdict: "wrong",
                why: "Ace-high wins a few by checking, and the ace of spades is in a lot of the hands you want him to have.",
              },
              {
                id: "nineeight",
                label: "[9h 8h]",
                verdict: "wrong",
                why: "That's a pair. It beats every spade draw that missed, for free.",
              },
            ],
            explain:
              "Two questions sort them out, and neither needs a calculator. What does this hand beat if I check? And is it one of the hands I'm hoping he has?",
          },
        },
      ],
    },
    {
      id: "one-of-his",
      title: "Don't hold the hand you want him to have",
      table: { spot: sevenFiveSpades },
      blocks: [
        {
          kind: "text",
          text: "What folds to $80 here? Mostly a flush draw that missed. He'd love an excuse to throw one of those away.\n\nSo here you are with [7s 5s], a flush draw that missed. There are only so many spades, and two of the ones he'd be folding are in your hand. Every missed draw you hold is one he can't have. With [6h 5h] all of his are still out there, waiting to be folded.\n\nThe other filter's simpler. If your hand can win by checking, leave it alone. Nine-eight already beats those missed spades. Why pay $80 to make them go away?",
        },
        {
          kind: "callout",
          tone: "key",
          title: "The hand you want",
          text: "Beats nothing he'd check. Holds nothing he'd fold. That's {air} in the right suits, and it's usually uglier than the hand you felt like bluffing.",
        },
        {
          kind: "question",
          question: {
            id: "what-is-wrong-with-it",
            think: "choose",
            concepts: ["unblock", "showdown-value"],
            kind: "sort",
            prompt: "Same river, six more hands. What's wrong with bluffing each one?",
            buckets: [
              { id: "his", label: "It's one of his folds" },
              { id: "wins", label: "It can win by checking" },
              { id: "nothing", label: "Nothing. Bluff it" },
            ],
            items: [
              { id: "nine-seven", label: "[9s 7s]", in: "his" },
              { id: "ace-eight", label: "[Ac 8c]", in: "wins" },
              { id: "seven-six", label: "[7h 6h]", in: "nothing" },
              {
                id: "ace-trey",
                label: "[As 3s]",
                in: "his",
                why: "The best flush draw he could have missed.",
              },
              {
                id: "sevens",
                label: "[7c 7d]",
                in: "wins",
                why: "A small pair, and it beats every draw.",
              },
              { id: "seven-five", label: "[7d 5d]", in: "nothing" },
            ],
            explain:
              "You can do this at the table in the time it takes him to look at his cards. The next few screens put numbers on it, to show you how much it's worth. It's a few points: enough to choose between two bluffs, not enough to make a bad one good.",
          },
        },
      ],
    },
    {
      id: "who-goes",
      title: "Now count it: who's folding?",
      table: { spot: sixFive },
      blocks: [
        {
          kind: "question",
          question: {
            id: "sort-kings",
            think: "predict",
            concepts: ["fold-equity", "combo"],
            kind: "sort",
            prompt: "$80 into $105. It needs 43%. Who goes?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "calls", label: "Calls" },
            ],
            items: [
              {
                id: "spades",
                label: "Missed spades, [As Qs] down to [7s 5s]",
                hands:
                  "AsQs, AsTs, As9s, As7s, As6s, As5s, As3s, QsTs, Qs9s, Qs7s, Ts9s, Ts7s, 9s7s, 7s6s, 7s5s",
                in: "folds",
              },
              {
                id: "eights",
                label: "Eights: A-8, 9-8, 8-7",
                hands: "A8, 98, 87",
                in: "folds",
                why: "Second pair became third pair when the jack came.",
              },
              { id: "small", label: "7-7, 6-6, 5-5", hands: "77, 66, 55", in: "folds" },
              {
                id: "middling",
                label: "T-T and 9-9",
                hands: "TT, 99",
                in: ["calls", "folds"],
                why: "Could go either way. We've counted them as calls, to be careful.",
              },
              {
                id: "jacks",
                label: "Spade draws that hit the jack",
                hands: "AsJs, QsJs, JsTs, Js9s",
                in: "calls",
              },
              { id: "kings", label: "Kings", hands: "KQ, KT, K9, K7s", in: "calls" },
              { id: "strong", label: "K-J and sets", hands: "KJ, 44, 22", in: "calls" },
            ],
            explain:
              "63 fold and 70 call, tens and nines included. That's 47%, a little over the bar. When it's that thin, which two cards you're holding starts to matter.",
          },
        },
      ],
    },
    {
      id: "holding-his-folds",
      title: "And what your two cards take away",
      table: { spot: sevenFiveSpades },
      blocks: [
        {
          kind: "question",
          question: {
            id: "how-many-gone",
            think: "predict",
            concepts: ["unblock", "blocker"],
            kind: "number",
            prompt:
              "He had 15 missed spade draws when you held [6h 5h]: A-Q, A-T, A-9, A-7, A-6, A-5, A-3, Q-T, Q-9, Q-7, T-9, T-7, 9-7, 7-6 and 7-5. How many are left when you hold [7s 5s]?",
            hint: "Cross out everything with a seven or a five in it.",
            answer: 8,
            within: 1,
            unit: "combos",
            explain:
              "Seven of the fifteen go. Nearly half his easiest folds were in your hand the whole time.",
          },
        },
        {
          kind: "compare",
          head: ["You hold", "He folds", "A check wins"],
          rows: [
            ["[6h 5h]", "47%", "Nothing"],
            ["[7s 5s]", "43%", "Nothing"],
            ["[As 7s]", "41%", "3%"],
            ["[9h 8h]", "46%", "37%"],
          ],
          note: "The same range counted four times, with your two cards taken out each time. The bet needs 43%.",
        },
        {
          kind: "text",
          text: "Four points doesn't sound like much. But 47 against 43 was all the profit there was, and [7s 5s] just spent it.\n\nNine-eight gets its folds as well. It gives up more to get them, because a check was winning 37% of the time.",
        },
        {
          kind: "math",
          title: "Nine-eight, two ways",
          lines: [
            { say: "Check: win 37% of a $105 pot", sum: "0.37 * 105", is: 39, unit: "$" },
            {
              say: "Bet $80, get 46% folds, lose when called",
              sum: "0.46 * 105 - 0.54 * 80",
              is: 5,
              unit: "$",
            },
          ],
        },
      ],
    },
    {
      id: "both-sides",
      title: "The one that looks bad and isn't",
      table: { spot: queenTenSpades },
      blocks: [
        {
          kind: "text",
          text: "Try [Qs Ts]. Two spades, so by the rule you'd throw it out. It does remove seven of the fifteen spade draws.",
        },
        {
          kind: "question",
          question: {
            id: "queen-ten",
            think: "predict",
            concepts: ["blocker", "unblock"],
            kind: "choice",
            prompt: "What else does holding a queen and a ten do to his hands on this board?",
            options: [
              {
                id: "calls-too",
                label: "Takes away calls: some K-Q, K-T and T-T",
                verdict: "best",
                why: "Eleven of those go, counting queen-jack and jack-ten. That more than pays for the spades. He folds about 51% now.",
              },
              {
                id: "nothing",
                label: "Nothing much, it only affects the spades",
                verdict: "wrong",
                why: "He called twice on a king-high board. King-queen and king-ten are two of his biggest calling groups.",
              },
              {
                id: "worse",
                label: "Makes it worse, since he has fewer queens to fold",
                verdict: "wrong",
                why: "He wasn't holding queens without a king or a spade. The queen matters because of king-queen.",
              },
            ],
            explain:
              "So you can't stop at “I have a spade”. Look at both columns: folds you're holding, calls you're holding. Queen-ten takes seven folds and eleven calls, so it beats even six-five, which takes six folds and no calls. Seven-five takes folds and leaves the calls alone.",
          },
        },
        {
          kind: "compare",
          head: ["You hold", "Folds gone", "Calls gone", "He folds"],
          rows: [
            ["[6h 5h]", "6", "0", "47%"],
            ["[7s 5s]", "16", "0", "43%"],
            ["[Qs Ts]", "7", "11", "51%"],
          ],
          note: "Out of 69 folds and 70 calls before you take anybody's cards out.",
        },
        {
          kind: "text",
          text: "Keep this in proportion. {blocker|Blockers} move the answer a few points. They pick between two bluffs that are both close. They don't turn a bad one into a good one, and before the river, with everyone's range wide open, you can mostly forget about them.",
        },
      ],
    },
    {
      id: "earlier",
      title: "Before the river, a different question",
      blocks: [
        {
          kind: "text",
          text: "With cards to come, a bluff has a second way to win: he calls and you get there. So early on the question is how much of that you need. And that depends on him, not on you. The more often he folds, the less help your hand has to bring.",
        },
        {
          kind: "math",
          title: "A pot-size bet: how much must you win when called?",
          lines: [
            {
              say: "He folds half the time: none at all",
              sum: "(0.5 - 0.5) / (3 * 0.5)",
              is: 0,
              unit: "%",
            },
            {
              say: "He folds 40%: a {gutshot|gutshot's} worth",
              sum: "(0.6 - 0.4) / (3 * 0.6)",
              is: 11,
              unit: "%",
            },
            { say: "He folds 30%: a real draw", sum: "(0.7 - 0.3) / (3 * 0.7)", is: 19, unit: "%" },
            {
              say: "He folds 10%: nearly a made hand",
              sum: "(0.9 - 0.1) / (3 * 0.9)",
              is: 30,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "“Only bluff with draws” and “bluff with your worst hands” are both good advice, given to people in different spots. Against someone who's calling, bring a draw. Against someone who's checked twice and is waiting for it to be over, bring anything, and save the hands that can win a showdown.",
        },
        {
          kind: "question",
          question: {
            id: "which-flop-hand",
            think: "choose",
            concepts: ["semi-bluff", "fold-equity"],
            kind: "choice",
            prompt:
              "Ten-eight-deuce, two hearts. The rec checks. He'll call a decent bet with any pair and any draw, about two times in three. Which hand bets?",
            options: [
              {
                id: "qj",
                label: "[Qh Jh]",
                verdict: "best",
                why: "Flush draw, gutshot, two overcards. If he calls two times in three, this hand doesn't mind.",
              },
              {
                id: "fivefour",
                label: "[5c 4c]",
                verdict: "wrong",
                why: "He folds a third, you need more than that, and when he calls you have no draw to fall back on.",
              },
              {
                id: "ak",
                label: "[Ac Kd]",
                verdict: "wrong",
                why: "Not a crime. But it's often the best hand already, and check costs it less than anything else here.",
              },
              {
                id: "eights",
                label: "[Ac 8c]",
                verdict: "wrong",
                why: "Second pair and an ace. It can bet for value sometimes, but it isn't a bluff.",
              },
            ],
            explain:
              "He isn't folding much, so the hand has to help. On a board where he's given up, five-four of clubs would be the better pick, because queen-jack is worth keeping.",
          },
        },
      ],
    },
    {
      id: "most-give-up",
      title: "Most of them still check",
      blocks: [
        {
          kind: "text",
          text: "You now know how to choose the best bluff on a river. That isn't permission. First somebody has to fold often enough; then you ask which hand.\n\nGo back to king-eight-four. If you bluff every hand that missed, you'll be betting $80 with half your range at a man who folds 47% of the time with the *right* one. The ace-highs, the pairs and the seven-five of spades all check, and that's fine. They got to see a river.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I missed, so I have to bluff”",
          text: "It's the draw talking. Missing makes you **able** to bluff. Somebody else folding is what makes it a good idea, and your missed flush draw is evidence that his flush draws are fewer.",
        },
        {
          kind: "text",
          text: "A solver picks its bluffs exactly this way and argues about the decimals. You need the two questions, and the honesty to check the other hands.",
        },
      ],
    },
    {
      id: "run-the-cards",
      title: "Same river, four hands",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "four-cards",
            title: "Only your cards change",
            start: {
              table: { spot: sixFive },
              question: {
                id: "sixfive",
                think: "choose",
                concepts: ["bluff"],
                kind: "act",
                prompt: "[6h 5h]. He's checked.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Six-high. It's the worst hand you can have here, which is its one qualification.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    to: 80,
                    verdict: "best",
                    why: "His spades, eights and small pairs are all where you left them.",
                  },
                ],
                explain: "Holds none of his spades, beats none of his checks.",
              },
            },
            twists: [
              {
                id: "sevenfive",
                changes: "cards",
                from: "start",
                say: "Now it's [7s 5s].",
                table: { spot: sevenFiveSpades },
                question: {
                  id: "sevenfive",
                  think: "choose",
                  concepts: ["unblock"],
                  kind: "act",
                  prompt: "Seven-high, with your own missed flush draw.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Seven of his fifteen spade draws are impossible now. It's break-even at best, and break-even isn't worth $80 of nerves.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      to: 80,
                      verdict: "fine",
                      why: "About zero, on our count. If you think he folds tens too, go ahead.",
                    },
                  ],
                  explain:
                    "43% folds against a 43% bar. Same hand to look at, but you're holding the folds.",
                },
                shift: "What you beat didn't change: nothing. What he can fold did.",
              },
              {
                id: "aceseven",
                changes: "cards",
                from: "start",
                say: "[As 7s].",
                table: { spot: aceSevenSpades },
                question: {
                  id: "aceseven",
                  think: "choose",
                  concepts: ["showdown-value", "unblock"],
                  kind: "act",
                  prompt: "Ace-high.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "It beats the queen-high and ten-high spades that are left. More to the point, twelve of his fifteen spade draws have your ace or your seven in them.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      to: 80,
                      verdict: "wrong",
                      why: "41% now, under the bar. The ace of spades takes seven of his fifteen draws by itself, and the seven takes five more.",
                    },
                  ],
                  explain:
                    "It fails both filters, though not by much on either. People love bluffing with the ace of the suit. That's for boards where the flush **came in**, and it's a hand that calls you're removing.",
                },
                shift: "Now you have a little to lose by betting, and a little less to gain.",
              },
              {
                id: "nineeight",
                changes: "cards",
                from: "start",
                say: "[9h 8h].",
                table: { spot: nineEightPair },
                question: {
                  id: "nineeight",
                  think: "choose",
                  concepts: ["showdown-value"],
                  kind: "act",
                  prompt: "Third pair.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "More than a third of this pot is yours for nothing.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "Which worse hand calls? Sevens, now and then. Kings and jacks do it every time.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      to: 80,
                      verdict: "wrong",
                      why: "It folds the hands you beat.",
                    },
                  ],
                  explain:
                    "He folds just as often as he did to six-high. You'd be paying $80 to get rid of your own customers.",
                },
                shift: "The fold count hardly moved. The value of checking went from zero to $39.",
              },
            ],
            lesson:
              "Bet, don't, don't, don't. Same board, same man, same price. The worst hand is the best bluff, as long as it isn't one of his.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "On the river, bluff with a hand that beats nothing they'd check and holds nothing they'd fold.",
    "If what they fold is missed spades, your missed spades are the wrong bluff.",
    "Early on, the less they fold, the more your hand has to bring.",
    "Being able to bluff isn't having to. Most missed hands give up.",
  ],
  drills: [
    {
      id: "checked-down",
      table: { spot: sevenSixChecked },
      questions: [
        {
          id: "sort-five",
          think: "choose",
          concepts: ["bluff", "showdown-value"],
          kind: "sort",
          prompt:
            "Nobody's bet a street. Nine-eight-trey-deuce-king, he checks, $21 in the middle. For each of these hands: bet or check?",
          buckets: [
            { id: "bet", label: "Bluff it" },
            { id: "check", label: "Check it" },
          ],
          items: [
            { id: "76", label: "[7h 6h]", in: "bet" },
            {
              id: "jt",
              label: "[Jh Th]",
              in: "bet",
              why: "Missed, and jack-high beats next to nothing that would check.",
            },
            {
              id: "aj",
              label: "[As Jc]",
              in: "check",
              why: "Beats his ace-six, his queen-ten, his jack-ten. They're most of what folds.",
            },
            { id: "66", label: "[6s 6d]", in: "check" },
            {
              id: "qt",
              label: "[Qs Td]",
              in: "bet",
              why: "Another gutshot that didn't come. Queen-high loses to every ace he has, and aces fold.",
            },
          ],
          explain:
            "What folds here is ace-high and tiny pairs. Hands under that line bet; hands over it look at a free showdown.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          kind: "act",
          prompt: "You have the seven-six. Your move.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Seven-high into a man with ace-five. You'll find out you lost, and that's the most you'll get.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "It needs a third. Nearly half his hands are ace-high or worse and nobody's claimed the pot.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "fine",
              why: "In a $21 pot $30 isn't crazy, and it folds eights. It's also triple the risk for a few more.",
            },
          ],
          explain:
            "Small pots that everyone's checked are where bad hands earn their living. $21 a time.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "river", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "missed-spades-both",
      table: { spot: jackTenSpades },
      questions: [
        {
          id: "who-folds",
          think: "predict",
          concepts: ["fold-equity", "paired-board"],
          kind: "choice",
          prompt:
            "Queen-seven-deuce, two spades, a trey, and the queen pairs. He called both bets. Which hands does he throw away now?",
          options: [
            {
              id: "spades",
              label: "Mostly draws that missed",
              verdict: "best",
              why: "Queens are trips. Sevens and pocket pairs have two pair and aren't scared of a queen you'd be lucky to have.",
            },
            {
              id: "sevens",
              label: "Mostly sevens and pocket pairs",
              verdict: "wrong",
              why: "They called $42 to get here and the board just gave them queens to go with it.",
            },
            {
              id: "queens",
              label: "Weak queens like Q-8",
              verdict: "wrong",
              why: "Three queens. Try folding that.",
            },
          ],
          explain:
            "The pairing card made everything with a pair more stubborn. What's left to fold is what never had a pair.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["unblock", "bluff"],
          kind: "act",
          prompt: "You're holding [Js Ts], which was the best draw on the flop. $105.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "The one group that folds is spades, and you've got two of them.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "About break-even. If you held [Jh Th] instead, I'd like this.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "It needs half his hands. He has trip queens, a lot of sevens, and fewer spade draws than usual.",
            },
          ],
          explain:
            "Two things went wrong at once: the board stopped his pairs from folding, and your own cards ate into the rest.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "how-much-help",
      questions: [
        {
          id: "number",
          think: "predict",
          concepts: ["semi-bluff", "break-even"],
          kind: "number",
          prompt:
            "You bet $20 into $20 on the turn and he folds 40% of the time. When he calls, the $60 pot gets checked down. How often do you have to win it for the bet to break even?",
          hint: "Forty times you win $20. Sixty times you've put in $20 and need part of $60 back.",
          answer: 11,
          within: 3,
          unit: "%",
          explain:
            "Out of 100: 40 folds make $800, 60 calls cost $1,200. You're $400 short, and each called pot is $60, so you need about 7 of the 60. That's 11%, or five outs on the turn.",
        },
      ],
      tags: { level: 3 },
    },
    {
      id: "given-up",
      table: { spot: fiveFourGivenUp },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "delayed-c-bet"],
          kind: "act",
          prompt:
            "Queen-queen-seven went check, check. The deuce comes and he checks again. You have five-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Five-high doesn't win at showdown. It's an ideal hand to bet, since there's nothing to protect.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "He mostly has two cards that never met. King-nine and jack-ten aren't paying $11 to find out.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "The people folding would have gone for $11. A seven isn't going for $30 either.",
            },
          ],
          explain:
            "He's told you twice that he has nothing much, so your hand doesn't need outs. Keep your ace-jacks for checking, they win some of these by themselves.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "turn", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "helps-or-hurts",
      questions: [
        {
          id: "sort-cards",
          think: "predict",
          concepts: ["blocker", "unblock"],
          kind: "sort",
          prompt:
            "The river's [Kc 8d 6d 3s 2h]. She called two bets. She'd fold missed diamonds and eights, and call with kings. You're bluffing. Is this card in your hand helping you or hurting you?",
          buckets: [
            { id: "helps", label: "Helps" },
            { id: "hurts", label: "Hurts" },
            { id: "neither", label: "Makes no odds" },
          ],
          items: [
            {
              id: "qs",
              label: "[Qs]",
              in: "helps",
              why: "King-queen is one of her best calling hands. You've got a quarter of the queens.",
            },
            {
              id: "ad",
              label: "[Ad]",
              in: "hurts",
              why: "Every ace-high diamond draw she could have missed with has that card in it.",
            },
            {
              id: "jd",
              label: "[Jd]",
              in: "hurts",
              why: "It takes a couple of king-jacks as well, but mostly it takes diamonds.",
            },
            {
              id: "js",
              label: "[Js]",
              in: "helps",
              why: "A few king-jacks fewer, and no diamonds touched.",
            },
            { id: "4c", label: "[4c]", in: "neither", why: "Perfectly dull." },
          ],
          explain:
            "Side cards to her kings help a little. Diamonds hurt. And if you've got neither, you've still left all her folds in the deck, which is most of what you want.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "why-not-ace-high",
      questions: [
        {
          id: "ace-high",
          think: "goal",
          concepts: ["showdown-value", "bluff"],
          kind: "choice",
          prompt:
            "River, [Js 8s 4h 3c 2d]. He called the flop, then checked twice. You have [Ah Kc] and a friend says to bluff it, “you've only got ace-high”. What's the best reply?",
          options: [
            {
              id: "beats",
              label: "What folds is mostly hands I beat",
              verdict: "best",
              why: "Queen-ten, king-nine, busted spades, ace-seven. Ace-king has all of them in its pocket already.",
            },
            {
              id: "calls",
              label: "He'll call, they always call",
              verdict: "wrong",
              why: "He'd fold plenty. That's what makes it tempting. It's **which** hands that's the trouble.",
            },
            {
              id: "size",
              label: "Only if I make it big enough to fold a jack",
              verdict: "wrong",
              why: "You'd be risking a lot to move the hands least likely to move, with a hand that wins some of the time.",
            },
          ],
          explain:
            "If ace-king had been seven-five, the same bet would be a good one. The better your missed hand is, the less there is to gain by bluffing it.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "help-run",
      whatIf: {
        id: "flop-help",
        title: "Ten-eight-deuce, two hearts",
        start: {
          table: { spot: queenJackHearts },
          question: {
            id: "qj",
            think: "choose",
            concepts: ["semi-bluff", "combo-draw"],
            kind: "act",
            prompt: "Queen-jack of hearts, and the rec checks to you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Twelve cards make you a flush or a straight, and a queen or a jack makes top pair. Get money in while he still thinks he's ahead.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "It works. He calls that with everything, and the pot stays small for the times you hit.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.8,
                verdict: "best",
                why: "Some folds now, and a pot worth winning when a heart, a nine or a queen comes.",
              },
            ],
            explain:
              "He only folds a third of the time. This hand wins about six times in ten against the ones that call, so it doesn't care.",
          },
        },
        twists: [
          {
            id: "fivefour",
            changes: "cards",
            from: "start",
            say: "You have [5c 4c].",
            table: { spot: fiveFourClubs },
            question: {
              id: "fivefour",
              think: "choose",
              concepts: ["fold-equity", "air"],
              kind: "act",
              prompt: "He checks. Five-high, no draw.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "He calls with tens, eights, deuces and hearts. When he does, you've got no draw. A club or a three would only give you the start of one.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "wrong",
                  why: "It needs a third and gets about that. Then you're on the turn with five-high and a bigger decision.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.8,
                  verdict: "wrong",
                  why: "It needs 45% and he folds about a third.",
                },
              ],
              explain:
                "Same flop and same folds. Queen-jack could afford the calls and this can't.",
            },
            shift: "How often he folds hasn't changed. What happens to you when he doesn't has.",
          },
          {
            id: "nit",
            changes: "player",
            from: "last",
            say: "Keep the [5c 4c]. It's a {nit} in the big blind now.",
            table: { spot: fiveFourNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "fold-equity"],
              kind: "act",
              prompt: "The nit checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Nothing wrong with it. You're passing on a small profit.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "He folds ace-queen, king-jack, pocket fours and the eights he isn't sure of. More than half. Your cards hardly matter.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$190 to win $21. The hands he calls with are the hands he's been waiting for.",
                },
              ],
              explain:
                "One bet, and if he calls, you're done. He has a ten or better and he isn't leaving.",
            },
            shift:
              "Now he folds so much that the hand needs no help. The worst cards became good enough because the person changed.",
          },
        ],
        lesson:
          "A bluff gets paid by folds or by cards. When one's short, the other has to make it up.",
      },
      questions: [],
      tags: { level: 2, players: ["rec"], street: "flop", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "queen-ten-again",
      table: { spot: queenTenSpades },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["blocker", "unblock"],
          kind: "act",
          prompt: "Queen-ten of spades on K-8-4-2-J. $105, he's checked, and it's thin.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Defensible, if you think kings with a queen or a ten aren't a big part of his range.",
            },
            {
              id: "bet",
              act: "bet",
              to: 80,
              verdict: "best",
              why: "You've lost seven of his spades and also a pile of king-queen and king-ten. He folds a touch over half.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.2,
              verdict: "wrong",
              why: "It folds the spades you haven't got a card of and nobody else. Eights call $20.",
            },
          ],
          explain:
            "A spade in your hand isn't good or bad by itself. Count what it takes from each side.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "say-the-filters",
      table: { spot: aceSevenSpades },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["unblock", "showdown-value"],
          kind: "say",
          prompt:
            "Explain to somebody why you're checking the nut flush draw that missed, when you'd have bet [6h 5h].",
          model:
            "I want him to fold missed spades, and with the ace and the seven in my hand there are only three left out of fifteen. Plus ace-high beats the ones he's got left. Six-five of hearts beats nothing and leaves all his spades in there.",
          points: [
            "You named the hands you wanted him to fold",
            "You said what your two spades do to that group",
            "You mentioned that ace-high wins a few by checking",
          ],
          explain:
            "“Because I might get called” is true of all four hands, so it can't be the reason. What separates them is who's left to fold.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};

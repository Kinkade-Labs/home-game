import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  eightSeven,
  eightSevenBetAgain,
  eightSevenBigBlind,
  eightSevenBlank,
  eightSevenTrapper,
} from "./spots";

/** Pocket eights under a queen: the same two bets from two different people. */
const eightsTwice: Spot = {
  id: "facing-bets.eights-second-bet",
  hero: "BTN",
  cards: "8h 8d",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Bet twice and checked the river five times tonight. Showed A-K, A-J, A-K, K-T, and one queen.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Qs 7d 3c", acts: "CO bet 12, BTN call" },
    turn: { card: "2h", acts: "CO bet 30" },
  },
};
const eightsMeansIt = vary(eightsTwice, {
  id: "facing-bets.eights-second-bet-nit",
  villains: {
    CO: { type: "nit", notes: "Has bet the turn twice tonight. Showed aces and a set." },
  },
});

const kingQueen: Spot = {
  id: "facing-bets.king-queen-turns",
  stack: 300,
  hero: "BTN",
  cards: "Ks Qs",
  villains: {
    HJ: {
      type: "rec",
      tendencies: ["gives-up-turns"],
      notes: "Bets the flop when they raised. Goes quiet on the turn unless they've got it.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Js 8h 3d", acts: "HJ bet 12, BTN call" },
    turn: { card: "5s", acts: "HJ check, BTN bet 30, HJ call" },
    river: { card: "2c", acts: "HJ check" },
  },
};

const aceJack: Spot = {
  id: "facing-bets.ace-jack-float",
  hero: "BTN",
  cards: "As Js",
  villains: {
    HJ: {
      type: "reg",
      tendencies: ["gives-up-turns"],
      notes: "Folded the turn the last three times somebody called their flop bet.",
    },
  },
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Ts 6d 2c", acts: "HJ bet 12" } },
};
const aceJackBarreler = vary(aceJack, {
  id: "facing-bets.ace-jack-float-barreler",
  villains: {
    HJ: {
      type: "reg",
      tendencies: ["barrels-too-much"],
      notes: "Bet all three streets four times in the last two hours.",
    },
  },
});
const aceJackNit = vary(aceJack, {
  id: "facing-bets.ace-jack-float-nit",
  villains: { HJ: { type: "nit", notes: "Bets when they have it, checks when they don't." } },
});

const shortStack: Spot = {
  id: "facing-bets.float-short",
  hero: "BTN",
  cards: "Qd Jd",
  villains: { CO: { type: "rec", stack: 60, notes: "Down to $60 and visibly tired of folding." } },
  line: { pre: "CO raise 10, BTN call", flop: { cards: "9c 6d 3s", acts: "CO bet 15" } },
};

const noReason: Spot = {
  id: "facing-bets.king-ten-second-bet",
  hero: "BTN",
  cards: "Kh Th",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "9h 7c 2d", acts: "CO bet 12, BTN call" },
    turn: { card: "3s", acts: "CO bet 35" },
  },
};

const checkedToYou: Spot = {
  id: "facing-bets.ace-ten-checked-to",
  hero: "BTN",
  cards: "Ad Td",
  villains: {
    HJ: { type: "reg", notes: "Bets good hands on the spot. Hasn't trapped anyone tonight." },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "8d 5s 3c", acts: "HJ bet 12, BTN call" },
    turn: { card: "Kc", acts: "HJ check" },
  },
};

export const withAPlan: Lesson = {
  id: "facing-bets.with-a-plan",
  title: "Call now, for what?",
  asks: "If I call, what am I hoping happens?",
  summary: "A call is half a play. Know the other half before you make it.",
  teaches: ["float", "implied-odds"],
  steps: [
    {
      id: "hoping-for",
      title: "What are you hoping for?",
      table: { spot: eightSeven, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $300 deep. A reg opens to $10, you call on the button with [8c 7c], and it comes [9h 5c 2s]. They bet $12 into $23.\n\nYou have eight-high. It isn't quite nothing: a six makes a straight, and there's one club out there. You're thinking about calling.\n\nYou've walked hands forward a street before. Here the walk comes first, because without it this call is just $12 gone.",
        },
        {
          kind: "question",
          question: {
            id: "best-thing",
            think: "goal",
            concepts: ["float", "gutshot"],
            kind: "choice",
            prompt:
              "This reg bets nearly every flop after raising. Three times tonight they've checked the turn and folded. If you call, what's the likeliest *good* thing to happen next?",
            options: [
              {
                id: "six",
                label: "The six comes and I stack them",
                verdict: "wrong",
                why: "Lovely when it happens. Four cards out of 47, so about 9% of the time.",
              },
              {
                id: "check",
                label: "They check, and the pot's there to be taken",
                verdict: "best",
                why: "It happens with their ace-kings and king-jacks, and there are far more of those than sixes.",
              },
              {
                id: "pair",
                label: "I make a pair and get to showdown",
                verdict: "wrong",
                why: "A pair of eights or sevens under a nine. It wins sometimes, but nobody calls $12 for that.",
              },
            ],
            explain:
              "People justify this call with the six. The six is a bonus. The call is mostly a bet that this person is about to give up, made from the seat where you get to see it happen.",
          },
        },
      ],
    },
    {
      id: "sort-the-turns",
      title: "Look at the turn before it comes",
      table: { spot: eightSeven, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Do this while the $12 is still in front of you. Which cards let you carry on if they bet again, and which ones end it?",
        },
        {
          kind: "question",
          question: {
            id: "turn-cards",
            think: "predict",
            concepts: ["open-ender", "flush-draw", "backdoor"],
            kind: "sort",
            prompt: "Sort the turn cards for [8c 7c] on [9h 5c 2s].",
            buckets: [
              { id: "good", label: "Something to go on with" },
              { id: "nothing", label: "Still eight-high" },
            ],
            items: [
              { id: "six", label: "[6h]", in: "good", why: "That's the straight." },
              {
                id: "queen-club",
                label: "[Qc]",
                in: "good",
                why: "Flush draw, and the gutshot's still there.",
              },
              {
                id: "jack",
                label: "[Jd]",
                in: "good",
                why: "7-8-9-J: now a ten works as well as a six.",
              },
              { id: "ten", label: "[Ts]", in: "good", why: "7-8-9-T. Any six or jack." },
              { id: "king", label: "[Kd]", in: "nothing" },
              { id: "deuce", label: "[2d]", in: "nothing" },
              { id: "ace", label: "[Ah]", in: "nothing", why: "Better for them than for you." },
            ],
            explain:
              "Ten clubs, three other sixes, three other jacks, three other tens: 19 of the 47 cards, or about two in five, give you a straight or a proper draw. Six more pair your eight or your seven, which is a small pair and not much else. The other 22 leave you with eight-high, and then it's all about what *they* do.",
          },
        },
        {
          kind: "thinking",
          lines: [
            { think: "goal", text: "Win it when they stop. Make something when they don't." },
            {
              think: "predict",
              text: "They check a lot of turns. When they bet, I'm holding a draw about 40% of the time.",
            },
            {
              think: "choose",
              text: "Call $12. If they check, I bet. If they bet and I've got nothing, I'm gone.",
            },
          ],
        },
      ],
    },
    {
      id: "three-kinds",
      title: "Three kinds of call",
      blocks: [
        {
          kind: "text",
          text: "A call can hope for three different things, and people mix them up all the time.\n\n**You're ahead.** You want them to bet *again*. Top pair against somebody who can't stop is this kind.\n\n**You're behind and drawing.** You want a card, at a price, and money behind to win when it comes.\n\n**You're behind and they'll quit.** You want them to *stop*. That's eight-seven here.\n\nThe first and third want opposite people. Call a quitter with top pair and nobody pays you on the turn. Call a barreler with eight-high and it's you who's paying.",
        },
        {
          kind: "question",
          question: {
            id: "hoping",
            think: "goal",
            concepts: ["float", "giving-rope", "implied-odds"],
            kind: "sort",
            prompt: "You call a flop bet in each of these. What are you hoping the turn brings?",
            buckets: [
              { id: "bet", label: "Another bet" },
              { id: "check", label: "A check" },
              { id: "card", label: "A card" },
            ],
            items: [
              { id: "kq-maniac", label: "K-Q on K-7-2, against a maniac", in: "bet" },
              { id: "qj-reg", label: "Q-J on 9-6-2, against someone who bets once", in: "check" },
              {
                id: "flush-draw",
                label: "The best flush draw, $400 deep, against someone who pays",
                in: "card",
              },
              { id: "set-reg", label: "A set on K-7-2, against a reg who fires twice", in: "bet" },
              {
                id: "eights-rec",
                label: "8-8 on Q-7-3, against a rec who means the second one",
                in: "check",
                why: "You're often ahead. You'd like to get to the end without paying to prove it.",
              },
            ],
            explain:
              "If you can't say which one it is, that's the “let's see” call. It's the only kind that doesn't have a next step.",
          },
        },
      ],
    },
    {
      id: "they-check",
      title: "They check. Collect.",
      table: { spot: eightSeven },
      blocks: [
        {
          kind: "text",
          text: "[Qc] on the turn, and they check. $47 in the middle. This is the thing you called for, so don't get shy now.\n\nHere's roughly what checks. Some of it folds to a normal bet, some of it doesn't.",
        },
        {
          kind: "question",
          question: {
            id: "what-folds",
            think: "predict",
            concepts: ["fold-equity", "range"],
            kind: "sort",
            prompt: "You bet about $30. What does this reg do with each?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "stays", label: "Stays" },
            ],
            items: [
              { id: "ace-king", label: "A-K", hands: "AK", in: "folds" },
              { id: "ace-jack", label: "A-J, A-T", hands: "AJ, AT", in: "folds" },
              {
                id: "suited-aces",
                label: "Small suited aces",
                hands: "A8s-A6s, A4s-A3s",
                in: "folds",
              },
              {
                id: "king-jack",
                label: "K-J, K-T suited",
                hands: "KJ, KTs",
                in: "folds",
                why: "They have a straight draw of their own now. Most let it go for $30; a few don't.",
              },
              { id: "small-pairs", label: "6-6, 4-4, 3-3", hands: "66, 44, 33", in: "folds" },
              {
                id: "nines",
                label: "Nines: A-9, K-9 suited, T-9 suited, 9-7 suited",
                hands: "A9, K9s, T9s, 97s",
                in: "stays",
              },
              { id: "tens", label: "J-J, T-T, 8-8, 7-7", hands: "JJ, TT, 88, 77", in: "stays" },
              { id: "queens", label: "Q-T, Q-J suited", hands: "QTs, QJs", in: "stays" },
            ],
            explain:
              "Around two-thirds of it goes away. The bet only has to work two times in five, and when somebody does call you've still got clubs and sixes.",
          },
        },
        {
          kind: "question",
          question: {
            id: "turn-bet",
            think: "choose",
            concepts: ["semi-bluff", "float"],
            kind: "act",
            prompt: "Your move. $47 in the middle, $278 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You paid $12 to be here. Checking eight-high back is hoping for a club and giving ace-king a free look.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "wrong",
                why: "At $12, ace-king and pocket sixes shrug and call. You wanted them gone.",
              },
              {
                id: "normal",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "Enough to fold ace-high and little pairs. It's also what a queen or a good nine would bet.",
              },
              {
                id: "huge",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "The hands that fold to $70 were folding to $30. You'd be paying $40 extra to lose more to a queen.",
              },
            ],
            explain:
              "$30 to win $47 breaks even at 39%, and they fold more than that. A big turn bet from a caller also looks exactly like what it often is: a hand that hit.",
          },
        },
      ],
    },
    {
      id: "they-bet-again",
      title: "They bet again",
      table: { spot: eightSevenBetAgain },
      blocks: [
        {
          kind: "text",
          text: "Sometimes they don't quit. One question sorts out almost all of these: **is the reason I called still true?**\n\nYou called because they might stop, because a six might come, and because good turns would give you a draw. They didn't stop. So what's left?",
        },
        {
          kind: "compare",
          head: ["Turn, and they bet $35", "What's left of the reason", "Do"],
          rows: [
            ["[Qc]", "Nine clubs, three other sixes, position, $243 behind", "Call"],
            ["[2d]", "Four sixes", "Fold"],
            ["[Jd]", "Four sixes, four tens, $243 behind", "Close. Folding is fine"],
            ["[Kh]", "Four sixes, and a card they like", "Fold"],
          ],
          note: "The first call was $12 of curiosity. This one's $35, and there may be a river bet after it.",
        },
        {
          kind: "question",
          question: {
            id: "still-true",
            think: "choose",
            concepts: ["implied-odds", "pot-odds"],
            kind: "choice",
            prompt:
              "On [Qc] you have 12 cards that get there, about 26%, and $35 into $47 asks for 30%. Why is that a call?",
            options: [
              {
                id: "close",
                label: "It's close enough, and I've already put $22 in",
                verdict: "wrong",
                why: "The $22 isn't yours any more. It doesn't get a vote.",
              },
              {
                id: "later",
                label: "There's $243 behind, and a hidden straight or flush gets some of it",
                verdict: "best",
                why: "The call is about $5 short on its own. Win another $17 or so each time you get there and it's square.",
              },
              {
                id: "bluff",
                label: "I can always bluff the river if I miss",
                verdict: "wrong",
                why: "Sometimes. But they've bet twice, so the folding part of their range is thinner than it was.",
              },
            ],
            explain:
              "That's {implied-odds}: money that isn't in yet. It needs two things and you have both, chips behind and a hand they won't see coming. On the [2d] you'd have four cards and no draw to grow into. Same bet, no reason.",
          },
        },
      ],
    },
    {
      id: "how-many-bets",
      title: "How many bets does this person have?",
      table: { spot: eightsTwice },
      blocks: [
        {
          kind: "text",
          text: "Middle pairs live or die by one fact about the other player: how many times they'll bet with nothing.\n\nAlmost everyone bets once. Plenty bet twice, then lose their nerve. Only a few bet all three. You have [8h 8d] on [Qs 7d 3c 2h], and it's $30 to call into $77.",
        },
        {
          kind: "compare",
          head: ["They usually bet…", "Call one?", "Call two?", "Then"],
          rows: [
            ["once", "Yes", "No", "When they fire twice, believe it"],
            ["twice, then check", "Yes", "Yes", "Show it down for free"],
            ["twice, and mean it", "Yes", "No", "The second bet was the news"],
            ["three times", "If you'll call all three", "Same", "Decide on the flop"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "second-bet",
            think: "choose",
            concepts: ["read", "pot-odds", "showdown-value"],
            kind: "act",
            prompt:
              "Five times tonight this reg bet the flop and turn, then checked the river. They showed A-K, A-J, A-K, K-T, and one queen.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You've seen five of these. Four were hands you beat.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You beat the ace-kings, and the third bet you'd be afraid of keeps not arriving.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "It folds the ace-kings you beat. Let them check the river and lose.",
              },
            ],
            explain:
              "Put the queens, big pairs and sets on one side and their A-K, A-J and suited kings on the other: you win about a third of the time, and the price is 28%. And there usually isn't a river bet, so this call is the whole bill.",
          },
        },
      ],
    },
    {
      id: "money-behind",
      title: "The plan needs money",
      table: { spot: shortStack },
      blocks: [
        {
          kind: "text",
          text: "[Qd Jd] on [9c 6d 3s]. Two overcards, a backdoor diamond draw, the button. On the last few screens that was a decent call. Look at the stacks this time.",
        },
        {
          kind: "question",
          question: {
            id: "short-float",
            think: "predict",
            concepts: ["float", "effective-stack", "fold-equity"],
            kind: "choice",
            prompt:
              "They started with $60 and have bet $15 of the $50 they had left. You call, they check the turn. What happens when you bet?",
            options: [
              {
                id: "folds",
                label: "They fold, as anybody would who checks",
                verdict: "wrong",
                why: "They'd have $35 and a $53 pot in front of them. People don't fold for that.",
              },
              {
                id: "calls",
                label: "They call it off with any pair and most ace-highs",
                verdict: "best",
                why: "Your threat is “there's more where that came from”, and there isn't any more.",
              },
              {
                id: "depends",
                label: "Depends on the card. A king or ace gets it through",
                verdict: "wrong",
                why: "A bit more often. The $35 is still too small next to $53 to scare anyone off a pair.",
              },
            ],
            explain:
              "A float is a call now plus a bet later, and the bet has to hurt. With $35 behind it doesn't, so fold now and wait for a hand. Around two pot-sized bets behind after your call is comfortable.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“Let's see what they do”",
          text: "They'll do one of two things: check or bet. You can work out your answer to both right now, for free. If you don't like either answer, that's your answer to this bet.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same cards, other nights",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "eight-seven",
            title: "Eight-seven of clubs, queen of clubs on the turn",
            start: {
              table: { spot: eightSeven },
              question: {
                id: "start",
                think: "choose",
                concepts: ["float", "semi-bluff"],
                kind: "act",
                prompt: "They bet $12, you called, they check.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "They've stopped. That was the whole idea.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.67,
                    verdict: "best",
                    why: "Most of what checks can't take a normal bet, and you have twelve cards when it can.",
                  },
                ],
                explain: "Call one, take the next.",
              },
            },
            twists: [
              {
                id: "bets-again",
                changes: "action",
                from: "start",
                say: "Instead of checking, they bet **$35**.",
                table: { spot: eightSevenBetAgain },
                question: {
                  id: "bets-again",
                  think: "choose",
                  concepts: ["implied-odds", "flush-draw"],
                  kind: "act",
                  prompt:
                    "$35 into $47. Twelve cards help, and there's $243 behind after you call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "On a blank, yes. This card gave you a reason of its own.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Slightly short on price, easily made up by what a flush or a straight wins later.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "fine",
                      why: "It can work on a reg who bets twice light. This one usually quits on the turn, so when they don't, they have something.",
                    },
                  ],
                  explain: "The plan had two branches. This is the other one, and it was ready.",
                },
                shift:
                  "You lost the “they give up” half of your reason. The [Qc] handed you a better version of the other half.",
              },
              {
                id: "blank",
                changes: "board",
                from: "last",
                say: "The same $35, but the turn is the [2d] and not the [Qc].",
                table: { spot: eightSevenBlank },
                question: {
                  id: "blank",
                  think: "choose",
                  concepts: ["pot-odds", "float"],
                  kind: "act",
                  prompt: "$35 into $47, and you have eight-high with a gutshot.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "They didn't stop and the card didn't help. That's both reasons.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Four sixes is about 9%. Even deep, nobody pays you enough to make up the rest.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Somebody who usually gives up on turns has just not given up.",
                    },
                  ],
                  explain:
                    "This is the version that happens most. It costs you $12, once, and it's already in the price of the good versions.",
                },
                shift:
                  "The bet, the price and the person are the same as a moment ago. Eight of your twelve outs were clubs that never turned up, so this time nothing's left of the reason.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "They check. But this is a rec who checked a set twice an hour ago and then check-raised it.",
                table: { spot: eightSevenTrapper },
                question: {
                  id: "trapper",
                  think: "choose",
                  concepts: ["slowplay", "free-card"],
                  kind: "act",
                  prompt: "Same check, $47 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Take the free look at twelve good cards. A trapper's check doesn't mean what the reg's did.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.67,
                      verdict: "fine",
                      why: "They still miss more often than they trap. But a raise here costs you your draw, and they've shown they do it.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.2,
                      verdict: "wrong",
                      why: "If it's a trap this is the worst size there is, and if it isn't, $30 did the job.",
                    },
                  ],
                  explain:
                    "A bet that gets check-raised takes your flush draw away from you. With a hand this good to draw to, against someone who does that, a free card is worth more than the steal.",
                },
                shift:
                  "Your cards, the board and their action are all the same. What changed is what a check is worth as evidence.",
              },
              {
                id: "big-blind",
                changes: "position",
                from: "start",
                say: "Back to the reg, but you called from the **big blind**. The turn is the [Qc] and you're first.",
                table: { spot: eightSevenBigBlind },
                question: {
                  id: "big-blind",
                  think: "predict",
                  concepts: ["out-of-position", "float"],
                  kind: "choice",
                  prompt: "What's happened to your plan?",
                  options: [
                    {
                      id: "lead",
                      label: "Nothing. I bet $30 now and they fold the same hands",
                      verdict: "wrong",
                      why: "They might, but you'd be betting into everything they have, queens included. You haven't seen them give up.",
                    },
                    {
                      id: "lost",
                      label: "I don't get to see them quit before I decide",
                      verdict: "best",
                      why: "If you check and they check, the turn's gone. The best moment to steal is one you never see.",
                    },
                    {
                      id: "better",
                      label: "It's better. They'll bet and I can raise",
                      verdict: "wrong",
                      why: "This one tends to stop on turns, so the bet you'd be raising mostly doesn't come.",
                    },
                  ],
                  explain:
                    "From the front you check, and most of the time it checks through. You get a card, and then on the river you can bet. You still win some of these. It's worth much less than the button, so from there the $12 call on the flop is a fold with most hands like this one.",
                },
                shift:
                  "The odds of a club or a six are the same from either seat. What you lost was the part of the call that wasn't about cards.",
              },
            ],
            lesson:
              "The plan was “see what they do, from the button, with a draw as backup”. Take away the seat or the read and the same two cards are worth a lot less.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you call, finish two sentences: “if they check, I…” and “if they bet, I…”.",
    "When they bet again, ask if the reason you called is still true. If it was “let's see”, you've seen.",
    "Know how many bets this person has with nothing. One, two or three changes what a middle pair is worth.",
    "No position or no money behind, no float.",
  ],
  drills: [
    {
      id: "which-turns",
      table: { spot: kingQueen, at: { street: "flop", acts: 1 } },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turns",
          think: "predict",
          concepts: ["backdoor", "open-ender", "gutshot"],
          kind: "pick",
          prompt:
            "You're calling $12 with [Ks Qs] on [Js 8h 3d]. Which turn cards leave you happy to face another bet?",
          options: [
            { id: "ten", label: "[Tc]", right: true, why: "Open-ended: any ace or nine." },
            {
              id: "spade",
              label: "[4s]",
              right: true,
              why: "A flush draw on top of two overcards.",
            },
            { id: "king", label: "[Kd]", right: true, why: "Top pair, queen kicker." },
            {
              id: "ace",
              label: "[Ad]",
              right: false,
              why: "Four tens would make you a straight, and now a lot of their hands are aces.",
            },
            { id: "three", label: "[3c]", right: false, why: "King-high, one street later." },
          ],
          explain:
            "Count them if you like: ten spades, plus the kings, queens and tens that aren't spades. The more turn cards on that list, the better the flop call. It's the honest version of “I might get there”.",
        },
      ],
    },
    {
      id: "float-or-fold",
      questions: [],
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      whatIf: {
        id: "ace-jack",
        title: "Ace-jack, ten-high flop, three people",
        start: {
          table: { spot: aceJack },
          question: {
            id: "quitter",
            think: "choose",
            concepts: ["float", "read"],
            kind: "act",
            prompt:
              "They bet $12 into $23. The last three times somebody called their flop bet, they folded the turn.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You have two overcards, a backdoor spade draw, the button, and somebody who's told you they quit.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ace-high is sometimes winning already, and when they check the turn it's yours for a normal bet.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "fine",
                why: "Folds the same hands today. It costs $38 more than calling, to find out something the turn would have told you.",
              },
            ],
            explain:
              "A call costs $12 and lets them do the giving up. That's cheaper than a raise which forces them to decide.",
          },
        },
        twists: [
          {
            id: "barreler",
            changes: "player",
            from: "start",
            say: "Different reg. This one bet all three streets four times in the last two hours.",
            table: { spot: aceJackBarreler },
            question: {
              id: "barreler",
              think: "choose",
              concepts: ["float", "barrel"],
              kind: "act",
              prompt: "Same $12.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "They'll bet the turn, and most turns leave you with ace-high. You'd be paying $12 to fold later.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "What's the plan for $30 on a four? If there isn't one, this is a donation with extra steps.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.8,
                  verdict: "fine",
                  why: "They do bet too much, so there's air in there. You'd want a better backup than one spade.",
                },
              ],
              explain:
                "Someone who can't stop betting is a gift to your *pairs*. Ace-high can't call three bets, so it isn't the hand to catch them with.",
            },
            shift:
              "They have just as much rubbish as the first reg, maybe more. What disappeared is the check that lets you steal it.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Now it's a nit, who bets when they have it and checks when they don't.",
            table: { spot: aceJackNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "float"],
              kind: "act",
              prompt: "Still $12 into $23.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "The giving up already happened. They'd have checked.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "About 19% against tens and big pairs, and they aren't going to check the turn out of shame.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.8,
                  verdict: "wrong",
                  why: "You'd need them to fold an overpair on ten-six-deuce.",
                },
              ],
              explain:
                "Six outs at best, and some of those make them two pair with you. The price is 26% and you're not there.",
            },
            shift:
              "Two folds for opposite reasons: one bets too often to be floated, the other doesn't bet unless it's real.",
          },
        ],
        lesson:
          "A float needs somebody in the middle: bets the flop too much, bets the turn too little.",
      },
    },
    {
      id: "stab-needs",
      tags: { level: 1 },
      questions: [
        {
          id: "how-often",
          think: "predict",
          concepts: ["break-even", "fold-equity"],
          kind: "number",
          prompt:
            "You floated, they checked. You bet $30 into $47 with nothing at all. How often does it have to work?",
          hint: "The bet, divided by the bet plus the pot.",
          answer: 39,
          within: 3,
          unit: "%",
          explain:
            "30 ÷ 77 is 39%. Two times in five. Against somebody who checks and folds most turns that's a low bar, and it's lower still if you have a few outs when they call.",
        },
      ],
    },
    {
      id: "checked-to",
      table: { spot: checkedToYou },
      tags: {
        level: 2,
        players: ["reg"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-check-means",
          think: "read",
          concepts: ["range", "scare-card"],
          kind: "choice",
          prompt:
            "They bet $12 on [8d 5s 3c] and check the [Kc]. They usually bet good hands on the spot. What's most of this?",
          options: [
            {
              id: "king",
              label: "A king, setting a trap",
              verdict: "wrong",
              why: "“Hasn't trapped anyone tonight.” It could be the first time. It usually isn't.",
            },
            {
              id: "missed",
              label: "Ace-high, queen-high and pairs below the king",
              verdict: "best",
              why: "The ace-queens had nothing to begin with, and nines and tens don't like this card.",
            },
            {
              id: "sets",
              label: "A set, letting you catch up",
              verdict: "wrong",
              why: "This player fast-plays. A set would be betting $35.",
            },
          ],
          explain:
            "Someone who bets their good hands has just told you this isn't one. The king makes nines and tens nervous too, though a lot of people won't fold those yet.",
        },
        {
          id: "take-it",
          think: "choose",
          concepts: ["float", "fold-equity"],
          kind: "act",
          prompt: "$47 in the middle, and you have [Ad Td].",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Ace-high wins some showdowns against queen-jack. It lets ace-queen and sevens off, though, and those would fold.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Ace-queen, sixes and sevens all beat ace-ten right now, and most of them let go here.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "$70 folds the hands $30 folds. When it's called, it's a king.",
            },
          ],
          explain:
            "It has to work two times in five, and against somebody who's just told you they missed it does better than that. Against a rec who calls any pair to the end it's much closer, and checking is fine.",
        },
      ],
    },
    {
      id: "blank-second-bet",
      table: { spot: noReason },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["float", "pot-odds"],
          kind: "act",
          prompt:
            "You called $12 with [Kh Th] hoping for a heart or a quick surrender. The turn's the [3s] and they bet $35 into $47.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "No heart, no surrender. Both reasons are gone.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd be calling with king-high to hit six cards, and there's a river bet waiting.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "A rec who's bet twice, and bigger the second time, likes their hand. That's not who you bluff.",
            },
          ],
          explain:
            "The flop call was fine. So is this. A plan that says “fold if they fire again on a blank” only makes money if you do it.",
        },
      ],
    },
    {
      id: "eights-means-it",
      table: { spot: eightsMeansIt },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["nit", "pot-odds"],
          at: { street: "flop", acts: 1 },
          kind: "act",
          prompt: "[8h 8d] on [Qs 7d 3c]. The nit raised and bets $12 into $23.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Three bigger pairs, all the queens, a couple of sets. They have you beat most of the time.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Once. Their ace-king often bets the flop and then stops, and $12 finds out.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "Folds ace-king, which you beat. Everything else is pleased.",
            },
          ],
          explain:
            "Queens, big pairs, sets and all their ace-kings come to about 25% for you, and the price is 26%. A coin flip between folding and one cheap call. If you do call, it's for one hand: the ace-king that bets once.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["nit", "barrel"],
          kind: "act",
          prompt:
            "Say you called. The turn's the [2h] and they bet $30 into $47. Twice tonight they've bet a turn, and showed aces and a set.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The deuce didn't help them. It didn't have to: they had it before the deuce.",
            },
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The one hand you called to beat just left the list.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.6,
              verdict: "wrong",
              why: "A nit can fold a queen now and then. Not often enough for $95 when it's also aces and sets.",
            },
          ],
          explain:
            "Same two eights, same two bets as the reg who checks rivers. There you had a third of the pot; here it's about 4%. The only thing that differs is what their second bet means.",
        },
      ],
    },
    {
      id: "reason-or-excuse",
      tags: { level: 2 },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["float", "implied-odds"],
          kind: "sort",
          prompt:
            "You called the flop and they've bet the turn. Which of these are reasons to call again?",
          buckets: [
            { id: "reason", label: "A reason" },
            { id: "excuse", label: "An excuse" },
          ],
          items: [
            {
              id: "twice",
              label: "They bet twice and check rivers, and my pair beats the ace-kings",
              in: "reason",
            },
            { id: "draw", label: "I picked up a flush draw and we're deep", in: "reason" },
            {
              id: "invested",
              label: "I've already got $30 in there",
              in: "excuse",
              why: "It's the pot's $30.",
            },
            {
              id: "blank",
              label: "The turn was a blank, so nothing's changed",
              in: "excuse",
              why: "The card was a blank. The second bet wasn't.",
            },
            {
              id: "suspicious",
              label: "They looked at their chips funny",
              in: "excuse",
              why: "Have you seen them do it before, and what did they have? No? Then it's a feeling.",
            },
            {
              id: "showdown",
              label: "I'm ahead of half of what this person bets twice",
              in: "reason",
            },
          ],
          explain:
            "The reasons are all about their hands or your cards. The excuses are about you, or about the $30.",
        },
      ],
    },
    {
      id: "whole-float",
      table: { spot: kingQueen },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["float", "backdoor"],
          at: { street: "flop", acts: 1 },
          kind: "act",
          prompt:
            "[Ks Qs] on [Js 8h 3d], $12 into $23, from somebody who goes quiet on turns unless they have it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Two overcards, half a dozen kinds of good turn, the button, and a quitter.",
            },
            { id: "call", act: "call", verdict: "best", why: "All the reasons at once." },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "fine",
              why: "Reasonable. You'd fold out the same hands a street early, and find out about the jacks the expensive way.",
            },
          ],
          explain:
            "Have the next two sentences ready: if they check, bet. If they bet, continue on a spade, a ten, or a pair.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["semi-bluff"],
          at: { street: "turn", acts: 1 },
          kind: "act",
          prompt:
            "The turn is the [5s] and they check. $47 in the middle, and you have a flush draw now.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "The free card is worth something. But they've quit, and a normal bet wins it right there about half the time.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.64,
              verdict: "best",
              why: "Ace-high and the small pairs go, and any spade, king or queen can win it when they don't.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.21,
              verdict: "wrong",
              why: "To see where you are? You're at king-high. $10 gets called by the hands you wanted to fold.",
            },
          ],
          explain:
            "They check, you bet. It needs to work 39% of the time with nothing, and you have nine spades, three kings and three queens for when it doesn't.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["bluff", "barrel"],
          kind: "act",
          prompt:
            "They called. The river's the [2c], they check again, and there's $107 in the pot. You missed.",
          options: [
            {
              id: "fire",
              act: "bet",
              size: 0.7,
              verdict: "wrong",
              why: "They checked and called $30. A rec who does that has a jack or an eight, and has decided about it.",
            },
            {
              id: "give-up",
              act: "check",
              verdict: "best",
              why: "You'll lose to a pair. The hands that fold did it on the turn.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.23,
              verdict: "wrong",
              why: "It only has to work one time in five, true. Anyone with a pair pays $25 to see what you've been up to.",
            },
          ],
          explain:
            "Name the hand that calls $30 on the turn and folds $75 on the river to nothing new. Sevens, sometimes. A jack, hardly ever, and jacks are most of it. $75 has to work 41% of the time and you're a few short. The plan was to win it on the turn. It got called, and that's the end of the plan.",
        },
      ],
    },
    {
      id: "say-it",
      table: { spot: aceJack },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "plan",
          think: "choose",
          concepts: ["float", "backdoor"],
          kind: "say",
          prompt:
            "[As Js] on [Ts 6d 2c]. The reg who gives up on turns has bet $12. You're calling. Say the plan as if somebody had asked you to explain it.",
          model:
            "I'm calling because they fire once and fold the turn a lot. If they check, I bet about $30 whatever comes. If they bet about $30 again, I keep going with a spade, an ace or a jack. A king or a queen only gives me a gutshot, and four outs aren't worth $30 here. On that or a blank, I fold and it cost me $12.",
          points: [
            "You said why this person, and not just why these cards",
            "You had an answer for a check",
            "You named the turn cards that let you call again",
            "You said when you're done",
          ],
          explain:
            "Thirty words is plenty. If the plan needs a paragraph, it's usually because there isn't one.",
        },
      ],
    },
    {
      id: "enough-behind",
      tags: { level: 2 },
      questions: [
        {
          id: "stacks",
          think: "predict",
          concepts: ["effective-stack", "implied-odds"],
          kind: "choice",
          prompt:
            "You want to call $15 on the button with a gutshot and two overcards. The pot will be $50. Which of these players makes it worst?",
          options: [
            {
              id: "deep-quits",
              label: "$400 behind, bets once and quits",
              verdict: "wrong",
              why: "That's the best one here. Money to win, and a person who hands it over.",
            },
            {
              id: "deep-station",
              label: "$400 behind, never folds a pair, pays off",
              verdict: "wrong",
              why: "You can't steal, but when you make the straight they'll pay you for it. That's a reason of its own.",
            },
            {
              id: "short",
              label: "$35 behind, wants to double up or go home",
              verdict: "best",
              why: "Nothing to win when you hit, and no way to make them fold when you don't.",
            },
          ],
          explain:
            "A call like this earns in two ways: they give up, or they pay you later. $35 behind shuts both doors.",
        },
      ],
    },
  ],
};

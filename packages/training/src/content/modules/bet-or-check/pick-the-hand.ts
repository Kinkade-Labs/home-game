import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceSevenDeuce, IN, IN_100, OUT_100 } from "./spots";

const aceQueen = vary(aceSevenDeuce, { id: "bet-or-check.aq-on-ace-high", cards: "Ac Qh" });
const aceFour = vary(aceSevenDeuce, { id: "bet-or-check.a4-on-ace-high", cards: "As 4s" });
const jackTen = vary(aceSevenDeuce, { id: "bet-or-check.jt-on-ace-high", cards: "Js Ts" });
const fiveFour = vary(aceSevenDeuce, { id: "bet-or-check.54-on-ace-high", cards: "5s 4s" });
/** $1/$2: you stabbed at the ace, they called, and here comes the turn. */
const stabCalled: Spot = {
  id: "bet-or-check.jt-stab-called",
  hero: "BTN",
  cards: "Js Ts",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ad 7s 2h", acts: "BB check, BTN bet 7, BB call" },
    turn: { card: "9c", acts: "BB check" },
  },
};
const watchful = vary(aceSevenDeuce, {
  id: "bet-or-check.nines-on-ace-high-reg",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Bet twice the pot at you last orbit, right after you checked behind. Gave you a look, too.",
    },
  },
});
const aceQueenStation = vary(aceQueen, {
  id: "bet-or-check.aq-on-ace-high-station",
  villains: { BB: { type: "station" } },
});

/** Six hands on one middling flop, checked to you. */
const jackHigh = (id: string, cards: string): Spot => ({
  id: `bet-or-check.${id}`,
  hero: "BTN",
  cards,
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Jh 8h 4c", acts: "BB check" } },
});
const kingJack = jackHigh("kj-on-jack-high", "Ks Jd");
const sevens = jackHigh("sevens-on-jack-high", "7c 7d");
const heartDraw = jackHigh("a5h-on-jack-high", "Ah 5h");
const kingFive = jackHigh("k5-on-jack-high", "Kd 5d");
const fours = jackHigh("fours-on-jack-high", "4s 4d");

const aceKingReg: Spot = {
  id: "bet-or-check.ak-reg-watching",
  hero: "BTN",
  cards: "Ad Kc",
  villains: {
    BB: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes: "Plays with you every week. Bets big whenever you check behind on the flop.",
    },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "As 8d 3c", acts: "BB check" } },
};

const sixesOut: Spot = {
  id: "bet-or-check.sixes-from-front",
  hero: "CO",
  cards: "6h 6d",
  villains: { BTN: { type: "station" } },
  line: { pre: "CO raise 10, BTN call", flop: { cards: "Qc Ts 3d", acts: "" } },
};

const aceNineThree: Spot = {
  id: "bet-or-check.a9-three-streets",
  hero: "BTN",
  cards: "Ac 9c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ad 8h 5s", acts: "BB check, BTN check" },
    turn: { card: "Kd", acts: "BB check, BTN bet 12, BB call" },
    river: { card: "3s", acts: "BB check" },
  },
};

export const PICK_THE_HAND: Lesson = {
  id: "bet-or-check.pick-the-hand",
  title: "Now it's about your two cards",
  asks: "Not a bet-everything spot, not a check-everything spot. Which hands bet?",
  summary: "When your hands want different things, ask what this one wants from this person.",
  teaches: ["hand-category", "showdown-value"],
  needs: ["bet-or-check.bet-everything", "bet-or-check.check-everything"],
  steps: [
    {
      id: "nines",
      title: "Nines, an ace, and nobody talking",
      table: { spot: aceSevenDeuce },
      blocks: [
        {
          kind: "text",
          text: "You raised [9c 9h] on the button, the big blind called, and the flop is [Ad 7s 2h]. They check.\n\nLast to act, one opponent, a quiet flop. Two lessons ago that was most of what you needed to bet everything.",
        },
        {
          kind: "question",
          question: {
            id: "nines-move",
            think: "choose",
            concepts: ["showdown-value", "value-target"],
            kind: "act",
            prompt: "$42 in the middle. What do nines do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You're ahead of more than half of what they have, and you usually get to a showdown for free.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "Finish the sentence. Aces call. Most of what you beat goes home, except the sevens and a few stubborn pairs.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It gets king-queen to throw away six live cards, and a seven pays you. Aces pay you too, unfortunately. It comes out about the same as checking.",
              },
            ],
            explain:
              "Right now nines beat about 63% of a rec's hands, allowing for what's still to come. Bet $30 and look only at the ones that stay: it drops to a bit under half. You didn't get a worse hand. You just sent the good news away.\n\nThe case for a small bet is the live cards it folds, and it's a fair one. The big one pays twice as much for nearly the same folds.",
          },
        },
      ],
    },
    {
      id: "want-different",
      title: "Your hands want different things",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "text",
          text: "So why not bet everything here, like the queen-high flop in the re-raised pot? Run down the list of what you could have.\n\nAce-queen wants a **proper** bet: worse aces aren't folding. Nines are happy with **no** bet. Jack-ten wants a **cheap** one, to see if they'll fold. There's no single number that suits all three. A small bet with everything wouldn't be a disaster. It would just undercharge every good ace you ever get.\n\nAnd why not check everything? Because this rec won't bet for you. It's a sleepy board and they think you have the ace.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "When it's about your hand",
          text: "Bet your whole range when **nearly all your hands want the same small bet**. Check your whole range when **nearly all your hands want them to bet**. When your hands want different things, stop talking about your range and look at your cards.\n\nThat's most spots.",
        },
        {
          kind: "question",
          question: {
            id: "aq-move",
            think: "choose",
            concepts: ["value-target"],
            kind: "act",
            prompt: "Same flop, and you've got [Ac Qh]. $42.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Ace-jack, ace-nine, ace-four and most sevens were ready to pay. This hand has three bets in it and you've skipped one.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "They call. They'd have called twice that with the same ace.",
              },
              {
                id: "proper",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "Aces don't fold here and sevens often don't. Charge them properly.",
              },
            ],
            explain:
              "Your ace-queen is ahead of what calls about five times in six. Same seat, same rec, same flop as the nines, and the opposite answer. The cards decided this one.",
          },
        },
      ],
    },
    {
      id: "go-by-job",
      title: "Go back to the jobs",
      table: { spot: aceSevenDeuce },
      blocks: [
        {
          kind: "text",
          text: "You already know how to do this, because you've given hands {hand-category|jobs}. The job tells you what a good result looks like. Now turn it into a move.",
        },
        {
          kind: "compare",
          head: ["The hand", "It wants", "So"],
          rows: [
            ["Money in, has customers", "Calls", "Bet"],
            ["Ahead of plenty, hates a raise", "A cheap look", "Check"],
            ["Nothing, and they fold a lot", "A cheap fold", "Bet small, once"],
            ["Nothing, and they don't", "To be over", "Check, move on"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "sort-hands",
            think: "choose",
            concepts: ["hand-category"],
            kind: "sort",
            prompt: "Your possible hands on [Ad 7s 2h], against this rec. Which pile?",
            buckets: [
              { id: "bet", label: "Bet properly" },
              { id: "small", label: "Bet small, once" },
              { id: "check", label: "Check" },
            ],
            items: [
              {
                id: "sets",
                label: "7-7 and 2-2",
                in: "bet",
                why: "It's quiet, so you could wait, but nobody's going to bet for you. Start the pot.",
              },
              { id: "ak", label: "A-K and A-Q", in: "bet" },
              {
                id: "a4",
                label: "A-4 and A-5",
                in: ["check", "small"],
                why: "Ahead of a lot, with one or two bets in it. There's no rush about when.",
              },
              { id: "tt", label: "T-T down to 8-8", in: ["check", "small"] },
              {
                id: "jt",
                label: "[Js Ts]",
                in: "small",
                why: "It can't win by checking, and most of the half that missed folds for $14.",
              },
              { id: "54", label: "[5s 4s]", in: "small" },
            ],
            explain:
              "The top bets, the middle mostly checks, and the bottom takes one cheap shot. You'll see that shape everywhere once you're picking by hand, because the middle is where a bet does the least for you.",
          },
        },
      ],
    },
    {
      id: "nothing-hands",
      title: "Air bets small, once",
      table: { spot: jackTen },
      blocks: [
        {
          kind: "text",
          text: "[Js Ts] has nothing, and an ace-high flop looks like the wrong place to try something. Look at it from the big blind, though. A bit more than half the hands they called you with have no pair here: king-jack, queen-jack, king-nine, queen-eight. Hardly any have a draw to hang on to. Five-four, five-three and four-three are one card from a straight, and that's the list.",
        },
        {
          kind: "math",
          title: "One cheap shot",
          lines: [
            { say: "Bet $14 to win $42: needs folds", sum: "14 / (42 + 14)", is: 25, unit: "%" },
            {
              say: "56 in 100 of their hands missed. If seven in ten of those let go, that's",
              sum: "0.56 * 0.7",
              is: 39,
              unit: "%",
            },
            { say: "Bet $30 instead: needs folds", sum: "30 / (42 + 30)", is: 42, unit: "%" },
            { say: "And the extra $16 only moves a few small pairs" },
          ],
        },
        {
          kind: "text",
          text: "They fold because they missed, and they'd miss just as hard for $14 as for $30. The aces aren't leaving for either. So a bluff here should be small, and a good ace should be big, because the hands paying it don't look at the price.\n\nIt needs a person who gives up when they miss. Someone who calls once with any two big cards, or likes to {check-raise} a small bet, eats the profit.\n\nYes, that means your size gives you away. Against somebody who's paying attention, pick one size and use it for both. Most people here are looking at their own cards.",
        },
        {
          kind: "question",
          question: {
            id: "which-nothing",
            think: "choose",
            concepts: ["air", "showdown-value"],
            kind: "choice",
            prompt: "Which of these gets the **least** out of that $14 bet?",
            options: [
              {
                id: "88",
                label: "[8c 8d]",
                verdict: "best",
                why: "It was beating the king-jacks already. Getting them to fold is worth a little, and that's all it's worth.",
              },
              {
                id: "jt",
                label: "[Js Ts]",
                verdict: "wrong",
                why: "King-jack and queen-jack were beating it. Every one that folds is a pot you weren't winning.",
              },
              {
                id: "54",
                label: "[5s 4s]",
                verdict: "wrong",
                why: "Five-high beats nobody, so every fold is a gain. And any three makes a straight if they call.",
              },
            ],
            explain:
              "Good bluffs have nothing to lose. They can't win by checking, and the best ones can still get better. Bluffing gets a whole module later. For now: don't use hands that were doing fine on their own.",
          },
        },
      ],
    },
    {
      id: "then-stop",
      title: "And then stop",
      table: { spot: stabCalled },
      blocks: [
        {
          kind: "text",
          text: "Same idea at $1/$2. You bet $7 with jack-ten, and this time they called. The turn's the [9c], so you've picked up a gutshot, and they check again. It's very tempting to finish the job.",
        },
        {
          kind: "question",
          question: {
            id: "second-shot",
            think: "predict",
            concepts: ["barrel", "air"],
            kind: "act",
            prompt: "$35 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Take the free card. The people who were going to fold have gone.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.7,
                verdict: "wrong",
                why: "$25 to win $35 needs a fold four times in ten. An ace isn't going anywhere, and a seven or a pocket pair only goes some of the time.",
              },
            ],
            explain:
              "The first $7 was aimed at hands that missed, and there were a lot of them. Their call took those hands out. A second bet is aimed at an ace and a seven, and those are the hands that weren't listening the first time.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I bet to see where I'm at”",
          text: "It's nearly always a middling hand that says this, never jack-high. It got called, so now it's “at” $14 poorer and still guessing. If you want to know where nines stand on ace-high, here it is for free: ahead of the ones who fold and about even with the ones who don't.",
        },
      ],
    },
    {
      id: "range-or-hand",
      title: "But what about my range?",
      table: { spot: watchful },
      blocks: [
        {
          kind: "text",
          text: "Somebody at your table has read that you need to “protect your checking range”. They mean this. If you bet all your good hands and check all your medium ones, then your check says “I'm medium”, out loud. A sharp opponent hears it and starts betting big.\n\nThat's true. It also takes an opponent who notices. For most people at $1/$2, your check says “it's my turn and I tapped the table”.",
        },
        {
          kind: "question",
          question: {
            id: "who-hears",
            think: "predict",
            concepts: ["balance", "reg"],
            kind: "sort",
            prompt:
              "Who makes you think about your **whole range**, and who lets you just play **this hand**?",
            buckets: [
              { id: "range", label: "Whole range" },
              { id: "hand", label: "This hand" },
            ],
            items: [
              {
                id: "weekly",
                label: "A reg who bets big every time you check behind",
                in: "range",
                why: "They've worked out what your check means. Put some strong hands in it.",
              },
              { id: "rec", label: "A rec on their second beer", in: "hand" },
              { id: "station", label: "A station", in: "hand" },
              {
                id: "stranger",
                label: "A stranger, ten minutes in",
                in: "hand",
                why: "They have no idea what you usually do. Neither of you has a history.",
              },
              {
                id: "friend",
                label: "A sharp friend who's played you weekly for three years",
                in: "range",
                why: "Our game has a couple of these. They know.",
              },
            ],
            explain:
              "“What would my whole range do here?” is the right question against people who watch. “What does this hand want from this person?” is the right one for everybody else, and there are more of them.",
          },
        },
        {
          kind: "text",
          text: "A solver thinks about its whole range every time, because it assumes the other side is watching perfectly. When somebody really is, borrow the idea: check ace-king now and then, and let them bet into it.",
        },
      ],
    },
    {
      id: "three-answers",
      title: "Your three questions, answered",
      blocks: [
        {
          kind: "text",
          text: "When do I bet my range? When do I check it? When do I play the hand I've got? Ask them in this order, and stop at the first yes.\n\n1. **Am I first, and does this person bet flops like this when I check?** Then check everything.\n2. **Am I last, against one person who missed this flop a lot and rarely raises, and would my good hands and my middling ones be happy with the same small bet?** Then bet small with everything. Ace-seven-deuce fails on that last part: your good aces want more.\n3. **Neither?** Then look at your cards. If enough worse hands call, bet. If enough better ones fold, bet. If neither, check.",
        },
        {
          kind: "compare",
          head: ["", "It needs", "Until"],
          rows: [
            [
              "**Bet my range**",
              "Last to act, one opponent, a flop that missed them, few raises, one small size that suits your good hands too",
              "They raise, trap, or someone else comes along",
            ],
            [
              "**Check my range**",
              "First to act, a flop that makes them nervous, a bettor",
              "They check behind, or the stacks are short",
            ],
            [
              "**Play my hand**",
              "Nothing. It's what you do the rest of the time",
              "One of the other two becomes clearly true",
            ],
          ],
        },
        {
          kind: "text",
          text: "Underneath it's one question: **do they make bigger mistakes facing a bet, or facing a check?** If the answer's the same for every hand you could hold, you have a policy and you can stop looking at your cards. If it changes from hand to hand, look at them.\n\nExpect number three most of the time. The same flop, in the same seat, can be a bet-everything at one table and a check-everything at the next.",
        },
        {
          kind: "question",
          question: {
            id: "tell-a-friend",
            think: "choose",
            concepts: ["range-bet", "hand-category"],
            kind: "say",
            prompt:
              "A friend asks: “When do I bet my range, when do I check it, and when do I just play my hand?” You've got thirty seconds. Go.",
            model:
              "If I'm first and they can't stop betting when I check, I check everything, aces too. If I'm last, there's one of them, the flop missed them, they don't raise, and a small bet suits my good hands as well as my bad ones, I bet small with everything. Otherwise I look at my hand: bet if enough worse hands call or enough better ones fold, check if neither. And I keep watching, because the day they start raising, or stop betting, I'm wrong.",
            points: [
              "You started from the seat and what **they** do, not from your cards",
              "Bet it all: last to act, one small bet that suits every hand, they fold or just call",
              "Check it all: first to act, and somebody who bets",
              "Play the hand: who calls, who folds, or check",
              "You said what would make you stop",
            ],
            explain:
              "If you got three of those, you know more about this than most of the people arguing about it. The one worth practicing is the last.",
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
            id: "ace-high",
            title: "Ace-seven-deuce, your cards keep changing",
            start: {
              table: { spot: aceSevenDeuce },
              question: {
                id: "start",
                think: "choose",
                concepts: ["showdown-value"],
                kind: "act",
                prompt: "Nines. The rec checks.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Ahead of the folders, about level with the callers.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.75,
                    verdict: "wrong",
                    why: "A gift with a bow on it.",
                  },
                ],
                explain: "A hand for a cheap showdown.",
              },
            },
            twists: [
              {
                id: "ace-four",
                changes: "cards",
                from: "start",
                say: "You have [As 4s]. An ace of your own.",
                table: { spot: aceFour },
                question: {
                  id: "ace-four",
                  think: "choose",
                  concepts: ["thin-value", "pot-control"],
                  kind: "act",
                  prompt: "Top pair, worst kicker but one. $42.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Checking hides your ace and makes sevens and eights brave. You still get your bet, on the turn or the river.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.35,
                      verdict: "fine",
                      why: "Sevens and pocket pairs pay it, so it's real value, and it comes out about even with checking. You'll do some guessing on the turn, because better aces called too.",
                    },
                  ],
                  explain:
                    "This hand has one bet in it, maybe two. Nothing scary's coming, so there's no rush about which street.",
                },
                shift:
                  "Much better hand, same move, new reason. Nines check because they've no customers. Ace-four has a few and would like to meet them later.",
              },
              {
                id: "jack-ten",
                changes: "cards",
                from: "start",
                say: "You have [Js Ts].",
                table: { spot: jackTen },
                question: {
                  id: "jack-ten",
                  think: "choose",
                  concepts: ["air", "delayed-c-bet"],
                  kind: "act",
                  prompt: "Jack-high on an ace-high flop.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Nobody's hurt. You can still have a go on the turn if they check again. You've just let king-high keep a pot it was ready to give up.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "best",
                      why: "More than half their hands have nothing, and you only need one fold in four. Once.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "The missed hands were leaving for $14. The aces aren't leaving for $40.",
                    },
                  ],
                  explain:
                    "The worst hand so far, and the first one with a clear bet. If they call, you're finished: what's left has an ace, a seven or a pair.",
                },
                shift:
                  "The board and the person are the same, so the same half of their hands folds. Nines didn't need those folds and jack-ten does.",
              },
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Nines again. Now it's the reg who punished your last check.",
                table: { spot: watchful },
                question: {
                  id: "reg",
                  think: "predict",
                  concepts: ["balance", "reg"],
                  kind: "choice",
                  prompt: "What changes for you on this flop?",
                  options: [
                    {
                      id: "others",
                      label: "Nines still check, and some of my big aces check with them",
                      verdict: "best",
                      why: "The reg bets at your checks. So have something in there when they do.",
                    },
                    {
                      id: "bet-nines",
                      label: "Nines have to bet now, so I don't look weak",
                      verdict: "wrong",
                      why: "Looking weak costs nothing. Betting nines into aces costs you every time they have one. Fix it with a different hand.",
                    },
                    {
                      id: "nothing",
                      label: "Nothing. I play my cards and they play theirs",
                      verdict: "wrong",
                      why: "Fine against the rec. This person's reading your check, and right now they're reading it correctly.",
                    },
                  ],
                  explain:
                    "The nines were never the problem. The problem is that **every** hand that checks is like nines. Move an ace-king over and the big bet you're about to face becomes a present.",
                },
                shift:
                  "Your nines do the same thing. What moved is what you do with ace-king, and it only moved because this person is paying attention.",
              },
            ],
            lesson:
              "Nines check to get to a showdown, ace-four checks to bet later, jack-ten bets because it has no other way to win. When you're picking by hand, get the reason right. It tells you what to do on the turn.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "If your hands all want the same thing, use a policy. If they don't, look at your cards.",
    "Good hands bet properly, the middle checks, nothing-hands bet small once if this person folds.",
    "“What does this hand want from this person?” is the question for most people, most nights.",
    "Think about your whole range against somebody who's watching what you do.",
  ],
  drills: [
    {
      id: "kj-jack-high",
      table: { spot: kingJack },
      tags: { ...IN_100, level: 1, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["hand-category", "value-target"],
          kind: "act",
          prompt: "[Jh 8h 4c], checked to you. King-jack.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Eights, worse jacks, hearts, ten-nine. You could sell tickets.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "A hand that wants money in, and plenty of people to put it there.",
            },
          ],
          explain: "Same flop for the next few. Watch how the answer moves with your cards.",
        },
      ],
    },
    {
      id: "sevens-jack-high",
      table: { spot: sevens },
      tags: { ...IN_100, level: 1, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value"],
          kind: "act",
          prompt: "[Jh 8h 4c] again. You have pocket sevens.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Ahead of the hands that would fold. Behind the pairs that wouldn't.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "It folds queen-ten and king-six, which had live cards, and a four might pay. Not awful. You'll hate most turns.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Jacks, eights and hearts stay. You're third in line.",
            },
          ],
          explain:
            "The middle of your range, so it checks. If they bet the turn small, you can call and see.",
        },
      ],
    },
    {
      id: "hearts-jack-high",
      table: { spot: heartDraw },
      tags: { ...IN_100, level: 2, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "wants",
          think: "goal",
          concepts: ["semi-bluff", "flush-draw"],
          kind: "choice",
          prompt: "Now it's [Ah 5h]. What does this hand want from a rec here?",
          options: [
            {
              id: "either",
              label: "A fold, or a call that builds the pot for later",
              verdict: "best",
              why: "Nine hearts, maybe three aces, and king-high would love to leave.",
            },
            {
              id: "showdown",
              label: "A quiet showdown with ace-high",
              verdict: "wrong",
              why: "You can win that way now and then, but you're holding the best draw on the board.",
            },
            {
              id: "raise",
              label: "To be raised, so all the money goes in",
              verdict: "wrong",
              why: "You'd rather not. With $190 behind you'd survive it, but you're the one hoping.",
            },
          ],
          explain: "Two good outcomes and one annoying one. That's a bet.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff"],
          kind: "act",
          prompt: "$21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Free card, and nobody can complain. Against a station it's the better play.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Some folds now, a bigger pot if a heart comes, and worse hearts are paying you.",
            },
          ],
          explain:
            "King-jack bet this flop to be called. You're betting it and don't much mind. Same chips, different hand, different reason.",
        },
      ],
    },
    {
      id: "k5-jack-high",
      table: { spot: kingFive },
      tags: { ...IN_100, level: 1, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["air"],
          kind: "act",
          prompt: "And now [Kd 5d]. Nothing, on a flop with a lot going on.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "No pair, no draw, no diamonds out there. Let it go.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "wrong",
              why: "This flop gives most of their hands a pair or a draw, and you have neither. The turn doesn't help you often enough.",
            },
          ],
          explain:
            "On ace-seven-deuce you'd have taken a cheap shot with this. There, half their hands had nothing. Here most of them have something, so a hand with no future just checks.",
        },
      ],
    },
    {
      id: "fours-jack-high",
      table: { spot: fours },
      tags: { ...IN_100, level: 2, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["set", "value-target"],
          kind: "act",
          prompt: "Last one on [Jh 8h 4c]: pocket fours.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Hearts, tens, nines, sevens and queens all make somebody nervous or make somebody's hand. This board isn't the one for patience.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called by everyone, and too small to get $190 in by the river without a silly bet at the end.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.85,
              verdict: "best",
              why: "Jacks and draws call this today. Tomorrow a heart comes and the jacks go quiet.",
            },
          ],
          explain:
            "So on one flop: king-jack bets, fours bet, the ace-high flush draw bets, sevens check, king-five checks. The top, a bit of the bottom, not the middle.",
        },
      ],
    },
    {
      id: "build-piles",
      tags: { level: 2 },
      questions: [
        {
          id: "queen-high",
          think: "choose",
          concepts: ["hand-category"],
          kind: "sort",
          prompt: "Button, one raise, a rec checks [Qs 7d 3s] to you. Build your two piles.",
          buckets: [
            { id: "bet", label: "Bet" },
            { id: "check", label: "Check" },
          ],
          items: [
            { id: "aq", label: "A-Q", in: "bet" },
            {
              id: "qj",
              label: "Q-J",
              in: "bet",
              why: "Sevens, pocket eights and worse queens call.",
            },
            {
              id: "a7",
              label: "A-7",
              in: "check",
              why: "Good hand, short list of customers. One bet later on is plenty.",
            },
            { id: "five", label: "5-5", in: "check" },
            {
              id: "spades",
              label: "[As 4s]",
              in: "bet",
              why: "Nine spades and a fold would be fine too.",
            },
            {
              id: "jt",
              label: "[Jd Th]",
              in: "check",
              why: "Two cards away from anything. The one with spades is the one to bet.",
            },
          ],
          explain:
            "Read it top to bottom: bet, bet, check, check, bet, check. If somebody asks why ace-seven checks when ace-four bets, tell them ace-seven was already winning.",
        },
      ],
    },
    {
      id: "not-by-hand",
      tags: { level: 2 },
      questions: [
        {
          id: "pick-policy",
          think: "predict",
          concepts: ["range-bet", "out-of-position"],
          kind: "pick",
          prompt:
            "Last to act, one raise before the flop, a rec in the big blind, [Ad 8s 3h]. Which of these would turn it into a spot where you'd do the **same thing with every hand**?",
          options: [
            {
              id: "nit",
              label: "They fold unless they have an ace, and never raise",
              right: true,
              why: "Then one small bet is fine with everything. You'll give up a little with your best aces and gain it everywhere else.",
            },
            {
              id: "bets",
              label: "They bet the turn every time you check behind",
              right: false,
              why: "Tempting with ace-king. Your queen-ten doesn't want to face a bet, though, so it isn't everything.",
            },
            {
              id: "bigger",
              label: "The pot was twice the size",
              right: false,
              why: "Bigger numbers, same hands wanting different things.",
            },
            {
              id: "watching",
              label: "They're good, and they're watching you",
              right: false,
              why: "That's a reason to mix some strong hands into your checks. It isn't a reason to do one thing with all of them.",
            },
          ],
          explain:
            "It takes a person whose reaction makes one bet right for nearly every hand. Most people don't go that far, so most of the time you look down at your cards.",
        },
      ],
    },
    {
      id: "say-stab",
      table: { spot: fiveFour },
      tags: { ...IN, level: 2, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "explain-stab",
          think: "goal",
          concepts: ["semi-bluff", "hand-category"],
          kind: "say",
          prompt:
            "You bet $14 with five-four here, and checked nines on the same flop an hour ago. A friend noticed both. Explain why that isn't backwards.",
          model:
            "Nines were already winning against the hands that fold, so a bet only kept the aces around. Five-four can't win by checking. If they fold I've stolen it, and if they call I've got four threes and a bit of a flush. I'm betting the hand that needs a fold and checking the one that doesn't. If they never folded, I'd check both.",
          points: [
            "You said what a fold does for each hand",
            "You said what happens when each one gets called",
            "You mentioned what five-four can still turn into",
            "You named a person you wouldn't do it against",
          ],
          explain:
            "The better hand checks and the worse one bets. It sounds wrong until you ask what each of them needs.",
        },
      ],
    },
    {
      id: "ak-watching",
      table: { spot: aceKingReg },
      tags: { ...IN_100, level: 3, street: "flop", players: ["reg"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["balance", "giving-rope"],
          kind: "act",
          prompt: "Top pair, top kicker. The reg checks and is watching what you do. $21.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They bet big every time you check. Quiet board, strong hand, somebody who bets. You've seen this list before.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Perfectly ordinary, and you'll get called by an ace or an eight. You'd miss the big bet they're itching to make.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "A reg folds eights and small aces to this. It's the right idea against a rec.",
            },
          ],
          explain:
            "Against a rec you bet this without a thought. Here it does two jobs: it earns the bet they make at weakness, and it means the next time you check nines, they'll wonder.",
        },
      ],
    },
    {
      id: "sixes-front",
      table: { spot: sixesOut },
      tags: { ...OUT_100, level: 1, street: "flop", players: ["station"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value", "station"],
          kind: "act",
          prompt: "Sixes on [Qc Ts 3d], a station behind you. $23.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Queens, tens, king-jack and jack-nine are all calling. A check probably gets checked back.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.4,
              verdict: "wrong",
              why: "It feels like taking charge. You're charging yourself: threes and fives call, and so does everything that beats you.",
            },
          ],
          explain:
            "No policy here. They don't bet, so you're not checking everything. They don't fold, so you're not betting everything. It's just sixes, and sixes check.",
        },
      ],
    },
    {
      id: "a9-story",
      tags: { ...IN_100, level: 3, street: "flop", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "a9",
        title: "A two-bet ace, start to finish",
        start: {
          table: { spot: aceNineThree, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["thin-value", "hand-category"],
            kind: "act",
            prompt: "[Ac 9c] on [Ad 8h 5s]. The rec checks. $21.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "There are two bets in this hand and three streets. Waiting is a perfectly good way to spend one.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Eights, worse aces and seven-six pay right away, and seven-six can still get there.",
              },
            ],
            explain:
              "Either's all right. A medium ace on a quietish board gets paid about twice whichever streets you choose. Say you check, this once.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "start",
            say: "You check. The turn is the [Kd] and they check again.",
            table: { spot: aceNineThree, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-target"],
              kind: "act",
              prompt: "$21 still. They've passed twice.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Now you're down to one street with a hand that had two bets in it.",
                },
                {
                  id: "bet",
                  act: "bet",
                  to: 12,
                  verdict: "best",
                  why: "A better ace or a king would mostly have bet by now. Eights and small aces call, and they think you've got nothing.",
                },
              ],
              explain:
                "The free street had a price, and it's this: from here you have to bet. A check that never turns into money was just a missed bet.",
            },
            shift:
              "Your hand's job is the same: two bets. You used up a street, so the clock's shorter.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $12 and they call. The river is the [3s]. They check.",
            table: { spot: aceNineThree },
            question: {
              id: "river",
              think: "choose",
              concepts: ["thin-value", "value-target"],
              kind: "act",
              prompt: "$45 out there. One more?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Ace-seven, ace-six and king-ten are sitting there with their hands on chips.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "So that worse aces, kings and eights call. Bet two of two.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$178 into $45. Even a rec gets that one right.",
                },
              ],
              explain:
                "You counted two bets on the flop and you got two bets. The plan came from this hand and this person. Nobody's range was consulted.",
            },
            shift:
              "They've now checked three times. The hands that beat you keep getting less likely, which makes the last bet easier than the first.",
          },
        ],
        lesson:
          "Count the bets, then spend them. Checking one street is fine. Forgetting to come back isn't.",
      },
    },
    {
      id: "aq-swap",
      tags: { level: 1, players: ["rec"] },
      questions: [],
      whatIf: {
        id: "aq",
        title: "Ace-queen, two big blinds",
        start: {
          table: { spot: aceQueen },
          question: {
            id: "rec",
            think: "goal",
            concepts: ["value-target"],
            kind: "choice",
            prompt: "You're betting ace-queen here. For whom?",
            options: [
              {
                id: "aces",
                label: "Ace-jack down to ace-three, and the sevens",
                verdict: "best",
                why: "That's a long list and it doesn't fold.",
              },
              {
                id: "draws",
                label: "The draws, so they pay to get there",
                verdict: "wrong",
                why: "Which draws? Look at the flop again.",
              },
              {
                id: "kings",
                label: "Pocket kings and queens",
                verdict: "wrong",
                why: "They'd have re-raised before the flop, and you have a queen.",
              },
            ],
            explain: "Aces with worse kickers. Recs play a lot of them.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "It's a station in the big blind.",
            table: { spot: aceQueenStation },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station"],
              kind: "act",
              prompt: "They check.",
              options: [
                { id: "check", act: "check", verdict: "wrong", why: "To whom are you being nice?" },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "The same bet, with more people in it: eights, fives, deuces.",
                },
              ],
              explain:
                "The list got longer and nobody left it. When the read makes the same play better, don't go looking for a new one.",
            },
            shift:
              "The person changed and the play didn't. Everyone who paid before still pays, plus a few who shouldn't.",
          },
        ],
        lesson: "A new player is a reason to ask again. It isn't always a reason to change.",
      },
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { hearts, heartsFlop } from "./spots";

const bigFlopBet = vary(hearts, {
  id: "math.hearts-overbet",
  line: { flop: { cards: "Kh 7h 2c", acts: "HJ bet 40" }, turn: null },
});
const withACaller = vary(hearts, {
  id: "math.hearts-caller",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call",
    flop: { cards: "Kh 7h 2c", acts: "HJ bet 15, CO call" },
    turn: null,
  },
});
const queenJack = vary(hearts, { id: "math.hearts-qj", cards: "Qs Js" });

export const jackTurn: Spot = {
  id: "math.price-half-pot",
  hero: "BTN",
  cards: "Ac Jc",
  villains: { CO: { type: "reg" } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jd 8s 3h", acts: "CO bet 12, BTN call" },
    turn: { card: "5c", acts: "CO bet 23" },
  },
};

export const jackTen: Spot = {
  id: "math.price-jt-down",
  stack: 300,
  hero: "BB",
  cards: "Js Ts",
  villains: {
    CO: {
      type: "rec",
      notes:
        "His small bets have been all sorts. The two big river bets he's shown were a set and a straight.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jd 8c 4h", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "2d", acts: "BB check, CO bet 27, BB call" },
    river: { card: "5s", acts: "BB check, CO bet 95" },
  },
};

export const fivesBlind: Spot = {
  id: "math.price-fives",
  hero: "BB",
  cards: "5s 5d",
  villains: { HJ: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
  line: { pre: "HJ raise 10, CO call, BTN call, SB fold" },
};

export const eightsShove: Spot = {
  id: "math.price-eights",
  hero: "CO",
  cards: "8s 8c",
  villains: { BB: { type: "rec", stack: 50, notes: "Shoves any pair he likes the look of." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "7h 5c 2d", acts: "BB allin" },
  },
};
const eightsDeeper = vary(eightsShove, {
  id: "math.price-eights-deeper",
  villains: { BB: { stack: 75 } },
});
const eightsNit = vary(eightsShove, {
  id: "math.price-eights-nit",
  villains: { BB: { type: "nit", notes: "Has played four hands since dinner." } },
});

/** You bet and got raised, so the two of you aren't putting in the same amount. */
export const queenJackRaised: Spot = {
  id: "math.price-raised",
  hero: "HJ",
  cards: "Qd Jd",
  villains: { BB: { type: "rec", notes: "Raises when he likes it. Likes quite a few things." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Qs 8c 3h", acts: "BB check, HJ bet 15, BB raise 45" },
  },
};

export const PRICE: Lesson = {
  id: "math.price",
  title: "What does this call need?",
  asks: "They bet. What do I have to have?",
  summary: "Turn any bet into “one in something” before you look at your hand.",
  teaches: ["pot-odds"],
  needs: ["math.what-its-worth"],
  steps: [
    {
      id: "before-you-look",
      title: "Before you admire your cards",
      table: { spot: hearts, at: heartsFlop },
      blocks: [
        {
          kind: "text",
          text: "The hijack raised, you called on the button, and he bets $15 into $23 on [Kh 7h 2c].\n\nYou're looking at [9h 8h] and thinking about hearts. Give it five more seconds. There's one fact here you get for free, nobody can lie to you about it, and it doesn't depend on your hand: what this call has to win to be worth making.",
        },
        {
          kind: "question",
          question: {
            id: "first-price",
            think: "predict",
            concepts: ["pot-odds"],
            kind: "number",
            prompt: "$23 was in there, he bets $15, it's $15 to you. How often do you have to win?",
            hint: "Your $15, out of everything that'll be in the middle once you've put it in.",
            answer: 28,
            within: 4,
            unit: "%",
            explain:
              "You put in $15 and the pot becomes $53. 15 out of 53 is 28%. Win more often than that and the call makes money on the cards alone. Those are your {pot-odds}, and most people just say “the price”.",
          },
        },
      ],
    },
    {
      id: "count-the-stacks",
      title: "How many of your calls make the pot?",
      table: { spot: hearts, at: heartsFlop },
      blocks: [
        {
          kind: "text",
          text: "Dividing by 53 at the table isn't happening. So picture your $15 as one stack, and ask how many stacks like it are in the finished pot. His bet is one. Yours is one. The $23 is about one and a half.",
        },
        {
          kind: "math",
          title: "$15 into $23",
          lines: [
            { say: "The pot once you've called", sum: "23 + 15 + 15", is: 53, unit: "$" },
            { say: "Quick: three and a half stacks", sum: "1 / 3.5", is: 29, unit: "%" },
            { say: "Exact", sum: "15 / 53", is: 28, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "One stack out of three and a half, so you need to win one time in three and a half. It's under half a point off, and nobody saw your lips move.\n\nTwo of those stacks are there every time: his bet and your call. The only thing you're really judging is how many bets fit in the pot **before** he bet.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "The whole trick",
          text: "How many of his bets were already in there? Add two. You need to win one time in that many.",
        },
      ],
    },
    {
      id: "five-bets",
      title: "Five bets cover nearly everything",
      blocks: [
        {
          kind: "text",
          text: "Do that sum for the bets people make and you get a short list. After a few nights you won't work these out, you'll just know them.",
        },
        {
          kind: "compare",
          head: ["They bet", "You need", "Exactly"],
          rows: [
            ["A third of the pot", "1 in 5", "20%"],
            ["Half", "1 in 4", "25%"],
            ["Two-thirds", "2 in 7", "28.6%"],
            ["The pot", "1 in 3", "33.3%"],
            ["Twice the pot", "2 in 5", "40%"],
          ],
          note: "Look how slowly it climbs. A bet twice the pot feels like a wall, and it still only asks you to win two in five.",
        },
        {
          kind: "text",
          text: "Real bets don't come in neat fractions. Round to the nearest line and see what it costs you:",
        },
        {
          kind: "compare",
          head: ["Bet", "You say", "Really"],
          rows: [
            ["$35 into $53", "Two-thirds: 29%", "28.5%"],
            ["$45 into $92", "Half: 25%", "24.7%"],
            ["$25 into $70", "A third: 20%", "20.8%"],
            ["$110 into $140", "A bit over two-thirds: 30%", "30.6%"],
          ],
          note: "Everything's inside a point. Rounding costs you about two at worst, until the bet's bigger than the pot. Your guess about his hand is off by ten, so this will do.",
        },
        { kind: "tool", tool: "odds", title: "Try some ugly ones", preset: { pot: 53, bet: 35 } },
        {
          kind: "question",
          question: {
            id: "ugly-one",
            think: "predict",
            concepts: ["pot-odds"],
            kind: "number",
            prompt: "He bets $60 into $85. What do you need?",
            hint: "$60 is somewhere near two-thirds of $85.",
            answer: 29,
            within: 3,
            unit: "%",
            explain:
              "Call it two-thirds, say 2 in 7, and you've got 29%. The exact sum is 60 ÷ 205, which is 29.3%.",
          },
        },
      ],
    },
    {
      id: "two-slips",
      title: "The two ways people get it wrong",
      blocks: [
        {
          kind: "text",
          text: "It's half pot: he bets $20 into $40. Three people at the table have a go at the price.",
        },
        {
          kind: "question",
          question: {
            id: "whose-sum",
            think: "predict",
            concepts: ["pot-odds"],
            kind: "choice",
            prompt: "Whose sum is right?",
            options: [
              {
                id: "leaves-out",
                label: "“$20 to win $60, so one in three. I need 33%.”",
                verdict: "wrong",
                why: "Your own $20 is in the pot too, and you get it back when you win. Leaving it out makes every call look worse than it is.",
              },
              {
                id: "right",
                label: "“$20 out of an $80 pot, so one in four. I need 25%.”",
                verdict: "best",
                why: "Half pot, two bets already in there, plus two. One in four.",
              },
              {
                id: "twice",
                label: "“$20 to win $80, so one in five. I need 20%.”",
                verdict: "wrong",
                why: "This one counts your $20 as money you'd be winning. It makes bad calls look cheap, and that's the slip that costs you.",
              },
            ],
            explain:
              "$20 to win $60 is right as a sentence. As odds that's three to one, and three to one means you win **one in four**. Check it the old way: four calls, win $60 once, lose $20 three times, dead even.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Three to one isn't one in three",
          text: "“Three to one” counts losses against wins: three of one, one of the other, four in all. If somebody at the table hands you odds, add one before you use them.",
        },
      ],
    },
    {
      id: "when-add-two-breaks",
      title: "When “add two” stops working",
      table: { spot: queenJackRaised },
      blocks: [
        {
          kind: "text",
          text: "“Add two” is for one bet, with nobody else in. Then his stack and yours are the same size. Here they aren't: you bet $15, he made it $45, and you only owe $30.\n\nSo go back one step, to the version that works everywhere. Count what's in the middle **right now**, in units of **what you owe**. Then add one, for the chips you're about to put in.",
        },
        {
          kind: "question",
          question: {
            id: "raised-price",
            think: "predict",
            concepts: ["pot-odds"],
            kind: "number",
            prompt:
              "$81 in the middle, bets and all. It's $30 more to you. What does calling need?",
            hint: "How many $30s are there in $81? Add one.",
            answer: 27,
            within: 3,
            unit: "%",
            explain:
              "Not quite three $30s in there, so a bit under 1 in 4: call it 27%. Exactly, 30 ÷ 111 is 27.0%.\n\nIf you'd looked at his $45 and added two, you'd have said 36% and folded hands that were fine. The $15 you'd already bet is part of the pot now, and it's helping to pay for this call.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "One rule for everything",
          text: "What's in the middle, counted in your calls, plus one. It handles raises, extra callers and the $2 you had in the blind. “Add two” is the same rule with his bet already counted for you.",
        },
      ],
    },
    {
      id: "a-bar",
      title: "It's a bar, and sometimes only the first one",
      table: { spot: hearts, at: heartsFlop },
      blocks: [
        {
          kind: "text",
          text: "If this $15 put somebody all in, you'd be finished. 28% needed, compare it with how often nine-high hearts gets there, go home.\n\nBut there's $175 behind and two cards to come. You might call $15 and then face $35. You might hit and win another $80, or hit and lose it. The price on a flop bet is where the thinking starts.\n\nIt's never a reason on its own, either. A great price on a hand that can't win is just a cheaper way to lose.",
        },
        {
          kind: "question",
          question: {
            id: "settles-it",
            think: "predict",
            concepts: ["pot-odds"],
            kind: "sort",
            prompt:
              "You know the price and you've a fair idea how often you win. Does that settle it?",
            buckets: [
              { id: "settles", label: "Settles it" },
              { id: "starts", label: "Only a start" },
            ],
            items: [
              {
                id: "turn-shove",
                label: "He shoves the turn and nobody's left to act",
                in: "settles",
                why: "No more betting. Price against chance, done.",
              },
              {
                id: "river-call",
                label: "He bets the river and you're choosing between call and fold",
                in: "settles",
                why: "The cards are out. All that's left is how often you're good.",
              },
              {
                id: "flop-deep",
                label: "He bets the flop with $400 behind each",
                in: "starts",
                why: "Most of the money in this hand hasn't been bet yet.",
              },
              {
                id: "turn-behind",
                label: "He bets half the pot on the turn with a pot-size bet behind",
                in: "starts",
                why: "There's a river to come, and a bet with it.",
              },
              {
                id: "player-behind",
                label: "He bets the river and a third player still has to act behind you",
                in: "starts",
                why: "They can raise. Then your price was for a call you didn't get to finish.",
              },
            ],
            explain:
              "Ask one thing: can any more money go in after I call? If not, it's price against chance and you're done. If it can, the number's still worth having. It's just the first of two or three.",
          },
        },
      ],
    },
    {
      id: "change-it",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "hearts-price",
            title: "Nine-eight of hearts, facing a bet",
            start: {
              table: { spot: hearts, at: heartsFlop },
              question: {
                id: "start",
                think: "choose",
                concepts: ["pot-odds"],
                kind: "act",
                prompt:
                  "$15 into $23, and he's got $175 behind. A flush draw gets there about one time in three if you see both cards.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "It's 28%, you're last to act, and he pays off some flushes. Too good to throw away.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "The price is close on the cards alone, and seeing what he does first on the turn makes up the rest.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 50,
                    verdict: "fine",
                    why: "It works if he can let a king go. This one calls with them, so mostly you're building a pot with nine-high.",
                  },
                ],
                explain:
                  "28% needed. Seeing both cards you're over it, seeing one you're under it, and on the button you'll sometimes get the second one free. Call.",
              },
            },
            twists: [
              {
                id: "bigger",
                changes: "size",
                from: "start",
                say: "He bets $40 into the same $23.",
                table: { spot: bigFlopBet },
                question: {
                  id: "bigger",
                  think: "choose",
                  concepts: ["pot-odds"],
                  kind: "act",
                  prompt: "$40 to you, $63 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "39% needed, and you only get close to that if both cards come free. After $40 they won't.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd pay a two-in-five price for one card that comes about one time in five.",
                    },
                  ],
                  explain:
                    "Half a bet was in there before he bet. Add two: one in two and a half, or 40%. Exactly it's 38.8%. That's more than the draw is worth even if he checks the turn, which he won't.",
                },
                shift:
                  "The bar went from 28% to 39%. Your hand didn't get worse. It got more expensive, which comes to the same thing.",
              },
              {
                id: "caller",
                changes: "players",
                from: "start",
                say: "Back to $15. This time the cutoff was in the hand too, and he calls in front of you.",
                table: { spot: withACaller },
                question: {
                  id: "caller",
                  think: "predict",
                  concepts: ["pot-odds", "multiway"],
                  kind: "choice",
                  prompt:
                    "$33 was in there, two people have put in $15, and it's $15 to you. That's four $15s and a bit. What happened to your call?",
                  options: [
                    {
                      id: "both",
                      label: "Cheaper to make, but my flush is good less often",
                      verdict: "best",
                      why: "You need about one in five now. And someone who called with no king has hearts more than you'd like, some of them bigger.",
                    },
                    {
                      id: "all-better",
                      label: "Better in every way: more money for the same $15",
                      verdict: "wrong",
                      why: "The money's better. But ask what the cutoff called with, because one of the answers is ace-high hearts.",
                    },
                    {
                      id: "worse",
                      label: "Worse: two people to beat instead of one",
                      verdict: "wrong",
                      why: "True and outweighed. You went from needing 28% to 19%, and most of what he calls with isn't hearts.",
                    },
                  ],
                  explain:
                    "Four and a bit in the middle, plus yours: one in five. Exactly, 15 out of 78 is 19%, so calling is easy. Just notice that the price and your chances moved in opposite directions, and only one of them was on the table for everybody to see.",
                },
                shift:
                  "Still a call, and for a different mix of reasons: a much better price on a slightly worse hand.",
              },
              {
                id: "queen-jack",
                changes: "cards",
                from: "start",
                say: "Just the two of you again, and $15. You have [Qs Js].",
                table: { spot: queenJack, at: heartsFlop },
                question: {
                  id: "queen-jack",
                  think: "choose",
                  concepts: ["pot-odds"],
                  kind: "act",
                  prompt: "Same bet, same price: 28%.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "No pair, no draw, and a queen or jack still loses to the king he's betting.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "28% is a decent price. Against the hands he bets you'd win something like one time in ten, and that's if he let you see both cards.",
                    },
                  ],
                  explain:
                    "The price only ever asks the question. Queen-high's answer is “hardly ever”. It would take someone who bets the flop and quits, and even then you'd be calling to bluff, not for the price.",
                },
                shift:
                  "The bar is exactly where it was at the start. What moved is the hand trying to get over it.",
              },
            ],
            lesson:
              "The bet sets the bar. Your cards, and who else is in, decide whether you clear it. You can do the first half before you've even looked down.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "How many of his bets were already in the pot? Add two. That's your one-in-something.",
    "Raised, or somebody called first? Count the whole middle in units of what you owe, and add one.",
    "Third, half, pot, double: one in five, one in four, one in three, two in five.",
    "If more money can still go in, the price is where you start.",
  ],
  drills: [
    {
      id: "half-pot-turn",
      table: { spot: jackTurn },
      tags: {
        level: 1,
        players: ["reg"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
      },
      questions: [
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "He bets $23 into $47. What does calling need?",
          answer: 25,
          within: 2,
          unit: "%",
          explain:
            "Half the pot, so two of his bets were already in there. Add two: one in four. Top pair, top kicker is comfortably past that, so the price wasn't really the question here.",
        },
      ],
    },
    {
      id: "match-the-price",
      tags: { level: 1 },
      questions: [
        {
          id: "match",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "sort",
          prompt: "Drop each bet on the price it gives you.",
          buckets: [
            { id: "five", label: "1 in 5" },
            { id: "four", label: "1 in 4" },
            { id: "three", label: "1 in 3" },
          ],
          items: [
            { id: "a", label: "$40 into $120", in: "five" },
            { id: "b", label: "$15 into $30", in: "four" },
            { id: "c", label: "$90 into $90", in: "three" },
            { id: "d", label: "$25 into $75", in: "five" },
            { id: "e", label: "$55 into $110", in: "four" },
            { id: "f", label: "$200 into $200", in: "three" },
          ],
          explain:
            "The dollars don't matter, only how many bets fit in the pot. Three fit: one in five. Two: one in four. One: one in three.",
        },
      ],
    },
    {
      id: "best-price",
      tags: { level: 1 },
      questions: [
        {
          id: "best",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt: "Four bets. Which one is the cheapest to call, for what's out there?",
          options: [
            {
              id: "twenty",
              label: "$20 into $30",
              verdict: "wrong",
              why: "The smallest number and one of the worst prices: 29%.",
            },
            { id: "forty-five", label: "$45 into $90", verdict: "wrong", why: "Half pot: 25%." },
            {
              id: "hundred",
              label: "$100 into $300",
              verdict: "best",
              why: "A third of the pot, so one in five.",
            },
            { id: "sixty", label: "$60 into $60", verdict: "wrong", why: "Pot: one in three." },
          ],
          explain:
            "$100 feels like the big one because it is, in dollars. Against $300 it's the smallest bet of the four. You only need 20%.",
        },
      ],
    },
    {
      id: "out-loud",
      tags: { level: 2 },
      questions: [
        {
          id: "slip",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt:
            "$100 pot, he bets $50. The player next to you says, “Fifty to win one-fifty, that's three to one, so I need a third.” What's off?",
          options: [
            {
              id: "last-step",
              label: "Only the last step: three to one means winning one in four",
              verdict: "best",
              why: "Three losses for every win makes four tries.",
            },
            {
              id: "pot-wrong",
              label: "The $150: he should only be counting the $100",
              verdict: "wrong",
              why: "His opponent's $50 is up for grabs as well.",
            },
            {
              id: "nothing",
              label: "Nothing: three to one is a third",
              verdict: "wrong",
              why: "Then a coin flip, one to one, would be a sure thing.",
            },
          ],
          explain:
            "He needs 25%, and he thinks he needs 33%. He'll fold a lot of hands that were fine. It's the politest leak in poker, and nobody will point it out to him.",
        },
      ],
    },
    {
      id: "what-else",
      tags: { level: 2 },
      questions: [
        {
          id: "ask",
          think: "predict",
          concepts: ["pot-odds", "implied-odds"],
          kind: "pick",
          prompt:
            "On the flop you need 25%, and you'd win about 30% of the time if both cards just came out. $250 behind. Which of these would you want to know before calling?",
          options: [
            {
              id: "bet-again",
              label: "Does he bet again when he misses?",
              right: true,
              why: "If the turn costs $60 more, you often won't see the river that your 30% is counting on.",
            },
            {
              id: "position",
              label: "Do I act after him?",
              right: true,
              why: "Last to act, you sometimes see the river free.",
            },
            {
              id: "pays",
              label: "Does he pay when I hit?",
              right: true,
              why: "With $250 behind that's most of the money.",
            },
            {
              id: "invested",
              label: "How much have I put in already?",
              right: false,
              why: "It's the pot's now. The price has counted it once.",
            },
            {
              id: "last-hand",
              label: "Did I win the last one?",
              right: false,
              why: "The deck wasn't watching.",
            },
          ],
          explain:
            "30 beats 25 and it still isn't settled, because that 30% assumes nobody bets again. The things worth knowing are the ones that decide what happens next.",
        },
      ],
    },
    {
      id: "jack-ten-down",
      table: { spot: jackTen },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          at: { street: "flop", acts: 2 },
          prompt: "Top pair. He bets $10 into $21. What does your call need?",
          answer: 25,
          within: 2,
          unit: "%",
          explain: "Half pot, one in four. Easy call.",
        },
        {
          id: "turn",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          at: { street: "turn", acts: 2 },
          prompt: "You called, and he bets $27 into $41. And this one?",
          answer: 28,
          within: 3,
          unit: "%",
          explain:
            "Two-thirds of the pot, 2 in 7: 28%. He's still betting ace-king, tens and draws some of the time, so jacks are good enough.",
        },
        {
          id: "river-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt: "Now it's $95 into $95. How often do you have to be good?",
          options: [
            { id: "quarter", label: "One in four", verdict: "wrong", why: "That's half pot." },
            {
              id: "third",
              label: "One in three",
              verdict: "best",
              why: "One bet in there, plus two.",
            },
            {
              id: "half",
              label: "One in two",
              verdict: "wrong",
              why: "No bet asks for that much. That's the figure for his bluff, which is a different sum.",
            },
          ],
          explain: "Pot-size bet, one in three. Now the hard half: are you?",
        },
        {
          id: "river-move",
          think: "choose",
          concepts: ["pot-odds", "bluff-catcher"],
          kind: "act",
          prompt: "One in three. What do you do with jack-ten?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The two rivers he's bet big and shown were a set and a straight. For a call you'd need one bluff for every two of those.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "33% is a fair price for something you'd win one time in three. You beat a missed draw and nothing else he'd bet the pot with.",
            },
          ],
          explain:
            "Name what he bets the pot with and you beat: a missed ten-nine or seven-six. Against a rec that's a short list next to sets, two pair, overpairs and better jacks. Two good prices got you here, and the third one is a fold.",
        },
      ],
    },
    {
      id: "price-you-out",
      tags: { level: 2 },
      questions: [
        {
          id: "never-half",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt:
            "How big does his bet have to be before you need to win half the time to call it?",
          options: [
            { id: "twice", label: "Twice the pot", verdict: "wrong", why: "That's two in five." },
            {
              id: "five",
              label: "Five times the pot",
              verdict: "wrong",
              why: "Five in eleven: 45%.",
            },
            {
              id: "no-size",
              label: "No bet gets there",
              verdict: "best",
              why: "He puts in what you put in, and there's always something in there already. You're never quite asked for half.",
            },
          ],
          explain:
            "However big it gets, he's matching you dollar for dollar and the old pot is a bonus. So a huge bet isn't scary because of the price. It's scary because of who makes huge bets.",
        },
      ],
    },
    {
      id: "fives-in-the-blind",
      table: { spot: fivesBlind },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "pre",
        depth: "normal",
        multiway: true,
      },
      questions: [
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds", "blinds"],
          kind: "number",
          prompt: "Raise to $10 and two calls. It's $8 more to you. What do you need?",
          hint: "$33 in the middle already. How many $8s is that?",
          answer: 20,
          within: 3,
          unit: "%",
          explain:
            "About four $8s in there already, plus your own: one in five. Exactly, 8 ÷ 41 is 19.5%. Your $2 blind is one of the things paying for this.",
        },
        {
          id: "enough",
          think: "choose",
          concepts: ["set-mining", "implied-odds"],
          kind: "choice",
          prompt:
            "Fives flop a set about one time in eight and a half. Why is this still a good call?",
          options: [
            {
              id: "later",
              label: "When the five comes, three people have $190 to lose to it",
              verdict: "best",
              why: "12% doesn't cover a 20% price. The money after the flop has to, and there's plenty of it here.",
            },
            {
              id: "pair",
              label: "A pair is usually the best hand already",
              verdict: "wrong",
              why: "Against three people and an ordinary flop, fives are in trouble most of the time.",
            },
            {
              id: "discount",
              label: "You've got $2 in, so it's cheaper than it looks",
              verdict: "wrong",
              why: "The $2 is why it's $8 and not $10. That's already in the price.",
            },
          ],
          explain:
            "The price alone says no and the call is still right, because this is a start and not a settlement. Counting that later money is {implied-odds|its own sum}, coming up in a few lessons.",
        },
      ],
    },
    {
      id: "three-seconds",
      tags: { level: 2 },
      questions: [
        {
          id: "big-one",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "It's got big. He bets $65 into $95. What do you need?",
          answer: 29,
          within: 3,
          unit: "%",
          explain:
            "Two-thirds of $95 is about $63. So 2 in 7, 29%. The exact answer is 65 ÷ 225, or 28.9%. It's the same sum when it's $650 into $950, and it's the same sum when it's $6. Only your pulse changes.",
        },
      ],
    },
    {
      id: "eights-shoved-on",
      tags: { level: 3, street: "flop", pot: "single", position: "in", multiway: false },
      questions: [],
      whatIf: {
        id: "eights",
        title: "Eights, and somebody shoves",
        start: {
          table: { spot: eightsShove },
          question: {
            id: "start",
            think: "choose",
            concepts: ["pot-odds", "overpair"],
            kind: "act",
            prompt: "He jams $40 into $21 on [7h 5c 2d].",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Sevens, fives and straight draws are all in this shove, and you beat them today.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 40%, and against any pair he likes the look of you've got more than half.",
              },
            ],
            explain:
              "Half a bet in there, plus two: one in two and a half, so 40%. He does this with any seven. You're in front.",
          },
        },
        twists: [
          {
            id: "deeper",
            changes: "depth",
            from: "start",
            say: "He had $75 to start, so the shove is $65.",
            table: { spot: eightsDeeper },
            question: {
              id: "deeper",
              think: "choose",
              concepts: ["pot-odds"],
              kind: "act",
              prompt: "$65 into $21, about three times the pot. He'd do it with the same hands.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "It looks like a lot more to ask. It's 43% instead of 40%.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Three times the pot moved the bar by three points, and you were well over it.",
                },
              ],
              explain:
                "65 ÷ 151 is 43%. The bet got more than half again as big and the bar hardly noticed. If he shoved $65 only with better hands, that would be different, and it would have nothing to do with the price.",
            },
            shift:
              "It looks frightening, and it asks for three more points from a hand that had plenty to spare.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Back to the $40 shove. The big blind is a {nit}.",
            table: { spot: eightsNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["pot-odds", "nit"],
              kind: "act",
              prompt: "Same $40, same 40%.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Nines and up, and sets. You'd win about one time in nine.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "The price is identical. The hands behind it aren't.",
                },
              ],
              explain:
                "Four hands since dinner, and now he's all in on a seven-high flop. That's an overpair or a set, and against those you've got around 11%. No normal price gets you there.",
            },
            shift:
              "The bar stayed at 40%. You went from well over it to nowhere near it, and all that changed was the name.",
          },
        ],
        lesson:
          "A bigger bet moved the bar three points. A different person moved your chances by about fifty. Do the price quickly, then spend your time on the person.",
      },
    },
  ],
};

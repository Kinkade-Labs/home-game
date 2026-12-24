import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  eightSevenTurn,
  flushTurn,
  jackNine,
  kingQueenTurn,
  ninesPaired,
  ninesTurn,
  queenTen,
  queenTenDeepTurn,
  queenTenTurn,
} from "./spots";

const RAISED_160 = "CO check, BTN bet 20, CO raise 160, BTN call";

const queenTen160 = jackNine("qt-turn-160", "Qs Ts", RAISED_160, {
  turn: { card: "3d", acts: "" },
});
const queenTenPaired = vary(queenTen160, {
  id: "out-of-position.qt-paired",
  line: { turn: { card: "2d", acts: "" } },
});
const kingsTen = jackNine("kk-ten-turn", "Kc Kd", RAISED_160, { turn: { card: "Td", acts: "" } });
const kingQueenRiver = jackNine(
  "kq-river-stop",
  "Kd Qd",
  "CO check, BTN bet 20, CO raise 200, BTN call",
  {
    turn: { card: "3d", acts: "CO check, BTN check" },
    river: { card: "5h", acts: "" },
  },
);

const nutFlushTurn: Spot = {
  id: "out-of-position.a5-flush-turn",
  stack: 300,
  hero: "HJ",
  cards: "Ah 5h",
  villains: { BTN: { type: "rec", notes: "Pays with top pair until somebody frightens them." } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qh 8h 4c", acts: "HJ check, BTN bet 9, HJ raise 60, BTN call" },
    turn: { card: "2h", acts: "" },
  },
};

const eightsBlank: Spot = {
  id: "out-of-position.88-blank",
  blinds: [2, 5],
  stack: 1000,
  hero: "UTG",
  cards: "8c 8d",
  villains: { BTN: { type: "rec", notes: "Calls raises with one pair, then calls again." } },
  line: {
    pre: "UTG raise 20, BTN call",
    flop: { cards: "8s 6s 3h", acts: "UTG check, BTN bet 25, UTG raise 170, BTN call" },
    turn: { card: "Kd", acts: "" },
  },
};

const sixFiveStop: Spot = {
  id: "out-of-position.65-stop",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "6s 5s",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "CO raise 20, BTN call",
    flop: { cards: "Kh 7d 4c", acts: "CO check, BTN bet 20, CO raise 130, BTN call" },
    turn: { card: "Jc", acts: "" },
  },
};

const ninesBothCall: Spot = {
  id: "out-of-position.nines-both-call",
  blinds: [2, 5],
  stack: 800,
  hero: "HJ",
  cards: "9c 9d",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 20, CO call, BTN call",
    flop: {
      cards: "Js 9s 2c",
      acts: "HJ check, CO bet 35, BTN call, HJ raise 235, CO call, BTN call",
    },
    turn: { card: "4d", acts: "" },
  },
};

export const afterTheRaise: Lesson = {
  id: "out-of-position.after-the-raise",
  title: "They called the raise",
  asks: "Big pot, first to act, new card. What now?",
  summary: "The turn after a check-raise: when to shove, when to go small, and when to stop.",
  teaches: ["equity-denial", "semi-bluff"],
  needs: ["out-of-position.check-raise"],
  steps: [
    {
      id: "who-called",
      title: "They didn't fold. Who is that?",
      table: { spot: ninesTurn },
      blocks: [
        {
          kind: "text",
          text: "You checked [9c 9d], they bet $20, you made it $200, and they called. The turn is the [3d]. There's $447 in the middle, $580 behind, and it's on you. Naturally.\n\nForget the hands that bet $20. That was a loose, shrugging sort of {range}. The hands that paid **ten times that** are a different crowd.",
        },
        {
          kind: "question",
          question: {
            id: "called-or-folded",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt:
              "All of these bet $20 sometimes. Which called $200, mostly? The numbers are {combo|combos}.",
            buckets: [
              { id: "here", label: "Still here" },
              { id: "gone", label: "Gone" },
            ],
            items: [
              { id: "jacks", label: "A-J, K-J, Q-J, J-T", hands: "AJ, KJ, QJ, JT", in: "here" },
              {
                id: "straight-draws",
                label: "Q-T and suited T-8",
                hands: "QT, T8s",
                in: "here",
                why: "Open-ended. They'd have called $300.",
              },
              {
                id: "flush-draws",
                label: "Spade draws like [As 7s] and [7s 6s]",
                hands:
                  "AsTs, As8s, As7s, As6s, As5s, As4s, As3s, Ks8s, Ks7s, Ks6s, Ks5s, 8s7s, 7s6s, 6s5s, 5s4s",
                in: "here",
              },
              {
                id: "big",
                label: "Deuces and J-9",
                hands: "22, J9",
                in: "here",
                why: "Not many, since they'd usually have bet bigger to start with.",
              },
              {
                id: "small-pairs",
                label: "Eights down to fours",
                hands: "88-44",
                in: "gone",
                why: "$20 was the size of their interest.",
              },
              {
                id: "ace-high",
                label: "A-Q, A-T and A-8 to A-4 offsuit",
                hands: "AQo, ATo, A8o-A4o",
                in: "gone",
              },
            ],
            explain:
              "Look at who's left: 89 combos, more than half of them jacks and most of the rest draws. The 114 that went were never going to pay you much. Nothing on that list beats your nines. Everything you do next is about **this** crowd.",
          },
        },
      ],
    },
    {
      id: "set-on-a-blank",
      title: "How do you get the rest in?",
      table: { spot: ninesTurn },
      blocks: [
        {
          kind: "question",
          question: {
            id: "nines-blank",
            think: "choose",
            concepts: ["equity-denial", "value-bet"],
            kind: "act",
            prompt: "$447 in the middle, $580 behind. They're all jacks and draws.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They called $200, so they'll call more. If they check too, about twenty cards make your river miserable.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "$150 to a flush draw is a bargain. When it gets there, you pay for it twice.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.67,
                verdict: "fine",
                why: "Leaves $280 for a $1,050 pot, which also gets it all in, if the river's kind.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "A-J isn't leaving for a bit over the pot. Neither are most of the draws. Money in before the deck gets a say.",
              },
            ],
            explain:
              "You're about 92% against that crowd right now. A spade, a ten, an eight, a king or a queen on the river makes them stop paying, or makes them right. Today they'll call with a jack. Tomorrow they might not.",
          },
        },
        {
          kind: "text",
          text: "Notice what the shove isn't for. It isn't to make them go away. If every draw folded you'd have won $447 and that's nice, but you'd rather they paid $580 with one card to come: a flush draw gets there about one time in six against you. The size works because **enough of them call it**, and the ones who do are paying full price.",
        },
      ],
    },
    {
      id: "can-you-be-caught",
      title: "Can this hand be caught?",
      table: { spot: ninesPaired },
      blocks: [
        {
          kind: "text",
          text: "Same hand, same action, and the turn is the [2d] instead. Nines full of deuces.\n\nBefore you do anything, ask one question of the hands you just listed: **what could they still catch?**",
        },
        {
          kind: "question",
          question: {
            id: "nines-full",
            think: "choose",
            concepts: ["value-target", "elastic"],
            kind: "act",
            prompt: "$447 in the middle, $580 behind. The board has paired and you're full.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Good against someone who'll bet a jack for you. If they check, that's one bet you don't get back.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "best",
                why: "A jack pays it. A flush draw pays it too, bless them, drawing at nothing.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "You'd be chasing away people who can't win. Let them stay for the river.",
              },
            ],
            explain:
              "A flush loses to you now. So does a straight. A-J has the last two jacks in the deck. There's no hurry whatsoever. And people with draws get cautious when the board pairs, because even they can see somebody might be full. So ask for less, and get it from more of them.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Easy to catch, bet big. Hard to catch, bet small",
          text: "The turn card picks the size. If theirs can still get there, charge them everything now. If they're drawing at two cards or none, you want company, and company likes a small bill.",
        },
      ],
    },
    {
      id: "flush-gets-there",
      title: "It works for draws that arrive, too",
      table: { spot: flushTurn },
      blocks: [
        {
          kind: "text",
          text: "Here's [Ks Qs], raised to $160 on the flop, and the turn is the [3s]. You did it. There's a strong temptation to celebrate with chips.",
        },
        {
          kind: "question",
          question: {
            id: "flush-turn",
            think: "choose",
            concepts: ["value-target", "scare-card"],
            kind: "act",
            prompt: "Second-best flush there is. $367 in the middle, $620 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Some will bet a jack to see if you're bluffing. Most just check and take the free look.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "best",
                why: "K-J and A-J were hoping you missed. They'll pay $120 to find out.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Who calls $620 when the third spade lands? Smaller flushes, now and then. The ace-high one, gladly.",
              },
            ],
            explain:
              "A lone jack is drawing dead. Somebody holding just the [As] can still catch you, or a set can fill up, and that's a short list. You're nearly safe and they've just had a fright, so keep it small enough that a frightened jack still calls.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Betting your mood",
          text: "Flush comes in, hand gets big, bet gets big. But the size isn't there to show how pleased you are. On the blank you shoved because they weren't scared and you were catchable. Here it's the other way round, twice.",
        },
      ],
    },
    {
      id: "weak-draws-stop",
      title: "When you've got nothing yet",
      table: { spot: kingQueenTurn },
      blocks: [
        {
          kind: "text",
          text: "Now the hands you raised as bluffs. This is [Kd Qd] on the blank [3d]: still a {gutshot} and two overcards. It was a fine raise, because plenty of what bet $20 was going to fold.\n\nThose hands did fold. You're looking at the ones that didn't.",
        },
        {
          kind: "question",
          question: {
            id: "kq-turn",
            think: "choose",
            concepts: ["semi-bluff", "fold-equity"],
            kind: "act",
            prompt: "$447 in the middle, $580 behind, king-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "The folds have been used up. Take the free card if they give you one.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "Every jack and every draw calls this. You've paid $225 to be in the same spot on the river, but poorer.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Needs them to fold better than one in four just to break even, and checking costs nothing.",
              },
            ],
            explain:
              "It's the idea from two lessons ago, running backwards. They fold less now, so your hand needs more, and it hasn't got any more. “Giving up” here only means giving up on the **turn**. If they check behind, you still have the river.",
          },
        },
      ],
    },
    {
      id: "strong-draws-go",
      title: "And when you've got a lot of nothing",
      table: { spot: queenTenTurn },
      blocks: [
        {
          kind: "text",
          text: "Same spot, holding [Qs Ts]. Also no pair. Also queen-high, which is worse than king-high if you're counting. Look at what happens when you shove and they **call**.",
        },
        {
          kind: "math",
          title: "Shoving $580, and getting called",
          lines: [
            { say: "The pot you're playing for", sum: "447 + 580 + 580", is: 1607, unit: "$" },
            {
              say: "[Qs Ts] wins about 40% against the hands that call. Your share",
              sum: "0.40 * 1607",
              is: 643,
              unit: "$",
            },
            { say: "Less what you put in", sum: "643 - 580", is: 63, unit: "$" },
            { say: "[Kd Qd] wins about 26%. Your share", sum: "0.26 * 1607", is: 418, unit: "$" },
            { say: "Less what you put in", sum: "418 - 580", is: -162, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Q-T makes a little when it's called and $447 when it isn't. K-Q loses $162 every time it's called, so it needs folds from people who've stopped folding.\n\nYou'll hear “eight outs or more, keep firing”. That's a decent rule with two cards to come. With one card left, count again: eight outs is about 17%, and even a flush draw by itself is around 20%. The ones that go happily are the giants, a flush draw **and** an {open-ender}.",
        },
        {
          kind: "question",
          question: {
            id: "qt-turn",
            think: "choose",
            concepts: ["semi-bluff", "combo-draw"],
            kind: "act",
            prompt:
              "Fifteen cards make you a straight or a flush. $447 in the middle, $580 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Free cards are nice. You're giving up all the times a tired jack lets go.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "Nobody folds for $150, and it leaves $430 into a $750 pot on the river. That isn't a frightening last bet.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "The most pressure you'll ever have, with a hand that doesn't need it to work.",
              },
            ],
            explain:
              "With $580 behind there's one good bet left, so use all of it. If you'd started deeper there'd be two, and then you'd bet small here and save the scary one for the river.",
          },
        },
      ],
    },
    {
      id: "bad-cards-for-draws",
      title: "Turns that tell a big draw to stop",
      table: { spot: queenTen, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "There are a few turns where even Q-T should think again.\n\nOne is when **the board pairs**. Your outs are a little dirtier, but the bigger change is in them: a jack on J-9-2-2 feels like two pair to the person holding it, and they start telling themselves you can't have much. They were barely folding before.\n\nThe other is a card that finishes a **one-card straight**. On a flop like [Jh Td 8s], a nine means any queen or any seven is a straight. Now people have hands they'll never fold, and a draw to anything smaller is a draw to second best.",
        },
        {
          kind: "question",
          question: {
            id: "which-turns",
            think: "predict",
            concepts: ["semi-bluff", "scare-card"],
            kind: "pick",
            prompt:
              "You're about to raise [Qs Ts] and they'll call. Which turns make you slow down?",
            options: [
              { id: "two-h", label: "[2h]", right: true, why: "Paired. Jacks just got braver." },
              {
                id: "jack-d",
                label: "[Jd]",
                right: true,
                why: "Paired, and now they can have trips as well.",
              },
              {
                id: "four-c",
                label: "[4c]",
                right: false,
                why: "Changes nothing for anybody. Keep going.",
              },
              {
                id: "eight-d",
                label: "[8d]",
                right: false,
                why: "That's your straight, the best one there is. Different problem, much nicer.",
              },
              { id: "five-h", label: "[5h]", right: false, why: "A blank." },
            ],
            explain:
              "It isn't many cards, about nine in the deck. On most turns the big draw keeps going. Knowing the nine before you raise is what stops you from betting out of momentum.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Your raise, a series of turns",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "draw-turns",
            title: "Draws after the call",
            start: {
              table: { spot: eightSevenTurn },
              question: {
                id: "start",
                think: "choose",
                concepts: ["semi-bluff"],
                kind: "act",
                prompt: "[8s 7s]: a flush draw and a gutshot. $367 in the middle, $620 behind.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Twelve outs with one card to come is about a quarter. Take it free if it's free.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    size: 0.4,
                    verdict: "wrong",
                    why: "$145 folds nobody, and it uses up the bet that might have.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "fine",
                    why: "Close. It needs folds about one time in three. Do it to someone you've seen drop a jack.",
                  },
                ],
                explain:
                  "It looks like a monster draw and it was one, with two cards to come. Called now, it wins about 27%: the calls include bigger spades. That's leaning hard on folds.",
              },
            },
            twists: [
              {
                id: "queen-ten",
                changes: "cards",
                from: "start",
                say: "Same turn, same money. You have [Qs Ts].",
                table: { spot: queenTen160 },
                question: {
                  id: "queen-ten",
                  think: "choose",
                  concepts: ["combo-draw", "semi-bluff"],
                  kind: "act",
                  prompt: "Flush draw, open-ended, no pair. $367 and $620.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Not a sin. It gives a frightened jack a night off.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.4,
                      verdict: "wrong",
                      why: "Everyone calls, and there's no frightening river bet left.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "About 40% when it's called. Every fold is extra.",
                    },
                  ],
                  explain:
                    "Three more outs, and the queen-ten beats the smaller draws that call. That's the gap between hoping for folds and just enjoying them.",
                },
                shift:
                  "Nothing about the button moved. Your hand went from needing one fold in three to needing none.",
              },
              {
                id: "paired",
                changes: "board",
                from: "last",
                say: "Still Q-T. The turn is the [2d] instead of the [3d].",
                table: { spot: queenTenPaired },
                question: {
                  id: "paired",
                  think: "choose",
                  concepts: ["semi-bluff", "paired-board"],
                  kind: "act",
                  prompt: "J-9-2-2. Same money.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "The folds have dried up a bit more. See the river, and call a small bet if it comes.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.4,
                      verdict: "wrong",
                      why: "Folds nobody, and a raise puts you somewhere horrid.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Your hand can nearly stand it. The jacks have just got more stubborn, that's all.",
                    },
                  ],
                  explain:
                    "Your chances barely changed. Theirs of folding did, in their own heads, and the shove got most of its profit from those.",
                },
                shift:
                  "Your cards, the pot and your outs are about where they were. The person got stickier, because the board made one pair look like two.",
              },
              {
                id: "deep",
                changes: "depth",
                from: "last",
                say: "{paired-board|Paired board} again, and you each started with $1,400, so there's $1,220 behind.",
                table: {
                  spot: vary(queenTenPaired, { id: "out-of-position.qt-paired-deep", stack: 1400 }),
                },
                question: {
                  id: "deep",
                  think: "choose",
                  concepts: ["spr", "semi-bluff"],
                  kind: "act",
                  prompt: "$367 in the middle. Does the extra money tempt you?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "More behind means more to win on the river when you hit. It also means more to lose now.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "It can work: there's a huge river bet left. On a blank turn it'd be the best play.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$1,220 into $367. The hands calling that are full, or trips.",
                    },
                  ],
                  explain:
                    "Deep, the shove is off the table entirely and the small bet comes back in. This board still isn't the one to start a story on.",
                },
                shift:
                  "The answer's the same as last time and the reason isn't. At $620 it was a near thing between checking and shoving. Here the shove is gone, and what you're saving is the river.",
              },
            ],
            lesson:
              "Ask what you win when they call, then ask how often they fold. If the first answer is good, bet. If you're relying on the second, remember they've already called once.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Read them again. The hands that called the raise aren't the hands that made the bet.",
    "Catchable, bet big. Safe, bet small.",
    "A draw that isn't all right when it's called stops on the turn. You still have the river.",
  ],
  drills: [
    {
      id: "nut-flush",
      table: { spot: nutFlushTurn },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["value-target", "scare-card"],
          kind: "act",
          prompt:
            "You raised the nut flush draw, they called, and the [2h] lands. $147 in the middle, $228 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "If they bet queens for you, great. This one mostly pays instead of betting.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "best",
              why: "A queen can call $51 and tell itself you're at it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "“Until somebody frightens them.” The third heart and $228 is that.",
            },
          ],
          explain:
            "Nothing they have can beat you on this board. The one thing that can go wrong is that they leave, so don't show them the door.",
        },
      ],
    },
    {
      id: "catch-me",
      tags: { level: 1 },
      questions: [
        {
          id: "catchable",
          think: "predict",
          concepts: ["equity-denial", "value-bet"],
          kind: "sort",
          prompt:
            "You check-raised, they called, and this is the turn. Which hands can still be caught?",
          buckets: [
            { id: "big", label: "Catchable: bet big" },
            { id: "small", label: "Safe: bet small" },
          ],
          items: [
            {
              id: "set-wet",
              label: "[7c 7d] on [Th 7h 3s 2c]",
              in: "big",
              why: "Hearts, and 9-8 with straight cards both ways.",
            },
            {
              id: "full",
              label: "[7c 7d] on [Th 7h 3s 3c]",
              in: "small",
              why: "Full house. Hearts are drawing dead and don't know it.",
            },
            {
              id: "nut-flush",
              label: "[Ah 6h] on [Kh 9h 4s 2h]",
              in: "small",
              why: "Nobody's catching this unless the board pairs for a set.",
            },
            {
              id: "aces",
              label: "[As Ac] on [Qd Jd 4s 5c]",
              in: "big",
              why: "Diamonds, K-T, and any Q-J that's already ahead. Don't dawdle.",
            },
            {
              id: "quads",
              label: "[8c 8d] on [Ks 8h 8s 2d]",
              in: "small",
              why: "Four of them. There's no hurry.",
            },
            {
              id: "two-pair",
              label: "[Jc Tc] on [Js Ts 5h 2d]",
              in: "big",
              why: "Spades, K-Q, 9-8. Half the deck has plans.",
            },
          ],
          explain:
            "Picture their best few hands and count what each one can catch. Lots of cards, lots of money. None, and you can be generous.",
        },
      ],
    },
    {
      id: "eights-blank",
      table: { spot: eightsBlank },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "the-king",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt:
            "You raised a set on [8s 6s 3h] and got called. How many of the callers does the [Kd] help?",
          options: [
            {
              id: "few",
              label: "Hardly any. Most hands with a king folded",
              verdict: "best",
              why: "K-Q had king-high on the flop. It wasn't calling $170.",
            },
            {
              id: "lots",
              label: "Plenty. Everybody has a king",
              verdict: "wrong",
              why: "Everybody did, before the raise.",
            },
            {
              id: "sets",
              label: "Pocket kings, so be careful",
              verdict: "wrong",
              why: "They'd have re-raised you before the flop.",
            },
          ],
          explain:
            "An overcard looks scary, but you check it against who's **left**. Here it's as good as a deuce.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["equity-denial", "spr"],
          kind: "act",
          prompt: "$387 in the middle, $810 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They call, they don't bet. And there are spades out there.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$95 is a cheap look for a spade draw, and it leaves far too much to get in on the river.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "$290 now, $520 for the river into about $970. Two bets, all of it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Twice the pot. Spades and eights sometimes pay it. The nines and sevens don't.",
            },
          ],
          explain:
            "Catchable, so big. There's a bit more behind than one natural bet can handle, so big means three-quarters now and the rest on the river.",
        },
      ],
    },
    {
      id: "eight-outs",
      table: { spot: sixFiveStop },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "chance",
          think: "predict",
          concepts: ["out"],
          kind: "number",
          prompt:
            "You raised [6s 5s] on [Kh 7d 4c] and the turn's the [Jc]. Any three or eight makes your straight. What's the chance on this last card?",
          hint: "Eight cards. 46 you haven't seen.",
          answer: 17,
          within: 2,
          unit: "%",
          explain:
            "8 out of 46 is about 17%. On the flop, with two cards coming, it was nearly twice that.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["semi-bluff", "fold-equity"],
          kind: "act",
          prompt: "$307 in the middle, $650 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They called $130 with a king, or near it. You have a one-in-six shot and no reason to pay for it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "wrong",
              why: "“I represented it, so I'll keep representing it.” The king has heard, and it's staying.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$650 to win $307, called by every king. That needs folds more than half the time.",
            },
          ],
          explain:
            "The raise was reasonable and it didn't work. Plenty of good ones don't. You lose the $130 and keep the $650, and if they check, one time in six you get a very nice river.",
        },
      ],
    },
    {
      id: "both-called",
      table: { spot: ninesBothCall },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "two-of-them",
          think: "read",
          concepts: ["multiway", "blocker"],
          kind: "choice",
          prompt:
            "Your set, a $235 raise, and **both** of them called. What does that usually look like?",
          options: [
            {
              id: "beat",
              label: "I'm beaten: one of them has a bigger set",
              verdict: "wrong",
              why: "Only pocket jacks does that, and they'd often have re-raised those before the flop.",
            },
            {
              id: "jack-and-draw",
              label: "A jack and a draw, or two draws in each other's way",
              verdict: "best",
              why: "There aren't enough jacks for everyone, so somebody's chasing.",
            },
            {
              id: "nothing",
              label: "Two people being stubborn with nothing much",
              verdict: "wrong",
              why: "One might be. $235 twice is more than stubborn.",
            },
          ],
          explain:
            "More callers means more draws, and more draws means more cards you don't want. It also means they hold some of each other's.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["equity-denial", "multiway"],
          kind: "act",
          prompt: "The [4d]. $772 in the middle, $545 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A free card for two people, with the best hand, in a pot this size.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$195 for a shot at over $1,000. You'd be selling tickets.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Less than the pot, and both of them came for the ride. Charge it all.",
            },
          ],
          explain:
            "Catchable by one person is a big bet. Catchable by two is an easy decision. You also get to stop being first to act, permanently.",
        },
      ],
    },
    {
      id: "kings-and-a-ten",
      table: { spot: kingsTen },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "got-there",
          think: "read",
          concepts: ["scare-card", "range"],
          kind: "pick",
          prompt:
            "You raised kings, they called, and it's the [Td]. Which hands just went past you?",
          options: [
            {
              id: "kq",
              label: "[Kh Qh]",
              right: true,
              why: "Nine to the king. It called with a gutshot and here it is.",
            },
            { id: "jt", label: "[Jh Th]", right: true, why: "Two pair." },
            {
              id: "qt",
              label: "[Qh Tc]",
              right: false,
              why: "A pair of tens and a straight draw. Still behind.",
            },
            { id: "aj", label: "[Ah Jh]", right: false, why: "One pair of jacks, same as before." },
            { id: "a7s", label: "[As 7s]", right: false, why: "Still a flush draw." },
          ],
          explain:
            "A few hands got there. Most of the jacks and all of the spades didn't. You're no longer way ahead, but you're still ahead of the crowd.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["equity-denial", "commitment"],
          kind: "act",
          prompt: "$367 in the middle, $620 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Tempting. But if they bet you aren't folding, and if they check every spade gets a free one.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.55,
              verdict: "best",
              why: "$200 from jacks and draws, with $420 left for a $770 pot. And if a raise comes, you've a decision and not a disaster.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Pays off against jacks and draws. Runs into the K-Q and J-T at full price.",
            },
          ],
          explain:
            "This one's close, and it's supposed to be. Kings are catchable, which says bet. Some hands have already caught them, which says not everything. What you shouldn't do is decide the ten was terrible without checking who's left.",
        },
      ],
    },
    {
      id: "river-after-stopping",
      table: { spot: kingQueenRiver },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn-check",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "You stopped on the turn and they checked behind. What's in a hand that calls $200 and then checks?",
          options: [
            {
              id: "nothing",
              label: "Nothing. They're waiting to be bluffed",
              verdict: "wrong",
              why: "Nothing didn't put in $200.",
            },
            {
              id: "big",
              label: "Two pair and sets, setting a trap",
              verdict: "wrong",
              why: "With $447 out there and spades on the board, most people bet those.",
            },
            {
              id: "medium",
              label: "Middling jacks, nines, and draws that wanted the free card",
              verdict: "best",
              why: "Hands with something, and no wish for a third bet.",
            },
          ],
          explain: "Two kinds: pairs that want to see your cards, and draws that have now missed.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["showdown-value", "bluff"],
          kind: "act",
          prompt: "The river's the [5h]. $447 in the middle, $580 behind. You have king-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "King-high beats the missed Q-T and small spades. The pairs weren't folding for a price you'd like.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "wrong",
              why: "$155 folds the draws you beat and gets called by the pairs you don't.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It needs to work more than half the time against someone holding a pair and a grudge.",
            },
          ],
          explain:
            "Keeping the river open doesn't mean you have to use it. The hands that would fold are mostly the ones K-Q already beats. With [8d 7d], which beats none of them, there'd be more of a case.",
        },
      ],
    },
    {
      id: "deep-draw-size",
      table: { spot: queenTenDeepTurn },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["spr", "semi-bluff"],
          kind: "size",
          prompt:
            "$1,400 stacks this time. You raised [Qs Ts] to $200, got called, and the turn's a blank. $447 in the middle, $1,180 behind. Pick a bet with the river in mind.",
          from: 0.2,
          to: 2,
          bands: [
            {
              upTo: 0.65,
              verdict: "best",
              why: "$200 leaves $980 for an $850 pot. That's a river bet that gets jacks folding.",
            },
            {
              upTo: 1.1,
              verdict: "fine",
              why: "Decent pressure now. The river bet it leaves is about the pot or less, which they've been known to call.",
            },
            {
              upTo: 2,
              verdict: "wrong",
              why: "You've spent the big bet on the street where they still have a card to come.",
            },
          ],
          explain:
            "Shallow, there was one bet left so you used it. Here there are two, and the frightening one belongs on the river, when their draws have missed and a jack has to call for everything.",
        },
      ],
    },
    {
      id: "who-are-you-chasing",
      table: { spot: ninesPaired },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "two-jacks",
          think: "predict",
          concepts: ["out"],
          kind: "number",
          prompt: "They have [Ad Jh] here. How many cards in the deck still win it for them?",
          hint: "They need to beat nines full.",
          answer: 2,
          within: 0,
          unit: "outs",
          explain:
            "The last two jacks, for jacks full. An ace only gives them two pair. So when you bet, you want this hand to call.",
        },
        {
          id: "chasing",
          think: "goal",
          concepts: ["value-target"],
          kind: "choice",
          prompt:
            "Somebody at the table says you should shove “so they can't draw out on you”. Who's drawing?",
          options: [
            {
              id: "spades",
              label: "The spades. There are nine of them",
              verdict: "wrong",
              why: "They can have all nine. A flush loses to you.",
            },
            {
              id: "nobody",
              label: "Two jacks. Everyone else is already dead",
              verdict: "best",
              why: "You'd be protecting your full house from a 4% problem.",
            },
            {
              id: "straights",
              label: "Q-T. Eight cards make a straight",
              verdict: "wrong",
              why: "And then they've got a straight against a full house. Let them.",
            },
          ],
          explain: "“Protect your hand” is good advice about hands that need it.",
        },
      ],
    },
  ],
};

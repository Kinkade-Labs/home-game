import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import {
  jackNine,
  kingQueenBig,
  kingQueenSmall,
  kingQueenThreeWay,
  sevensBig,
  sevensReg,
  sevensSmall,
} from "./spots";

const airSmall = jackNine("65-air", "6d 5d", "CO check, BTN bet 10");

/** $1/$2, $300. You raise to $12, the button calls, and it's queen-eight-four with two hearts. */
const queenEight = (id: string, cards: string, bet: number): Spot => ({
  id: `out-of-position.${id}`,
  stack: 300,
  hero: "HJ",
  cards,
  villains: {
    BTN: { type: "rec", notes: "Bets big when they like it. You've seen it three times now." },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qh 8h 4c", acts: `HJ check, BTN bet ${bet}` },
  },
});
const tensBig: Spot = {
  ...queenEight("tt-big", "Ts Td", 22),
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qh 8h 4c", acts: "HJ check, BTN bet 22, HJ call" },
    turn: { card: "3s", acts: "HJ check, BTN bet 60" },
  },
};
const foursSmall = queenEight("44-small", "4s 4d", 9);
const aceFiveBig = queenEight("a5-big", "Ah 5h", 22);
const jackTenSmall = queenEight("jt-small", "Jc Tc", 9);

const fivesTenHigh: Spot = {
  id: "out-of-position.55-ten-high",
  blinds: [2, 5],
  stack: 800,
  hero: "UTG",
  cards: "5h 5d",
  villains: {
    CO: { type: "rec", notes: "The bigger the bet, the better the hand, four times out of four." },
  },
  line: { pre: "UTG raise 20, CO call", flop: { cards: "Ts 9s 4d", acts: "UTG check, CO bet 38" } },
};

const ninesCrowd: Spot = {
  id: "out-of-position.99-crowd",
  stack: 300,
  hero: "UTG",
  cards: "9d 9h",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "UTG raise 12, CO call, BTN call",
    flop: { cards: "Ts 7s 5d", acts: "UTG check, CO bet 25, BTN call" },
  },
};

const aceQueenTurn: Spot = {
  id: "out-of-position.aq-turn",
  blinds: [2, 5],
  stack: 800,
  hero: "HJ",
  cards: "Ah Qc",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets small with small pairs. Hardly ever bets the turn without a hand.",
    },
  },
  line: {
    pre: "HJ raise 20, BTN call",
    flop: { cards: "9s 6d 2c", acts: "HJ check, BTN bet 15, HJ call" },
    turn: { card: "4h", acts: "HJ check, BTN bet 60" },
  },
};

const regStab: Spot = {
  id: "out-of-position.reg-stab",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Qd Jd",
  villains: {
    BTN: {
      type: "reg",
      notes: "$15 into every pot you check. You've seen a set, bottom pair and king-high.",
    },
  },
  line: { pre: "CO raise 20, BTN call", flop: { cards: "Qs 7h 2c", acts: "CO check, BTN bet 15" } },
};

export const theyStab: Lesson = {
  id: "out-of-position.they-stab",
  title: "I checked, they bet",
  asks: "Big or small? What do I do with each?",
  summary:
    "Their size tells you which plan to use, and it's a different plan for each hand you could have.",
  teaches: ["stab", "bet-sizing-tell"],
  needs: ["out-of-position.what-it-costs"],
  steps: [
    {
      id: "ten",
      title: "Ten dollars",
      table: { spot: sevensSmall },
      blocks: [
        {
          kind: "text",
          text: "You raised [7h 7c] and checked this flop, along with everything else you'd have. The button had a think and slid out $10.\n\nThat's a {stab}: a bet at a pot nobody seems to want. Tap the button's seat if you want to see what you know about them.",
        },
        {
          kind: "question",
          question: {
            id: "sevens-ten",
            think: "choose",
            concepts: ["stab", "showdown-value"],
            kind: "act",
            prompt: "$10 to call, $37 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Sevens are ahead of most of what bets $10 here. That's a hand, tonight.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You beat ace-high, the draws and the smaller pairs, and it costs $10 to keep it that way.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1.49,
                verdict: "wrong",
                why: "The hands you beat fold and the jacks call. You'd pay $80 to throw away a hand that was winning.",
              },
            ],
            explain:
              "$10 is a nervous amount. This person bets small with a pair of fours, a draw, or a hope, and sevens are in front of roughly seven in ten of those.",
          },
        },
      ],
    },
    {
      id: "twenty",
      title: "Twenty dollars",
      table: { spot: sevensBig },
      blocks: [
        {
          kind: "text",
          text: "Wind it back. Same sevens, same flop, same person. This time it's $20.",
        },
        {
          kind: "question",
          question: {
            id: "sevens-twenty",
            think: "choose",
            concepts: ["bet-sizing-tell", "showdown-value"],
            kind: "act",
            prompt: "$20 to call, $47 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The hands you were beating mostly bet $10. This is jacks, nines, two pair and good draws.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It's close if they bet once and quit. If a second bet's coming, you've bought one card and a fold.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1.19,
                verdict: "wrong",
                why: "You need folds, and this is the size they use when they aren't folding.",
              },
            ],
            explain:
              "Ten dollars more and a hand you were happy with goes in the muck. That surprises people. The money isn't what changed your mind, though. It's what the money says about them.",
          },
        },
      ],
    },
    {
      id: "two-bets",
      title: "Two bets, two different people",
      table: { spot: sevensBig },
      blocks: [
        {
          kind: "text",
          text: "Think about it from the button. They've got A-J on a wet flop. Do they bet $10 and hope? No. They want paying, and they want the spades to go away. Out comes $20.\n\nNow they've got pocket fives. They don't love it. They'd quite like you to leave. $10 feels like a bet without feeling like a decision.",
        },
        {
          kind: "spectrum",
          title: "What this button bets on J-9-2",
          rows: [
            {
              label: "$10",
              parts: [
                { label: "Two pair and sets", share: 3, tone: "value" },
                { label: "Jacks", share: 14, tone: "accent" },
                { label: "Nines and small pairs", share: 23, tone: "medium" },
                { label: "Draws", share: 30, tone: "draw" },
                { label: "Nothing much", share: 30, tone: "air" },
              ],
            },
            {
              label: "$20",
              parts: [
                { label: "Two pair and sets", share: 10, tone: "value" },
                { label: "Jacks", share: 32, tone: "accent" },
                { label: "Nines and small pairs", share: 21, tone: "medium" },
                { label: "Draws", share: 20, tone: "draw" },
                { label: "Nothing much", share: 17, tone: "air" },
              ],
            },
          ],
          note: "Rough shares, for a loose player whose size gives them away. The good end more than doubles. The rest of it doesn't vanish.",
        },
        {
          kind: "text",
          text: "That's a {bet-sizing-tell|sizing tell}, and it's one of the commonest in live poker. People pick a size by how they feel. It leaks. Notice it's a lean and not a code: there are still some jacks behind the $10 and some rubbish behind the $20.",
        },
      ],
    },
    {
      id: "why-fold-a-price",
      title: "But the price was good",
      table: { spot: sevensBig },
      blocks: [
        {
          kind: "math",
          title: "Sevens facing $20",
          lines: [
            { say: "The pot if you call", sum: "47 + 20", is: 67, unit: "$" },
            { say: "So you need to win", sum: "20 / 67", is: 30, unit: "%" },
            {
              say: "If nobody bet again, sevens would win about 40% of the time against that second strip",
            },
          ],
        },
        {
          kind: "text",
          text: "On paper that's a call with room to spare. Here's the snag. 30% is the price of the **turn card**, not the price of getting to the end. You call, a four comes, you check, and they bet $45. What did the $20 buy?\n\nThis is the seat sending its bill. From the button, sevens could call and then often check it down. From here the other player decides how long the hand lasts, so you collect a good deal less than your 40%. And sevens don't get better while you wait. Two cards in the deck help them. Against big sizes, a hand that only wants a cheap showdown usually isn't going to be sold one.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "When it flips",
          text: "Some people bet the flop big and then shut down nearly always. If you've seen that twice, call the $20. You're getting your cheap showdown after all.",
        },
      ],
    },
    {
      id: "sort-small",
      title: "Everything you could have, facing $10",
      table: { spot: kingQueenSmall },
      blocks: [
        {
          kind: "text",
          text: "Your sevens were one hand. You checked all of them, so you need an answer for all of them. Take the small bet first.",
        },
        {
          kind: "question",
          question: {
            id: "answer-small",
            think: "choose",
            concepts: ["stab", "check-raise", "showdown-value"],
            kind: "sort",
            prompt: "They bet $10 into $27. What do you do with each of these?",
            buckets: [
              { id: "raise", label: "Raise" },
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              {
                id: "set",
                label: "[9c 9d]",
                in: "raise",
                why: "Wants a big pot, and the deck is full of cards that would spoil it.",
              },
              {
                id: "kings",
                label: "[Kc Kh]",
                in: "raise",
                why: "Way ahead of a small bet, and jacks and draws pay a raise.",
              },
              {
                id: "aj",
                label: "[Ad Jh]",
                in: "raise",
                why: "The best jack there is. Worse jacks come along.",
              },
              {
                id: "combo",
                label: "[Qs Ts]",
                in: "raise",
                why: "Fifteen cards make a straight or a flush. Folds are nice, calls are fine.",
              },
              {
                id: "kq",
                label: "[Kd Qd]",
                in: ["raise", "call"],
                why: "A ten makes a straight, a king or queen is often good. Raise if ace-high and little pairs fold to it. Calling is about as good.",
              },
              {
                id: "sevens",
                label: "[7h 7c]",
                in: "call",
                why: "Wins if it gets there cheaply. A raise only folds what it beats.",
              },
              {
                id: "aq",
                label: "[Ah Qc]",
                in: "call",
                why: "Good ace-high is ahead of a surprising amount of this, for $10.",
              },
              {
                id: "gutshot",
                label: "[8d 7d]",
                in: ["fold", "raise"],
                why: "Four tens and not much else. A raise works only if they fold a lot. See the next screen.",
              },
              {
                id: "air",
                label: "[5h 4h]",
                in: "fold",
                why: "No pair, no draw, no ace. You're allowed to have nothing.",
              },
            ],
            explain:
              "Against a small bet you raise a lot, call with anything that can win a showdown, and fold only the hands with nothing. The bet was weak on average, so nearly all your hands have something to say about it.",
          },
        },
      ],
    },
    {
      id: "help-needed",
      title: "How much help does a raise need?",
      table: { spot: kingQueenSmall },
      blocks: [
        {
          kind: "text",
          text: "Say you make it $80. If it had to work by itself, you'd be risking $80 to win $37, and that needs folds nearly seven times in ten. Nobody at this table folds that much.\n\nIt doesn't have to work by itself, because some of your hands win when they're called.",
        },
        {
          kind: "compare",
          head: ["You raise with", "Wins if called", "Folds you need"],
          rows: [
            ["[Qs Ts]", "about 60%", "None"],
            ["[Kd Qd]", "about 43%", "Hardly any"],
            ["[8d 7d]", "about 20%", "More than half"],
            ["[5h 4h]", "about 10%", "Nearly two in three"],
          ],
          note: "Against the draws, nines and the odd jack that bet small and then call $80, pretending the betting stops there. Later bets shift it a bit both ways.",
        },
        {
          kind: "text",
          text: "Now, how often does this button fold to $80 after betting $10? The ace-high and most of the little pairs go, the draws and jacks don't. If you've watched them let those hands go, about half is a fair guess.\n\nSo Q-T is an easy raise. K-Q is a decent one, as long as weak draws like [7s 6s] pay the $80, because those are what it's beating. If only jacks and the big draws pay, K-Q wins about a third when it's called and you're better off calling. Against somebody you don't know, calling does roughly as well anyway. The bare {gutshot} needs every one of those folds just to get its money back. With [5h 4h] you'd be doing charity work.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "One idea for the whole lesson",
          text: "**The more they'll fold, the less your hand needs. The less they'll fold, the better it has to be.**",
        },
      ],
    },
    {
      id: "sort-big",
      title: "Same hands, facing $20",
      table: { spot: kingQueenBig },
      blocks: [
        {
          kind: "question",
          question: {
            id: "answer-big",
            think: "choose",
            concepts: ["bet-sizing-tell", "check-raise"],
            kind: "sort",
            prompt: "Now it's $20 into $27. Go through them again.",
            buckets: [
              { id: "raise", label: "Raise" },
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              {
                id: "set",
                label: "[9c 9d]",
                in: "raise",
                why: "Beats the hands they're proud of, and those hands pay.",
              },
              {
                id: "combo",
                label: "[Qs Ts]",
                in: "raise",
                why: "Still about even or better when it's called. It never needed the folds.",
              },
              {
                id: "kings",
                label: "[Kc Kh]",
                in: ["raise", "call"],
                why: "K-J, Q-J and the draws called a raise from you when they'd bet $10. They'll do it now too. Just call if this one only goes on with two pair.",
              },
              {
                id: "aj",
                label: "[Ad Jh]",
                in: ["call", "raise"],
                why: "Ahead of every other jack. Raise it if those jacks pay a raise, call if you've seen them fold one. Next lesson.",
              },
              {
                id: "nut-flush-draw",
                label: "[As 7s]",
                in: "call",
                why: "Nine good cards and an ace, at a fair price. They aren't folding enough to raise it.",
              },
              {
                id: "nine",
                label: "[Kh 9h]",
                in: "call",
                why: "Second pair, best kicker you'd have. One call, then see.",
              },
              {
                id: "kq",
                label: "[Kd Qd]",
                in: ["call", "fold"],
                why: "Not a raise any more. As a call it's all right: tens, kings and queens all help it, and it needs three in ten.",
              },
              {
                id: "sevens",
                label: "[7h 7c]",
                in: ["fold", "call"],
                why: "The showdown it wants isn't usually for sale at this size. Call only if you've seen this one bet once and quit.",
              },
              {
                id: "aq",
                label: "[Ah Qc]",
                in: "fold",
                why: "Ace-high was a call against a shrug. This isn't a shrug.",
              },
            ],
            explain:
              "Your good hands aren't scared of $20. Worse jacks still pay them. What's gone is the light raise, because they fold less, and the cheap call, because this person isn't finished. What you go on with is good: jacks, second pair, real draws. That'll matter on the turn, when they bet again and you still have something.",
          },
        },
        {
          kind: "text",
          text: "Look at who switched. K-Q went from a raise to a call. Sevens and A-Q went from a call to a fold. The set and the big draw didn't care, because neither one was ever relying on the other person being weak.\n\nAnd compare K-Q with sevens. If the betting stopped here they'd both win about 40%. K-Q has ten cards that improve it, though, and sevens have two. When you're first and there's more betting to come, the hand that can get better is worth more than the one that's hanging on.",
        },
      ],
    },
    {
      id: "does-it-mean-anything",
      title: "Only if they mean it",
      table: { spot: sevensReg },
      blocks: [
        {
          kind: "text",
          text: "All of that rests on one assumption: that the size tells you something. For most people it does. Here's somebody it doesn't work on.",
        },
        {
          kind: "question",
          question: {
            id: "reg-ten",
            think: "read",
            concepts: ["bet-sizing-tell", "reg"],
            kind: "choice",
            prompt:
              "A {reg} has bet a bit under half the pot on all four flops you've checked to them. One was a set, one was king-high. They bet $10 here. What's it say?",
            options: [
              {
                id: "weak",
                label: "Small, so mostly weak, like anybody's",
                verdict: "wrong",
                why: "It would, from the last button. This one bet the same with a set.",
              },
              {
                id: "strong",
                label: "Regs bet small with their monsters, so be careful",
                verdict: "wrong",
                why: "With their monsters and with everything else. That's the trouble.",
              },
              {
                id: "nothing",
                label: "That they like betting flops. The size itself says nothing",
                verdict: "best",
                why: "One size for everything is how you hide a hand, and they know it.",
              },
            ],
            explain:
              "When the size is always the same, go back to the older question: which hands does this person bet here at all? If it's most of them, sevens can call. If it's only good ones, they can't. You just don't get to skip the thinking.",
          },
        },
      ],
    },
    {
      id: "with-a-crowd",
      title: "The small bet into two people",
      table: { spot: kingQueenThreeWay },
      blocks: [
        {
          kind: "text",
          text: "You raised [Kd Qd] and two people called. You checked, and the **cutoff** bet $15 into $39. The button folded.\n\nIt's under half the pot, so is it the nervous bet? Think about where it came from. The cutoff bet with the button still to speak. A shy stab like that has to get past two people, and most players know it. A small bet into a crowd is stronger than the same bet into you alone.",
        },
        {
          kind: "question",
          question: {
            id: "kq-crowd",
            think: "choose",
            concepts: ["multiway", "fold-equity"],
            kind: "act",
            prompt: "$15 to call, $54 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Tight, not silly. You're getting better than three to one with a gutshot and two big cards.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Needs about 22%, wins about 37% of the showdowns. Nobody's left to raise you, either.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1.4,
                verdict: "wrong",
                why: "Against one nervous button it was the play. This bet has jacks in it, and jacks don't fold.",
              },
            ],
            explain:
              "Same cards, same flop, nearly the same share of the pot. Heads-up you could raise it. Our bots fold to that raise about half the time heads-up, and one time in four here. A gutshot with {overcard|overcards} was relying on those folds. So it stops being a raise and goes back to being a cheap call.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Change the bet, the hand, the person",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "stab",
            title: "Checked to the button on J-9-2",
            start: {
              table: { spot: sevensSmall },
              question: {
                id: "start",
                think: "choose",
                concepts: ["stab"],
                kind: "act",
                prompt: "You have sevens. The {rec} bets $10 into $27.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're winning more often than not.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Cheap, and ahead of most of it.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 1.49,
                    verdict: "wrong",
                    why: "Folds out what you beat.",
                  },
                ],
                explain:
                  "A small bet from this one is mostly small hands. Call and look at the turn.",
              },
            },
            twists: [
              {
                id: "big",
                changes: "size",
                from: "start",
                say: "Make it $20.",
                table: { spot: sevensBig },
                question: {
                  id: "big",
                  think: "read",
                  concepts: ["bet-sizing-tell"],
                  kind: "choice",
                  prompt: "Which hands just left their {range}, mostly?",
                  options: [
                    {
                      id: "jacks",
                      label: "Jacks: they'd bet small to keep you in",
                      verdict: "wrong",
                      why: "Some people do. This one's big bets were top pair and a set.",
                    },
                    {
                      id: "small-stuff",
                      label: "Fives, fours, ace-high: the ones sevens were beating",
                      verdict: "best",
                      why: "And with them goes your reason to call.",
                    },
                    {
                      id: "none",
                      label: "None really: it's only ten dollars more",
                      verdict: "wrong",
                      why: "To you. To someone who sizes by feel it's a different feeling.",
                    },
                  ],
                  explain:
                    "What's left is a lot of hands that beat sevens or can't wait to bet again. Fold.",
                },
                shift:
                  "Your hand is the same and the price only moved from 21% to 30%. The list of hands moved a long way, and the fold comes from the list.",
              },
              {
                id: "kq-big",
                changes: "cards",
                from: "last",
                say: "Still $20. Now you have [Kd Qd].",
                table: { spot: kingQueenBig },
                question: {
                  id: "kq-big",
                  think: "choose",
                  concepts: ["fold-equity", "gutshot"],
                  kind: "act",
                  prompt: "King-high, a gutshot, two overcards.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Not a crime. If this person always bets the turn too, it's right.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You need three in ten and you'd win about four. A ten makes a straight that nobody sees coming.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1.19,
                      verdict: "wrong",
                      why: "They let go about a third of the time now. The other two-thirds, you've put $100 in with king-high.",
                    },
                  ],
                  explain:
                    "Against $10 the raise worked because half of what they had gave up. That half mostly isn't here. So take the price, look at one card, and let it go if you miss and they bet again.",
                },
                shift:
                  "Same bet, same 40% if it all got checked down, different answer. Sevens can only hang on. K-Q can turn into something.",
              },
              {
                id: "kq-small",
                changes: "size",
                from: "last",
                say: "Keep K-Q. Shrink the bet back to $10.",
                table: { spot: kingQueenSmall },
                question: {
                  id: "kq-small",
                  think: "choose",
                  concepts: ["fold-equity", "check-raise"],
                  kind: "act",
                  prompt: "$10 to call, $37 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You had something to say about $10 even with sevens.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "About as good, in the long run. You see a card for $10 with ten that help you.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1.49,
                      verdict: "best",
                      why: "Ace-high and little pairs go. When the jacks call you still have a draw.",
                    },
                  ],
                  explain:
                    "If they fold about half the time, and weak draws are in what calls, the raise makes a little. So does the call. Pick the raise when you've seen this person drop small pairs to one. It's a raise you couldn't even think about a minute ago.",
                },
                shift:
                  "Your cards got no better. Their hands got worse, and that's what a bluff with outs is made of.",
              },
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Sevens again, $10 again. The button's a reg who bets that amount on every flop.",
                table: { spot: sevensReg },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg", "showdown-value"],
                  kind: "act",
                  prompt: "$10 to call, $37 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "They'll bet again more often than the rec does, so it isn't a big mistake.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "They bet king-high here too, and it's $10. Be ready to go if they fire again.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1.49,
                      verdict: "wrong",
                      why: "Still folds only what you beat, and this one might play back.",
                    },
                  ],
                  explain:
                    "They bet this board a lot, so there's plenty you beat. You just can't assume the hand is weak because the bet is.",
                },
                shift:
                  "The play stayed the same and the reason didn't. Against the rec you called because $10 means weak. Here you call because they bet everything.",
              },
            ],
            lesson:
              "Five times you had to say what the bet left them with before your own cards were any use to you.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Small bet: raise good hands and good draws, call with anything that can win a showdown, fold nothing-hands.",
    "Big bet: good hands still raise if worse ones pay. The light raises and the little pairs go.",
    "The more they'll fold, the less your hand needs.",
    "A small bet into two people isn't the nervous kind.",
  ],
  drills: [
    {
      id: "nothing",
      table: { spot: airSmall },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["air"],
          kind: "act",
          prompt: "You raised it to be sociable. Now it's $10 to go.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Six-high, no draw. On to the next one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Calling to do what? Most of the cards that pair you still leave you third best.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.49,
              verdict: "wrong",
              why: "It has to work about two times in three. This button's jacks and draws come along too often.",
            },
          ],
          explain:
            "“Small means weak” is a reason to play the hands that have something. It doesn't make six-high into one of them.",
        },
      ],
    },
    {
      id: "bottom-set",
      table: { spot: foursSmall },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt:
            "They bet $9 into $27. This person bets big when they like it. What's the likeliest thing here?",
          options: [
            {
              id: "small",
              label: "An eight, a small pair, or a draw on the cheap",
              verdict: "best",
              why: "Something they'd like to keep, for a price they can live with.",
            },
            {
              id: "queen",
              label: "A good queen, playing it slow",
              verdict: "wrong",
              why: "You've seen what their good hands look like, and it isn't $9.",
            },
            {
              id: "nothing",
              label: "Nothing at all. It's always a bluff",
              verdict: "wrong",
              why: "There's some of that. Most small bets have a little something behind them.",
            },
          ],
          explain: "A third of the pot from someone who bets big with big hands.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["set", "check-raise"],
          kind: "act",
          prompt: "$9 to call, $36 in the middle, $288 behind.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "That's a set." },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Hearts and queens still pay later. You need to win a big pot, though, and $18 a time doesn't build one.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "best",
              why: "Hearts, queens and stubborn eights call. The rest had nothing to give you.",
            },
          ],
          explain:
            "Yes, most of their hands fold. Those hands weren't going to pay you $288 anyway. Raise for the ones that might.",
        },
      ],
    },
    {
      id: "tens-big",
      table: { spot: tensBig },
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
          id: "flop",
          at: { street: "flop", acts: 2 },
          think: "choose",
          concepts: ["bet-sizing-tell", "showdown-value"],
          kind: "act",
          prompt: "They bet $22 into $27, and you have tens under the queen.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "More than half of what they bet $22 with already has a queen or better, and there's a turn to come.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Close. You'd win about four in ten if it stopped here. Right against somebody who bets once and quits.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.2,
              verdict: "wrong",
              why: "Queens call, eights fold. You've found a way to be called only when you're losing.",
            },
          ],
          explain:
            "Tens look so much better than sevens did on J-9-2, and they're the same hand. One card on the board beats them, two in the deck help them, and the bet says the other person likes that card. Bigger pair, same problem.",
        },
        {
          id: "next",
          think: "predict",
          concepts: ["showdown-value"],
          kind: "choice",
          prompt: "Say you called anyway. The turn's a black three, and they bet $60. Now what?",
          options: [
            {
              id: "raise",
              label: "Raise and represent a set",
              verdict: "wrong",
              why: "To someone holding a queen who's bet it twice. Good luck.",
            },
            {
              id: "call",
              label: "Call. Nothing changed",
              verdict: "wrong",
              why: "The card didn't. They did: hearts and eights usually stop, and this didn't stop.",
            },
            {
              id: "fold",
              label: "Fold",
              verdict: "best",
              why: "Two big bets from someone who sizes honestly is a queen or better.",
            },
          ],
          explain:
            "If you call with tens, this is the bill you're agreeing to look at. Know before the $22 goes in that you aren't paying it.",
        },
      ],
    },
    {
      id: "nut-draw-big",
      table: { spot: aceFiveBig },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["flush-draw", "fold-equity"],
          kind: "act",
          prompt: "The best flush draw, and a big bet: $22 into $27.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Nine hearts, an ace that's sometimes good, and $266 behind after you call.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "They like their hand, so let them keep it. You'll want it there when the heart comes.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "fine",
              why: "You're never in terrible shape. You're also pushing on someone who just said they aren't moving.",
            },
          ],
          explain:
            "Against $9 this is a raise: they fold a lot, and you have help when they don't. Against $22 most of what you'd fold out isn't there any more, so take the price and keep the queen in.",
        },
      ],
    },
    {
      id: "raise-arithmetic",
      table: { spot: jackTenSmall },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "folds",
          think: "predict",
          concepts: ["fold-equity", "break-even"],
          kind: "number",
          prompt:
            "They bet $9 and there's $36 in the middle. Suppose you raise to $60 with a hand that has no chance if called. How often must they fold?",
          hint: "What you risk, over what you risk plus what's there.",
          answer: 62,
          within: 3,
          unit: "%",
          explain:
            "$60 ÷ $96 is 62.5%, five times in eight. That's a lot to ask of anybody. It's why you raise hands that have a second way to win.",
        },
        {
          id: "do-it",
          think: "choose",
          concepts: ["gutshot", "fold-equity"],
          kind: "act",
          prompt: "You have [Jc Tc]: a gutshot, and a jack or ten that might be good. $9 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "At four to one, with four nines for the straight and maybe a pair? Come along.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "$9 to win $36 and whatever a nine is worth. Cheap enough to be first for.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.13,
              verdict: "best",
              why: "About half of what bets $9 lets go. When it doesn't, you still win about one time in three.",
            },
          ],
          explain:
            "It needed 62% with no help. A third of the time you win anyway, and that brings the folds you need down to about one in five. Small bets are where the thin raises live. Against somebody who won't fold an eight, call and look for a nine.",
        },
      ],
    },
    {
      id: "sort-ten-nine",
      table: { spot: fivesTenHigh },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "range",
          think: "choose",
          concepts: ["bet-sizing-tell", "check-raise"],
          kind: "sort",
          prompt:
            "New flop: [Ts 9s 4d]. They bet $38 into $47, and with this person bigger has meant better. If you held each of these?",
          buckets: [
            { id: "raise", label: "Raise" },
            { id: "call", label: "Call" },
            { id: "fold", label: "Fold" },
          ],
          items: [
            { id: "tens", label: "[Tc Td]", in: "raise", why: "Top set. Build it." },
            {
              id: "combo",
              label: "[8s 7s]",
              in: "raise",
              why: "Flush draw and open-ended. Happy to be called, happy not to be.",
            },
            {
              id: "aces",
              label: "[Ac Ah]",
              in: ["call", "raise"],
              why: "Call by default. Raise if they've paid off with one pair before.",
            },
            {
              id: "at",
              label: "[Ad Th]",
              in: ["call", "raise"],
              why: "Best ten there is. Call if you don't know them. Raise if you've seen a worse ten pay one.",
            },
            {
              id: "qj",
              label: "[Qh Jh]",
              in: "call",
              why: "Eight cards make the best straight there is. They aren't folding, so pay the price.",
            },
            {
              id: "fives",
              label: "[5h 5d]",
              in: "fold",
              why: "Beats their bluffs and nothing else, with two streets to go.",
            },
            {
              id: "aq",
              label: "[Ac Qd]",
              in: "fold",
              why: "Two overcards and no draw worth naming. It called the small ones.",
            },
          ],
          explain:
            "The very top and the very best draws raise. Solid pairs and ordinary draws call. The small pairs and the pretty ace-highs, which you'd play against a small bet, go.",
        },
      ],
    },
    {
      id: "one-size-reg",
      table: { spot: regStab },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-now",
          think: "read",
          concepts: ["bet-sizing-tell", "reg"],
          kind: "choice",
          prompt: "$15 into $47. What have you learned about their hand?",
          options: [
            {
              id: "little",
              label: "Next to nothing. They bet this flop with whatever they had",
              verdict: "best",
              why: "Same amount, any hand, by design.",
            },
            {
              id: "weak",
              label: "It's on the weak side, so raise light",
              verdict: "wrong",
              why: "You've seen that exact bet with a set.",
            },
            {
              id: "no-queen",
              label: "They don't have a queen, or they'd bet more",
              verdict: "wrong",
              why: "From the usual rec that's a fair guess. From this one it's a trap they set on purpose.",
            },
          ],
          explain:
            "No information in the size means you still have the range they called you with, minus nothing.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["thin-value", "check-raise"],
          kind: "act",
          prompt: "You have [Qd Jd], top pair, on a very dry board.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "They bet everything, and you have a queen.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Miles ahead of most of it. Let them bet the turn with the rest.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "King-high and the sevens fold, better queens don't. You'd be tidying up their range for them.",
            },
          ],
          explain:
            "Nothing on this board is about to hurt you, so there's no rush. Raising is for hands that want a big pot or need folds. Q-J wants neither: it wants this person to keep bluffing.",
        },
      ],
    },
    {
      id: "nines-crowd",
      table: { spot: ninesCrowd },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "who",
          think: "read",
          concepts: ["multiway"],
          kind: "choice",
          prompt:
            "The cutoff bet $25 into $39 and the button came along. What does that second $25 change?",
          options: [
            {
              id: "nothing",
              label:
                "Not much. Calls are weaker than bets, so it's still the cutoff's hand that counts",
              verdict: "wrong",
              why: "Weaker, maybe. It still has to lose to nines, and so does the other one.",
            },
            {
              id: "both",
              label: "Now there are two hands with something in them, and nines have to beat both",
              verdict: "best",
              why: "Either one being good is enough to sink you.",
            },
            {
              id: "price",
              label: "The price. It's better than three to one now, so I can come along too",
              verdict: "wrong",
              why: "Your price got better because your chances got worse. They tend to arrive together.",
            },
          ],
          explain:
            "The people with nothing have gone. What's left is a ten, a draw, a pair with a plan, twice over. Reading the one in the middle gets a lesson of its own in the next module.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["multiway", "showdown-value"],
          kind: "act",
          prompt: "Nines on [Ts 7s 5d]. $25 to call, $89 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Two hands to beat, no draw, first on the turn and the river.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "A good price for a hand that will be second best, or drawn out on, or both.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "Two people just told you they're staying.",
            },
          ],
          explain:
            "Heads-up against a small bet, nines are a comfortable call. Here there are two ranges, spades, eights and sixes everywhere, and you're the one who has to go first about it.",
        },
      ],
    },
    {
      id: "least-like-to-raise",
      tags: { level: 2 },
      questions: [
        {
          id: "which-stab",
          think: "predict",
          concepts: ["fold-equity", "stab"],
          kind: "choice",
          prompt:
            "You have a flush draw and you've checked. Which of these bets would you **least** like to raise?",
          options: [
            {
              id: "rec-small",
              label: "A rec's $15 into $47",
              verdict: "wrong",
              why: "That's the one you're waiting for.",
            },
            {
              id: "reg-third",
              label: "A reg's usual third of the pot",
              verdict: "wrong",
              why: "There's plenty of nothing in it, and regs can fold.",
            },
            {
              id: "station",
              label: "A station's $25, their first bet of the night",
              verdict: "best",
              why: "They don't bet and they don't fold. That's two reasons and you only needed one.",
            },
            {
              id: "maniac",
              label: "A maniac's $30, which is what they bet last hand too",
              verdict: "wrong",
              why: "They might play back, so it isn't free. But that range is mostly air.",
            },
          ],
          explain:
            "A raise with a draw is partly a bluff. It wants a range with a lot of weak hands in it and a person who puts them down.",
        },
      ],
    },
    {
      id: "aq-second-bet",
      table: { spot: aceQueenTurn },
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
          id: "flop-size",
          at: { street: "flop", acts: 2 },
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt:
            "They bet $15 into $47, and you're going to call with ace-queen. What does that call beat?",
          options: [
            {
              id: "nothing",
              label: "Nothing. It's a call to hit something",
              verdict: "wrong",
              why: "Ace-queen is ahead of a good share of small bets without any help.",
            },
            {
              id: "misses",
              label: "Their king-highs, draws and worse aces",
              verdict: "best",
              why: "And six outs against a small pair. For $15 that's plenty.",
            },
            {
              id: "nines",
              label: "Nines that were scared of overcards",
              verdict: "wrong",
              why: "A nine beats you. Scared, but in front.",
            },
          ],
          explain:
            "Good ace-high is a hand against a small bet. It has {showdown-value} and six cards to improve.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["showdown-value", "out-of-position"],
          kind: "act",
          prompt: "The [4h], you check, and now it's $60 into $77.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The size grew up. The $15 was a maybe; this is a nine or better most of the time.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The price needs 30%, and six outs is 13%. The rest would have to come from bluffs they rarely run.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "It has been known to work. Not on the one kind of turn this person only bets with a hand.",
            },
          ],
          explain:
            "The first call was right and so is the fold. You called because small was weak. Once that stops being true, ace-high is just ace-high.",
        },
      ],
    },
  ],
};

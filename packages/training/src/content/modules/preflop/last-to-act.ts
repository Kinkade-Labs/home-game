import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

export const drawInBlind: Spot = {
  id: "preflop.flush-draw-big-blind",
  hero: "BB",
  cards: "9h 8h",
  villains: { HJ: { type: "rec", notes: "Bets most flops after raising." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kh 7h 2c", acts: "BB check, HJ bet 15" },
  },
};

const drawOnButton = vary(drawInBlind, {
  id: "preflop.flush-draw-button",
  hero: "BTN",
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Kh 7h 2c", acts: "HJ bet 15" } },
});

const drawTheyStop = vary(drawInBlind, {
  id: "preflop.flush-draw-big-blind-quits",
  villains: {
    HJ: {
      tendencies: ["gives-up-turns"],
      notes: "Bets most flops after raising. Has checked every turn so far.",
    },
  },
});

/** The button's version of the hand, played on. */
const drawTurn = vary(drawOnButton, {
  id: "preflop.flush-draw-button-turn",
  line: {
    flop: { cards: "Kh 7h 2c", acts: "HJ bet 15, BTN call" },
    turn: { card: "4s", acts: "HJ check" },
  },
});
const drawRiver = vary(drawTurn, {
  id: "preflop.flush-draw-button-river",
  line: {
    turn: { card: "4s", acts: "HJ check, BTN check" },
    river: { card: "3h", acts: "HJ check" },
  },
});

const seats: Spot = {
  id: "preflop.seats-cutoff",
  hero: "CO",
  cards: "As Js",
  villains: {},
  line: { pre: "" },
};

const shortQueens: Spot = {
  id: "preflop.short-queens",
  stack: 100,
  hero: "SB",
  cards: "Qs Qd",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 12, SB raise 45, BB fold, BTN call",
    flop: { cards: "9c 5h 2d", acts: "" },
  },
};

const straddled: Spot = {
  id: "preflop.straddle-order",
  hero: "UTG",
  cards: "Kd Td",
  villains: { CO: { type: "reg" } },
  line: { pre: "UTG straddle, CO raise 16" },
};

const tensInFront: Spot = {
  id: "preflop.tens-on-queen-high",
  stack: 300,
  hero: "BB",
  cards: "Tc Td",
  villains: { BTN: { type: "reg" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 8h 4c", acts: "BB check, BTN bet 12" },
  },
};
const tensBehind = vary(tensInFront, {
  id: "preflop.tens-on-queen-high-button",
  hero: "BTN",
  villains: { BTN: undefined, CO: { type: "reg" } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Qs 8h 4c", acts: "CO bet 12" },
  },
});

const clubsOnButton: Spot = {
  id: "preflop.ace-five-clubs-button",
  hero: "BTN",
  cards: "Ac 5c",
  villains: { CO: { type: "rec", notes: "Bets flops, then goes quiet." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kc 8c 3d", acts: "CO bet 12" },
  },
};

const middleSeat: Spot = {
  id: "preflop.big-blind-in-the-middle",
  hero: "BB",
  cards: "Kh Jh",
  villains: { BTN: { type: "rec" }, SB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, SB call, BB call",
    flop: { cards: "Jd 8s 5s", acts: "SB check" },
  },
};

export const LAST_TO_ACT: Lesson = {
  id: "preflop.last-to-act",
  title: "What the button buys",
  asks: "Why does everyone want that seat?",
  summary: "Acting last buys you cards, information and cheap endings. Here's roughly how much.",
  teaches: ["position", "in-position", "out-of-position", "realize-equity"],
  steps: [
    {
      id: "same-fifteen",
      title: "What does $15 get you?",
      table: { spot: drawInBlind },
      blocks: [
        {
          kind: "text",
          text: "You called $10 from the big blind with [9h 8h] and flopped a flush draw. The hijack bets $15. You're calling, so skip that part and look at what you're buying.\n\nThere are two cards still to come. You'd like to see both.",
        },
        {
          kind: "question",
          question: {
            id: "cards-bought",
            think: "predict",
            concepts: ["out-of-position", "realize-equity"],
            kind: "choice",
            prompt: "You call the $15. How many more cards does that usually pay for?",
            options: [
              {
                id: "two",
                label: "Two. The turn and the river are both still to come",
                verdict: "wrong",
                why: "They're coming, but there's a round of betting between them, and he acts after you do.",
              },
              {
                id: "one",
                label: "One. The river costs extra",
                verdict: "best",
                why: "You see the turn, you check, and he gets to name another price.",
              },
              {
                id: "two-if-check",
                label: "Two, as long as I check the turn",
                verdict: "wrong",
                why: "Your check only asks for a {free-card}. He decides whether you get it, and he raised, so he'll often say no.",
              },
            ],
            explain:
              "From the big blind you act first on the turn. You can check, and then he bets again or he doesn't. So plan on one card for this $15, and count the second as a present.",
          },
        },
      ],
    },
    {
      id: "the-gap",
      title: "The same call from the button",
      table: { spot: drawOnButton },
      blocks: [
        {
          kind: "text",
          text: "Same nine-eight, same flop, same $15. You're on the button now.\n\nIn the big blind you checked the turn, and your check told him it was safe to bet. This time *he* has to go first, and he doesn't know what you'll do. So he checks more: the ace-queen that missed, the small pair that got shy, even some kings. When he checks, you check behind, and the river arrives for nothing.",
        },
        {
          kind: "math",
          title: "What the second card is worth",
          lines: [
            { say: "Nine hearts, one card to come", sum: "9 / 47", is: 19, unit: "%" },
            {
              say: "Nine hearts, both cards to come",
              sum: "1 - (38 / 47) * (37 / 46)",
              is: 35,
              unit: "%",
            },
            { say: "What the call needs", sum: "15 / (38 + 15)", is: 28, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Look where the price sits. One card isn't enough for it on its own, and two are plenty. From the big blind the call has to be rescued by money you win *after* the heart comes. From the button it's often good before that.\n\nThat's {realize-equity|realizing your equity}: 35% is only yours if you get to see the cards.",
        },
      ],
    },
    {
      id: "who-is-behind-you",
      title: "Who goes before you?",
      table: { spot: seats },
      blocks: [
        {
          kind: "text",
          text: "{in-position|In position} means you act after them on the flop, the turn and the river. {out-of-position|Out of position} means before. It's about you and one other person, so in the same hand you can have it on two people and not on a third.",
        },
        {
          kind: "question",
          question: {
            id: "order-sort",
            think: "read",
            concepts: ["position", "blinds"],
            kind: "sort",
            prompt:
              "You raise from the cutoff. Suppose each of these people called you. Who has to act before you on the flop?",
            buckets: [
              { id: "before", label: "Before you" },
              { id: "after", label: "After you" },
            ],
            items: [
              { id: "utg", label: "Under the gun", in: "before" },
              { id: "hj", label: "The hijack", in: "before" },
              {
                id: "sb",
                label: "The small blind",
                in: "before",
                why: "Acts near the end before the flop, then first on all three streets after it.",
              },
              {
                id: "bb",
                label: "The big blind",
                in: "before",
                why: "Last word before the flop, then second to speak for the rest of the hand.",
              },
              { id: "btn", label: "The button", in: "after" },
            ],
            explain:
              "Only the button. From the cutoff you have position on four people out of five, which is why it's the second-best seat. The blinds are the ones that fool people: they go last once, then first three times.",
          },
        },
      ],
    },
    {
      id: "what-else",
      title: "You see their move first",
      table: { spot: tensBehind },
      blocks: [
        {
          kind: "text",
          text: "Free cards are the easy part to count. The rest is information. Say you call here with tens and he checks the turn. Now you know something he doesn't know about you, and you can use it any way you like.",
        },
        {
          kind: "compare",
          head: ["You'd like to…", "Acting last", "Acting first"],
          rows: [
            ["Bluff", "Wait until they check", "Guess"],
            ["Get to showdown", "Check, and you're there", "Check, and hope"],
            ["Bet a decent pair", "They've already looked weak", "They might have anything"],
            ["Stop the pot growing", "Your check ends it", "Your check starts something"],
          ],
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I raised, so I have the lead”",
          text: "Raising gets you the last word on *this* street. It doesn't move your chair. Re-raise from the small blind and you still speak first on the flop, the turn and the river. Position belongs to the seat, and nothing you do with chips changes it, except getting the people behind you to fold.",
        },
      ],
    },
    {
      id: "when-it-stops",
      title: "When it stops mattering",
      table: { spot: shortQueens },
      blocks: [
        {
          kind: "text",
          text: "You started with $100. You re-raised queens to $45 from the small blind and the button called. $92 in the middle, $55 left.",
        },
        {
          kind: "question",
          question: {
            id: "short-cost",
            think: "predict",
            concepts: ["position", "spr"],
            kind: "choice",
            prompt: "How much does acting first hurt you here?",
            options: [
              {
                id: "lots",
                label: "A lot. Big pairs hate playing from the small blind",
                verdict: "wrong",
                why: "They hate it with $500 behind, when he can call twice and then make life awkward. With $55 he can't.",
              },
              {
                id: "same",
                label: "The same as usual. Position is position",
                verdict: "wrong",
                why: "The cost comes from decisions you have to make blind. Take the decisions away and there's nothing to charge you for.",
              },
              {
                id: "hardly",
                label: "Hardly at all. There's one bet left and it's going in",
                verdict: "best",
                why: "Shove, or check and call. Either way there's no turn decision to be bad at.",
              },
            ],
            explain:
              "You pay for a bad seat once per decision. So it costs most when stacks are deep and three streets are left, and next to nothing when one bet finishes the hand. Remember that when you're in the blinds with a big hand: a bigger re-raise is also a shorter hand.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Paid per decision",
          text: "Deep stacks and three streets to go: position is worth a lot. One bet left: almost nothing.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Move the chair",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "nine-eight",
            title: "Nine-eight of hearts on K-7-2",
            start: {
              table: { spot: drawInBlind },
              question: {
                id: "blind-move",
                think: "choose",
                concepts: ["out-of-position", "implied-odds"],
                kind: "act",
                prompt: "Big blind. $36 in the middle, $15 to call, $175 behind that.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You need to win about $27 more when the heart comes, and he has $175 left. That's not much to ask.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "One card for $15, and enough behind to make up the difference when it's a heart.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 50,
                    verdict: "fine",
                    why: "Fine if he folds to raises. He might have a king, though, and he likes his kings.",
                  },
                ],
                explain:
                  "The price wants 29%, one card gives you 19%, and later money covers the gap. A call, but notice it needed help.",
              },
            },
            twists: [
              {
                id: "button",
                changes: "position",
                from: "start",
                say: "Same cards, same flop, same $15. You called on the **button** instead.",
                table: { spot: drawOnButton },
                question: {
                  id: "button-why",
                  think: "predict",
                  concepts: ["in-position", "realize-equity"],
                  kind: "choice",
                  prompt: "You call again. What's better about it?",
                  options: [
                    {
                      id: "second-card",
                      label: "When he checks the turn, I can see the river free",
                      verdict: "best",
                      why: "That's most of the difference: closer to 35% than 19%, and no extra bill.",
                    },
                    {
                      id: "odds",
                      label: "I'm getting a much better price on the call",
                      verdict: "wrong",
                      why: "28% instead of 29%, because the big blind's $2 is in there. You'd never feel it.",
                    },
                    {
                      id: "folds",
                      label: "He's more likely to fold when I hit",
                      verdict: "wrong",
                      why: "You'd rather he didn't. And his hand doesn't know where you're sitting.",
                    },
                  ],
                  explain:
                    "The call was right in both chairs. In this one it needs less luck and less later money, and you can also bet when he checks.",
                },
                shift:
                  "The play stayed the same and so did your outs. What moved is how many cards the $15 buys.",
              },
              {
                id: "he-stops",
                changes: "player",
                from: "start",
                say: "Back to the big blind. This hijack bets the flop, and you've watched him check every single turn.",
                table: { spot: drawTheyStop },
                question: {
                  id: "quits",
                  think: "predict",
                  concepts: ["out-of-position", "realize-equity"],
                  kind: "choice",
                  prompt: "What does your $15 buy now?",
                  options: [
                    {
                      id: "still-one",
                      label: "Still just the turn, because I act first",
                      verdict: "wrong",
                      why: "Acting first costs you when he bets. He doesn't.",
                    },
                    {
                      id: "often-two",
                      label: "Often both cards, bad seat and all",
                      verdict: "best",
                      why: "He's doing the button's work for you. When he does bet a turn, believe him.",
                    },
                    {
                      id: "none",
                      label: "Nothing extra. A draw's a draw",
                      verdict: "wrong",
                      why: "A draw that sees two cards is worth nearly twice one that sees one.",
                    },
                  ],
                  explain:
                    "The seat's cost is really the cost of *their* bet. Someone who stops betting refunds it. So a bad seat against a shy player isn't as bad as it looks, and against somebody who bets all three streets it's worse.",
                },
                shift:
                  "The seat didn't move and your cards didn't either. The person in the good seat stopped using it.",
              },
            ],
            lesson:
              "Position is worth what they'd charge you without it. Ask who's going to bet the turn, and you'll know what your chair costs.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you call a flop bet, ask how many cards it buys. Last to act, often two. First to act, usually one.",
    "Raising doesn't get you position. Only the seat does.",
    "The bill comes once per decision, so it's biggest deep and early, and tiny when one bet ends it.",
  ],
  drills: [
    {
      id: "blind-order",
      table: { spot: middleSeat },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "who-is-last",
          think: "read",
          concepts: ["position"],
          kind: "choice",
          prompt: "Three of you see the flop. Who gets to act with the most information?",
          options: [
            {
              id: "me",
              label: "You. You had the last word before the flop",
              verdict: "wrong",
              why: "That was your one turn at being last. Now you're stuck in the middle.",
            },
            {
              id: "sb",
              label: "The small blind, because everyone has to react to them",
              verdict: "wrong",
              why: "Everyone reacts knowing what they did. They act knowing nothing.",
            },
            {
              id: "btn",
              label: "The button",
              verdict: "best",
              why: "Sees what you and the small blind do before deciding, on all three streets.",
            },
          ],
          explain:
            "Small blind first, then you, then the button. You've got position on one of them and not on the other, and it's the button's bet you have to worry about.",
        },
      ],
    },
    {
      id: "straddle-order",
      table: { spot: straddled },
      tags: { level: 1, players: ["reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "after-the-flop",
          think: "read",
          concepts: ["straddle", "out-of-position"],
          kind: "choice",
          prompt:
            "You straddled to $4, so you got the last word before the flop. The cutoff made it $16, everybody else folded, and you call. Who acts first on the flop?",
          options: [
            {
              id: "cutoff",
              label: "The cutoff, who raised",
              verdict: "wrong",
              why: "The raiser doesn't start. The first live seat left of the button does.",
            },
            {
              id: "me",
              label: "You do",
              verdict: "best",
              why: "The straddle bought one late decision. The other three are in the wrong order.",
            },
            {
              id: "whoever",
              label: "Whoever put in the last raise",
              verdict: "wrong",
              why: "That's how it feels, because people check to the raiser. The checking is a habit, not the rule.",
            },
          ],
          explain:
            "A straddle moves you to the back for one round. After that you're under the gun again, out of position to everyone except the blinds.",
        },
      ],
    },
    {
      id: "ace-high-draw-cards",
      table: { spot: clubsOnButton },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "both-cards",
          think: "predict",
          concepts: ["realize-equity", "out"],
          kind: "number",
          prompt:
            "The cutoff bets $12. Say the turn gets checked through. How often do you make your flush by the river?",
          hint: "Nine clubs, two cards. The four-times rule is close enough.",
          answer: 35,
          within: 3,
          unit: "%",
          explain:
            "Nine outs twice is about 35%. That's the number to use when you'll see both cards, and against somebody who goes quiet on turns, from the button, you often will.",
        },
        {
          id: "same-from-the-front",
          think: "predict",
          concepts: ["out-of-position", "realize-equity"],
          kind: "number",
          prompt:
            "Now you're in the big blind against somebody who bets every turn. What's your chance on the one card this call buys?",
          answer: 19,
          within: 2,
          unit: "%",
          explain:
            "Nine clubs in 47 unseen cards, 19%. Same draw. The chair and the person behind it took nearly half.",
        },
      ],
    },
    {
      id: "harder-from-the-front",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-decisions",
          think: "predict",
          concepts: ["position", "out-of-position"],
          kind: "sort",
          prompt: "You move from the button to the small blind. Which of these get harder?",
          buckets: [
            { id: "harder", label: "Harder" },
            { id: "same", label: "About the same" },
          ],
          items: [
            { id: "thin-bet", label: "Betting second pair on the river", in: "harder" },
            {
              id: "free",
              label: "Seeing the river with a draw without paying",
              in: "harder",
            },
            {
              id: "all-in-call",
              label: "Calling an all-in on the flop",
              in: "same",
              why: "Nobody has another decision after this one.",
            },
            { id: "bluff", label: "Picking a river to bluff", in: "harder" },
            {
              id: "last-forty",
              label: "Shoving $40 into $120 with an overpair",
              in: "same",
              why: "One bet, no more poker. Any chair will do.",
            },
            {
              id: "small-pot",
              label: "Keeping the pot small with one pair",
              in: "harder",
              why: "Your check doesn't end the street, so the size of the pot is up to them.",
            },
          ],
          explain:
            "The harder ones all have a decision left after yours. The other two finish the hand.",
        },
      ],
    },
    {
      id: "tens-first",
      table: { spot: tensInFront },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "tens",
        title: "Tens on queen-high",
        start: {
          table: { spot: tensInFront },
          question: {
            id: "tens-front",
            think: "choose",
            concepts: ["out-of-position", "showdown-value"],
            kind: "act",
            prompt: "Big blind, a reg on the button. $12 into $21.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Regs bet this flop with plenty of ace-high, and tens beat all of it.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Good enough for one bet. You just don't know what the next two will cost.",
              },
              {
                id: "raise",
                act: "raise",
                to: 42,
                verdict: "wrong",
                why: "Ace-high folds, queens call. You've turned a decent hand into a bluff.",
              },
            ],
            explain:
              "One call is easy. The trouble starts on the turn: you check, they can bet $35, and you're guessing.",
          },
        },
        twists: [
          {
            id: "behind",
            changes: "position",
            from: "start",
            say: "Now you're on the button with the tens, and the reg bet from the cutoff.",
            table: { spot: tensBehind },
            question: {
              id: "tens-behind",
              think: "predict",
              concepts: ["in-position", "showdown-value"],
              kind: "choice",
              prompt:
                "You call. The turn's a [2d] and the reg checks. What can you do now that you couldn't before?",
              options: [
                {
                  id: "sure",
                  label: "Be sure the tens are good",
                  verdict: "wrong",
                  why: "Likelier, not sure. Regs check some queens too.",
                },
                {
                  id: "bigger",
                  label: "Bet big, to find out where you are",
                  verdict: "wrong",
                  why: "You already found out for free: they checked. A big bet only gets called by queens.",
                },
                {
                  id: "end-it",
                  label: "Check, and see the river for nothing",
                  verdict: "best",
                  why: "One street closer to showdown, and nobody got to charge you for it.",
                },
              ],
              explain:
                "Medium pairs want a cheap showdown, and the last seat is where those are sold. A small bet can be fine as well. The point is that you're choosing.",
            },
            shift:
              "Your hand, their hand and the flop bet are the same. The turn went from their choice to yours, and a medium pair cares about that more than any other hand does.",
          },
        ],
        lesson:
          "Big hands and bad hands survive a bad seat. It's the ones in the middle that suffer.",
      },
    },
    {
      id: "short-stack-seat",
      table: { spot: shortQueens },
      tags: {
        level: 1,
        street: "flop",
        position: "out",
        pot: "3bet",
        multiway: false,
        depth: "short",
      },
      questions: [
        {
          id: "get-it-in",
          think: "choose",
          concepts: ["position", "commitment"],
          kind: "act",
          prompt: "$92 in the middle, $55 behind, you're first.",
          options: [
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "It works. It also leaves $25 behind, which is an awkward amount to ask anybody about later.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "$55 into $92 gets called by nines, eights, ace-nine and the odd ace-king that can't let go.",
            },
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Good against someone who'll bet it for you. A rec who checks behind with ace-king gets a free look at six cards you don't like.",
            },
          ],
          explain:
            "With one bet left, being first is only a question of who says “all in”. If they'd rather call than bet, that's you.",
        },
      ],
    },
    {
      id: "maniac-chair",
      tags: { level: 2 },
      questions: [
        {
          id: "which-chair",
          think: "goal",
          concepts: ["position", "maniac"],
          kind: "choice",
          prompt: "Two chairs are free, one on each side of a {maniac}. Which one do you take?",
          options: [
            {
              id: "right",
              label: "The one on the maniac's right",
              verdict: "wrong",
              why: "You raise to $10, it's $45 before the chips stop moving, and you go first on the flop. All night.",
            },
            {
              id: "left",
              label: "The one on the maniac's left",
              verdict: "best",
              why: "They act, then you act. You see the raise before you've put a dollar in.",
            },
            {
              id: "either",
              label: "Either. The button moves, so it evens out",
              verdict: "wrong",
              why: "The button moves and the order of the chairs doesn't. The person on your right acts before you in nearly all the hands you play together.",
            },
          ],
          explain:
            "Money goes round the table to the left, more or less, because the person on your left has position on you most of the time. So sit with the wild ones on your right, where you can watch them first.",
        },
      ],
    },
    {
      id: "draw-from-the-button",
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "nine-eight-all-the-way",
        title: "The draw, played to the end",
        start: {
          table: { spot: drawOnButton },
          question: {
            id: "flop-call",
            think: "choose",
            concepts: ["in-position", "pot-odds"],
            kind: "act",
            prompt: "On the button, facing $15.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "28% needed, up to 35% available, and you act last.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Cheap, and the seat does the rest.",
              },
              {
                id: "raise",
                act: "raise",
                to: 50,
                verdict: "fine",
                why: "It can win now. It also hands a player who likes to go quiet a reason to wake up.",
              },
            ],
            explain: "Call, and see what they do with the turn.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "You call. The turn is the [4s] and he checks.",
            table: { spot: drawTurn },
            question: {
              id: "turn-options",
              think: "goal",
              concepts: ["free-card", "semi-bluff"],
              kind: "pick",
              prompt: "$53 in the middle. Which of these does your seat give you here?",
              options: [
                { id: "free", label: "The river for free, if I check", right: true },
                {
                  id: "bet",
                  label: "A bet into someone who's just shown they don't love their hand",
                  right: true,
                },
                {
                  id: "sure",
                  label: "Proof that he hasn't got a king",
                  right: false,
                  why: "He checks some kings. Weaker on average isn't the same as weak.",
                },
                {
                  id: "price",
                  label: "A better chance of hitting on the river",
                  right: false,
                  why: "Still nine hearts, 46 cards. The seat changes the bill, not the deck.",
                },
              ],
              explain:
                "Both are good, and that's the seat for you: a choice of two nice things. Bet if he folds a lot, take the card if he doesn't. We'll check this time.",
            },
            shift:
              "Nothing about your hand improved. He told you something and it cost you nothing to hear it.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "Check, check. The river is the [3h] and he checks again.",
            table: { spot: drawRiver },
            question: {
              id: "river-bet",
              think: "choose",
              concepts: ["value-bet", "in-position"],
              kind: "act",
              prompt: "You made it. $53 in the middle, $175 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "You saw this card for free. Don't give the money back.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "Called by any pair. So is more.",
                },
                {
                  id: "good",
                  act: "bet",
                  size: 0.65,
                  verdict: "best",
                  why: "Kings, sevens and eights call and wonder. You checked the turn, so a flush isn't the first thing they think of.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$175 into $53 tells everyone about the third heart. The kings fold and the ace-high flush says thanks.",
                },
              ],
              explain:
                "A rec who checked twice has a pair or nothing. Charge the pair something it'll pay.",
            },
            shift:
              "The goal flipped from seeing cards to getting paid. The free turn card helped with both: it was cheap, and it hid your hand.",
          },
        ],
        lesson:
          "$15 on the flop bought two cards and a disguise. From the big blind, the turn would probably have cost you another $35.",
      },
    },
  ],
};

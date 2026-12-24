import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { comboDrawDeep, comboDrawHome, comboDrawTurn, ninesTurn, tag } from "./spots";

const sevensPlan: Spot = {
  id: "bet-sizing.77-three-streets",
  stack: 300,
  hero: "BTN",
  cards: "7d 7c",
  villains: { BB: { type: "rec", notes: "Doesn't fold a jack before the river. Seldom then." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 7h 4s", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 55, BB call" },
    river: { card: "9d", acts: "BB check" },
  },
};

const shortDraw: Spot = {
  id: "bet-sizing.a5-short-turn",
  stack: 140,
  hero: "BB",
  cards: "Ah 5h",
  villains: { CO: { type: "reg", notes: "Bets most flops. Gives up on turns when raised." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 2c", acts: "BB check, CO bet 12, BB raise 35, CO call" },
    turn: { card: "3d", acts: "" },
  },
};

const ninesAwkward: Spot = {
  id: "bet-sizing.99-awkward-river",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "9d 9h",
  villains: { CO: { type: "rec", notes: "Calls normal bets with a queen. Hates enormous ones." } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Qs 9s 3c", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "8h", acts: "CO check, BTN bet 80, CO call" },
    river: { card: "2d", acts: "CO check" },
  },
};

const topTwo: Spot = {
  id: "bet-sizing.ak-top-two-turn",
  stack: 300,
  hero: "CO",
  cards: "Ad Kd",
  villains: { BTN: { type: "rec", notes: "Any ace, any king, to the end." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ah Kc 6s", acts: "CO bet 20, BTN call" },
    turn: { card: "4h", acts: "" },
  },
};
const topTwoBluff = vary(topTwo, {
  id: "bet-sizing.jt-gutshot-turn",
  cards: "Jd Td",
});

/** The first bet of three, at three depths. */
const aceKingFlop: Spot = {
  id: "bet-sizing.ak-first-of-three",
  stack: 300,
  hero: "BTN",
  cards: "Ah Kd",
  villains: {
    BB: {
      type: "rec",
      notes: "Pays all night with any ace. Small pairs call $20 on a flop and let go of $30.",
    },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Ac 8d 3s", acts: "BB check" } },
};
const aceKingShort = vary(aceKingFlop, { id: "bet-sizing.ak-first-of-three-120", stack: 120 });
const aceKingDeep = vary(aceKingFlop, { id: "bet-sizing.ak-first-of-three-500", stack: 500 });

export const leaveRoom: Lesson = {
  id: "bet-sizing.leave-room",
  title: "Size it for the next street",
  asks: "What does this bet leave me on the river?",
  summary: "Choose the last bet first. Then make this one so that it fits.",
  teaches: ["spr", "geometric"],
  steps: [
    {
      id: "what-is-left",
      title: "Do the subtraction",
      table: { spot: comboDrawTurn },
      blocks: [
        {
          kind: "text",
          text: "You checked the flop, they bet, and you raised with a flush draw and an {open-ender}. Never mind why yet; that's a later module. They called, and the [3d] is nothing. $367 in the middle, $620 behind, your turn.\n\nYou haven't got a pair, so you'd be happy with a fold. $150 looks like a sensible bet. Before you make it, look one street on.",
        },
        {
          kind: "question",
          question: {
            id: "after-one-fifty",
            kind: "number",
            think: "predict",
            concepts: ["spr"],
            prompt: "You bet $150 and they call. How many dollars are in the middle on the river?",
            hint: "Your bet and theirs.",
            answer: 667,
            within: 10,
            unit: "$",
            explain:
              "367 + 150 + 150 = $667, and you've got $470 behind. So the most you can say on the river is 70% of the pot. A jack that called $160 on the flop and $150 on the turn is calling that, with a sigh.",
          },
        },
        {
          kind: "tool",
          tool: "spr",
          title: "The river you'd be building",
          preset: { stack: 470, pot: 667, streets: 1 },
        },
      ],
    },
    {
      id: "which-leftover",
      title: "What do you want left over?",
      table: { spot: comboDrawTurn },
      blocks: [
        {
          kind: "text",
          text: "This is the bit people skip. They pick a turn bet for the turn, get to the river, and find out what they've got to work with. Turn it around. Decide what kind of river bet you'd like, and size the turn so that it's there waiting.",
        },
        {
          kind: "question",
          question: {
            id: "scary-or-easy",
            kind: "sort",
            think: "goal",
            concepts: ["spr", "bluff", "value-bet"],
            prompt: "For each hand, what do you want your river bet to feel like to them?",
            buckets: [
              { id: "scary", label: "Frightening: the pot or more" },
              { id: "easy", label: "Easy to call: the pot or less" },
            ],
            items: [
              { id: "missed", label: "A draw that will usually miss", in: "scary" },
              { id: "set", label: "A set, against one pair", in: "easy" },
              { id: "two-pair", label: "Top two pair, against a rec who likes aces", in: "easy" },
              { id: "bluff", label: "A bluff at someone capped at one pair", in: "scary" },
              {
                id: "nuts-station",
                label: "The nuts, against a station",
                in: ["easy", "scary"],
                why: "They don't get frightened, so it doesn't matter. Just get it all in.",
              },
            ],
            explain:
              "With a big hand, make the last bet one they shrug at. With a draw, keep something back that they can't shrug at.\n\nThe leftover is what counts, compared with the pot it'll be bet into. That's just {spr} for the river.",
          },
        },
      ],
    },
    {
      id: "no-room",
      title: "Not enough left? Then now",
      table: { spot: comboDrawTurn },
      blocks: [
        {
          kind: "question",
          question: {
            id: "use-it-now",
            kind: "act",
            think: "choose",
            concepts: ["semi-bluff", "fold-equity", "spr"],
            prompt: "$367 in the middle, $620 behind. This rec calls a raise with a jack.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You might get a {free-card}. You might also face a bet, with your one frightening bet unused.",
              },
              {
                id: "one-fifty",
                act: "bet",
                size: 0.41,
                verdict: "wrong",
                why: "Nobody folds now, and $470 into $667 folds nobody later.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "$620 into $367 is the only scary bet you've got. Use it while you still have fifteen outs.",
              },
            ],
            explain:
              "There's one good bluff in this stack, not two. If you split it you get a small bet and a medium one, and jacks call both. All at once, it's a real question, and you've still got a card to come when they say yes.",
          },
        },
        {
          kind: "math",
          title: "What the shove costs when it's called",
          lines: [
            { say: "The pot, all in", sum: "367 + 620 + 620", is: 1607, unit: "$" },
            {
              say: "Your share: about 36% against jacks, sets and better draws",
              sum: "0.36 * 1607",
              is: 579,
              unit: "$",
            },
            { say: "So a call costs you", sum: "620 - 579", is: 41, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Forty-one dollars, on average, when it goes wrong, against $367 when it goes right. One fold in ten and you're better off than if you'd given up.\n\nGiving up isn't the other choice, though. Checking is. If they always checked behind, you'd see the river free and win about a third of the time, and then the shove needs nearly four folds in ten to beat that. If they bet half the time you check, it needs about one in four.\n\nSo the outs make it cheap, and the folds make it good. You've seen this person call a raise and then fold to the shove, which is exactly the thing you need. If you'd never seen them let a pair go, you'd check.",
        },
      ],
    },
    {
      id: "at-our-table",
      title: "The same hand on a Friday",
      table: { spot: comboDrawHome },
      blocks: [
        {
          kind: "text",
          text: "Most nights nobody has $800. Here it is at $1/$2 with $200 each: you raise, they call, they bet $10, you make it $60, they call. Look what one raise did. $143 in the middle and $130 behind.",
        },
        {
          kind: "question",
          question: {
            id: "home-turn",
            kind: "act",
            think: "choose",
            concepts: ["semi-bluff", "spr", "commitment"],
            prompt: "Same draw, same blank [3d]. You're first.",
            hint: "Bet $60, get called: what's left, and what's it going into?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They put the $130 in, and now you're the one calling with nothing yet, and nobody can fold but you.",
              },
              {
                id: "sixty",
                act: "bet",
                size: 0.42,
                verdict: "wrong",
                why: "Leaves $70 for a pot of $263. Nobody folds a jack to that, and you wouldn't either.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "There's one bet left in the stack. Make it while they can still fold and you can still hit.",
              },
            ],
            explain:
              "And it isn't even brave. Called by jacks, sets and better draws you win about 36% of a $403 pot, which is $145 back for your $130. When they fold you get the $143 instead. A free river would be worth about $50 to you, so a fold or so in four makes this better than checking, even if they'd never bet.\n\nSo at our stacks this whole lesson gets short: after a raise on the flop, count what's left. It's usually one bet, and the turn is where it goes.",
          },
        },
      ],
    },
    {
      id: "with-room",
      title: "Same hand, $1,400",
      table: { spot: comboDrawDeep },
      blocks: [
        {
          kind: "text",
          text: "Everything's the same up to here, but you both started with $1,400. So there's $367 out there and $1,220 behind. Shoving is more than three times the pot. You don't have to do it all today.",
        },
        {
          kind: "question",
          question: {
            id: "deep-turn",
            kind: "act",
            think: "choose",
            concepts: ["spr", "semi-bluff"],
            prompt: "What now?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Reasonable, and right against someone you haven't seen fold. You've got no pair and a free river's worth having.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "They call $185 with their jack. Then there's over $1,000 behind for a pot of $737.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.4,
                verdict: "wrong",
                why: "If they call, $705 into $1,397 is another easy one. You've spent the leverage.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "It works as often as $620 did, and you've put $600 more at risk.",
              },
            ],
            explain:
              "Small now, huge later. The turn bet isn't trying to fold a jack. It wants the jack's $185, and then $1,035 on the river to ask for it back.\n\nThe chips fitting is one question. Whether to fire them is another. $1,035 into $737 has to work 58% of the time, and more than that once you count the $185. You've seen this person fold a pair to a shove once. That's enough to keep the river open. Before the $1,035 goes in, I'd want to have seen it again.",
          },
        },
        {
          kind: "compare",
          head: ["", "$800 stacks", "$1,400 stacks"],
          rows: [
            ["Turn bet", "$150", "$185"],
            ["River pot", "$667", "$737"],
            ["Left behind", "$470", "$1,035"],
            ["That's", "70% of it", "1.4 times it"],
            ["To a jack", "“Fine.”", "“Oh no.”"],
          ],
          note: "Nearly the same turn bet. The stack decides whether there's a river bet behind it.",
        },
        {
          kind: "text",
          text: "Call, call, fold is the most profitable thing a person can do against a bluff. You collect two streets of their money and then the pot. It only works if they *can* fold at the end, so save this for people you've seen do it.\n\nAnd pick your stop cards now. A jack on the river gives their jacks three of a kind, and those don't fold. An ace helps ace-jack. A queen gives you a pair that might win by checking. On those, keep the $1,035.",
        },
      ],
    },
    {
      id: "for-value",
      title: "Now you want the call",
      table: { spot: ninesTurn },
      blocks: [
        {
          kind: "text",
          text: "Back to $800, and you've got [9c 9d]. A set, on the same turn. You want the same jack to put in the same $620, and *like* it.",
        },
        {
          kind: "question",
          question: {
            id: "set-turn",
            kind: "size",
            think: "choose",
            concepts: ["spr", "value-target", "geometric"],
            prompt: "$367 in the middle, $620 behind. Bet so that the river's easy to call.",
            from: 0.1,
            to: 1.6,
            bands: [
              {
                upTo: 0.3,
                verdict: "wrong",
                why: "Leaves a river bet bigger than the pot. That's what we wanted with a bluff. And the spades got in cheap.",
              },
              {
                upTo: 0.8,
                verdict: "best",
                why: "Around $200 leaves $420 into $767. Half the pot, last street, one jack: call.",
              },
              {
                upTo: 1.1,
                verdict: "fine",
                why: "Good. It charges the spades harder and leaves a tiny last bet.",
              },
              {
                upTo: 1.6,
                verdict: "fine",
                why: "Nearly the lot at once. Spades pay it. Some jacks find the fold they'd never have found for $420.",
              },
            ],
            explain:
              "Two medium bets get in the same money as one enormous one, and each is easier to say yes to. Betting the same *share* on each street does this on its own: it's called {geometric|geometric sizing}, it's what solvers do with a monster, and it's a very good place to start.",
          },
        },
        {
          kind: "math",
          title: "Two equal steps to all in",
          lines: [
            { say: "Turn: 55% of the pot", sum: "0.55 * 367", is: 202, unit: "$" },
            { say: "River pot", sum: "367 + 202 + 202", is: 771, unit: "$" },
            { say: "What's left", sum: "620 - 202", is: 418, unit: "$" },
            { say: "As a share of it", sum: "418 / 771", is: 54, unit: "%" },
          ],
        },
      ],
    },
    {
      id: "about-right",
      title: "“About right” isn't",
      table: { spot: ninesAwkward },
      blocks: [
        {
          kind: "text",
          text: "Here's what it looks like when nobody does the subtraction. Middle set, in a re-raised pot. $50 on the flop, to keep them in. $80 on the turn, to keep them in. They're in! And there's $407 in the middle with $800 behind.",
        },
        {
          kind: "question",
          question: {
            id: "which-street-broke-it",
            kind: "choice",
            think: "choose",
            concepts: ["spr", "value-target"],
            prompt:
              "They call normal bets with a queen and hate enormous ones. Where did the money go missing?",
            options: [
              {
                id: "flop",
                label: "The flop: $50 was too small",
                verdict: "fine",
                why: "A bit more wouldn't have hurt, but $50 into $147 did its job, and there were two streets to fix it.",
              },
              {
                id: "turn",
                label: "The turn: $80 should have been $215 or so",
                verdict: "best",
                why: "$215 makes a pot of $677 with $665 behind. Now all of it is a pot-sized bet, not twice the pot.",
              },
              {
                id: "river",
                label: "Nowhere yet: shove the river",
                verdict: "wrong",
                why: "Twice the pot, at someone who hates enormous bets. That's how you win $407 with a set.",
              },
            ],
            explain:
              "It's too late by the river. You'll bet $300, get called, and take $500 home with you that could have been in the middle.\n\nFunny thing: with king-ten this same line was fine, since it left plenty of room for a $600 bluff into $407. $80 isn't a good or a bad turn bet. It's a good one for a bluff.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Finding out on the river",
          text: "$300 behind and $700 in the pot with a busted draw. $900 behind and $250 in the pot with a set. Both of those were decided a street ago by somebody who wasn't counting. It's one addition and one subtraction. Take the five seconds.",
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
            id: "turn",
            title: "The turn after your raise",
            start: {
              table: { spot: comboDrawTurn },
              question: {
                id: "start",
                kind: "choice",
                think: "predict",
                concepts: ["spr"],
                prompt:
                  "$367 out there, $620 behind, [Qs Ts]. How many scary bets are in your stack?",
                options: [
                  {
                    id: "one",
                    label: "One, and it's this street or never",
                    verdict: "best",
                    why: "Split it and neither half scares anybody.",
                  },
                  {
                    id: "two",
                    label: "Two: a medium one, then the rest",
                    verdict: "wrong",
                    why: "The rest is 70% of the pot. Medium, medium.",
                  },
                  {
                    id: "none",
                    label: "None: they've already called a raise",
                    verdict: "wrong",
                    why: "They called $160. $620 is a different thing to be asked.",
                  },
                ],
                explain: "One. So it goes in now, while you can still win if they call.",
              },
            },
            twists: [
              {
                id: "deeper",
                changes: "depth",
                from: "start",
                say: "You both sat down with $1,400.",
                table: { spot: comboDrawDeep },
                question: {
                  id: "deeper",
                  kind: "size",
                  think: "choose",
                  concepts: ["spr"],
                  prompt:
                    "$367, and $1,220 behind. You want a river bet of more than the pot left over.",
                  hint: "Try a number. Add it twice to the pot, take it once from your stack.",
                  from: 0.2,
                  to: 1.6,
                  bands: [
                    {
                      upTo: 0.32,
                      verdict: "fine",
                      why: "Leaves plenty. You could have collected more from the jack on the way.",
                    },
                    {
                      upTo: 0.65,
                      verdict: "best",
                      why: "$120 to $240. The river bet comes out between about 1.2 and 1.8 times the pot.",
                    },
                    {
                      upTo: 0.8,
                      verdict: "fine",
                      why: "Leaves about the pot. Just enough.",
                    },
                    {
                      upTo: 1.6,
                      verdict: "wrong",
                      why: "Leaves less than the pot, with a hand that needs more.",
                    },
                  ],
                  explain:
                    "At $200: $767 in the middle, $1,020 left. At $300: $967 and $920. That's where it stops being frightening.",
                },
                shift:
                  "There are two bets in the stack now, and the second one has teeth, so the first can be small. Nobody's hand had to change for that.",
              },
              {
                id: "nines",
                changes: "cards",
                from: "start",
                say: "$800 again. You have [9c 9d].",
                table: { spot: ninesTurn },
                question: {
                  id: "nines",
                  kind: "act",
                  think: "choose",
                  concepts: ["spr", "value-target"],
                  prompt: "A set. $620 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Spades and straight draws everywhere, and one card left for them to pay for.",
                    },
                    {
                      id: "two-hundred",
                      act: "bet",
                      size: 0.55,
                      verdict: "best",
                      why: "Then $420 into $767. Both parts are callable.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "The draws pay it now and won't later, so it's far from bad. J-T finds a fold.",
                    },
                  ],
                  explain:
                    "The medium bet that was hopeless with the draw is what you want here. “They'll call it, and then they'll call the next one” is a complaint with queen-ten and a plan with nines.",
                },
                shift:
                  "The arithmetic comes out exactly as it did with the draw. You're just hoping for the opposite answer from them.",
              },
            ],
            lesson:
              "One sum each time: the pot after this bet, and what's left. With a draw, look for more than the pot. With a big hand, look for less.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Decide the last bet first. Then size this one to fit it.",
    "Pot plus twice the bet. Stack minus the bet. Do it before the chips go in.",
    "With a bluff you want the pot or more left. With a big hand, the pot or less.",
    "Not enough left to frighten anybody next street? Use it now or don't bluff. With $200 stacks that's most raised pots.",
  ],
  drills: [
    {
      id: "river-sum",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "what-is-left",
          kind: "number",
          think: "predict",
          concepts: ["spr"],
          prompt:
            "Turn. $90 in the middle, $260 behind. You bet $60 and get called. What percent of the river pot do you have left to bet?",
          hint: "Pot plus twice the bet; stack minus the bet.",
          answer: 95,
          within: 5,
          unit: "%",
          explain:
            "$210 in the middle and $200 behind: 95%, so about the pot. A decent last bluff, and still a call a good pair can make. You could go either way from here.",
        },
      ],
    },
    {
      id: "river-sum-two",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "big-turn",
          kind: "number",
          think: "predict",
          concepts: ["spr"],
          prompt:
            "Same $90 and $260. This time you bet $90. What percent of the river pot is left?",
          answer: 63,
          within: 4,
          unit: "%",
          explain:
            "$270 in the middle, $170 behind: 63%. Thirty dollars more on the turn took the river from the pot down to under two-thirds. Lovely for a set. For a bluff, you've blunted your own knife.",
        },
      ],
    },
    {
      id: "set-three-streets",
      tags: tag(2, "flop", "in", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "sevens",
        title: "Three streets with a set",
        start: {
          table: { spot: sevensPlan, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            kind: "act",
            think: "choose",
            concepts: ["geometric", "spr"],
            prompt:
              "$21 in the middle, $290 behind, middle set. You'd like all of it by the river.",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "Then you'd need two enormous bets to catch up.",
              },
              {
                id: "pot",
                act: "bet",
                size: 0.95,
                verdict: "best",
                why: "$20 makes it $61. Keep that up and the river's a normal bet.",
              },
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Three bets fit, just. Skip one and they don't.",
              },
            ],
            explain:
              "$290 behind and $21 in the middle is a lot of money to move. It takes three bets of around the pot, so start now. On a flop with two spades you've got customers for it.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "$20, called. The turn is the [2c]. $61 in the middle, $270 behind.",
            table: { spot: sevensPlan, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              kind: "size",
              think: "choose",
              concepts: ["geometric", "spr"],
              prompt: "Size it so the river's a pot-sized bet, give or take.",
              hint: "Pot plus twice the bet should be about what's left.",
              from: 0.2,
              to: 2.5,
              bands: [
                {
                  upTo: 0.65,
                  verdict: "wrong",
                  why: "Leaves about one and a half times the pot or more. A lot to ask of a jack.",
                },
                {
                  upTo: 0.85,
                  verdict: "fine",
                  why: "Close. The river's a bit bigger than you'd like.",
                },
                {
                  upTo: 1.3,
                  verdict: "best",
                  why: "$55 to $80. $70 leaves $200 for a pot of $201.",
                },
                {
                  upTo: 2.5,
                  verdict: "fine",
                  why: "Gets it in faster. Spades don't mind, jacks start to.",
                },
              ],
              explain:
                "61 + 70 + 70 = $201, and 270 − 70 = $200. You start from the river you want and work back to the bet that leaves it. It's also a good price for a jack and for spades, so nothing's being forced.",
            },
            shift:
              "The hand and the plan are the same. You've got two bets left to do it in, so each is a bit bigger.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "Say you bet $55 and got called. The river is the [9d]. $171 in the middle, $215 behind.",
            table: { spot: sevensPlan },
            question: {
              id: "river",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "commitment"],
              prompt: "“Doesn't fold a jack before the river. Seldom then.”",
              options: [
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "fine",
                  why: "Paid. And you've got $130 left that a jack would mostly have paid as well.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "1.3 times the pot, at someone who seldom folds a jack. This is where you were heading.",
                },
                {
                  id: "tiny",
                  act: "bet",
                  size: 0.25,
                  verdict: "wrong",
                  why: "All that building, for $45.",
                },
              ],
              explain:
                "Against somebody who folds jacks to big rivers you'd stop near $120. With this one, the last bet's just the last bet.",
            },
            shift:
              "If the turn had been $70 this shove would look smaller next to the pot. It's a little big, and with this person that's all right.",
          },
        ],
        lesson:
          "$20, $55, $215. Each looks normal next to its pot, and together they're the whole stack.",
      },
    },
    {
      id: "short-draw",
      table: { spot: shortDraw },
      tags: tag(2, "turn", "out", "single", "normal", "reg"),
      questions: [
        {
          id: "one-or-two",
          kind: "act",
          think: "choose",
          concepts: ["semi-bluff", "spr", "commitment"],
          prompt:
            "You check-raised the nut flush draw and got called. $91 in the middle, $95 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Good if they check too. If they shove you'd need 34%, and you've got about that against king-queen and less against better, so it's a poor call. Better to be the one betting.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "wrong",
              why: "$40 leaves $55 for a pot of $171. That river bet folds nobody.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "One pot-sized bet left. It works best while there's a card to come: nine hearts, three more fours for the wheel, and maybe an ace.",
            },
          ],
          explain:
            "One bet left in the stack, so there's no “later” to save it for. This reg gives up when pushed on turns, which is the other half of the reason. Against a station you'd check and hope for a heart.",
        },
      ],
    },
    {
      id: "same-turn-two-hands",
      tags: tag(3, "turn", "out", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "ace-king-board",
        title: "Two hands on A-K-6-4",
        start: {
          table: { spot: topTwo },
          question: {
            id: "top-two",
            kind: "act",
            think: "choose",
            concepts: ["spr", "inelastic"],
            prompt: "Top two. $63 in the middle, $270 behind. They don't fold aces or kings.",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.35,
                verdict: "wrong",
                why: "$20 makes a pot of $103 with $250 to go. You can't get there from here.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.1,
                verdict: "best",
                why: "$70 makes $203 with $200 behind. One more like it and it's all in.",
              },
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "There were two bets between you and their stack. Now there's one.",
              },
            ],
            explain:
              "Lots behind and only two streets, so a small bet here isn't cautious, it's expensive. The person calls with any ace. Get the big part of it in.",
          },
        },
        twists: [
          {
            id: "gutshot",
            changes: "cards",
            from: "start",
            say: "Same spot with [Jd Td]: a gutshot to the best straight, and nothing else.",
            table: { spot: topTwoBluff },
            question: {
              id: "gutshot",
              kind: "act",
              think: "choose",
              concepts: ["fold-equity", "inelastic", "spr"],
              prompt: "“Any ace, any king, to the end.”",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "You can leave as much behind as you like. This person isn't folding to it.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.35,
                  verdict: "wrong",
                  why: "Sets up a river overbet at someone who calls to the end.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1.1,
                  verdict: "wrong",
                  why: "The value bet from a minute ago, minus the value.",
                },
              ],
              explain:
                "Leaving room for a frightening river is only worth it if somebody gets frightened. First ask whether they fold. Then do sums.",
            },
            shift:
              "The arithmetic was identical and it didn't matter. With nobody folding, the best-built river bluff in the world is still a bad one.",
          },
        ],
        lesson: "The sum tells you whether you *can*. The person tells you whether you should.",
      },
    },
    {
      id: "three-pots-in-a-row",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "river-pot-bet",
          kind: "number",
          think: "predict",
          concepts: ["geometric"],
          prompt:
            "$25 in the middle on the flop, and you bet the pot on all three streets, called each time. How many dollars is the river bet?",
          hint: "A pot-sized bet and a call makes the pot three times as big.",
          answer: 225,
          within: 5,
          unit: "$",
          explain:
            "$25, then $75, then $225. That's $325 in total, thirteen times the starting pot. So if you've got around thirteen pots behind and a hand that wants it all, that's the pace. Half pot each time only gets in about $87.",
        },
      ],
    },
    {
      id: "first-of-three",
      tags: { level: 3, street: "flop", position: "in", pot: "single", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "first-bet",
        title: "Ace-king, and the first bet of three",
        start: {
          table: { spot: aceKingFlop },
          question: {
            id: "three-hundred",
            kind: "act",
            think: "choose",
            concepts: ["geometric", "value-target"],
            prompt:
              "$21 in the middle, $290 behind, and somebody who pays with any ace. You want all of it by the river. What's the first bet?",
            hint: "A pot-size bet that gets called makes the pot three times as big.",
            options: [
              {
                id: "usual",
                act: "bet",
                size: 0.66,
                verdict: "wrong",
                why: "The usual $14. Bet the usual on the turn and river too and you finish with about $190 still in front of you.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "$20, $60, and a shove an ace can pay. The small pairs come along for the first one.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.4,
                verdict: "fine",
                why: "Gets it all in as well. It says goodbye to the small pairs to do it.",
              },
            ],
            explain:
              "$21 becomes $61, then $181, and there's $210 left for the river. Three pots is about $290, so at this depth the pot is exactly what the stack's asking for.",
          },
        },
        twists: [
          {
            id: "short",
            changes: "depth",
            from: "start",
            say: "You both sat down with $120.",
            table: { spot: aceKingShort },
            question: {
              id: "short",
              kind: "act",
              think: "choose",
              concepts: ["geometric", "spr"],
              prompt: "$21 in the middle, $110 behind.",
              options: [
                {
                  id: "usual",
                  act: "bet",
                  size: 0.66,
                  verdict: "best",
                  why: "$14, about $30, and the rest. It gets there by itself.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "fine",
                  why: "Gets there early, and a few small pairs start to grumble.",
                },
                {
                  id: "over",
                  act: "bet",
                  size: 1.4,
                  verdict: "wrong",
                  why: "Nothing needed it, and the pairs are gone.",
                },
              ],
              explain: "Three ordinary bets reach $110, so there's nothing to rush.",
            },
            shift:
              "They pay exactly as before. The need went away, so the bet shrank with the stack.",
          },
          {
            id: "deep",
            changes: "depth",
            from: "start",
            say: "$500 each.",
            table: { spot: aceKingDeep },
            question: {
              id: "deep",
              kind: "act",
              think: "choose",
              concepts: ["geometric", "overbet"],
              prompt: "$21 in the middle, $490 behind.",
              options: [
                {
                  id: "usual",
                  act: "bet",
                  size: 0.66,
                  verdict: "wrong",
                  why: "You'd be asking for twice the pot at the end, or stopping short.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "fine",
                  why: "$20, $60, then $410 into $181. Even an ace has to think about that one.",
                },
                {
                  id: "over",
                  act: "bet",
                  size: 1.4,
                  verdict: "best",
                  why: "$30, $105, then $355 into $291. The last bet looks like a bet.",
                },
              ],
              explain:
                "Here's a good reason to bet more than the pot on a flop. It costs you the small pairs, and it's what gets the last couple of hundred in from an ace.",
            },
            shift:
              "Same people, same cards. At $300 the extra $10 bought nothing. At $500 the river needs it.",
          },
        ],
        lesson:
          "Look at the stack before you pick the flop bet. Of the sizes that get it all in, take the one that loses the fewest callers.",
      },
    },
    {
      id: "want-left",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "pick-turn",
          kind: "choice",
          think: "choose",
          concepts: ["spr"],
          prompt:
            "$200 in the middle on the turn, $700 behind, and you're bluffing someone who folds one pair to big rivers. Which turn bet sets it up best?",
          options: [
            {
              id: "hundred",
              label: "$100",
              verdict: "best",
              why: "$400 in the middle, $600 behind. One and a half times the pot, waiting.",
            },
            {
              id: "two-fifty",
              label: "$250",
              verdict: "wrong",
              why: "$700 in the middle and $450 behind. They call that one with a pair.",
            },
            {
              id: "forty",
              label: "$30",
              verdict: "fine",
              why: "$670 into $260 is certainly frightening. It's also a lot to risk for $260.",
            },
          ],
          explain:
            "You want them to pay a decent amount on the turn *and* be scared on the river. $100 does both. $250 collects more now and loses the threat.",
        },
      ],
    },
    {
      id: "awkward-set",
      table: { spot: ninesAwkward },
      tags: tag(3, "river", "in", "3bet", "deep", "rec"),
      questions: [
        {
          id: "make-the-best",
          kind: "act",
          think: "choose",
          concepts: ["value-target", "spr"],
          prompt:
            "You're here now. $407 in the middle, $800 behind, a set, and a rec who hates enormous bets.",
          options: [
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Trying to win it all back in one go. A queen folds.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "The most a queen will stand. Take it and learn from the turn.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "fine",
              why: "Called, by everything. A queen had more to give.",
            },
          ],
          explain:
            "An unlucky-looking stack size isn't a reason to bet it. Back to basics: who's paying, and how much? The money you didn't get on the turn is gone, and shoving won't fetch it.",
        },
      ],
    },
    {
      id: "plan-out-loud",
      table: { spot: comboDrawDeep },
      tags: tag(2, "turn", "out", "single", "deep", "rec"),
      questions: [
        {
          id: "say-plan",
          kind: "say",
          think: "choose",
          concepts: ["spr", "barrel"],
          prompt: "Queen-ten of spades, $1,220 behind. Say your plan for this street and the next.",
          model:
            "I bet about $185. If they call, there's roughly $740 in the middle and a bit over $1,000 behind. If I hit, I bet something a jack can call. If I miss and nothing awful came, I bet all of it, since I've seen them fold one pair to that. If it's a jack or an ace, I check and give up. If they raise the turn, I look at the price and probably let it go.",
          points: [
            "You gave a turn size and the river numbers it makes",
            "You had a different river bet for hitting and for missing",
            "You said who's folding on the river, and what you've seen that says so",
            "You named a card that makes you stop",
          ],
          explain:
            "The numbers don't need to be exact. The river does need to be a place you chose to go, against a person who folds there.",
        },
      ],
    },
  ],
};

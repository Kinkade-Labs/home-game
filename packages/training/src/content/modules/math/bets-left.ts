import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceKing } from "./spots";

const twiceAsDeep = vary(aceKing, { id: "math.ak-dry-400", stack: 400 });
const onlyYouDeep = vary(aceKing, {
  id: "math.ak-dry-800-200",
  stack: 800,
  villains: { BB: { stack: 200 } },
});
const reRaised = vary(aceKing, {
  id: "math.ak-dry-re-raised",
  line: { pre: "BTN raise 10, BB raise 35, BTN call" },
});
const turnPlan = vary(aceKing, {
  id: "math.ak-dry-turn",
  line: {
    flop: { cards: "Kd 9c 4h", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "3s", acts: "BB check" },
  },
});

export const threeWay: Spot = {
  id: "math.bets-three-way",
  stack: 400,
  hero: "BTN",
  cards: "Kc Kh",
  villains: {
    SB: { type: "rec", stack: 90, notes: "Third short buy-in of the night." },
    BB: { type: "reg" },
  },
  line: {
    pre: "BTN raise 15, SB call, BB call",
    flop: { cards: "Tc 7d 3s", acts: "SB check, BB check" },
  },
};

export const kingsReRaised: Spot = {
  id: "math.bets-kings",
  stack: 300,
  hero: "CO",
  cards: "Ks Kh",
  villains: {
    HJ: { type: "rec", notes: "Doesn't fold pairs to one bet. Has folded them to two." },
  },
  line: {
    pre: "HJ raise 12, CO raise 40, HJ call",
    flop: { cards: "Jd 8c 4s", acts: "HJ check, CO bet 45, HJ call" },
    turn: { card: "2h", acts: "HJ check" },
  },
};

export const setTurn: Spot = {
  id: "math.bets-set-turn",
  stack: 250,
  hero: "BTN",
  cards: "8h 8d",
  villains: {
    BB: { type: "station", notes: "Has called every bet with an ace in it since he sat down." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 8c 5d", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "Jc", acts: "BB check" },
  },
};

export const tensLow: Spot = {
  id: "math.bets-tens",
  hero: "HJ",
  cards: "Td Ts",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Just calls with one pair. His raises are two pair or better, until he's short, and then he stops being careful.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "8s 5c 2h", acts: "BB check, HJ bet 15, BB raise 50" },
  },
};
const tensDeep = vary(tensLow, { id: "math.bets-tens-deep", stack: 600 });
const tensShort = vary(tensLow, { id: "math.bets-tens-short", stack: 70 });

export const BETS_LEFT: Lesson = {
  id: "math.bets-left",
  title: "Count the stack in bets",
  asks: "How much poker is left in this hand?",
  summary: "Divide what's behind by the pot, then turn it into bets.",
  teaches: ["spr", "effective-stack"],
  needs: ["math.price"],
  steps: [
    {
      id: "how-many-pots",
      title: "Everybody knows the pot. What's behind it?",
      table: { spot: aceKing },
      blocks: [
        {
          kind: "text",
          text: "Ace-king on [Kd 9c 4h], he's checked, and there's $21 in the middle. You already know you like your hand. What you don't know yet is whether you like it for $20 or for everything.\n\nLook at the chips that haven't gone in.",
        },
        {
          kind: "question",
          question: {
            id: "ratio",
            think: "predict",
            concepts: ["spr"],
            kind: "number",
            prompt: "You've each got $190 left. About how many of these pots is that?",
            hint: "Call the pot $20.",
            answer: 9,
            within: 1,
            unit: "",
            explain:
              "190 over 20 is nine and a half, and with the real $21 it's 9. That's the stack-to-pot ratio, {spr}, and it's the most useful number nobody at the table says out loud.",
          },
        },
      ],
    },
    {
      id: "into-bets",
      title: "Nine of what?",
      table: { spot: aceKing },
      blocks: [
        {
          kind: "text",
          text: "“Nine” doesn't mean much until you spend it. So bet the pot, get called, and watch.",
        },
        {
          kind: "math",
          title: "Pot-size bets, from $21 with $190 behind",
          lines: [
            { say: "Bet $21, called. The pot's now", sum: "21 * 3", is: 63, unit: "$" },
            { say: "Bet $63, called. Now it's", sum: "63 * 3", is: 189, unit: "$" },
            { say: "You've spent", sum: "21 + 63", is: 84, unit: "$" },
            { say: "And you've got left", sum: "190 - 84", is: 106, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Two full bets and a bit over half of one. That's what nine means: **two streets of real betting and a small shove**.\n\nThe pot grows faster than people expect. A pot-size bet that gets called triples it. A half-pot bet doubles it. If you only remember one thing from this screen, remember those.",
        },
        {
          kind: "compare",
          head: ["To fit", "Pot-size bets", "Half-pot bets"],
          rows: [
            ["One bet", "1", "½"],
            ["Two bets", "4", "1½"],
            ["Three bets", "13", "3½"],
          ],
          note: "Pots behind, at the start of the street. No rounding here: these are exact.",
        },
        {
          kind: "question",
          question: {
            id: "double-the-stack",
            think: "predict",
            concepts: ["spr"],
            kind: "choice",
            prompt:
              "If a stack of four pots is two pot-size bets, how many does a stack of eight pots buy?",
            options: [
              {
                id: "four",
                label: "Four: twice the money, twice the bets",
                verdict: "wrong",
                why: "The third bet alone would cost nine pots.",
              },
              {
                id: "two",
                label: "Two, with some left over",
                verdict: "best",
                why: "One and three make four. The next one's nine, and you've got four left.",
              },
              { id: "three", label: "Three", verdict: "wrong", why: "That takes thirteen." },
            ],
            explain:
              "Each bet costs three times the last one. So twice the stack usually means bigger bets, and not one more of them. It's why $400 deep doesn't feel twice as deep as $200, and $1,500 feels like a different game.",
          },
        },
        { kind: "tool", tool: "spr", title: "Try your own game", preset: { stack: 190, pot: 21 } },
      ],
    },
    {
      id: "made-before-the-flop",
      title: "You set it before the flop",
      blocks: [
        {
          kind: "text",
          text: "The ratio on the flop comes from what happened before it, so you can know it before the cards land. With one caller the pot is about two raises. Divide what's left by that.",
        },
        {
          kind: "compare",
          head: ["Before the flop", "Quick", "Exact"],
          rows: [
            ["$200, raise to $10", "190 ÷ 20 = 9½", "9"],
            ["$300, raise to $12", "288 ÷ 24 = 12", "11½"],
            ["$200, re-raise to $35", "165 ÷ 70 = 2.4", "2.3"],
            ["$400, re-raise to $35", "365 ÷ 70 = 5.2", "5.1"],
          ],
          note: "It runs a touch high because there's a blind or two in there as well. Two callers? Divide by three raises instead.",
        },
        {
          kind: "text",
          text: "Look at the first and third lines. Same $200, same cards, one more raise, and you went from two bets and a bit to one bet and a bit. That's what re-raising does. It doesn't only make the pot bigger, it takes a whole street of decisions away.",
        },
        {
          kind: "question",
          question: {
            id: "our-game",
            think: "predict",
            concepts: ["spr"],
            kind: "number",
            prompt:
              "$300 each. Somebody makes it $15, one call. How many pots are behind on the flop?",
            answer: 9,
            within: 1,
            unit: "",
            explain:
              "285 over 30 is nine and a half, a little less with the blinds in. A bigger stack and a bigger raise, and you're back where you were with $200 and $10.",
          },
        },
      ],
    },
    {
      id: "old-rules",
      title: "The rules you've heard are this count in a hat",
      blocks: [
        {
          kind: "text",
          text: "“Under two, just shove.” “Under fifteen, bet, bet, bet.” They sound like they disagree, and people argue about which one's right. Turn each into bets and there's nothing to argue about.",
        },
        {
          kind: "question",
          question: {
            id: "translate",
            think: "predict",
            concepts: ["spr", "commitment"],
            kind: "sort",
            prompt: "What's each rule really saying?",
            buckets: [
              { id: "one", label: "Only one real bet fits" },
              { id: "two", label: "Two fit" },
              { id: "three", label: "Three fit, about" },
            ],
            items: [
              {
                id: "under-two",
                label: "“Under two on the turn, get it in now”",
                in: "one",
                why: "One bet of about the pot and it's gone. Get it in now if worse hands pay that. If they'd only pay two smaller ones, one and a half pots is exactly two half-pot bets.",
              },
              {
                id: "under-fifteen",
                label: "“Under fifteen on the flop, bet, bet, bet”",
                in: "three",
                why: "Thirteen is exactly three pot-size bets.",
              },
              {
                id: "overpair-re-raised",
                label: "“An {overpair} in a re-raised pot is a two-street hand”",
                in: ["one", "two"],
                why: "Two to six pots behind. One big bet or two ordinary ones.",
              },
              {
                id: "one-and-a-half",
                label: "“At one and a half, it doesn't matter who starts”",
                in: "one",
                why: "One big bet from either of you finishes it.",
              },
            ],
            explain:
              "Don't collect the rules. When somebody gives you one, divide and count the bets, and you'll see when it stops being true. “Under two, just shove” is poor advice against a man who calls $60 twice and folds to $120. “Under fifteen” is hopeless advice if you're betting a third of the pot.",
          },
        },
      ],
    },
    {
      id: "whose-stack",
      title: "Whose stack?",
      table: { spot: threeWay },
      blocks: [
        {
          kind: "text",
          text: "You and the big blind have $385 left. The small blind's down to $75. There's $45 in the middle and you've got kings on [Tc 7d 3s].\n\nYou can only win from somebody what they've got in front of them, and lose what you have. So it's the smaller of the two that counts: the {effective-stack}.",
        },
        {
          kind: "question",
          question: {
            id: "two-answers",
            think: "predict",
            concepts: ["effective-stack", "spr"],
            kind: "choice",
            prompt: "So how deep are you here?",
            options: [
              {
                id: "short",
                label: "Under two pots: the shortest stack sets it",
                verdict: "wrong",
                why: "Only against him. The reg can still win or lose $385 with you.",
              },
              {
                id: "deep",
                label: "Eight and a half pots: that's what I've got",
                verdict: "wrong",
                why: "Against the reg, yes. The rec can't call more than $75.",
              },
              {
                id: "both",
                label: "Both: it's a different number for each of them",
                verdict: "best",
                why: "75 over 45 is 1.7. 385 over 45 is 8.6.",
              },
            ],
            explain:
              "Two opponents, two answers, one bet to satisfy both. $35 is half the rec's stack and he's never folding after that. To the reg it's an ordinary bet with a lot of hand to come. Work out which of them you're really playing before you pick it.",
          },
        },
      ],
    },
    {
      id: "work-back",
      title: "Start from the river and work back",
      table: { spot: turnPlan },
      blocks: [
        {
          kind: "text",
          text: "Say you'd like the last bet to be a comfortable shove of about the pot. You bet $20 on the flop and he called. There's $61 out there and $170 behind. What do you bet on the turn so the river comes out right?\n\n**Take the pot off what's behind, and divide by three.**",
        },
        {
          kind: "math",
          title: "A turn bet that sets up the river",
          lines: [
            { say: "Behind, less the pot, over three", sum: "(170 - 61) / 3", is: 36, unit: "$" },
            { say: "The river pot, once he calls", sum: "61 + 36 + 36", is: 133, unit: "$" },
            { say: "And you've got left", sum: "170 - 36", is: 134, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Exact again, and doable while he's looking at the turn card. It's for when you've got between about two and four pots behind. Under that, one big bet does the job, or two small ones. Pick whichever his worse hands will pay.\n\nOver four, the answer comes out bigger than the pot, which means you're a street too late. If you'd rather be all in on the river without ever betting full pot, make the three bets the same share: that's called {geometric|geometric sizing}, and from nine pots it's a bit over 80% each time.",
        },
        {
          kind: "question",
          question: {
            id: "why-plan",
            think: "predict",
            concepts: ["spr"],
            kind: "choice",
            prompt: "What if you'd bet $15 here instead, because it felt safe?",
            options: [
              {
                id: "awkward",
                label: "He calls, and the river has $155 behind a $91 pot",
                verdict: "best",
                why: "Now a normal river bet leaves a pile of money you meant to win, and shoving is 1.7 times the pot.",
              },
              {
                id: "fine",
                label: "Nothing: you can always catch up on the river",
                verdict: "wrong",
                why: "You can try. King-ten calls $90 there far more often than it calls $155.",
              },
              {
                id: "saves",
                label: "You'd save $21 the times he has you beat",
                verdict: "fine",
                why: "True, and he doesn't very often. It costs more than that when he's got king-queen.",
              },
            ],
            explain:
              "A small turn bet makes a small pot, and the river can't fix it at a price people like. Whenever you want the stack in, do this sum on the turn, or earlier.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Do the bets fit?",
          text: "“Is this ratio low?” isn't a question you can answer. “Do the bets I want to make fit in what's left?” always has one.",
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
            id: "ace-king-depth",
            title: "Ace-king on king-nine-four",
            start: {
              table: { spot: aceKing },
              question: {
                id: "start",
                think: "choose",
                concepts: ["spr"],
                kind: "act",
                prompt: "$21 in, $190 behind. He calls a lot of flops.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "You've got two and a half bets to make and three streets to make them. Don't give one back.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    size: 0.33,
                    verdict: "fine",
                    why: "Called by everything. You'll need two big ones after it to get anywhere near $190.",
                  },
                  {
                    id: "big",
                    act: "bet",
                    size: 0.8,
                    verdict: "best",
                    why: "About 80% three times is the whole $190, and worse kings pay it.",
                  },
                ],
                explain:
                  "Nine pots, three streets. A rec with a worse king is happy to come along, so start at a size that gets you there.",
              },
            },
            twists: [
              {
                id: "you-cover",
                changes: "depth",
                from: "start",
                say: "You've got $800 in front of you now. He's still got his $200.",
                table: { spot: onlyYouDeep },
                question: {
                  id: "you-cover",
                  think: "predict",
                  concepts: ["effective-stack"],
                  kind: "choice",
                  prompt: "What's different about the way you play this?",
                  options: [
                    {
                      id: "nothing",
                      label: "Nothing",
                      verdict: "best",
                      why: "The other $600 can't be won, lost or bet at him.",
                    },
                    {
                      id: "bigger",
                      label: "Bigger bets, so he feels the pressure",
                      verdict: "wrong",
                      why: "He can lose $190. He felt exactly that much pressure before.",
                    },
                    {
                      id: "careful",
                      label: "More careful, with more to lose",
                      verdict: "wrong",
                      why: "You can lose $190 too.",
                    },
                  ],
                  explain:
                    "Nine pots, same as it was. Your extra chips matter against somebody else who has them.",
                },
                shift:
                  "It looks like a big change and it's none at all. The smaller stack is the hand.",
              },
              {
                id: "four-hundred",
                changes: "depth",
                from: "start",
                say: "You both have $400.",
                table: { spot: twiceAsDeep },
                question: {
                  id: "four-hundred",
                  think: "choose",
                  concepts: ["spr", "commitment"],
                  kind: "choice",
                  prompt:
                    "$390 behind, 18 or 19 pots. You're still betting the flop. What's the plan for the rest?",
                  options: [
                    {
                      id: "all-in",
                      label: "Same plan: get it all in by the river",
                      verdict: "wrong",
                      why: "Three full pots and $117 more. The hands that go along with all of that are nines, fours and king-nine.",
                    },
                    {
                      id: "three-good",
                      label: "Three good bets if he keeps calling, and stop if he raises",
                      verdict: "best",
                      why: "Three bets fit without a shove. One pair can win a decent pot here and shouldn't be playing for $390.",
                    },
                    {
                      id: "check-more",
                      label: "Check, and keep the pot small with one pair",
                      verdict: "wrong",
                      why: "He still pays with king-ten. More money behind isn't a reason to win less.",
                    },
                  ],
                  explain:
                    "The flop bet is the same $17. What moved is how far you'll go. At nine pots a raise is annoying. At nineteen it's a warning.",
                },
                shift:
                  "The first bet didn't change and neither did who calls it. The finish line did: you no longer want to reach it with one pair.",
              },
              {
                id: "re-raised",
                changes: "action",
                from: "start",
                say: "$200 stacks. This time he re-raised to $35, you called, and he checks the flop.",
                table: { spot: reRaised },
                question: {
                  id: "re-raised",
                  think: "choose",
                  concepts: ["spr", "3-bet-pot"],
                  kind: "act",
                  prompt: "$71 in the middle and $165 behind: 2.3 pots.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "It might get jacks to bet. More often it lets them see a card for nothing.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "$35 now leaves $130 behind a $141 pot. One easy shove on the turn.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "It gets the money in, and some queens and jacks will sigh and call. But it's more than twice the pot, and $35 now with $130 later is a much easier sell.",
                    },
                  ],
                  explain:
                    "One and a half bets left, and top pair, top kicker is happy to put both in. The only question is how to split them so he keeps calling.",
                },
                shift:
                  "Same hand and same flop as the start. With 19 pots you needed brakes, with nine you had a plan, with two you're already most of the way in.",
              },
            ],
            lesson:
              "The cards were ace-king every time. How much it's worth putting in came from the pots left behind.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Behind, divided by the pot. One, four and thirteen are one, two and three pot-size bets.",
    "Pot bet called: triple. Half-pot bet called: double.",
    "To make the river a pot-size shove: behind, less the pot, over three.",
    "The smaller stack is the only one that counts.",
  ],
  drills: [
    {
      id: "two-quick-ratios",
      tags: { level: 1 },
      questions: [
        {
          id: "first",
          think: "predict",
          concepts: ["spr"],
          kind: "number",
          prompt: "$240 behind, $31 in the middle. How many pots?",
          answer: 8,
          within: 1,
          unit: "",
          explain: "Eight thirties are 240. Exactly 7.7. Two pot-size bets with a good chunk left.",
        },
        {
          id: "second",
          think: "predict",
          concepts: ["spr"],
          kind: "number",
          prompt: "Next hand it was re-raised: $195 behind and $112 in the middle.",
          answer: 1.7,
          within: 0.3,
          unit: "",
          explain: "195 over 112 is a bit under 2: 1.7. One pot-size bet and change.",
        },
      ],
    },
    {
      id: "how-many-fit",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-stacks",
          think: "predict",
          concepts: ["spr"],
          kind: "sort",
          prompt: "$300 behind in every one of these. How many pot-size bets fit?",
          buckets: [
            { id: "one", label: "One" },
            { id: "two", label: "Two" },
            { id: "three", label: "Three" },
          ],
          items: [
            { id: "limped", label: "Limped, $12 pot", in: "three", why: "25 pots." },
            {
              id: "raised",
              label: "Raised, one caller, $25 pot",
              in: "two",
              why: "12 pots. Just short of thirteen.",
            },
            { id: "four-way", label: "Raised, four callers, $60 pot", in: "two", why: "5 pots." },
            {
              id: "three-bet",
              label: "Re-raised, $90 pot",
              in: "one",
              why: "3.3 pots. Two needs four.",
            },
            { id: "four-bet", label: "Raised three times, $220 pot", in: "one", why: "1.4 pots." },
          ],
          explain:
            "Same $300 all the way down, and it went from three bets to one. When people say “we're deep”, ask how big the pot is.",
        },
      ],
    },
    {
      id: "pot-grows",
      tags: { level: 1 },
      questions: [
        {
          id: "half-pot-three-times",
          think: "predict",
          concepts: ["spr"],
          kind: "number",
          prompt:
            "$40 on the flop. You bet half the pot on every street and he calls every time. How big is the pot at the end?",
          hint: "A called half-pot bet doubles it.",
          answer: 320,
          within: 20,
          unit: "$",
          explain:
            "40, 80, 160, 320. “Just half pot” three times is eight times the pot, and you put in $140 of it.",
        },
      ],
    },
    {
      id: "short-one-deep-one",
      table: { spot: threeWay },
      tags: {
        level: 2,
        players: ["rec", "reg"],
        street: "flop",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "whose",
          think: "predict",
          concepts: ["effective-stack", "spr", "commitment"],
          kind: "choice",
          prompt:
            "Kings, $45 in the middle. The rec has $75 left, the reg $385. You bet $35 and the rec shoves for $75. The reg folds. How much of a decision do you have?",
          options: [
            {
              id: "none",
              label: "None: $40 more to win $155",
              verdict: "best",
              why: "You need about 21% and you've got kings against someone on his third short buy-in.",
            },
            {
              id: "some",
              label: "Some: a check-shove is usually a set",
              verdict: "wrong",
              why: "With under two pots to start with, he does this with tens, sevens and an open-ender.",
            },
            {
              id: "big",
              label: "A big one: I've got $350 to protect",
              verdict: "wrong",
              why: "None of it's in play. The hand's over after $40.",
            },
          ],
          explain:
            "You decided this when you bet $35 into somebody with $75. That's {commitment}: past a point, folding would be the mistake, so find that point before you bet, not after.",
        },
      ],
    },
    {
      id: "set-up-the-river",
      table: { spot: setTurn },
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
          id: "count",
          think: "predict",
          concepts: ["spr"],
          kind: "number",
          prompt: "$61 in the middle and $220 behind. How many pots?",
          answer: 3.6,
          within: 0.5,
          unit: "",
          explain: "220 over 61 is 3.6. Nearly two pot-size bets, and there are two streets left.",
        },
        {
          id: "size",
          think: "choose",
          concepts: ["spr", "geometric"],
          kind: "size",
          prompt:
            "You have three eights and he's got an ace. Bet so that the river is a shove of about the pot.",
          hint: "Behind, less the pot, over three.",
          from: 0.25,
          to: 1.5,
          bands: [
            {
              upTo: 0.65,
              verdict: "wrong",
              why: "He'd call this happily, and on the river there'd be a good bit more behind than the pot.",
            },
            {
              upTo: 0.8,
              verdict: "fine",
              why: "Close. The river shove comes out a bit over the pot.",
            },
            {
              upTo: 1,
              verdict: "best",
              why: "220 less 61 is 159, over three is $53. Call it $55 and the river's a shove of about the pot.",
            },
            {
              upTo: 1.5,
              verdict: "fine",
              why: "He doesn't fold aces, so it gets there too, with a smaller river bet. You just don't need to test him.",
            },
          ],
          explain:
            "Say $55, a bit under the pot. He calls, there's $171 in the middle and you've got $165. It couldn't be tidier, and it took one subtraction and one division.",
        },
      ],
    },
    {
      id: "rule-translated",
      tags: { level: 2 },
      questions: [
        {
          id: "friend-says",
          think: "predict",
          concepts: ["spr"],
          kind: "choice",
          prompt:
            "Your friend says, “With top pair I always go bet, bet, bet and get it in.” He usually buys in for $100 at $1/$2. Tonight he's sat down with $500. What should he know?",
          options: [
            {
              id: "count-changed",
              label: "At $100 that's about four pots. At $500 it's over twenty",
              verdict: "best",
              why: "The same three bets, or the same hand all in, aren't the same thing any more.",
            },
            {
              id: "still-true",
              label: "Nothing: top pair is top pair, whatever he sat down with",
              verdict: "wrong",
              why: "It's a fine hand to play for four pots. For twenty-three, look who's still in.",
            },
            {
              id: "never",
              label: "It was a bad rule to begin with, and he's been getting lucky",
              verdict: "wrong",
              why: "For $100 it's pretty good. He found something that works at the depth he plays.",
            },
          ],
          explain:
            "$90 behind a $21 pot is 4.3. $490 behind it is 23. His rule was about the stack all along. He just never had a reason to notice.",
        },
      ],
    },
    {
      id: "kings-re-raised",
      table: { spot: kingsReRaised },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "flop-ratio",
          think: "predict",
          concepts: ["spr"],
          kind: "number",
          at: { street: "flop", acts: 1 },
          prompt: "$83 in the middle and $260 behind. How many pots?",
          answer: 3.1,
          within: 0.4,
          unit: "",
          explain: "260 over 83 is just past three. One big bet and most of another.",
        },
        {
          id: "turn-ratio",
          think: "predict",
          concepts: ["spr", "commitment"],
          kind: "choice",
          at: { street: "turn", acts: 1 },
          prompt: "You bet $45 and he called: $173 in, $215 behind. What fits?",
          options: [
            {
              id: "one-or-halves",
              label: "One pot-size bet, or two smaller ones",
              verdict: "best",
              why: "1.2 pots. A third now and half on the river uses all of it.",
            },
            {
              id: "two",
              label: "Two pot-size bets, turn and river",
              verdict: "wrong",
              why: "That needs four pots and you have just over one.",
            },
            {
              id: "none",
              label: "Nothing that matters, so check it down",
              verdict: "wrong",
              why: "$215 is more than the pot. You have kings on a jack-high board and he called with a pair.",
            },
          ],
          explain:
            "215 over 173 is 1.2. You get to choose: ask him once for a lot, or twice for less. Which one depends on him.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["spr", "value-bet"],
          kind: "act",
          prompt: "So what do you do with the $215?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Every jack and ten he called with would have paid something.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.35,
              verdict: "best",
              why: "$60 looks like one more ordinary bet, and leaves $155 behind a $293 pot. That river shove is half pot, and jacks call it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "It's only a bit over the pot, and jacks often pay. You'd lose the nines and tens who fold to big second bets.",
            },
          ],
          explain:
            "He doesn't fold pairs to one bet and has folded to two. So make the second one small enough not to feel like it, and let the pot do the work. The money still fits: half a pot is an easy last bet.",
        },
      ],
    },
    {
      id: "tens-raised",
      tags: { level: 3, players: ["rec"], street: "flop", pot: "single", position: "in" },
      questions: [],
      whatIf: {
        id: "tens",
        title: "Tens, and he check-raises",
        start: {
          table: { spot: tensLow },
          question: {
            id: "start",
            think: "choose",
            concepts: ["spr", "overpair"],
            kind: "act",
            prompt:
              "You bet $15 on [8s 5c 2h] and he makes it $50. With money behind, one pair is a hand he only calls with.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "It's $35 now and $140 after it, against sets and eight-five.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Only if you're ready to let it go when he bets again. That's an expensive look.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$175 more to be called by exactly the hands that beat you.",
              },
            ],
            explain:
              "You've got $175 behind, so this is the two-pair-and-sets version of him. Against sets and eight-five you've got 12%. An overpair is a fine hand against his calls and a bad one against his raises.",
          },
        },
        twists: [
          {
            id: "deep",
            changes: "depth",
            from: "start",
            say: "You're both $600 deep.",
            table: { spot: tensDeep },
            question: {
              id: "deep",
              think: "choose",
              concepts: ["spr", "commitment"],
              kind: "act",
              prompt: "Still $35 to call. $540 behind him.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "The same range, with three times as much to lose to it.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "The call looks cheaper next to $540. It's the first of three, and tens don't get better.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 140,
                  verdict: "wrong",
                  why: "He hasn't got a hand that folds.",
                },
              ],
              explain:
                "A set of eights would love the extra money. One pair would rather it wasn't there. The $35 is the small part of this decision.",
            },
            shift:
              "The fold got clearer and the reason's the same. What grew was the price of being stubborn.",
          },
          {
            id: "short",
            changes: "depth",
            from: "start",
            say: "You both started with $70, so his $50 leaves him $10.",
            table: { spot: tensShort },
            question: {
              id: "short",
              think: "choose",
              concepts: ["spr", "commitment"],
              kind: "act",
              prompt: "$86 in the middle, and $45 left in front of you.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "$45 for a $141 pot is about a third. Someone down to his last $60 does this with any eight.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Three pots on the flop was one bet and a raise. With so little behind, he doesn't wait for two pair.",
                },
              ],
              explain:
                "You need 32%. Against sets and eight-five alone you'd have 12 and it would still be a fold, short or not. But hardly anybody waits for two pair with $60 left. Put any eight in the pile and you're at about 60. He'd have to be a very patient short stack to make this a fold.",
            },
            shift:
              "The same raise from the same man means something different when it's his whole stack. The price got better too, but the price alone wouldn't have done it.",
          },
        ],
        lesson:
          "He check-raised tens three times. At 9 pots you fold, at 28 you fold faster, and at 3 you get it in.",
      },
    },
    {
      id: "bet-then-shoved-on",
      tags: { level: 3 },
      questions: [
        {
          id: "price-after",
          think: "predict",
          concepts: ["pot-odds", "commitment"],
          kind: "number",
          prompt:
            "The turn. $90 in the middle and $90 behind each of you. You bet $45 with a flush draw and he shoves. What do you need to call the last $45?",
          hint: "$90, your $45, his $90, and it's $45 more.",
          answer: 17,
          within: 3,
          unit: "%",
          explain:
            "45 ÷ 270 is 17%, one in six. Nine good hearts with one card to come is about one in five, so you call. A gutshot is one in eleven, and with that you'd have to let your $45 go.",
        },
        {
          id: "so-before",
          think: "choose",
          concepts: ["commitment", "fold-equity"],
          kind: "choice",
          prompt: "So before you made that $45 bet, what were you really deciding?",
          options: [
            {
              id: "whole",
              label: "Whether to put in $90",
              verdict: "best",
              why: "If you can't fold afterwards, the bet was $90 in two parts.",
            },
            {
              id: "forty-five",
              label: "Whether to risk $45",
              verdict: "wrong",
              why: "Only if you'd fold to the shove, and with a flush draw at that price you shouldn't.",
            },
            {
              id: "info",
              label: "Whether he had anything",
              verdict: "wrong",
              why: "You found out, and then you had to call anyway.",
            },
          ],
          explain:
            "One pot behind means one bet. If you're going to be all in, be the one who shoves: then at least he can fold. If you don't want to play for $90, check.",
        },
      ],
    },
  ],
};

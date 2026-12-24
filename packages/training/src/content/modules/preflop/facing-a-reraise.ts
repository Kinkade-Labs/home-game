import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** What a passive rec re-raises: 40 combos, 3%. */
const REC_RERAISE = "JJ+, AK";
/** A reg: the strong list and three bluffs. 82 combos, 6%. */
const REG_RERAISE = "TT+, AJs+, KQs, AQo+, A3s-A5s";
/** A maniac: a quarter of the deck. */
const MANIAC_RERAISE =
  "44+, A2s+, K8s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A8o+, K9o+, QTo+, JTo";

const kingJack: Spot = {
  id: "preflop.king-jack-reraised",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Ks Js",
  villains: {
    BTN: { type: "rec", notes: "Calls and calls. This is his first re-raise in four hours." },
  },
  line: { pre: "CO raise 20, BTN raise 70, SB fold, BB fold" },
};
const kingJackManiac = vary(kingJack, {
  id: "preflop.king-jack-maniac-reraise",
  villains: {
    BTN: { type: "maniac", notes: "Re-raised five of your last eight opens. Showed 7-6 and K-8." },
  },
});
const sixesReraised = vary(kingJack, { id: "preflop.sixes-reraised", cards: "6c 6d" });
const sixesShort = vary(sixesReraised, { id: "preflop.sixes-reraised-short", stack: 300 });

const aceKingShort: Spot = {
  id: "preflop.ace-king-two-hundred",
  hero: "BTN",
  cards: "Ac Kd",
  villains: { BB: { type: "reg", notes: "Re-raises buttons a fair amount." } },
  line: { pre: "BTN raise 10, SB fold, BB raise 40" },
};

const queensRec: Spot = {
  id: "preflop.queens-reraised-rec",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Qh Qd",
  villains: { SB: { type: "rec", notes: "Hardly ever re-raises." } },
  line: { pre: "BTN raise 20, SB raise 80, BB fold" },
};
const aceQueenNit: Spot = {
  id: "preflop.ace-queen-nit-reraise",
  stack: 300,
  hero: "HJ",
  cards: "As Qs",
  villains: { BTN: { type: "nit" } },
  line: { pre: "HJ raise 10, CO fold, BTN raise 35, SB fold, BB fold" },
};
const foursShort: Spot = {
  id: "preflop.fours-reraised-short",
  hero: "CO",
  cards: "4s 4h",
  villains: { BB: { type: "nit" } },
  line: { pre: "CO raise 10, BTN fold, SB fold, BB raise 35" },
};
const foursDeep = vary(foursShort, { id: "preflop.fours-reraised-deep", stack: 600 });
const acesRec: Spot = {
  id: "preflop.aces-reraised-rec",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Ad Ac",
  villains: {
    BTN: { type: "rec", notes: "Last time he re-raised it was kings. He told us all about it." },
  },
  line: { pre: "CO raise 20, BTN raise 70, SB fold, BB fold" },
};
const tensReg: Spot = {
  id: "preflop.tens-reraised-reg",
  blinds: [2, 5],
  stack: 800,
  hero: "BTN",
  cards: "Td Tc",
  villains: { BB: { type: "reg", notes: "Re-raises about one button in eight." } },
  line: { pre: "BTN raise 20, SB fold, BB raise 85" },
};
const nineEightReg: Spot = {
  id: "preflop.king-ten-reraised-reg",
  hero: "CO",
  cards: "Kh Td",
  villains: { BB: { type: "reg" } },
  line: { pre: "CO raise 10, BTN fold, SB fold, BB raise 40" },
};

export const FACING_A_RERAISE: Lesson = {
  id: "preflop.facing-a-reraise",
  title: "I raised, they raised",
  asks: "They've re-raised me. Which of my hands still like this?",
  summary: "Mostly you fold, and mostly that's you beating them.",
  teaches: ["4-bet", "commitment"],
  steps: [
    {
      id: "king-jack",
      title: "First re-raise in four hours",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. You open [Ks Js] from the cutoff to $20. The button's been calling along happily all night. This time he makes it $70.\n\nYou've got a good-looking hand, a thousand dollars, and you play better than he does after the flop. That last bit is probably true.",
        },
        {
          kind: "question",
          question: {
            id: "king-jack-move",
            think: "choose",
            concepts: ["3-bet", "domination", "overfold"],
            kind: "act",
            prompt: "$97 in the middle, $50 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Four hours of calling, and then this. He's got a hand he's proud of.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You need 34% and you've got about 27%, first to act, with a king that's usually second best.",
              },
              {
                id: "raise",
                act: "raise",
                to: 210,
                verdict: "wrong",
                why: "He waited four hours for this. He isn't leaving because you raised.",
              },
            ],
            explain:
              "Say he does this with jacks or better and ace-king. That's 40 combos, and you're well behind nearly all of them. Being better after the flop doesn't help when you start this far back, and he won't need to outplay you. He'll just have it.",
          },
        },
      ],
    },
    {
      id: "three-ranges",
      title: "Three people, three re-raises",
      blocks: [
        {
          kind: "range",
          title: "What “I re-raise” means",
          layers: [
            { label: "The maniac adds (25%)", range: MANIAC_RERAISE, tone: "air" },
            { label: "The reg adds (6%)", range: REG_RERAISE, tone: "medium" },
            { label: "The passive rec (3%)", range: REC_RERAISE, tone: "value" },
          ],
          note: "Most people at $1/$2 are the small one. Nits are smaller still.",
        },
        {
          kind: "compare",
          head: ["You have", "Rec", "Reg", "Maniac"],
          rows: [
            ["K-J suited", "27%", "34%", "50%"],
            ["A-Q", "29%", "43%", "59%"],
            ["T-T", "34%", "46%", "63%"],
            ["A-K", "40%", "54%", "62%"],
          ],
          note: "Your chances if the cards are just dealt out.",
        },
        {
          kind: "text",
          text: "Look at ace-queen. From 59% to 29% without either card changing. So the first question isn't “how good is my hand?” It's “how often does this person do this?”, and if you've never seen them do it, assume the gold squares.",
        },
      ],
    },
    {
      id: "fold-is-the-exploit",
      title: "The fold that wins",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "text",
          text: "It feels weak. You raised, he raised, you folded, and he got to look pleased. A solver would tell you to keep going with enough hands that his bluffs don't profit.\n\nFine. Where are his bluffs? If he hasn't got any, there's nothing to protect yourself from. Each time he picks up kings and wins $27 with them, *that's* you getting the better of him.",
        },
        {
          kind: "question",
          question: {
            id: "fold-against",
            think: "goal",
            concepts: ["exploit", "overfold", "underbluff"],
            kind: "pick",
            prompt:
              "Against which of these is folding nearly everything to a re-raise the winning move?",
            options: [
              { id: "nit", label: "A nit", right: true },
              { id: "station", label: "A station who's done it once all year", right: true },
              { id: "rec", label: "A rec who calls a lot and rarely raises", right: true },
              {
                id: "reg",
                label: "A reg who re-raises your button every orbit",
                right: false,
                why: "He's counting on you folding. Call more in position, and raise him back with the good ones.",
              },
              {
                id: "maniac",
                label: "A maniac",
                right: false,
                why: "Folding is how he makes his living.",
              },
              { id: "unknown", label: "Someone you've never played with", right: true },
            ],
            explain:
              "Start by folding a lot, and let people earn their way off the list by showing you something light.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I'll outplay him after the flop”",
          text: "With what? He has an overpair or ace-king and doesn't fold it. Being good after the flop is mostly about getting people off medium hands, and he hasn't got any.",
        },
      ],
    },
    {
      id: "set-price",
      title: "Small pairs and the 15 rule",
      table: { spot: sixesReraised },
      blocks: [
        {
          kind: "text",
          text: "Same rec, same $70, and you've got sixes. You're behind everything he has. But there's one flop you'd love, and he can't fold kings when it comes.",
        },
        {
          kind: "math",
          title: "What does the six have to win?",
          lines: [
            {
              say: "You flop a set about once in 8.5 tries, so you pay for the 7.5 misses",
              sum: "7.5 * 50",
              is: 375,
              unit: "$",
            },
            { say: "The pot already covers $97 of that", sum: "375 - 97", is: 278, unit: "$" },
            { say: "He has this many times your call behind", sum: "930 / 50", is: 18.6 },
          ],
        },
        {
          kind: "text",
          text: "So you need about $280 more from him, on average, each time the six comes. He's got $930. But he won't always pay: sometimes he has ace-king and misses, and sometimes your set loses.\n\nThat's why the rule of thumb is higher than the sum: call when there's **at least 15 times your call behind**, against somebody who can't let go. Here it's nearly 19. If the six doesn't come, fold and mean it.",
        },
      ],
    },
    {
      id: "how-much",
      title: "Raising back",
      table: { spot: aceKingShort },
      blocks: [
        {
          kind: "text",
          text: "When you do raise again, that's a {4-bet}. Make it about **two and a half times theirs with position, three times without**. Then check what you've done to your stack.",
        },
        {
          kind: "question",
          question: {
            id: "still-fold",
            think: "predict",
            concepts: ["commitment", "pot-odds"],
            kind: "choice",
            prompt:
              "$200 each. He's made it $40. If you make it $100, can you still fold when he shoves?",
            options: [
              {
                id: "yes",
                label: "Yes. You can fold any time you like",
                verdict: "wrong",
                why: "You can. It'd just be giving up half your stack at a price your hand easily beats.",
              },
              {
                id: "depends",
                label: "It depends whether he looks strong",
                verdict: "wrong",
                why: "He'd have to show you two aces. The price has decided it already.",
              },
              {
                id: "no",
                label: "No. It'd be $100 more to win $301",
                verdict: "best",
                why: "100 ÷ 401 is 25%, and ace-king has that against anything but aces and kings.",
              },
            ],
            explain:
              "Once your raise puts in around 30% of your stack, you've stopped being able to fold. So there's no such thing as a small 4-bet with $200. Either call the $40, or shove and let him have the difficult decision.",
          },
        },
        {
          kind: "math",
          title: "Where the 30% comes from",
          lines: [
            {
              say: "$200 stacks, you've put in $60, they shove. You owe",
              sum: "200 - 60",
              is: 140,
              unit: "$",
            },
            { say: "And you'd need", sum: "140 / (60 + 200 + 140)", is: 35, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Most hands worth raising again have about 35% against a shove. If you've put in less than that you've kept your options, and if you've put in more, you may as well have pushed.\n\nThe other half of this: when a *rec* makes the fourth raise, you know what it is.",
        },
      ],
    },
    {
      id: "position-matters",
      title: "Call or raise back?",
      blocks: [
        {
          kind: "text",
          text: "Say it's somebody who does re-raise light, one hand in ten or more, and you've got a real hand. **With position, call a lot.** Their weak hands stay in, you act last, and you don't have to be right yet. **Without it, raise more**, good hands straight down from the top, because calling means playing a big pot from the wrong chair.",
        },
        {
          kind: "question",
          question: {
            id: "call-or-raise",
            think: "choose",
            concepts: ["4-bet", "in-position", "out-of-position"],
            kind: "sort",
            prompt:
              "$2/$5, $1,000 each. A reg who re-raises plenty has done it again. What do you mostly do?",
            buckets: [
              { id: "call", label: "Call" },
              { id: "raise", label: "Raise again" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              { id: "jj-ip", label: "J-J, you have the button", in: "call" },
              { id: "aqs-ip", label: "A-Q suited, you have the button", in: "call" },
              { id: "kk-oop", label: "K-K, he has the button", in: "raise" },
              { id: "ak-oop", label: "A-K, he has the button", in: "raise" },
              {
                id: "aa-ip",
                label: "A-A, you have the button",
                in: ["raise", "call"],
                why: "Both are good. Raise if he likes to keep going, call if a fourth raise ends the fun.",
              },
              { id: "kto-oop", label: "K-T offsuit, he has the button", in: "fold" },
              {
                id: "a9o-ip",
                label: "A-9 offsuit, you have the button",
                in: "fold",
                why: "He's light, and he still has plenty of better aces.",
              },
            ],
            explain:
              "Even against someone who's at it, the weak part of your opens goes in the muck. You're continuing with real hands, more of them than against the rec.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "$70, again and again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-jack",
            title: "You opened to $20 and it's $70",
            start: {
              table: { spot: kingJack },
              question: {
                id: "start",
                think: "choose",
                concepts: ["3-bet"],
                kind: "act",
                prompt: "K-J suited, and the rec's first re-raise.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "He's had four hours to do this with less.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "27% and out of position, for 34%.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 210,
                    verdict: "wrong",
                    why: "Bluffing kings with a king.",
                  },
                ],
                explain: "You raised a good hand, he's got a better one, next.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "The button's a **maniac** instead. He's re-raised five of your last eight opens, and shown 7-6 and K-8.",
                table: { spot: kingJackManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "3-bet"],
                  kind: "act",
                  prompt: "Same $70.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "If you fold this, he's right to keep doing it.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "It's a coin flip against what he does this with, and he'll keep betting when you hit.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 220,
                      verdict: "fine",
                      why: "It'll win now sometimes. When he shoves you've got K-J and a headache.",
                    },
                  ],
                  explain:
                    "27% became 50% because he has a quarter of the deck. Out of position isn't lovely, but he does your betting for you: check your pairs and let him.",
                },
                shift:
                  "The price, the seat and your cards are identical. “Re-raise” just means less when he says it.",
              },
              {
                id: "sixes",
                changes: "cards",
                from: "start",
                say: "Back to the rec with his big hand. You've got [6c 6d].",
                table: { spot: sixesReraised },
                question: {
                  id: "sixes",
                  think: "choose",
                  concepts: ["set-mining", "implied-odds"],
                  kind: "act",
                  prompt: "$50 more, $930 behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "It's not a big mistake. You'd be leaving some money, and saving yourself a few bad turns.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Nearly 19 times your call behind, against someone who'll put it in with kings.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 210,
                      verdict: "wrong",
                      why: "He's got jacks or better and you've got sixes.",
                    },
                  ],
                  explain:
                    "K-J wants to make a pair and lose to a better one. Sixes make nothing or a monster, and he pays the monster.",
                },
                shift:
                  "It's the same strong range that made K-J fold. Strength is bad news for a hand that makes one pair and good news for a hand that makes a set.",
              },
              {
                id: "short",
                changes: "depth",
                from: "last",
                say: "Sixes again, and you both started with **$300**.",
                table: { spot: sixesShort },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["set-mining", "effective-stack"],
                  kind: "act",
                  prompt: "$50 more, $230 behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Under five times your call. You'd need all of it every time the six comes, and more.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need about $280 on average and there's only $230 there.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "He's calling, and you're a 2 to 1 dog at best.",
                    },
                  ],
                  explain: "The prize shrank and the ticket didn't.",
                },
                shift:
                  "Same cards, same man, same $50. All a small pair wants from a re-raised pot is the money behind, and it isn't there.",
              },
            ],
            lesson:
              "Who did it tells you what they have. What they have tells you which of your hands still has a job, and the stacks tell you if the job pays.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Ask how often this person re-raises before you ask how good your hand is.",
    "If they never bluff, folding a lot is how you win.",
    "Small pairs need 15 times the call behind, and somebody who can't fold.",
    "Once you've put in about 30% of your stack you aren't folding. Call, or push.",
  ],
  drills: [
    {
      id: "ace-queen-nit",
      table: { spot: aceQueenNit },
      tags: { level: 1, players: ["nit"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "domination"],
          kind: "act",
          prompt: "$25 more to call. He has the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "His list is queens, kings, aces and ace-king. You're drawing thin against each of them.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Suited's nice. It turns 25% into 29%, and he's got position.",
            },
            {
              id: "raise",
              act: "raise",
              to: 100,
              verdict: "wrong",
              why: "What on that list goes away?",
            },
          ],
          explain:
            "If you never fold ace-queen suited before the flop, nits do very nicely out of you.",
        },
      ],
    },
    {
      id: "queens-rec",
      table: { spot: queensRec },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "how-ahead",
          think: "predict",
          concepts: ["equity", "range"],
          kind: "choice",
          prompt: "Give him jacks or better and ace-king. How are your queens doing?",
          options: [
            {
              id: "crushing",
              label: "Well ahead",
              verdict: "wrong",
              why: "Against the maniac, yes.",
            },
            {
              id: "even",
              label: "About even",
              verdict: "best",
              why: "47%. You beat jacks and race ace-king, and aces and kings have you.",
            },
            {
              id: "crushed",
              label: "Way behind",
              verdict: "wrong",
              why: "Only twelve of those combos are aces and kings. Sixteen are ace-king.",
            },
          ],
          explain:
            "A coin flip, holding the button. That's a hand to keep and not one to throw a party for.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["in-position", "4-bet"],
          kind: "act",
          prompt: "$60 more to call, $920 behind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Too much respect, with position and a coin flip.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "His jacks stay in, and so does ace-king that's about to miss. You get to see the flop before the money goes in.",
            },
            {
              id: "raise",
              act: "raise",
              to: 200,
              verdict: "wrong",
              why: "Jacks might fold. Aces and kings won't, and now it's a $400 pot with those.",
            },
          ],
          explain:
            "Raising again sorts his hands the wrong way round. If he hates folding jacks, a raise gets better. If the stacks were $200, you'd just get it in.",
        },
      ],
    },
    {
      id: "fours-two-depths",
      tags: { level: 1, players: ["nit"], street: "pre", depth: "normal" },
      questions: [],
      whatIf: {
        id: "fours",
        title: "Fours against a nit's re-raise",
        start: {
          table: { spot: foursShort },
          question: {
            id: "short",
            think: "choose",
            concepts: ["set-mining"],
            kind: "act",
            prompt: "$25 more to you. $200 stacks, so $165 behind him.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "6.6 times your call. You need 15.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd miss seven times in eight to win $165, sometimes.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "A nit re-raised. He isn't checking whether you're serious.",
              },
            ],
            explain: "“It's only $25” is right. It's only $165, too.",
          },
        },
        twists: [
          {
            id: "deep",
            changes: "depth",
            from: "start",
            say: "Now you've both got **$600**.",
            table: { spot: foursDeep },
            question: {
              id: "deep",
              think: "choose",
              concepts: ["set-mining", "deep"],
              kind: "act",
              prompt: "$25 more, $565 behind.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "This is the good version. He has a big pair and you've got 22 times your call to win.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "He'll have an overpair most of the time and he'll believe in it.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 90,
                  verdict: "wrong",
                  why: "He'll put in more. You'd rather he did it after the four comes.",
                },
              ],
              explain:
                "And if the flop's K-9-5, you're done. Don't decide fours are a bluff-catcher because you paid $35 to be there.",
            },
            shift:
              "The hand, the price and the nit are all the same. The money behind is the whole decision.",
          },
        ],
        lesson: "Multiply the call by 15 and look at the shorter stack. That's the sum.",
      },
    },
    {
      id: "aces-reraised",
      table: { spot: acesRec },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "how-much",
          think: "choose",
          concepts: ["4-bet", "value-bet"],
          kind: "act",
          prompt: "He's made it $70 and you've got aces. How much?",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "He has a hand he loves. Take the money while he loves it.",
            },
            {
              id: "tiny",
              act: "raise",
              to: 145,
              verdict: "fine",
              why: "He calls. He'd have called double.",
            },
            {
              id: "big",
              act: "raise",
              to: 275,
              verdict: "best",
              why: "Kings aren't folding, so ask for more than the usual three times.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Kings call and complain. Jacks and ace-king might find a fold at $980.",
            },
          ],
          explain:
            "Three times $70 is $210, and that's for people who might fold. This one told you what his last re-raise was. Go up until you think jacks would start to wonder.",
        },
      ],
    },
    {
      id: "tens-reg",
      table: { spot: tensReg },
      tags: { level: 2, players: ["reg"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["in-position", "reg", "4-bet"],
          kind: "act",
          prompt: "$65 more to call, and you have the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "One button in eight is a lot more than jacks and up.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Good enough to see a flop, position to play it, and his bluffs stay in.",
            },
            {
              id: "raise",
              act: "raise",
              to: 210,
              verdict: "wrong",
              why: "His ace-fives fold and his queens don't. That's backwards.",
            },
          ],
          explain:
            "Tens have about 46% against a reg's re-raise. That's a call with position, and a raise only if you've stopped thinking.",
        },
      ],
    },
    {
      id: "king-ten-reg",
      table: { spot: nineEightReg },
      tags: { level: 1, players: ["reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "3-bet"],
          kind: "act",
          prompt: "You opened K-T offsuit and the reg in the big blind makes it $40.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "It was the bottom of your opens. That's what the bottom's for.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Position doesn't save a hand that's dominated by A-K, K-Q, A-T and K-J.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "It works right up until he has a hand.",
            },
          ],
          explain:
            "Opening light and folding to a re-raise isn't inconsistent. You raised because everybody had folded, and then somebody hadn't.",
        },
      ],
    },
    {
      id: "thirty-percent",
      tags: { level: 2 },
      questions: [
        {
          id: "count-it",
          think: "predict",
          concepts: ["commitment", "effective-stack"],
          kind: "sort",
          prompt:
            "You're about to put in this much before the flop. Could you still fold sensibly to a shove?",
          buckets: [
            { id: "can", label: "Still can" },
            { id: "cannot", label: "Not really" },
          ],
          items: [
            { id: "a", label: "$35 of $200", in: "can" },
            { id: "b", label: "$90 of $200", in: "cannot" },
            { id: "c", label: "$210 of $1,000", in: "can" },
            { id: "d", label: "$50 of $120", in: "cannot" },
            {
              id: "e",
              label: "$90, you have $600, they have $150",
              in: "cannot",
              why: "It's the shorter stack that counts: 60% of what's in play.",
            },
          ],
          explain:
            "About 30% of the smaller stack is where it tips. $35 of $200 is 18%, $210 of $1,000 is 21%, and the others are past it.",
        },
      ],
    },
    {
      id: "size-the-fourth",
      tags: { level: 1 },
      questions: [
        {
          id: "how-much",
          think: "choose",
          concepts: ["4-bet", "in-position"],
          kind: "number",
          prompt:
            "$2/$5, $1,500 each. You opened the button to $20, the small blind made it $90, and you want to raise again. By the rule, how much?",
          hint: "You have position.",
          answer: 225,
          within: 30,
          unit: "$",
          explain:
            "Two and a half times $90 is $225, which is 15% of your stack, so you can still get away. Out of position you'd make it about $270.",
        },
      ],
    },
    {
      id: "what-do-they-reraise",
      tags: { level: 2, players: ["station"] },
      questions: [
        {
          id: "which-range",
          think: "read",
          concepts: ["range", "station"],
          kind: "choice",
          prompt:
            "A station who plays half his hands has re-raised you. You've never seen him do it. Which list do you write down?",
          options: [
            {
              id: "medium",
              label: "T-T and up, A-Q and up",
              verdict: "wrong",
              why: "He calls with tens and A-Q. You've watched him do it.",
            },
            {
              id: "wide",
              label: "Any pair, any ace. He plays everything",
              verdict: "wrong",
              why: "He *plays* everything, by calling. You've just seen the thing he doesn't do.",
            },
            {
              id: "tiny",
              label: "K-K, A-A, some Q-Q",
              verdict: "best",
              why: "He calls with everything he likes. This he more than likes.",
            },
          ],
          explain:
            "The looser someone calls, the stronger their raise is, because all the ordinary hands had somewhere else to go.",
        },
      ],
    },
    {
      id: "say-the-fold",
      tags: { level: 3, players: ["rec"] },
      questions: [
        {
          id: "say-it",
          think: "choose",
          concepts: ["exploit", "overfold"],
          kind: "say",
          prompt:
            "You fold A-J suited face up to a quiet player's re-raise. Someone says, “You can't fold that every time, you'll get run over.” Answer them.",
          model:
            "By him? He's re-raised twice since dinner and showed kings. Against jacks and up and ace-king I've got under 30%. If he starts doing it every orbit I'll stop folding. Until then the easiest way to beat him is not to pay him.",
          points: [
            "You said how often he does it, or what he showed",
            "You compared your hand with what he has",
            "You said what would change your mind",
          ],
          explain:
            "“You can't fold that every time” is good advice about someone who's noticed. He's waiting for aces.",
        },
      ],
    },
  ],
};

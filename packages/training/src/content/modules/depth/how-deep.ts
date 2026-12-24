import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/*
 * Straddles are here for the depth sum only. Whether to post one, how to play against one and how
 * to play your own are our-game.straddles.
 */

/** $400 on the button, a straddle in front, and one short stack. */
export const straddled: Spot = {
  id: "depth.aq-straddle",
  stack: 400,
  hero: "BTN",
  cards: "As Qs",
  villains: {
    UTG: { type: "whale", notes: "Straddles whenever they can reach the chips." },
    CO: { type: "station", stack: 88 },
  },
  line: { pre: "UTG straddle, HJ fold, CO call" },
};
const reStraddled = vary(straddled, {
  id: "depth.aq-two-straddles",
  line: { pre: "UTG straddle, HJ straddle, CO call" },
});
const deepCutoff = vary(straddled, {
  id: "depth.aq-deep-cutoff",
  villains: { CO: { stack: 400 } },
});

/** The same ace-jack, the same flop and the same $200, with none, one, two and three straddles. */
export const aceJack: Spot = {
  id: "depth.aj-no-straddle",
  hero: "BTN",
  cards: "Ac Jd",
  villains: {
    UTG: { type: "whale", notes: "Puts the straddle out before asking whose button it is." },
    HJ: { type: "rec" },
    CO: { type: "rec" },
  },
  line: {
    pre: "UTG fold, HJ call, CO fold, BTN raise 12, SB fold, BB fold, HJ call",
    flop: { cards: "Jh 8s 3d", acts: "HJ check" },
  },
};
const aceJackOne = vary(aceJack, {
  id: "depth.aj-one-straddle",
  line: {
    pre: "UTG straddle, HJ call, CO fold, BTN raise 22, SB fold, BB fold, UTG fold, HJ call",
  },
});
const aceJackTwo = vary(aceJack, {
  id: "depth.aj-two-straddles",
  line: {
    pre: "UTG straddle, HJ straddle, CO fold, BTN raise 36, SB fold, BB fold, UTG fold, HJ call",
  },
});
const aceJackThree = vary(aceJack, {
  id: "depth.aj-three-straddles",
  line: { pre: "UTG straddle, HJ straddle, CO straddle", flop: null },
});

/** $300 in front of you and $300 in front of them, over two straddles. */
const sevenSix: Spot = {
  id: "depth.76-two-straddles",
  stack: 300,
  hero: "BTN",
  cards: "7h 6h",
  villains: { UTG: { type: "whale" }, HJ: { type: "rec" }, CO: { type: "reg" } },
  line: { pre: "UTG straddle, HJ straddle, CO raise 30" },
};

/** One caller has $60, the other has everything. */
const kingsTwoPots: Spot = {
  id: "depth.kk-two-pots",
  stack: 400,
  hero: "BTN",
  cards: "Kh Ks",
  villains: {
    CO: { type: "rec", stack: 60 },
    BB: { type: "station", notes: "Has called with third pair twice. Hasn't bet yet." },
  },
  line: {
    pre: "CO call, BTN raise 12, BB call, CO call",
    flop: { cards: "Td 6s 2c", acts: "BB check, CO allin, BTN call, BB call" },
    turn: { card: "4h", acts: "BB check" },
  },
};

const threeStacks: Spot = {
  id: "depth.three-stacks",
  stack: 340,
  hero: "HJ",
  cards: "Ad Kd",
  villains: { BTN: { type: "rec", stack: 95 }, BB: { type: "whale", stack: 600 } },
  line: {
    pre: "HJ raise 12, BTN call, BB call",
    flop: { cards: "Kc 7s 4h", acts: "BB check" },
  },
};

/** Deep with one of them and not with the other. */
const foursTwoDepths: Spot = {
  id: "depth.44-two-depths",
  stack: 400,
  hero: "BTN",
  cards: "4h 4c",
  villains: {
    UTG: { type: "rec", stack: 70 },
    CO: { type: "whale", notes: "Paid off a $90 river an hour ago with bottom pair." },
  },
  line: { pre: "UTG raise 12, HJ fold, CO call" },
};

export const howDeep: Lesson = {
  id: "depth.how-deep",
  title: "How deep are we, really?",
  asks: "I've got $400 in front of me. How much of it is in play?",
  summary: "Depth is counted per person, and in the biggest blind that got posted.",
  teaches: ["effective-stack", "straddle-depth"],
  steps: [
    {
      id: "four-hundred",
      title: "Four hundred dollars, or is it?",
      table: { spot: straddled },
      blocks: [
        {
          kind: "text",
          text: "$1/$2. You have [As Qs] on the button and $400 in neat stacks. The {whale} under the gun put out a $4 {straddle} without looking up from their phone. The cutoff, a {station} with $88, calls the $4.\n\nYou're going to raise. Before you pick a number, work out what game you're in.",
        },
        {
          kind: "question",
          question: {
            id: "how-deep",
            think: "read",
            concepts: ["effective-stack", "straddle-depth"],
            kind: "choice",
            prompt: "How deep are you in this hand?",
            options: [
              {
                id: "two-hundred",
                label: "200 blinds: $400 at $1/$2",
                verdict: "wrong",
                why: "That's what you brought to the table. The biggest blind in this pot is $4, and one of the two people in it can't lose $400 to you.",
              },
              {
                id: "one-hundred",
                label: "100 blinds: the straddle made it a $4 game",
                verdict: "fine",
                why: "Right about the straddle, and right against the whale. The cutoff only has $88.",
              },
              {
                id: "both",
                label: "100 with the straddler, 22 with the cutoff",
                verdict: "best",
                why: "Two opponents, two answers, both counted in $4s.",
              },
              {
                id: "twenty-two",
                label: "22 blinds: the shortest stack sets it for everyone",
                verdict: "wrong",
                why: "Only for the pot between you and them. The whale has $400 and can lose all of it.",
              },
            ],
            explain:
              "You're only ever deep **with somebody**, and it's counted in the biggest blind that went in. Change the somebody or the blind and the same $400 is a different game.",
          },
        },
      ],
    },
    {
      id: "per-person",
      title: "One number per person",
      table: { spot: straddled },
      blocks: [
        {
          kind: "text",
          text: "Against one opponent, the money in play is the smaller stack: your {effective-stack}. You can't win what they don't have, and they can't win what you've got left over.\n\nWith two opponents there isn't one number. Say you make it $22 and they both come along. Look at what's left for the flop.",
        },
        {
          kind: "math",
          title: "You make it $22 and both call",
          lines: [
            { say: "Three times $22, plus the dead blinds", sum: "22 * 3 + 3", is: 69, unit: "$" },
            { say: "The cutoff has left", sum: "88 - 22", is: 66, unit: "$" },
            { say: "So against them, pots left", sum: "66 / 69", is: 1, unit: ":1" },
            { say: "The whale has left", sum: "400 - 22", is: 378, unit: "$" },
            { say: "And against them", sum: "378 / 69", is: 5.5, unit: ":1" },
          ],
        },
        {
          kind: "text",
          text: "Flop a queen and you want the cutoff's whole stack in. That's one bet. The same queen against the whale is a hand you bet two or three times, watching what comes back.\n\nSame flop, same cards, two plans. So the useful question is **deep against whom?** Usually plan for the one you expect to still be there on the river. The short one will be all in whatever you do.",
        },
      ],
    },
    {
      id: "straddles",
      title: "Nobody moved a chip",
      blocks: [
        {
          kind: "text",
          text: "Our game lets people straddle. The first is twice the big blind, the next doubles it, and there can be three. Everybody's normal raise grows with them, so your chips run out sooner. Here's your $200 at $1/$2 as they go out.",
        },
        {
          kind: "compare",
          head: ["Straddles", "Biggest blind", "Your $200 is"],
          rows: [
            ["None", "$2", "100 blinds"],
            ["One", "$4", "50 blinds"],
            ["Two", "$8", "25 blinds"],
            ["Three", "$16", "12½ blinds"],
          ],
          note: "Your stack looks the same all the way down the table. That's the problem.",
        },
        {
          kind: "question",
          question: {
            id: "three-hundred",
            think: "read",
            concepts: ["straddle-depth", "effective-stack"],
            kind: "number",
            prompt:
              "You have $300 at $1/$2 and so does everyone else. Two people straddle. How many blinds deep are you, counting in the biggest one?",
            hint: "The second straddle is $8.",
            answer: 37.5,
            within: 1.5,
            unit: "bb",
            explain:
              "$300 ÷ $8 is about 37. You sat down with 150 blinds. Two friends got excited, and now it's a short-stack hand with a long-stack look.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Playing your chips instead of the hand",
          text: "People see $300 in front of them and call a $30 raise with seven-six suited, as if they had 150 blinds. At 37 there isn't enough behind to pay for all the times it misses.",
        },
      ],
    },
    {
      id: "straddle-run",
      title: "Same $200, same flop, four games",
      blocks: [
        {
          kind: "text",
          text: "Ace-jack on the button, one caller, jack-high flop. The only thing that changes is how many people straddled before the cards came out. Each raise is the usual one, counted in whatever the big blind had become.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "ace-jack",
            title: "Top pair, top kicker, $200",
            start: {
              table: { spot: aceJack },
              question: {
                id: "none",
                think: "goal",
                concepts: ["effective-stack", "spr"],
                kind: "choice",
                prompt:
                  "No straddle. You made it $12 over a limp and they called. $27 in the middle, $188 behind. What's the plan for the $188?",
                options: [
                  {
                    id: "bets",
                    label: "Bet for value, and think again if they raise",
                    verdict: "best",
                    why: "Seven pots behind. Worse jacks and eights pay two or three bets. Nobody has said all of it goes in.",
                  },
                  {
                    id: "all",
                    label: "It's all going in, top pair is plenty",
                    verdict: "wrong",
                    why: "When $188 goes in against a rec who only called, a lot of it is two pair and sets.",
                  },
                  {
                    id: "check",
                    label: "Keep it in my pocket and check it down",
                    verdict: "wrong",
                    why: "You'd be giving every worse jack a free night out.",
                  },
                ],
                explain:
                  "100 blinds deep, one raise in. There are three streets of poker coming and you have the button for all of them. You can bet this hand and still be careful with it.",
              },
            },
            twists: [
              {
                id: "one",
                changes: "action",
                from: "start",
                say: "The whale straddles $4, so your raise was $22.",
                table: { spot: aceJackOne },
                question: {
                  id: "one",
                  think: "choose",
                  concepts: ["straddle-depth", "geometric"],
                  kind: "act",
                  prompt: "Same flop, same check. $51 in the middle and $178 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Three and a half pots. Skip a bet and there isn't room for the rest.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.67,
                      verdict: "best",
                      why: "$35. If they call it's $121 in the middle with $143 behind: one more big bet and that's your stack.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "$178 to win $51. The eights and weak jacks go, and they were the customers.",
                    },
                  ],
                  explain:
                    "50 blinds deep. One street has quietly gone missing: this is now a two-bet hand, and the turn bet is the big one.",
                },
                shift:
                  "The hand, the board and the $200 didn't move. The pot doubled before the flop because the blind did, so the end of your stack got closer.",
              },
              {
                id: "two",
                changes: "action",
                from: "last",
                say: "The hijack isn't having that and makes it $8. You raise to $36 and they call.",
                table: { spot: aceJackTwo },
                question: {
                  id: "two",
                  think: "predict",
                  concepts: ["straddle-depth", "commitment"],
                  kind: "choice",
                  prompt:
                    "$79 in the middle, $164 behind. You bet $50 and they shove for $114 more. What now?",
                  hint: "What share of the final pot is that $114?",
                  options: [
                    {
                      id: "call",
                      label: "Call. I need about a third and I've got more",
                      verdict: "best",
                      why: "$114 to play for $407 is 28%. A rec this shallow does it with worse jacks, eights and ten-nine as well as sets.",
                    },
                    {
                      id: "fold",
                      label: "Fold. A rec who raises has two pair",
                      verdict: "wrong",
                      why: "That's the 100-blind read. At two pots deep, people stop folding and stop slowing down with one pair.",
                    },
                    {
                      id: "regret",
                      label: "It depends on their face",
                      verdict: "wrong",
                      why: "It depended on the $36. You signed up for this before the flop.",
                    },
                  ],
                  explain:
                    "25 blinds. The $50 bet and the call go together: if you wouldn't call the shove, don't make the bet. With no straddles you'd have had six pots behind that same bet, and the fold might have been right.",
                },
                shift:
                  "A jack-high flop used to be the start of a conversation. Now it's the end of one: one pair is a hand you play for everything.",
              },
              {
                id: "three",
                changes: "action",
                from: "last",
                say: "And the cutoff, because it's that sort of night, makes it $16. Back before the flop.",
                table: { spot: aceJackThree },
                question: {
                  id: "three",
                  think: "choose",
                  concepts: ["straddle-depth", "commitment", "fold-equity"],
                  kind: "act",
                  prompt:
                    "Three straddles. You're first to act, with $31 in the middle and five people behind you who haven't looked down yet.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Five people behind sounds scary. They have five random hands, and $31 is lying there.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "8% of your stack to invite everyone in, and then you miss two flops in three.",
                    },
                    {
                      id: "forty",
                      act: "raise",
                      to: 40,
                      verdict: "fine",
                      why: "You're not folding afterwards, so you've bet your stack and let them see the first bit cheaply.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "best",
                      why: "Twelve blinds. Everyone folds about half the time, and you're not far behind when one of them doesn't.",
                    },
                  ],
                  explain:
                    "If each of them calls with about the best eighth of their hands (fives and up, decent aces, big kings), all five fold half the time and you pocket $31. When one of them calls you win about 46%, and with the dead money in there that costs you only a few dollars. Two callers is worse, and rare. Add it up and it's worth around $10 a go, nearly all of it from the folds. If this lot never folded an ace or a pair, it'd be worth nothing.",
                },
                shift:
                  "Now there isn't a flop to plan. Ace-jack never changed and neither did your $200. The whole difference is what a blind was worth.",
              },
            ],
            lesson:
              "Three bets, two bets, one bet, none. Each straddle doubles the blind and takes about a street of poker away. Count again **after** the last one goes out.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Say it before you look",
          text: "When the last straddle lands: “It's a ___ dollar blind. I've got ___ of them, and so does ___.” It takes three seconds, and most of the table won't have done it.",
        },
      ],
    },
  ],
  takeaways: [
    "Deep against whom? The smaller of the two stacks, person by person.",
    "Count in the biggest blind that went in. Every straddle cuts your depth in half.",
    "Plan for the stack you expect to be looking at on the river. The short one looks after itself.",
    "If you'd hate to be shoved on, count what's behind before you bet, not after.",
  ],
  drills: [
    {
      id: "three-stacks",
      table: { spot: threeStacks },
      tags: {
        level: 1,
        players: ["rec", "whale"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "whale",
          think: "read",
          concepts: ["effective-stack"],
          kind: "number",
          prompt:
            "The whale started with $600, you with $340. From here on, what's the most the whale can win from you?",
          answer: 328,
          within: 6,
          unit: "$",
          explain:
            "You put $12 in, so you have $328 left. Their other few hundred may as well be in the car.",
        },
        {
          id: "whom",
          think: "goal",
          concepts: ["effective-stack", "value-target"],
          kind: "choice",
          prompt:
            "The button has $83 left, the whale has plenty. You bet $25 into $37. Which stack is this bet building a pot for?",
          options: [
            {
              id: "button",
              label: "The button's: they'll be all in soonest",
              verdict: "wrong",
              why: "They will, and you'll be happy. But $83 goes in whatever size you choose.",
            },
            {
              id: "whale",
              label: "The whale's: there's three streets of money there",
              verdict: "best",
              why: "$328 won't get in on its own. If you want a good share of it, the pot has to start growing now.",
            },
            {
              id: "average",
              label: "Neither: you use the average of the two",
              verdict: "wrong",
              why: "Nobody at this table has the average stack.",
            },
          ],
          explain:
            "The short stack looks after itself. With ace-king on king-high against somebody who hates folding, the big money's in the other seat.",
        },
      ],
    },
    {
      id: "one-straddle",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "count",
          think: "read",
          concepts: ["straddle-depth", "effective-stack"],
          kind: "number",
          prompt:
            "$1/$2. You have $400. The $4 straddler has $260 and nobody else is in. How many blinds deep are you with them, counting in $4s?",
          answer: 65,
          within: 2,
          unit: "bb",
          explain: "Their $260 is the smaller stack, and the blind is $4. 260 ÷ 4 = 65.",
        },
      ],
    },
    {
      id: "five-hundred-blinds",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "how-many",
          think: "read",
          concepts: ["effective-stack", "straddle"],
          kind: "choice",
          prompt:
            "Your friend has $1,000 at $1/$2 and says they're “five hundred blinds deep, baby”. Everybody else has around $240, and someone straddles $4 nearly every hand. How deep are they, most of the time?",
          options: [
            {
              id: "five-hundred",
              label: "500 blinds",
              verdict: "wrong",
              why: "Against their own reflection.",
            },
            {
              id: "two-fifty",
              label: "250 blinds",
              verdict: "wrong",
              why: "You fixed the straddle and forgot the other people.",
            },
            {
              id: "one-twenty",
              label: "120 blinds",
              verdict: "wrong",
              why: "You fixed the other people and forgot the straddle.",
            },
            {
              id: "sixty",
              label: "60 blinds",
              verdict: "best",
              why: "$240 in $4 blinds.",
            },
          ],
          explain:
            "The most they can win from anyone is $240, and the blind is $4. That's a 60-blind game with a very tall pile next to it.",
        },
      ],
    },
    {
      id: "seven-six-straddled",
      table: { spot: sevenSix },
      tags: { level: 2, players: ["reg"], street: "pre" },
      questions: [
        {
          id: "how-deep",
          think: "read",
          concepts: ["straddle-depth"],
          kind: "number",
          prompt:
            "Everyone has $300. Two straddles, and the reg makes it $30. How many times could you win that $30 back from the reg, if you call and they lose everything?",
          answer: 10,
          within: 1,
          unit: "",
          explain:
            "They have $270 left after the raise, plus the $30 in the pot. About ten times what you're paying.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["straddle-depth", "implied-odds"],
          kind: "act",
          prompt: "Seven-six of hearts on the button. $30 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "37 blinds deep, and two straddlers behind you who haven't acted.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“It's only thirty and I've got three hundred.” It misses most flops, and nine more thirties can't pay for that.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "A reg who made it $30 over two straddles has something. You have seven-high.",
            },
          ],
          explain:
            "If nobody had straddled, this raise would be $8, with $292 behind it. That's a call you'd make all night. The cards and the chips are the same; you're being asked to pay nearly four times as much to chase the same stack.",
        },
      ],
    },
    {
      id: "short-normal-deep",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["effective-stack", "straddle-depth"],
          kind: "sort",
          prompt:
            "How deep is each hand really? Call 60 blinds or fewer short, and 150 or more deep.",
          buckets: [
            { id: "short", label: "Short" },
            { id: "middle", label: "In between" },
            { id: "deep", label: "Deep" },
          ],
          items: [
            {
              id: "a",
              label: "$400 each, $1/$2, two straddles",
              in: "short",
              why: "$400 in $8s: 50.",
            },
            { id: "b", label: "$400 each, $1/$2, no straddle", in: "deep", why: "200 blinds." },
            {
              id: "c",
              label: "$2,000 against $250 at $2/$5",
              in: "short",
              why: "$250 is the one that counts: 50.",
            },
            {
              id: "d",
              label: "$1,000 each at $2/$5, one $10 straddle",
              in: "middle",
              why: "$1,000 in $10s: 100.",
            },
            {
              id: "e",
              label: "$1,200 each, $1/$2, one straddle",
              in: "deep",
              why: "Still 300. If you're deep enough, a straddle's only a dent.",
            },
            {
              id: "f",
              label: "$500 each, $1/$2, one straddle",
              in: "middle",
              why: "$500 in $4s: 125.",
            },
          ],
          explain:
            "Two steps each time: find the smaller stack, then divide by the biggest blind posted. How big your own pile looks never comes into it.",
        },
      ],
    },
    {
      id: "fours-two-depths",
      table: { spot: foursTwoDepths },
      tags: {
        level: 3,
        players: ["rec", "whale"],
        street: "pre",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "from-the-raiser",
          think: "read",
          concepts: ["effective-stack", "implied-odds"],
          kind: "choice",
          prompt:
            "Under the gun started with $70 and makes it $12. The whale has $400 like you, and calls. You have pocket fours. If you call and flop a set, whose money makes it worth it?",
          options: [
            {
              id: "raiser",
              label: "The raiser's. They're the one with a hand",
              verdict: "wrong",
              why: "They've got $58 left. Even getting all of it every time, that isn't enough to pay for the flops you miss.",
            },
            {
              id: "whale",
              label: "The whale's",
              verdict: "best",
              why: "$388 behind, and they pay with bottom pair.",
            },
            {
              id: "pot",
              label: "Nobody's in particular. The pot's a good size already",
              verdict: "wrong",
              why: "$27 for your $12. You flop a set one time in eight and a half.",
            },
          ],
          explain:
            "You miss seven and a half times for each hit, at $12 a go: $90. The pot gives you back $27 of it. The other $63 has to come from somebody after the flop, and the raiser hasn't got $63.",
        },
        {
          id: "fours-move",
          think: "choose",
          concepts: ["implied-odds", "effective-stack"],
          kind: "act",
          prompt: "$27 in the middle, $12 to call. The blinds are still behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Right if it were only the raiser. There's a second person in this pot and they're 200 blinds deep with you.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You're 35 blinds deep with one of them and 200 with the other. You're calling for the other.",
            },
            {
              id: "raise",
              act: "raise",
              to: 45,
              verdict: "wrong",
              why: "The $58 goes in with a better hand and the whale calls anyway. Fours don't want either.",
            },
          ],
          explain:
            "Same cards, same $12, and the answer depends on who else came. Take the whale out and it's a fold: a $58 stack can't pay for a set. Give the *whale* the $70 and the raiser the $400 and it's closer than it looks, because then you need a careful person to pay you off.",
        },
      ],
    },
    {
      id: "two-pots",
      table: { spot: kingsTwoPots },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "side",
          think: "read",
          concepts: ["effective-stack", "side-pot"],
          kind: "number",
          prompt:
            "The cutoff was all in for $48 on the flop, and you and the station called. How much more can you still win from the station?",
          hint: "They sat down with $400.",
          answer: 340,
          within: 10,
          unit: "$",
          explain:
            "$400 less the $12 and the $48. The $181 in the middle is settled at showdown between the three of you. This $340 is only between you two.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["effective-stack", "side-pot", "value-bet"],
          kind: "act",
          prompt: "The station checks the turn.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "“Someone's all in, so we check it down.” With nothing, yes. You have kings, and a person with $340 who calls.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "$90. Tens and sixes call, and that money is yours even if the short stack turns over a set.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "They'd call $90 with a ten and again on the river. $340 at once makes even them think.",
            },
          ],
          explain:
            "The short stack is finished; there's no decision left in it. The deep one is the whole reason to keep betting. You bluff a side pot when there's something in it to steal, and you value-bet it whenever worse will call.",
        },
      ],
    },
    {
      id: "ace-queen-changes",
      tags: { level: 2, players: ["whale", "station"], street: "pre" },
      questions: [],
      whatIf: {
        id: "ace-queen",
        title: "Ace-queen, and who's in the pot",
        start: {
          table: { spot: straddled },
          question: {
            id: "start",
            think: "predict",
            concepts: ["effective-stack"],
            kind: "choice",
            prompt:
              "You make it $22 and only the cutoff calls. The flop comes queen-high. How many real bets are left?",
            options: [
              {
                id: "one",
                label: "One, a bit bigger than the pot",
                verdict: "best",
                why: "$66 behind and $51 in the middle.",
              },
              {
                id: "two",
                label: "Two, then a river shove",
                verdict: "wrong",
                why: "You'd have to bet very small to fit three.",
              },
              {
                id: "lots",
                label: "Plenty, you've got $378",
                verdict: "wrong",
                why: "You do. They've got $66.",
              },
            ],
            explain:
              "$22 twice, the $4 straddle and $3 of blinds is $51. The cutoff has $66 left. One bet and a bit, so top pair is going all the way.",
          },
        },
        twists: [
          {
            id: "deep",
            changes: "depth",
            from: "start",
            say: "The cutoff reloads. They have $400 as well.",
            table: { spot: deepCutoff },
            question: {
              id: "deep",
              think: "predict",
              concepts: ["effective-stack", "spr"],
              kind: "choice",
              prompt: "Same raise, same call, same queen-high flop. What changes?",
              options: [
                {
                  id: "flop-size",
                  label: "Your flop bet should be several times bigger",
                  verdict: "wrong",
                  why: "The pot's still $51. Their worse queens still like the same prices.",
                },
                {
                  id: "stop",
                  label: "Top pair bets for value, and stops short of a stack",
                  verdict: "best",
                  why: "$378 behind is over seven times the pot. A station pays you two or three bets; it doesn't put in $378 with a worse queen.",
                },
                {
                  id: "nothing",
                  label: "Nothing: the plan is still to get it all in",
                  verdict: "wrong",
                  why: "The hands that put in $378 here mostly have you beat.",
                },
              ],
              explain:
                "Your first bet is about the same. What's changed is where you're heading: a stack was the target, and now it's a warning.",
            },
            shift:
              "The cards, the raise and the person are the same. The end of the hand moved a long way off.",
          },
          {
            id: "two",
            changes: "action",
            from: "start",
            say: "The cutoff has $88 again. The whale straddles $4 and the hijack puts $8 on top.",
            table: { spot: reStraddled },
            question: {
              id: "two",
              think: "read",
              concepts: ["straddle-depth", "effective-stack"],
              kind: "choice",
              prompt: "The cutoff still calls. How deep are you now?",
              options: [
                {
                  id: "right",
                  label: "50 with the straddlers, 11 with the cutoff",
                  verdict: "best",
                  why: "$400 and $88, in $8s.",
                },
                {
                  id: "old",
                  label: "100 with the straddlers, 22 with the cutoff",
                  verdict: "wrong",
                  why: "That was right one straddle ago.",
                },
                {
                  id: "fifty",
                  label: "50, whoever calls",
                  verdict: "wrong",
                  why: "You fixed the blind and forgot the cutoff's stack again. It's easy to do.",
                },
              ],
              explain:
                "Eleven blinds means the cutoff is all in on your next raise, or as good as. With the other two you still have a hand to play. Two games at one table, before you've picked a number.",
            },
            shift:
              "Nobody's chips changed. The yardstick doubled, so everything measured with it halved.",
          },
        ],
        lesson:
          "Who's in it and what the blind is: two questions, asked again before each hand. Everything else follows.",
      },
    },
  ],
};

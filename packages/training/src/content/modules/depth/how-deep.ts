import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** $1,000 on the button, a straddle in front, and one short stack. */
export const straddled: Spot = {
  id: "depth.aq-straddle",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "As Qs",
  villains: {
    UTG: { type: "whale", notes: "Straddles whenever they can reach the chips." },
    CO: { type: "station", stack: 220 },
  },
  line: { pre: "UTG straddle, HJ fold, CO call" },
};
const noStraddle = vary(straddled, {
  id: "depth.aq-no-straddle",
  line: { pre: "UTG fold, HJ fold, CO call" },
});
const reStraddled = vary(straddled, {
  id: "depth.aq-two-straddles",
  line: { pre: "UTG straddle, HJ straddle, CO call" },
});
const deepCutoff = vary(straddled, {
  id: "depth.aq-deep-cutoff",
  villains: { CO: { stack: 1000 } },
});

/** The same ace-jack and the same $200, with none, one, two and three straddles. */
export const aceJack: Spot = {
  id: "depth.aj-no-straddle",
  hero: "BTN",
  cards: "Ac Jd",
  villains: {
    UTG: { type: "whale", notes: "Puts the straddle out before asking whose button it is." },
    HJ: { type: "rec" },
    CO: { type: "rec" },
  },
  line: { pre: "UTG fold, HJ fold, CO fold" },
};
const aceJackOne = vary(aceJack, {
  id: "depth.aj-one-straddle",
  line: { pre: "UTG straddle, HJ fold, CO fold" },
});
const aceJackTwo = vary(aceJack, {
  id: "depth.aj-two-straddles",
  line: { pre: "UTG straddle, HJ straddle, CO fold" },
});
const aceJackThree = vary(aceJack, {
  id: "depth.aj-three-straddles",
  line: { pre: "UTG straddle, HJ straddle, CO straddle" },
});

const kings: Spot = {
  id: "depth.kk-straddle-limps",
  stack: 300,
  hero: "BTN",
  cards: "Kh Kc",
  villains: { UTG: { type: "rec" }, HJ: { type: "station" }, CO: { type: "rec" } },
  line: { pre: "UTG straddle, HJ call, CO call" },
};

const queenEight: Spot = {
  id: "depth.q8-steal",
  hero: "CO",
  cards: "Qd 8c",
  villains: { UTG: { type: "whale", notes: "“I never fold my straddle.” So far, true." } },
  line: { pre: "UTG straddle, HJ fold" },
};

const myStraddle: Spot = {
  id: "depth.my-straddle",
  hero: "UTG",
  cards: "8h 5h",
  villains: { CO: { type: "reg" } },
  line: { pre: "UTG straddle, HJ fold, CO raise 16, BTN fold, SB fold, BB fold" },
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

const sidePot: Spot = {
  id: "depth.side-pot",
  stack: 300,
  hero: "CO",
  cards: "Qs Js",
  villains: { BTN: { type: "rec" }, BB: { type: "station", stack: 60 } },
  line: {
    pre: "CO raise 12, BTN call, BB allin, CO call, BTN call",
    flop: { cards: "Ad 8c 5h", acts: "" },
  },
};

export const howDeep: Lesson = {
  id: "depth.how-deep",
  title: "How deep are we, really?",
  asks: "I've got $1,000. How much of it is in play?",
  summary: "Depth is counted per person, and in the biggest blind that got posted.",
  teaches: ["effective-stack", "straddle"],
  steps: [
    {
      id: "thousand",
      title: "A thousand dollars, or is it?",
      table: { spot: straddled },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. You have [As Qs] on the button and $1,000 in neat stacks. The {whale} under the gun put out a $10 {straddle} without looking up from their phone. The cutoff, a {station} with $220, calls the $10.\n\nYou're going to raise. Before you pick a number, work out what game you're in.",
        },
        {
          kind: "question",
          question: {
            id: "how-deep",
            think: "read",
            concepts: ["effective-stack", "straddle"],
            kind: "choice",
            prompt: "How deep are you in this hand?",
            options: [
              {
                id: "two-hundred",
                label: "200 big blinds: $1,000 at $2/$5",
                verdict: "wrong",
                why: "That's what you brought to the table. The biggest blind in this pot is $10, and one of the two people in it can't lose $1,000 to you.",
              },
              {
                id: "one-hundred",
                label: "100 blinds: the straddle made it a $10 game",
                verdict: "fine",
                why: "Right about the straddle, and right against the whale. The cutoff only has $220.",
              },
              {
                id: "both",
                label: "100 with the straddler, 22 with the cutoff",
                verdict: "best",
                why: "Two opponents, two answers, both counted in $10s.",
              },
              {
                id: "twenty-two",
                label: "22 blinds: the shortest stack sets it for everyone",
                verdict: "wrong",
                why: "Only for the pot between you and them. The whale has $1,000 and can lose all of it.",
              },
            ],
            explain:
              "Depth isn't something you have. It's something you have **with somebody**, and it's counted in the biggest blind that went in. Change the somebody or the blind and the same $1,000 is a different game.",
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
          text: "Against one opponent, the money in play is the smaller stack: your {effective-stack}. You can't win what they don't have, and they can't win what you've got left over.\n\nWith two opponents there isn't one number. Say you make it $55 and they both come along. Look at what's left for the flop.",
        },
        {
          kind: "math",
          title: "You make it $55 and both call",
          lines: [
            { say: "Three times $55, plus the dead blinds", sum: "55 * 3 + 7", is: 172, unit: "$" },
            { say: "The cutoff has left", sum: "220 - 55", is: 165, unit: "$" },
            { say: "So against them, bets left in pots", sum: "165 / 172", is: 1, unit: ":1" },
            { say: "The whale has left", sum: "1000 - 55", is: 945, unit: "$" },
            { say: "And against them", sum: "945 / 172", is: 5.5, unit: ":1" },
          ],
        },
        {
          kind: "text",
          text: "Flop a queen and you want the cutoff's whole stack in; that's one bet. The same queen against the whale is a hand you bet two or three times with your eyes open.\n\nSame flop, same cards, two plans. So the useful question is **deep against whom?** Usually plan for the one you expect to still be there on the river.",
        },
      ],
    },
    {
      id: "straddles",
      title: "Nobody moved a chip",
      blocks: [
        {
          kind: "text",
          text: "Our game lets people straddle. The first is twice the big blind, the next doubles it, and there can be three. Here's your $200 at $1/$2 as they go out.",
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
            concepts: ["straddle", "effective-stack"],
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
      id: "raise",
      title: "So how much?",
      table: { spot: straddled },
      blocks: [
        {
          kind: "text",
          text: "Back to [As Qs]. What do they have? The cutoff limped for $10 and doesn't raise much, so it's anything with a face, a friend or a matching suit. The whale has two random cards and gets to act **last** before the flop. They'll treat those two cards as an investment to be defended.\n\nYou're miles ahead of both. You'd like to play against one of them, or both for a proper price.",
        },
        {
          kind: "question",
          question: {
            id: "raise-size",
            think: "choose",
            concepts: ["straddle", "value-target", "isolation"],
            kind: "act",
            prompt: "Your move over the $10 straddle and one caller.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Three or four of you see a flop for $10 with nobody having paid for their bad cards.",
              },
              {
                id: "small",
                act: "raise",
                to: 25,
                verdict: "wrong",
                why: "Your usual $2/$5 raise. Tonight it's two and a half blinds, and everyone calls $15 more, the actual blinds included.",
              },
              {
                id: "right",
                act: "raise",
                to: 55,
                verdict: "best",
                why: "Four or five straddles, and a bit for the caller. It's the same raise as ever, counted in the right blind.",
              },
              {
                id: "huge",
                act: "raise",
                to: 150,
                verdict: "wrong",
                why: "Most of the hands you're crushing go away, and even this table starts to have it when they don't.",
              },
            ],
            explain:
              "Take the raise you'd normally make and count it in straddles. A $20 open at $2/$5 is four blinds; four times $10 is $40, and add about $10 to $15 for whoever limped. The hands stay the same, or get a little tighter. **The straddle makes your raises bigger. It doesn't make your cards better.**",
          },
        },
      ],
    },
    {
      id: "straddle-run",
      title: "Same $200, four different games",
      blocks: [
        {
          kind: "text",
          text: "One hand, one stack, one seat. The only thing that changes is how many people straddle before the cards come out.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "ace-jack",
            title: "Ace-jack on the button, $200",
            start: {
              table: { spot: aceJack },
              question: {
                id: "none",
                think: "choose",
                concepts: ["effective-stack", "open-raise"],
                kind: "act",
                prompt: "No straddle. Folded to you, and only the blinds are left.",
                options: [
                  {
                    id: "ten",
                    act: "raise",
                    to: 10,
                    verdict: "best",
                    why: "Five blinds, an ordinary raise at this table.",
                  },
                  {
                    id: "eighteen",
                    act: "raise",
                    to: 18,
                    verdict: "fine",
                    why: "If they call $18 as happily as $10, take it. Most tables don't.",
                  },
                  {
                    id: "thirty",
                    act: "raise",
                    to: 30,
                    verdict: "wrong",
                    why: "Fifteen blinds to win $3. The hands that call are the ones you didn't want.",
                  },
                  {
                    id: "all-in",
                    act: "allin",
                    verdict: "wrong",
                    why: "$200 to win $3. When it's called you'll wish it hadn't been.",
                  },
                ],
                explain:
                  "100 blinds deep. There are three streets of poker coming and you'll have the button for all of them, so there's no rush.",
              },
            },
            twists: [
              {
                id: "one",
                changes: "action",
                from: "start",
                say: "The whale straddles $4. Same folds, back to you.",
                table: { spot: aceJackOne },
                question: {
                  id: "one",
                  think: "choose",
                  concepts: ["straddle", "effective-stack"],
                  kind: "act",
                  prompt: "There's $7 in the middle, and the straddler acts after you.",
                  options: [
                    {
                      id: "ten",
                      act: "raise",
                      to: 10,
                      verdict: "wrong",
                      why: "Two and a half times the straddle. The whale gets the last word, for $6 more with any two cards, and the blinds may come too.",
                    },
                    {
                      id: "eighteen",
                      act: "raise",
                      to: 18,
                      verdict: "best",
                      why: "Four and a half straddles. It's the $10 raise again in new money.",
                    },
                    {
                      id: "forty-five",
                      act: "raise",
                      to: 45,
                      verdict: "wrong",
                      why: "Nearly a quarter of your stack before you've seen a card. You have ace-jack, not kings.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "50 blinds is a lot to push at $7.",
                    },
                  ],
                  explain:
                    "50 blinds. The raise grew because the blind did. After $18 and one call there's about $39 in the pot and $182 behind: enough for two good bets, not three.",
                },
                shift:
                  "The size moved, the hand didn't. What you've quietly lost is a street: this is now a two-bet hand.",
              },
              {
                id: "two",
                changes: "action",
                from: "last",
                say: "The hijack isn't having that, and makes it $8.",
                table: { spot: aceJackTwo },
                question: {
                  id: "two",
                  think: "choose",
                  concepts: ["straddle", "commitment"],
                  kind: "act",
                  prompt: "Two straddles, $15 in the middle, the cutoff folds.",
                  options: [
                    {
                      id: "eighteen",
                      act: "raise",
                      to: 18,
                      verdict: "wrong",
                      why: "Barely two straddles. Four people get to see a flop with random cards.",
                    },
                    {
                      id: "thirty",
                      act: "raise",
                      to: 30,
                      verdict: "best",
                      why: "Bit under four straddles, and one call leaves you two and a half pots behind. Flop a pair and the money's going in.",
                    },
                    {
                      id: "eighty",
                      act: "raise",
                      to: 80,
                      verdict: "wrong",
                      why: "Too much to fold after, and not enough to be a shove. If you're putting in $80, you're putting in $200.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "fine",
                      why: "A bit much at 25 blinds, but far from silly against two random hands.",
                    },
                  ],
                  explain:
                    "25 blinds. $30 is 15% of your stack, so you can still fold if one of the blinds wakes up with a monster. After a call there's about $67 out there and $170 behind.",
                },
                shift:
                  "A jack-high flop used to be the start of a conversation. Now it's the end of one: one pair is a hand you play for everything.",
              },
              {
                id: "three",
                changes: "action",
                from: "last",
                say: "And the cutoff, because it's that sort of night, makes it $16.",
                table: { spot: aceJackThree },
                question: {
                  id: "three",
                  think: "choose",
                  concepts: ["straddle", "commitment", "fold-equity"],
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
                      why: "Twelve blinds. Everyone folds a good share of the time, and you're in fair shape when they don't.",
                    },
                  ],
                  explain:
                    "12½ blinds. If each of them calls with about the best eighth of their hands (fives and up, decent aces, big kings), all five fold half the time and you pocket $31. When you're called, you win a bit over half. That's worth around $20 on average, and there's no hard decision left to get wrong.",
                },
                shift:
                  "Ace-jack never changed and neither did your $200. $10, $18, $30, all in: the whole difference is what a blind was worth.",
              },
            ],
            lesson:
              "Each straddle doubles the blind and takes about a street of poker away. Count again **after** the last one goes out, then play the game you're actually in.",
          },
        },
      ],
    },
    {
      id: "straddler",
      title: "The person who did it",
      table: { spot: straddled },
      blocks: [
        {
          kind: "text",
          text: "A straddler isn't stronger for having straddled. It's two cards they haven't seen, bought at double price. So a call from them means less than a call from anybody else: half the time it's “well, I've already got ten in”.\n\nThere's a temptation to answer with more hands. They're wide, so you go wide. But a random hand that never folds isn't something you can steal from. What beats it is a better hand and a bigger bet.",
        },
        {
          kind: "question",
          question: {
            id: "what-to-change",
            think: "goal",
            concepts: ["straddle", "exploit"],
            kind: "choice",
            prompt:
              "The whale straddles every orbit and calls almost any raise to protect it. What do you change?",
            options: [
              {
                id: "more-hands",
                label: "Raise a lot more hands, they're defending rubbish",
                verdict: "wrong",
                why: "You'd be building pots with your own rubbish, half as deep, against somebody who won't fold it.",
              },
              {
                id: "bigger",
                label: "Raise the same good hands, and make them pay more",
                verdict: "best",
                why: "They're paying to play bad cards against your good ones. Put the price up.",
              },
              {
                id: "limp",
                label: "Limp along and try to outplay them after the flop",
                verdict: "wrong",
                why: "At 50 blinds there's less “after the flop” than you think, and they don't fold there either.",
              },
              {
                id: "straddle-back",
                label: "Straddle too, so it's even",
                verdict: "wrong",
                why: "It's even in the sense that you're now both paying double for random cards.",
              },
            ],
            explain:
              "You make your money from the difference between your cards and theirs. Bigger raises with good hands widen it. Extra hands shrink it.",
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
    "Straddles make your raises bigger. They don't add hands.",
    "Plan for the stack you expect to be looking at on the river.",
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
          concepts: ["straddle", "effective-stack"],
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
      id: "kings-limps",
      table: { spot: kings },
      tags: { level: 1, players: ["rec", "station"], street: "pre" },
      questions: [
        {
          id: "raise",
          think: "choose",
          concepts: ["straddle", "isolation"],
          kind: "act",
          prompt: "A $4 straddle and two calls. You've got kings and $300.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Five people and a pair of kings. You'll find out who has two pair when they tell you.",
            },
            {
              id: "twelve",
              act: "raise",
              to: 12,
              verdict: "wrong",
              why: "Normal at $1/$2, three times the blind here. You'll get called in four places.",
            },
            {
              id: "thirty",
              act: "raise",
              to: 30,
              verdict: "best",
              why: "Five straddles and a bit for each caller. One or two come along and they've paid.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$300 to win $15. They'd have given you $30 with hands that can't stand this.",
            },
          ],
          explain:
            "Count from the $4. Four or five of those plus one for each limper lands around $25 to $30. Going a little bigger is fine with a station in there.",
        },
      ],
    },
    {
      id: "queen-eight",
      table: { spot: queenEight },
      tags: { level: 2, players: ["whale"], street: "pre" },
      questions: [
        {
          id: "steal",
          think: "choose",
          concepts: ["straddle", "fold-equity"],
          kind: "act",
          prompt: "Folded to you in the cutoff, with a straddler who hasn't folded one yet.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You'd be stealing from the one person who doesn't let you.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Now the button and both blinds get a price as well, and you've still got queen-eight.",
            },
            {
              id: "raise",
              act: "raise",
              to: 16,
              verdict: "wrong",
              why: "Against somebody who gives up half their straddles, yes. This one's been clear about it.",
            },
          ],
          explain:
            "They have a random hand, and queen-eight is a bit better than random. But you'd need them to fold, or to be deep and have the button for sure. You have neither. Wait three hands and raise something that likes being called.",
        },
      ],
    },
    {
      id: "defending",
      table: { spot: myStraddle },
      tags: { level: 2, players: ["reg"], street: "pre" },
      questions: [
        {
          id: "defend",
          think: "choose",
          concepts: ["straddle", "pot-odds", "realize-equity"],
          kind: "act",
          prompt:
            "This time you straddled. The reg makes it $16, everyone folds, and it's $12 more to you.",
          hint: "The $4 is in the pot now. Would you call $12 with this if it had never been yours?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Eight-high, first to act for three streets, 50 blinds. The $4 was the price of having some fun.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd win about 36% if you could see all five cards, and you need 34%. You won't see all five cards. Most flops miss you and they'll bet.",
            },
            {
              id: "raise",
              act: "raise",
              to: 50,
              verdict: "wrong",
              why: "A quarter of the stack with eight-high. Perhaps against somebody who raises everything; a reg in the cutoff has a hand often enough.",
            },
          ],
          explain:
            "It feels like defending your money. It stopped being your money when it crossed the line. With $600 each you could make a case for seeing a flop; with 49 blinds left, a small flush doesn't get paid enough to cover the misses.",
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
          concepts: ["effective-stack", "straddle"],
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
      id: "side-pot",
      table: { spot: sidePot },
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "3bet",
        multiway: true,
      },
      questions: [
        {
          id: "who-folds",
          think: "predict",
          concepts: ["effective-stack", "bluff"],
          kind: "choice",
          prompt:
            "The station shoved $60, you and the button called, and you've missed. There's $181 in the middle. If you bet $90 and the button folds, what have you won?",
          options: [
            {
              id: "pot",
              label: "The $181 that's in the middle",
              verdict: "wrong",
              why: "The station can't fold. They're all in and going to showdown.",
            },
            {
              id: "nothing-yet",
              label: "Nothing yet, with one hand still to beat",
              verdict: "best",
              why: "You've removed one hand from the race and still have queen-high in it.",
            },
            {
              id: "side",
              label: "Only what's in the side pot",
              verdict: "fine",
              why: "True, and there's $0 in it.",
            },
          ],
          explain:
            "The $181 is the main pot and one of the people in it has no chips left. A bet can only win what's in the side pot, which so far is nothing.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["effective-stack", "bluff"],
          kind: "act",
          prompt: "Your move, with the button still to act.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You need a card, and betting doesn't deal you one.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Best case, the button folds a hand that might have beaten the station for you, and you lose at showdown anyway.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$240 to win an empty side pot.",
            },
          ],
          explain:
            "When somebody's all in and the side pot's empty, a bluff has almost nothing to win. Bet if you can beat the station's hands and want the button's money too. Queen-high does neither.",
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
              "You make it $55 and only the cutoff calls. The flop comes queen-high. How many real bets are left?",
            options: [
              {
                id: "one",
                label: "One, about the size of the pot",
                verdict: "best",
                why: "$165 behind and about $127 in the middle.",
              },
              {
                id: "two",
                label: "Two, then a river shove",
                verdict: "wrong",
                why: "You'd have to bet very small to fit three.",
              },
              {
                id: "lots",
                label: "Plenty, you've got $945",
                verdict: "wrong",
                why: "You do. They've got $165.",
              },
            ],
            explain:
              "$55 twice, the $10 straddle and $7 of blinds is $127. The cutoff has $165 left. One bet and a bit, so top pair is going all the way.",
          },
        },
        twists: [
          {
            id: "deep",
            changes: "depth",
            from: "start",
            say: "The cutoff reloads. They have $1,000 as well.",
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
                  why: "The pot's still $127. Their worse queens still like the same prices.",
                },
                {
                  id: "stop",
                  label: "Top pair bets for value, and stops short of a stack",
                  verdict: "best",
                  why: "$945 behind is over seven times the pot. A station pays you two or three bets; it doesn't put in $945 with a worse queen.",
                },
                {
                  id: "nothing",
                  label: "Nothing: the plan is still to get it all in",
                  verdict: "wrong",
                  why: "The hands that put in $945 here have you beat.",
                },
              ],
              explain:
                "Your first bet is the same. What's changed is where you're heading: a stack was the target, and now it's a warning.",
            },
            shift:
              "The cards, the raise and the person are the same. The end of the hand moved a long way off.",
          },
          {
            id: "none",
            changes: "action",
            from: "start",
            say: "Back to the short cutoff, and this time the whale folds. No straddle.",
            table: { spot: noStraddle },
            question: {
              id: "none",
              think: "choose",
              concepts: ["isolation", "effective-stack"],
              kind: "act",
              prompt: "The cutoff limps for $5. How much?",
              options: [
                {
                  id: "fifteen",
                  act: "raise",
                  to: 15,
                  verdict: "fine",
                  why: "It works, and it's a bit polite to somebody who calls anything.",
                },
                {
                  id: "thirty",
                  act: "raise",
                  to: 30,
                  verdict: "best",
                  why: "Four or five blinds plus the limper. In $5s this time.",
                },
                {
                  id: "fifty-five",
                  act: "raise",
                  to: 55,
                  verdict: "fine",
                  why: "Eleven blinds. Big, but a station with $220 may well not mind.",
                },
              ],
              explain:
                "The blind is $5 again, so the ordinary raise is about half what it was. Against a real station more is fine; what matters is that you noticed the number moved.",
            },
            shift:
              "Your hand and their habits didn't change. The yardstick did, so the raise shrank with it.",
          },
          {
            id: "two",
            changes: "action",
            from: "start",
            say: "Now the whale straddles $10 and the hijack straddles $20 on top.",
            table: { spot: reStraddled },
            question: {
              id: "two",
              think: "choose",
              concepts: ["straddle", "commitment"],
              kind: "act",
              prompt: "The cutoff still calls. It's $20 to you with $57 in the middle.",
              options: [
                {
                  id: "fifty-five",
                  act: "raise",
                  to: 55,
                  verdict: "wrong",
                  why: "It was right a minute ago. Over a $20 blind it's an open invitation.",
                },
                {
                  id: "hundred",
                  act: "raise",
                  to: 100,
                  verdict: "best",
                  why: "Four straddles and one for the caller. The cutoff has $220 in all, so if they call, half their stack is in.",
                },
                {
                  id: "all-in",
                  act: "allin",
                  verdict: "wrong",
                  why: "50 blinds with ace-queen, and both straddlers still to look at their cards.",
                },
              ],
              explain:
                "Now $1,000 is 50 blinds and the cutoff's $220 is 11. With them you're playing a one-street hand. If either straddler re-raises you, that's a real decision, and you'd fold to a quiet one.",
            },
            shift:
              "The raise doubled because the blind did. Notice you'd still raise the same hand; you just can't call it a small pot any more.",
          },
        ],
        lesson:
          "Who's in it and what the blind is: two questions, asked again before each hand. Everything else follows.",
      },
    },
    {
      id: "buy-in",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "plan",
          think: "goal",
          concepts: ["straddle", "deep"],
          kind: "choice",
          prompt:
            "It's Friday, $1/$2, and at least one person straddles nearly every hand. You like playing suited hands on the button and seeing turns. What do you do about it?",
          options: [
            {
              id: "two-hundred",
              label: "Sit with $200, that's 100 blinds",
              verdict: "wrong",
              why: "It's 50 most hands and 25 when they re-straddle. The game you like has gone.",
            },
            {
              id: "four-hundred",
              label: "Sit with $400 if that's comfortable, so it plays like 100",
              verdict: "best",
              why: "Now it's the game you wanted, at least against anyone else who has it.",
            },
            {
              id: "same-hands",
              label: "Sit with $200 and play the suited hands anyway",
              verdict: "wrong",
              why: "They need money behind to pay for the misses, and it isn't there.",
            },
            {
              id: "short-game",
              label: "Sit with $200 and play a big-pair, big-card game",
              verdict: "fine",
              why: "Also a good answer. It's a different style and it works; you just give up the seven-sixes.",
            },
          ],
          explain:
            "Either bring enough for the hands you like, or like the hands that suit what you brought. Only buy in for an amount you're fine losing. Scared $400 plays worse than relaxed $200.",
        },
      ],
    },
  ],
};

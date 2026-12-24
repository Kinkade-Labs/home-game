import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { blind, sevenFive, sixFive, sixFiveChecked, sixFiveDry, sixFiveThreeWay } from "./spots";

const facing = (cards: string, bet: number) => ({
  flop: { cards, acts: `BB check, CO bet ${bet}` },
});

const queenJackDry = blind("qj-dry", "Qc Jc", facing("As Qd 3c", 12));
const queenTenAir = blind("qt-air", "Qh Th", {
  flop: { cards: "8h 6c 3s", acts: "BB check, CO check" },
  turn: { card: "2d", acts: "" },
});
const eightSix = blind("86", "8s 6s", facing("8h 6c 3s", 12));

const jackTen = blind("jt-open", "Jc Td", facing("9s 8d 3c", 10));
const kingEight = blind("k8-ace", "Kh 8h", facing("Ad Jc 5s", 12));
const sixes = blind("66-king", "6d 6s", {
  flop: { cards: "Ks 7h 2c", acts: "BB check, CO bet 10, BB call" },
  turn: { card: "Jd", acts: "BB check, CO bet 30" },
});
const threes = vary(blind("33-set", "3c 3d", facing("9s 7s 3h", 14)), {
  id: "out-of-position.33-set",
  villains: {
    CO: {
      notes:
        "Bets most flops after raising. Called two raises tonight with a pair bigger than the board, one to $50 and one to $110.",
    },
  },
});
const eightsAce = blind("t8-ace", "Tc 8c", {
  flop: { cards: "Ah 8d 4s", acts: "BB check, CO check" },
  turn: { card: "2c", acts: "" },
});

const aceJackNit: Spot = {
  id: "out-of-position.aj-blind-nit",
  stack: 300,
  hero: "BB",
  cards: "Ah Jd",
  villains: { UTG: { type: "nit", notes: "Second raise they've made tonight." } },
  line: {
    pre: "UTG raise 10, BB call",
    flop: { cards: "Js 7c 2d", acts: "BB check, UTG bet 15, BB call" },
    turn: { card: "4h", acts: "BB check, UTG bet 45" },
  },
};

const queenJackCrowd: Spot = {
  id: "out-of-position.qj-blind-crowd",
  stack: 300,
  hero: "BB",
  cards: "Qs Js",
  villains: {
    CO: { type: "rec", notes: "Bets most flops against one person. Checks a lot into two." },
    BTN: { type: "station" },
  },
  line: {
    pre: "CO raise 10, BTN call, BB call",
    flop: { cards: "Qh 9d 4s", acts: "BB check, CO bet 20, BTN fold" },
  },
};

const tenNine = blind("t9-walk", "Ts 9s", {
  flop: { cards: "8s 7d 2c", acts: "BB check, CO bet 12, BB raise 45, CO call" },
  turn: { card: "Kh", acts: "BB check, CO check" },
  river: { card: "6d", acts: "" },
});

export const fromTheBlinds: Lesson = {
  id: "out-of-position.from-the-blinds",
  title: "Big blind, after the flop",
  asks: "I defended. Now I'm first with a bad hand. What's the plan?",
  summary: "Fold the high dry flops, fight for the low ones, and pick up what they give away.",
  teaches: ["probe"],
  needs: ["out-of-position.what-it-costs"],
  steps: [
    {
      id: "defended",
      title: "The seat you're in most",
      table: { spot: sixFive },
      blocks: [
        {
          kind: "text",
          text: "You can choose not to raise from up front. You can't choose not to have a big blind. Every orbit you put in $2, somebody makes it $10, the price is all right, and you call with something like [6h 5h]. Now you're first, and they've got the better cards on average.\n\nSo it's the last lesson with one thing turned round: **they** raised and you came along. They'll usually bet if you check, so you check nearly everything. The flop is [8h 6c 3s], and they bet $12.",
        },
        {
          kind: "question",
          question: {
            id: "sixes",
            think: "choose",
            concepts: ["showdown-value", "out-of-position"],
            kind: "act",
            prompt: "Second pair, no kicker to speak of. $12 to call, $33 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "It feels small. It beats about half of what bets here, and you only need a bit over a quarter.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "A-Q and K-J bet this flop too. You have a pair and they don't.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.75,
                verdict: "wrong",
                why: "A-Q folds, which is nice for one second. Nines and up don't, and your hand can't stand it.",
              },
            ],
            explain:
              "They raised with big cards and good pairs, and this flop has an eight, a six and a three on it. About half of the hands that bet here have no pair at all, and that's from somebody who checks a few of their misses. Sixes win about half the time and you only need 27%.",
          },
        },
      ],
    },
    {
      id: "whose-flop",
      title: "Two kinds of flop",
      table: { spot: sixFive },
      blocks: [
        {
          kind: "text",
          text: "You've got more small pairs, more {suited-connector|suited connectors} and more bits and pieces than the raiser. They've got more aces, more kings and all the big pairs. So before you look at your own hand, look at the flop and ask which list it came from.",
        },
        {
          kind: "compare",
          head: ["", "[As Qd 3c]", "[8h 6c 3s]"],
          rows: [
            ["Raiser has a pair or better", "About 3 in 4", "About 1 in 4"],
            ["Two pair or better, them", "15 hands", "6 hands"],
            ["Two pair or better, you", "14 hands", "11 hands"],
          ],
          note: "Counted from a cutoff raise of about 16% of hands and a big blind call of about 23%. Your list is the longer one, so on ace-high your big hands are spread much thinner.",
        },
        {
          kind: "text",
          text: "On ace-queen-three they hit, over and over. That's {range-advantage}, and it means their bet is mostly telling the truth.\n\nOn eight-six-three nobody's thrilled. The difference is that they'll often bet it anyway, because they raised, and now about half of those bets have nothing behind them.",
        },
        {
          kind: "question",
          question: {
            id: "sort-flops",
            think: "read",
            concepts: ["range-advantage", "board-texture"],
            kind: "sort",
            prompt:
              "You called from the big blind. Which flops miss a cutoff raiser most of the time?",
            buckets: [
              { id: "theirs", label: "Hits them often" },
              { id: "misses", label: "Misses them often" },
            ],
            items: [
              {
                id: "kq4",
                label: "[Ks Qh 4d]",
                in: "theirs",
                why: "About seven in ten have paired it. It's made of their cards.",
              },
              {
                id: "765",
                label: "[7c 6d 5h]",
                in: "misses",
                why: "Three in four have no pair, and you're the one with 9-8 and 7-6.",
              },
              { id: "aj5", label: "[Ad Jc 5s]", in: "theirs", why: "Any ace, any jack." },
              {
                id: "554",
                label: "[5s 5d 4h]",
                in: "misses",
                why: "A-K has ace-high. So does A-Q. Quite the festival.",
              },
              {
                id: "985",
                label: "[9d 8d 5c]",
                in: "misses",
                why: "Two in three missed. The straights and two pairs lean your way.",
              },
              { id: "aq3", label: "[As Qd 3c]", in: "theirs", why: "Three in four hit something." },
            ],
            explain:
              "High cards help the hands people raise. Low, connected cards help the hands people call with. That's most of what you need to know, and you can see it before you look at your cards.",
          },
        },
      ],
    },
    {
      id: "high-and-dry",
      title: "High and dry: small losses, no speeches",
      table: { spot: queenJackDry },
      blocks: [
        {
          kind: "text",
          text: "This is the unglamorous job. On ace-high, king-high and two-big-card flops, most of your hands just go. No “they always bet here”, no “I'll represent the ace”. It was $8.\n\nWhat stays is a pair, or a draw to something good. Here's [Qc Jc] on [As Qd 3c].",
        },
        {
          kind: "question",
          question: {
            id: "qj-dry",
            think: "choose",
            concepts: ["showdown-value", "range-advantage"],
            kind: "act",
            prompt: "$12 to call, $33 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Against someone who only bets an ace, perfect. This one bets most flops.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "One call. They have an ace a lot, and K-J, tens and nines the rest of the time.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "Aces call, worse folds. And there are a lot of aces.",
              },
            ],
            explain:
              "It's close. If it got checked down you'd win four times in ten, and you need 27%. Then the seat takes most of that back, because quite often there's a second bet and you're folding to it. Call the first one from somebody who bets most flops. On a blank turn with another real bet, let it go: people who bet twice on ace-queen-three aren't usually making it up.",
          },
        },
      ],
    },
    {
      id: "low-and-connected",
      title: "Low and connected: here's your fight",
      table: { spot: sevenFive },
      blocks: [
        {
          kind: "text",
          text: "Back to [8h 6c 3s], this time with [7h 5h]. Any nine or any four makes a straight. They bet $12, as they do.\n\nYou've been on the wrong end of a {check-raise}: you bet your missed ace-queen, the quiet person in the blind makes it four times as much, and you hate it. This is the board to do that to somebody else.",
        },
        {
          kind: "question",
          question: {
            id: "seven-five",
            think: "choose",
            concepts: ["check-raise", "fold-equity"],
            kind: "act",
            prompt:
              "$12 to call, $33 in the middle, $290 behind. This one bets most flops after raising.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Eight cards make you a straight, on the flop where they miss most.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "The price is close to right. You'll have to hit it, though, and you're leaving their A-Q a chance to win.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.73,
                verdict: "best",
                why: "About half of the hands that bet have nothing. Make them say so.",
              },
            ],
            explain:
              "Do the sum. $45 to win $33 has to work 58% of the time if you can never win when they call. Our rec folds a bit over half, so it nearly pays for itself with nothing. And you do win when they call, about a third of the time. In our bots' hands the raise makes about twice what the call does.",
          },
        },
        {
          kind: "text",
          text: "The big hands do the same thing here: [8s 6s], a set of threes, sometimes an eight with an ace. They raise too, for the other reason. It keeps you honest without even trying: on this board you really do have it quite often.\n\nIt depends on one habit, betting flops they missed. Somebody who checks A-Q on this board and bets nines has already done the sorting for you. Against them, the seven-five just calls.\n\nWhat happens after they call your raise gets its own lesson. The short version: with no pair and no straight on the turn, you're usually done.",
        },
      ],
    },
    {
      id: "they-check-behind",
      title: "Then they check, and it's yours",
      table: { spot: queenTenAir },
      blocks: [
        {
          kind: "text",
          text: "Sometimes they don't bet. You checked, they checked, and the turn's the [2d]. A raiser who usually bets has just told you they don't have much, and they'd rather not discuss it.",
        },
        {
          kind: "question",
          question: {
            id: "who-checks",
            think: "read",
            concepts: ["capped", "range"],
            kind: "pick",
            prompt: "Which hands does this person check behind on [8h 6c 3s]?",
            options: [
              {
                id: "ak",
                label: "[Ad Kc]",
                right: true,
                why: "Missed, and happy with a free card.",
              },
              {
                id: "kj",
                label: "[Ks Jd]",
                right: true,
                why: "The same, with less to be happy about.",
              },
              {
                id: "nines",
                label: "[9c 9h]",
                right: false,
                why: "They bet that at once. Every overcard scares it.",
              },
              {
                id: "eights",
                label: "[8d 8c]",
                right: false,
                why: "Now and then. Most people can't wait.",
              },
              {
                id: "sevens",
                label: "[7s 7d]",
                right: true,
                why: "Some of the time. Not sure it's good, not ready to find out.",
              },
              {
                id: "aces",
                label: "[Ac As]",
                right: false,
                why: "One in ten, to be clever. The rest bet.",
              },
            ],
            explain:
              "Big cards that missed, mostly, and a few middling pairs. You can bet at that with a pair, and with some hands that have nothing.",
          },
        },
        {
          kind: "question",
          question: {
            id: "queen-ten-turn",
            think: "choose",
            concepts: ["probe", "bluff"],
            kind: "act",
            prompt: "You have [Qh Th]. No pair. $21 in the middle, and it's on you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "No harm in it. A-K wins the pot for free, though, and it was about to let go.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "$14 to win $21 has to work four times in ten. K-J, A-T and friends let go a lot more often than that.",
              },
              {
                id: "big",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "The hands that fold to $40 fold to $14. The sevens were calling both.",
              },
            ],
            explain:
              "That's a {probe}: betting the turn after the raiser gave up the flop. Don't do it with everything. Some of them check middle pairs and weak aces, and those call once. If you get called, you've learned who it was. Stop.",
          },
        },
      ],
    },
    {
      id: "three-way",
      title: "With a third person along",
      table: { spot: sixFiveThreeWay },
      blocks: [
        {
          kind: "text",
          text: "Closing the action for a discount means other people did it first, so blind pots are often three- or four-way. Same [6h 5h], same flop. The cutoff bet $20 into **two** of you, and the button called.\n\nEverything that made your pair good has gone. The raiser bets less rubbish into two people. The button needed something to call. And you still have to be first on the turn.",
        },
        {
          kind: "question",
          question: {
            id: "six-five-crowd",
            think: "choose",
            concepts: ["multiway", "showdown-value"],
            kind: "act",
            prompt: "$20 to call, $71 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Pair of sixes, two people interested. Heads-up it was a call for a reason that isn't here.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It's close. The price is 22%, you'd win about 27% if it got checked down, and nobody can raise behind you. You'll have to guess on the turn, though.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.75,
                verdict: "wrong",
                why: "Two people have to fold. One of them raised before the flop and the other has just called.",
              },
            ],
            explain:
              "This is line four of the approach: beat both of them, not the one you're looking at.\n\nThe check-raise still exists in a crowd, with 8-6 and threes. The bluffs mostly don't, since two people have to miss at once. So [7h 5h], which was a raise a minute ago, is now a **call**: it wins a third of the time for a fifth of the money, and there are two people to pay for the straight. Play the good hands hard, take the draws at the price, and let the little pairs go.",
          },
        },
      ],
    },
    {
      id: "three-jobs",
      title: "The big blind on one page",
      table: { spot: sixFive },
      blocks: [
        {
          kind: "compare",
          head: ["They…", "Flop suits them", "Flop misses them"],
          rows: [
            [
              "Bet",
              "Fold most. Call once with a pair",
              "Call with any pair. Raise big hands and good draws",
            ],
            [
              "Bet again",
              "Fold most of what's left",
              "Keep going with an eight or better, and good draws",
            ],
            [
              "Check behind",
              "Careful: weak aces hide here",
              "Bet a pair for value, and some nothing",
            ],
          ],
          note: "Heads-up, against somebody who bets most flops. Shift everything towards folding for a {nit}, or for a third player.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I've already got ten in”",
          text: "Then it belongs to the pot. The big blind loses money for everybody, including people who are very good at this. You're trying to lose less of it: small folds, often, and a real fight on the few flops worth one.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Six-five, all evening",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "blind",
            title: "Defending six-five",
            start: {
              table: { spot: sixFive },
              question: {
                id: "start",
                think: "choose",
                concepts: ["showdown-value"],
                kind: "act",
                prompt: "[8h 6c 3s]. They bet $12 into $21.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "They miss this one more often than they hit it.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Pair against mostly no pair, at 27%.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.75,
                    verdict: "wrong",
                    why: "It folds what you beat.",
                  },
                ],
                explain: "A small pair on a flop that wasn't made for them.",
              },
            },
            twists: [
              {
                id: "dry",
                changes: "board",
                from: "start",
                say: "The flop is [As Qd 3c].",
                table: { spot: sixFiveDry },
                question: {
                  id: "dry",
                  think: "choose",
                  concepts: ["range-advantage"],
                  kind: "act",
                  prompt: "Six-high. They bet the same $12.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Nothing, on their board. Think about the button, it's only two hands away.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Floating from first position. You'd have to bluff the turn into someone with an ace.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.75,
                      verdict: "wrong",
                      why: "Seven-five could do this on eight-six-three. Here three in four have a pair, and it's often aces.",
                    },
                  ],
                  explain:
                    "A lot of your flops will look like this one. It should take you a second and a half.",
                },
                shift:
                  "Same cards, same person, same $12. The flop swapped sides, and it took your pair with it.",
              },
              {
                id: "two-pair",
                changes: "cards",
                from: "start",
                say: "Back to [8h 6c 3s], and you've got [8s 6s].",
                table: { spot: eightSix },
                question: {
                  id: "two-pair",
                  think: "choose",
                  concepts: ["check-raise", "value-target"],
                  kind: "act",
                  prompt: "Two pair, $12 to call, $33 in the middle.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Lets A-Q catch a queen and pay you. Also lets nines catch a scare and stop.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.73,
                      verdict: "best",
                      why: "Nines, tens and jacks aren't folding to one raise. Start now, $290 is a long way.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$290 into $33 gets a call from a set and nobody else.",
                    },
                  ],
                  explain:
                    "Yes, most of what they have folds. It had nothing to pay you with. The {overpair|overpairs} do, and the pot needs a head start to get their stack in.",
                },
                shift:
                  "The read didn't move: mostly misses, a few overpairs. Sixes wanted the misses to stay. Two pair wants the overpairs to pay.",
              },
              {
                id: "checked",
                changes: "action",
                from: "start",
                say: "Six-five of hearts again. This time they check behind, and the turn's a [2d].",
                table: { spot: sixFiveChecked },
                question: {
                  id: "checked",
                  think: "choose",
                  concepts: ["probe", "thin-value"],
                  kind: "act",
                  prompt: "$21 in the middle. You're first.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You're often winning. You're also letting A-K look at a river for free.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.55,
                      verdict: "best",
                      why: "Fives, fours and a stubborn ace call. The other overcards fold, and they had six outs each.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "A pair of sixes isn't a $30 hand. Only better ones call that.",
                    },
                  ],
                  explain:
                    "The same second pair that could only call a minute ago is now probably the best hand. The bet that wasn't made is what promoted it.",
                },
                shift:
                  "You went from calling to betting without improving. What changed is that they had a chance to bet a good hand and passed.",
              },
            ],
            lesson:
              "Fold it, call it, raise it, bet it. The cards told you less than two other things: whose flop it was, and what they did when you checked.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Whose flop is it? Ask before you look at your hand.",
    "High and dry, fold and move on. Low and connected, that's where you check-raise.",
    "When they check behind, bet your pairs and some of your nothing. Once.",
    "Add a third player and the bluffs and little pairs go first.",
  ],
  drills: [
    {
      id: "k8-ace-high",
      table: { spot: kingEight },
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
          concepts: ["range-advantage"],
          kind: "act",
          prompt: "[Kh 8h] on [Ad Jc 5s]. They bet $12 into $21.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "King-high on ace-jack. Next hand." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "To see what? A king gives you second best, and you'd pay to find that out.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You're telling someone with an ace that you've got an ace.",
            },
          ],
          explain:
            "It's ten dollars before the flop and nothing after it. Do this quickly and often, and the seat stops being expensive.",
        },
      ],
    },
    {
      id: "jt-open-ended",
      table: { spot: jackTen },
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
          id: "misses",
          think: "read",
          concepts: ["range-advantage", "range"],
          kind: "choice",
          prompt:
            "They raised from the cutoff and bet $10 on [9s 8d 3c], as they do on most flops. What do they have most often?",
          options: [
            {
              id: "overpair",
              label: "A big pair",
              verdict: "wrong",
              why: "Often enough to respect. Not nearly as often.",
            },
            {
              id: "overcards",
              label: "Two big cards that missed",
              verdict: "best",
              why: "A-K, A-Q, K-Q, A-T. A nine and an eight don't help any of them.",
            },
            {
              id: "set",
              label: "A set or a straight draw",
              verdict: "wrong",
              why: "Those are more your department.",
            },
          ],
          explain:
            "They raise big cards, so there are more missed big cards here than anything else.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["check-raise", "semi-bluff"],
          kind: "act",
          prompt: "You have [Jc Td]. $10 to call, $31 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Eight cards for a straight, and a jack or ten may be good too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Good price. You just need to hit, and with A-Q over there you didn't have to.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "best",
              why: "About $40. Four in ten of these bets fold, and you win four in ten of the rest.",
            },
          ],
          explain:
            "It has to work 57% of the time with nothing behind it, and it won't. It doesn't need to, with eight outs and two overcards. Against somebody who can't fold a pair of eights it goes back to being a call.",
        },
      ],
    },
    {
      id: "sixes-once",
      table: { spot: sixes },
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
          concepts: ["showdown-value"],
          kind: "act",
          prompt: "[6d 6s] on [Ks 7h 2c]. They bet $10 into $21.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Right against anyone who needs a king to bet. This one doesn't.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "$10 at better than three to one, and A-Q bets here as well.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "Kings don't fold and the rest were behind. What's left for the raise to do?",
            },
          ],
          explain: "It's a dry board and they bet most flops, so a pair gets one call. One.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["showdown-value", "barrel"],
          kind: "choice",
          prompt: "You called. The turn's a jack, you check, and they bet $30. Now?",
          options: [
            {
              id: "fold",
              label: "Fold. That's the second bet, and another card over sixes",
              verdict: "best",
              why: "K-x and Q-J bet this. The A-Q that was bluffing mostly takes its free card.",
            },
            {
              id: "call",
              label: "Call. They bet everything",
              verdict: "wrong",
              why: "They bet every **flop**. That's what you saw.",
            },
            {
              id: "raise",
              label: "Raise. A jack is good for my range",
              verdict: "wrong",
              why: "They have a king. They weren't thinking about your range.",
            },
          ],
          explain:
            "A read belongs to the street you saw it on. “Bets most flops” buys one call on the flop and tells you little about a turn bet.",
        },
      ],
    },
    {
      id: "threes-set",
      table: { spot: threes },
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
          id: "size",
          think: "choose",
          concepts: ["check-raise", "inelastic"],
          kind: "size",
          prompt:
            "Bottom set on [9s 7s 3h]. They bet $14 into $21, and you've $290 behind. Size the raise.",
          from: 0.3,
          to: 3,
          bands: [
            {
              upTo: 0.7,
              verdict: "fine",
              why: "They all call. You've got a lot of stack and only two streets left to move it.",
            },
            {
              upTo: 2.4,
              verdict: "best",
              why: "$50 to $130. Overpairs and spades pay that once, and it sets up two normal bets.",
            },
            {
              upTo: 3,
              verdict: "fine",
              why: "Ten times their bet. A few still pay. You've told all of them what you have.",
            },
          ],
          explain:
            "Overpairs, top pair and spade draws are the customers, it's a wet board, and there's $290 to move. You've seen this one pay $110 with the same sort of pair that paid $50. So don't be shy with it. Against somebody you've watched fold an overpair to a big raise, $50 is the better number, and you still get two proper bets afterwards.",
        },
      ],
    },
    {
      id: "weak-aces",
      table: { spot: eightsAce },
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
          id: "check-means",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "They raised, and then checked behind on [Ah 8d 4s]. Does that mean they don't have an ace?",
          options: [
            {
              id: "no-ace",
              label: "Yes. They'd have bet one",
              verdict: "wrong",
              why: "A-K, yes. A-9 on a board this quiet likes a free card and a cheap showdown.",
            },
            {
              id: "strong",
              label: "The opposite. They're trapping with A-K",
              verdict: "wrong",
              why: "Once in a while. A-K is what people bet.",
            },
            {
              id: "some",
              label: "Mostly, but the weak ones check here too",
              verdict: "best",
              why: "Nothing's chasing them, so nothing's hurrying them.",
            },
          ],
          explain:
            "On a wet or low board a check behind is honest. On a dry ace-high one it hides a few aces that didn't feel like a big pot.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["thin-value", "probe"],
          kind: "act",
          prompt: "[Tc 8c], and the turn is the [2c]. $21 in the middle, you're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Reasonable: second pair, and some aces lurking. Call a small bet.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.4,
              verdict: "best",
              why: "$8. Sixes and fives pay it, K-Q goes away, and a weak ace just calls.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "The aces you were worried about are the hands that call $25.",
            },
          ],
          explain:
            "Close, and it can go either way. On the low board you'd bet this without a thought. Here the check-behind is less convincing, so the bet's smaller and you're ready to stop.",
        },
      ],
    },
    {
      id: "nit-raised",
      table: { spot: aceJackNit },
      tags: {
        level: 2,
        players: ["nit"],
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
          concepts: ["nit", "check-raise"],
          kind: "act",
          prompt:
            "Top pair, top kicker, against an under-the-gun raise from someone who rarely raises. $15 to call, $36 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "A-K and A-Q are in there, and tens. A bit early for that.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ahead of ace-king and tens, behind queens and up. See what they do with the turn.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "A-K folds. Queens, kings and aces don't. You've built a pot for the wrong three hands.",
            },
          ],
          explain:
            "The flop's low, which usually means attack. That was about a loose cutoff raise. This range is big pairs and ace-king, and big pairs love a low flop.",
        },
        {
          id: "second",
          think: "choose",
          concepts: ["nit", "bluff-catcher"],
          kind: "choice",
          prompt: "You called. It's a blank turn, and they bet $45 more. What's left?",
          options: [
            {
              id: "fold",
              label: "Queens or better, mostly. Fold",
              verdict: "best",
              why: "Second raise tonight, second bet this hand. That's a story with one ending.",
            },
            {
              id: "call",
              label: "Tens as well. Call",
              verdict: "wrong",
              why: "Tens on a jack-high board, twice? Not from this chair.",
            },
            {
              id: "raise",
              label: "It's a bluff or it's aces. Raise and see",
              verdict: "wrong",
              why: "You just said aces.",
            },
          ],
          explain:
            "Top pair, top kicker, $25 lost. That's a good result from the big blind against this person's good hands.",
        },
      ],
    },
    {
      id: "qj-three-way",
      table: { spot: queenJackCrowd },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-bet",
          think: "read",
          concepts: ["multiway", "read"],
          kind: "choice",
          prompt:
            "The cutoff bet $20 into $31 with two of you in, and the button folded. You've seen them check a lot into two people. What's this bet?",
          options: [
            {
              id: "usual",
              label: "The usual flop bet. They raised, so they bet",
              verdict: "wrong",
              why: "Against one person, yes. They made this one with two in.",
            },
            {
              id: "real",
              label: "Better than their usual: a queen or a big pair, plenty of the time",
              verdict: "best",
              why: "They skipped a chance to check, which is what they do with nothing.",
            },
            {
              id: "bluff",
              label: "Weaker than usual. They're trying to get rid of two people at once",
              verdict: "wrong",
              why: "That takes more nerve than most of us bring on a Friday.",
            },
          ],
          explain:
            "It's the same person and a similar size. The number of people it had to get through is what makes it stronger.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["check-raise", "showdown-value"],
          kind: "act",
          prompt: "You have [Qs Js] on [Qh 9d 4s]. $20 to call, $51 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "A bit careful, and it could be right. If this one only bets a queen or better into two people, you win about one time in five and you need 28%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Good enough to go on if some nines, tens and jacks bet like this too. Not good enough to raise somebody who meant it.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "A-Q and K-Q call. Heads-up against their everyday flop bet it's a better idea.",
            },
          ],
          explain:
            "With the button gone it's one on one again, but the bet was made when it wasn't. Read it from when it was made. That makes it a thin call, and if they bet the turn as well, you're done.",
        },
      ],
    },
    {
      id: "paint-the-defend",
      tags: { level: 2 },
      questions: [
        {
          id: "paint",
          think: "choose",
          concepts: ["out-of-position", "suited-connector"],
          kind: "range",
          prompt:
            "Paint the hands you'd happily **call** with in the big blind: $1/$2, a cutoff raise to $10, everyone else gone, $300 stacks.",
          hint: "Which hands know what they're doing when the flop comes?",
          must: "TT-55, AQs-ATs, KQs-KTs, QJs-QTs, JTs, T9s, 98s, 87s, AQo-AJo, KQo",
          not: "K7o-K2o, Q8o-Q2o, J7o-J2o, T6o-T2o, 95o-92o, 85o-82o, 74o-72o, 63o-62o, 52o, 42o, 32o",
          explain:
            "Pairs, suited cards and big cards that go together. They flop something you can act on: a set, a draw, a real top pair. King-four offsuit flops a king and a problem. The middle, like small suited aces and K-T offsuit, is up to you and who raised.",
        },
      ],
    },
    {
      id: "t9-walk",
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "t9",
        title: "Ten-nine, flop to river",
        start: {
          table: { spot: tenNine, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["check-raise", "semi-bluff"],
            kind: "act",
            prompt: "Big blind, [Ts 9s] on [8s 7d 2c]. The cutoff raised, and bets $12 into $21.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Open-ended, on a flop that misses them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Fine price. It lets A-K hang about.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.73,
                verdict: "best",
                why: "$45. About half of these bets fold, and a jack or a six makes a straight.",
              },
            ],
            explain:
              "Their kind of bet, your kind of flop, and a draw that can stand being called.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "You made it $45 and they called. The turn is the [Kh].",
            table: { spot: tenNine, at: { street: "turn", acts: 0 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["semi-bluff", "fold-equity"],
              kind: "act",
              prompt: "$111 in the middle, $245 behind. You're first.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Eight outs, one card, and someone who called a raise. That's a stop.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.6,
                  verdict: "fine",
                  why: "The king scares nines and tens, so it's not mad. If they don't scare, you're putting in $65 with a one-in-six shot.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "More than twice the pot, into overpairs that have already said no once.",
                },
              ],
              explain:
                "The A-Qs left on the flop. What called is nines, tens, jacks and an eight or two, and about one time in six you'll have the best hand on the river.",
            },
            shift:
              "Your draw is the same draw with one card to come instead of two. The hands that were going to fold already have.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You checked and they checked. The river is the [6d].",
            table: { spot: tenNine },
            question: {
              id: "river",
              think: "choose",
              concepts: ["donk-bet", "value-target"],
              kind: "act",
              prompt: "You've got the straight. $111 in the middle, $245 behind, and it's on you.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "They checked the turn. Why would nines bet now, with a straight on the board's mind?",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.55,
                  verdict: "fine",
                  why: "$60, and most of what's left calls. If you've seen this person fold one pair to a big river bet, it's the best one.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "best",
                  why: "If about half of them call $110, that's $55 a time. Seven in ten calling $60 is only $42.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "fine",
                  why: "Most people find a fold with jacks here. But at $245 it only takes one call in four or five to match the pot-size bet, so against a stubborn one it's the best of the lot.",
                },
              ],
              explain:
                "They won't bet one pair here and they won't bluff, so bet it yourself, and don't be modest. The $45 they called was on the flop, with cards to come, so it doesn't tell you what they'll do now. Pick the size from what you've seen them pay on rivers. If you've seen nothing, the pot is a sound guess.",
            },
            shift:
              "You still have to go first. This time you know what they'll do, though: they call and they don't bet.",
          },
        ],
        lesson:
          "You raised their bad flop, stopped when the folds ran out, and bet when it got there. The rest of this module goes back over those three one at a time.",
      },
    },
  ],
};

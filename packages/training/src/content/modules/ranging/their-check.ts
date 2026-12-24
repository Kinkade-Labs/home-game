import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { leadCheck, tags } from "./spots";

const regChecks = vary(leadCheck, {
  id: "ranging.lead-then-check-reg",
  villains: {
    BB: {
      type: "reg",
      notes:
        "When he's bet twice he bets again with any good jack or king: four times tonight. Checked two rivers after betting twice, and both were missed draws.",
    },
  },
});
const flushRiver = vary(leadCheck, {
  id: "ranging.lead-then-check-spade",
  line: { river: { card: "5s", acts: "BB check" } },
});
const twoChecks = vary(leadCheck, {
  id: "ranging.lead-then-two-checks",
  line: { turn: { card: "2c", acts: "BB check, BTN check" } },
});

const checkedBehind: Spot = {
  id: "ranging.button-checks-behind",
  hero: "BB",
  cards: "As Td",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 8h 4c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "3s", acts: "" },
  },
};
const checksToRaiser: Spot = {
  id: "ranging.checks-to-the-raiser",
  hero: "CO",
  cards: "Ad Js",
  villains: { BB: { type: "rec" } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Jc 7s 2d", acts: "BB check" } },
};
const aceQueenBehind: Spot = {
  id: "ranging.ace-high-checks-behind",
  stack: 300,
  hero: "BB",
  cards: "Kd Kh",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB raise 40, BTN call",
    flop: { cards: "Ac 7d 2s", acts: "BB check, BTN check" },
    turn: { card: "9h", acts: "" },
  },
};
const threeWay: Spot = {
  id: "ranging.three-way-check",
  hero: "BB",
  cards: "9c 8c",
  villains: { HJ: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BTN call, BB call",
    flop: { cards: "Qd 9h 5s", acts: "BB check, HJ check, BTN check" },
    turn: { card: "3c", acts: "" },
  },
};
const headsUpSame: Spot = {
  id: "ranging.heads-up-check",
  hero: "BB",
  cards: "9c 8c",
  villains: { HJ: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Qd 9h 5s", acts: "BB check, HJ check" },
    turn: { card: "3c", acts: "" },
  },
};
const heartTurn: Spot = {
  id: "ranging.bettor-stops-on-heart",
  stack: 300,
  hero: "BTN",
  cards: "Qs Jh",
  villains: { HJ: { type: "rec", notes: "Bets every flush she makes. She's made three tonight." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Qh 8h 5c", acts: "HJ bet 15, BTN call" },
    turn: { card: "3h", acts: "HJ check" },
  },
};
const yourCheck: Spot = {
  id: "ranging.what-your-check-says",
  hero: "HJ",
  cards: "Kd Ks",
  villains: { BTN: { type: "reg" } },
  line: {
    pre: "HJ raise 10, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Js Ts 7d", acts: "" },
  },
};
const recThreeStreets: Spot = {
  id: "ranging.bet-bet-check-ace",
  stack: 280,
  hero: "CO",
  cards: "8s 7s",
  villains: { UTG: { type: "rec" } },
  line: {
    pre: "UTG raise 10, CO call",
    flop: { cards: "Ks 9d 6s", acts: "UTG bet 15, CO call" },
    turn: { card: "2h", acts: "UTG bet 30, CO call" },
    river: { card: "Jd", acts: "UTG check" },
  },
};

export const THEIR_CHECK: Lesson = {
  id: "ranging.their-check",
  title: "What a check says",
  asks: "They checked. Weak, or waiting?",
  summary: "Ask what checking cost each hand. The ones it cost a lot aren't there.",
  teaches: ["showdown-value", "line"],
  needs: ["ranging.use-the-shape"],
  steps: [
    {
      id: "bet-bet-check",
      title: "Bet, bet, check",
      table: { spot: leadCheck },
      blocks: [
        {
          kind: "text",
          text: "The {rec} in the big blind led into you for $12 on [Js 9s 4d], then $25 on the [2c]. You called both with a straight draw. The river is the [6h], your ten-eight got nowhere, and now she checks.\n\nThere's $95 out there and you can't win it by turning your hand over.",
        },
        {
          kind: "question",
          question: {
            id: "what-is-it",
            think: "read",
            concepts: ["showdown-value", "line"],
            kind: "choice",
            prompt: "She bet, bet and stopped. What does she have most often?",
            options: [
              {
                id: "gave-up",
                label: "Nothing. She's run out of bluffs",
                verdict: "wrong",
                why: "Some missed spades do this. But she bet twice, and recs mostly bet twice with a pair.",
              },
              {
                id: "pair",
                label: "A jack she'd like to show down",
                verdict: "best",
                why: "She's had a jack since the flop. She isn't sure it's worth a third bet, and she isn't folding it either.",
              },
              {
                id: "trap",
                label: "A big hand, hoping you'll bet",
                verdict: "wrong",
                why: "A set has been betting for two streets and would love to go on. She'd have to get shy at the last moment.",
              },
            ],
            explain:
              "It looks like surrender and it's usually a person holding on to top pair with both hands. To see why, stop asking if a check is weak. Ask what it *cost* her.",
          },
        },
      ],
    },
    {
      id: "two-costs",
      title: "What did checking cost?",
      blocks: [
        {
          kind: "text",
          text: "A check is free in chips. It can still be expensive, in two ways.\n\n**Could a card ruin this hand?** Then giving away a free one hurts.\n**Was there a worse hand that would have paid?** Then not betting left money behind.\n\nWhen a hand would pay both costs, it bets. So if it *didn't* bet, take it out. When a hand pays neither, it checks without a second thought, and the check hides it beautifully.",
        },
        {
          kind: "compare",
          head: ["The hand", "Ruined by a card?", "Worse hands pay?"],
          rows: [
            ["A set on [Qh Th 7s], turn [4c]", "Yes, lots", "Yes: tens, queens, hearts"],
            ["A-Q on [Ac 7d 2s]", "Hardly any", "Not many, and not twice"],
            ["J-T on [Js 9d 4h 2c]", "Some", "One bet, maybe"],
            ["K-J on a [Kd 8s 4c 2h 7s] river", "No cards left", "Only if this person bets thin"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "which-check-hides",
            think: "read",
            concepts: ["static", "slowplay"],
            kind: "choice",
            prompt:
              "Someone checks. In which of those four rows does the check tell you the hand *isn't* there?",
            options: [
              {
                id: "ace-queen",
                label: "The A-Q on ace-seven-deuce",
                verdict: "wrong",
                why: "It pays nothing to check. Of all four, that's the one a check hides best.",
              },
              {
                id: "jt",
                label: "The J-T",
                verdict: "wrong",
                why: "It could go either way, so the check only trims it.",
              },
              {
                id: "kj",
                label: "The K-J on the river",
                verdict: "wrong",
                why: "No danger left, and lots of people never bet it. It's still in there.",
              },
              {
                id: "set",
                label: "The set on queen-ten-seven",
                verdict: "best",
                why: "Checking would cost it both ways, so it bet. If she checked, she hasn't got it.",
              },
            ],
            explain:
              "The more it would have hurt to check, the more a check removes that hand. Two yeses and it's gone. Two noes and it's sitting there grinning at you.",
          },
        },
      ],
    },
    {
      id: "was-it-a-choice",
      title: "Was it even a choice?",
      table: { spot: checksToRaiser },
      blocks: [
        {
          kind: "text",
          text: "One thing before you read anybody. You raised, she called from the big blind, the flop is [Jc 7s 2d] and she checks.\n\nThat's manners. Nearly everyone checks to the raiser with nearly everything, because they expect you to bet. She hasn't turned anything down yet, so there's nothing to read.",
        },
        {
          kind: "question",
          question: {
            id: "real-checks",
            think: "read",
            concepts: ["initiative", "read"],
            kind: "sort",
            prompt: "Which checks were a real decision, and which were only politeness?",
            buckets: [
              { id: "real", label: "Says something" },
              { id: "polite", label: "Just manners" },
            ],
            items: [
              {
                id: "behind",
                label: "You check, and the raiser checks behind on the flop",
                in: "real",
                why: "He could have bet and he was expected to.",
              },
              {
                id: "to-raiser",
                label: "The big blind checks the flop to you, the raiser",
                in: "polite",
              },
              {
                id: "third",
                label: "You checked the turn too, and now she checks the river",
                in: "real",
                why: "Now she knows you may not bet. A good hand that checks again is taking a real chance.",
              },
              {
                id: "stops",
                label: "She bet the flop and turn, then checks the river",
                in: "real",
              },
              {
                id: "turn-behind",
                label: "He bet the flop, you called, he checks the turn behind",
                in: "real",
              },
              {
                id: "after-call",
                label: "She called your flop bet and checks the turn to you",
                in: "polite",
                why: "She expects you to go on betting. It says a tiny bit, no more.",
              },
            ],
            explain:
              "A check means something when a bet was expected, and most of all when they'd been the one betting.",
          },
        },
      ],
    },
    {
      id: "the-turn",
      title: "The turn is where it talks",
      table: { spot: checkedBehind, at: { street: "river", acts: 0 } },
      blocks: [
        {
          kind: "text",
          text: "Now a real one. You're in the big blind with [As Td]. The button bet $14 on [Th 8h 4c] and you called. The turn was the [2c]. You checked and he checked behind.\n\nGo through his hands. What did each of them stand to lose by letting you see the river for nothing?",
        },
        {
          kind: "question",
          question: {
            id: "sort-behind",
            think: "read",
            concepts: ["range", "combo", "showdown-value"],
            kind: "sort",
            prompt: "What does each group do on that turn?",
            buckets: [
              { id: "bets", label: "Bets again" },
              { id: "checks", label: "Checks behind" },
            ],
            items: [
              {
                id: "middle",
                label: "9-9, 7-7, A-8",
                hands: "99, 77, A8s",
                in: "checks",
                why: "Second-best pairs want to get to the end cheaply.",
              },
              {
                id: "sets",
                label: "8-8, 4-4, T-T",
                hands: "88, 44, TT",
                in: "bets",
                why: "Hearts, nines, sevens, jacks could all spoil it, and you'd pay with a ten. Both costs.",
              },
              {
                id: "good-tens",
                label: "K-T, Q-T",
                hands: "KT, QT",
                in: ["bets", "checks"],
                why: "A coin flip. Braver recs bet it, tired ones check it.",
              },
              {
                id: "overpairs",
                label: "J-J up to A-A",
                hands: "JJ+",
                in: "bets",
                why: "Same, and it's nervous as well.",
              },
              {
                id: "overs",
                label: "A-K, A-Q, K-Q, no hearts",
                hands:
                  "AcKc, AdKd, AcKd, AcKs, AcKh, AdKc, AdKs, AdKh, AhKc, AhKd, AhKs, AcQc, AdQd, AcQd, AcQs, AcQh, AdQc, AdQs, AdQh, AhQc, AhQd, AhQs, KcQc, KdQd, KsQs",
                in: "checks",
                why: "One try at it, then they stop.",
              },
            ],
            explain:
              "Take the bettors out and what's left is middle pairs and missed big cards. Your ace-ten went from “probably good” to “nearly always good”, and all he did was tap the table.",
          },
        },
        {
          kind: "range",
          title: "Behind the tap on the table",
          board: "Th 8h 4c 2c",
          layers: [
            { label: "Bet the turn, so not here", range: "JJ+, TT, 88, 44", tone: "gone" },
            { label: "Some of each", range: "KT, QT", tone: "accent" },
            { label: "Second-best pairs", range: "99, 77, A8s", tone: "medium" },
            { label: "Tried once, gave up", range: "AK, AQ, KQ", tone: "air" },
          ],
          note: "The groups from the sort. Heart draws are missing here: some of them bet again and some took the free card.",
        },
        {
          kind: "text",
          text: "That's why a check says the **most on the turn**. There's still a card to be afraid of, and the bets are getting big enough to matter. On the river nothing can go wrong any more, so the first cost is gone. A river check only removes hands *this person* would have bet for value.",
        },
      ],
    },
    {
      id: "rec-or-reg",
      title: "Same check, two people",
      table: { spot: leadCheck },
      blocks: [
        {
          kind: "text",
          text: "Back to bet, bet, check. No cards to come, so it's down to the second cost: **would this person have bet a jack here to get paid by worse?**\n\nMost recs wouldn't. Three bets is for monsters. A jack has done its work, and now it'd like to see what you've got. So checking cost her nothing, and all her jacks are in the check.\n\nA {reg} would have bet A-J, K-J and Q-J again. For him, checking *those* costs money. So when he checks, they aren't there.",
        },
        {
          kind: "spectrum",
          title: "What's in the river check",
          rows: [
            {
              label: "The rec, about 80 combos",
              parts: [
                { label: "Jacks", share: 58, tone: "accent", does: "Wants a showdown. Calls you" },
                { label: "A-9", share: 15, tone: "medium", does: "Probably calls too" },
                { label: "Missed draws", share: 27, tone: "air" },
              ],
            },
            {
              label: "The reg, about 28 combos",
              parts: [
                { label: "J-T, J-8", share: 39, tone: "medium", does: "Not thrilled about it" },
                { label: "Missed draws", share: 61, tone: "air", does: "Gone if you bet" },
              ],
            },
          ],
          note: "Rough, and you can argue with it. We've had the rec bluff a third of her missed draws and the reg half of his. The sets and J-9 went on betting in both rows.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Turned right round",
          text: "From someone who bets thin, a river check is often giving up. From someone who doesn't, it's often a pair that has already decided to call you. You can't read the check until you know which one she is.",
        },
      ],
    },
    {
      id: "two-in-a-row",
      title: "Once is a pause. Twice is an answer",
      blocks: [
        {
          kind: "text",
          text: "Anybody can check a good hand once. They got clever, or nervous, or they were reaching for a drink. Doing it **twice**, when a bet would have been paid both times, takes real discipline, and most people don't have it.\n\nSo one check shades the big hands. Two in a row pretty much colors them out.\n\nA crowd works the other way. With three people in, even top pair with a poor kicker checks, because somebody might have better. The same check says less.",
        },
        {
          kind: "question",
          question: {
            id: "loudest",
            think: "read",
            concepts: ["multiway", "capped"],
            kind: "choice",
            prompt: "Which of these says loudest that there's no big hand?",
            options: [
              {
                id: "flop-once",
                label: "Raiser checks the flop on [Ac 7d 2s]",
                verdict: "wrong",
                why: "One check, sleepy board. A-Q does this for fun.",
              },
              {
                id: "field",
                label: "Raiser checks the flop on [Js Ts 6d] into three people",
                verdict: "wrong",
                why: "He's got three people to worry about. Even his good hands get careful.",
              },
              {
                id: "river",
                label: "Rec bets twice, then checks the river",
                verdict: "wrong",
                why: "That's the jack. It says there's no monster, but only once, and there was nothing left to fear.",
              },
              {
                id: "turn-river",
                label: "Raiser checks the flop and the turn on [Js Ts 6d 5c]",
                verdict: "best",
                why: "A dangerous board, two chances, and both turned down.",
              },
            ],
            explain:
              "Dangerous board, heads-up, twice. You want all three before you call a range empty.",
          },
        },
        {
          kind: "text",
          text: "Good players know all this, so they put a few strong hands into every check on purpose. A solver does it everywhere. At your table there might be one person who does, and you probably know who.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The same tap on the table",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "river-check",
            title: "She checks the river",
            start: {
              table: { spot: leadCheck },
              question: {
                id: "start",
                think: "predict",
                concepts: ["showdown-value", "bluff"],
                kind: "choice",
                prompt:
                  "$95 in the middle, you have ten-high. Say you bet $70. What does this rec do most of the time?",
                options: [
                  {
                    id: "calls",
                    label: "Calls, with a jack",
                    verdict: "best",
                    why: "She checked it so she could get to a showdown. You're offering her one.",
                  },
                  {
                    id: "folds",
                    label: "Folds. She's shown she's done with it",
                    verdict: "wrong",
                    why: "She's done *betting* it. That's a different feeling.",
                  },
                  {
                    id: "raises",
                    label: "Raises. It was a trap",
                    verdict: "wrong",
                    why: "It'd be a set or J-9, and those bet the river themselves.",
                  },
                ],
                explain:
                  "Seven times out of ten there's a pair behind that check. A bluff needs to work about four times in ten, and it won't.",
              },
            },
            twists: [
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Same line, same cards. This time it's a reg. Four times tonight he's bet all three streets with an ordinary top pair, and both times he stopped on the river he'd missed.",
                table: { spot: regChecks },
                question: {
                  id: "reg",
                  think: "predict",
                  concepts: ["reg", "bluff"],
                  kind: "choice",
                  prompt: "Now what happens to the $70?",
                  options: [
                    {
                      id: "calls",
                      label: "He calls, the same as she did",
                      verdict: "wrong",
                      why: "With what? You've watched the jacks that would call go on betting.",
                    },
                    {
                      id: "trap",
                      label: "He's inducing. He knows you missed",
                      verdict: "wrong",
                      why: "It happens. It costs him a {value-bet} each time, so it's rare.",
                    },
                    {
                      id: "folds",
                      label: "It gets through a lot of the time",
                      verdict: "best",
                      why: "His good jacks bet. What checked is J-T at best, and plenty of nothing.",
                    },
                  ],
                  explain:
                    "About 28 hands check, and 17 of them are nothing. That's six in ten, and $70 into $95 needs a bit over four. It's a decent idea against him, and it hangs on those jacks: let him check just a third of his good ones and it stops working. One thin bet you once saw wouldn't be enough to go on.\n\nLook at the price, too. You're only folding out hands that missed, and they'd fold to $30. That needs one time in four.",
                },
                shift:
                  "Not a card moved. What moved was one fact: does this person bet a medium jack on the river? It empties the check or it fills it.",
              },
              {
                id: "spade",
                changes: "board",
                from: "start",
                say: "Back to the rec. The river is the [5s] instead, and she checks.",
                table: { spot: flushRiver },
                question: {
                  id: "spade",
                  think: "read",
                  concepts: ["flush-draw", "range"],
                  kind: "choice",
                  prompt: "The third spade is out there. How does that change her check?",
                  options: [
                    {
                      id: "has-flush",
                      label: "It says she does, and she's hiding it",
                      verdict: "wrong",
                      why: "Some people do sit on a river flush, so keep one or two. But she's bet every street so far.",
                    },
                    {
                      id: "nothing",
                      label: "Nothing. A check's a check",
                      verdict: "wrong",
                      why: "Eighteen hands just became flushes. If they're not betting, that's news.",
                    },
                    {
                      id: "no-flush",
                      label: "It says she doesn't have the flush",
                      verdict: "best",
                      why: "She's been betting all the way. A flush would finish the job.",
                    },
                  ],
                  explain:
                    "Her missed spades were a good part of the hands that would have folded to you. They made flushes and would have bet. So the check that's left is *more* jacks than before, over eight in ten with the nines.",
                },
                shift:
                  "The board got scarier and her check got more honest: fewer monsters, and also fewer hands with nothing. Your ten-high likes it even less.",
              },
              {
                id: "two-checks",
                changes: "action",
                from: "start",
                say: "Back to the [6h]. But this time she checked the turn, you checked too, and now she checks the river.",
                table: { spot: twoChecks },
                question: {
                  id: "two-checks",
                  think: "read",
                  concepts: ["capped", "line"],
                  kind: "choice",
                  prompt: "One bet, then two checks. Where are her jacks?",
                  options: [
                    {
                      id: "same",
                      label: "All still there, hoping for a cheap showdown",
                      verdict: "wrong",
                      why: "A few are. But on the turn there was still something to be scared of, and she let it go.",
                    },
                    {
                      id: "thinner",
                      label: "The good ones are mostly gone. It's nines, fours and misses",
                      verdict: "best",
                      why: "A-J bets that turn: spades out there, and you'd have called.",
                    },
                    {
                      id: "trap",
                      label: "Hiding. She's waiting for you to bet",
                      verdict: "wrong",
                      why: "Twice, on a two-spade board, for a rec? That's a lot of patience.",
                    },
                  ],
                  explain:
                    "The turn check did the work. It was the expensive one, and she paid for it with hands that didn't mind.",
                },
                shift:
                  "It's the same person and the same final tap. The street where she *first* stopped changed what the last check means.",
              },
            ],
            lesson:
              "Same action four times, and it meant “I'll call you”, “I give up”, “no flush” and “not much”. The check never changed. What it cost did.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“Checked to me, so I bluffed”",
          text: "A check isn't an invitation. Before you fire, say which hands checked and what they were hoping for. If the answer is “a pair, hoping to see a showdown”, you're about to buy her one.",
        },
      ],
    },
  ],
  takeaways: [
    "Two questions about any check: could a card have ruined it, and would worse have paid?",
    "Turn checks talk. River checks mumble.",
    "Bet, bet, check: from a rec it's a pair that's calling. From a reg it's often the end.",
  ],
  drills: [
    {
      id: "what-did-it-cost",
      table: { spot: aceQueenBehind, at: { street: "flop", acts: 2 } },
      tags: tags(1, "turn", "out", ["rec"], { pot: "3bet" }),
      questions: [
        {
          id: "ace-queen",
          think: "read",
          concepts: ["static", "slowplay"],
          kind: "choice",
          prompt:
            "You re-raised with kings and he called. The flop was [Ac 7d 2s]; you checked, and he checked behind. He's a rec. What did checking cost him if he has A-Q?",
          options: [
            {
              id: "little",
              label: "Next to nothing",
              verdict: "best",
              why: "No card scares it, and he thinks your worse hands won't pay much anyway.",
            },
            {
              id: "lot",
              label: "A lot. He should be protecting it",
              verdict: "wrong",
              why: "From what? There isn't a draw on the board.",
            },
            {
              id: "gone",
              label: "It doesn't matter: he'd always bet an ace",
              verdict: "wrong",
              why: "Lots of recs check top pair here, and dry ace-high boards are where they do it most.",
            },
          ],
          explain:
            "It's the check that hides the most in poker. The ace is still very much there. Your kings beat his pocket pairs and lose to the hands that checked happily.",
        },
        {
          id: "how-sure",
          think: "read",
          concepts: ["dry"],
          kind: "choice",
          prompt: "So how much did that check cut off the top of his range?",
          options: [
            {
              id: "nothing-much",
              label: "Hardly anything",
              verdict: "best",
              why: "Aces, sevens, the lot. They could all afford to wait.",
            },
            {
              id: "all",
              label: "Nearly all of it",
              verdict: "wrong",
              why: "That would be the read on [Js Ts 7d].",
            },
            {
              id: "half",
              label: "The aces but not the sets",
              verdict: "wrong",
              why: "Neither was in any hurry.",
            },
          ],
          explain: "Write down zero. Then, if the turn goes check, bet, you won't be surprised.",
        },
      ],
    },
    {
      id: "strong-or-weak",
      tags: tags(2, "turn", "out", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["capped", "static"],
          kind: "sort",
          prompt:
            "He raised, you called, and he's just checked. Does the check rule out his big hands?",
          buckets: [
            { id: "yes", label: "Mostly rules them out" },
            { id: "no", label: "Leaves them in" },
          ],
          items: [
            {
              id: "turn-flush",
              label: "Bet the flop, checked when the third heart came",
              in: "yes",
              why: "A flush would be betting, and so would most sets, in case a fourth one comes.",
            },
            {
              id: "nit-river",
              label: "Bet, bet, then a nit checks the river",
              in: "yes",
              why: "He'd bet two pair or better. It's one pair that's had enough.",
            },
            {
              id: "773",
              label: "Flop check, [7c 7h 3d]",
              in: "no",
              why: "If he's got a seven he can wait all day.",
            },
            { id: "twice", label: "Checked [Qs 9s 6d] and then the [2c]", in: "yes" },
            { id: "jt8", label: "Flop check, [Jh Th 8c]", in: "yes" },
            {
              id: "ak4",
              label: "Flop check, [Ah Ks 4d]",
              in: "no",
              why: "Aces up and sets have nothing to fear, and A-Q is happy to look small.",
            },
          ],
          explain: "Danger makes a check honest. Take the danger away and it can be anything.",
        },
      ],
    },
    {
      id: "which-street",
      tags: tags(1, "turn", "in", [], { depth: undefined }),
      questions: [
        {
          id: "which",
          think: "read",
          concepts: ["line"],
          kind: "choice",
          prompt:
            "Someone who's been betting stops. On which street does stopping tell you the most?",
          options: [
            {
              id: "flop",
              label: "The flop",
              verdict: "wrong",
              why: "It says something. But early checks have plenty of innocent reasons, and the bet they skipped was a small one.",
            },
            {
              id: "turn",
              label: "The turn",
              verdict: "best",
              why: "A card still to fear, and a bet big enough to be worth making.",
            },
            {
              id: "river",
              label: "The river",
              verdict: "wrong",
              why: "Nothing can go wrong for them any more, so a medium hand checks for free.",
            },
          ],
          explain: "It's the last street with danger on it.",
        },
        {
          id: "why-river",
          think: "read",
          concepts: ["thin-value"],
          kind: "choice",
          prompt: "On the river, what would make someone's check informative again?",
          options: [
            {
              id: "thin",
              label: "Knowing they bet medium hands for value",
              verdict: "best",
              why: "Then those hands would have bet, so a check removes them.",
            },
            {
              id: "scare",
              label: "A scary board",
              verdict: "fine",
              why: "It helps a bit, if it's a card that made a hand they'd want paid. It doesn't bring the fear back.",
            },
            {
              id: "stack",
              label: "A lot of money behind",
              verdict: "wrong",
              why: "It changes the size of the bet they didn't make, and not what they'd have made it with.",
            },
          ],
          explain:
            "One cost is always gone on the river. So everything hangs on the other: do they bet for thin value or don't they?",
        },
      ],
    },
    {
      id: "crowd-check",
      whatIf: {
        id: "one-more-player",
        title: "They check the flop",
        start: {
          table: { spot: headsUpSame, at: { street: "turn", acts: 0 } },
          question: {
            id: "alone",
            think: "read",
            concepts: ["capped", "heads-up"],
            kind: "choice",
            prompt:
              "Heads-up. The hijack raised, you called with [9c 8c], and you both checked [Qd 9h 5s]. How likely is it that he has a queen?",
            options: [
              {
                id: "likely",
                label: "Quite. He's controlling the pot",
                verdict: "wrong",
                why: "It's a reg's idea, and even they'd mostly bet Q-J here.",
              },
              {
                id: "unknown",
                label: "No way to tell from one check",
                verdict: "wrong",
                why: "He raised, it was his turn to bet, and he didn't. That's a start.",
              },
              {
                id: "unlikely",
                label: "Not very. He'd usually bet one",
                verdict: "best",
                why: "One opponent, top pair, a couple of straight draws about. Recs bet that.",
              },
            ],
            explain: "Ace-high, tens, eights, sixes. Your nine is probably winning.",
          },
        },
        twists: [
          {
            id: "third",
            changes: "players",
            from: "start",
            say: "Same flop, but the button called before the flop as well. All three of you checked.",
            table: { spot: threeWay, at: { street: "turn", acts: 0 } },
            question: {
              id: "third",
              think: "read",
              concepts: ["multiway"],
              kind: "choice",
              prompt: "Now how about a queen in the *raiser's* hand?",
              options: [
                {
                  id: "same",
                  label: "The same. He checked, didn't he",
                  verdict: "wrong",
                  why: "His reasons for checking just doubled.",
                },
                {
                  id: "more",
                  label: "More likely than before: Q-T and Q-J get shy in company",
                  verdict: "best",
                  why: "Two people to get past instead of one. Weak top pair checks a lot more.",
                },
                {
                  id: "less",
                  label: "Less likely: with two callers he'd want to bet it",
                  verdict: "wrong",
                  why: "His good queens, yes. The K-Q and A-Q are still mostly out.",
                },
              ],
              explain:
                "His check says less in a crowd. The button's check says more: two people had shown weakness in front of him and he still didn't want it.",
            },
            shift:
              "One more player and his check covers more hands. A-Q still bets, so the change is at Q-J and below.",
          },
        ],
        lesson:
          "The more people a bet has to get through, the better a hand has to be to make it. So the more hands end up in the check.",
      },
      questions: [],
      tags: tags(2, "turn", "out", ["rec"], { depth: "normal" }),
    },
    {
      id: "heart-comes",
      table: { spot: heartTurn },
      tags: tags(2, "turn", "in", ["rec"]),
      questions: [
        {
          id: "cost",
          think: "read",
          concepts: ["flush-draw", "line"],
          kind: "choice",
          prompt:
            "She raised, bet $15 on [Qh 8h 5c], and the turn is the [3h]. She checks. She's bet every flush she's made tonight. What's gone?",
          options: [
            {
              id: "queens",
              label: "The queens",
              verdict: "wrong",
              why: "This is what a queen does when a heart arrives.",
            },
            {
              id: "nothing",
              label: "Nothing. She's scared of the card like anybody",
              verdict: "wrong",
              why: "The hands that are scared are the ones without hearts. That's who's still here.",
            },
            {
              id: "flushes",
              label: "The flushes",
              verdict: "best",
              why: "A fourth heart would ruin a small one, and you'd call with a queen. Both costs, and a habit on top.",
            },
          ],
          explain:
            "The heart made her best hands and her check sent them away again. That leaves queens that got nervous, tens, jacks, and ace-king.",
        },
        {
          id: "queen-jack",
          think: "read",
          concepts: ["showdown-value"],
          kind: "choice",
          prompt: "So where does your [Qs Jh] stand now, compared with a minute ago?",
          options: [
            {
              id: "better",
              label: "Better than it did when the heart hit",
              verdict: "best",
              why: "The hand you were afraid of has just told you it isn't there.",
            },
            {
              id: "worse",
              label: "Worse. Three hearts are out",
              verdict: "wrong",
              why: "They're out, and she hasn't got two of them.",
            },
            {
              id: "same",
              label: "The same as on the flop, exactly",
              verdict: "fine",
              why: "Close. You've lost the draws she was betting, which were paying you.",
            },
          ],
          explain:
            "You were afraid of the card. Then you watched what she did about it. The second one is worth more.",
        },
      ],
    },
    {
      id: "under-the-gun-stops",
      table: { spot: recThreeStreets },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "flop-and-turn",
          think: "read",
          at: { street: "turn", acts: 2 },
          concepts: ["range", "line"],
          kind: "choice",
          prompt:
            "A rec raised under the gun, then bet $15 and $30 on [Ks 9d 6s 2h]. Before the river comes, what's his main hand?",
          options: [
            {
              id: "draw",
              label: "A spade draw",
              verdict: "wrong",
              why: "He has a few. From first seat he has far more kings.",
            },
            {
              id: "anything",
              label: "Anything. Recs like to bet",
              verdict: "wrong",
              why: "Not twice, and not $30.",
            },
            {
              id: "king",
              label: "A king with a good kicker, or aces",
              verdict: "best",
              why: "It's what he opens up front, and two real bets say he liked the flop.",
            },
          ],
          explain: "He opens A-K, K-Q, big pairs. They all bet this flop.",
        },
        {
          id: "river-check",
          think: "read",
          concepts: ["showdown-value"],
          kind: "choice",
          prompt: "River [Jd]. He checks. What's he telling you?",
          options: [
            {
              id: "surrender",
              label: "I was bluffing and I'm done",
              verdict: "wrong",
              why: "It'd be a strange bluff from first seat, twice.",
            },
            {
              id: "trap",
              label: "Please bet, I have a set",
              verdict: "wrong",
              why: "K-K and 9-9 would rather bet it themselves than trust you to.",
            },
            {
              id: "showdown",
              label: "I've got a king and I'd like to see your hand",
              verdict: "best",
              why: "Nothing's coming, he doesn't bet thin, and the jack gave him something to frown at.",
            },
          ],
          explain: "It's bet, bet, check from someone who doesn't bet thin. You've seen this one.",
        },
        {
          id: "your-move",
          think: "choose",
          concepts: ["bluff"],
          kind: "act",
          prompt: "$113 in the middle, $225 behind. You have [8s 7s] and it missed everything.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You lose what's already gone. That's allowed.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.7,
              verdict: "wrong",
              why: "He's holding top pair and waiting for somebody to do this.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "A few recs fold a king to $225. You'd need to have seen this one do it.",
            },
          ],
          explain:
            "If this were a reg who bets K-Q for value there, you'd be looking at the bet. He isn't, so tap the table and get the next hand.",
        },
      ],
    },
    {
      id: "count-the-nothing",
      tags: tags(2, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "share",
          think: "read",
          concepts: ["combo"],
          kind: "number",
          prompt:
            "Bet, bet, check. You think her check holds 47 combos of jacks, 12 of ace-nine and 22 missed draws. What share of it is missed draws?",
          hint: "22 out of 81. A quarter would be about 20.",
          answer: 27,
          within: 3,
          unit: "%",
          explain:
            "22 ÷ 81 is 27%. If you bluff here and only the missed draws fold, it works about one time in four. That barely pays for a tiny bet, and a half-pot one needs one in three.",
        },
      ],
    },
    {
      id: "cut-the-check",
      table: {
        spot: { ...checkedBehind, id: "ranging.button-checks-behind-paint", cards: "Ac Jc" },
        at: { street: "river", acts: 0 },
      },
      tags: tags(2, "river", "out", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "cut",
          think: "read",
          concepts: ["range", "capped"],
          kind: "range",
          prompt:
            "The button bet [Th 8h 4c], then checked behind on the [2c]. Here's what he bet the flop with. Take out what would have bet the turn too.",
          hint: "Which of these could sleep at night after giving you a free card?",
          start: "TT+, 88, 44, AT, KT, QT, JT, 99, 77, A8s, AK, AQ, KQs, QJs, J9s",
          must: "99, 77, A8s, AK, AQ",
          not: "QQ+, TT, 88, 44",
          explain:
            "Sets and big pairs go. The tens could be argued either way, and so could jacks and the straight draws. What you're sure of is the middle: nines, sevens, an eight, and big cards that tried once.",
        },
      ],
    },
    {
      id: "your-check-talks",
      table: { spot: yourCheck, at: { street: "flop", acts: 0 } },
      tags: tags(3, "flop", "out", ["reg"], { depth: "normal" }),
      questions: [
        {
          id: "what-he-hears",
          think: "predict",
          concepts: ["capped", "reg"],
          kind: "choice",
          prompt:
            "You raised with kings and the flop is [Js Ts 7d]. The button's a reg who reads checks the way you've just learned to. If you check, what does he hear?",
          options: [
            {
              id: "weak",
              label: "“No overpair, no set. Ace-high or a small pair”",
              verdict: "best",
              why: "He knows what this board costs a big hand, so he'll bet nearly anything.",
            },
            {
              id: "trap",
              label: "“Careful, that's a trap”",
              verdict: "wrong",
              why: "He'd need to have seen you do it. Most people don't, here.",
            },
            {
              id: "nothing",
              label: "Nothing much. It's only the flop",
              verdict: "wrong",
              why: "It's the flop where a check is loudest.",
            },
          ],
          explain:
            "You can lie with a check, and it's a good lie because it's one people believe. Whether you *should* depends on how often he takes the bait, and how many cards you can stand to see.",
        },
        {
          id: "against-the-rec",
          think: "predict",
          concepts: ["rec", "slowplay"],
          kind: "choice",
          prompt:
            "Same check, but the button is a rec who only bets when he has something. What does it get you?",
          options: [
            {
              id: "bluffs",
              label: "A bluff from him",
              verdict: "wrong",
              why: "He doesn't read your check as weakness. He isn't reading your check at all.",
            },
            {
              id: "free-card",
              label: "A free card for him, and not much for you",
              verdict: "best",
              why: "He doesn't hear anything. He checks his J-9 and catches his eight.",
            },
            {
              id: "same",
              label: "The same as against the reg",
              verdict: "wrong",
              why: "The reg hears a story and acts on it. Nobody's listening here.",
            },
          ],
          explain:
            "A message only works on someone who gets messages. Against most of the table, bet your kings.",
        },
      ],
    },
  ],
};

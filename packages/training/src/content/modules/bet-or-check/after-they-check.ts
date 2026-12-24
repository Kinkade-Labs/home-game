import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN, IN_100, OUT, OUT_100 } from "./spots";

const nineEight: Spot = {
  id: "bet-or-check.nine-eight-skipped-bet",
  stack: 300,
  hero: "BB",
  cards: "9s 8s",
  villains: {
    BTN: { type: "rec", notes: "Bet the flop with top pair both times they've had it tonight." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 9h 4c", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "6d", acts: "" },
  },
};
const onTurn = { street: "turn", acts: 0 } as const;
const aceOnBoard = vary(nineEight, {
  id: "bet-or-check.nine-eight-ace-high",
  line: {
    flop: { cards: "Ad 9h 4c", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "" },
    river: null,
  },
});
const trapper = vary(nineEight, {
  id: "bet-or-check.nine-eight-trapper",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Checked a flopped set twice an hour ago, then again with two pair.",
    },
  },
});
const sevenSix = vary(nineEight, { id: "bet-or-check.seven-six-skipped-bet", cards: "7h 6h" });

/** A missed draw on a board nobody ever bet. */
const jackTen: Spot = {
  id: "bet-or-check.jt-twice-checked",
  stack: 300,
  hero: "BB",
  cards: "Jh Th",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 8c 3h", acts: "BB check, BTN check" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "4d", acts: "" },
  },
};
const jackTenStation = vary(jackTen, {
  id: "bet-or-check.jt-twice-checked-station",
  villains: {
    BTN: {
      type: "station",
      notes:
        "Called a river with ace-king high an hour ago, was right, and has mentioned it since.",
    },
  },
});

/** You raised, skipped the flop, and they checked again. */
const queenTen: Spot = {
  id: "bet-or-check.qt-delayed",
  stack: 300,
  hero: "BTN",
  cards: "Qd Td",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 7s 2h", acts: "BB check, BTN check" },
    turn: { card: "4d", acts: "BB check" },
  },
};
const eightSeven: Spot = {
  id: "bet-or-check.eight-seven-delayed",
  hero: "BTN",
  cards: "8h 7h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 8d 3s", acts: "BB check, BTN check" },
    turn: { card: "5c", acts: "BB check" },
  },
};

const patient: Spot = {
  id: "bet-or-check.qt-second-check",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "Qs Ts",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["stabs-when-checked-to"],
      notes: "Bets the turn when you check twice. Showed queen-high once and sixes once.",
    },
  },
  line: {
    pre: "CO raise 20, BTN call",
    flop: { cards: "Js 9s 2c", acts: "CO check, BTN check" },
    turn: { card: "3d", acts: "CO check, BTN bet 30" },
  },
};

const kingEight = vary(nineEight, { id: "bet-or-check.king-eight-twice-checked", cards: "Ks 8s" });

const aceSeven: Spot = {
  id: "bet-or-check.t9-wet-skipped-bet",
  hero: "BB",
  cards: "Tc 9c",
  villains: {
    CO: { type: "rec", notes: "Raises sets on the flop and bets top pair. Hates draws." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Th 8h 5s", acts: "BB check, CO check" },
    turn: { card: "3c", acts: "" },
  },
};

const nitPassed: Spot = {
  id: "bet-or-check.nit-gives-up",
  hero: "BTN",
  cards: "Ah 5h",
  villains: {
    CO: { type: "nit", notes: "Bets the flop when they have it. Has never been seen to bluff." },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Js 8d 4c", acts: "CO check, BTN check" },
    turn: { card: "3s", acts: "CO check" },
  },
};

const threeWay: Spot = {
  id: "bet-or-check.eight-high-two-behind",
  hero: "BB",
  cards: "8c 7c",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call, BB call",
    flop: { cards: "Qd 9s 4h", acts: "BB check, CO check, BTN check" },
    turn: { card: "2d", acts: "" },
  },
};

export const AFTER_THEY_CHECK: Lesson = {
  id: "bet-or-check.after-they-check",
  title: "Nobody wants it?",
  asks: "They passed. Is that mine now?",
  summary:
    "A skipped bet is news. Work out what it removed and what's still there before you pounce.",
  teaches: ["delayed-c-bet", "probe"],
  steps: [
    {
      id: "skipped",
      title: "The raiser didn't bet",
      table: { spot: nineEight, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "You called from the big blind with [9s 8s] and flopped second pair on [Kd 9h 4c]. You checked to the raiser, like people do. And the raiser checked too.\n\nThe turn is the [2s]. It's on you.",
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["probe", "value-target"],
            kind: "act",
            prompt: "$21 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You'll often win anyway. You're also letting ace-queen and queen-jack see the river for free, and they'd pay for it.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "They'd have bet a good king. Small pairs, straight draws and some ace-highs call $12, and you're ahead of most of it.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.4,
                verdict: "wrong",
                why: "$30 chases off everything you beat and keeps the shy kings. You had the right idea and the wrong number.",
              },
            ],
            explain:
              "Second pair was nothing special when they could have anything. Then they skipped a bet they usually make. Your cards didn't improve. Your opposition got worse.",
          },
        },
      ],
    },
    {
      id: "what-left",
      title: "What did that check throw out?",
      table: { spot: nineEight, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Betting first after the raiser skips the flop is called a {probe|probe bet}. The name doesn't matter much. The reason does: a check takes some hands away, and you can say which.\n\nGo through the button's hands and ask what each one **usually** does on that flop.",
        },
        {
          kind: "question",
          question: {
            id: "sort-check",
            think: "read",
            concepts: ["capped", "range"],
            kind: "sort",
            prompt: "This rec raised the button and checked [Kd 9h 4c]. Where's each group now?",
            buckets: [
              { id: "gone", label: "Would have bet" },
              { id: "here", label: "Still here" },
            ],
            items: [
              { id: "kings", label: "A-K, K-Q and K-J", hands: "AK, KQ, KJ", in: "gone" },
              { id: "sets", label: "4-4 and 9-9", hands: "44, 99", in: "gone" },
              {
                id: "nines",
                label: "A-9 and T-9",
                hands: "A9, T9s",
                in: ["gone", "here"],
                why: "Could go either way. About half of them bet.",
              },
              { id: "ace-high", label: "A-Q, A-J and A-T", hands: "AQ, AJ, AT", in: "here" },
              { id: "draws", label: "Q-J, J-T and Q-T", hands: "QJ, JT, QT", in: "here" },
              { id: "pairs", label: "8-8 down to 5-5", hands: "88-55", in: "here" },
            ],
            explain:
              "Nearly everything left is ace-high, a gutshot or a small pair, and nines beat all three. Notice that it's a fact about **this person**. They bet top pair both times they had it. Against somebody who checks it, that first pile walks right back in.",
          },
        },
      ],
    },
    {
      id: "two-checks",
      title: "Two checks before you pounce",
      blocks: [
        {
          kind: "text",
          text: "“They checked, so they've got nothing, so I bet.” That works often enough to be dangerous. Put two questions in the middle of it.\n\n**Would this person have bet their big hands?** On a wet flop, most people would: they're scared of the next card. On ace-high and quiet, plenty of people check top pair because nothing's chasing it.\n\n**What's left, and does it fold?** Ace-high folds on the river. A pair of sevens that's come this far wants to see your cards.",
        },
        {
          kind: "question",
          question: {
            id: "honest-check",
            think: "read",
            concepts: ["capped", "static"],
            kind: "sort",
            prompt:
              "The raiser checks the flop. On which boards can you believe that they're weak?",
            buckets: [
              { id: "believe", label: "Mostly believe it" },
              { id: "careful", label: "Careful" },
            ],
            items: [
              { id: "jt8", label: "[Jh Th 7c]", in: "believe" },
              { id: "986", label: "[9d 8d 4s]", in: "believe" },
              {
                id: "a72",
                label: "[Ac 7d 2s]",
                in: "careful",
                why: "Nothing to protect, and an ace that's worried about its kicker.",
              },
              {
                id: "kk5",
                label: "[Ks Kd 5h]",
                in: "careful",
                why: "Somebody with a king has all day.",
              },
              { id: "q95", label: "[Qh 9h 5c]", in: "believe" },
            ],
            explain:
              "Ask how much a big hand would have **lost** by checking. On jack-ten-seven it risks half the deck, so it bets, and a check really is weak. On ace-seven-deuce it risks nothing, so the check could be anything.",
          },
        },
      ],
    },
    {
      id: "twice",
      title: "They checked twice",
      table: { spot: jackTen },
      blocks: [
        {
          kind: "text",
          text: "A different hand. You had [Jh Th] on [9h 8c 3h], a monster of a draw. You checked, hoping to raise, and they checked. You checked the turn and they checked again. The river missed.\n\nJack-high. $21 that nobody's asked for.",
        },
        {
          kind: "question",
          question: {
            id: "jt-river",
            think: "choose",
            concepts: ["bluff", "capped"],
            kind: "act",
            prompt: "You're first on the river.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Jack-high loses to everything they checked with. You'd be giving up the easiest money in the lesson.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.8,
                verdict: "best",
                why: "Ace-queen, king-ten and queen-jack all beat you and all fold. It needs to work under half the time and it works a lot more than that.",
              },
              {
                id: "huge",
                act: "bet",
                size: 3,
                verdict: "wrong",
                why: "$65 to win $21. The ace-highs were leaving for $17.",
              },
            ],
            explain:
              "Twice they could have bet and twice they didn't, on a flop where a pair of tens would've been terrified. Mostly it's two high cards that missed. High cards fold.",
          },
        },
      ],
    },
    {
      id: "nines-river",
      title: "So does the nine bet again?",
      table: { spot: nineEight },
      blocks: [
        {
          kind: "text",
          text: "Back to nine-eight. Suppose you'd checked the turn too, and now it's the river. They've checked twice. You're even more likely to have the best hand than you were.",
        },
        {
          kind: "question",
          question: {
            id: "nine-river",
            think: "choose",
            concepts: ["thin-value", "showdown-value"],
            kind: "act",
            prompt: "[Kd 9h 4c], [2s], [6d]. $21, and you're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You win at showdown most of the time. And queen-jack can still bluff if you leave it the space.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.3,
                verdict: "fine",
                why: "$6 might get looked up by sevens or a curious ace. It also gets looked up by better nines. About even.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "Who calls $16? Ace-queen had two cards to come on the turn. Now it has ace-high and no reason.",
              },
            ],
            explain:
              "Backwards, isn't it? The jack-high bets and the good hand checks. On the turn, ace-queen and the draws could still improve, so they'd pay for a card. On the river there's no card to buy. They fold to any bet, which is great news if you've got nothing and useless if you've got a nine.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "After two checks",
          text: "Your medium pair should have bet the turn. By the river, your **nothing** bets and your **medium** shows down, unless this person calls with ace-high. Then the medium hand bets and the nothing gives up. Same two hands, swapped by who's sitting there.",
        },
      ],
    },
    {
      id: "delayed",
      title: "When you're the one who skipped",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "It works from the other side as well. You raised the button with queen-ten, the flop came [Ac 7s 2h], and you didn't take your one cheap shot at it. That's all right, it keeps. Now the turn's a [4d] and the big blind checks **again**.\n\nA rec with an ace usually bets the turn once you've shown no interest. So now you try it. That's a {delayed-c-bet}: the flop bet you didn't make, a street later, with better information.",
        },
        {
          kind: "question",
          question: {
            id: "qt-turn",
            think: "choose",
            concepts: ["delayed-c-bet", "bluff"],
            kind: "act",
            prompt: "$21. Queen-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You keep your $14 and lose to king-high at the end. Nobody ever went broke this way.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "It needs to work two times in five. More than half their hands have nothing, and they've told you twice.",
              },
              {
                id: "big",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "$40 to move the hands that were moving for $14.",
              },
            ],
            explain:
              "On the flop they'd shown you one check, and everybody checks to the raiser. The second one is information. If they call, you're done: no second try at an ace.",
          },
        },
      ],
    },
    {
      id: "patience",
      title: "Or check again, on purpose",
      table: { spot: patient },
      blocks: [
        {
          kind: "text",
          text: "There's a patient version for when you're first. You checked [Js 9s 2c], they checked behind. If you bet the turn, small pairs call and nothing-hands fold. If you check **again**, both of them tend to bet: sixes because they think you've got ace-king, queen-high because you look finished.\n\nThen you raise.",
        },
        {
          kind: "question",
          question: {
            id: "raise-stab",
            think: "choose",
            concepts: ["check-raise", "capped", "combo-draw"],
            kind: "act",
            prompt:
              "You have [Qs Ts]. You checked twice, and this rec bets $30 into $47. They'd have bet a set or jack-nine on the flop.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Fifteen cards make you a straight or a flush. You're in better shape than most pairs.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "The price is fine and the draw is huge. You'd just be leaving the folds behind.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.85,
                verdict: "best",
                why: "Half of what bets here can't stand $120, and the other half has to dodge fifteen cards.",
              },
            ],
            explain:
              "Their flop check took the monsters out, and your second check got the rest to put $30 in. It needs somebody who bets at two checks. If they just check along, you've had a free card, which with this hand is no tragedy.",
          },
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
            id: "nine-eight",
            title: "Second pair, and the raiser skipped the flop",
            start: {
              table: { spot: nineEight, at: onTurn },
              question: {
                id: "start",
                think: "goal",
                concepts: ["probe"],
                kind: "choice",
                prompt: "You're betting $12 with nine-eight. So that…",
                options: [
                  {
                    id: "call",
                    label: "queen-jack, sevens and ace-queen call",
                    verdict: "best",
                    why: "All behind you, all still curious.",
                  },
                  {
                    id: "fold",
                    label: "a king folds",
                    verdict: "wrong",
                    why: "It won't, and there aren't many left.",
                  },
                  {
                    id: "find-out",
                    label: "I find out if the check was real",
                    verdict: "wrong",
                    why: "You'll find out, for $12. Better to have a reason to be glad about the call.",
                  },
                ],
                explain: "A value bet, with second pair, because their good hands left.",
              },
            },
            twists: [
              {
                id: "ace",
                changes: "board",
                from: "start",
                say: "One card's different: the king on the flop is an ace. [Ad 9h 4c], and they checked.",
                table: { spot: aceOnBoard },
                question: {
                  id: "ace",
                  think: "choose",
                  concepts: ["static", "showdown-value"],
                  kind: "act",
                  prompt: "Still second pair, still $21, still the [2s].",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Ace-eight and ace-ten check this flop all the time. And the hands that were paying you, ace-queen and ace-jack, just got a pair.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.4,
                      verdict: "fine",
                      why: "Small pairs might pay $8, and king-queen goes away. Stop there if you're called.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "What calls $16 here has you beaten about two times in three.",
                    },
                  ],
                  explain:
                    "Two things happened at once. Aces that were high cards became pairs. And an ace-high board is quiet, so people check their good hands on it.",
                },
                shift:
                  "Same pair, same person, same check. The check means less on this board, and the hands you wanted a call from turned into hands that beat you.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "King-high again. This rec has checked a set and two pair tonight and enjoyed it.",
                table: { spot: trapper, at: onTurn },
                question: {
                  id: "trapper",
                  think: "read",
                  concepts: ["capped", "slowplay"],
                  kind: "choice",
                  prompt: "How much did their check tell you?",
                  options: [
                    {
                      id: "less",
                      label: "Less. The big hands could still be there",
                      verdict: "best",
                      why: "“They'd have bet it” was the whole read, and it isn't true of this person.",
                    },
                    {
                      id: "same",
                      label: "The same. A check's a check",
                      verdict: "wrong",
                      why: "A check from someone who bets their sets is a different action from a check by someone who doesn't.",
                    },
                    {
                      id: "monster",
                      label: "A lot: now they must have a monster",
                      verdict: "wrong",
                      why: "They still miss most flops. Two traps in a night doesn't mean three.",
                    },
                  ],
                  explain:
                    "Most of their hands are still ace-high and small pairs, because most hands always are. So a small bet's still all right. What goes is the confidence: no second bet, and no argument if they raise.",
                },
                shift:
                  "The board and your hand are the same. The first pile, the hands that would have bet, came back into play, so everything you do gets smaller.",
              },
              {
                id: "air",
                changes: "cards",
                from: "start",
                say: "The honest rec again, but you've got [7h 6h]. Nothing at all.",
                table: { spot: sevenSix, at: onTurn },
                question: {
                  id: "air",
                  think: "predict",
                  concepts: ["bluff", "fold-equity"],
                  kind: "act",
                  prompt: "One skipped bet. Is it yours?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Queen-jack and ace-queen aren't folding a turn to $12. See if they check again.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.55,
                      verdict: "fine",
                      why: "Only if you'll fire the river as well, when those hands have run out of cards. As a single shot it falls a bit short.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "$30 to win $21, when waiting a street makes it cheaper and likelier.",
                    },
                  ],
                  explain:
                    "They're weak, but weak isn't the same as gone. Three in ten fold here to half the pot and you need more than that. After another check, on a blank river, it's more like seven in ten.",
                },
                shift:
                  "The same facts that made nine-eight a bet make seven-six a check: they'll call with worse than a nine. That's only good news if you've got the nine.",
              },
            ],
            lesson:
              "A check removes something. What it removes depends on the person and the board. What you do about it depends on whether the rest calls or folds, and which one you were hoping for.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Would **this person** have bet their big hands on **this board**? Then the check means something.",
    "Next: does what's left call, or fold? Value needs one, a bluff needs the other.",
    "Turn: bet the medium pair while they'll still pay for a card. River: bet the nothing.",
    "Checking to the raiser is manners. The raiser checking, or anyone checking twice, is information.",
  ],
  drills: [
    {
      id: "wet-skip",
      table: { spot: aceSeven },
      tags: { ...OUT_100, level: 1, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["capped"],
          kind: "pick",
          prompt:
            "The raiser checked back [Th 8h 5s]. This person bets top pair and hates draws. What do they still have?",
          options: [
            { id: "ak", label: "Ace-king", right: true },
            { id: "66", label: "Pocket sixes", right: true },
            {
              id: "jj",
              label: "Pocket jacks",
              right: false,
              why: "On that flop, in those hands? They'd have bet it like it was on fire.",
            },
            {
              id: "at",
              label: "Ace-ten",
              right: false,
              why: "Top pair and two hearts out there. That was a bet.",
            },
            { id: "kq", label: "King-queen", right: true },
          ],
          explain:
            "Big cards and small pairs. Everything that could be frightened has already bet.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["probe", "value-bet"],
          kind: "act",
          prompt: "You have ten-nine, and the turn's the [3c]. $21.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You have top pair, they have two overcards, and you're giving them away for free.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Sixes, sevens, ace-king with a feeling, a small heart draw. All behind you.",
            },
          ],
          explain:
            "Top pair with a nine for a kicker can be a worry on a board like this. It isn't one when everything that beats it would've bet a street ago.",
        },
      ],
    },
    {
      id: "k8-river",
      table: { spot: kingEight },
      tags: { ...OUT, level: 2, street: "river", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value", "value-target"],
          kind: "act",
          prompt: "You have [Ks 8s] this time, checked through twice. The river's the [6d]. $21.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "The nine was happy to show down. This one has customers: every nine, and sixes, and some sevens.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "So that nines call. A better king would've bet by now, usually twice.",
            },
            {
              id: "huge",
              act: "bet",
              size: 3,
              verdict: "wrong",
              why: "A nine doesn't have $65 of curiosity in it.",
            },
          ],
          explain:
            "One pip up the ladder and it flips. The nine had nobody worse calling. The king has the nines.",
        },
      ],
    },
    {
      id: "a5-nit",
      table: { spot: nitPassed },
      tags: { ...IN_100, level: 1, street: "turn", players: ["nit"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "bluff"],
          kind: "act",
          prompt:
            "The nit raised, then checked the flop and the turn. [Js 8d 4c], [3s]. You have ace-high. $23.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They've got ace-king or ace-queen and they've given up on it. That beats you, and you're letting it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Better ace-highs fold, and if a pair of nines digs in you've got an ace and a deuce to help.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.8,
              verdict: "wrong",
              why: "They'd fold for $14. Don't tip.",
            },
          ],
          explain:
            "A nit who doesn't bet isn't being coy. When someone tells the truth all night, take them at their word both ways.",
        },
      ],
    },
    {
      id: "three-way",
      table: { spot: threeWay },
      tags: {
        level: 2,
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: true,
        players: ["rec"],
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["multiway", "bluff"],
          kind: "act",
          prompt: "Everybody checked [Qd 9s 4h]. The turn's the [2d]. You have eight-high. $31.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Two people have to fold, and each of them had a reason to call your raiser in the first place. A nine, sevens or king-jack stays.",
            },
            {
              id: "stab",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "If each folds half the time, both fold one time in four. You need one in three, and that's if a half's not generous.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "A pricier version of the same sum.",
            },
          ],
          explain:
            "Nobody wanting it isn't the same as everybody folding it. With one person you'd think about it. With two, let it go.",
        },
      ],
    },
    {
      id: "jt-people",
      tags: { ...OUT, level: 2, street: "river", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "jt-river",
        title: "A missed draw, checked twice",
        start: {
          table: { spot: jackTen },
          question: {
            id: "why",
            think: "predict",
            concepts: ["bluff"],
            kind: "choice",
            prompt: "You bet $17 into $21 with jack-high. Who are you hoping to hear from?",
            options: [
              {
                id: "highs",
                label: "Ace-high and king-high, folding",
                verdict: "best",
                why: "They beat you, there are lots of them, and they can't call.",
              },
              {
                id: "pairs",
                label: "Pocket sevens, folding",
                verdict: "wrong",
                why: "Some do. Don't count on it, though: sevens have waited three streets to see your cards.",
              },
              {
                id: "worse",
                label: "Ten-high, calling",
                verdict: "wrong",
                why: "You've found a hand you beat. Well done. It isn't calling.",
              },
            ],
            explain: "A bluff with a name on it: ace-queen.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "A station raised the button this time, and checked it twice.",
            table: { spot: jackTenStation },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station", "bluff"],
              kind: "act",
              prompt: "Jack-high, river, $21.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Your bluff was aimed at ace-high. This one has seen ace-high win and wants to see it again.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.8,
                  verdict: "wrong",
                  why: "So that who folds? King-queen, maybe. That's not enough names.",
                },
              ],
              explain:
                "The hands are nearly the same as the rec's. What they do with them isn't, and you've been told so, more than once. Lose the $10 and move on.",
            },
            shift:
              "They checked exactly as often. It just doesn't mean “I'll fold” from somebody who doesn't.",
          },
        ],
        lesson:
          "Two checks tell you they aren't strong. Only the person tells you whether that matters.",
      },
    },
    {
      id: "delayed-value",
      table: { spot: eightSeven },
      tags: { ...IN_100, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["delayed-c-bet", "thin-value"],
          kind: "act",
          prompt:
            "You checked back [Kc 8d 3s] with eight-seven. The turn is the [5c] and the rec checks again. $21.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Safe, and a little sad. They've said twice that they don't have a king.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.55,
              verdict: "best",
              why: "Fives, threes, sevens and club draws call. Your flop check makes you look like ace-high.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "Fives leave. The king who was napping wakes up.",
            },
          ],
          explain:
            "The flop check cost you nothing and bought you a read. A delayed bet isn't always a bluff; this one wants a call.",
        },
      ],
    },
    {
      id: "qt-called",
      table: { spot: queenTen },
      tags: { ...IN, level: 3, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "then-what",
          think: "predict",
          concepts: ["delayed-c-bet", "barrel"],
          kind: "choice",
          prompt:
            "You bet $14 with queen-high and they call. The river's a brick and they check. What did the call do to your plan?",
          options: [
            {
              id: "over",
              label: "Ended it: the hands that fold have folded",
              verdict: "best",
              why: "What's left is a small ace, a seven or a pocket pair, and all of them have made up their mind.",
            },
            {
              id: "again",
              label: "Set it up: a second bet looks like a real ace",
              verdict: "wrong",
              why: "It does, to somebody thinking about what you have. This is a rec with a seven, thinking about their seven.",
            },
            {
              id: "small",
              label: "Changed the size: try $8 to see if they're serious",
              verdict: "wrong",
              why: "They were serious for $14.",
            },
          ],
          explain:
            "One try at a pot nobody wanted. If somebody turns out to want it, that was the answer.",
        },
      ],
    },
    {
      id: "patient-set",
      table: { spot: patient, at: { street: "turn", acts: 0 } },
      tags: { ...OUT, level: 3, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "bet-or-again",
          think: "predict",
          concepts: ["giving-rope", "capped"],
          kind: "choice",
          prompt:
            "Before that $30 went in: you're first on the turn with your big draw, and the flop checked through. What does checking **again** need to be better than betting?",
          options: [
            {
              id: "bets",
              label: "That they bet when somebody's checked twice",
              verdict: "best",
              why: "You've seen it, with sixes and with queen-high. Without that you're just giving out free cards.",
            },
            {
              id: "strong",
              label: "That they've got something strong enough to bet",
              verdict: "wrong",
              why: "Strong hands went on the flop. You're counting on weak ones.",
            },
            {
              id: "hit",
              label: "That your draw comes in on the river",
              verdict: "wrong",
              why: "Nice if it does. The raise is meant to work before that.",
            },
          ],
          explain:
            "It's the check-everything idea, one street later, and it rests on the same thing. If they've checked behind with sixes tonight, bet the turn yourself.",
        },
      ],
    },
    {
      id: "check-meanings",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-plans",
          think: "choose",
          concepts: ["capped", "value-target"],
          kind: "sort",
          prompt: "They've checked twice and it's the river. You act now. What does each hand do?",
          buckets: [
            { id: "bluff", label: "Bet, for a fold" },
            { id: "value", label: "Bet, for a call" },
            { id: "check", label: "Check" },
          ],
          items: [
            { id: "air-rec", label: "Ten-high, against a rec who missed", in: "bluff" },
            { id: "top", label: "Top pair, weak kicker, against the same rec", in: "value" },
            {
              id: "second",
              label: "Second pair, bad kicker, against the same rec",
              in: "check",
              why: "Worse doesn't call and better doesn't fold.",
            },
            {
              id: "air-station",
              label: "Ten-high, against someone who's called rivers with ace-high",
              in: "check",
            },
            {
              id: "second-whale",
              label: "Second pair, good kicker, against that same curious person",
              in: "value",
            },
          ],
          explain:
            "Look at the shape: strong bets, medium checks, nothing bets. Then look at how it changes for the curious one. The checks told you they're weak. The person tells you what weak does.",
        },
      ],
    },
    {
      id: "say-skip",
      table: { spot: nineEight, at: onTurn },
      tags: { ...OUT, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "talk",
          think: "read",
          concepts: ["probe", "capped"],
          kind: "say",
          prompt:
            "Talk it through: what did the skipped bet remove, what's left, and why does that make second pair a bet?",
          model:
            "This person bets top pair, so a good king's mostly gone, and so are the sets. What's left is ace-high, straight draws like queen-jack, and small pairs. Nine-eight beats all of that, and on the turn they'll still pay $12 to see one more card. If it had been an ace-high flop, or somebody who traps, I'd check.",
          points: [
            "You named the hands that would have bet",
            "You based that on something this person did",
            "You named what's left, and that it calls",
            "You said what would make the check mean less",
          ],
          explain: "Removed, left, and then what the rest does. In that order, before any chips.",
        },
      ],
    },
  ],
};

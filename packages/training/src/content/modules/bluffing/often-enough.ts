import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { LAST_TO_ACT, queenNineSpades } from "./spots";

/**
 * The river range counted here: 88, 99, TT (15) / missed spades AsKs, AsTs, KsTs, As8s (4) / A7s
 * (3) / spade draws that hit the jack, AsJs, KsJs, JsTs (3) / QQ (3) / full houses JJ, 77, 66 (9).
 * 37 combos. He'd
 * have folded his other ace-highs to $180, and re-raised kings and aces.
 */
export const queenNineAce = vary(queenNineSpades, {
  id: "bluffing.q9-ace-river",
  line: {
    river: { card: "Ac", acts: "HJ check" },
  },
});
export const queenNineCaller = vary(queenNineSpades, {
  id: "bluffing.q9-he-called-nines",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Called a big river bet with pocket nines last week, with a jack on the board. Was right, too.",
    },
  },
});

export const nineSevenMissed: Spot = {
  id: "bluffing.97-draws-missed",
  stack: 300,
  hero: "BTN",
  cards: "9h 7h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 8c 3d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Kd", acts: "BB check" },
  },
};

export const queenJackDry: Spot = {
  id: "bluffing.qj-ace-high-dry",
  stack: 300,
  hero: "CO",
  cards: "Qc Jc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ad 8s 3h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "6d", acts: "BB check, CO bet 30, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

export const aceFiveReRaised: Spot = {
  id: "bluffing.a5-three-bet-reg",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ac 5c",
  villains: {
    CO: { type: "reg", notes: "Bets a king when he has one. Folds one pair when it gets silly." },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Kh 7d 2s", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "9h", acts: "CO check, BTN check" },
    river: { card: "4d", acts: "CO check" },
  },
};

export const oftenEnough: Lesson = {
  id: "bluffing.often-enough",
  title: "Often enough?",
  asks: "Will it work as often as it has to?",
  summary: "One half is arithmetic. The other half is a count, not a feeling.",
  teaches: ["break-even", "fold-equity"],
  steps: [
    {
      id: "the-number-first",
      title: "The easy half",
      table: { spot: queenNineSpades },
      blocks: [
        {
          kind: "text",
          text: "A {3-bet|re-raised} pot. You bet [Qs 9s] on the flop, picked up a {flush-draw} on the turn, bet $180, and got called again. The jack of diamonds missed all of it.\n\n$567 in the middle, $720 behind. You're looking at $475, which is meant to fold eights, nines and tens.",
        },
        {
          kind: "question",
          question: {
            id: "bar",
            think: "predict",
            concepts: ["break-even"],
            kind: "number",
            prompt: "How often does a $475 bet into $567 have to work?",
            hint: "What you risk, over what you risk plus what's already there.",
            answer: 46,
            within: 3,
            unit: "%",
            explain:
              "475 ÷ (475 + 567) is about 46%. You'll never be off by much if you say “a bit under pot, so a bit under half”.",
          },
        },
        {
          kind: "text",
          text: "That took five seconds and it's not where bluffs go wrong. They go wrong in the next bit, where people say “yeah, he folds about half” because half was the number they needed.",
        },
      ],
    },
    {
      id: "dont-swap-sums",
      title: "Two sums that look alike",
      blocks: [
        {
          kind: "compare",
          head: ["", "Calling a bet", "Making a bluff"],
          rows: [
            ["The question", "How often am I **good**?", "How often do they **go**?"],
            ["The sum", "Call ÷ pot after your call", "Bet ÷ (bet + pot before it)"],
            ["$100, $100 pot", "33%", "50%"],
          ],
        },
        {
          kind: "text",
          text: "“I'm getting a good price on this bluff” is the two of them glued together. Nobody's giving you a price. You're setting one, and the other person says yes or no.",
        },
      ],
    },
    {
      id: "count-the-groups",
      title: "The other half: count",
      table: { spot: queenNineSpades },
      blocks: [
        {
          kind: "text",
          text: "He called a re-raise, then $40, then $180 on six-trey-trey-seven. Kings and aces would have re-raised before the flop. His ace-king without a spade left on the turn. So it's pairs, a few big spades, and people who aren't leaving.",
        },
        {
          kind: "question",
          question: {
            id: "who-folds-475",
            think: "predict",
            concepts: ["fold-equity", "combo"],
            kind: "sort",
            prompt:
              "You haven't seen him here, so go by what most people do. You bet $475. Sort them.",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "calls", label: "Calls" },
            ],
            items: [
              { id: "eights-tens", label: "8-8, 9-9 and T-T", hands: "88, 99, TT", in: "folds" },
              {
                id: "spades",
                label: "Missed spades: [As Ks], [Ks Ts]",
                hands: "AsKs, AsTs, KsTs, As8s",
                in: "folds",
                why: "Only four. You're holding two of the spades yourself.",
              },
              { id: "sevens", label: "A-7 suited", hands: "A7s", in: "folds" },
              {
                id: "jacks",
                label: "Spades with a jack: [As Js], [Ks Js]",
                hands: "AsJs, KsJs, JsTs",
                in: "calls",
                why: "They called with the draw and hit the jack instead. They're delighted.",
              },
              { id: "queens", label: "Q-Q", hands: "QQ", in: "calls" },
              {
                id: "boats",
                label: "J-J, 7-7 and 6-6",
                hands: "JJ, 77, 66",
                in: "calls",
                why: "Three each, and all of them full houses.",
              },
            ],
            explain:
              "22 fold, 15 call. That's 59% against a bar of 46%, so the bet makes money, with about five hands to spare. That isn't many.\n\nIt leaves out aces and kings, because he re-raises those. If he sometimes just calls with them, put six more on the right and you're at 51%.",
          },
        },
      ],
    },
    {
      id: "which-group-decides",
      title: "One group decides it",
      table: { spot: queenNineSpades },
      blocks: [
        {
          kind: "text",
          text: "When it's this close, don't try to feel whether it's 59 or 52. Take each group and flip it. Most of them don't matter.",
        },
        {
          kind: "question",
          question: {
            id: "flip-one",
            think: "predict",
            concepts: ["fold-equity"],
            kind: "choice",
            prompt:
              "Suppose you're wrong about one group. Which mistake turns this into a losing bet?",
            options: [
              {
                id: "tens",
                label: "Pocket tens call",
                verdict: "best",
                why: "Six combos cross the line. 16 out of 37 fold, which is 43%, and you needed 46.",
              },
              {
                id: "spades",
                label: "He never had the missed spades",
                verdict: "wrong",
                why: "18 of 33 still fold. That's 55%.",
              },
              {
                id: "queens",
                label: "Pocket queens fold as well",
                verdict: "wrong",
                why: "That mistake goes your way.",
              },
              {
                id: "sevens",
                label: "Ace-seven calls out of spite",
                verdict: "wrong",
                why: "Three combos. 19 of 37 is still half.",
              },
            ],
            explain:
              "So the whole bluff comes down to one sentence: **he folds pocket tens here**. That's a sentence you can argue about. Most people at these stakes will call two bets with tens and hate a third one that's most of their stack, especially when a jack has just landed on top. So it's more likely than not. But you haven't seen him do it, and a man who hangs on to tens makes this a bad bet.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Find the sentence",
          text: "A close bluff rests on one group. Say it as something you'd bet on: “he folds tens to $475”. If you think it's true more often than not, fire. If you'd only be hoping, check, and watch for it the next time he's in one of these.",
        },
      ],
    },
    {
      id: "cheaper-is-dearer",
      title: "Why not save some money?",
      table: { spot: queenNineSpades },
      blocks: [
        {
          kind: "text",
          text: "Everybody's hand goes to $320 at this point. It needs less, it hurts less. But look at what you're buying.",
        },
        {
          kind: "compare",
          head: ["Bet", "Needs", "Who goes", "Folds"],
          rows: [
            ["$320", "36%", "Spades, A-7, eights", "35%"],
            ["$475", "46%", "…and nines and tens", "59%"],
            ["$720", "56%", "…nobody new", "59%"],
          ],
          note: "Our guesses about the usual rec, with the counts behind them. $320 is a price nines and tens will pay. $720 folds the same hands as $475.",
        },
        {
          kind: "question",
          question: {
            id: "river-size",
            think: "choose",
            concepts: ["fold-equity", "break-even"],
            kind: "act",
            prompt: "So what do you do with queen-high?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You lose what's in there and sleep fine. If you don't believe he folds tens, this is right.",
              },
              {
                id: "small",
                act: "bet",
                to: 320,
                verdict: "wrong",
                why: "Tens and nines call $320. You've given him the one price where your bluff turns into his value.",
              },
              {
                id: "right",
                act: "bet",
                to: 475,
                verdict: "best",
                why: "Our best guess at the smallest number that folds the tens. That's all a bluff size is.",
              },
              {
                id: "all",
                act: "allin",
                verdict: "wrong",
                why: "$245 more to fold the same hands. When he has pocket sevens, that's $245 you handed over for nothing.",
              },
            ],
            explain:
              "Smaller needs to work less often and works less often still. Bigger folds nobody new. The size comes from the tens. And sometimes he has the full house, shoves, and you fold. The bet was just as good.",
          },
        },
      ],
    },
    {
      id: "the-board-counts",
      title: "Let the flop do the counting",
      blocks: [
        {
          kind: "text",
          text: "You won't count combos with somebody tapping the table. You don't have to. One question gets you most of the way: **was there anything to draw to on the flop?**\n\nIf there wasn't, whoever called twice has a pair. Pairs have to be talked out of it. If there were draws everywhere and they all missed, a big slice of the range just died, and it folds to small change.",
        },
        {
          kind: "spectrum",
          title: "What's left on the river after two calls",
          rows: [
            {
              label: "Ace-eight-trey, hardly a draw",
              parts: [
                { label: "Two pair or better", share: 10, tone: "value", does: "Calls" },
                { label: "Aces", share: 38, tone: "medium", does: "Calls most bets" },
                {
                  label: "Eights and small pairs",
                  share: 50,
                  tone: "accent",
                  does: "Folds to a big one, perhaps",
                },
                { label: "Nothing", share: 2, tone: "air", does: "Folds" },
              ],
            },
            {
              label: "Ten-eight-trey, two clubs",
              parts: [
                { label: "Two pair or better", share: 8, tone: "value", does: "Calls" },
                {
                  label: "Top pair or a hit king",
                  share: 26,
                  tone: "medium",
                  does: "Calls most bets",
                },
                {
                  label: "Eights and small pairs",
                  share: 38,
                  tone: "accent",
                  does: "Folds to a big one, perhaps",
                },
                {
                  label: "Missed draws, ace-high",
                  share: 28,
                  tone: "air",
                  does: "Folds to anything",
                },
              ],
            },
          ],
          note: "A rec in the big blind, two bets called, both rivers blank for the draws. Rough shares. Look at the last block.",
        },
        {
          kind: "question",
          question: {
            id: "small-bet-where",
            think: "predict",
            concepts: ["board-texture", "fold-equity"],
            kind: "choice",
            prompt: "On which of those two rivers can a one-third-pot bluff make money by itself?",
            options: [
              {
                id: "wet",
                label: "Ten-eight-trey, where the draws missed",
                verdict: "best",
                why: "It needs 25% and 28% of his hands are dead before you say a word.",
              },
              {
                id: "dry",
                label: "Ace-eight-trey, since it's so harmless",
                verdict: "wrong",
                why: "Harmless is why he called twice. Nearly everything left is a pair.",
              },
              {
                id: "both",
                label: "Both, a third of the pot is cheap",
                verdict: "wrong",
                why: "Cheap still needs one in four, and on the ace-high board you've got 2%.",
              },
            ],
            explain:
              "Draws on the flop make cheap river bluffs. A dry flop makes a range of pairs, and you either find the number that moves an eight or you check.",
          },
        },
      ],
    },
    {
      id: "the-whole-plan",
      title: "Price the plan before the second bet",
      table: { spot: queenNineSpades, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Wind back to the flop. $127 in the middle, and you've got three bets in mind: $40, $180, $475. That's one bluff, paid in instalments.",
        },
        {
          kind: "math",
          title: "If nobody folds until the river",
          lines: [
            { say: "What the plan costs", sum: "40 + 180 + 475", is: 695, unit: "$" },
            {
              say: "What it wins: the pot and his two calls",
              sum: "127 + 40 + 180",
              is: 347,
              unit: "$",
            },
            { say: "So he has to go this often", sum: "695 / (695 + 347)", is: 67, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Two in three, on a river where we counted 59%. By itself that plan loses. It works because plenty of hands don't last that long: his ace-queen goes on the flop, his king-queen goes on the turn. Those early folds pay for the river.\n\nSo ask “who folds at the end?” **before** the second bet. By the river the first $220 is spent whatever you do, and it isn't a reason to fire or not to.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The orphan bet",
          text: "Betting the turn because it's a good card, getting called, and only then working out who you were planning to fold. If the answer's “nobody”, the turn bet was the mistake.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Move one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "q9",
            title: "Queen-nine, $567 in the middle",
            start: {
              table: { spot: queenNineSpades },
              question: {
                id: "start",
                think: "predict",
                concepts: ["fold-equity"],
                kind: "choice",
                prompt: "The jack of diamonds. $475 needs 46%. What's your count?",
                options: [
                  {
                    id: "over",
                    label: "Over the bar, if tens fold",
                    verdict: "best",
                    why: "59% with them, 43% without.",
                  },
                  {
                    id: "way-over",
                    label: "Miles over it, he's capped",
                    verdict: "wrong",
                    why: "Jacks, sevens and sixes are all full houses. He just called with them.",
                  },
                  {
                    id: "under",
                    label: "Under it, whatever the tens do",
                    verdict: "wrong",
                    why: "Fifteen middle pairs is the biggest group he has.",
                  },
                ],
                explain: "22 of 37, and six of the 22 are tens.",
              },
            },
            twists: [
              {
                id: "ace-river",
                changes: "board",
                from: "start",
                say: "Same everything, but the river is the [Ac].",
                table: { spot: queenNineAce },
                question: {
                  id: "ace-river",
                  think: "predict",
                  concepts: ["scare-card", "fold-equity"],
                  kind: "choice",
                  prompt: "Who joins the folding side now?",
                  options: [
                    {
                      id: "jacks-queens",
                      label: "Pocket jacks and pocket queens",
                      verdict: "best",
                      why: "Jacks were a full house on the other river. Here they're one pair looking at an ace, and so are queens.",
                    },
                    {
                      id: "spades",
                      label: "His ace-king and ace-ten of spades",
                      verdict: "wrong",
                      why: "They just made top pair. That's three combos gone the other way.",
                    },
                    {
                      id: "boats",
                      label: "Pocket sevens and pocket sixes",
                      verdict: "wrong",
                      why: "Still full. They'd like you to have an ace.",
                    },
                  ],
                  explain:
                    "All the pocket pairs from eights to queens hate that card, and you're the one who re-raised before the flop. A handful of spade draws hit it, which costs you a little. On balance the ace is a bit better for you than the jack was.",
                },
                shift:
                  "The bar's still 46%. The list got longer at the top, since nothing between eights and queens improved.",
              },
              {
                id: "he-called",
                changes: "player",
                from: "start",
                say: "The jack again. But this is somebody who called you down with pocket nines last week.",
                table: { spot: queenNineCaller },
                question: {
                  id: "he-called",
                  think: "choose",
                  concepts: ["fold-equity", "read"],
                  kind: "act",
                  prompt: "$567, $720 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Nines and tens were nine of your 22 folds. Without them it's about a third, and there's no size that fixes it.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      to: 475,
                      verdict: "wrong",
                      why: "The sentence was “he folds tens”. You've watched him call with worse.",
                    },
                    {
                      id: "all",
                      act: "allin",
                      verdict: "wrong",
                      why: "Maybe nines go for $720. That's a guess, against something you watched.",
                    },
                  ],
                  explain:
                    "It feels weak to put in $220 and check. The $220 isn't coming back either way. The $475 still can.",
                },
                shift:
                  "Not a card or a dollar changed. One group swapped sides and took the bet with it.",
              },
              {
                id: "smaller",
                changes: "player",
                from: "last",
                say: "Same table, but it's your first opponent again: the one you've never seen in a pot like this.",
                table: { spot: queenNineSpades },
                question: {
                  id: "back-again",
                  think: "choose",
                  concepts: ["fold-equity"],
                  kind: "size",
                  prompt: "Slide to the smallest bet you think folds his tens.",
                  from: 0.3,
                  to: 1.2,
                  bands: [
                    {
                      upTo: 0.6,
                      verdict: "wrong",
                      why: "Tens call this. You've fallen between folding them and saving money.",
                    },
                    {
                      upTo: 0.75,
                      verdict: "fine",
                      why: "Might do it. You're close to his number and guessing.",
                    },
                    {
                      upTo: 0.95,
                      verdict: "best",
                      why: "Enough to fold one pair, and no more than that costs.",
                    },
                    {
                      upTo: 1.2,
                      verdict: "fine",
                      why: "It folds them. You're paying extra on the times he's full.",
                    },
                  ],
                  explain:
                    "You can't know the exact spot. You're looking for a band, and when you're unsure go slightly over it: a bluff that's $40 too big still works, and one that's $40 too small gets called.",
                },
                shift:
                  "Without the nines he called with, you're back to what most people do, and the bet's back too. One hand you'd watched was worth more than your two cards.",
              },
            ],
            lesson:
              "The bar is arithmetic and hardly moves. The count does all the moving, one group at a time.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Bet ÷ (bet + pot) is the bar. Then count hands until you're over it or you aren't.",
    "Close bluffs hang on one group. Say it out loud: “he folds tens to this.”",
    "Draws that missed fold to small bets. Pairs need the right number, or they don't fold.",
    "Ask who folds at the end before you make the second bet.",
  ],
  drills: [
    {
      id: "three-parter-draws",
      table: { spot: nineSevenMissed },
      questions: [
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "Your open-ender missed. You're thinking of $50 into $121. How often does it have to work?",
          answer: 29,
          within: 3,
          unit: "%",
          explain: "50 ÷ 171. Under a third.",
        },
        {
          id: "count",
          think: "predict",
          concepts: ["fold-equity", "combo"],
          kind: "sort",
          prompt: "Ten-eight-trey, deuce, king. The clubs missed. Who folds to $50?",
          buckets: [
            { id: "folds", label: "Folds" },
            { id: "calls", label: "Calls" },
          ],
          items: [
            {
              id: "clubs",
              label: "Missed clubs like [Ac 5c]",
              hands: "AcQc, AcJc, Ac9c, Ac7c, Ac6c, Ac5c, QcJc, Qc9c, Jc9c, 7c6c, 6c5c",
              in: "folds",
            },
            { id: "straights", label: "Q-J and J-9 offsuit", hands: "QJo, J9o", in: "folds" },
            {
              id: "eights",
              label: "Eights: A-8, 9-8, 8-7",
              hands: "A8, 98, 87",
              in: ["folds", "calls"],
              why: "At this price, about half and half.",
            },
            { id: "tens", label: "Tens: A-T, Q-T, J-T", hands: "AT, QT, JT", in: "calls" },
            {
              id: "kings",
              label: "K-T and K-8",
              hands: "KT, K8",
              in: "calls",
              why: "He'll have raised by the time you've put your chips down.",
            },
          ],
          explain:
            "32 combos fold straight off and about half of the 30 eights go with them. That's 47 out of 116, about 40%, and you needed 29.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff"],
          kind: "act",
          prompt: "Nine-high. $121 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You beat seven-six. You can't win this by being patient.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.42,
              verdict: "best",
              why: "The missed draws don't need more persuading than this.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "Folds the eights and some tens, for more than twice the risk. Good against people who hate that king.",
            },
          ],
          explain:
            "A flop with that many draws leaves a pile of nothing on a river like this. It's one of the few places a small bluff earns its keep.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "three-parter-dry",
      table: { spot: queenJackDry },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["range", "dry"],
          kind: "choice",
          prompt:
            "Ace-eight-trey, no flush draw, nothing but the odd gutshot. He's called $12 and $30. What's his river range made of?",
          options: [
            {
              id: "pairs",
              label: "Aces and eights, with hardly anything that missed",
              verdict: "best",
              why: "There was almost nothing to miss. Nearly anyone who called twice has a pair they like, and the one little gutshot, five-four, just got there.",
            },
            {
              id: "floats",
              label: "A lot of king-high that was hoping",
              verdict: "wrong",
              why: "On the flop, a few. The $30 cleared them out.",
            },
            {
              id: "sets",
              label: "Mostly two pair and sets, slowplaying",
              verdict: "wrong",
              why: "Some. But a pair of aces with a poor kicker is the biggest group by far.",
            },
          ],
          explain:
            "Hardly any draws on the flop means pairs on the river. It's a rule of thumb you can use in two seconds.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          kind: "act",
          prompt: "Queen-high, $105 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You lose. The two bets were fine and they ran into a pair of aces.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "It needs a third of his hands. Fewer than one in four go: a few small pairs and a grumpy eight.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Eights fold now, most of them. Aces don't, and there are too many. It lands a little short of the half you need.",
            },
          ],
          explain:
            "You'd need somebody who lets go of ace-five. If you've watched this one do it, the pot-size bet becomes right. You haven't.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "three-parter-reg",
      table: { spot: aceFiveReRaised },
      questions: [
        {
          id: "left",
          think: "read",
          concepts: ["capped", "range"],
          kind: "choice",
          prompt:
            "A re-raised pot. He called $50 on king-seven-deuce, then checked the turn and the river after you checked back. What's he got?",
          options: [
            {
              id: "pocket-pairs",
              label: "Pocket pairs below the king",
              verdict: "best",
              why: "They called one bet and hoped it would stay quiet. A king would have bet this river.",
            },
            {
              id: "kings",
              label: "Ace-king and king-queen",
              verdict: "wrong",
              why: "He bets a king when he has one, and you'd given him the chance by checking.",
            },
            {
              id: "hearts",
              label: "Hearts that missed",
              verdict: "wrong",
              why: "There was one heart on the flop. Nobody was drawing to that for $50.",
            },
          ],
          explain:
            "Eights, tens, jacks, some queens, and a bit of ace-queen. That's a range with a lid on it and nothing at the bottom either.",
        },
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt: "Say you bet $250 into $247. What does it need?",
          answer: 50,
          within: 2,
          unit: "%",
          explain:
            "Pot-size, so half. Three in four of his hands are those pocket pairs, so the question is whether they go.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          kind: "act",
          prompt: "You have ace-high, and it beats almost none of what's left.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Ace-high beats next to nothing he has here. You're conceding $247.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Some jacks pay $125 to see it. You'll get folds from eights and ace-queen, which is about enough.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "He folds one pair when it gets silly. $245 with a pair of tens on a king-high board is silly.",
            },
          ],
          explain:
            "Your check on the turn helped. It let him tell you he has no king, and it's the sort of thing you'd do with one yourself.",
        },
      ],
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
    },
    {
      id: "which-sizes-work",
      questions: [
        {
          id: "forty-percent",
          think: "predict",
          concepts: ["break-even"],
          kind: "pick",
          prompt:
            "There's $100 in the middle. You're confident 40% of her hands fold to anything from $30 up, and nothing else folds at any price. Which bets make money?",
          options: [
            {
              id: "thirty",
              label: "$30",
              right: true,
              why: "Needs 23%. The best of them, since you risk least for the same folds.",
            },
            { id: "fifty", label: "$50", right: true, why: "Needs 33%." },
            {
              id: "seventy-five",
              label: "$75",
              right: false,
              why: "Needs 43%. Just over what you've got.",
            },
            { id: "hundred", label: "$100", right: false, why: "Needs 50%." },
            {
              id: "two-hundred",
              label: "$200",
              right: false,
              why: "Needs 67%. It scares nobody new.",
            },
          ],
          explain:
            "When a bigger bet doesn't fold anyone extra, the cheapest one that does the job wins. Size up only when it buys another group.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "plan-price",
      questions: [
        {
          id: "total-risk",
          think: "predict",
          concepts: ["break-even", "barrel"],
          kind: "number",
          prompt:
            "Pot's $21 on the flop. Your plan is to bet $15, then $35, then $100 with nothing. If they call twice and you fire the last one, how much is the whole bluff costing you?",
          answer: 150,
          within: 0,
          unit: "$",
          explain:
            "15 + 35 + 100. It wins the $21 and their two calls, $71 in all. So if nobody goes until the river, they have to go two times in three. That's a real question, and the turn's the time to ask it.",
        },
        {
          id: "already-in",
          think: "goal",
          concepts: ["break-even"],
          kind: "choice",
          prompt:
            "Now you're on the river. $50 of it has gone in and been called. The pot's $121. What does the last $100 need?",
          options: [
            {
              id: "forty-five",
              label: "About 45%: 100 over 221",
              verdict: "best",
              why: "The $50 is the pot's money now. The decision is about this $100.",
            },
            {
              id: "sixty-seven",
              label: "Still 67%, because I've put in $150",
              verdict: "wrong",
              why: "That was the price of the plan before you started. You've paid part of it already.",
            },
            {
              id: "any",
              label: "It doesn't matter, I'm committed now",
              verdict: "wrong",
              why: "To what? There's no hand here to protect. If they don't fold 45% of the time, keep the hundred.",
            },
          ],
          explain:
            "Before the plan, count all three bets. During it, count the one in your hand. Money that's in the middle isn't yours and doesn't get a vote.",
        },
      ],
      tags: { level: 3 },
    },
    {
      id: "flops-that-pay",
      questions: [
        {
          id: "sort-flops",
          think: "read",
          concepts: ["board-texture", "wet", "dry"],
          kind: "sort",
          prompt:
            "She called the flop and the turn, and the river changed nothing. Which flops leave a lot of dead hands behind?",
          buckets: [
            { id: "dead", label: "Lots that missed" },
            { id: "pairs", label: "Nearly all pairs" },
          ],
          items: [
            { id: "jt4", label: "[Js Ts 4d]", in: "dead" },
            { id: "a72", label: "[Ah 7c 2d]", in: "pairs" },
            { id: "986", label: "[9d 8d 2c]", in: "dead" },
            { id: "k83", label: "[Kc 8h 3s]", in: "pairs" },
            {
              id: "q55",
              label: "[Qh 5d 5c]",
              in: "pairs",
              why: "Nothing to draw at. Queens, small pairs, the odd five.",
            },
            { id: "t87", label: "[Th 8h 3c]", in: "dead" },
          ],
          explain:
            "Two to a suit and cards that touch. Those are the flops where the river bluff can be small, provided the draws really did miss.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "a-price-or-a-prayer",
      questions: [
        {
          id: "good-price",
          think: "predict",
          concepts: ["break-even", "pot-odds"],
          kind: "choice",
          prompt:
            "The river's checked to a friend with nothing. He bets $60 into $120 and tells you later: “I was getting two to one on it, I only needed to win a third of the time.” What would have to be true for him to be right?",
          options: [
            {
              id: "folds",
              label: "One in three of the other guy's hands fold",
              verdict: "best",
              why: "33% is the right number. It's about folds, and he should be able to say which hands.",
            },
            {
              id: "best",
              label: "His hand is good a third of the time",
              verdict: "wrong",
              why: "That's the test for a call. He had nothing, so when he's called he loses.",
            },
            {
              id: "stack",
              label: "The other guy has at least $120 behind",
              verdict: "wrong",
              why: "On the river nothing comes after this. The stacks don't change the sum.",
            },
          ],
          explain: "The fraction was right. “And who was folding?” is the part to ask him about.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "tens-or-not",
      table: { spot: queenNineCaller },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["fold-equity", "read"],
          kind: "say",
          prompt: "Say why you're checking queen-high here, in a way that isn't “I got scared”.",
          model:
            "$475 needs 46%. If he folds eights, nines, tens, the spades and ace-seven I'm at 59%. But he called with nines last week, so nines and tens come off and I'm down at about a third. No number folds them, so I check.",
          points: [
            "You gave the bar",
            "You named the group that decides it",
            "You used something he did, not a mood",
            "You didn't mention the $220 already in there",
          ],
          explain:
            "A good reason to check has the same parts as a good reason to bet: hands, a count and a person.",
        },
      ],
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
    },
    {
      id: "size-run",
      whatIf: {
        id: "97-sizes",
        title: "Same missed draw, different company",
        start: {
          table: { spot: nineSevenMissed, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            think: "predict",
            concepts: ["semi-bluff", "barrel"],
            kind: "choice",
            prompt:
              "You bet the flop with your open-ender and he called. The deuce changes nothing. You bet $35 into $51. What are you hoping for?",
            options: [
              {
                id: "either",
                label: "A fold, a six or a jack, or a cheap river bluff",
                verdict: "best",
                why: "Three ways to make money, and only one of them needs a fold this second.",
              },
              {
                id: "fold-now",
                label: "A fold right now, or else it was a waste",
                verdict: "wrong",
                why: "He's got tens, eights and draws. Most of them call here.",
              },
              {
                id: "info",
                label: "To see whether he has a ten",
                verdict: "wrong",
                why: "He calls with tens, eights and clubs. You'd learn very little for $35.",
              },
            ],
            explain:
              "You know on the turn that this board is full of draws, so you already know a brick river will leave a lot of dead hands. That's the plan priced in advance.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls. The river is the [Kd] and he checks.",
            table: { spot: nineSevenMissed },
            question: {
              id: "river",
              think: "choose",
              concepts: ["fold-equity", "break-even"],
              kind: "size",
              prompt: "$121. You only want the dead hands and a few eights. Set the price.",
              from: 0.2,
              to: 1.6,
              bands: [
                {
                  upTo: 0.3,
                  verdict: "fine",
                  why: "The clubs go. An eight calls $30 out of habit.",
                },
                {
                  upTo: 0.65,
                  verdict: "best",
                  why: "Dead hands gone, eights wobbling, and you're risking half a pot.",
                },
                {
                  upTo: 1.1,
                  verdict: "fine",
                  why: "Gets the eights and some tens. Pays a lot more for them.",
                },
                {
                  upTo: 1.6,
                  verdict: "wrong",
                  why: "You need six folds in ten now, and the tens have started calling out of principle.",
                },
              ],
              explain:
                "Start from who's folding and find the least that folds them. The missed draws would go for almost anything, so any extra is for the eights.",
            },
            shift:
              "Your outs are gone and it's all fold now. But you'd counted on that before you put in the $35.",
          },
          {
            id: "station",
            changes: "player",
            from: "last",
            say: "Exactly the same river, and it's the {station} who checks.",
            table: {
              spot: vary(nineSevenMissed, {
                id: "bluffing.97-draws-missed-station",
                villains: { BB: { type: "station" } },
              }),
            },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station", "fold-equity"],
              kind: "act",
              prompt: "$121 in the middle, and they called both bets instantly.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "The dead hands are still in there. They've just been joined by every ten, eight, trey and deuce at the table.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "The busted draws do fold to this, even here. It needs one in four, and they're one in five. It gets there only if ace-high folds too.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "The same dead hands fold for three times the money. The eights are staying.",
                },
              ],
              explain:
                "It's tempting: everything missed, so there must be a pile of nothing to pick off. But somebody who plays every hand and calls with every pair gets here with a lot more pairs. Busted draws are about 20% of what they've got and ace-high's another 8%. A $40 bet needs 25%, so it hangs on whether this person can fold ace-high, and even when they can you've made about $6.",
            },
            shift:
              "The busted draws are as dead as they were. What changed is how many pairs are sitting next to them, and that none of those pairs are leaving.",
          },
        ],
        lesson:
          "Price a bluff by the group it folds. Missed draws go cheaply, but there have to be enough of them. Pairs cost more, and depend on the person.",
      },
      questions: [],
      tags: { level: 3, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};

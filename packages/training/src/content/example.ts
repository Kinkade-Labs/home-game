/**
 * A short, complete lesson that uses every block and every kind of question: what the screens are
 * drawn against, and the shape to copy when writing one (AUTHORING.md). It isn't in MODULES.
 */
import { type Spot, vary } from "../spot";
import type { Module } from "./types";

const kingQueen: Spot = {
  id: "example.kq-top-pair",
  hero: "HJ",
  cards: "Ks Qs",
  villains: {
    BB: {
      type: "station",
      tendencies: ["calls-any-size"],
      notes: "Called a river bet with third pair an hour ago and was happy about it.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kh 9h 4c", acts: "BB check, HJ bet 17, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

/** The same hand, stopped when the flop is checked to you. */
const onFlop = { street: "flop", acts: 1 } as const;

const againstNit = vary(kingQueen, {
  id: "example.kq-top-pair-nit",
  villains: { BB: { type: "nit" } },
});
const withSevenSix = vary(kingQueen, { id: "example.76-nothing", cards: "7s 6s" });
const threeTimesDeeper = vary(kingQueen, { id: "example.kq-top-pair-deep", stack: 600 });

const aceKingRaised: Spot = {
  id: "example.ak-nit-raise",
  hero: "CO",
  cards: "As Kd",
  villains: {
    BTN: { type: "nit", notes: "Two hours in, this is his first raise after the flop." },
  },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Ac 8s 5d", acts: "CO bet 15, BTN call" },
    turn: { card: "2c", acts: "CO bet 35, BTN raise 110" },
  },
};

const aceJackWhale: Spot = {
  id: "example.aj-whale",
  hero: "BTN",
  cards: "Ac Jd",
  villains: { BB: { type: "whale", notes: "Hasn't folded a pair all night." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 7h 3s", acts: "BB check, BTN bet 18, BB call" },
    turn: { card: "5c", acts: "BB check" },
  },
};

export const EXAMPLE: Module = {
  id: "example",
  title: "Example",
  promise: "Pick a bet size by naming who pays it.",
  intro:
    "One lesson with a bit of everything in it. The poker is real; it's only here to show the format.",
  needs: [],
  lessons: [
    {
      id: "example.who-pays",
      title: "Who's paying for this?",
      asks: "Which worse hands call, and how much will they call?",
      summary: "Name the hands that pay you, then charge them what they'll pay.",
      teaches: ["value-target", "elastic", "inelastic"],
      steps: [
        {
          id: "top-pair",
          title: "Top pair, and a friend who calls",
          table: { spot: kingQueen, at: onFlop },
          blocks: [
            {
              kind: "text",
              text: "You raise [Ks Qs], the big blind calls, and the flop is [Kh 9h 4c]. He checks. He's a {station}: he came to see cards, and folding is how you stop seeing them.\n\nMost people look at their hand here and think “top pair, bet half”. Look at **his** hands first. The size falls out of that.",
            },
            {
              kind: "question",
              question: {
                id: "why-bet",
                think: "goal",
                concepts: ["value-target"],
                prompt: "You're going to bet. What's the bet for?",
                options: [
                  {
                    id: "worse-calls",
                    label: "Worse kings, nines and heart draws putting money in",
                    verdict: "best",
                    why: "Those are the hands that pay. There are lots of them and he keeps them all.",
                  },
                  {
                    id: "folds",
                    label: "Making the hands that could outdraw you go away",
                    verdict: "wrong",
                    why: "Name one that folds. His flush draws are staying, and the hands that do fold had very little.",
                  },
                  {
                    id: "info",
                    label: "Finding out whether he has a king too",
                    verdict: "wrong",
                    why: "He calls with a king, a nine, a four and a heart draw. His call tells you almost nothing, so don't pay to hear it.",
                  },
                ],
                explain:
                  "He calls with plenty of worse hands, so this is a {value-bet}. The worse hands you're betting for are your {value-target|value targets}. Get in the habit of naming them before you reach for chips.",
                kind: "choice",
              },
            },
          ],
        },
        {
          id: "his-hands",
          title: "What he can have",
          table: { spot: kingQueen, at: onFlop },
          blocks: [
            {
              kind: "text",
              text: "He called $8 more from the big blind, and he does that with a lot. He'd have raised aces, kings and A-K, so those are mostly gone. Here's the rest of his {range} and what the flop did to it.",
            },
            {
              kind: "range",
              title: "The station's hands on K-9-4",
              board: "Kh 9h 4c",
              layers: [
                {
                  label: "Folds, mostly",
                  range: "AJo-ATo, A8o, A8s-A5s, A3s-A2s, 87s, 86s, 76s, 75s, 65s",
                  tone: "air",
                },
                {
                  label: "Straight draws (and hearts of anything suited)",
                  range: "QJ, QTs, QTo, JTs, JTo",
                  tone: "draw",
                },
                {
                  label: "Pays you",
                  range:
                    "KJ, KT, K8s-K5s, JJ-TT, 88-55, A9, Q9s, J9s, T9s, 98s, 97s, A4s, 64s, 54s",
                  tone: "medium",
                },
                { label: "Beats you", range: "99, 44, K9", tone: "value" },
              ],
              note: "The grid can't show suits, so remember the heart draws: [Ah 7h] is in the bottom group here and isn't folding.",
            },
            {
              kind: "question",
              question: {
                id: "sort-his-hands",
                think: "read",
                concepts: ["range", "combo", "value-target"],
                kind: "sort",
                prompt:
                  "You bet $17 into $21. Put each group where it belongs. The numbers are the {combo|combos} he can still have.",
                buckets: [
                  { id: "beats", label: "Beats you" },
                  { id: "pays", label: "Pays you" },
                  { id: "folds", label: "Folds" },
                ],
                items: [
                  { id: "sets", label: "9-9 and 4-4", hands: "99, 44", in: "beats" },
                  {
                    id: "two-pair",
                    label: "K-9",
                    hands: "K9",
                    in: "beats",
                    why: "Only two kings and three nines are left, so it's six hands.",
                  },
                  { id: "kings", label: "K-J and K-T", hands: "KJ, KT", in: "pays" },
                  {
                    id: "nines",
                    label: "A-9, T-9 suited, 9-8 suited",
                    hands: "A9, T9s, 98s",
                    in: "pays",
                  },
                  { id: "middle-pairs", label: "J-J and T-T", hands: "JJ, TT", in: "pays" },
                  {
                    id: "hearts",
                    label: "Heart draws like [Ah 7h] and [8h 7h]",
                    hands:
                      "AhQh, AhJh, AhTh, Ah8h, Ah7h, Ah6h, Ah5h, Ah3h, Ah2h, QhJh, QhTh, JhTh, 8h7h, 7h6h, 6h5h",
                    in: "pays",
                    why: "Behind now, and calling whatever you bet.",
                  },
                  {
                    id: "ace-high",
                    label: "A-J, A-T and A-8 offsuit",
                    hands: "AJo, ATo, A8o",
                    in: "folds",
                    why: "Even he needs a piece of it to put $17 in. Some of these peel for $5.",
                  },
                ],
                explain:
                  "61 of these pay and 12 beat you. So when he calls you're ahead about five times in six, and that's before his smaller pairs.",
              },
            },
          ],
        },
        {
          id: "will-size-matter",
          title: "Does the size change his answer?",
          table: { spot: kingQueen, at: onFlop },
          blocks: [
            {
              kind: "thinking",
              lines: [
                {
                  think: "read",
                  text: "Kings, nines, middle pairs, heart draws, and a pile of nothing.",
                },
                { think: "goal", text: "Money from the kings, nines and draws." },
                {
                  think: "predict",
                  text: "The nothing folds to any bet. The rest calls $8 and also calls $17.",
                },
                { think: "choose", text: "So $8 is a $9 tip. Bet the $17." },
              ],
            },
            {
              kind: "spectrum",
              title: "Same flop, two people",
              rows: [
                {
                  label: "Station",
                  parts: [
                    { label: "Beats you", share: 7, tone: "value", does: "Calls or raises" },
                    {
                      label: "Pairs and draws",
                      share: 58,
                      tone: "medium",
                      does: "Calls $8 or $17",
                    },
                    { label: "Nothing", share: 35, tone: "air", does: "Folds to either" },
                  ],
                },
                {
                  label: "Nit",
                  parts: [
                    { label: "Beats you", share: 15, tone: "value", does: "Calls or raises" },
                    { label: "Good kings", share: 15, tone: "medium", does: "Calls $8 or $17" },
                    {
                      label: "Smaller pairs",
                      share: 40,
                      tone: "accent",
                      does: "Calls $8, folds to $17",
                    },
                    { label: "Nothing", share: 30, tone: "air", does: "Folds to either" },
                  ],
                },
              ],
              note: "Rough shares, to show the shape. The {nit} has a part that listens to the price. The station hardly does.",
            },
            {
              kind: "callout",
              tone: "key",
              title: "Two kinds of hands",
              text: "A hand is {inelastic} when the size doesn't change its answer, and {elastic} when it does. Inelastic hands get charged more. Elastic ones get a price they'll say yes to.",
            },
            {
              kind: "compare",
              head: ["He has", "You bet $8", "You bet $17"],
              rows: [
                ["Station, [Tc 9c]", "Calls", "Calls"],
                ["Station, [Ah 7h]", "Calls", "Calls"],
                ["Nit, [Tc Td]", "Calls", "Folds, mostly"],
                ["Either, [Ad Js]", "Folds, mostly", "Folds"],
              ],
            },
          ],
        },
        {
          id: "price",
          title: "What the draws pay",
          table: { spot: kingQueen, at: onFlop },
          blocks: [
            {
              kind: "math",
              title: "A heart draw calling $17 to see one card",
              lines: [
                { say: "He pays $17 to play for", sum: "21 + 17 + 17", is: 55, unit: "$" },
                { say: "So he needs", sum: "17 / 55", is: 31, unit: "%" },
                {
                  say: "Nine hearts in the 45 cards neither of you holds or sees",
                  sum: "9 / 45",
                  is: 20,
                  unit: "%",
                },
              ],
            },
            {
              kind: "text",
              text: "He's paying a 31% price for a 20% shot. He can win some of it back on the river when a heart lands, so slow down when it does and don't pay him off.",
            },
            {
              kind: "tool",
              tool: "odds",
              title: "Try other sizes",
              preset: { pot: 21, bet: 17 },
            },
            {
              kind: "question",
              question: {
                id: "price-of-25",
                think: "predict",
                concepts: ["pot-odds"],
                kind: "number",
                prompt: "Say you bet $25 into the $21 instead. What {equity} does his call need?",
                hint: "His call, divided by the whole pot once he's called.",
                answer: 35,
                within: 2,
                unit: "%",
                explain:
                  "He puts in $25 to play for 21 + 25 + 25 = $71, and 25 ÷ 71 is about 35%. Those are his {pot-odds}. A flush draw still isn't close, and he still calls.",
              },
            },
          ],
        },
        {
          id: "bet-it",
          title: "Your move",
          table: { spot: kingQueen, at: onFlop },
          blocks: [
            {
              kind: "question",
              question: {
                id: "flop-move",
                think: "choose",
                concepts: ["value-target", "inelastic"],
                kind: "act",
                prompt: "He's checked. $21 in the middle, $190 behind.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "He won't bet these hands for you. You'd skip a street that a dozen kinds of hands want to pay for.",
                  },
                  {
                    id: "third",
                    act: "bet",
                    size: 0.33,
                    verdict: "fine",
                    why: "It gets called, which is nice. It would have been called for more, which is the problem.",
                  },
                  {
                    id: "big",
                    act: "bet",
                    size: 0.8,
                    verdict: "best",
                    why: "The hands that call $7 also call $17, and a bigger pot now makes the next two bets bigger.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "$190 into $21 is where even he starts folding nines. The hands left are mostly the ones that beat you.",
                  },
                ],
                explain:
                  "His kings, nines and hearts don't care much between $7 and $17, so charge the $17. The check would be right against someone who bets whenever you don't, which isn't him.",
              },
            },
            {
              kind: "question",
              question: {
                id: "flop-size",
                think: "choose",
                concepts: ["inelastic"],
                kind: "size",
                prompt: "Now set it yourself. How much of the pot?",
                from: 0.25,
                to: 2,
                bands: [
                  { upTo: 0.65, verdict: "fine", why: "Called. He'd have paid more." },
                  {
                    upTo: 1.1,
                    verdict: "best",
                    why: "Near the pot, his pairs and draws still call. That's the price to look for.",
                  },
                  {
                    upTo: 1.5,
                    verdict: "fine",
                    why: "It works against the loosest ones. Some nines and middle pairs start to go.",
                  },
                  {
                    upTo: 2,
                    verdict: "wrong",
                    why: "Even a station feels twice the pot. The nines go and the kings that stay include K-9.",
                  },
                ],
                explain:
                  "You're looking for the biggest number that keeps the kings, nines and draws in. For most stations on a flop like this that's somewhere around the pot.",
              },
            },
          ],
        },
        {
          id: "turn",
          title: "He called. Now what?",
          table: { spot: kingQueen },
          blocks: [
            {
              kind: "question",
              question: {
                id: "turn-targets",
                think: "read",
                concepts: ["value-target"],
                kind: "pick",
                prompt:
                  "The turn is the [2s] and he checks. Which of these are worse hands that still call a second bet?",
                options: [
                  { id: "kj", label: "[Kd Jd]", right: true },
                  {
                    id: "t9",
                    label: "[Tc 9c]",
                    right: true,
                    why: "Stations call twice with a nine.",
                  },
                  { id: "a7", label: "[Ah 7h]", right: true },
                  {
                    id: "k9",
                    label: "[Kc 9c]",
                    right: false,
                    why: "He calls, sure. He also has you beat.",
                  },
                  {
                    id: "aj",
                    label: "[Ad Jc]",
                    right: false,
                    why: "Worse, but he gave this up on the flop.",
                  },
                ],
                explain:
                  "The deuce changed nothing. The hands that paid you on the flop are the ones still here, so bet again.",
              },
            },
            {
              kind: "question",
              question: {
                id: "say-the-plan",
                think: "choose",
                concepts: ["value-target"],
                kind: "say",
                prompt:
                  "Say your plan for the turn and the river out loud, as if he'd stepped away.",
                model:
                  "I bet about $40 now, because kings, nines and hearts all call again. On a quiet river I bet once more for his kings and nines. If a heart comes, I check. If he raises me at any point, I believe him.",
                points: [
                  "You named the hands you're betting for",
                  "You had a size and a reason for it",
                  "You said which rivers slow you down",
                  "You knew what a raise from him means",
                ],
                explain:
                  "A plan is two sentences and one “unless”. If you can't say it, you don't have one yet.",
              },
            },
            {
              kind: "callout",
              tone: "trap",
              title: "Betting less because you're nervous",
              text: "People shrink their bet when they're unsure of their hand. He doesn't know you're unsure, and his T-9 would have paid full price.",
            },
          ],
        },
        {
          id: "paint",
          title: "Paint the payers",
          blocks: [
            {
              kind: "text",
              text: "Put the table away. Same flop: [Kh 9h 4c], you have [Ks Qs], he's the station.",
            },
            {
              kind: "question",
              question: {
                id: "paint-targets",
                think: "read",
                concepts: ["value-target", "range"],
                kind: "range",
                prompt: "Paint the made hands you're ahead of that call $17.",
                must: "KJ, KT, A9, T9s, 98s, JJ-TT",
                not: "99, 44, K9, AJo-ATo, A8o",
                explain:
                  "Kings with a worse kicker, his nines, and two pairs in between. If you painted eights and sevens too, fine: many stations call with those as well.",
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
                id: "kq",
                title: "K-Q on K-9-4",
                start: {
                  table: { spot: kingQueen, at: onFlop },
                  question: {
                    id: "start",
                    think: "choose",
                    concepts: ["value-target", "inelastic"],
                    kind: "act",
                    prompt: "The station checks to you.",
                    options: [
                      {
                        id: "check",
                        act: "check",
                        verdict: "wrong",
                        why: "Nobody else is going to put the money in.",
                      },
                      {
                        id: "small",
                        act: "bet",
                        size: 0.33,
                        verdict: "fine",
                        why: "Called, and cheap.",
                      },
                      {
                        id: "big",
                        act: "bet",
                        size: 0.8,
                        verdict: "best",
                        why: "His pairs and draws call this too.",
                      },
                    ],
                    explain: "Lots of worse hands, and the size doesn't move them. Bet big.",
                  },
                },
                twists: [
                  {
                    id: "nit",
                    changes: "player",
                    from: "start",
                    say: "Same cards, same flop. Now it's a {nit} in the big blind.",
                    table: { spot: againstNit, at: onFlop },
                    question: {
                      id: "nit",
                      think: "choose",
                      concepts: ["value-target", "elastic"],
                      kind: "act",
                      prompt: "He checks. What now?",
                      options: [
                        {
                          id: "check",
                          act: "check",
                          verdict: "fine",
                          why: "It keeps his tens and jacks around for one bet later. You do give the hearts a free look.",
                        },
                        {
                          id: "small",
                          act: "bet",
                          size: 0.33,
                          verdict: "best",
                          why: "Tens, jacks and a nine can call $7. They can't call $17.",
                        },
                        {
                          id: "big",
                          act: "bet",
                          size: 0.8,
                          verdict: "wrong",
                          why: "K-J calls, and so do the hands that beat you. The rest of what you wanted is gone.",
                        },
                      ],
                      explain:
                        "Your hand didn't change. The hands that pay you did: there are fewer, and most are pairs that listen to the price.",
                    },
                    shift:
                      "The reason to bet stayed the same. The targets shrank to a few pairs, and those few are elastic, so the price came down.",
                  },
                  {
                    id: "seven-six",
                    changes: "cards",
                    from: "start",
                    say: "Back to the station. Now you're holding [7s 6s].",
                    table: { spot: withSevenSix, at: onFlop },
                    question: {
                      id: "seven-six",
                      think: "choose",
                      concepts: ["inelastic", "fold-equity"],
                      kind: "act",
                      prompt: "He checks to you again.",
                      options: [
                        {
                          id: "check",
                          act: "check",
                          verdict: "best",
                          why: "You need folds and he's out of stock. Take the {free-card} and move on.",
                        },
                        {
                          id: "small",
                          act: "bet",
                          size: 0.33,
                          verdict: "wrong",
                          why: "It only folds the hands with nothing, and even some of those had you beat for free.",
                        },
                        {
                          id: "big",
                          act: "bet",
                          size: 0.8,
                          verdict: "wrong",
                          why: "The hands that made $17 a great value bet are the hands that call this one.",
                        },
                      ],
                      explain:
                        "What makes him a great customer makes him a terrible person to bluff. Seven-high has nobody worse to get called by.",
                    },
                    shift:
                      "His hands and his habits are the same as at the start. Your goal flipped: K-Q wanted calls, 7-6 needs folds, and he's selling calls.",
                  },
                  {
                    id: "deeper",
                    changes: "depth",
                    from: "start",
                    say: "You have K-Q again, and you both started with $600.",
                    table: { spot: threeTimesDeeper, at: onFlop },
                    question: {
                      id: "deeper",
                      think: "predict",
                      concepts: ["spr", "effective-stack"],
                      kind: "choice",
                      prompt: "What does the extra $400 each change for you?",
                      options: [
                        {
                          id: "the-end",
                          label: "How much I'll put in by the river, more than this bet",
                          verdict: "best",
                          why: "$17 is still a good flop bet. Being happy to play for $190 doesn't make you happy to play for $590.",
                        },
                        {
                          id: "the-flop",
                          label: "This bet: it should be several times the pot now",
                          verdict: "wrong",
                          why: "The pot is still $21 and his nines still have a limit. Deep stacks don't make T-9 call $80.",
                        },
                        {
                          id: "nothing",
                          label: "Nothing: top pair is worth the same at any depth",
                          verdict: "wrong",
                          why: "The hands that put $590 in here are 9-9, 4-4 and K-9. One pair wants a medium pot.",
                        },
                      ],
                      explain:
                        "The {spr} went from 9 to 28. Three good bets with K-Q is still the plan against him, but if he raises and the whole stack is coming, one pair is done.",
                    },
                    shift:
                      "Who pays didn't change, and neither did the flop bet. What moved is where you stop.",
                  },
                ],
                lesson:
                  "Three changes, three different places it bit: the player changed the **price**, the cards changed the **goal**, and the depth changed how **far** you'll go.",
              },
            },
            {
              kind: "callout",
              tone: "table",
              title: "At the table",
              text: "Before you bet, finish this sentence in your head: “He calls with ___, and he'd still call at ___.” If the first blank is empty, you're bluffing.",
            },
          ],
        },
      ],
      takeaways: [
        "Name the worse hands that call before you pick a size.",
        "If the size won't change their answer, bet more.",
        "The same hand gets a different price from a different person.",
      ],
      drills: [
        {
          id: "aj-whale",
          table: { spot: aceJackWhale, at: { street: "flop", acts: 1 } },
          tags: {
            level: 1,
            players: ["whale"],
            street: "flop",
            depth: "normal",
            position: "in",
            pot: "single",
            multiway: false,
          },
          questions: [
            {
              id: "flop",
              think: "choose",
              concepts: ["value-target", "inelastic"],
              kind: "act",
              prompt: "The whale checks. $21 in the middle.",
              options: [
                { id: "check", act: "check", verdict: "wrong", why: "He'd have called." },
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Fine, and light. Sevens, draws and any jack pay more than this.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.9,
                  verdict: "best",
                  why: "Top pair, top kicker against someone who keeps his pairs and his draws.",
                },
              ],
              explain:
                "He pays with worse jacks, sevens, threes, middle pairs, hearts and straight draws, and the price barely matters to him.",
            },
          ],
        },
        {
          id: "ak-nit",
          table: { spot: aceKingRaised },
          tags: {
            level: 2,
            players: ["nit"],
            street: "turn",
            depth: "normal",
            position: "out",
            pot: "single",
            multiway: false,
          },
          questions: [
            {
              id: "what-raises",
              think: "read",
              concepts: ["range", "nit"],
              kind: "choice",
              prompt: "You bet twice, and now he makes it $110. What does he have most often?",
              options: [
                {
                  id: "sets",
                  label: "A set or two pair: 8-8, 5-5, A-8",
                  verdict: "best",
                  why: "All of them call a raise on the button before the flop and sit quietly on this flop.",
                },
                {
                  id: "aces",
                  label: "A worse ace: A-Q or A-J",
                  verdict: "wrong",
                  why: "He has those too. He calls with them.",
                },
                {
                  id: "draws",
                  label: "A draw: 7-6 or two clubs",
                  verdict: "wrong",
                  why: "A maniac, sure. This is his first raise in two hours.",
                },
              ],
              explain:
                "Ask what he'd do with each hand. A-Q calls here; sets raise. So the raise is the sets.",
            },
            {
              id: "now-what",
              think: "choose",
              concepts: ["nit", "pot-odds"],
              kind: "act",
              prompt: "It's on you.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Against sets and A-8 you win about one time in a hundred. The price asks for 27%.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd need him to do this with A-Q a good part of the time, and he doesn't.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "The only hands that call have you crushed.",
                },
              ],
              explain:
                "A-K is a great hand against his calls and a poor one against his raises. If he raised A-Q as often as his sets, you'd have about 40% and a call; you've got two hours of evidence that he doesn't.",
            },
          ],
        },
      ],
    },
  ],
  checkpoint: [
    {
      id: "aj-turn",
      table: { spot: aceJackWhale },
      tags: {
        level: 2,
        players: ["whale"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["value-target", "barrel"],
          kind: "act",
          prompt: "He called your flop bet and checks again.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Everything that paid on the flop would pay again.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "He calls. He'd have called more.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.85,
              verdict: "best",
              why: "Jacks, sevens and draws are all still here, and he hasn't started folding them.",
            },
          ],
          explain:
            "Only 6-4 made a straight on the five. Your targets are the same as on the flop, so keep charging them.",
        },
      ],
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** What the nit raises this turn with: J-J, 7-7, 2-2 and the odd suited seven. Aces have about 5%. */
export const acesNit: Spot = {
  id: "players.nit-raises-aces",
  stack: 250,
  hero: "HJ",
  cards: "Ac Ad",
  villains: {
    BB: {
      type: "nit",
      notes: "Four hands played in two hours. Hasn't raised after a flop until now.",
    },
    SB: { type: "rec" },
  },
  line: {
    pre: "HJ raise 10, SB call, BB call",
    flop: { cards: "Jc 7d 2h", acts: "SB check, BB check, HJ bet 15, SB fold, BB call" },
    turn: { card: "7s", acts: "BB check, HJ bet 25, BB raise 95" },
  },
};
const acesRecRaises = vary(acesNit, {
  id: "players.rec-raises-aces",
  villains: {
    BB: {
      type: "rec",
      notes: "Plays a lot of hands, calls a lot. Two turn raises tonight, no showdown.",
    },
  },
});
const jacksNit = vary(acesNit, { id: "players.nit-raises-jacks-full", cards: "Jh Jd" });
export const acesNitCalls = vary(acesNit, {
  id: "players.nit-calls-turn",
  line: {
    turn: { card: "7s", acts: "BB check, HJ bet 25, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
});

/** King-ten with nothing much, and an ace on the turn. */
export const nitBarrel: Spot = {
  id: "players.nit-ace-turn",
  stack: 300,
  hero: "BTN",
  cards: "Kh Th",
  villains: {
    BB: {
      type: "nit",
      notes: "Folds more than anyone here. You haven't seen what they do with second pair.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 7c 2h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "As", acts: "BB check" },
  },
};
const nitBarrelCalled = vary(nitBarrel, {
  id: "players.nit-called-the-ace",
  line: {
    turn: { card: "As", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "5d", acts: "BB check" },
  },
});

const nitThreeBets: Spot = {
  id: "players.nit-re-raises",
  hero: "HJ",
  cards: "Ad Jd",
  villains: {
    CO: {
      type: "nit",
      notes: "First re-raise tonight. Two regulars folded before you'd looked back at your cards.",
    },
  },
  line: { pre: "HJ raise 10, CO raise 32, BTN fold, SB fold, BB fold" },
};

const nitStopsBetting: Spot = {
  id: "players.nit-stops-betting",
  stack: 300,
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    UTG: {
      type: "nit",
      notes: "Usually bets the flop after raising. Goes quiet on the turn without a real hand.",
    },
  },
  line: {
    pre: "UTG raise 10, HJ fold, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "7c 5s 2d", acts: "UTG bet 15, BTN call" },
    turn: { card: "Jc", acts: "UTG check" },
  },
};
const nitKeepsBetting = vary(nitStopsBetting, {
  id: "players.nit-keeps-betting",
  cards: "Ac 7h",
  line: { turn: { card: "Jc", acts: "UTG bet 40" } },
});

const nitTriple: Spot = {
  id: "players.nit-three-bets-streets",
  stack: 300,
  hero: "BTN",
  cards: "Kc Qc",
  villains: {
    HJ: {
      type: "nit",
      notes: "Tight all evening. You haven't seen them bluff, or be asked to prove it.",
    },
  },
  line: {
    pre: "HJ raise 12, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Kd 8h 3s", acts: "HJ bet 20, BTN call" },
    turn: { card: "6c", acts: "HJ bet 50, BTN call" },
    river: { card: "2h", acts: "HJ bet 110" },
  },
};
const nitTripleStops = vary(nitTriple, {
  id: "players.nit-checks-turn",
  line: { turn: { card: "6c", acts: "HJ check" }, river: null },
});

const topPairNit: Spot = {
  id: "players.nit-top-pair-river",
  stack: 300,
  hero: "BTN",
  cards: "Ac Qc",
  villains: {
    BB: { type: "nit", notes: "Counts their chips before every call." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 8d 3c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "6h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};

export const THE_NIT: Lesson = {
  id: "players.the-nit",
  title: "The one who has it",
  asks: "They fold all night. How do I make money from that?",
  summary:
    "Take the small ones often, stop when they call twice, and believe them when they raise.",
  teaches: ["nit", "overfold"],
  steps: [
    {
      id: "aces-again",
      title: "Aces, and a very quiet person",
      table: { spot: acesNit },
      blocks: [
        {
          kind: "text",
          text: "Four hands in two hours. They call your $10, call $15 on [Jc 7d 2h], and then the [7s] comes. You bet $25. They cut out some chips, count them again, and slide in $95.\n\nYou've got aces. You also know who's sitting there.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-raise",
            think: "read",
            concepts: ["nit", "range", "combo"],
            kind: "sort",
            prompt: "This person, this turn. What do they do with each of these?",
            buckets: [
              { id: "raise", label: "Raises" },
              { id: "call", label: "Just calls" },
            ],
            items: [
              { id: "boats", label: "J-J, 7-7, 2-2", hands: "JJ, 77, 22", in: "raise" },
              {
                id: "sevens",
                label: "A-7 and 8-7 suited",
                hands: "A7s, 87s",
                in: "raise",
                why: "If they called the flop with it, and not many nits do.",
              },
              {
                id: "jacks",
                label: "A-J, K-J, Q-J",
                hands: "AJ, KJ, QJ",
                in: "call",
                why: "A nit with top pair is already worried. They aren't going to make the pot bigger about it.",
              },
              {
                id: "queens",
                label: "Q-Q",
                hands: "QQ",
                in: "call",
                why: "Some would raise it before the flop. On this turn it wants to see a river and be left alone.",
              },
            ],
            explain:
              "Ten combos raise and your aces are behind every single one. You win about one time in twenty: another ace, mostly.\n\nLook at the other pile too. There are 36 combos that would have called your $25. That's who you were betting at, and it was a good bet.",
          },
        },
        {
          kind: "question",
          question: {
            id: "fold-aces",
            think: "choose",
            concepts: ["nit", "overpair"],
            kind: "act",
            prompt: "$70 more. $130 behind that.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "$50 lost with aces. It'd feel better if they showed you, and they won't.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You need 28% and you've got 5%. And the river bet's coming.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "What are you hoping calls? The jacks you were ahead of never raised.",
              },
            ],
            explain:
              "It feels like being pushed around. They're just telling you. If you'd seen this person raise a turn with a jack or a draw, even once, the ten combos would have company and you'd have to think. You haven't, so what most nits do is what you go on.",
          },
        },
      ],
    },
    {
      id: "small-pieces",
      title: "So where's the money?",
      table: { spot: nitBarrel },
      blocks: [
        {
          kind: "text",
          text: "You won't get a stack out of this person very often. You'll get $3, $12 and $20, over and over, from hands they let go one at a time.\n\nThree places to look:\n\n- **Their blinds.** Raise when it's folded to you.\n- **Flops they missed.** They fold anything that isn't a pair they like.\n- **Turns that scare them.** Second pair, and then an ace falls.\n\nHere's the third one. You bet $12 with not very much, they called, and the turn is the [As].",
        },
        {
          kind: "question",
          question: {
            id: "ace-turn",
            think: "predict",
            concepts: ["nit", "scare-card", "overfold"],
            kind: "sort",
            prompt: "You bet $35 at the $45. What does each of these do?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "stays", label: "Stays" },
            ],
            items: [
              {
                id: "queens",
                label: "K-Q and Q-J",
                hands: "KQ, QJ",
                in: ["folds", "stays"],
                why: "They were ahead a second ago and now there's an ace. Plenty of nits let it go right here; a stubborn one calls once more.",
              },
              { id: "tens", label: "J-J, T-T, 9-9, 8-8", hands: "JJ, TT, 99, 88", in: "folds" },

              { id: "aq", label: "A-Q", hands: "AQ", in: "stays" },
              { id: "sets", label: "7-7 and 2-2", hands: "77, 22", in: "stays" },
            ],
            explain:
              "The pairs under the queen go: 21 combos. Ace-queen and the sets stay: 15. The 21 queens are the swing, and with this person you don't know which way they go. Sixes and smaller aren't here, because this person let them go on the flop.",
          },
        },
        {
          kind: "question",
          question: {
            id: "fire-the-ace",
            think: "choose",
            concepts: ["barrel", "fold-equity", "nit"],
            kind: "act",
            prompt: "You have [Kh Th]. A jack would give you a straight. $45 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You see a river for free and win when a jack comes. That's four cards. Against a nit who hangs on to every queen, this is better than betting.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "wrong",
                why: "$11 lets tens have one more look. Make it uncomfortable.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "One pair hates this card and this price. It has to work 44% of the time. Jacks down to eights are 37% by themselves, so you need about one queen in five to give up, and most nits do better than that.",
              },
            ],
            explain:
              "The ace is in your story: you raised, you bet, of course you have it. And you're not asking them to fold a big hand. You're asking them to fold second-best, and they do that all day.",
          },
        },
      ],
    },
    {
      id: "then-stop",
      title: "Then stop",
      table: { spot: nitBarrelCalled },
      blocks: [
        {
          kind: "text",
          text: "Suppose they call the $35. What's in that hand now?\n\nEverything that folds has folded. It went on the flop, or it went a minute ago when the ace fell. What's left has looked at an ace, looked at you, and paid.",
        },
        {
          kind: "spectrum",
          title: "The nit, one bet at a time",
          rows: [
            {
              label: "Calls before the flop",
              parts: [
                { label: "Sets, two pair, good queens", share: 15, tone: "value" },
                { label: "Smaller pairs", share: 40, tone: "medium" },
                { label: "Missed", share: 45, tone: "air" },
              ],
            },
            {
              label: "Calls the flop",
              parts: [
                { label: "Sets, any queen", share: 60, tone: "value" },
                { label: "Smaller pairs", share: 35, tone: "medium" },
                { label: "Missed", share: 5, tone: "air" },
              ],
            },
            {
              label: "Calls the ace",
              parts: [
                { label: "Sets, two pair, an ace", share: 75, tone: "value" },
                { label: "One stubborn queen", share: 25, tone: "medium" },
              ],
            },
          ],
          note: "Rough shares, on this board. Each bet you make folds the part you were hoping would fold.",
        },
        {
          kind: "question",
          question: {
            id: "river-with-nothing",
            think: "choose",
            concepts: ["nit", "bluff"],
            kind: "act",
            prompt: "River [5d]. They check. $115 in the middle, and you still have king-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You took two good shots at it. Most of what's left likes its hand.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "It has to work 43% of the time. Say every queen left lets go. That's one time in four.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "“They fold everything” is true of everything they've already folded.",
              },
            ],
            explain:
              "The nit's a wonderful person to bluff on the flop and the turn. By the river most of the folding has been done already, and you're the one who made them do it.",
          },
        },
      ],
    },
    {
      id: "value-shrinks",
      title: "Two bets, and a little one",
      table: { spot: acesNitCalls },
      blocks: [
        {
          kind: "text",
          text: "Back to the aces. This time they only *called* the $25. The river's the [3c] and they check.\n\nYou have the better hand nearly always now: most of those calls are ace-jack, king-jack, queen-jack. The question is what they'll pay.",
        },
        {
          kind: "question",
          question: {
            id: "nit-river-size",
            think: "choose",
            concepts: ["thin-value", "elastic", "nit"],
            kind: "size",
            prompt: "$110 in the middle. How much?",
            from: 0.1,
            to: 1.2,
            bands: [
              {
                upTo: 0.4,
                verdict: "best",
                why: "Up to $45 or so is something a jack can afford.",
              },
              {
                upTo: 0.85,
                verdict: "fine",
                why: "King-jack is sighing. More of the jacks go and the ones that stay pay more, so it comes out about the same with a lot less certainty.",
              },
              {
                upTo: 1.2,
                verdict: "wrong",
                why: "Now most of the jacks go, and the sevens and full houses thank you.",
              },
            ],
            explain:
              "$30 gets called by nearly every jack and by a pair of queens. At $90 they call less than half the time, and the sevens are always in that half. The small bet doesn't earn much more than a middling one. It just doesn't need you to be right about how stubborn they are with a jack. Against a caller you'd triple it without thinking.",
          },
        },
        {
          kind: "compare",
          head: ["One pair, three streets", "Station", "Nit"],
          rows: [
            ["Flop", "Bet, big", "Bet, medium"],
            ["Turn", "Bet, big", "Bet once more"],
            ["River", "Bet, biggest", "Small, or check"],
            ["They raise", "Fold", "Fold, faster"],
          ],
        },
      ],
    },
    {
      id: "nit-or-bad-cards",
      title: "Nit, or just bad cards?",
      blocks: [
        {
          kind: "text",
          text: "All of this hangs on the label being right. And a nit looks a lot like a normal person having a bad night.\n\nSay somebody plays a quarter of the hands they're dealt, which is perfectly ordinary. How often will they play two or fewer out of twenty?",
        },
        {
          kind: "question",
          question: {
            id: "dry-spell",
            think: "read",
            concepts: ["nit", "read", "variance"],
            kind: "choice",
            prompt: "Take a guess.",
            options: [
              {
                id: "never",
                label: "Almost never: one in a thousand",
                verdict: "wrong",
                why: "You've had one of those evenings. You weren't a nit, you were annoyed.",
              },
              {
                id: "tenth",
                label: "About one time in eleven",
                verdict: "best",
                why: "So at a full table, as often as not somebody's in the middle of one.",
              },
              {
                id: "half",
                label: "About half the time",
                verdict: "wrong",
                why: "On average they'd play five of twenty. Two is short, just not strange.",
              },
            ],
            explain:
              "Twenty quiet hands is a hint. Here's how it firms up if they go on like that.",
          },
        },
        {
          kind: "compare",
          head: ["Dealt", "Played", "Chance it's a nit"],
          rows: [
            ["20", "2", "About a coin flip"],
            ["40", "4", "4 in 5"],
            ["60", "6", "19 in 20"],
          ],
          note: "Say one in five people here is a nit who plays 12% of hands, and the rest play 25%. Forty hands is well over an hour of live poker.",
        },
        {
          kind: "text",
          text: "Same rate in every row. Only the evidence grew. So after twenty hands, steal their blinds, because that costs $8 to be wrong about. Folding aces to them can wait for the second hour, or for one fold you *see* that most people wouldn't make.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Keeping them honest",
          text: "“I know they've got it, but I have to see it once.” You've seen it. You saw it all night, from hands you weren't in, for free.",
        },
      ],
    },
    {
      id: "one-page",
      title: "The nit on one page",
      blocks: [
        {
          kind: "text",
          text: "**How you'd know.** Folds two or three rounds in a row without looking bored. When they re-raise, the regulars all fold at once. Shows down few hands, all of them strong.",
        },
        {
          kind: "compare",
          head: ["Street", "What they usually do"],
          rows: [
            ["Before the flop", "Waits. A re-raise is queens or better and ace-king"],
            ["Flop", "Bets when they have it, plus a bet with ace-king. Lets second pair go"],
            [
              "Turn",
              "A second bet is top pair, good kicker, or better. If they're unsure they stop here",
            ],
            ["River", "A big bet is two pair or better. One pair checks and hopes"],
          ],
        },
        {
          kind: "compare",
          head: ["You", "What changes"],
          rows: [
            ["Value bets", "Two streets with top pair, not three"],
            ["Size", "A bit smaller"],
            ["Bluffs", "Blinds, flops and scared turns. None after two calls"],
            ["They bet", "Flop: take it lightly. Turn and river: don't"],
            ["They raise", "Fold overpairs, once you're sure of the label"],
          ],
        },
        {
          kind: "text",
          text: "**How sure?** Quiet hands are weak evidence. An hour of them is decent. One fold you *saw* that most people wouldn't make is good. If they limp queen-six and call a raise, start over.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The same $95",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "aces",
            title: "Aces and a turn raise",
            start: {
              table: { spot: acesNit },
              question: {
                id: "start",
                think: "read",
                concepts: ["nit", "range"],
                kind: "choice",
                prompt:
                  "The nit makes it $95 on [Jc 7d 2h 7s] and you're about to let the aces go. Which hand, if they raised it here now and then, would do most to change your mind?",
                options: [
                  {
                    id: "jack",
                    label: "Ace-jack and king-jack",
                    verdict: "best",
                    why: "There are lots of those and aces crush them. A handful in the raise and you'd be calling.",
                  },
                  {
                    id: "queens",
                    label: "Pocket queens",
                    verdict: "fine",
                    why: "It'd help. It's only six combos, and a nit often re-raised them before the flop.",
                  },
                  {
                    id: "seven",
                    label: "Eight-seven",
                    verdict: "wrong",
                    why: "That's three sevens. It's one of the reasons you're folding.",
                  },
                ],
                explain:
                  "Top pair is the hand that decides it. A nit calls with it. Now change the person and ask again.",
              },
            },
            twists: [
              {
                id: "rec",
                changes: "player",
                from: "start",
                say: "Now it's a {rec}. Plays a lot, calls a lot. You've seen two turn raises from them and no cards either time.",
                table: { spot: acesRecRaises },
                question: {
                  id: "rec",
                  think: "choose",
                  concepts: ["rec", "population-read"],
                  kind: "act",
                  prompt: "Same $95.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "They have a lot more sevens than the nit does. Every loose hand with a seven in it came along.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd want to have seen them raise a jack or a draw. You've seen two raises and no cards.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "They're not folding a seven, and jacks weren't raising.",
                    },
                  ],
                  explain:
                    "A bit less certain, same answer. The nit has the full houses. The rec has king-seven, queen-seven and ace-seven too, since they called your $10 with all of it.",
                },
                shift:
                  "Different hands behind the same raise: boats before, plain sevens now. You fold for a different reason, and that's allowed.",
              },
              {
                id: "jacks",
                changes: "cards",
                from: "start",
                say: "Back to the nit. You have [Jh Jd].",
                table: { spot: jacksNit },
                question: {
                  id: "jacks",
                  think: "choose",
                  concepts: ["nit", "set"],
                  kind: "act",
                  prompt: "Jacks full. $70 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "There's exactly one hand to be afraid of, and it's both remaining sevens.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "They'll bet the river with most of it. One nervous card might cool them off, though.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "$130 behind and $250 in the middle once you've called. Whatever they raised with, it isn't folding for that.",
                    },
                  ],
                  explain:
                    "The nit's raise means what it always means. You just want it to, for once. Deuces full and trip sevens are going nowhere.",
                },
                shift:
                  "The read is worth as much when it says “get it in” as when it says “get out”.",
              },
              {
                id: "calls",
                changes: "action",
                from: "start",
                say: "You have the aces again. They don't raise the turn: they think about it, call the $25, and check the [3c].",
                table: { spot: acesNitCalls },
                question: {
                  id: "calls",
                  think: "choose",
                  concepts: ["thin-value", "elastic"],
                  kind: "act",
                  prompt: "$110 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Safe, and a little sad. A jack would have paid $30.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.27,
                      verdict: "best",
                      why: "Nearly any jack can say yes to it.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.1,
                      verdict: "wrong",
                      why: "Most of what you beat folds. The sevens don't.",
                    },
                  ],
                  explain:
                    "Their call said “worried”, so the bet has to be one a worried person can call.",
                },
                shift:
                  "One action earlier you were folding aces. Now you're betting them. The difference is that they had the chance to raise and didn't take it.",
              },
            ],
            lesson:
              "Nit or not, start from what each action would take. A raise takes a monster. A call takes a decent hand with worries. A fold takes everything else, and that's where your steady income is.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Take their blinds, their missed flops and their scared turns. Small pots, often.",
    "Two calls and you're done bluffing. The part that folds has folded.",
    "One pair is worth two bets, plus a small one if they've only called.",
    "They raise after the flop: fold hands you'd call with against anyone else.",
  ],
  drills: [
    {
      id: "re-raise",
      table: { spot: nitThreeBets },
      tags: { level: 1, players: ["nit"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "re-raise",
          think: "choose",
          concepts: ["3-bet", "nit", "domination"],
          kind: "act",
          prompt: "You raised [Ad Jd] to $10. The quietest person at the table makes it $32.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Queens, kings, aces, ace-king. The best news on that list is a coin flip you aren't getting.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Suited, yes. You'll flop an ace now and then and lose the most when you do.",
            },
            {
              id: "raise",
              act: "raise",
              to: 80,
              verdict: "wrong",
              why: "They'll be polite about it. They'll also have it.",
            },
          ],
          explain:
            "Close to a printed list. You're about 29% against it and out of position, which means you'll see less than your share of that.",
        },
      ],
    },
    {
      id: "gives-up",
      table: { spot: nitStopsBetting },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-stopped",
          think: "read",
          concepts: ["nit", "c-bet"],
          kind: "choice",
          prompt:
            "They raised early, bet the [7c 5s 2d] flop, and now they check the [Jc]. What have they most often got?",
          options: [
            {
              id: "big-pair",
              label: "Queens or better, being careful",
              verdict: "wrong",
              why: "Some of the time. Most of those bet again: a big pair on this board is exactly what they've been waiting for.",
            },
            {
              id: "missed",
              label: "Ace-king, ace-queen, or a pair under the jack",
              verdict: "best",
              why: "One bet because that's what you do, then quiet.",
            },
            {
              id: "trap",
              label: "Jacks: they've just hit and they're waiting",
              verdict: "wrong",
              why: "Three combos. A nit does trap sometimes, and you can't play around it every time.",
            },
          ],
          explain:
            "One bet from a nit after raising isn't “I have it”. The second bet is. This is the one place where their betting means less than people think.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["barrel", "fold-equity", "semi-bluff"],
          kind: "act",
          prompt: "You called with [9h 8h]. A six or a ten makes your straight. $53 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You get a free look at eight good cards. The other thirty-eight, you lose to ace-high.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Ace-king and tens go. Something like seven times in ten, and you need four.",
            },
            {
              id: "big",
              act: "bet",
              size: 2,
              verdict: "fine",
              why: "It might move a few more. $35 already folds ace-king and the small pairs, and it costs you a third as much when they've got aces.",
            },
          ],
          explain:
            "A nit who likes their hand bets it again, so the check is worth more than the flop bet was. If they call anyway, you're done. They've told you, a street late, that they had one of the good ones.",
        },
      ],
    },
    {
      id: "keeps-going",
      table: { spot: nitKeepsBetting },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "keeps-going",
          think: "choose",
          concepts: ["nit", "bluff-catcher"],
          kind: "act",
          prompt:
            "Same person, same flop, but you have [Ac 7h] and they bet the [Jc] too: $40 into $53.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The flop bet could be ace-king. This one's queens, kings, aces, or something with a jack in it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You beat what they'd have checked. That's the trouble.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You can't make them fold the only hands they bet twice.",
            },
          ],
          explain:
            "Calling the flop was right and folding the turn is right. The second bet's a different statement, and they don't make it lightly.",
        },
      ],
    },
    {
      id: "three-bets",
      table: { spot: nitTriple },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "after-the-flop",
          think: "read",
          concepts: ["nit", "range"],
          kind: "choice",
          prompt:
            "$20 on the flop, $50 on the turn, $110 on the river. When did your king-queen stop being good?",
          options: [
            {
              id: "flop",
              label: "On the flop: they always have it",
              verdict: "wrong",
              why: "Queens, jacks and tens bet that flop too, and so does ace-queen.",
            },
            {
              id: "turn",
              label: "Around the turn: the second bet is where the worse hands left",
              verdict: "best",
              why: "By then it's ace-king, aces, a set, and one or two kings you beat or tie.",
            },
            {
              id: "river",
              label: "On the river: that's when the bet got big",
              verdict: "fine",
              why: "It's the most expensive moment, so it's when you notice. The news came a street earlier.",
            },
          ],
          explain:
            "Their range had been tightening up for two streets by the time the $110 arrived.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["nit", "domination"],
          kind: "act",
          prompt: "$110 to call, $277 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Three bets from a nit starts at about ace-king. You've got king-queen.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 28%. You've got well under 10% against a nit who bets three times.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "You aren't representing a set. Even if you were, they'd have to believe they were beaten, and they don't come here to do that.",
            },
          ],
          explain:
            "Top pair, second kicker. Against half the table it's an easy call. You haven't seen this one bluff, which isn't proof that they don't, so once in a while you'll fold the best hand here. Against a nit that's a small bill.",
        },
      ],
    },
    {
      id: "take-the-turn",
      table: { spot: nitTripleStops },
      tags: {
        level: 1,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "take-the-turn",
          think: "choose",
          concepts: ["value-bet", "nit"],
          kind: "act",
          prompt:
            "Same hand, one change: after betting the flop they check the turn. You have [Kc Qc] on [Kd 8h 3s 6c]. $67 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You keep the pot small and see what they do. It lets jacks and tens off for nothing.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "best",
              why: "You're well ahead of what checks, and $30 is a number that tens and jacks can still talk themselves into.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "Ace-king calls and everything you wanted is gone.",
            },
          ],
          explain:
            "When they bet again you're beaten and when they check you're winning. Not many people make it that easy.",
        },
      ],
    },
    {
      id: "top-pair-size",
      table: { spot: topPairNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "top-pair-size",
          think: "choose",
          concepts: ["thin-value", "elastic", "nit"],
          kind: "size",
          prompt:
            "Top pair, top kicker, and they've called twice. River [2d], checked to you. $121.",
          from: 0.15,
          to: 1.5,
          bands: [
            { upTo: 0.42, verdict: "best", why: "King-queen can look at $40 and shrug." },
            { upTo: 0.65, verdict: "fine", why: "Borderline. King-queen's thinking about it." },
            { upTo: 1.5, verdict: "wrong", why: "You've folded king-queen and kept the sets." },
          ],
          explain:
            "A nit lets the weakest queens go on the turn, so there are fewer of them left than you'd like, and the ones that got here need a gentle price. Checking isn't a crime either.",
        },
      ],
    },
    {
      id: "which-bet",
      tags: { level: 1, players: ["nit"] },
      questions: [
        {
          id: "which-bet",
          think: "read",
          concepts: ["nit", "c-bet"],
          kind: "choice",
          prompt: "Four bets from the same nit. Which one means the least?",
          options: [
            {
              id: "flop",
              label: "$15 into $25 on the flop, after they raised",
              verdict: "best",
              why: "That's a habit. Ace-king does it, tens do it, they'll check the turn if you're still there.",
            },
            {
              id: "turn",
              label: "$45 on the turn, after betting the flop",
              verdict: "wrong",
              why: "The second bet is where the ordinary hands drop out.",
            },
            {
              id: "river",
              label: "$110 on the river",
              verdict: "wrong",
              why: "Two pair or better, far more often than anything else.",
            },
            {
              id: "raise",
              label: "A check-raise on the flop",
              verdict: "wrong",
              why: "A set, usually. One pair stopped being a hand the moment they did that.",
            },
          ],
          explain:
            "“They always have it” gets you folding too much on flops. The later the street and the bigger the bet, the more it's true.",
        },
      ],
    },
    {
      id: "steal-orbit",
      tags: { level: 2, players: ["nit"] },
      questions: [
        {
          id: "steal-orbit",
          think: "predict",
          concepts: ["blinds", "break-even", "nit"],
          kind: "number",
          prompt:
            "$1/$2. You raise to $8 from the button to pick up the $3 in the blinds. If you gave up every time you got called, how often would both blinds have to fold for you to break even?",
          hint: "What you risk, divided by what you risk plus what you win.",
          answer: 73,
          within: 3,
          unit: "%",
          explain:
            "8 ÷ (8 + 3) is about 73%. Two nits who each play one hand in eight from there both fold a bit over three times in four, so it makes money before you've looked at your cards. And you don't really give up every time: sometimes you flop something.",
        },
      ],
    },
    {
      id: "say-the-plan",
      tags: { level: 2, players: ["nit"] },
      questions: [
        {
          id: "say-the-plan",
          think: "choose",
          concepts: ["nit", "overfold"],
          kind: "say",
          prompt:
            "There's a nit directly on your left tonight. When you're in the small blind they're in the big blind. Say how you'll play them for the next hour.",
          model:
            "I raise when it's folded to me and they're the one left to beat. If they call I bet most flops once. If the turn's an ace or king and they looked unsure, I bet again. After two calls I'm finished unless I've got a real hand. Any raise from them after the flop, one pair folds. With a good pair I bet twice and then small.",
          points: [
            "Where you take the small pots",
            "When you stop bluffing",
            "What you do when they raise",
            "How your value bets change",
          ],
          explain:
            "If your plan had the word “stack” in it, check that they've got a reason to put one in.",
        },
      ],
    },
  ],
};

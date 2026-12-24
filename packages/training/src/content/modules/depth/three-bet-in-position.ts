import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Eights in a re-raised pot, last to act. */
const eights: Spot = {
  id: "depth.88-reraised",
  stack: 300,
  hero: "BTN",
  cards: "8d 8h",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Qc 9c 4d", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "6d", acts: "CO check" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;
/** You have kings, and it's the flop. */
const kings = vary(eights, { id: "depth.kk-reraised", cards: "Ks Kh" });
const jackTen = vary(eights, { id: "depth.jt-reraised", cards: "Js Ts" });
const aceKing = vary(eights, { id: "depth.ak-reraised", cards: "As Kd" });
const tens = vary(eights, { id: "depth.tt-reraised", cards: "Ts Th" });
const queenTurn = vary(eights, {
  id: "depth.88-queen-turn",
  line: { turn: { card: "Qd", acts: "CO check" } },
});
const eightsRiver: Spot = {
  ...eights,
  id: "depth.88-river",
  line: {
    ...eights.line,
    turn: { card: "6d", acts: "CO check, BTN check" },
    river: { card: "2h", acts: "CO check" },
  },
};

const lowBoard: Spot = {
  ...eights,
  id: "depth.ak-on-765",
  cards: "As Kd",
  line: { pre: eights.line.pre, flop: { cards: "7c 6c 5d", acts: "CO check" } },
};
const aceFive: Spot = {
  ...eights,
  id: "depth.a5-on-k83",
  cards: "Ad 5d",
  line: { pre: eights.line.pre, flop: { cards: "Ks 8c 3h", acts: "CO check" } },
};
const aceFiveStation = vary(aceFive, {
  id: "depth.a5-on-k83-station",
  villains: { CO: { type: "station" } },
});
const aceFiveNit = vary(aceFive, {
  id: "depth.a5-on-k83-nit",
  villains: {
    CO: {
      type: "nit",
      notes:
        "Called two re-raises tonight. Both times paid one small bet on a king-high flop and folded the turn.",
    },
  },
});
const aceQueenRaised: Spot = {
  ...eights,
  id: "depth.aq-raised-reraised",
  cards: "As Qh",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["raises-only-the-nuts"],
      notes: "Just called with two pair earlier. The one raise all night was a set of fours.",
    },
  },
  line: {
    pre: eights.line.pre,
    flop: { cards: "Qc 9c 4d", acts: "CO check, BTN bet 25, CO raise 80" },
  },
};

export const threeBetInPosition: Lesson = {
  id: "depth.three-bet-in-position",
  title: "You re-raised, you're last",
  asks: "They called my re-raise. Now what?",
  summary:
    "Bet your good hands like you mean it, the rest small or not at all, and start thinking on the turn.",
  teaches: ["3-bet-pot"],
  steps: [
    {
      id: "a-shorter-pot",
      title: "A shorter pot with better hands in it",
      table: { spot: eights, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $300 each. A rec raises to $10, you make it $35 on the button with [8d 8h], they call. Flop [Qc 9c 4d], they check.\n\nTwo things happened before the flop. The re-raise threw out most of their bad hands. And it put $73 in the middle, so your $265 is about three and a half pots. In an ordinary raised pot it'd be fourteen. That's all a {3-bet-pot|re-raised pot} is: better hands, fewer bets.",
        },
        {
          kind: "range",
          title: "What a rec calls $35 with",
          board: "Qc 9c 4d",
          dead: "8d 8h",
          layers: [
            { label: "Pairs", range: "55-88, TT-JJ, 22-33", tone: "medium" },
            {
              label: "Big cards that missed",
              range: "ATs+, KTs, KJs, AJo+, JTs, KJo:0.4",
              tone: "draw",
            },
            { label: "Queens and nines", range: "AQ, KQ, QJs, A9s, T9s", tone: "accent" },
            { label: "Sets", range: "QQ, 99, 44", tone: "value" },
          ],
          note: "Aces, kings and some queens raised again. Seven-five suited and ace-six folded, and those are the hands that make strange two pairs.",
        },
        {
          kind: "question",
          question: {
            id: "gone",
            think: "read",
            concepts: ["3-bet-pot", "range"],
            kind: "pick",
            prompt:
              "Which of these would you see less often here than after an ordinary raise and a call?",
            options: [
              {
                id: "q4",
                label: "[Qh 4h]",
                right: true,
                why: "They'd have come along for $10. Not for $35.",
              },
              {
                id: "a9o",
                label: "[Ad 9s]",
                right: true,
                why: "Weak aces are the first thing a re-raise gets rid of.",
              },
              {
                id: "jj",
                label: "[Js Jh]",
                right: false,
                why: "More of these now, as a share. Pairs love calling re-raises.",
              },
              {
                id: "kq",
                label: "[Kd Qh]",
                right: false,
                why: "Recs call with this, and it just hit.",
              },
            ],
            explain:
              "Fewer two pairs and junk, more pocket pairs and big cards. So on most flops they have one pair or two high cards, and rarely more.",
          },
        },
      ],
    },
    {
      id: "flop",
      title: "Twenty-five dollars",
      table: { spot: eights, at: onFlop },
      blocks: [
        {
          kind: "question",
          question: {
            id: "flop-bet",
            think: "choose",
            concepts: ["range-bet", "3-bet-pot"],
            kind: "act",
            prompt: "$73 in the middle. They've checked to you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Eights like a cheap showdown, and you act last. Ace-jack sees a free card, which costs you a little.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.36,
                verdict: "best",
                why: "Some ace-highs fold, sevens call, and a set tells you about itself.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.8,
                verdict: "wrong",
                why: "$60 folds the sevens you beat and gets called by the queens you don't.",
              },
            ],
            explain:
              "Two right answers. Dealt out against the arena's rec they come within a couple of dollars. A small bet with a medium hand is cheap, and so is no bet. What you don't want is the big one.",
          },
        },
        {
          kind: "text",
          text: "You'll hear “bet a third with everything” about these pots. It's a decent habit from the button, and it comes with a condition people drop: they have to *fold* enough of what missed. $25 into $73 needs 26% folds to pay for itself, and people who called $35 before the flop hang on to their pairs for $25. Even a nit does. The folding happens on the *second* bet.\n\nThe small bet does buy one thing. Recs answer it honestly: one pair calls, and very good hands raise because they've been burned before. So when they *just call*, sets and two pair are less likely than they were.",
        },
      ],
    },
    {
      id: "kings-flop",
      title: "Small isn't for everyone",
      table: { spot: kings, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Same flop, same check, and this time you've got [Ks Kh]. Queens, jacks, tens, nines and clubs are all behind you and none of them wants to fold.",
        },
        {
          kind: "question",
          question: {
            id: "kings-size",
            think: "choose",
            concepts: ["value-target", "geometric"],
            kind: "act",
            prompt: "$73 in the middle, $265 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Two or three bets are left and you've given one away, to somebody who calls.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It works. You'll need a much bigger bet on the turn to catch up.",
              },
              {
                id: "real",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "$50. The pairs that call $25 call this too, and then it's $173 with $215 behind.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "Queens call. The jacks, tens and nines had two more payments in them.",
              },
            ],
            explain:
              "Dealt out against the arena's rec: three bets of $25 make about $80. $25, then $75, then the rest makes about $100. $50 and then the rest makes about $115. The same hands were calling all along. The small bet only asked them for less.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Won't they notice?",
          text: "If you bet $50 with kings and $25 with eights, somebody who's comparing will catch on. Against a reg who watches, use one size for everything. The rec is looking at their own two cards.",
        },
      ],
    },
    {
      id: "turn-nerves",
      title: "The responsible-looking bet",
      table: { spot: eights },
      blocks: [
        {
          kind: "text",
          text: "Back to the eights. Say you bet the $25 and they called. The turn's the [6d] and they check again. $123 in the middle.\n\nYou've met this bet before, in other lessons and probably last Friday: *we've got a pair, there are clubs and overcards everywhere, let's put in $85 and protect it.* The re-raised pot makes the voice louder, because there's more in the middle to worry about. Go through what the $85 does.",
        },
        {
          kind: "question",
          question: {
            id: "eighty-five",
            think: "predict",
            concepts: ["equity-denial", "showdown-value"],
            kind: "sort",
            prompt: "You bet $85 with eights. Where does each group go?",
            buckets: [
              { id: "beaten-calls", label: "Beats you, calls" },
              { id: "behind-calls", label: "Behind you, calls" },
              { id: "behind-folds", label: "Behind you, folds" },
            ],
            items: [
              {
                id: "queens",
                label: "A-Q, K-Q, Q-J suited",
                hands: "AQ, KQ, QJs",
                in: "beaten-calls",
              },
              {
                id: "jacks",
                label: "Jacks and tens",
                hands: "JJ, TT",
                in: "beaten-calls",
                why: "A few fold. Recs hate folding pocket jacks.",
              },
              {
                id: "nines",
                label: "A-9 and T-9 suited",
                hands: "A9s, T9s",
                in: "beaten-calls",
                why: "The other pair that might go. It was beating you, so that's a small win.",
              },
              {
                id: "draws",
                label: "Club draws and J-T",
                hands: "AcKc, AcJc, AcTc, KcJc, KcTc, JTs",
                in: "behind-calls",
              },
              { id: "sevens", label: "Sevens and fives", hands: "77, 55", in: "behind-folds" },
              {
                id: "ace-high",
                label: "Ace-high with no club draw",
                hands: "AdKh, AhKs, AsKd, AdJh, AhJs, AsJd",
                in: "behind-folds",
                why: "This is the part that helps you. They had about six outs, one time in eight.",
              },
            ],
            explain:
              "The pairs you'd love to be called by are the ones that leave. Around 45 combos that beat you stay. The draws you were worried about call too, and win about a third of the time. Some ace-highs go, and that's worth a little. When you're called, you win about one time in seven. You've put in $85 to be told something you knew.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Protecting it",
          text: "Before betting to protect a hand, name what folds, and ask how often it was going to beat you. A pair of sevens has two outs. Ace-high has six, which is about one river in eight: getting it to fold is worth roughly $16 of this $123. That's real money, and it's what the $85 is buying. The draws with more outs than that call you anyway, and so do the hands that already have you beaten.",
        },
      ],
    },
    {
      id: "turn-check",
      title: "So take the free one",
      table: { spot: eights },
      blocks: [
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["showdown-value", "pot-control", "in-position"],
            kind: "act",
            prompt: "Your move, with $240 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You see the river for nothing and keep sevens, fives and missed clubs around for it.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "fine",
                why: "$30 gets called by sevens. It also gets called by everything else, and it can be raised.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.7,
                verdict: "wrong",
                why: "The nervous $85. Better hands call and worse ones go.",
              },
            ],
            explain:
              "How good are eights? If this rec only calls the flop with a pair or a real draw, you win 27%. If they also peel ace-king and king-jack, it's 43%. You don't know which, and it doesn't matter: either way it's a hand that wants a showdown, and the button lets you have one card for free.",
          },
        },
        {
          kind: "text",
          text: "You can roughly sort your turn hands into four:\n\n- **Overpairs and good queens** bet again. On a blank, properly.\n- **Middling pairs** check and try to get to the end.\n- **Nothing with help** (a straight draw, a flush draw) can keep going, because a call isn't the end.\n- **Nothing with nothing** gives up now. If they check the river too, they've told you twice, and you can have a go then.",
        },
      ],
    },
    {
      id: "changes",
      title: "Same turn, different hand",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "turn",
            title: "They called $25 and checked the six",
            start: {
              table: { spot: eights },
              question: {
                id: "start",
                think: "goal",
                concepts: ["showdown-value"],
                kind: "choice",
                prompt: "With eights, what do you want from the rest of this hand?",
                options: [
                  {
                    id: "showdown",
                    label: "To see their cards for as little as possible",
                    verdict: "best",
                    why: "It wins sometimes, and mostly when nobody puts in much.",
                  },
                  {
                    id: "value",
                    label: "Two more bets from worse hands",
                    verdict: "wrong",
                    why: "There are 12 combos of worse pairs. They've one bet in them, at most.",
                  },
                  {
                    id: "folds",
                    label: "To make queens fold by the river",
                    verdict: "wrong",
                    why: "This is a rec with top pair in a pot they care about.",
                  },
                ],
                explain: "Middling pair, middling ambitions.",
              },
            },
            twists: [
              {
                id: "kings",
                changes: "cards",
                from: "start",
                say: "Now you're holding [Ks Kh].",
                table: { spot: kings },
                question: {
                  id: "kings",
                  think: "choose",
                  concepts: ["value-target", "geometric"],
                  kind: "act",
                  prompt:
                    "Same blank, same check. Say you bet $25 on the flop here too. $123 in the middle and $240 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Queens, jacks, tens and clubs are all paying. You've skipped them.",
                    },
                    {
                      id: "same-again",
                      act: "bet",
                      size: 0.21,
                      verdict: "wrong",
                      why: "$25 again, into a pot that's grown by $50. You'd have $215 left for the river and a $173 pot. That's an odd shove.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.61,
                      verdict: "best",
                      why: "$75. If they call it's $273 in the middle with $165 behind, and one comfortable bet to go.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Two pots at once. Jacks and tens had one more call in them, at a sane price.",
                    },
                  ],
                  explain:
                    "You're 85% against the hands that called. Top pair and jacks are sticky, the six changed nothing, and the size is picked so the river's a normal bet.",
                },
                shift:
                  "The bet that was nerves with eights is the plan with kings. The same hands call. Now you want them to.",
              },
              {
                id: "jack-ten",
                changes: "cards",
                from: "start",
                say: "Now it's [Js Ts]. Any king or eight is a straight.",
                table: { spot: jackTen },
                question: {
                  id: "jack-ten",
                  think: "choose",
                  concepts: ["semi-bluff", "fold-equity"],
                  kind: "act",
                  prompt: "Jack-high, eight outs.",
                  hint: "If you bet and get called, what's left to bet on the river?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "A free look at eight outs isn't a bad deal. Against a real station it's the best one.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "Small pairs and ace-highs fold now, and there's $180 for a $243 river if you want it.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Queens call. You've used up your river bluff on the turn.",
                    },
                  ],
                  explain:
                    "Close, and it depends on how sticky this rec is. $60 only has to work about a third of the time with no help at all, and you've got help: a king or an eight comes on the river 17% of the time. That's making the straight, which isn't quite winning with it. Two of those eight cards are clubs.",
                },
                shift:
                  "You were trying to reach a showdown. Jack-high can't win one, so the free card's worth a bit less and the bet's worth a bit more.",
              },
              {
                id: "queen",
                changes: "board",
                from: "start",
                say: "Eights again. The turn is the [Qd] instead of the six.",
                table: { spot: queenTurn },
                question: {
                  id: "queen",
                  think: "choose",
                  concepts: ["paired-board", "showdown-value"],
                  kind: "act",
                  prompt: "Queens on the board twice now. They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They're less likely to have a queen, and the ones that do aren't folding.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.25,
                      verdict: "fine",
                      why: "$30 can still get a look from sevens and tens. You learn little and win little.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.7,
                      verdict: "wrong",
                      why: "$85 says “I have a queen” to somebody who either does or folds.",
                    },
                  ],
                  explain:
                    "Good news: with two queens out there, they hold about a third fewer of them. Your eights gain five to ten points, whichever way you read the call. Still the wrong side of half, so it's still a hand to show down.",
                },
                shift:
                  "The board looks completely different and your hand actually improved. The job didn't change, so neither did the play.",
              },
              {
                id: "ace-king",
                changes: "cards",
                from: "start",
                say: "Back to the six, and you've got [As Kd]. No pair, no draw.",
                table: { spot: aceKing },
                question: {
                  id: "ace-king",
                  think: "choose",
                  concepts: ["semi-bluff", "pot-control"],
                  kind: "act",
                  prompt: "They check to you once more.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Six outs, free. And ace-high beats the draws that miss.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "It folds sevens and fives, and the queens and jacks are what's left.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Nobody ever told them ace-king was supposed to win this.",
                    },
                  ],
                  explain:
                    "Prettiest hand in the deck a minute ago, and here it wins somewhere between one in five and one in three. If the river comes ace or king, you'll bet it. If they check a blank, maybe take one shot. That's all.",
                },
                shift:
                  "Checked like the eights, for another reason. The eights were ahead of something. This is hoping.",
              },
            ],
            lesson:
              "Five hands got to the same turn the same way, and they wanted three different things from it. Ask what yours wants before you look at the size.",
          },
        },
      ],
    },
    {
      id: "their-boards",
      title: "The flops that aren't yours",
      table: { spot: lowBoard },
      blocks: [
        {
          kind: "text",
          text: "Here's [As Kd] on [7c 6c 5d], a flop worth knowing by sight.\n\nThey still have plenty of ace-queen and king-jack that missed: more than half of what called you has no pair, the same as on a king-high flop. What's different is the other half. Nine combos of sets, thirty of eights to queens, and you've got none of the first and only some of the second. The average barely moved. The **top** of it moved to them.",
        },
        {
          kind: "question",
          question: {
            id: "low-board",
            think: "choose",
            concepts: ["range-advantage", "check-raise"],
            kind: "act",
            prompt: "They check. $73 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Six outs, last to act, and a free look. If you bet and get raised you lose all of that.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It folds some king-queens. It also runs into every pair, and the good ones raise.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "It isn't scary to an overpair, a set or a pair with a straight draw. Which is what calls.",
              },
            ],
            explain:
              "Against the pairs, ace-king wins one time in five here. The free card is worth more than the bluff.",
          },
        },
        {
          kind: "question",
          question: {
            id: "kings-low-board",
            think: "goal",
            concepts: ["dynamic", "value-target"],
            kind: "choice",
            prompt:
              "Same flop, and say you have [Ks Kd] instead. What does the board do to your bet?",
            options: [
              {
                id: "bigger",
                label: "Makes it bigger: $50, while eights and nines still like it",
                verdict: "best",
                why: "Any four, eight or club can end the betting. They'll pay now.",
              },
              {
                id: "smaller",
                label: "Makes it smaller: $25, because it's their kind of board",
                verdict: "wrong",
                why: "Their kind of board is full of hands that call. Charge them.",
              },
              {
                id: "none",
                label: "Makes it a check: sets are out there",
                verdict: "wrong",
                why: "Nine combos of them, against dozens that are paying you.",
              },
            ],
            explain:
              "Against the arena's rec, kings make about $86 when they bet $50 here, $67 when they bet $25 and $63 when they check. A low, wet flop stops the hands that have nothing. It speeds up the hands that have something.",
          },
        },
      ],
    },
    {
      id: "raised",
      title: "When they do raise",
      table: { spot: aceQueenRaised },
      blocks: [
        {
          kind: "text",
          text: "The deal you made with the small bet was that strong hands would speak up. So listen.\n\nYou have [As Qh], top pair, top kicker. You bet $25 and this rec makes it $80. It's their second raise after the flop all night. The first was a set, and you've watched them just call with two pair.",
        },
        {
          kind: "question",
          question: {
            id: "raise",
            think: "choose",
            concepts: ["check-raise", "3-bet-pot"],
            kind: "act",
            prompt: "$55 to call, $178 in the middle, $185 behind them.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Three nines, three fours, a queen or two. You're close to drawing dead against a set and you need 24%.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "If you're calling to find out, you've just been told.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "What worse hand calls $265 here? King-queen just calls the $25.",
              },
            ],
            explain:
              "This fold belongs to this person. Against an ordinary rec, who raises king-queen and big draws as well, you're about even and you'd put it in: three pots behind, top pair, top kicker. Against a reg or a maniac, more so. You fold here because you've seen what they do with two pair (call) and what they do with a set (this).",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Re-raised pot at $200 to $300: better hands, and two bets instead of three.",
    "Flop: big hands bet two thirds and get paid. Middling hands bet small or check. Air checks, unless you'll bet the turn too at somebody who folds there.",
    "Turn: big with overpairs, check the middling pairs, keep going only with help.",
    "Before you “protect” anything, name what folds and how often it was going to catch you.",
  ],
  drills: [
    {
      id: "which-flops",
      tags: { level: 1, street: "flop", pot: "3bet", position: "in" },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["range-bet", "range-advantage"],
          kind: "sort",
          prompt:
            "You re-raised on the button and a reg called, one who watches your sizes, so you're using one small size for everything you bet. On which flops can nearly all your hands bet, and where do you pick?",
          buckets: [
            { id: "everything", label: "Nearly everything" },
            { id: "choose", label: "Choose" },
          ],
          items: [
            {
              id: "k83",
              label: "[Ks 8c 3h]",
              in: "everything",
              why: "You have ace-king and aces. They have pairs that hate it.",
            },
            { id: "a92", label: "[Ad 9c 2h]", in: "everything" },
            { id: "q74", label: "[Qh 7c 4d]", in: "everything" },
            { id: "765", label: "[7c 6c 5d]", in: "choose", why: "Their pairs." },
            {
              id: "jt8",
              label: "[Jh Th 8c]",
              in: "choose",
              why: "Jacks, tens, queen-jack, jack-ten: they have all of it and they'll raise.",
            },
            { id: "987", label: "[9h 8h 7c]", in: "choose" },
          ],
          explain:
            "High card and two unrelated friends: yours. Middling and touching: theirs, or at least not yours for free.",
        },
      ],
    },
    {
      id: "ace-five",
      table: { spot: aceFiveNit },
      tags: {
        level: 3,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "You re-raised with a suited ace and flopped nothing. If you bet $25 into $73 as a pure bluff, how often does it have to work?",
          answer: 26,
          within: 3,
          unit: "%",
          explain: "$25 ÷ $98 = 26%.",
        },
        {
          id: "who-is-here",
          think: "read",
          concepts: ["nit", "range"],
          kind: "sort",
          prompt: "This nit called $35 before the flop. What does $25 do to each of these?",
          buckets: [
            { id: "calls", label: "Calls once" },
            { id: "folds", label: "Folds" },
          ],
          items: [
            {
              id: "pairs",
              label: "Q-Q, J-J, T-T, 9-9",
              hands: "99-QQ",
              in: "calls",
              why: "They don't like the king. They aren't folding a pocket pair for $25 either.",
            },
            { id: "ak", label: "A-K", hands: "AK", in: "calls" },
            { id: "aq", label: "A-Q suited", hands: "AQs", in: "folds" },
          ],
          explain:
            "Three combos fold and more than thirty call. As a one-off, $25 loses money even against the tightest person in the room.",
        },
        {
          id: "plan",
          think: "choose",
          concepts: ["bluff", "fold-equity", "barrel"],
          kind: "choice",
          prompt: "So what do you do with ace-five?",
          options: [
            {
              id: "two",
              label: "$25 now and $60 on most turns",
              verdict: "best",
              why: "You've watched it twice: the pairs pay $25 to look and fold to the second one. That's 24 combos.",
            },
            {
              id: "check",
              label: "Check, and give up unless an ace comes",
              verdict: "fine",
              why: "Costs nothing, wins a little. Against anybody who doesn't fold turns, this is the play.",
            },
            {
              id: "one",
              label: "$25 now, and stop if they call",
              verdict: "wrong",
              why: "You'd be paying them $25 to keep a hand that was about to fold.",
            },
          ],
          explain:
            "A small bluff that stops is the worst of the three. If you start, know that the second bet is the bluff and the first one is what makes it believable. Dealt out against the arena's nit, who does what you've seen this one do, two bets make about $29, checking makes $6, and one bet loses a few dollars. Without that history, checking is the one that can't go wrong.",
        },
      ],
    },
    {
      id: "ace-five-station",
      table: { spot: aceFiveStation },
      tags: {
        level: 2,
        players: ["station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["station", "c-bet"],
          kind: "act",
          prompt: "Same hand, same flop. A station called your re-raise and checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They call with any pair and most of the ace-highs, now and on the turn. You have ace-five.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.36,
              verdict: "wrong",
              why: "The habit. It needs 26% folds from somebody who folds about 18%, and the second bet does no better.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "wrong",
              why: "Bigger doesn't help with somebody who isn't looking at the number.",
            },
          ],
          explain:
            "A bluff needs folds somewhere, on this street or the next. There aren't any here. With ace-king you'd bet this flop, and more than $25.",
        },
      ],
    },
    {
      id: "tens-turn",
      table: { spot: tens },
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
          id: "move",
          think: "choose",
          concepts: ["showdown-value", "equity-denial"],
          kind: "act",
          prompt:
            "Tens this time. You bet $25, they called, the turn's a six and they check. $123 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Somewhere between a third and a half against what called. Get to the end.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Nines and sevens might pay $40. So do all the queens and jacks.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "What calls has you beaten five times out of six or better.",
            },
          ],
          explain:
            "“But it's the third-best pair!” It's the pair under the queen that they have. Two more pips than eights buys you very little on this board.",
        },
      ],
    },
    {
      id: "eights-river",
      table: { spot: eightsRiver },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "now-what",
          think: "read",
          concepts: ["capped", "showdown-value"],
          kind: "choice",
          prompt:
            "You checked the turn back. The river's a deuce and they check a third time. What's become less likely?",
          options: [
            {
              id: "queens",
              label: "A good queen",
              verdict: "best",
              why: "Ace-queen bets this river, or the turn, a lot of the time. Three checks is a lot of modesty.",
            },
            {
              id: "sevens",
              label: "Sevens or fives",
              verdict: "wrong",
              why: "This is exactly what they look like.",
            },
            {
              id: "clubs",
              label: "A missed club draw",
              verdict: "wrong",
              why: "Those check too, sadly.",
            },
          ],
          explain:
            "You check back, they get two chances to bet a good hand, and they take neither. Eights are comfortably better than even now.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value", "showdown-value"],
          kind: "act",
          prompt: "$123 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You'll win more often than not. Not many worse hands can call a bet.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "$30 can be paid by sevens and fives. Tens and nines pay it as well, so it's about break-even.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Same story as the turn, only later.",
            },
          ],
          explain:
            "The check on the turn did its work: you're at the end, it cost $25, and you often have the best hand. You don't have to squeeze every one of them.",
        },
      ],
    },
    {
      id: "small-now",
      tags: { level: 1, street: "flop" },
      questions: [
        {
          id: "why-small",
          think: "predict",
          concepts: ["bet-sizing-tell", "3-bet-pot"],
          kind: "choice",
          prompt:
            "You bet $25 into $75 in a re-raised pot. A rec thinks, and makes it $90. What did your small size do?",
          options: [
            {
              id: "weak",
              label: "It looked weak, so they're probably bluffing",
              verdict: "wrong",
              why: "A few people do that. Most recs weren't thinking about how it looked.",
            },
            {
              id: "sorted",
              label: "It got a strong hand to say so on the flop",
              verdict: "best",
              why: "For $25. You could have found out for $150 later.",
            },
            {
              id: "mistake",
              label: "It invited trouble, you should have bet more",
              verdict: "wrong",
              why: "The same hand raises $50 too, and then you've lost $50.",
            },
          ],
          explain:
            "The raise is the size working. The mistake would be paying for the information and then not using it.",
        },
      ],
    },
    {
      id: "how-many-pots",
      table: { spot: kings, at: onFlop },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "ratio",
          think: "predict",
          concepts: ["spr", "3-bet-pot"],
          kind: "number",
          prompt: "$73 in the middle, $265 behind. What's the ratio?",
          answer: 3.6,
          within: 0.4,
          unit: ":1",
          explain: "265 ÷ 73 is 3.6. One pot-size bet and most of another.",
        },
        {
          id: "plan",
          think: "choose",
          concepts: ["geometric"],
          kind: "choice",
          prompt:
            "You have kings on queen-nine-four and want all of it in by the river, with no bet looking silly. Which plan does that?",
          options: [
            {
              id: "small-big",
              label: "$50, then $75, then about $140",
              verdict: "best",
              why: "Each one looks like a bet, and the river is under half the pot.",
            },
            {
              id: "all-small",
              label: "$25, $25, $25",
              verdict: "wrong",
              why: "Leaves $190 in front of someone with top pair.",
            },
            {
              id: "now",
              label: "$75, then the last $190",
              verdict: "fine",
              why: "It gets there a street early. Some of the jacks and tens don't.",
            },
          ],
          explain:
            "$50 makes it $173, $75 more makes it $323, and there's $140 left. Two or three ordinary bets are all this pot needs.",
        },
      ],
    },
    {
      id: "find-the-nerves",
      tags: { level: 2, street: "turn" },
      questions: [
        {
          id: "which",
          think: "goal",
          concepts: ["equity-denial", "value-target"],
          kind: "choice",
          prompt:
            "Four turn bets in re-raised pots, each two-thirds of the pot after a small flop bet got called. Which one's just nerves?",
          options: [
            {
              id: "aces",
              label: "Aces on [Ks 8d 3h 2c], “kings pay me”",
              verdict: "wrong",
              why: "They do. That's a reason.",
            },
            {
              id: "jj",
              label: "Jacks on [Kd 9s 4c 6h], “I don't want to see an ace or queen”",
              verdict: "best",
              why: "Kings call, eights fold. An ace or queen was only eight cards, and the king's already there.",
            },
            {
              id: "draw",
              label: "[Ah 5h] on [Kh 9h 4c 2s], “they fold nines, and I have outs”",
              verdict: "wrong",
              why: "A hand that folds and cards that help. It's a proper semi-bluff.",
            },
            {
              id: "set",
              label: "Nines on [Qd 9c 4s 3h], “queens can't fold”",
              verdict: "wrong",
              why: "Correct, they can't.",
            },
          ],
          explain:
            "Three of them name a hand that does something useful. The fourth names a card it's scared of.",
        },
      ],
    },
    {
      id: "straddled-reraise",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "ratio",
          think: "predict",
          concepts: ["straddle", "spr"],
          kind: "number",
          prompt:
            "$1/$2 with a $4 straddle, $200 each. Someone raises to $16, you make it $50 on the button, they call and the rest fold. About how many pots will be behind on the flop?",
          hint: "The pot is $100 plus the $7 in blinds.",
          answer: 1.4,
          within: 0.25,
          unit: ":1",
          explain:
            "$150 behind, $107 in the middle: 1.4. One street, more or less. Before you re-raise over a straddle, know that you've already chosen to play for the lot with one pair.",
        },
      ],
    },
  ],
};

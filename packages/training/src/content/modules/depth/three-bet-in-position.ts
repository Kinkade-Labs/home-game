import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Eights in a re-raised pot, last to act. */
const eights: Spot = {
  id: "depth.88-reraised",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "8d 8h",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 25, BTN raise 80, CO call",
    flop: { cards: "Qc 9c 4d", acts: "CO check, BTN bet 60, CO call" },
    turn: { card: "6d", acts: "CO check" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;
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
const aceQueenRaised: Spot = {
  ...eights,
  id: "depth.aq-raised-reraised",
  cards: "As Qh",
  villains: {
    CO: { type: "rec", notes: "One raise after the flop all night. It was a set of fours." },
  },
  line: {
    pre: eights.line.pre,
    flop: { cards: "Qc 9c 4d", acts: "CO check, BTN bet 60, CO raise 200" },
  },
};

export const threeBetInPosition: Lesson = {
  id: "depth.three-bet-in-position",
  title: "You re-raised, you're last",
  asks: "They called my re-raise. Now what?",
  summary: "A small bet with nearly everything, then the turn is where you start thinking.",
  teaches: ["3-bet-pot"],
  steps: [
    {
      id: "a-shorter-pot",
      title: "A shorter pot with better hands in it",
      table: { spot: eights, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, $1,000 each. A rec raises to $25, you make it $80 on the button with [8d 8h], they call. Flop [Qc 9c 4d], they check.\n\nTwo things happened before the flop. The re-raise threw out most of their bad hands. And it put $167 in the middle, so your $920 is five and a half pots. In an ordinary raised pot it'd be about eighteen. That's all a {3-bet-pot|re-raised pot} is: better hands, fewer bets.",
        },
        {
          kind: "range",
          title: "What a rec calls $80 with",
          board: "Qc 9c 4d",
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
                why: "They'd have come along for $25. Not for $80.",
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
      title: "Sixty dollars",
      table: { spot: eights, at: onFlop },
      blocks: [
        {
          kind: "question",
          question: {
            id: "flop-bet",
            think: "choose",
            concepts: ["range-bet", "3-bet-pot"],
            kind: "act",
            prompt: "$167 in the middle. They've checked to you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Eights like a cheap showdown. But ace-king and ace-jack get to see a card they'd have paid for or folded to.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.36,
                verdict: "best",
                why: "Ace-high folds, sevens call, and a set tells you about itself.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.8,
                verdict: "wrong",
                why: "$135 folds the sevens you beat and gets called by the queens you don't.",
              },
            ],
            explain:
              "You'd bet about this much with aces, with ace-king and with ace-five. In position in these pots, a third or less with nearly your whole range works on most boards.",
          },
        },
        {
          kind: "text",
          text: "Why so small? The pot's already big, so $60 is real money to them. And it asks a useful question. Rec players tend to answer honestly: air goes away, one pair calls, and very good hands raise because they've been burned before.\n\nSo when they *just call*, sets and two pair are less likely than they were. You paid $60 to hear that. With $135 you'd have heard the same thing for more, from fewer people.",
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
          text: "They called. The turn's the [6d] and they check again. $287 in the middle.\n\nThere's a voice here that says: *we've got a pair, there are clubs and overcards everywhere, let's put in $200 and protect it.* It sounds like good housekeeping. Go through what the $200 does.",
        },
        {
          kind: "question",
          question: {
            id: "two-hundred",
            think: "predict",
            concepts: ["equity-denial", "showdown-value"],
            kind: "sort",
            prompt: "You bet $200 with eights. Where does each group go?",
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
            ],
            explain:
              "The 12 combos you'd love to be called by are the ones that leave. Around 45 that beat you stay. The draws you were worried about call too, and win about a third of the time. You've put in $200 to be told something you knew.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Protecting it",
          text: "Before betting to protect a hand, name what folds. If the answer is “hands I was beating anyway”, you aren't protecting your pair. You're clearing the room for the people who have it beaten.",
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
            prompt: "Your move, with $860 behind.",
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
                why: "$70 gets called by sevens. It also gets called by everything else, and it can be raised.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.7,
                verdict: "wrong",
                why: "The nervous $200. Better hands call and worse ones go.",
              },
            ],
            explain:
              "Eights win about 27% against what called the flop. That's a hand that wants a showdown, and the button lets you have one card for free. The first player to act doesn't get that.",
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
            title: "They called $60 and checked the six",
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
                  prompt: "Same blank, same check. $287 in the middle and $860 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Queens, jacks, tens and clubs are all paying. You've skipped them.",
                    },
                    {
                      id: "sixty",
                      act: "bet",
                      size: 0.21,
                      verdict: "wrong",
                      why: "$60 again, into a pot that's grown by $120. You'd have $800 left for the river and no way to get it in.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.66,
                      verdict: "best",
                      why: "$190. If they call it's $667 in the middle with $670 behind, and one bet to go.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Three pots. Jacks and tens had one more call in them, at a sane price.",
                    },
                  ],
                  explain:
                    "You're 85% against the hands that called. Top pair and jacks are sticky, the six changed nothing, and the size is picked so the river's a normal bet.",
                },
                shift:
                  "The $200 that was nerves with eights is the plan with kings. The same hands call. Now you want them to.",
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
                      why: "Small pairs and nines fold now, and there's $715 for a $577 river if you want it.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Queens call. You've used up your river bluff on the turn.",
                    },
                  ],
                  explain:
                    "Close, and it depends on how sticky this rec is. $145 only has to work about a third of the time with no help at all, and you've got help: a 17% shot at the best hand on the river.",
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
                      why: "$70 can still get a look from sevens and tens. You learn little and win little.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.7,
                      verdict: "wrong",
                      why: "$200 says “I have a queen” to somebody who either does or folds.",
                    },
                  ],
                  explain:
                    "Good news: with two queens out there, they hold about a third fewer of them. Your eights go from 27% to about 38%. Still the wrong side of half against their calls, so it's still a hand to show down.",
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
                    "Prettiest hand in the deck an hour ago, and here it wins 19%. If the river comes ace or king, you'll bet it. If they check a blank, maybe take one shot. That's all.",
                },
                shift:
                  "Checked like the eights, for another reason. The eights were ahead of something. This is hoping.",
              },
            ],
            lesson:
              "The flop bet didn't care much what you had. The turn cares about almost nothing else.",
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
          text: "“Nearly everything, on most boards” has an exception worth knowing by sight. Here's [As Kd] on [7c 6c 5d].\n\nThink about who re-raised and who called. You have lots of ace-king, ace-queen, big pairs. They have sevens, sixes, fives, eights and nines, because those are the hands that call $80 instead of making it $200.",
        },
        {
          kind: "question",
          question: {
            id: "low-board",
            think: "choose",
            concepts: ["range-advantage", "check-raise"],
            kind: "act",
            prompt: "They check. $167 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They have the pairs here and they'll raise them. See a card.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "The usual bet, on the one board where they've plenty that raises it. Then you fold six outs.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "It isn't scary to a set or a pair with a straight draw. That's a lot of what they've got.",
              },
            ],
            explain:
              "Kings and aces still bet this flop, and bigger than $60, because so many turn cards are bad for them. It's the *nothing* hands that stop. So before the automatic third, ask: did this flop hit the pairs that call, or the big cards that raised?",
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
          text: "The deal you made with the small bet was that strong hands would speak up. So listen.\n\nYou have [As Qh], top pair, top kicker. You bet $60 and this rec makes it $200. It's their second raise after the flop all night, and the first was a set.",
        },
        {
          kind: "question",
          question: {
            id: "raise",
            think: "choose",
            concepts: ["check-raise", "3-bet-pot"],
            kind: "act",
            prompt: "$140 to call, $427 in the middle, $720 behind them.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Sets, the odd queen-nine, the odd club draw. You win about 13% against that and need 25%.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Only if you'll fold the turn when they bet again. If you're calling to find out, you've just been told.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "What worse hand calls $920? King-queen didn't raise.",
              },
            ],
            explain:
              "Folding top pair feels weak for a $200 raise. But this person has queens with worse kickers all the time, and with those they *call*. What they do with a set is this. Against a reg or a maniac you'd have bluffs to beat, and you'd call.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Re-raised pot: better hands, about a third of the usual bets.",
    "Flop: a third of the pot or less, with nearly everything, on most boards. Not on the ones full of middling cards.",
    "Turn: big with overpairs, check the middling pairs, keep going only with help.",
    "Name what folds before you “protect” anything.",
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
            "You re-raised on the button and a rec called. Which flops get the small bet with nearly everything, and which make you choose your hands?",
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
      table: { spot: aceFive },
      tags: {
        level: 2,
        players: ["rec"],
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
            "You re-raised with a suited ace and flopped nothing. If you bet $60 into $167 as a pure bluff, how often does it have to work?",
          answer: 26,
          within: 3,
          unit: "%",
          explain: "$60 ÷ $227 = 26%.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["c-bet", "fold-equity"],
          kind: "act",
          prompt: "They check. What do they have that missed?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You'll win a few with ace-high. You let ace-queen have it a lot.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.36,
              verdict: "best",
              why: "Ace-queen, ace-jack, queen-jack, jack-ten: over 40% of what they called with has nothing.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "wrong",
              why: "$150 folds the same missed hands. You've paid $90 extra to say it louder.",
            },
          ],
          explain:
            "The air folds to $60 as readily as to $150, and pairs call either. When the size isn't changing anyone's mind, pay less.",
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
              why: "They call with any pair and some of the ace-highs. You have ace-five.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.36,
              verdict: "wrong",
              why: "The habit. It needs 26% folds from the one person who doesn't do them.",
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
            "Betting everything works because they fold enough of their nothing. No folds, no reason. With ace-king you'd bet this flop, and more than $60.",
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
            "Tens this time. You bet $60, they called, the turn's a six and they check. $287.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "About a third against their calls. Get to the end.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Nines and sevens might pay $95. So do all the queens and jacks.",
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
            "You check back, they get two chances to bet a good hand, and they take neither. Eights are a bit better than even now.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value", "showdown-value"],
          kind: "act",
          prompt: "$287 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You'll win a bit over half. Not many worse hands can call a bet.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "$70 can be paid by sevens and fives. Tens and nines pay it as well, so it's about break-even.",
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
            "The check on the turn did its work: you're at the end, it cost $60, and you often have the best hand. You don't have to squeeze every one of them.",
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
            "You bet $50 into $165 in a re-raised pot. A rec thinks, and makes it $220. What did your small size do?",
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
              why: "For $50. You could have found out for $400 later.",
            },
            {
              id: "mistake",
              label: "It invited trouble, you should have bet more",
              verdict: "wrong",
              why: "The same hand raises $120 too, and then you've lost $120.",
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
          prompt: "$167 in the middle, $920 behind. What's the ratio?",
          answer: 5.5,
          within: 0.5,
          unit: ":1",
          explain: "920 ÷ 167 is 5.5. Two pot-size bets fit, and not three.",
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
              label: "$60, then about $190, then about $670",
              verdict: "best",
              why: "The last one is right around the pot.",
            },
            {
              id: "all-small",
              label: "$60, $90, $130",
              verdict: "wrong",
              why: "Leaves $640 in front of someone with top pair.",
            },
            {
              id: "now",
              label: "$167, $500, and the last $250",
              verdict: "fine",
              why: "It gets there. The jacks and tens don't.",
            },
          ],
          explain:
            "Small on the flop doesn't mean a small pot. It only means the turn has to do some work.",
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

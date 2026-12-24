import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { STRONG } from "./ranges";

/** What a rec calls $10 with behind a raise: 312 combos, no queens, kings, aces or A-K. */
const REC_CALLS =
  "22-JJ, A2s-AJs, K7s-KQs, Q8s+, J8s+, T8s+, 97s+, 87s, 76s, 65s, A8o-AQo, KTo+, QTo+, JTo";

const aceQueenSqueeze: Spot = {
  id: "preflop.ace-queen-squeeze",
  stack: 300,
  hero: "SB",
  cards: "As Qd",
  villains: {
    HJ: { type: "rec" },
    BTN: { type: "rec", notes: "Re-raised aces and queens tonight, for a lot, without waiting." },
  },
  line: { pre: "HJ raise 10, BTN call" },
};
const sixFiveSqueeze = vary(aceQueenSqueeze, { id: "preflop.six-five-squeeze", cards: "6s 5s" });
const trapperBehind = vary(aceQueenSqueeze, {
  id: "preflop.ace-queen-squeeze-trapper",
  villains: {
    BTN: { type: "nit", notes: "Just called a raise with aces twice tonight." },
  },
});
const aceQueenHeadsUp = vary(aceQueenSqueeze, {
  id: "preflop.ace-queen-no-caller",
  line: { pre: "HJ raise 10" },
});

const jacksButton: Spot = {
  id: "preflop.jacks-squeeze-button",
  stack: 250,
  hero: "BTN",
  cards: "Jh Jc",
  villains: { UTG: { type: "rec" }, CO: { type: "station" } },
  line: { pre: "UTG raise 10, CO call" },
};
const sevenSixButton: Spot = {
  id: "preflop.eight-seven-two-in",
  stack: 300,
  hero: "BTN",
  cards: "8c 7c",
  villains: { UTG: { type: "rec" }, HJ: { type: "rec" } },
  line: { pre: "UTG raise 10, HJ call" },
};
const kingJackSmall: Spot = {
  id: "preflop.king-jack-small-blind",
  hero: "SB",
  cards: "Kh Jd",
  villains: { UTG: { type: "reg" }, BTN: { type: "rec" } },
  line: { pre: "UTG raise 10, BTN call" },
};
const kingsThreeIn: Spot = {
  id: "preflop.kings-three-callers",
  stack: 300,
  hero: "BB",
  cards: "Kc Ks",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "station" },
    BTN: { type: "whale" },
  },
  line: { pre: "UTG raise 10, HJ call, BTN call, SB fold" },
};
const aceJackBlind: Spot = {
  id: "preflop.ace-jack-squeeze-short",
  stack: 120,
  hero: "BB",
  cards: "Ad Jd",
  villains: {
    CO: { type: "rec", notes: "Raises a lot of cutoffs, then calls when somebody raises back." },
    BTN: { type: "rec", notes: "Has re-raised his big pairs both times you've seen them." },
  },
  line: { pre: "CO raise 10, BTN call, SB fold" },
};
const ninesSmall: Spot = {
  id: "preflop.sixes-big-blind-two-in",
  stack: 300,
  hero: "BB",
  cards: "6d 6s",
  villains: { HJ: { type: "rec" }, CO: { type: "rec" } },
  line: { pre: "HJ raise 10, CO call, SB fold" },
};

export const SQUEEZE: Lesson = {
  id: "preflop.squeeze",
  title: "A raise and a caller",
  asks: "Two of them are in. Does that make me tighter or bolder?",
  summary: "Bolder with good hands, tighter with everything else, and bigger either way.",
  teaches: ["squeeze", "capped"],
  steps: [
    {
      id: "ace-queen",
      title: "Two people in already",
      table: { spot: aceQueenSqueeze },
      blocks: [
        {
          kind: "text",
          text: "A rec makes it $10, the button calls, and you're in the small blind with [As Qd]. There's $23 in the middle already.\n\nPart of you says two people are interested, so be careful. Another part says look at all that money. They're both right.",
        },
        {
          kind: "question",
          question: {
            id: "ace-queen-move",
            think: "choose",
            concepts: ["squeeze", "out-of-position"],
            kind: "act",
            prompt: "$9 more to call, $300 each.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You're ahead of both of them on average. They're recs, not a tribunal.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Then the big blind joins too, and you're first to act against three people with one pair at best.",
              },
              {
                id: "small",
                act: "raise",
                to: 30,
                verdict: "wrong",
                why: "The first one has $20 to call and the second gets an even better deal. You'll have both of them.",
              },
              {
                id: "squeeze",
                act: "raise",
                to: 60,
                verdict: "best",
                why: "Worse aces and queens can still come. The rest leaves its $10 behind.",
              },
            ],
            explain:
              "That's a {squeeze}: a re-raise after a raise and a call. You win $23 when they both fold, and when one doesn't, you've got a big pot with a hand that's usually better than his.",
          },
        },
      ],
    },
    {
      id: "what-the-call-said",
      title: "What did the call tell you?",
      table: { spot: aceQueenSqueeze },
      blocks: [
        {
          kind: "text",
          text: "The raiser could have anything he raises. The caller has told you more. He looked at a raise, had the option to re-raise, and didn't.\n\nThis one's re-raised aces and queens tonight without stopping for breath. So what's left in a call?",
        },
        {
          kind: "range",
          title: "The button's $10 call",
          layers: [
            { label: "Would have re-raised", range: "QQ+, AK", tone: "gone" },
            { label: "Calls", range: REC_CALLS, tone: "medium" },
          ],
          note: "312 combos of “let's see”. Your A-Q has about 62% against them, and 52% against a normal rec's raise.",
        },
        {
          kind: "text",
          text: "A range with its top missing is called {capped}. His best hands are around jacks and A-Q. That's the money you're attacking: the $10 he put in with a hand he doesn't want to play for $60.\n\nIt depends on the person, though. The cap is there because *he* raises his big hands, and you've seen him do it.",
        },
      ],
    },
    {
      id: "two-to-get-through",
      title: "Two people means bluffs get worse",
      blocks: [
        {
          kind: "text",
          text: "More dead money makes a bluff look tempting. But it has to get past both of them.",
        },
        {
          kind: "math",
          title: "Say each of them folds 60% of the time",
          lines: [
            { say: "One opponent folds", sum: "0.6", is: 60, unit: "%" },
            { say: "Both fold", sum: "0.6 * 0.6", is: 36, unit: "%" },
            {
              say: "What $60 needs to win $23 on folds alone",
              sum: "60 / (60 + 23)",
              is: 72,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "which-hand-gains",
            think: "predict",
            concepts: ["squeeze", "linear", "fold-equity"],
            kind: "choice",
            prompt:
              "You'll be called about two times in three. What sort of hand do you want to be squeezing with?",
            options: [
              {
                id: "ace-five",
                label: "Ace-five suited, for the ace",
                verdict: "wrong",
                why: "That was for one opponent who folds. Here there are two, and neither came to fold.",
              },
              {
                id: "connector",
                label: "Eight-seven suited, because nobody expects it",
                verdict: "wrong",
                why: "Nobody expects it, and one of them calls anyway.",
              },
              {
                id: "good",
                label: "One that's ahead of what calls, like tens or A-Q",
                verdict: "best",
                why: "The extra $23 is a bonus, and the calls are good news.",
              },
            ],
            explain:
              "So the squeeze is {linear}. Good, better, best, no clever stuff. Two opponents make bad hands worse and good hands richer, and that's the answer to tighter or bolder: it depends what you're holding.",
          },
        },
      ],
    },
    {
      id: "paint-squeeze",
      title: "Your squeeze from the small blind",
      table: { spot: aceQueenSqueeze },
      blocks: [
        {
          kind: "question",
          question: {
            id: "paint-small-blind",
            think: "choose",
            concepts: ["squeeze", "linear"],
            kind: "range",
            prompt:
              "An ordinary raise and one caller. You're in the small blind. Paint every hand you'd put in $60 with. Everything else folds.",
            hint: "You've seen this list twice already.",
            must: STRONG,
            not: "22-66, A2s-A8s, A2o-ATo, K2s-K9s, K2o-KJo, Q2s-Q9s, Q2o-QJo, J2s-J9s, J2o-JTo, T2s-T9s, T2o-T9o, 92s-98s, 82s-87s, 72s-76s, 62s-65s, 52s-54s, 42s-43s, 32s",
            explain:
              "The strong list again: tens and up, A-J suited, K-Q suited, A-Q. Nines, A-T suited, K-J suited and K-Q offsuit are the next ones in when the raiser's loose, and they didn't count here.",
          },
        },
        {
          kind: "text",
          text: "Notice what isn't on your canvas: a calling range. In the small blind you'd be first to act against at least two people, with the big blind still able to join or raise. Hands that would be a fun call on the button are a fold here.",
        },
      ],
    },
    {
      id: "size",
      title: "How big?",
      table: { spot: jacksButton },
      blocks: [
        {
          kind: "text",
          text: "**Four times the raise, plus one more for each caller.** Add another one from the blinds. That sounds like a lot. It has to be, because each person who's in makes it cheaper for the next one to stay.",
        },
        {
          kind: "question",
          question: {
            id: "squeeze-size",
            think: "choose",
            concepts: ["squeeze"],
            kind: "number",
            prompt:
              "$1/$2. Someone makes it $10, one caller, and you have jacks on the button. How much?",
            answer: 50,
            within: 6,
            unit: "$",
            explain:
              "Four tens, plus one: $50. With two callers, $60. The ace-queen hand had one caller and a bad seat, and that's how it got to $60 too.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I'm getting such a good price”",
          text: "The caller did make the pot bigger, so calling looks cheaper. He also took some of your chances to win it, and there's one more person to get past on every street. A better price into a crowd suits small pairs and suited cards in position. It does nothing for K-J offsuit.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change a card, change a caller",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-queen",
            title: "Small blind, a raise and a call",
            start: {
              table: { spot: aceQueenSqueeze },
              question: {
                id: "start",
                think: "choose",
                concepts: ["squeeze"],
                kind: "act",
                prompt: "Ace-queen, $23 in the middle.",
                options: [
                  { id: "fold", act: "fold", verdict: "wrong", why: "It's on the list." },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "First to act in a crowd with one pair.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 60,
                    verdict: "best",
                    why: "Dead money now, or a better hand than his later.",
                  },
                ],
                explain: "A good hand, a capped caller and $23 lying about.",
              },
            },
            twists: [
              {
                id: "six-five",
                changes: "cards",
                from: "start",
                say: "Same two people. You have [6s 5s].",
                table: { spot: sixFiveSqueeze },
                question: {
                  id: "six-five",
                  think: "choose",
                  concepts: ["squeeze", "suited-connector", "out-of-position"],
                  kind: "act",
                  prompt: "$9 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "It wants company *and* position. You can offer it one.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Close to the right idea in the wrong chair. On the button, yes.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 60,
                      verdict: "wrong",
                      why: "One of two recs calls, and you're first to act with six-high.",
                    },
                  ],
                  explain:
                    "The call's cheap, and then you bet or check blind into two or three people on three streets. The price isn't the expensive part.",
                },
                shift:
                  "The dead money and the capped caller are still there. What went missing is a hand that's happy when one of them doesn't fold.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "Ace-queen again. The button is now a **nit**, and he's just called a raise with aces twice tonight.",
                table: { spot: trapperBehind },
                question: {
                  id: "trapper",
                  think: "read",
                  concepts: ["capped", "nit", "slowplay"],
                  kind: "choice",
                  prompt: "What does his $10 call rule out?",
                  options: [
                    {
                      id: "big-pairs",
                      label: "Aces, kings and queens. He'd have re-raised",
                      verdict: "wrong",
                      why: "Most people would. This one had two chances tonight and called both times.",
                    },
                    {
                      id: "little",
                      label: "Not much at the top. Aces and kings are still in there",
                      verdict: "best",
                      why: "He's shown you, twice, that this is how he plays them.",
                    },
                    {
                      id: "ace-king",
                      label: "Every ace, since he'd be worried about yours",
                      verdict: "wrong",
                      why: "Nits call raises with A-Q and A-J suited all night long.",
                    },
                  ],
                  explain:
                    "So your squeeze loses its easy target. The nit plays few hands, the good ones are still in it, and A-Q's in trouble against what continues. Folding is fine now, and it wasn't a minute ago.",
                },
                shift:
                  "Same action, opposite meaning. “A call means medium” is a fact about people who raise their big hands, and he isn't one.",
              },
              {
                id: "nobody",
                changes: "players",
                from: "start",
                say: "Take the caller out. The rec raises and it's folded to you with A-Q.",
                table: { spot: aceQueenHeadsUp },
                question: {
                  id: "nobody",
                  think: "choose",
                  concepts: ["3-bet", "out-of-position"],
                  kind: "act",
                  prompt: "$13 in the middle, $9 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Nothing got worse. There's one less person to beat.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "One opponent, so it's bearable. You're still first, and the big blind can still join.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "best",
                      why: "Four times, from the blinds. No caller, so no extra.",
                    },
                  ],
                  explain:
                    "Still a re-raise with a strong hand. It's smaller because there's less out there and one person fewer to push off.",
                },
                shift:
                  "The hand and the plan stayed. The size dropped from $60 to $40. The caller was the other $20: his own $10, and the extra to get rid of him.",
              },
            ],
            lesson:
              "The caller adds money and hands you a read. Whether you can use them depends on your cards, and on whether that read's true for him.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "With a raise and a caller in, squeeze good hands and forget the cute ones.",
    "Four times the raise, plus one for each caller, plus one more from the blinds.",
    "A call means “medium” only from someone who raises his big hands.",
    "From the small blind: squeeze or fold.",
  ],
  drills: [
    {
      id: "jacks-button",
      table: { spot: jacksButton },
      tags: { level: 1, players: ["rec", "station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["squeeze"],
          kind: "act",
          prompt: "$10 and a call in front of you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Jacks. On the button. Against a rec and a station.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You'll be last, and a jack pays for everything. But it's four to a flop, and an overcard comes more often than not.",
            },
            {
              id: "small",
              act: "raise",
              to: 25,
              verdict: "wrong",
              why: "They're both calling $15 more, and quite right too.",
            },
            {
              id: "big",
              act: "raise",
              to: 50,
              verdict: "best",
              why: "The station calls with nines and K-Q. That's what you're here for.",
            },
          ],
          explain:
            "If the first player raises again, slow down: he raised under the gun and didn't mind your $50. Otherwise you've got a big pot, the button, and the better hand.",
        },
      ],
    },
    {
      id: "eight-seven-button",
      table: { spot: sevenSixButton },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["cold-call", "suited-connector", "multiway"],
          kind: "act",
          prompt: "$300 each, two recs in for $10.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "This is the crowd, the depth and the seat it's been asking for.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Good price, last to act, and two people who pay when it gets there.",
            },
            {
              id: "raise",
              act: "raise",
              to: 50,
              verdict: "wrong",
              why: "Two recs who like flops. At least one's coming, and you have eight-high.",
            },
          ],
          explain:
            "In the small blind this is a fold. On the button it's one of the best calls you'll make all night. Don't squeeze it either way.",
        },
      ],
    },
    {
      id: "king-jack-price",
      table: { spot: kingJackSmall },
      tags: { level: 1, players: ["reg", "rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "the-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "$23 in the middle, $9 to you. What does the call need?",
          answer: 28,
          within: 2,
          unit: "%",
          explain:
            "9 ÷ 32 is 28%. It looks like a bargain, and K-J does win something like that against the two of them.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "realize-equity", "out-of-position"],
          kind: "act",
          prompt: "So what do you do with [Kh Jd]?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "First to act against two or three, with a hand that hits top pair and still loses to A-K and K-Q.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The number only works if you get to showdown for free. From this seat nobody lets you.",
            },
            {
              id: "raise",
              act: "raise",
              to: 60,
              verdict: "wrong",
              why: "A reg raised under the gun. The hands that call $60 are the ones that own you.",
            },
          ],
          explain: "The price was fine. The seat ate it.",
        },
      ],
    },
    {
      id: "kings-three-callers",
      table: { spot: kingsThreeIn },
      tags: {
        level: 2,
        players: ["rec", "station", "whale"],
        street: "pre",
        depth: "deep",
      },
      questions: [
        {
          id: "how-much",
          think: "choose",
          concepts: ["squeeze", "value-bet"],
          kind: "number",
          prompt:
            "$10, two callers, and you wake up with kings in the big blind. By the rule, about how much?",
          hint: "Four, one for each caller, one for the seat.",
          answer: 70,
          within: 12,
          unit: "$",
          explain:
            "$40, $20 and $10 make $70. Against a station and a whale you can round up. The one amount you shouldn't pick is $25, which gets all three of them and leaves you guessing on an ace-high flop.",
        },
        {
          id: "who-still-calls",
          think: "goal",
          concepts: ["value-target"],
          kind: "choice",
          prompt: "Everybody folds to your $70. How do you feel?",
          options: [
            {
              id: "too-big",
              label: "I should have made it less, to keep them",
              verdict: "wrong",
              why: "Four people see a flop and your kings win a bit over half. You want one, for a lot.",
            },
            {
              id: "show",
              label: "Annoyed. I'll just call next time",
              verdict: "wrong",
              why: "Kings in a four-way pot from the blinds, first to act. That's how the bad stories start.",
            },
            {
              id: "fine",
              label: "Fine. $33 for free, and next time one of them calls",
              verdict: "best",
              why: "They call $70 plenty. You don't need it to happen each time.",
            },
          ],
          explain: "One caller for $70 is worth far more than three for $25.",
        },
      ],
    },
    {
      id: "what-did-calls-say",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-calls",
          think: "read",
          concepts: ["capped", "slowplay"],
          kind: "sort",
          prompt:
            "Somebody raised, and each of these just called. Can they still have aces or kings?",
          buckets: [
            { id: "capped", label: "Very unlikely" },
            { id: "open", label: "Yes, watch out" },
          ],
          items: [
            { id: "reg", label: "A reg who re-raises big pairs wherever he sits", in: "capped" },
            { id: "rec", label: "A rec who made it $75 with kings an hour ago", in: "capped" },
            {
              id: "station",
              label: "A station you've never seen re-raise with anything",
              in: "open",
              why: "Then his big pairs have to be somewhere, and this is where.",
            },
            { id: "trapper", label: "The nit who called with aces twice", in: "open" },
            {
              id: "maniac",
              label: "A maniac who re-raises anything he likes",
              in: "capped",
              why: "For him a call is the timid option. Usually it's a medium hand.",
            },
          ],
          explain:
            "“He only called, so he's weak” is half a sentence. The other half is “…and I've seen him raise when he's strong”.",
        },
      ],
    },
    {
      id: "one-or-two-callers",
      tags: { level: 2, players: ["reg"] },
      questions: [
        {
          id: "bluff-survives",
          think: "predict",
          concepts: ["squeeze", "fold-equity"],
          kind: "choice",
          prompt:
            "A reg who folds to re-raises opens the cutoff. You were going to re-raise A-4 suited on him. Then a rec calls on the button, and you're in the big blind. What happens to the plan?",
          options: [
            {
              id: "drop",
              label: "Drop it. The rec isn't folding",
              verdict: "best",
              why: "You had one person who folds. Now you've also got one who doesn't, and he's in position.",
            },
            {
              id: "better",
              label: "It gets better. There's another $10 to win",
              verdict: "wrong",
              why: "And another person to win it from. The second one likes flops.",
            },
            {
              id: "bigger",
              label: "Same plan, bigger raise",
              verdict: "wrong",
              why: "Bigger moves the reg, who was leaving already. The rec calls $60 about as often as $45.",
            },
          ],
          explain:
            "Just call: it's cheap, you end the betting, and A-4 suited is happy in a pot with someone who pays. A bluff is only as good as the least foldable person in the hand.",
        },
      ],
    },
    {
      id: "ace-jack-three-hundred",
      table: { spot: aceJackBlind },
      tags: { level: 3, players: ["rec"], street: "pre", depth: "short" },
      questions: [
        {
          id: "after-the-raise",
          think: "predict",
          concepts: ["commitment", "effective-stack"],
          kind: "choice",
          prompt: "Only $120 each tonight. If you squeeze to $50, what have you agreed to?",
          options: [
            {
              id: "just-this",
              label: "$50, and I can fold if they shove",
              verdict: "wrong",
              why: "You'd be calling $70 to win $181, so you need 28%. You've got 29 against queens and up and ace-king, and far more against anybody looser.",
            },
            {
              id: "all-of-it",
              label: "Playing for the whole $120",
              verdict: "best",
              why: "$50 is over 40% of it. After that, only a shove from somebody who'd need aces or kings is worth folding to, and even then it's by two points.",
            },
            {
              id: "a-flop",
              label: "Seeing a flop and deciding then",
              verdict: "wrong",
              why: "If it's called, there's $110 or so in the middle and $70 behind. That's one decision, and it's mostly made.",
            },
          ],
          explain:
            "Before you put in a third of your stack, work out what a shove would cost you and what they'd have to have for you to fold. Here the list is so short that you may as well say yes to all of it now.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["squeeze", "commitment"],
          kind: "act",
          prompt: "Knowing that, what do you do with [Ad Jd]?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "A loose raiser, and a caller who raises his big pairs. You're in good shape.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "$8 to win $23 and you end the betting. Perfectly good, if you'd rather not play for $120.",
            },
            {
              id: "squeeze",
              act: "raise",
              to: 50,
              verdict: "best",
              why: "Ahead of both of them, $23 already out there, and you're glad to go with it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Not crazy at 60 blinds. It wins the $23 a lot, and mostly gets looked up by pairs and better aces.",
            },
          ],
          explain:
            "Short stacks make this easier, not scarier: there's no awkward turn to play from out of position. Just know, when the $50 goes in, that the other $70 is nearly always going with it.",
        },
      ],
    },
    {
      id: "sixes-in-the-blind",
      table: { spot: ninesSmall },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["set-mining", "closing-the-action"],
          kind: "act",
          prompt: "$8 more to you, $300 stacks, and nobody left behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "$8 to win $23 now and a few hundred when a six comes.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Cheap, nobody can raise you off it, and two recs to pay for the set.",
            },
            {
              id: "raise",
              act: "raise",
              to: 60,
              verdict: "wrong",
              why: "Better pairs call, you're first to act, and most flops are ugly.",
            },
          ],
          explain:
            "“Squeeze or fold” is for the small blind and for hands that hate a crowd. In the big blind, closing the action, a small pair can just call.",
        },
      ],
    },
    {
      id: "stretch-the-squeeze",
      tags: { level: 3, players: ["maniac", "station"] },
      questions: [
        {
          id: "paint-loose",
          think: "choose",
          concepts: ["squeeze", "linear"],
          kind: "range",
          start: STRONG,
          prompt:
            "Now the raiser's a maniac with half the deck, and a station has called. You're on the button. Your usual squeeze is painted. Add what you'd add.",
          must: `${STRONG}, 88-99, ATs, KJs, AJo, KQo`,
          not: "22-55, A2s-A7s, A2o-A8o, K2s-K8s, K2o-K9o, Q2s-Q8s, Q2o-Q9o, J2s-J8s, J2o-J9o, T2s-T8s, T2o-T9o, 92s-98s, 82s-87s, 72s-76s, 62s-65s, 52s-54s, 42s-43s, 32s",
          explain:
            "Further down the same slope: eights, nines, A-T suited, K-J suited, A-J and K-Q offsuit. Neither of them folds, so nothing small and pretty gets in. Seven-six suited can call and hope.",
        },
      ],
    },
  ],
};

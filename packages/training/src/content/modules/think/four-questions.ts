import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { setRaised, topPair, topPairManiac, topPairNit, topPairRaised } from "./spots";

const ninesOnKing: Spot = {
  id: "think.99-king-high",
  hero: "BTN",
  cards: "9s 9c",
  villains: { CO: { type: "nit", notes: "Has raised twice in two hours. Showed queens once." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 7s 4h", acts: "CO check" },
  },
};

const sevenFour: Spot = {
  id: "think.74-utg",
  hero: "UTG",
  cards: "7d 4c",
  villains: { BTN: { type: "maniac" }, BB: { type: "station" } },
  line: { pre: "" },
};

const setOfFives: Spot = {
  id: "think.55-whale",
  hero: "CO",
  cards: "5c 5h",
  stack: 300,
  villains: {
    BB: {
      type: "whale",
      notes: "Has played nine of the last twelve hands and paid off two rivers.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Js 9s 5d", acts: "BB check" },
  },
};

const queens: Spot = {
  id: "think.qq-under-ace",
  hero: "HJ",
  cards: "Qh Qc",
  villains: { BTN: { type: "nit", notes: "Calls raises, folds flops. Bets when they have it." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Ad 8s 4c", acts: "HJ check, BTN bet 15" },
  },
};

const aceQueenSeven: Spot = {
  id: "think.aq-three-streets",
  hero: "CO",
  cards: "Ah Qh",
  villains: {
    BB: { type: "rec", notes: "Paid off a river an hour ago with top pair and a bad kicker." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qc 7d 4s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "9s", acts: "BB check, CO bet 35, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;
const onTurn = { street: "turn", acts: 1 } as const;

const kingTenBlind: Spot = {
  id: "think.kt-say-it",
  hero: "BTN",
  cards: "Kd Ts",
  villains: { BB: { type: "station", notes: "Hasn't folded a pair since you sat down." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 6h 2s", acts: "BB check" },
  },
};

export const FOUR_QUESTIONS: Lesson = {
  id: "think.four-questions",
  title: "Four questions, every time",
  asks: "It's on me. What do I think about first?",
  summary: "What can they have, what do I want, what happens if, so what's my play.",
  teaches: ["range", "value-bet", "bluff", "in-position"],
  steps: [
    {
      id: "they-raise",
      title: "You've got about ten seconds",
      table: { spot: topPairRaised },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, two hundred each. You make it $10 on the button with [Ks Js], the big blind calls, and the flop gives you top pair. They check, you bet $14, and they make it **$45**.\n\nThey're in most hands, nearly always by calling. You honestly can't remember the last time they raised a flop.\n\nEverybody's looking at you.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["range"],
            kind: "act",
            prompt: "$31 to call, $80 in the middle. What do you do?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "It hurts and it's right. Someone who calls with nearly everything has just decided calling wasn't enough.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "It's what most of us do, because it's top pair. But this person calls with the hands you beat. And $31 won't be the last bet.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "If they were messing about, they fold and you win what's out there. If they weren't, you've lost $200 with one pair.",
              },
            ],
            explain:
              "Plenty of people fold here and couldn't tell you why. “It felt bad.” Somebody else folds because this person would only have *called* with an eight or a worse jack, so that isn't what's raising.\n\nSame fold, tonight. But “it felt bad” is no help on the next hand, when the cards and the person are different. The second reason is one you can use again, so let's take it apart.",
          },
        },
      ],
    },
    {
      id: "two-reasons",
      title: "Same $14, two reasons",
      table: { spot: topPairRaised, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "Go back to your $14. Nearly everyone bets this hand. Ask two of them why.\n\nSam says: “I've got top pair. You bet top pair.”\n\nAlex says: “They call ten bucks from there with anything pretty. So they've got worse jacks, a lot of eights, the odd ten-nine. That's who I'm betting for.”\n\nSame cards, same $14, and so far they've played it equally well. Then it's raised to $45.",
        },
        {
          kind: "question",
          question: {
            id: "who-knows",
            think: "read",
            concepts: ["range"],
            kind: "choice",
            prompt: "Who has something to work with now?",
            options: [
              {
                id: "sam",
                label: "Sam. Top pair is still top pair",
                verdict: "wrong",
                why: "It is, and that's all Sam's got. Nothing in the reason mentions the other person, so nothing in it can react to what they just did.",
              },
              {
                id: "alex",
                label: "Alex. The raise crosses hands off a list",
                verdict: "best",
                why: "You can only cross things off a list if you made one.",
              },
              {
                id: "neither",
                label: "Neither. A raise means starting from scratch",
                verdict: "wrong",
                why: "The raise is new. The big blind isn't. They still only have hands that called $10 and checked this flop.",
              },
            ],
            explain:
              "Alex runs down the list again. Eights call $14; they don't make it $45. Ten-nine calls, mostly. What does raise, from someone who calls this much, is jack-eight, a {set} of eights or threes, and now and then ace-jack.\n\nAll of those beat king-jack. Alex knows it in time to fold. Sam finds out for another $100 or so.",
          },
        },
      ],
    },
    {
      id: "the-four",
      title: "The four questions",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "Here's everything Alex did before betting, at normal speed.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "They called from the big blind, so there's a lot: any jack, any eight, tens and nines, straight draws, and a heap of high cards that missed. Aces, kings and queens would mostly have re-raised.",
            },
            { think: "goal", text: "Get paid by the worse jacks and the eights." },
            {
              think: "predict",
              text: "Check: a {free-card} for them, no money for me. Bet $14: jacks, eights and draws call, the misses fold. Bet all $190: mostly the hands that beat me call.",
            },
            {
              think: "choose",
              text: "$14. If they raise, the list changes, and I go back to the top.",
            },
          ],
        },
        {
          kind: "text",
          text: "The order matters, because each answer is made out of the one before. You can't say what a bet is for until you know who might call it. You can't predict what they'll do with hands you haven't thought of. And if you can't predict anything, the fourth answer is a mood.",
        },
        {
          kind: "text",
          text: "Two words you'll need. A bet you want worse hands to call is a {value-bet}. A bet you want better hands to fold to is a {bluff}. Both are about what the other person does next. You can bluff with a pair, and you can bet a bad pair for value if they've got a worse one.",
        },
      ],
    },
    {
      id: "their-list",
      title: "Who's actually out there?",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "All the hands they can have is their {range}. Here's a good part of this one.",
        },
        {
          kind: "question",
          question: {
            id: "sort-callers",
            think: "read",
            concepts: ["range", "value-bet"],
            kind: "sort",
            prompt: "You bet $14 into $21. What does each group do for you?",
            buckets: [
              { id: "pays", label: "Worse, and calls" },
              { id: "folds", label: "Folds" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              { id: "jacks", label: "Q-J, J-T, J-9", hands: "QJ, JT, J9", in: "pays" },
              {
                id: "eights",
                label: "Eights: A-8, K-8, T-8, 9-8, 8-7",
                hands: "A8, K8, T8, 98, 87",
                in: "pays",
                why: "Middle pair, one bet, two cards to come. Someone who came to play wants to see another one.",
              },
              { id: "pairs", label: "T-T and 9-9", hands: "TT, 99", in: "pays" },
              {
                id: "draws",
                label: "T-9, Q-T, Q-9",
                hands: "T9, QT, Q9",
                in: "pays",
                why: "Each of them can make a straight with one card. Ten-nine has eight that do it, the other two have four.",
              },
              {
                id: "missed",
                label: "K-Q, K-T, K-9",
                hands: "KQ, KT, K9",
                in: "folds",
                why: "Mostly. Some people call once with two big cards and a hopeful face.",
              },
              { id: "better-jack", label: "A-J", hands: "AJ", in: "beats" },
              { id: "big", label: "J-8, 8-8, 3-3", hands: "J8, 88, 33", in: "beats" },
            ],
            explain:
              "The numbers are how many ways each group can still be dealt. 141 of these are behind you and pay. 20 beat you. That's seven callers you want for every one you don't.\n\nNobody counts it at the table. “Loads of eights and draws, plenty of worse jacks, a few that beat me” is the same answer, and it takes three seconds.",
          },
        },
        {
          kind: "compare",
          head: ["You…", "Who comes along", "So"],
          rows: [
            ["Check", "Everybody, for free", "No money goes in"],
            ["Bet $14", "The 141, and the 20", "You're usually ahead"],
            ["Bet $190", "The 20, and a brave jack or two", "You're usually behind"],
          ],
          note: "They had the same cards all three times. **Your bet picks which of them you play against.**",
        },
      ],
    },
    {
      id: "backwards",
      title: "The same hand, backwards",
      blocks: [
        {
          kind: "text",
          text: "“I've got top pair. So I bet. So… they've probably got worse?”\n\nThat's the four questions in reverse. The play came first, and the read got hired afterwards to agree with it. With $14 it gets away with it. The trouble is that it sounds exactly the same on the hand where it costs you two hundred dollars.\n\nThe other way to go wrong is to do three questions well and jump one.",
        },
        {
          kind: "question",
          question: {
            id: "which-skipped",
            think: "predict",
            concepts: ["value-bet"],
            kind: "choice",
            prompt:
              "A friend has Q-J on a queen-high board. It's the river, with $70 in the middle. “They called twice, so it's a worse queen, a middle pair or a draw that missed. I want the queens and the pairs to pay me. So I'm all in for $160.”\n\nWhich question did he skip?",
            options: [
              {
                id: "read",
                label: "What can they have?",
                verdict: "wrong",
                why: "He did that one nicely. Three groups, and they fit two calls.",
              },
              {
                id: "goal",
                label: "What am I trying to do?",
                verdict: "wrong",
                why: "He said it: get called by worse queens and pairs.",
              },
              {
                id: "predict",
                label: "What happens if I do each thing?",
                verdict: "best",
                why: "He never asked what a middle pair does when it sees $160.",
              },
              {
                id: "choose",
                label: "So what's my play?",
                verdict: "wrong",
                why: "He has a play. Nobody ever forgets that one.",
              },
            ],
            explain:
              "Give each group the $160 and watch. The missed draws fold. The middle pairs fold. A good many of the worse queens fold too, and K-Q, A-Q and two pair are happy to call. He named the right customers and then set a price that sent them home. The same thinking with $45 is a good bet.\n\nWhen you're short of time, do the first question faster. This is the one people drop.",
          },
        },
      ],
    },
    {
      id: "about-them",
      title: "Would it change if they changed seats?",
      blocks: [
        {
          kind: "text",
          text: "Here's a quick test for any reason you catch yourself giving. Put a different person in the seat. Does it still sound just as good?\n\n“I've got top pair” sounds the same against your quietest friend and your wildest. So do the clever ones: “this is a good board for me”, “I should have some bluffs here”. They aren't wrong. They just can't tell you why you'd play those two friends differently, and you should be playing them very differently.",
        },
        {
          kind: "question",
          question: {
            id: "about-them",
            think: "read",
            concepts: ["range", "gto"],
            kind: "pick",
            prompt:
              "Somebody new sits down in the big blind. Which of these questions get a new answer?",
            options: [
              { id: "fold-eight", label: "Would they fold an eight for $14?", right: true },
              {
                id: "if-check",
                label: "If I check back, do they bet the next street?",
                right: true,
              },
              {
                id: "top-of-mine",
                label: "Is my hand near the top of what I'd have here?",
                right: false,
                why: "That's the same whoever's watching.",
              },
              { id: "raise-light", label: "Do they raise with one pair?", right: true },
              {
                id: "balanced",
                label: "Do I bet enough other hands this way?",
                right: false,
                why: "That matters to someone who's keeping track. Look round the table and find that person.",
              },
            ],
            explain:
              "The useful ones have a “they” in them.\n\nA solver, the software people study with, doesn't ask who's in the seat. It assumes somebody who punishes every mistake, and plays so there's nothing to punish. That's {gto|GTO}, and it's a decent fallback against a stranger who clearly knows what they're doing. At our table you've had years to watch these people. Use it.",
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
            id: "kj",
            title: "The $45, three ways",
            start: {
              table: { spot: topPairRaised },
              question: {
                id: "whats-in-it",
                think: "read",
                concepts: ["range"],
                kind: "choice",
                prompt:
                  "Your king-jack again, and the same {rec}, who calls with nearly everything and hardly ever raises. What's the biggest group behind this $45?",
                options: [
                  {
                    id: "strong",
                    label: "Two pair and sets",
                    verdict: "best",
                    why: "J-8, 8-8, 3-3. Twelve ways, with eight more of A-J behind them.",
                  },
                  {
                    id: "jacks",
                    label: "Worse jacks, protecting themselves",
                    verdict: "wrong",
                    why: "Some people do that. This one has called with that sort of hand all night.",
                  },
                  {
                    id: "draws",
                    label: "Ten-nine, being brave",
                    verdict: "wrong",
                    why: "It's the best bluff on this board, and you haven't seen them try one.",
                  },
                ],
                explain:
                  "Against those twenty hands you win about one time in ten, and the call needs 28%. If they raised ten-nine as well, every time, you'd be up to 35% and calling. So the whole decision comes down to whether this person raises ten-nine. Keep that in mind for a minute.",
              },
            },
            twists: [
              {
                id: "threes",
                changes: "cards",
                from: "start",
                say: "Same person, same raise to $45. This time you're holding [3s 3c].",
                table: { spot: setRaised },
                question: {
                  id: "threes-move",
                  think: "choose",
                  concepts: ["range", "value-bet"],
                  kind: "act",
                  prompt: "$31 to call, $80 in the middle, about $145 behind that.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Pocket eights are the only likely hand ahead of you, and there are three ways to have them.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It hides your hand, and they'll often bet again. If they don't, you've saved them money.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.5,
                      verdict: "best",
                      why: "Jack-eight and ace-jack both like their hands. They'll like them for $55 more.",
                    },
                  ],
                  explain:
                    "They have exactly what they had a minute ago: jack-eight, ace-jack, the odd set. With king-jack that list was a reason to leave. With threes you beat 21 of the 24.",
                },
                shift:
                  "Question one didn't move at all. What you **want** from the list flipped, and that turned a fold into a raise.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Back to [Ks Js]. The $45 now comes from a {maniac}. Three flops raised tonight, and the ones you've seen were a pair of threes and queen-high.",
                table: { spot: topPairManiac },
                question: {
                  id: "maniac-move",
                  think: "choose",
                  concepts: ["range", "maniac"],
                  kind: "act",
                  prompt: "$31 to call, $80 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need to win 28% of the time, and you've watched them do this with queen-high.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You're ahead of most of it, and they'll probably bet the rest of it for you.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "You're usually in front. But queen-high folds, and it had another bet in it.",
                    },
                  ],
                  explain:
                    "They've still got jack-eight and the sets. They've also got ten-nine, queen-nine, a bad jack, and things you wouldn't believe. It's the same twenty hands that beat you, and now they're a small part of a long list.",
                },
                shift:
                  "Same cards, same $45, same price. A different person put different hands behind it, so top pair went from a fold to an easy call.",
              },
            ],
            lesson:
              "Two changes, and each time you could say **which question** moved. With threes it was what you want. With the maniac it was what they can have. Get used to asking that and you won't need to remember either hand.",
          },
        },
      ],
    },
    {
      id: "no-meeting",
      title: "Some hands don't need a meeting",
      blocks: [
        {
          kind: "text",
          text: "Seven-four offsuit, first to act. You're not going to consider their range. You're going to fold and go back to your drink.\n\nThe questions are for spots where you can feel yourself reaching for chips, or for the muck, and couldn't say why. At first they'll take the whole ten seconds. After a few weeks “lots of eights, want a call, fourteen” is one thought.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "When you're out of time",
          text: "Fill in two blanks: “They've got ___, and if I bet they ___.” That's questions one and three, and they do most of the work.",
        },
      ],
    },
  ],
  takeaways: [
    "What can they have? What do I want? What happens if I do each thing? So what's my play?",
    "Your bet picks which part of their list you play against.",
    "If your reason would be the same against anyone, it isn't a reason yet.",
    "When the action changes, go back to question one.",
  ],
  drills: [
    {
      id: "which-question",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-thoughts",
          think: "read",
          concepts: ["range"],
          kind: "sort",
          prompt: "Eight things people think at the table. Which question is each one answering?",
          buckets: [
            { id: "read", label: "What can they have?" },
            { id: "goal", label: "What do I want?" },
            { id: "predict", label: "What happens if?" },
            { id: "choose", label: "My play" },
          ],
          items: [
            { id: "limped", label: "“They limped, so no big pairs.”", in: "read" },
            { id: "worse-aces", label: "“I'd love a worse ace to call.”", in: "goal" },
            { id: "sixty", label: "“For $60 they let the eights go.”", in: "predict" },
            { id: "check-fold", label: "“Check, and fold if it's big.”", in: "choose" },
            { id: "cheap", label: "“I just want to turn these over for free.”", in: "goal" },
            {
              id: "raised-turn",
              label: "“A raise on that card is a straight.”",
              in: "read",
              why: "It sounds like a prediction, but the raise has already happened. This is what it means.",
            },
            { id: "they-stab", label: "“If I check, they'll bet.”", in: "predict" },
            { id: "forty", label: "“Forty.”", in: "choose" },
          ],
          explain:
            "Reads are about what's already happened. Predictions are about what hasn't. People mix those two up more than any others, and it's how “they'd fold” turns into “they folded”.",
        },
      ],
    },
    {
      id: "nines-find-out",
      table: { spot: ninesOnKing },
      tags: {
        level: 1,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "skipped",
          think: "goal",
          concepts: ["value-bet", "bluff"],
          kind: "choice",
          prompt:
            "You've got nines. The nit raised, you called, and now they check. A friend whispers: “They've got a pair or two big cards. If you bet, the big cards fold and the kings call. So bet $15.”\n\nWhat's missing?",
          options: [
            {
              id: "read",
              label: "What they can have",
              verdict: "wrong",
              why: "It's a bit thin, but it's there: pairs and big cards.",
            },
            {
              id: "goal",
              label: "What the bet is for",
              verdict: "best",
              why: "Big cards fold, kings call. Neither of those was the point.",
            },
            {
              id: "predict",
              label: "What they'll do about it",
              verdict: "wrong",
              why: "He's done that, and he's right. He just didn't listen to the answer.",
            },
          ],
          explain:
            "His own prediction argues against his bet. You beat A-Q already, and a king was never folding. To bet, you'd want a reason like “tens and jacks fold” or “eights call”, and with a nit you'd be hoping. Checking is fine here.",
        },
      ],
    },
    {
      id: "seven-four",
      table: { spot: sevenFour },
      tags: { level: 1, street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "First to act, five people behind you, one of whom raises for fun.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Next hand." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's only $2 until the maniac makes it $14, which won't take long.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "There's a station in the big blind. Nobody's folding for your story.",
            },
          ],
          explain:
            "Two seconds. The four questions are for decisions, and this isn't one. Being quick here is how you've got energy for the hand that matters.",
        },
      ],
    },
    {
      id: "nit-came-along",
      table: { spot: topPairNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "list",
          think: "read",
          concepts: ["range", "nit"],
          kind: "choice",
          prompt:
            "King-jack on jack-high again, but the caller is a {nit}: forty minutes of folding, then this. How's their list different from the rec's?",
          options: [
            {
              id: "shorter",
              label: "Shorter, and the average hand is better",
              verdict: "best",
              why: "K-8, 8-7 offsuit and J-9 offsuit never got to this flop.",
            },
            {
              id: "same",
              label: "The same. They both called $10",
              verdict: "wrong",
              why: "Same action, different person doing it. One of them calls with half the deck.",
            },
            {
              id: "monsters",
              label: "It's mostly sets by now",
              verdict: "wrong",
              why: "Six ways to have one, against a pile of ace-queens and small pairs that missed.",
            },
          ],
          explain:
            "Tens, nines, ace-queen, ace-ten, a few suited jacks, some small pairs. A good part of that has missed completely.",
        },
        {
          id: "plan",
          think: "predict",
          concepts: ["nit", "value-bet"],
          kind: "choice",
          prompt: "They check. What's the plan for the whole hand?",
          options: [
            {
              id: "three",
              label: "Bet now, bet the turn, bet the river",
              verdict: "wrong",
              why: "Write down the worse hands a nit calls three times with. Take your time.",
            },
            {
              id: "one-or-two",
              label: "Bet now, bet again at most once",
              verdict: "best",
              why: "Tens, nines, Q-J and a good eight can stand one bet. Fewer stand two.",
            },
            {
              id: "none",
              label: "Check it to the river",
              verdict: "wrong",
              why: "Nits call flops with pairs too. There's a bet to be won here.",
            },
          ],
          explain:
            "The $14 is the same bet you'd make against the rec. What comes after it isn't. Against a short, good list, the third bet mostly finds the hands that beat you.",
        },
      ],
    },
    {
      id: "about-you-or-them",
      tags: { level: 1 },
      questions: [
        {
          id: "odd-one-out",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt: "Four thoughts on a river. Which one is no help in deciding what to do?",
          options: [
            {
              id: "bluffed",
              label: "“They've shown one bluff tonight, and it was small.”",
              verdict: "wrong",
              why: "Useful. That's about what this bet can be.",
            },
            {
              id: "deserve",
              label: "“I've had this pair since the flop.”",
              verdict: "best",
              why: "True, and it says nothing about what they've got. The pair doesn't earn seniority.",
            },
            {
              id: "draw",
              label: "“The diamonds missed.”",
              verdict: "wrong",
              why: "Useful. It says there are missed draws in there.",
            },
            {
              id: "price",
              label: "“It's $30 to win $90.”",
              verdict: "wrong",
              why: "Useful. It tells you how often you have to be right.",
            },
          ],
          explain:
            "Money and time you've already put in aren't one of the four questions. Neither is how nice the hand looked on the flop.",
        },
      ],
    },
    {
      id: "fives-and-a-whale",
      table: { spot: setOfFives },
      tags: {
        level: 1,
        players: ["whale"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-calls",
          think: "read",
          concepts: ["range", "whale"],
          kind: "pick",
          prompt:
            "The {whale} checks. Which of these are in their hand often enough to care about?",
          options: [
            { id: "jack", label: "Any jack", right: true },
            { id: "spades", label: "Two spades", right: true },
            {
              id: "nine",
              label: "[9h 2h]",
              right: true,
              why: "Suited, and it hit. That's a hand.",
            },
            {
              id: "aces",
              label: "Pocket aces",
              right: false,
              why: "Even a whale usually re-raises aces.",
            },
            { id: "ten-eight", label: "T-8 or Q-T", right: true },
          ],
          explain:
            "Nearly everything connects with this board, and they were playing nearly everything. Almost none of it has you beat.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet", "whale"],
          kind: "act",
          prompt: "$21 in the middle, $290 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You're setting a trap for somebody who was walking towards you anyway.",
            },
            { id: "small", act: "bet", size: 0.33, verdict: "fine", why: "Called, and cheap." },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Jacks, nines, spades and straight draws all call this, and the pot has to grow if you want the $290.",
            },
          ],
          explain:
            "Read: everything. Goal: all of it, please. What happens: they call $7 and they call $20. So $20. The first three answers were so clear that the fourth did itself.",
        },
      ],
    },
    {
      id: "queens-ace-high",
      table: { spot: queens },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-bets",
          think: "read",
          concepts: ["range", "nit"],
          kind: "choice",
          prompt:
            "You raised queens, the nit called behind you, and an ace came. You check, they bet $15. Mostly what?",
          options: [
            {
              id: "nothing",
              label: "K-Q or a pair of sevens, taking a shot",
              verdict: "wrong",
              why: "Plenty of people would. “Bets when they have it” is what you've seen from this one.",
            },
            {
              id: "testing",
              label: "Tens or jacks, seeing if you have the ace",
              verdict: "wrong",
              why: "A nit with jacks on this flop is hoping it gets checked again.",
            },
            {
              id: "aces",
              label: "An ace, or eights or fours",
              verdict: "best",
              why: "Those are the hands that called and then found something to bet.",
            },
          ],
          explain:
            "They call raises with A-K, A-Q, A-J and pairs. The ace on the flop hit the first lot and shut the second lot up.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "$15 to call, $38 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A nit bet into you on an ace. Give them the $23 and keep the rest.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd need to be good about three times in ten, and then again on the turn when they bet more.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "wrong",
              why: "What folds? Not the aces.",
            },
          ],
          explain:
            "Queens looked lovely two minutes ago. Against someone who bets whenever it's checked to them this is an easy call; it's the person that makes it a fold.",
        },
      ],
    },
    {
      id: "aq-three-bets",
      tags: { level: 2, players: ["rec"], position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "aq",
        title: "Ace-queen, flop to river",
        start: {
          table: { spot: aceQueenSeven, at: onFlop },
          question: {
            id: "flop",
            think: "goal",
            concepts: ["value-bet"],
            kind: "choice",
            prompt: "Top pair, top kicker, and the rec checks. You're about to bet. For whom?",
            options: [
              {
                id: "worse",
                label: "K-Q, Q-J, Q-T, sevens, pocket nines",
                verdict: "best",
                why: "All worse, all calling.",
              },
              {
                id: "draws",
                label: "Straight draws, before they get there",
                verdict: "wrong",
                why: "There's 6-5 and not much else. This board is about as dry as they come.",
              },
              {
                id: "folds",
                label: "Everyone. Let's win it now",
                verdict: "wrong",
                why: "What folds is what you were beating. That's $21, and you could have had a lot more.",
              },
            ],
            explain:
              "Queens, sevens and middle pairs. Hang on to that list for the next two streets.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $14, they call. The turn is the [9s] and they check again.",
            table: { spot: aceQueenSeven, at: onTurn },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "$49 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Nothing's gone wrong. The queens are still there and still calling.",
                },
                { id: "small", act: "bet", size: 0.33, verdict: "fine", why: "Called, and light." },
                {
                  id: "big",
                  act: "bet",
                  size: 0.7,
                  verdict: "best",
                  why: "Worse queens call it, and so do a nine and a new straight draw.",
                },
              ],
              explain:
                "Q-9 and pocket nines got there. That's nine hands. K-Q, Q-J and Q-T are twenty-four, and they haven't gone anywhere.",
            },
            shift:
              "One more card, and the same list with a few sevens starting to wobble. When the list holds, so does the plan.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "They call $35. The river is the [2h]. They check a third time.",
            table: { spot: aceQueenSeven },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "$119 in the middle, $141 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Name what beats you: Q-9, a set, that's about it. Then name the queens. There are more queens.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.55,
                  verdict: "best",
                  why: "The number a worse queen can still say yes to. This one has said yes before.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "fine",
                  why: "This one might pay it. K-Q calls, Q-T starts to think, and you wanted Q-T as well.",
                },
              ],
              explain:
                "Three checks and two calls from someone who raises when they love it. That's a queen a great deal of the time. They paid off a river with top pair an hour ago, so send the bill again.",
            },
            shift:
              "The missed draws won't pay now and the sevens are nervous, so this bet is for queens. Size it for them.",
          },
        ],
        lesson:
          "One list, carried from the flop to the river, a little shorter each time. That's most of what ranging is.",
      },
    },
    {
      id: "say-king-ten",
      table: { spot: kingTenBlind },
      tags: {
        level: 2,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "four-answers",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "say",
          prompt:
            "A {station} in the big blind, who hasn't folded a pair all night. Say all four answers, out loud if nobody's looking.",
          model:
            "They've got nearly anything: tens, sixes, twos, pocket pairs, two overcards. I want every one of those pairs to call me. If I check, nothing happens. If I bet $18, the same hands call that would've called $8. So $18, and again on the turn.",
          points: [
            "You named groups, and there was more than one",
            "You said which of them you wanted money from",
            "You compared at least two things you could do",
            "Your bet size came from what they'd call, more than from how good your hand is",
          ],
          explain:
            "If the first answer was “a ten”, try again. They've got many more hands without one.",
        },
      ],
    },
    {
      id: "same-play-new-reason",
      tags: { level: 3, street: "river", position: "in", pot: "single" },
      questions: [],
      whatIf: {
        id: "aq-river",
        title: "Ace-queen again, new faces",
        start: {
          table: { spot: aceQueenSeven },
          question: {
            id: "rec-river",
            think: "goal",
            concepts: ["value-bet"],
            kind: "choice",
            prompt:
              "The river you just played. If $65 gets called by a rec here, what do you usually see?",
            options: [
              {
                id: "set",
                label: "A set they've been sitting on",
                verdict: "wrong",
                why: "Most recs raise those long before the river.",
              },
              {
                id: "draw",
                label: "A missed draw",
                verdict: "wrong",
                why: "Those have finally run out of cards to hope for.",
              },
              {
                id: "queen",
                label: "A worse queen",
                verdict: "best",
                why: "That's who the bet's for.",
              },
            ],
            explain: "K-Q, Q-J, Q-T. Now change the person.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "It's a station who's checked three times.",
            table: {
              spot: {
                ...aceQueenSeven,
                id: "think.aq-three-streets-station",
                villains: {
                  BB: {
                    type: "station",
                    notes: "Called a river with fours. On this kind of board.",
                  },
                },
              },
            },
            question: {
              id: "station-river",
              think: "choose",
              concepts: ["value-bet", "station"],
              kind: "act",
              prompt: "$119 in the middle, $141 behind.",
              options: [
                { id: "check", act: "check", verdict: "wrong", why: "They were going to call." },
                {
                  id: "half",
                  act: "bet",
                  size: 0.55,
                  verdict: "fine",
                  why: "Paid, and they'd have paid more.",
                },
                {
                  id: "big",
                  act: "allin",
                  verdict: "best",
                  why: "Queens, nines, sevens. The size isn't what they're thinking about.",
                },
              ],
              explain:
                "The list got wider at the bottom: nines and sevens are still in it, and they'd still like to see. When the price doesn't change the answer, raise the price.",
            },
            shift:
              "Your goal's the same, to get called by worse. What moved is question three: how much they'll call.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Now a nit has called you twice and checked.",
            table: {
              spot: {
                ...aceQueenSeven,
                id: "think.aq-three-streets-nit",
                villains: {
                  BB: {
                    type: "nit",
                    notes: "Folded a flop to a $15 bet last orbit, face up: nines.",
                  },
                },
              },
            },
            question: {
              id: "nit-river",
              think: "choose",
              concepts: ["value-bet", "nit"],
              kind: "act",
              prompt: "Same $119, same $141.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "You usually win a decent pot and lose nothing to the hands that got there. K-Q would have called something, though.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "best",
                  why: "A price K-Q can live with. If they raise, you're done, and you know it.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "K-Q folds with a shake of the head. Sevens don't.",
                },
              ],
              explain:
                "K-Q is the hand to bet for, and there are eight of those left plus a few Q-J. It's close between a small bet and a check. What isn't close is the big one.",
            },
            shift:
              "Two calls from this person means more than two calls from the others, so the list got stronger and the bet got smaller. You still had top pair the whole time.",
          },
        ],
        lesson: "One hand, one board, three prices, and all three came from question three.",
      },
    },
  ],
};

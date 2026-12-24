import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * What a rec calls the raise with (see what-flips.ts), on Kd 7c 2s Kc with 9h 8h out: 329 combos, 45 with
 * a king, 79 with a smaller pair, 175 with nothing and about 22 with a turned club draw. On
 * As Kd Qc Ac: 280 combos, 28 straights or better, 61 with three aces, 138 with a king, a queen or a
 * pocket pair, 53 with none of those (a third of them gutshots, a quarter club draws).
 */
export const nobodyHasAKing: Spot = {
  id: "multiway.98-second-king",
  stack: 300,
  hero: "UTG",
  cards: "9h 8h",
  villains: { HJ: { type: "rec" }, SB: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "UTG raise 10, HJ call, SB call, BB call",
    flop: { cards: "Kd 7c 2s", acts: "SB check, BB check, UTG check, HJ check" },
    turn: { card: "Kc", acts: "SB check, BB check" },
  },
};

/** The same hand with the small blind out. Each of them folds about 60% to a small bet, by our bots. */
const twoOfThem = vary(nobodyHasAKing, {
  id: "multiway.98-two-of-them",
  villains: { SB: undefined },
  line: {
    pre: "UTG raise 10, HJ call, BB call",
    flop: { cards: "Kd 7c 2s", acts: "BB check, UTG check, HJ check" },
    turn: { card: "Kc", acts: "BB check" },
  },
});
const stationInThere = vary(twoOfThem, {
  id: "multiway.98-station-in",
  villains: { BB: { type: "station" } },
});
const aceTurns = vary(twoOfThem, {
  id: "multiway.98-ace-turn",
  line: { turn: { card: "Ac", acts: "BB check" } },
});
const somebodyBet = vary(twoOfThem, {
  id: "multiway.98-somebody-bet",
  line: { turn: { card: "Kc", acts: "BB bet 10" } },
});
const nobodyHasAnAce = vary(nobodyHasAKing, {
  id: "multiway.98-second-ace",
  line: {
    flop: { cards: "As Kd Qc", acts: "SB check, BB check, UTG check, HJ check" },
    turn: { card: "Ac", acts: "SB check, BB check" },
  },
});
const bluffCalled = vary(twoOfThem, {
  id: "multiway.98-bluff-called",
  line: {
    turn: { card: "Kc", acts: "BB check, UTG bet 12, HJ call, BB fold" },
    river: { card: "5d", acts: "" },
  },
});
const kingQueenThere = vary(bluffCalled, { id: "multiway.kq-same-line", cards: "Kh Qh" });

/** Ace-jack of spades on Ts 8s 3h is 68% against one caller and 47% against three. */
const bigDraw: Spot = {
  id: "multiway.aj-big-draw",
  stack: 300,
  hero: "BTN",
  cards: "As Js",
  villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BB: { type: "station" } },
  line: {
    pre: "UTG call, CO call, BTN raise 16, BB call, UTG call, CO call",
    flop: { cards: "Ts 8s 3h", acts: "BB check, UTG check, CO check" },
  },
};

const someoneBehind: Spot = {
  id: "multiway.ak-river-someone-behind",
  stack: 300,
  hero: "UTG",
  cards: "As Kd",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "reg" } },
  line: {
    pre: "UTG raise 12, CO call, BTN call, BB call",
    flop: { cards: "9d 5s 2d", acts: "BB check, UTG check, CO check, BTN check" },
    turn: { card: "Ks", acts: "BB bet 35, UTG call, CO fold, BTN call" },
    river: { card: "3s", acts: "BB bet 75" },
  },
};

const pairedDry: Spot = {
  id: "multiway.jt-paired-queens",
  stack: 200,
  hero: "BTN",
  cards: "Jh Th",
  villains: { SB: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, SB call, BB call",
    flop: { cards: "Qd Qc 5s", acts: "SB check, BB check" },
  },
};

const drawInFront: Spot = {
  id: "multiway.at-draw-in-front",
  stack: 300,
  hero: "SB",
  cards: "Ah Th",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "rec" },
    BTN: {
      type: "maniac",
      notes: "Bets when it's checked to him, and doesn't seem to need cards.",
    },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB call",
    flop: { cards: "Qh 9h 4c", acts: "" },
  },
};

const wetGiveUp: Spot = {
  id: "multiway.kq-miss-wet",
  stack: 300,
  hero: "CO",
  cards: "Kh Qd",
  villains: { BTN: { type: "rec" }, SB: { type: "rec" }, BB: { type: "station" } },
  line: {
    pre: "CO raise 10, BTN call, SB call, BB call",
    flop: { cards: "8s 7s 5c", acts: "SB check, BB check" },
  },
};

const raiseWithMissedDraw: Spot = {
  id: "multiway.missed-draw-two-in",
  stack: 300,
  hero: "CO",
  cards: "Jd Td",
  villains: {
    BB: { type: "rec" },
    BTN: { type: "station" },
  },
  line: {
    pre: "CO raise 10, BTN call, BB call",
    flop: { cards: "Kd 9d 4s", acts: "BB check, CO bet 15, BTN call, BB call" },
    turn: { card: "4c", acts: "BB check, CO check, BTN check" },
    river: { card: "2h", acts: "BB bet 40" },
  },
};

export const BLUFFS: Lesson = {
  id: "multiway.bluffs",
  title: "Bluffing a crowd",
  asks: "Nobody wants this pot. Can I have it?",
  summary: "Mostly no. Two good times to try, and one person who can cancel both.",
  teaches: ["fold-equity", "semi-bluff"],
  steps: [
    {
      id: "nobody-wants-it",
      title: "$40, and nobody's touching it",
      table: { spot: nobodyHasAKing },
      blocks: [
        {
          kind: "text",
          text: "You raised [9h 8h] to $10 and got three callers. The flop came [Kd 7c 2s] and all four of you checked. The turn's the [Kc]. Both blinds check again.\n\nYou have nine-high. There's $40 in the middle and one person still behind you.",
        },
        {
          kind: "question",
          question: {
            id: "who-has-a-king",
            think: "read",
            concepts: ["capped", "multiway"],
            kind: "choice",
            prompt: "How worried are you that one of the three has a king?",
            options: [
              {
                id: "very",
                label: "Very. Three people called a raise, one of them has a king",
                verdict: "wrong",
                why: "Reasonable *before* the flop. Since then they've had five chances between them to bet one, and there are only two left to have.",
              },
              {
                id: "little",
                label: "A bit. Two are on the board and nobody's acted like they have one",
                verdict: "best",
                why: "Only two kings left in the deck, and the one man who could have bet the flop last, with everybody checking to him, didn't.",
              },
              {
                id: "not",
                label: "Not at all. A king would have bet the flop",
                verdict: "wrong",
                why: "From the hijack, usually. From the blinds, no: people check their good hands to the raiser. Leave yourself a little doubt about those two.",
              },
            ],
            explain:
              "With two of them on the board, about one hand in seven that calls your raise has a king in it. Then weigh the checks, because they aren't worth the same.\n\nThe hijack's says the most. Three people had checked, he was last, and a king usually bets there. The blinds' flop checks say almost nothing: everybody checks to the raiser. Their second check says a bit more, though three kings do sometimes sit and wait for you to bet.",
          },
        },
      ],
    },
    {
      id: "what-has-to-happen",
      title: "Now count the folds",
      table: { spot: nobodyHasAKing },
      blocks: [
        {
          kind: "text",
          text: "“Nobody has a king” is only half of a bluff. The other half: do the hands they *do* have fold?\n\nTake away the kings and about six in ten of each person's hands have no pair at all. Nearly three in ten have a smaller pair: a seven, pocket fives, pocket nines. The last few picked up a club draw.\n\nThe empty hands mostly go, though one or two will want to see it with ace-high. The pairs mostly don't. Call it 60% folds from each of them, which is a *lot*. Now multiply.",
        },
        {
          kind: "math",
          title: "$15 into $40",
          lines: [
            { say: "It has to work", sum: "15 / (40 + 15)", is: 27, unit: "%" },
            { say: "One person folds", sum: "0.6", is: 60, unit: "%" },
            { say: "All three fold", sum: "0.6 ^ 3", is: 22, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "bluff-it",
            think: "choose",
            concepts: ["bluff", "break-even"],
            kind: "act",
            prompt: "Two checks to you. The hijack's behind you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You've found the perfect board, and three people are still one too many.",
              },
              {
                id: "fifteen",
                act: "bet",
                size: 0.38,
                verdict: "fine",
                why: "It isn't a blunder. It needs about 65% from each of them, and if these three are tighter than most you might get it.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "$40 has to work half the time, so each of them has to fold about 80%. The empty hands were going for $15.",
              },
            ],
            explain:
              "Check, but only just. This is about the *best* board you'll get for bluffing three people: dry, paired at the top, checked round, checked again. And it still comes up a few points short. That should tell you about all the others.",
          },
        },
      ],
    },
    {
      id: "send-one-home",
      title: "Send one of them home",
      table: { spot: twoOfThem },
      blocks: [
        {
          kind: "text",
          text: "Same nine-high, same dead board, same silence. The only difference is that the small blind folded before the flop. $31 in the middle, two people to get through.\n\nNothing about *your* hand or *your* story got better. Do the sum again.",
        },
        {
          kind: "compare",
          head: ["Each folds", "One left", "Two", "Three"],
          rows: [
            ["50%", "50%", "25%", "13%"],
            ["60%", "60%", "36%", "22%"],
            ["70%", "70%", "49%", "34%"],
          ],
          note: "How often a bet gets through all of them. A small bet, a bit over a third of the pot, needs about 28%.",
        },
        {
          kind: "question",
          question: {
            id: "two-left",
            think: "choose",
            concepts: ["bluff", "fold-equity"],
            kind: "act",
            prompt: "The big blind checks. The hijack's behind you. $31.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Safe. You're walking past a bet that wins a bit more than it costs.",
              },
              {
                id: "twelve",
                act: "bet",
                size: 0.38,
                verdict: "best",
                why: "$12 needs 28%, and two people who each fold six in ten both go 36% of the time.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "$45 needs 60%. The sevens might think harder. The empty hands were going anyway.",
              },
            ],
            explain:
              "One fewer person and it goes from a slight loser to a slight winner. Keep it small, do it once. If you remember one line of that table, make it the middle one: 60, 36, 22.",
          },
        },
      ],
    },
    {
      id: "same-story-bad-board",
      title: "Same story, wrong board",
      table: { spot: nobodyHasAnAce },
      blocks: [
        {
          kind: "text",
          text: "Here's the one that catches people who've just learned the last one. Same hand, same three callers. The flop's [As Kd Qc], checked all round. The turn is another ace. The blinds check.\n\n“An ace would've bet. So nobody has one. So I bet $15.” A weak ace might have been shy of that flop, but most of it's decent thinking, up to the last sentence.",
        },
        {
          kind: "question",
          question: {
            id: "ace-king-queen",
            think: "predict",
            concepts: ["fold-equity", "range"],
            kind: "choice",
            prompt: "Say none of them has an ace. What do most of their hands look like?",
            options: [
              {
                id: "air",
                label: "Not much. If they had something they'd have bet it",
                verdict: "wrong",
                why: "A king on ace-king-queen doesn't bet into three people. It checks and hopes, and then it calls $15.",
              },
              {
                id: "draws",
                label: "Straight draws that missed again",
                verdict: "wrong",
                why: "Jack-ten isn't drawing. It's already there, and it's 16 combos of trouble.",
              },
              {
                id: "pairs",
                label: "A king or a queen, and not keen to let it go for $15",
                verdict: "best",
                why: "King-jack, king-ten, queen-jack, queen-ten, king-nine. These are exactly the hands people call a raise with.",
              },
            ],
            explain:
              "Take the aces out of what a {rec} calls you with, and only about one hand in four has no pair and no straight on this board. You need all three of them to be holding one of those. That's a couple of times in a hundred. Check.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Nobody has *it* isn't nobody has anything",
          text: "The best card being missing makes your story believable. It doesn't make them fold. Before you bluff a crowd, name what they've got left and ask if *that* folds.",
        },
      ],
    },
    {
      id: "glad-of-company",
      title: "The bluff that doesn't mind being called",
      table: { spot: bigDraw },
      blocks: [
        {
          kind: "text",
          text: "The second good time is easier, because it hardly counts as bluffing. You've got [As Js] on [Ts 8s 3h] and everybody checks to you.\n\nYou have no pair. You also have nine spades to the best flush, three aces and three jacks that might be good, and not one of them would surprise you.",
        },
        {
          kind: "compare",
          head: ["[As Js] here", "Your share", "Even share"],
          rows: [
            ["One caller", "68%", "50%"],
            ["Two callers", "54%", "33%"],
            ["Three callers", "47%", "25%"],
          ],
          note: "Against the hands people call a raise with.",
        },
        {
          kind: "question",
          question: {
            id: "bet-the-draw",
            think: "choose",
            concepts: ["semi-bluff", "multiway"],
            kind: "act",
            prompt: "Checked to you on the button. $65 in the middle, $284 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You get a free card, and free is nice. You also miss putting money in with nearly half the pot, four-handed.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "$25. If they all fold, great. If two call, you're the favourite, and one of them may have worse spades.",
              },
              {
                id: "fifty",
                act: "bet",
                size: 0.75,
                verdict: "fine",
                why: "More money in with half the pot is no bad thing. You start to lose the weak pairs and the little spades, who were paying your way.",
              },
              {
                id: "huge",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "$130 into $65. Now the smaller flush draws and weak pairs go, and what's left is good tens and sets.",
              },
            ],
            explain:
              "Compare it with the nine-eight. That bet *needed* three folds. This one wins if they fold, does nicely if they call, and only frowns at a raise. If you want to be aggressive in a crowd, do it with hands like this.",
          },
        },
      ],
    },
    {
      id: "someone-behind",
      title: "Not with somebody behind you",
      table: { spot: someoneBehind },
      blocks: [
        {
          kind: "text",
          text: "Ace-king again, from the start of all this. You checked the flop, the turn was a king, the big blind bet $35, and you and the button called. The river's the [3s]: three spades out there. The big blind bets $75.\n\nYou have the [As]. Nobody can have the best flush. A clever person might be thinking about a raise.",
        },
        {
          kind: "question",
          question: {
            id: "raise-river",
            think: "choose",
            concepts: ["blocker", "multiway"],
            kind: "act",
            prompt: "$229 in the middle, $75 to you. The button still has cards.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "He's bet twice into people who called. Kings are now mostly paying off sets and two pair, and the button hasn't spoken.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Closer than the raise. You need 25%, against someone who bet a scary river into two callers, with a third person who can still turn up with a flush.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Say you're right and the big blind folds. The button called the turn with two spades and he's not folding a flush, whoever's got the ace.",
              },
            ],
            explain:
              "You could be dead right about the bettor and still lose the lot. He folds, the button looks down at queen-eight of spades, and that's your last $250. A bluff-raise needs the bettor to fold *and* everyone behind him, including people who haven't told you a thing yet.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "The person who cancels the bluff",
          text: "Before you bluff more than one person, start with the one *least* likely to fold. All of them together can't fold more often than that one does. If your bet needs 28% and she folds a quarter of the time, you're finished and the others don't matter. If she clears it, multiply in the rest.\n\nAnd if you're thinking of *raising* a bet, with somebody behind who hasn't spoken, you're nearly always finished too.",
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
            id: "second-king",
            title: "The king nobody has",
            start: {
              table: { spot: twoOfThem },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bluff"],
                kind: "act",
                prompt: "K-7-2, checked round. Another king, and the big blind checks. $31.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe, and it gives up a shot that just about pays.",
                  },
                  {
                    id: "twelve",
                    act: "bet",
                    size: 0.38,
                    verdict: "best",
                    why: "They've got very little and you're not asking for much.",
                  },
                ],
                explain: "$12, once. If someone calls, that's the end of it.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same everything. The big blind's a station.",
                table: { spot: stationInThere },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "fold-equity"],
                  kind: "act",
                  prompt: "Still $31, still a check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "She calls with a seven, a deuce, pocket threes and sometimes ace-high. One of the two folds you need isn't for sale.",
                    },
                    {
                      id: "twelve",
                      act: "bet",
                      size: 0.38,
                      verdict: "wrong",
                      why: "The other one does exactly what you wanted, and she calls.",
                    },
                    {
                      id: "bigger",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Raising the price for someone who doesn't look at it.",
                    },
                  ],
                  explain:
                    "Suppose the rec folds 60% and she folds 40%. That's 24% together, and you needed 28. One person did that, on the best board there is.",
                },
                shift:
                  "The board's as good as it was, and so is your story. You need everyone, so the least foldable person sets the ceiling.",
              },
              {
                id: "ace-instead",
                changes: "board",
                from: "start",
                say: "Two recs again. The turn is the [Ac] instead of the second king.",
                table: { spot: aceTurns },
                question: {
                  id: "ace-instead",
                  think: "read",
                  concepts: ["scare-card", "range"],
                  kind: "choice",
                  prompt:
                    "“It's a scary card, and I raised before the flop.” What's wrong with betting it?",
                  options: [
                    {
                      id: "they-have-it",
                      label: "Ace-high checks that flop, so now some of them have a pair of aces",
                      verdict: "best",
                      why: "About a third of what each of them called with has an ace in it.",
                    },
                    {
                      id: "small",
                      label: "Nothing, if I make it big enough to represent ace-king",
                      verdict: "wrong",
                      why: "It's not your story that fails. They're holding the card.",
                    },
                    {
                      id: "king",
                      label: "Somebody who checked a king will call",
                      verdict: "wrong",
                      why: "Maybe, but there aren't many of those. There are lots of aces.",
                    },
                  ],
                  explain:
                    "Not many people check a king twice. *Everyone* with ace-high checked the flop, because it was nothing then. The good card pairs something they'd already have bet. An ace that wasn't out there yet is just a card a lot of them were waiting for.",
                },
                shift:
                  "It looks scarier than the second king and it's far worse to bluff. What matters is whether they'd have *told you* about it a street ago.",
              },
              {
                id: "he-bets",
                changes: "action",
                from: "start",
                say: "The second king again. This time the big blind bets $10.",
                table: { spot: somebodyBet },
                question: {
                  id: "he-bets",
                  think: "choose",
                  concepts: ["multiway"],
                  kind: "act",
                  prompt: "$10 to you, $41 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Somebody wants it. You've got nine-high and one more person to hear from.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "To hit a nine and then not know if it's good?",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.6,
                      verdict: "wrong",
                      why: "He bet into two people. You'd need him to be bluffing and the hijack to be out of it.",
                    },
                  ],
                  explain:
                    "The whole idea was that nobody wanted this pot. It lasted until somebody did.",
                },
                shift: "Your cards never mattered here. The silence did, and it's over.",
              },
            ],
            lesson:
              "A crowd bluff needs three things at once: a card they'd have already bet, hands that fold, and nobody in there who doesn't. Miss one and you check.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Folds multiply: 60, 36, 22. The best board there is gets a small bluff through two people, and not quite through three.",
    "Start with the person least likely to fold. The bluff can't work more often than they fold.",
    "The good card pairs something they'd already have bet. A brand-new ace isn't that card.",
    "If you want to fire at a crowd, do it with a big draw, and never as a raise with somebody still to act.",
  ],
  drills: [
    {
      id: "eighty-each",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "eighty-each",
          think: "predict",
          concepts: ["fold-equity"],
          kind: "number",
          prompt:
            "Three opponents who each fold 80% of the time. They look like the softest table on earth. How often do they all fold?",
          hint: "0.8 × 0.8 is 0.64.",
          answer: 51,
          within: 2,
          unit: "%",
          explain:
            "51%. Even with three people who fold four times in five, you get called about half the time. So a pot-sized bluff, which needs 50%, is break-even against the best crowd you'll ever meet.",
        },
      ],
    },
    {
      id: "queens-three-parts",
      table: { spot: pairedDry },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "both-go",
          think: "predict",
          concepts: ["fold-equity", "paired-board"],
          kind: "number",
          prompt:
            "Two opponents this time, on [Qd Qc 5s]. You think each lets a small bet go six times in ten. How often do they both fold?",
          answer: 36,
          within: 2,
          unit: "%",
          explain: "0.6 × 0.6 = 36%. Two is a lot friendlier than three.",
        },
        {
          id: "the-bar",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt: "You bet $10 into $30. How often does it have to work?",
          answer: 25,
          within: 1,
          unit: "%",
          explain:
            "$10 to win $30 is 10 out of 40. A third of the pot needs a quarter of the time.",
        },
        {
          id: "so-act",
          think: "choose",
          concepts: ["bluff", "multiway"],
          kind: "act",
          prompt: "Both blinds have checked. Jack-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You do have two cards that could make a pair. It's just that 36 is bigger than 25.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "Hardly anyone has a queen, most hands have nothing, and nobody's left to act behind you.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Needs 50% to get folds you were getting for a third of the price.",
            },
          ],
          explain:
            "Dry, paired, two people, last to act, small bet. When it all lines up, take it. And when one of them calls, he has a pair or a queen, and you're done.",
        },
      ],
    },
    {
      id: "what-kind-of-bet",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "what-kind-of-bet",
          think: "goal",
          concepts: ["semi-bluff", "bluff"],
          kind: "sort",
          prompt:
            "Three opponents, flop [Jh 6h 5c], checked to you. What is a bet with each of these?",
          buckets: [
            { id: "glad", label: "Fine if they call" },
            { id: "needs", label: "Needs all three to fold" },
          ],
          items: [
            {
              id: "t9",
              label: "[Ts 9s]",
              in: "needs",
              why: "No pair and nothing to hit but a pair.",
            },
            {
              id: "ah9h",
              label: "[Ah 9h]",
              in: "glad",
              why: "The best flush draw, and an overcard.",
            },
            {
              id: "aks",
              label: "[Ad Kc]",
              in: "needs",
              why: "It feels better than king-queen. It's the same bet.",
            },
            {
              id: "7h4h",
              label: "[7h 4h]",
              in: "glad",
              why: "Eight cards for a straight and nine for a flush, with two counted twice. Fifteen outs.",
            },
            {
              id: "kq",
              label: "[Ks Qd]",
              in: "needs",
              why: "Six cards that might help, for one street, against three people.",
            },
          ],
          explain:
            "If it needs all three to fold, check. That's most of your missed hands, most of the time, and it doesn't cost you anything.",
        },
      ],
    },
    {
      id: "best-turn-card",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "best-turn-card",
          think: "predict",
          concepts: ["scare-card", "capped"],
          kind: "choice",
          prompt:
            "Four of you checked [Qs 8d 4c]. You have nothing. Which turn card gives a small bluff its best chance?",
          options: [
            {
              id: "ace",
              label: "[Ad]",
              verdict: "wrong",
              why: "Ace-high checked the flop with everything else. Now it's top pair, times three people.",
            },
            {
              id: "eight",
              label: "[8h]",
              verdict: "wrong",
              why: "An eight is exactly the hand that checks in a crowd. Now it's three eights.",
            },
            {
              id: "queen",
              label: "[Qh]",
              verdict: "best",
              why: "A queen had a good reason to bet the flop. Two are on the board now and nobody's claimed one.",
            },
            {
              id: "four",
              label: "[4h]",
              verdict: "wrong",
              why: "It changed nothing for anyone, and queens and eights that checked are still fine.",
            },
          ],
          explain:
            "The top card pairing is the good one. Scary to everybody and owned by nearly nobody, because the people who'd own it would have spoken up.",
        },
      ],
    },
    {
      id: "the-one-who-matters",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "the-one-who-matters",
          think: "predict",
          concepts: ["station", "nit", "reg"],
          kind: "choice",
          prompt:
            "You're thinking about a bluff into three people: a nit who's checked twice, a reg who's checked twice, and a station who's checked twice. Whose hand do you spend your time on?",
          options: [
            {
              id: "nit",
              label: "The nit's. If he has it, I'm in trouble",
              verdict: "wrong",
              why: "If he had it he'd have bet it by now. And he folds.",
            },
            {
              id: "station",
              label: "The station's",
              verdict: "best",
              why: "The other two can fold. If she doesn't, it doesn't matter what they do.",
            },
            {
              id: "reg",
              label: "The reg's. He might be trapping me",
              verdict: "wrong",
              why: "Now and then. He also folds when you bet, most of the time.",
            },
          ],
          explain:
            "All three together can't fold more often than she does. If that's one time in five, no size you'd want to bet gets there, so you check. The other two are worth a look only when the hardest one to move can be moved.",
        },
      ],
    },
    {
      id: "draw-up-front",
      table: { spot: drawInFront },
      tags: {
        level: 2,
        players: ["maniac", "rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "draw-up-front",
          think: "choose",
          concepts: ["check-raise", "semi-bluff"],
          kind: "act",
          prompt:
            "The best heart draw and an overcard, but you're first and three people act behind you. $42 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "If it checks round, a free card. If the maniac bets, you raise, and now his money's in there to win.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "You've got about 44% of it against all three, so it isn't losing. You just face a raise from anyone, first to act.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "Big money from the front with no pair, before anyone's said a word.",
            },
          ],
          explain:
            "The button bets this draw because nobody's behind. From the front, let them start. Either way you end up putting chips in with the same cards, and here you get to see who's serious first.",
        },
      ],
    },
    {
      id: "raise-the-river",
      table: { spot: raiseWithMissedDraw },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "river",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "raise-the-river",
          think: "choose",
          concepts: ["bluff", "multiway"],
          kind: "act",
          prompt:
            "Your diamonds missed. The big blind, who's called and checked all hand, bets $40 into $76. The station's behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Jack-high, a bet in front and a caller behind.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.6,
              verdict: "wrong",
              why: "His bet does look a bit weak. Hers doesn't look like anything, because she hasn't had her turn, and she has a king or a nine more than you'd like.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You can't beat a bluff.",
            },
          ],
          explain:
            "If the station had folded, a raise at a weak-looking bet is at least a conversation. With her there it's a donation in two parts.",
        },
      ],
    },
    {
      id: "wet-and-missed",
      table: { spot: wetGiveUp },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "wet-and-missed",
          think: "choose",
          concepts: ["c-bet", "multiway"],
          kind: "act",
          prompt:
            "You raised king-queen, got three callers, and it's [8s 7s 5c]. Two checks to you.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "This flop belongs to the people who called you.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Eights, sevens, sixes, nines, spades, pocket pairs. Tell me who's folding.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "The same people call, and it's $50 instead of $20.",
            },
          ],
          explain: "Two seconds. You'd check ace-king here too.",
        },
      ],
    },
    {
      id: "bluff-then-river",
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "one-shot",
        title: "You took your shot. Now what?",
        start: {
          table: { spot: twoOfThem },
          question: {
            id: "plan",
            think: "predict",
            concepts: ["bluff"],
            kind: "choice",
            prompt:
              "You're about to bet $12 with nine-eight. If the hijack calls and the big blind folds, what does he have most often?",
            options: [
              {
                id: "pair",
                label: "A seven or a pocket pair",
                verdict: "best",
                why: "Empty hands went away. That's who's left, with a king now and then.",
              },
              {
                id: "ace-high",
                label: "Ace-high, being stubborn",
                verdict: "wrong",
                why: "Sometimes. Most ace-highs do let it go against a bet with someone else still in.",
              },
              {
                id: "king",
                label: "A king, nearly always",
                verdict: "wrong",
                why: "There are only two left, and he checked a flop he'd usually bet.",
              },
            ],
            explain:
              "Know this *before* you bet. The call tells you which of his hands you're facing, and it isn't the folding ones.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls, the big blind folds, and the river's the [5d]. $55 in there, and you're first.",
            table: { spot: bluffCalled },
            question: {
              id: "river",
              think: "choose",
              concepts: ["bluff", "barrel"],
              kind: "act",
              prompt: "Nine-high, one opponent, $278 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "The bluff was aimed at hands with nothing, and those are gone.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "fine",
                  why: "$40 needs 42%. If you've seen him call a turn with ace-high or a club draw and then give up, he's got enough of those. It's a new bluff that needs its own reason, though, and tonight you haven't seen one.",
                },
                {
                  id: "huge",
                  act: "bet",
                  size: 2,
                  verdict: "wrong",
                  why: "$110 to win $55. It has to work two times in three, against a man who's just said he has something.",
                },
              ],
              explain:
                "One shot was the plan. He called with somebody still behind him, so his hand is a bit stronger than a heads-up caller's, and the second barrel starts from further back.",
            },
            shift:
              "On the turn you were betting at a crowd with nothing. Now you're looking at the one person who had something.",
          },
          {
            id: "with-a-king",
            changes: "cards",
            from: "last",
            say: "Exactly the same line. You've got [Kh Qh].",
            table: { spot: kingQueenThere },
            question: {
              id: "with-a-king",
              think: "choose",
              concepts: ["value-bet", "value-target"],
              kind: "act",
              prompt: "$55 in there. He called $12.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "A seven's not going to bet for you.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "$30. Sevens and pocket pairs don't believe you about the king. Let them look.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "fine",
                  why: "More from the stubborn ones, nothing from the rest. Against a station you'd go here straight away.",
                },
              ],
              explain:
                "All the reasons you gave up with nine-high are reasons to bet this. He has a pair, he doesn't think you have it, and he's already called once.",
            },
            shift:
              "He did the same thing, so he has the same sort of hand, with a king less often now that you've got one. You were asking it to fold, and now you're asking it to call.",
          },
        ],
        lesson:
          "Fire once at the empty hands. After that you're playing against whoever wasn't empty.",
      },
    },
    {
      id: "say-the-crowd-bluff",
      table: { spot: twoOfThem },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "say-the-crowd-bluff",
          think: "choose",
          concepts: ["bluff", "multiway"],
          kind: "say",
          prompt:
            "Talk yourself into this bluff properly: who might have it, what folds, who worries you, and what you do if you're called.",
          model:
            "Two kings are out. The hijack was last to act on the flop and didn't bet, so he mostly hasn't got one. The big blind checked the flop to me like everybody does, then checked again. He could be sitting on it, but not often.\n\nMost of what's left has no pair on this board, and there are only two of them to get through. Neither's a station. I bet $12 and I need it to work a bit over one time in four. If anybody calls, I check the river and I've lost $22 on the hand.",
          points: [
            "You said why a king is unlikely, for each of them",
            "You named the hands that fold",
            "You picked out the person least likely to fold",
            "You decided the river before betting the turn",
          ],
          explain: "If you can't fill in all four, that's your answer. It's a check.",
        },
      ],
    },
  ],
};

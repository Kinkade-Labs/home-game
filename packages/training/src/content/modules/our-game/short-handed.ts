import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { BUTTON, CUTOFF } from "../preflop/ranges";

/** Ten past eleven, four left, queen-nine on the button. */
export const queenNine: Spot = {
  id: "our-game.q9-four-handed",
  players: 4,
  hero: "BTN",
  cards: "Qc 9c",
  villains: {
    SB: { type: "nit", notes: "Has been folding since nine and sees no reason to stop." },
    BB: {
      type: "rec",
      notes:
        "Plays a hand, tells you about it, plays the next one. Paid a $45 river with a pair of sevens.",
    },
  },
  line: { pre: "CO fold" },
};
const jackFour = vary(queenNine, { id: "our-game.j4-four-handed", cards: "Jd 4c" });
const jackFourNits = vary(jackFour, {
  id: "our-game.j4-two-nits",
  villains: { BB: { type: "nit", notes: "Folded the big blind five times running." } },
});
const queenNineFull = vary(queenNine, {
  id: "our-game.q9-nine-handed",
  players: 9,
  line: { pre: "UTG fold, UTG1 fold, MP fold, LJ fold, HJ fold, CO fold" },
});

/** The same hand played on, against the rec. */
const queenNineFlop = vary(queenNine, {
  id: "our-game.q9-flop",
  line: {
    pre: "CO fold, BTN raise 8, SB fold, BB call",
    flop: { cards: "Qh 7d 3s", acts: "BB check" },
  },
});
const queenNineRaised = vary(queenNine, {
  id: "our-game.q9-check-raised",
  line: {
    pre: "CO fold, BTN raise 8, SB fold, BB call",
    flop: { cards: "Qh 7d 3s", acts: "BB check, BTN bet 10, BB raise 35" },
  },
});
const queenNineRaisedReg = vary(queenNineRaised, {
  id: "our-game.q9-check-raised-reg",
  villains: { BB: { type: "reg", notes: "Raised two flops tonight. Showed one of them: air." } },
});

/** Two left. */
const headsUp: Spot = {
  id: "our-game.q7-heads-up",
  players: 2,
  hero: "BTN",
  cards: "Qc 7d",
  villains: { BB: { type: "rec" } },
  line: { pre: "" },
};

const kingNineFirst: Spot = {
  id: "our-game.k9-first-of-four",
  players: 4,
  hero: "CO",
  cards: "Kh 9d",
  villains: { BTN: { type: "rec" }, SB: { type: "station" }, BB: { type: "reg" } },
  line: { pre: "" },
};
const jackSixFirst: Spot = {
  id: "our-game.j6-first-of-four",
  players: 4,
  hero: "CO",
  cards: "Js 6h",
  villains: { BTN: { type: "whale" }, SB: { type: "rec" }, BB: { type: "station" } },
  line: { pre: "" },
};
const aceTenCall: Spot = {
  id: "our-game.at-facing-four-handed-open",
  players: 4,
  hero: "BTN",
  cards: "Ad Td",
  villains: {
    CO: { type: "reg", notes: "Has raised first in six times out of eight since we got short." },
    SB: { type: "nit" },
    BB: { type: "rec" },
  },
  line: { pre: "CO raise 8" },
};
const jackNineNit: Spot = {
  id: "our-game.j9-nit-button",
  players: 4,
  hero: "BB",
  cards: "Jh 9d",
  villains: { BTN: { type: "nit", notes: "First raise in forty minutes." } },
  line: { pre: "CO fold, BTN raise 10, SB fold" },
};
/** Top pair, one bad card at a time, against a button who's allowed to be raising light. */
const kingTen: Spot = {
  id: "our-game.kt-four-handed-calls",
  players: 4,
  hero: "BB",
  cards: "Kd Td",
  villains: {
    BTN: {
      type: "reg",
      notes: "Raises most buttons now, and likes a third bet. You've seen it be nothing.",
    },
  },
  line: {
    pre: "CO fold, BTN raise 8, SB fold, BB call",
    flop: { cards: "Ts 6h 2c", acts: "BB check, BTN bet 9, BB call" },
    turn: { card: "Qs", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "4d", acts: "BB check, BTN bet 70" },
  },
};
const kingTenNit = vary(kingTen, {
  id: "our-game.kt-four-handed-calls-nit",
  villains: {
    BTN: { type: "nit", notes: "When they bet a river, people fold and nobody asks why." },
  },
});
const headsUpJackSeven: Spot = {
  id: "our-game.j7-heads-up",
  players: 2,
  hero: "BB",
  cards: "Jd 7h",
  villains: { BTN: { type: "reg", notes: "Raises nearly every button heads-up." } },
  line: {
    pre: "BTN raise 6, BB call",
    flop: { cards: "Ks 7c 4d", acts: "BB check, BTN bet 6" },
  },
};

export const shortHanded: Lesson = {
  id: "our-game.short-handed",
  title: "Four of us left",
  asks: "Half the table's gone home. Why does my normal game feel wrong?",
  summary: "Fewer people behind you, blinds that come round faster, and who hasn't noticed.",
  teaches: ["heads-up"],
  steps: [
    {
      id: "ten-past-eleven",
      title: "Ten past eleven",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "Somebody had a babysitter. Somebody had “an early one”. One person said they were getting a glass of water forty minutes ago and we have to assume the worst.\n\nSo it's four of you. The first seat folds, and you're on the button with [Qc 9c], a hand you've thrown away since dinner.",
        },
        {
          kind: "question",
          question: {
            id: "q9-button",
            think: "choose",
            concepts: ["open-raise", "position", "blinds"],
            kind: "act",
            prompt: "$3 in the middle. The nit has the small blind, the rec has the big one.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "It's a fold with six people waiting to act. Count again: there are two.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "$2 to give the big blind a free look and yourself nothing. You've got the best seat and a decent hand.",
              },
              {
                id: "raise",
                act: "raise",
                to: 8,
                verdict: "best",
                why: "Two people behind, you're last after the flop, and it makes flushes, straights and a pair of queens.",
              },
            ],
            explain:
              "The chair didn't change, and neither did the cards. What changed is how it feels, because you're used to folding and there's an hour of it behind you. Two people still to act is a {open-raise|button raise}, whether five others folded in front of you or are already in bed.",
          },
        },
      ],
    },
    {
      id: "the-meter",
      title: "The meter's running",
      blocks: [
        {
          kind: "text",
          text: "Two things really did change. Here's the first: a round costs $3 in blinds however many of you there are, and now the bill gets split four ways.",
        },
        {
          kind: "compare",
          head: ["Players", "Blinds, per hand", "Fifty hands of folding"],
          rows: [
            ["Nine", "33 cents", "$17"],
            ["Six", "50 cents", "$25"],
            ["Four", "75 cents", "$38"],
            ["Three", "$1", "$50"],
            ["Two", "$1.50", "$75"],
          ],
          note: "At $1/$2, before anyone straddles.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays-most",
            think: "read",
            concepts: ["nit", "blinds"],
            kind: "choice",
            prompt:
              "Four-handed, two hours to go. One friend is waiting for aces. One is playing two hands in five. Who's paying the most to sit there?",
            options: [
              {
                id: "loose",
                label: "The loose one: they're in too many pots",
                verdict: "wrong",
                why: "In a full game, sure. Four-handed, two hands in five is about right.",
              },
              {
                id: "patient",
                label: "The patient one: nobody's making them play",
                verdict: "best",
                why: "Aces come once in 221 hands. At 75 cents a hand, that's $166 of blinds per pair of aces.",
              },
              {
                id: "same",
                label: "Neither: we all pay the same $3 a round",
                verdict: "wrong",
                why: "You all post it. Only some of you are trying to win it back.",
              },
            ],
            explain:
              "Waiting feels free because the chips leave three at a time. In a full game you can sit still for an hour and hardly notice. Four-handed, sitting still is a hobby you're paying for. That doesn't mean play junk. It means the hands that were nearly good enough now are.",
          },
        },
      ],
    },
    {
      id: "count-behind",
      title: "Count people, not chairs",
      blocks: [
        {
          kind: "text",
          text: "The second change: fewer people can wake up with a hand. You've got four opening lists already, named by how many are still to act behind you. Four-handed doesn't need a fifth. You just stop using the front half of the list.",
        },
        {
          kind: "range",
          title: "Four-handed, first in",
          layers: [
            { label: "On the button: two behind", range: BUTTON, tone: "medium" },
            { label: "First to act: three behind", range: CUTOFF, tone: "value" },
          ],
          note: "28% of hands from the first seat, 38% from the button. These are the cutoff and button lists you know from a full table.",
        },
        {
          kind: "question",
          question: {
            id: "which-list",
            think: "choose",
            concepts: ["open-raise", "position"],
            kind: "sort",
            prompt: "How many people can still wake up? Put each seat with its list.",
            buckets: [
              { id: "early", label: "Six or more: 11%" },
              { id: "middle", label: "Four or five: 19%" },
              { id: "cutoff", label: "Three: 28%" },
              { id: "button", label: "Two: 38%" },
            ],
            items: [
              { id: "nine-first", label: "First to act, nine players", in: "early" },
              {
                id: "six-first",
                label: "First to act, six players",
                in: "middle",
                why: "Five behind. It has the scary name and the ordinary list.",
              },
              { id: "four-first", label: "First to act, four players", in: "cutoff" },
              {
                id: "three-button",
                label: "The button, three players",
                in: "button",
                why: "First to act, too. Still only the blinds left.",
              },
              { id: "nine-cutoff", label: "One off the button, nine players", in: "cutoff" },
              { id: "four-button", label: "The button, four players", in: "button" },
            ],
            explain:
              "“Under the gun” sounds dangerous because at a full table it is. Four-handed, the first seat is a cutoff with a bad name.",
          },
        },
      ],
    },
    {
      id: "whose-blinds",
      title: "Whose blinds, though?",
      blocks: [
        {
          kind: "text",
          text: "The list is where you start. Then look left, because with two people behind you the answer is mostly about those two. If you make it $8 to win the $3, and that's all you're after, it has to work a lot.",
        },
        {
          kind: "math",
          title: "Stealing $3 with $8",
          lines: [
            {
              say: "Folds needed, with no other way to win",
              sum: "8 / (8 + 3)",
              is: 73,
              unit: "%",
            },
            { say: "If you make it $6", sum: "6 / (6 + 3)", is: 67, unit: "%" },
          ],
        },
        {
          kind: "compare",
          head: ["Small blind, big blind", "Both fold", "So"],
          rows: [
            ["Nit, nit", "about 76%", "Raise almost anything"],
            ["Reg, reg", "about 52%", "The normal list"],
            ["Nit, rec", "about 50%", "The normal list"],
            ["Rec, rec", "about 38%", "Hands that flop well"],
            ["Station, whale", "about 10%", "Good hands, bigger raise"],
          ],
          note: "Rough, from how these players usually answer a button raise. Watch yours for a few rounds and use what you see.",
        },
        {
          kind: "text",
          text: "Only the first row is a robbery. Everywhere else you're being called about half the time, so the hand has to be good for something *after* the call. Queen-nine suited is. It has 50% against what the rec calls with, and you act last.",
        },
      ],
    },
    {
      id: "and-the-flop",
      title: "Top pair, from this chair",
      table: { spot: queenNineFlop },
      blocks: [
        {
          kind: "text",
          text: "You made it $8, the rec called, and there's a queen. All evening queen-nine on a queen-high board has made you nervous, and fairly: somebody raised from up front, two people called, and one of them had a better queen.\n\nThis is a different pot. You raised the button and only the big blind came, with about half of everything. Queen-eight, queen-five suited, sevens, threes, ace-four. It would be the same pot at a table of nine. You just get to play it a lot more often with four.",
        },
        {
          kind: "question",
          question: {
            id: "q9-streets",
            think: "goal",
            concepts: ["value-bet", "kicker", "rec"],
            kind: "choice",
            prompt:
              "$17 in the middle. How many bets is top pair, nine kicker, good for against them?",
            options: [
              {
                id: "none",
                label: "None. Check, and see whether they bet",
                verdict: "wrong",
                why: "They mostly won't. Recs call. You'd be trapping somebody who was going to pay you.",
              },
              {
                id: "one",
                label: "One, then check it down",
                verdict: "wrong",
                why: "Fine against a nit. This is someone who's calling the turn with a seven.",
              },
              {
                id: "three",
                label: "Two for sure, and a third on a quiet river",
                verdict: "best",
                why: "$10, $25, and about $50 if nothing scary comes. You've seen this one pay a river with a pair of sevens, and that's who the last bet is for.",
              },
            ],
            explain:
              "Count what calls. On the flop it's any pair and some hope, and you're well ahead. On the turn it's still sevens and pocket pairs. The river's the thin one. There are 32 queens with a better kicker than yours and only a handful with a worse one, so if *only* queens call the $50, you're the one paying. It makes money against somebody who pays with a seven. Against a rec you hadn't seen do that, bet twice and turn them over.",
          },
        },
      ],
    },
    {
      id: "not-the-raises",
      title: "The raises didn't get lighter",
      table: { spot: queenNineRaised },
      blocks: [
        {
          kind: "text",
          text: "Now go back to that $10 bet, and this time they raise. “Four-handed, they could have anything.”",
        },
        {
          kind: "question",
          question: {
            id: "q9-raised",
            think: "choose",
            concepts: ["check-raise", "pot-odds", "rec"],
            kind: "act",
            prompt: "$35 from the rec. $25 to call, $62 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need 29% and have about 13%. Better queens, sevens, threes, queen-seven.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd be paying to hear the same news on the turn, for more money.",
              },
              {
                id: "raise",
                act: "raise",
                to: 90,
                verdict: "wrong",
                why: "Everything worse folds and everything better thanks you.",
              },
            ],
            explain:
              "They *call* with anything. They still raise with a hand. Short-handed changes the cards people start with; it doesn't give anybody a new personality. The rec who raised two flops all night, both sets, is the same rec at midnight.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“It's short-handed, so nobody has it”",
          text: "They have it less often before the flop. Once somebody raises you, ask what *this person* raises, same as at nine o'clock.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same button, different everything else",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "button-run",
            title: "The button, four-handed",
            start: {
              table: { spot: queenNine },
              question: {
                id: "start",
                think: "choose",
                concepts: ["open-raise"],
                kind: "act",
                prompt: "Queen-nine of clubs. A nit and a rec in the blinds.",
                options: [
                  { id: "fold", act: "fold", verdict: "wrong", why: "Two people behind. It's in." },
                  {
                    id: "raise",
                    act: "raise",
                    to: 8,
                    verdict: "best",
                    why: "Good enough to be called, and sometimes it isn't.",
                  },
                ],
                explain:
                  "Half the time you win $3 now. The other half you've got position and a hand that plays.",
              },
            },
            twists: [
              {
                id: "jack-four",
                changes: "cards",
                from: "start",
                say: "You look down at [Jd 4c].",
                table: { spot: jackFour },
                question: {
                  id: "jack-four",
                  think: "choose",
                  concepts: ["fold-equity", "break-even"],
                  kind: "act",
                  prompt: "Same seats, same people.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You need 73% folds and you'll get about half. The rest of the time you own a jack-four.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 8,
                      verdict: "wrong",
                      why: "It isn't a disaster, it's a slow leak: about 38% when the rec calls, and hard to play well.",
                    },
                  ],
                  explain:
                    "Position helps a hand that can hit something. Jack-four hits a jack with a four next to it.",
                },
                shift:
                  "The price and the people stayed. What went is the second way to win, so the whole thing rests on folds you won't get from a rec.",
              },
              {
                id: "two-nits",
                changes: "player",
                from: "last",
                say: "Still jack-four. The rec swaps out, and there's a second nit in the big blind.",
                table: { spot: jackFourNits },
                question: {
                  id: "two-nits",
                  think: "choose",
                  concepts: ["fold-equity", "nit", "break-even"],
                  kind: "act",
                  prompt: "Two people who've folded their way through dinner.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "You're giving up pennies. If each of them folds 85% of the time, both fold 72%, and you need 73.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 8,
                      verdict: "best",
                      why: "Five big blinds folded in a row, and the other one's been folding since nine. Their two hands are the ones that matter, and they don't like them.",
                    },
                  ],
                  explain:
                    "It's just about break-even on folds alone, and now and then you flop two pair. An hour of watching can't tell you whether somebody folds 85% or 90%, and that's the whole difference between a small loss and a small win. If one of them calls, you're finished with it unless the flop is very kind.",
                },
                shift:
                  "Your cards went from mattering to not mattering, because of one name. You'd raise this with a bus ticket.",
              },
              {
                id: "nine-handed",
                changes: "players",
                from: "start",
                say: "Queen-nine of clubs again. It's eight o'clock, nine of you, and six people have just folded to your button.",
                table: { spot: queenNineFull },
                question: {
                  id: "nine-handed",
                  think: "choose",
                  concepts: ["open-raise", "position"],
                  kind: "act",
                  prompt: "Same two in the blinds.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "It's a full table, but they've gone. Folded people can't have aces.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 8,
                      verdict: "best",
                      why: "Two behind. Same raise.",
                    },
                  ],
                  explain:
                    "Six folds make it a touch more likely that the blinds have something, since the junk went in the muck. It's too small to change what you do.",
                },
                shift:
                  "Everything looks different and nothing moved. That's the proof that four-handed isn't a special game: you were already playing it, one hand in nine, on the button.",
              },
            ],
            lesson:
              "First how many are behind you, then who they are. The number of empty chairs only matters through those two.",
          },
        },
      ],
    },
    {
      id: "two-of-you",
      title: "And then there were two",
      table: { spot: headsUp },
      blocks: [
        {
          kind: "text",
          text: "It happens. Everyone else is on the sofa, commenting.\n\n{heads-up|Heads-up}, the button posts the *small* blind and acts first before the flop, then last on every street after it. You're in the blinds every hand, so a hand only has to beat one random one. [Qc 7d] is the middle of the deck: it beats a random hand 52% of the time.",
        },
        {
          kind: "question",
          question: {
            id: "q7-heads-up",
            think: "choose",
            concepts: ["heads-up", "open-raise", "position"],
            kind: "act",
            prompt: "You're on the button with $1 in. The rec has $2 in.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "If queen-seven's a fold, so is half your deck, at $1 a time.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "fine",
                why: "Not silly. You're last after the flop either way. It just never wins the $3 right now.",
              },
              {
                id: "raise",
                act: "raise",
                to: 6,
                verdict: "best",
                why: "Sometimes they fold and the $3 is yours. When they don't, you've got the seat.",
              },
            ],
            explain:
              "Raise something like the better two thirds of your hands from the button, and fold the ones with nothing to them. From the big blind you're out of position, so be a bit choosier, but not a lot. And a pair, any pair, is now a hand you can have an opinion with.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "The nicest way to use all this",
          text: "If the game's got short and slow, say “shall we play an orbit and stop?” People who'd planned to leave often stay for an orbit. It's also the only strategy in here that works on babysitters.",
        },
      ],
    },
  ],
  takeaways: [
    "Count who's still to act behind you. Two behind is the button list, whatever the seat's called.",
    "Four-handed the blinds cost 75 cents a hand. Waiting for aces isn't free.",
    "With two people behind who've shown you they fold, you can raise nearly anything. With a rec, raise hands that can take a call.",
    "Button against big blind, top pair is good for a couple of bets. A raise from a quiet player still means what it meant.",
  ],
  drills: [
    {
      id: "first-of-four",
      table: { spot: kingNineFirst },
      tags: { level: 1, players: ["rec", "station", "reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "behind",
          think: "read",
          concepts: ["position", "open-raise"],
          kind: "number",
          prompt: "Four-handed and you're first in. How many people can still have a hand?",
          answer: 3,
          within: 0,
          unit: "",
          explain: "The button and the two blinds. Same as the cutoff at a full table.",
        },
        {
          id: "k9-move",
          think: "choose",
          concepts: ["open-raise", "domination"],
          kind: "act",
          prompt: "King-nine offsuit.",
          hint: "The offsuit kings on the three-behind list stop at king-ten.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Close, and a fold by a hair. A rec with the button and a station in the small blind both like calling, and you'd be out of position to one of them.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "First in with a limp, three people get a cheap look at your nearly-hand.",
            },
            {
              id: "raise",
              act: "raise",
              to: 8,
              verdict: "fine",
              why: "Tighter people behind and this is a raise. With these three you get called more than half the time.",
            },
          ],
          explain:
            "One seat later it's in. This is what the edge of a list looks like: a cent either way, and the people behind you decide it.",
        },
      ],
    },
    {
      id: "jack-six",
      table: { spot: jackSixFirst },
      tags: { level: 1, players: ["whale", "rec", "station"], street: "pre" },
      questions: [
        {
          id: "j6-move",
          think: "choose",
          concepts: ["open-raise"],
          kind: "act",
          prompt: "Jack-six offsuit, first of four. You haven't played a hand in ten minutes.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Short-handed stretched the list to 28%. This isn't in the top half.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "$2 to play jack-six against three people who don't fold.",
            },
            {
              id: "raise",
              act: "raise",
              to: 8,
              verdict: "wrong",
              why: "A steal needs people who can be stolen from. Look at them.",
            },
          ],
          explain:
            "Four-handed, you still fold seven hands in ten from this seat. Boredom isn't on the list.",
        },
      ],
    },
    {
      id: "meter",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "three-handed-cost",
          think: "read",
          concepts: ["blinds"],
          kind: "number",
          prompt:
            "Three of you, $1/$2. You go forty hands without playing one. How much have the blinds taken?",
          hint: "$3 a round, three hands to a round.",
          answer: 40,
          within: 2,
          unit: "$",
          explain:
            "$1 a hand. At nine-handed the same patience would have cost $13. Nobody took it off you, which is why you didn't notice.",
        },
      ],
    },
    {
      id: "paint-three-handed",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "paint",
          think: "choose",
          concepts: ["open-raise", "range"],
          kind: "range",
          prompt:
            "Three-handed. You're on the button, so you're first to act. An ordinary pair of blinds. Paint what you raise.",
          hint: "You've already got this list. What's it called?",
          must: "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 87s, 76s, A7o+, KTo+, QTo+, JTo",
          not: "72o-74o, 82o-85o, 92o-95o, T2o-T6o, J2o-J6o, Q2o-Q5o, 32o, 42o-43o, 52o-53o, 62o-63o, 32s, 42s, 52s, 62s, 72s, 82s-83s, 92s-93s, T2s-T3s",
          explain:
            "It's the button list, about 38%. First to act and two behind: the same thing seen from a different sofa. In the free zone (king-seven offsuit, queen-eight offsuit, nine-six suited) the blinds decide.",
        },
      ],
    },
    {
      id: "steal-price",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "seven",
          think: "predict",
          concepts: ["break-even", "fold-equity"],
          kind: "number",
          prompt:
            "You make it $7 on the button to win the $3 of blinds, with a hand you'd throw away if anyone called. How often do they both have to fold?",
          answer: 70,
          within: 2,
          unit: "%",
          explain:
            "7 ÷ 10. A steal at our sizes needs people who really fold. If your hand can win a few after the call as well, it needs a good deal less.",
        },
        {
          id: "which-blinds",
          think: "predict",
          concepts: ["fold-equity", "nit", "rec"],
          kind: "choice",
          prompt: "Which pair of blinds makes that raise with ten-four offsuit all right?",
          options: [
            {
              id: "two-recs",
              label: "Two recs, both a little behind for the night",
              verdict: "wrong",
              why: "They fold together about 38% of the time, and being behind doesn't make anybody fold.",
            },
            {
              id: "nits",
              label: "A nit, and somebody who's been texting for an hour",
              verdict: "fine",
              why: "Half right. The texter might fold without looking or call without looking. Find out with a better hand.",
            },
            {
              id: "two-nits",
              label: "Two nits who've both let their last three blinds go",
              verdict: "best",
              why: "About three times in four they both pass, which is what you need.",
            },
          ],
          explain:
            "When your cards don't matter, theirs do, and so does what those two people do with bad ones.",
        },
      ],
    },
    {
      id: "ace-ten",
      table: { spot: aceTenCall },
      tags: { level: 2, players: ["reg", "nit", "rec"], street: "pre" },
      questions: [
        {
          id: "at-read",
          think: "read",
          concepts: ["range", "reg"],
          kind: "choice",
          prompt: "First seat, four-handed, a reg makes it $8. What does the raise mean?",
          options: [
            {
              id: "early",
              label: "First to act: a strong hand, as usual",
              verdict: "wrong",
              why: "It's the first seat with only three people behind. Nobody studied who opens that like a full table.",
            },
            {
              id: "cutoff",
              label: "A cutoff raise: pairs, aces, two big cards, suited stuff",
              verdict: "best",
              why: "About a third of their hands, by the notes you've got.",
            },
            {
              id: "anything",
              label: "Nothing at all. They're just being annoying",
              verdict: "wrong",
              why: "Six in eight might be a good run. It's wide, it isn't random.",
            },
          ],
          explain: "Name the seat by who's left, for them as well as for you.",
        },
        {
          id: "at-move",
          think: "choose",
          concepts: ["3-bet", "position"],
          kind: "act",
          prompt: "You've got [Ad Td] on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Against under-the-gun at a full table you'd think about it. You have 56% against this.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You're last and it plays well. The rec will come too, which isn't terrible.",
            },
            {
              id: "raise",
              act: "raise",
              to: 26,
              verdict: "best",
              why: "You're ahead of a wide list, you've got the button, and it gets the blinds out.",
            },
          ],
          explain:
            "The same card, the same $8 and a different number of chairs. If the raise came from the nit in that seat, it goes back to being a call or a fold.",
        },
      ],
    },
    {
      id: "jack-nine",
      table: { spot: jackNineNit },
      tags: { level: 2, players: ["nit"], street: "pre" },
      questions: [
        {
          id: "j9-move",
          think: "choose",
          concepts: ["nit", "pot-odds", "out-of-position"],
          kind: "act",
          prompt: "The nit raises the button to $10. It's $8 to you in the big blind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 38%. You have about 36% if you got to see all five cards, and you won't, from first to act.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“It's only four-handed.” They didn't get that message, look at them.",
            },
            {
              id: "raise",
              act: "raise",
              to: 32,
              verdict: "wrong",
              why: "The first raise in forty minutes isn't the one to push around.",
            },
          ],
          explain:
            "Four chairs doesn't make a nit loose. People who haven't adjusted go in both columns: you take their blinds, and you believe their raises.",
        },
      ],
    },
    {
      id: "king-ten-whole",
      table: { spot: kingTen },
      tags: { level: 3, players: ["reg"], street: "river", position: "out", pot: "single" },
      questions: [
        {
          id: "kt-flop",
          at: { street: "flop", acts: 2 },
          think: "read",
          concepts: ["c-bet", "range"],
          kind: "choice",
          prompt:
            "Top pair in the big blind. The reg bets $9 into $17 on ten-six-deuce. What's in that bet?",
          options: [
            {
              id: "strong",
              label: "Overpairs and better tens, mostly",
              verdict: "wrong",
              why: "Those are in there, and they're about a fifth of it.",
            },
            {
              id: "mostly-air",
              label: "Mostly ace-high, two big cards and nothing much",
              verdict: "best",
              why: "They opened four hands in ten from the button. More than half of those missed this flop.",
            },
            {
              id: "draws",
              label: "Draws. It's a drawy board",
              verdict: "wrong",
              why: "Ten-six-deuce, three suits. There's hardly a draw on it.",
            },
          ],
          explain: "You're well ahead: about 75%. Call, and let the nothing keep talking.",
        },
        {
          id: "kt-turn",
          at: { street: "turn", acts: 2 },
          think: "choose",
          concepts: ["bluff-catcher", "pot-odds", "barrel"],
          kind: "act",
          prompt: "A queen, and $25 into $35.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "The queen helped some of their hands. It also gave king-jack and ace-jack a reason to keep betting.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "29% needed, a bit over half the time you're good.",
            },
            {
              id: "raise",
              act: "raise",
              to: 80,
              verdict: "wrong",
              why: "It chases off the nine-high they'd have bet again.",
            },
          ],
          explain:
            "Second pair, good kicker, one wide range, one frightening card. Nothing to do but wait.",
        },
        {
          id: "kt-river",
          think: "choose",
          concepts: ["bluff-catcher", "hero-call", "pot-odds"],
          kind: "act",
          prompt: "The four of diamonds. $70 into $85.",
          hint: "Count what beats you, then how many misses you need.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Reasonable, and against most people it's right. This one costs $70.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 31%, against somebody who enjoys a third bet. You'll lose more of these than you win, and still come out a little ahead.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "The hands you beat fold and the hands you don't call.",
            },
          ],
          explain:
            "Count it. Big pairs, sets and queen-ten are about 25 combos. Add ace-queen and king-queen and it's around 45. To call $70 you need close to one miss for every two of those, so somewhere from 12 to 20.\n\nAre they there? King-jack and ace-jack alone are 28 combos, and there are spades and nine-eights behind them. So the call works if this reg fires about half of what missed. This one likes to. Plenty of regs are brave for two streets and then remember what $70 is, and against those I'd fold. From a rec, fold and don't think about it: that range hasn't got the misses in it.",
        },
      ],
    },
    {
      id: "king-ten-changes",
      tags: { level: 2, players: ["reg"], street: "river", position: "out", pot: "single" },
      questions: [],
      whatIf: {
        id: "who-barrels",
        title: "The same three bets",
        start: {
          table: { spot: kingTen },
          question: {
            id: "reg-bets",
            think: "choose",
            concepts: ["bluff-catcher"],
            kind: "act",
            prompt: "King-ten, four-handed, $70 on the river from the reg who likes a third bet.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "It's close, and you might have caught them with it this time.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "31% needed, and enough of what missed gets bet here.",
              },
            ],
            explain:
              "A wide start, and somebody who doesn't slow down when it misses. You need both.",
          },
        },
        twists: [
          {
            id: "nit-bets",
            changes: "player",
            from: "start",
            say: "Same cards, same money. It's the nit on the button.",
            table: { spot: kingTenNit },
            question: {
              id: "nit-bets",
              think: "choose",
              concepts: ["nit", "bluff-catcher"],
              kind: "act",
              prompt: "Three bets and $70.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Sets, queen-ten, and people who've been waiting two hours for this.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "Four-handed doesn't get you a bluff from someone who hasn't got one.",
                },
              ],
              explain:
                "There's almost nothing you beat. The price is fine; there's nobody to charge it to.",
            },
            shift:
              "The board, the bet and the empty chairs are the same. The only thing holding your call up was who was betting.",
          },
        ],
        lesson:
          "Short-handed widens what people start with. What they do on the river is still them.",
      },
    },
    {
      id: "a-different-raiser",
      tags: { level: 2, players: ["rec"], street: "flop", position: "in", pot: "single" },
      questions: [],
      whatIf: {
        id: "who-raised",
        title: "Queen-nine gets raised",
        start: {
          table: { spot: queenNineRaised },
          question: {
            id: "rec-raises",
            think: "choose",
            concepts: ["check-raise", "rec"],
            kind: "act",
            prompt: "Four-handed. You bet $10 with top pair, the rec makes it $35.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "They call with worse and raise with better.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "About one time in eight it works out. You need 29%.",
              },
            ],
            explain: "Better queens, sets, queen-seven. Short-handed doesn't thin those out much.",
          },
        },
        twists: [
          {
            id: "reg-raises",
            changes: "player",
            from: "start",
            say: "Same cards and same $35, from a reg who's raised two flops tonight and showed one of them: air.",
            table: { spot: queenNineRaisedReg },
            question: {
              id: "reg-raises",
              think: "choose",
              concepts: ["check-raise", "reg"],
              kind: "act",
              prompt: "$25 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You'd be folding a hand that's about even with this raise, at better than two to one.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Call, stay behind them, and see if they've got the nerve for the turn.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 90,
                  verdict: "wrong",
                  why: "It folds the air you want them to keep betting.",
                },
              ],
              explain:
                "They know you raise a lot of buttons, and they know queen-seven-trey misses most of them. Raising it with nothing is a thing this person does.",
            },
            shift:
              "Your pair and the price are the same. The number of players only mattered to somebody who was thinking about it.",
          },
        ],
        lesson:
          "Some people adjust when the table gets short. Find out which before you pay them off, or fold to them.",
      },
    },
    {
      id: "two-of-us",
      table: { spot: headsUpJackSeven },
      tags: { level: 2, players: ["reg"], street: "flop", position: "out", pot: "single" },
      questions: [
        {
          id: "j7-move",
          think: "choose",
          concepts: ["heads-up", "c-bet"],
          kind: "act",
          prompt: "Heads-up. King-seven-four, you've got a seven, and they bet $6 into $12.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Second pair against someone who raises nearly every button and bets most flops? You're ahead more often than not.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "25% needed, about 56% in hand. See what they do on the turn.",
            },
            {
              id: "raise",
              act: "raise",
              to: 22,
              verdict: "wrong",
              why: "The kings call and the rest folds, when you wanted it the other way round.",
            },
          ],
          explain:
            "At a full table a middling pair with a jack is a shrug. Against one wide range it's a hand. Fold this every time and they'll be buying the drinks with your blinds.",
        },
      ],
    },
    {
      id: "who-adjusted",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "sort-adjusted",
          think: "read",
          concepts: ["read", "leak"],
          kind: "sort",
          prompt: "You've been four-handed for half an hour. Who's changed their game for it?",
          buckets: [
            { id: "adjusted", label: "Changed the right thing" },
            { id: "not", label: "Hasn't noticed" },
            { id: "over", label: "Changed the wrong thing" },
          ],
          items: [
            {
              id: "steady",
              label: "Raises more buttons, still folds to big raises",
              in: "adjusted",
            },
            { id: "folded", label: "Folded twenty hands, says the cards are dead", in: "not" },
            {
              id: "hero",
              label: "Calls river raises now, “because it's short-handed”",
              in: "over",
              why: "Wider before the flop, yes. River raises didn't change.",
            },
            {
              id: "limps",
              label: "Limps the same hands from the first seat as at nine-handed",
              in: "not",
            },
            { id: "blinds", label: "Defends the big blind with a few more hands", in: "adjusted" },
            {
              id: "jam",
              label: "Raises everything, from everywhere, to $20",
              in: "over",
              why: "It works until somebody wakes up, and with $20 going in each time that doesn't take long.",
            },
          ],
          explain:
            "The people in the second pile are where the money is, and the third pile brings it to you. You want to be the first, quietly.",
        },
      ],
    },
  ],
};

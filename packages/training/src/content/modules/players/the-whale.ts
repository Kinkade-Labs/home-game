import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** The whale limps in with most of the deck, so their lead at a ten-high flop has it all in there. */
export const whaleLeads: Spot = {
  id: "players.whale-leads",
  stack: 500,
  hero: "BTN",
  cards: "Ac Tc",
  villains: {
    HJ: {
      type: "whale",
      notes:
        "Third buy-in. In more hands than out. Led a flop with seven-high an hour ago and laughed about it.",
    },
    BB: { type: "reg" },
  },
  line: {
    pre: "HJ call, BTN raise 14, SB fold, BB fold, HJ call",
    flop: { cards: "Th 6d 3s", acts: "HJ bet 16" },
  },
};
const regLeads = vary(whaleLeads, {
  id: "players.reg-leads",
  villains: {
    HJ: {
      type: "reg",
      notes: "First limp of the night. You haven't seen them bet into a raiser before.",
    },
  },
});
const whaleLeadsFives = vary(whaleLeads, { id: "players.whale-leads-queen-four", cards: "Qc 4c" });
export const whaleRiver = vary(whaleLeads, {
  id: "players.whale-river",
  line: {
    flop: { cards: "Th 6d 3s", acts: "HJ bet 16, BTN raise 52, HJ call" },
    turn: { card: "9c", acts: "HJ check, BTN bet 90, HJ call" },
    river: { card: "2h", acts: "HJ check" },
  },
});

const whaleShoves = vary(whaleLeads, {
  id: "players.whale-shoves",
  line: { flop: { cards: "Th 6d 3s", acts: "HJ bet 16, BTN raise 52, HJ allin" } },
});

/** A raise, a whale in the middle, and you with ace-queen. */
export const whaleInTheMiddle: Spot = {
  id: "players.whale-in-the-middle",
  stack: 300,
  hero: "BTN",
  cards: "Ah Qs",
  villains: {
    HJ: { type: "reg", notes: "Raising a lot tonight, and folding when somebody re-raises." },
    CO: { type: "whale", notes: "Has called the last six raises in a row." },
  },
  line: { pre: "HJ raise 10, CO call" },
};
const whaleMiddleSuited = vary(whaleInTheMiddle, {
  id: "players.whale-middle-sixfive",
  cards: "6s 5s",
});

const whaleStab: Spot = {
  id: "players.whale-stab",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: {
    BB: {
      type: "whale",
      notes: "Bets when it goes quiet. Has shown king-ten and has shown nothing.",
    },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Kh 7d 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "Jh", acts: "BB bet 25" },
  },
};
const whaleStabBig = vary(whaleStab, {
  id: "players.whale-stab-big",
  line: { river: { card: "Jh", acts: "BB bet 90" } },
});
const nitStab = vary(whaleStab, {
  id: "players.nit-river-bet",
  villains: { BB: { type: "nit", notes: "Hasn't bet a river tonight." } },
});

const whaleTopPair: Spot = {
  id: "players.whale-top-pair",
  stack: 400,
  hero: "CO",
  cards: "Ac Qd",
  villains: {
    BB: {
      type: "whale",
      notes: "Called $140 on a river with a pair of sixes. Bought the table a round.",
    },
  },
  line: {
    pre: "CO raise 15, BB call",
    flop: { cards: "Qh 9h 4c", acts: "BB check, CO bet 25, BB call" },
    turn: { card: "6s", acts: "BB check, CO bet 70, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
const whaleRaisesTurn = vary(whaleTopPair, {
  id: "players.whale-raises-turn",
  line: { turn: { card: "6s", acts: "BB check, CO bet 70, BB raise 200" }, river: null },
});
const nineEight = vary(whaleTopPair, { id: "players.whale-nine-eight", cards: "9c 8c" });

const yourOwnJunk: Spot = {
  id: "players.your-own-junk",
  hero: "CO",
  cards: "9h 4h",
  villains: { HJ: { type: "whale", notes: "Just won a big one with nine-four." } },
  line: { pre: "UTG fold, HJ call" },
};
const wholeNewSeat: Spot = {
  id: "players.whale-limps",
  hero: "BTN",
  cards: "Kd Jh",
  villains: { HJ: { type: "whale", notes: "Limps, then calls the raise. Any raise." } },
  line: { pre: "UTG fold, HJ call, CO fold" },
};

export const THE_WHALE: Lesson = {
  id: "players.the-whale",
  title: "The one having the most fun",
  asks: "They're in every pot. How do I get my share without ruining it?",
  summary: "Be in there with them, last to act, with a better hand, and bet it big.",
  teaches: ["whale", "isolation"],
  steps: [
    {
      id: "lead",
      title: "Sixteen dollars with ideas",
      table: { spot: whaleLeads },
      blocks: [
        {
          kind: "text",
          text: "Third buy-in, best mood at the table. They limp, you make it $14 with [Ac Tc] to get everybody else out, and they call without looking down. The flop's [Th 6d 3s] and they bet $16 straight at you.\n\nWhat's a $16 bet from somebody who plays most of the deck?",
        },
        {
          kind: "question",
          question: {
            id: "lead-range",
            think: "read",
            concepts: ["whale", "donk-bet", "range"],
            kind: "sort",
            prompt: "All of these are in the whale's hands. Where do you stand against each?",
            buckets: [
              { id: "behind", label: "You're behind" },
              { id: "ahead", label: "You're ahead" },
            ],
            items: [
              { id: "sets", label: "T-T, 6-6, 3-3", hands: "TT, 66, 33", in: "behind" },
              { id: "two-pair", label: "T-6, T-3, 6-3", hands: "T6, T3, 63", in: "behind" },
              {
                id: "tens",
                label: "K-T down to T-7",
                hands: "KT, QT, JT, T9, T8, T7",
                in: "ahead",
              },
              { id: "sixes", label: "A six: K-6, 8-6, 7-6", hands: "K6, 86, 76", in: "ahead" },
              { id: "draws", label: "5-4, 7-5, 9-8, 8-7", hands: "54, 75, 98, 87", in: "ahead" },
            ],
            explain:
              "28 combos beat you, and that's counting every scrap of two pair they could own. More than 140 don't. Against this list ace-ten wins about 70% of the time. Put in some king-high and seven-high, which they've shown you once already, and it's more.\n\nTop pair is a strong hand against somebody who brings six-three to the party.",
          },
        },
        {
          kind: "question",
          question: {
            id: "lead-act",
            think: "choose",
            concepts: ["whale", "value-bet"],
            kind: "act",
            prompt: "$47 in the middle, $16 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "This is the seat, the hand and the person. If you fold here, go home.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It keeps the nonsense betting. It also charges their tens and sixes less than they'd happily pay.",
              },
              {
                id: "raise",
                act: "raise",
                to: 52,
                verdict: "best",
                why: "Any ten calls. Any six calls. Five-four calls. They came to play a big pot; have one with top pair.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$486 to win $47. That's the one bet that might make even them think.",
              },
            ],
            explain:
              "Raise, for the most ordinary reason there is: worse hands pay. They'll call $52 with about the same hands they'd call $35 with.",
          },
        },
      ],
    },
    {
      id: "be-in-there",
      title: "Three things to arrange",
      blocks: [
        {
          kind: "text",
          text: "You don't need to outplay a {whale}. You need to be there. So you arrange three things before the flop, and you'll give something up to get them.\n\n1. **Just the two of you.** Raise their limps. Re-raise when somebody else has opened and the whale has called.\n2. **You act last.** They do most of the talking and you get to listen.\n3. **A better hand than theirs.** This is the easy one.",
        },
        {
          kind: "text",
          text: "How much would you give up? A hand or two of quality. King-jack over a limp is lovely. Ace-nine, queen-jack, fine. Nine-four isn't. They have bad cards and don't mind. You'd have bad cards and mind very much.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "And be good company",
          text: "They're the reason the game's good. Don't sigh when they get there, don't explain the odds, and don't ask why they called. They could be having this much fun somewhere else.",
        },
      ],
    },
    {
      id: "get-them-alone",
      title: "Somebody's in the way",
      table: { spot: whaleInTheMiddle },
      blocks: [
        {
          kind: "text",
          text: "A reg raises to $10 and the whale calls, as they've called the last six. You're on the button with [Ah Qs].\n\nIf you call, there are at least three of you, and one of them is good.",
        },
        {
          kind: "question",
          question: {
            id: "squeeze",
            think: "choose",
            concepts: ["squeeze", "isolation", "whale"],
            kind: "act",
            prompt: "$23 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "The whale's got any two cards and you've got ace-queen on the button.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It's a decent hand in the best seat. You've also let the reg and both blinds stay for the whale.",
              },
              {
                id: "raise",
                act: "raise",
                to: 45,
                verdict: "best",
                why: "The reg folds most of what they opened. The whale either comes along with worse or gives you $23.",
              },
            ],
            explain:
              "The raise is aimed at the reg. You want them out of the way, and you've watched them fold to this. Ace-queen's ahead of what the whale brings by a mile.",
          },
        },
      ],
    },
    {
      id: "keep-going",
      title: "Then keep going",
      table: { spot: whaleRiver },
      blocks: [
        {
          kind: "text",
          text: "Back to ace-ten. They called the $52, you bet $90 at the [9c] and they called that. The river's a deuce and they check. There's $315 out there.\n\nThe usual voice says “it's only one pair and this pot's enormous”. Against most people, that's a good voice.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Tens, nines, sixes, draws that missed, and the odd five-four that got there.",
            },
            { think: "goal", text: "Get called by worse. There's no shortage." },
            {
              think: "predict",
              text: "A ten pays whatever I ask. Nines and sixes pay $100, and most of them pay $200. If they raise, it's real enough.",
            },
            { think: "choose", text: "Bet, and set the price for the tens." },
          ],
        },
        {
          kind: "question",
          question: {
            id: "whale-river",
            think: "choose",
            concepts: ["thin-value", "inelastic", "whale"],
            kind: "size",
            prompt: "$315 in the middle, $344 behind.",
            from: 0.1,
            to: 1,
            bands: [
              {
                upTo: 0.3,
                verdict: "fine",
                why: "They pay it instantly. That's your clue it was too small.",
              },
              {
                upTo: 1,
                verdict: "best",
                why: "Every ten is still here, and enough nines and sixes come along to keep it company.",
              },
            ],
            explain:
              "Count the customers. There are 40 combos of worse tens, and those pay anything. There are about 125 of nines and sixes, happy at $100 and starting to think at $250. Against them, about 85 combos of two pair and better, counting 8-7 and 5-4, which both got there. So $100 gets everybody, and $200 loses a few small pairs and collects double from the rest. Go up from there if you've seen this person pay a really big one.",
          },
        },
      ],
    },
    {
      id: "they-bet-too",
      title: "Where they differ from the station",
      blocks: [
        {
          kind: "text",
          text: "So far that's a station with a drink. What's different is that whales **bet**. They lead out, they stab when it's quiet, they raise a flush draw because it's pretty.\n\nSo you can't fold to every bet the way you do against the caller. And you can't call them all either: the really big ones still lean strong.",
        },
        {
          kind: "compare",
          head: ["They…", "Station", "Whale"],
          rows: [
            ["call", "Any pair, any draw", "Any pair, any draw"],
            ["bet small", "A good hand", "Could be anything: call lighter"],
            ["bet big", "A very good hand", "Mostly good, some weather"],
            ["raise", "Fold one pair", "Two pair and up, plus draws: call with the best pairs"],
            ["check", "Everything else", "Didn't hit, or didn't look"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "whale-or-maniac",
            think: "read",
            concepts: ["whale", "maniac"],
            kind: "choice",
            prompt:
              "Somebody's in nearly every pot. What do you check before you call them a whale?",
            options: [
              {
                id: "money",
                label: "How much they've got in front of them",
                verdict: "wrong",
                why: "It matters for how much you can win. It doesn't tell you how they play.",
              },
              {
                id: "raises",
                label: "How many of those hands they raised",
                verdict: "best",
                why: "If the money goes in by calling, you bet. If it goes in by raising, you let *them* bet.",
              },
              {
                id: "wins",
                label: "How many of those they won",
                verdict: "wrong",
                why: "That's the deck's doing.",
              },
              {
                id: "tight",
                label: "Whether they've had good cards",
                verdict: "wrong",
                why: "Nobody gets good cards for two hours straight.",
              },
            ],
            explain:
              "Fourteen hands played out of twenty and two of them raised: whale. Fourteen played and ten raised: that's somebody else, and nearly the opposite plan.",
          },
        },
      ],
    },
    {
      id: "one-page",
      title: "The whale on one page",
      blocks: [
        {
          kind: "text",
          text: "**How you'd know.** In more hands than out of them. Shows down things nobody can explain. Rebuys without counting what's left.",
        },
        {
          kind: "compare",
          head: ["Street", "What they usually do"],
          rows: [
            ["Before the flop", "Plays most hands. Calls raises, calls re-raises"],
            [
              "Flop",
              "Any piece is a hand, any two near cards are a draw. Leads when the mood strikes",
            ],
            ["Turn", "Carries on with all of it, for any price short of a whole stack"],
            ["River", "Calls with any pair. Stabs at quiet pots with nothing"],
          ],
        },
        {
          kind: "compare",
          head: ["You", "What changes"],
          rows: [
            ["Value bets", "All three streets with top pair, even deep"],
            ["Size", "Big. Ask for what the worst caller will pay"],
            ["Bluffs", "None"],
            ["They bet", "Small: call lighter. Big: respect it"],
            [
              "They raise",
              "Two pair and up, and some fun. Keep your best pairs, unless it's for your whole stack",
            ],
          ],
        },
        {
          kind: "text",
          text: "**How sure?** Fastest read there is: nobody gets good cards for half their hands, an hour running. The thing to check is whether they're calling or raising.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The $16 lead",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "lead",
            title: "Somebody bets into you",
            start: {
              table: { spot: whaleLeads },
              question: {
                id: "start",
                think: "goal",
                concepts: ["whale", "value-bet"],
                kind: "choice",
                prompt:
                  "[Ac Tc] on [Th 6d 3s], the whale leads $16 and you're raising. What are you hoping for?",
                options: [
                  {
                    id: "fold",
                    label: "A fold: take the $47 while you're ahead",
                    verdict: "wrong",
                    why: "You win at least seven times in ten from here. Folds are what you don't want.",
                  },
                  {
                    id: "call",
                    label: "A call from a worse pair",
                    verdict: "best",
                    why: "Tens, sixes, threes, and draws paying too much. That's a long queue.",
                  },
                  {
                    id: "learn",
                    label: "To find out where you stand",
                    verdict: "wrong",
                    why: "They'd call with a six and with a set. You'd have learned nothing for $52.",
                  },
                ],
                explain:
                  "A raise for worse hands to call. Keep that sentence and see what survives.",
              },
            },
            twists: [
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Now it's a {reg} who limped, called your $14, and leads $16.",
                table: { spot: regLeads },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg", "donk-bet"],
                  kind: "act",
                  prompt: "Neither the limp nor the lead is something they normally do.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Odd isn't the same as strong. Sixes and nines do this too.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You're ahead often enough, you've got position, and you'd like to see what they do on a turn before the pot's $135.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 52,
                      verdict: "fine",
                      why: "A decent bet against pairs and draws. If they come back over it you'll hate your life, and with this person that happens.",
                    },
                  ],
                  explain:
                    "They have a reason. You don't know what it is yet: a set, a six that wants to see cheap cards, a draw with nice manners. The list is short and it isn't full of ten-seven.",
                },
                shift:
                  "The whale's lead was wide enough that worse hands were queueing up to pay a raise. The reg's isn't, so you've gone from collecting to finding out.",
              },
              {
                id: "junk",
                changes: "cards",
                from: "start",
                say: "Back to the whale. You talked yourself into raising with [Qc 4c] “because it's them”.",
                table: { spot: whaleLeadsFives },
                question: {
                  id: "junk",
                  think: "choose",
                  concepts: ["whale", "fold-equity"],
                  kind: "act",
                  prompt: "$16 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You've got queen-high. The mistake was $14 ago.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "For what? You'd need to hit a queen and then still not be sure.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 52,
                      verdict: "wrong",
                      why: "Their nothing would fold. Their something calls, and they don't sort those out the way you'd like.",
                    },
                  ],
                  explain:
                    "They could easily have nothing. It doesn't help: jack-high nothing and king-high nothing look the same, and you can't get a pair of sixes to leave.",
                },
                shift:
                  "They're as loose as they were. All your profit against them came from having the better hand, and you didn't bring one.",
              },
              {
                id: "shoves",
                changes: "action",
                from: "start",
                say: "Ace-ten again. You raise to $52, they laugh, and they push in all $486.",
                table: { spot: whaleShoves },
                question: {
                  id: "shoves",
                  think: "choose",
                  concepts: ["whale", "pot-odds"],
                  kind: "act",
                  prompt: "$434 more to call, with $569 out there. You need 43%.",
                  hint: "Which hands do they do this with, and does a worse ten do it?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Mostly two pair and sets, and against just those you win 18%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "If you've seen this person shove one pair, call. Put king-ten, queen-ten and jack-ten in there and you win 49%.",
                    },
                  ],
                  explain:
                    "It all hangs on whether a worse ten shoves. Whales *call* with worse tens all night. Going all in for 243 blinds is a different action, and nobody's seen this one do it. So fold for now, and look hard at the next one they show.",
                },
                shift:
                  "Their $16 could be anything and their $486 mostly can't. Even for the loosest person at the table, the more they put in, the more they tend to have.",
              },
            ],
            lesson:
              "Being loose makes them profitable. It doesn't do the work for you: you still need the seat, the hand, and the nerve to bet it three times.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Nine-four, because it's them",
          text: "Half the table loosens up to play with the whale, and then half the table is playing nine-four against each other. There's one person at the table for whom those cards are fun. Let them have it.",
        },
      ],
    },
  ],
  takeaways: [
    "Get heads-up with them, act last, and bring the better hand.",
    "Bet good hands big, three times. Never mind that it's only one pair.",
    "Unlike the station they bet with nothing too. Call the small stabs lighter, respect the big ones.",
    "Don't play their cards, and don't spoil their evening.",
  ],
  drills: [
    {
      id: "three-streets",
      table: { spot: whaleTopPair },
      tags: {
        level: 1,
        players: ["whale"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["value-bet", "whale"],
          kind: "act",
          at: { street: "turn", acts: 1 },
          prompt:
            "You raised [Ac Qd] and bet [Qh 9h 4c]. The whale called $25, the [6s] came, and they check. $81 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A heart, a ten, a jack: plenty of cards make this worse, and right now every one of those draws would pay.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Everything calls. Everything would have called more, too.",
            },
            {
              id: "most",
              act: "bet",
              size: 0.87,
              verdict: "best",
              why: "Queens, nines, hearts and jack-ten are all still in love. Charge them now, because the draws stop paying on the river.",
            },
          ],
          explain:
            "The best hand, and a person who hates folding with a card to come. This is the last street where their draws put money in.",
        },
        {
          id: "who-calls",
          think: "predict",
          concepts: ["whale", "value-target"],
          kind: "pick",
          prompt:
            "Top pair, top kicker on [Qh 9h 4c 6s 2d]. They've called $25 and $70. Which of these pay a big river bet *and lose*?",
          options: [
            { id: "q7", label: "[Qs 7d]", right: true },
            { id: "t9", label: "[Ts 9d]", right: true },
            {
              id: "a6",
              label: "[Ad 6h]",
              right: true,
              why: "They called $140 with a pair of sixes last time.",
            },
            {
              id: "kh7h",
              label: "[Kh 7h]",
              right: false,
              why: "Missed. Even a whale needs a pair for this. Mostly.",
            },
            {
              id: "94",
              label: "[9s 4s]",
              right: false,
              why: "Oh, it calls. It also beats you, so it isn't why you're betting.",
            },
          ],
          explain: "Queens, nines and even sixes. That's a long list of customers for one pair.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["inelastic", "whale"],
          kind: "act",
          prompt: "$221 in the middle. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You'd be the first person tonight to turn down their money.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called. It would've been called at $200.",
            },
            {
              id: "pot",
              act: "bet",
              size: 0.95,
              verdict: "best",
              why: "The queens and nines are the same at $210 as they are at $70.",
            },
          ],
          explain: "Ahead about five times in six when they call.",
        },
      ],
    },
    {
      id: "nine-eight",
      table: { spot: nineEight },
      tags: {
        level: 2,
        players: ["whale"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "nine-eight",
          think: "choose",
          concepts: ["thin-value", "whale"],
          kind: "act",
          prompt:
            "The same river and the same person, but you have [9c 8c]: second pair. They check. $221.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Worse hands call. Better ones call nearly twice as often.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "They've got every queen in the deck and a lot of nines with a better kicker.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.95,
              verdict: "wrong",
              why: "The person's right and the hand's wrong.",
            },
          ],
          explain:
            "“They call with anything” has a second half: *so what do I have to beat?* When they call here you'd be ahead about one time in three.",
        },
      ],
    },
    {
      id: "raises-turn",
      table: { spot: whaleRaisesTurn },
      tags: {
        level: 3,
        players: ["whale"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "raises-turn",
          think: "choose",
          concepts: ["whale", "check-raise", "pot-odds"],
          kind: "act",
          prompt:
            "This time they raise your $70 turn bet to $200. You have [Ac Qd]. $130 to call, $351 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You'd fold to nearly anyone else and you wouldn't be wrong by much here. But there are hearts, jack-ten and a few queens in this raise.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 27% and it's more like 40% against somebody who raises draws because they're pretty.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Two pair calls and the draws were paying you to stay in anyway.",
            },
          ],
          explain:
            "Two pair and up is still more than half of it, so don't be proud. If they shove a quiet river, it's allowed to be over.",
        },
      ],
    },
    {
      id: "stab",
      tags: {
        level: 2,
        players: ["whale"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "stab",
        title: "Nines, and a river bet",
        start: {
          table: { spot: whaleStab },
          question: {
            id: "small",
            think: "choose",
            concepts: ["bluff-catcher", "whale"],
            kind: "act",
            prompt:
              "You bet the flop, checked the turn, and the whale puts out $25 at a $55 pot. You have [9c 9d].",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You checked the turn, it went quiet, and they like to bet when it's quiet.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 24% and you're good more like 40% of the time.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "Kings and jacks call you and the air goes away.",
              },
            ],
            explain:
              "There are kings and jacks in here. There's also five-three, eight-five, and a pair of fours that feels lucky.",
          },
        },
        twists: [
          {
            id: "big",
            changes: "size",
            from: "start",
            say: "Same everything, but they bet $90 into the $55.",
            table: { spot: whaleStabBig },
            question: {
              id: "big",
              think: "choose",
              concepts: ["bet-sizing-tell", "whale"],
              kind: "act",
              prompt: "$90 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "They bluff, and they bluff small more than big. You need 38% now, with a pair under the king and the jack.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "You'll win some of these. If you've seen them do this with nothing, it's a call.",
                },
                { id: "raise", act: "allin", verdict: "wrong", why: "Please don't." },
              ],
              explain:
                "The big ones lean strong even here. And the price got worse at the same time.",
            },
            shift:
              "Two things moved together: what they're likely to have, and how often you have to be right. Your nines didn't change at all.",
          },
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Back to $25. A {nit} is betting it.",
            table: { spot: nitStab },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "bluff-catcher"],
              kind: "act",
              prompt: "$25 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "They called the flop with a king or something better, and now they've decided to charge you for it.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "It's cheap. It's also a donation.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 1,
                  verdict: "wrong",
                  why: "They'd fold tens. They don't have tens.",
                },
              ],
              explain: "The price is lovely and you beat nothing. Nits don't get bored on rivers.",
            },
            shift:
              "$25 is $25. From one of them it's a mood, from the other it's a king-jack that thought about it.",
          },
        ],
        lesson:
          "“Call lighter against whales” is about their *small, casual* bets. Change the size or the person and nines go back to being nines.",
      },
    },
    {
      id: "limp",
      table: { spot: wholeNewSeat },
      tags: { level: 1, players: ["whale"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "limp",
          think: "choose",
          concepts: ["isolation", "whale"],
          kind: "act",
          prompt: "The whale limps and it's folded to you on the button with [Kd Jh].",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The blinds get in for next to nothing, and it's crowded where you wanted to be alone.",
            },
            {
              id: "small",
              act: "raise",
              to: 6,
              verdict: "fine",
              why: "Better. Big enough for the whale, not quite big enough for the blinds.",
            },
            {
              id: "big",
              act: "raise",
              to: 14,
              verdict: "best",
              why: "They call any raise, so pick a real one. The blinds can't come with rubbish.",
            },
          ],
          explain:
            "In position, against one person, with a hand that makes good top pairs against their bad ones. You'd sign up for this all night.",
        },
      ],
    },
    {
      id: "nine-four",
      table: { spot: yourOwnJunk },
      tags: { level: 1, players: ["whale"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "nine-four",
          think: "choose",
          concepts: ["whale", "limp"],
          kind: "act",
          prompt:
            "The whale just won $150 with nine-four. Next hand they limp and you look down at [9h 4h].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They limp with better than this. That's quite a thing to say.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's $2, and then it's a pair of nines and $40.",
            },
            {
              id: "raise",
              act: "raise",
              to: 14,
              verdict: "wrong",
              why: "Isolating needs a hand. You'd be alone with somebody who won't fold and you've got nine-high.",
            },
          ],
          explain: "Their cards are bad on average. Yours are bad for certain.",
        },
      ],
    },
    {
      id: "six-five",
      table: { spot: whaleMiddleSuited },
      tags: { level: 3, players: ["whale", "reg"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "six-five",
          think: "choose",
          concepts: ["squeeze", "implied-odds", "whale"],
          kind: "act",
          prompt: "The reg raises to $10, the whale calls, and you're on the button with [6s 5s].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Nobody loses much by folding six-high.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Deep, in position, and when you make a flush somebody at this table's going to pay you off.",
            },
            {
              id: "raise",
              act: "raise",
              to: 45,
              verdict: "wrong",
              why: "You raise to get heads-up when you've got the better hand. The whale's calls beat six-high, and you can't bluff them later.",
            },
          ],
          explain:
            "Ace-queen wants the whale alone. Six-five wants the whale *there*, cheaply, with a stack. Same person, and your cards decide what you want from them.",
        },
      ],
    },
    {
      id: "who-out",
      tags: { level: 2, players: ["whale"] },
      questions: [
        {
          id: "who-out",
          think: "goal",
          concepts: ["isolation", "multiway"],
          kind: "choice",
          prompt:
            "The whale limps, a station limps, and you've got ace-king on the button. A reg's in the big blind. Whose fold do you want most?",
          options: [
            {
              id: "whale",
              label: "The whale: they're unpredictable",
              verdict: "wrong",
              why: "They're the most profitable opponent you'll have all night, and ace-king's sitting on top of them.",
            },
            {
              id: "station",
              label: "The station: they won't fold later",
              verdict: "wrong",
              why: "You've got ace-king. You don't want them to fold later.",
            },
            {
              id: "reg",
              label: "The reg: they're the one who'd play well",
              verdict: "best",
              why: "Raise big enough that they need a real hand.",
            },
            {
              id: "all",
              label: "Everyone: take the $7 and run",
              verdict: "wrong",
              why: "Not a tragedy. But you were dealt ace-king with two customers in the shop.",
            },
          ],
          explain:
            "Two people who pay too much, and one who doesn't. A raise to $18 or $20 gets rid of the right one.",
        },
      ],
    },
  ],
};

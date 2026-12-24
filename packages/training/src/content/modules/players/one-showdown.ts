import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** The river you shoved. They call with a set of nines: a finished hand, so it's told in words. */
export const shoved: Spot = {
  id: "players.shoved-into-nines",
  stack: 300,
  hero: "BTN",
  cards: "8d 7d",
  villains: { BB: { type: "rec", notes: "Nothing yet. You've played with them for an hour." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 2c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "4h", acts: "BB check, BTN bet 60, BB call" },
    river: { card: "3d", acts: "BB check" },
  },
};

const SHOWED_NINES =
  "An hour ago: just called with a set of nines on a jack-high board with a flush draw, twice, then showed it.";

/** An orbit later: same person, quiet turn, you have a hand. */
export const quietTurn: Spot = {
  id: "players.trapper-quiet-turn",
  stack: 300,
  hero: "BTN",
  cards: "6c 5c",
  villains: { BB: { type: "rec", notes: SHOWED_NINES } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh Th 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

/** The same person raises this time. The other side of what they showed. */
export const trapperRaises: Spot = {
  id: "players.trapper-raises",
  stack: 300,
  hero: "BTN",
  cards: "Kd Jd",
  villains: { BB: { type: "rec", notes: SHOWED_NINES } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 2c", acts: "BB check, BTN bet 10, BB raise 30" },
  },
};
const raisesMonsters = vary(trapperRaises, {
  id: "players.monster-raiser",
  villains: {
    BB: {
      notes:
        "Raised two flops tonight. Showed a set both times. Just called with top pair and with a flush draw.",
    },
  },
});
const trapperBetsAgain = vary(trapperRaises, {
  id: "players.trapper-bets-again",
  line: {
    flop: { cards: "Js 9s 2c", acts: "BB check, BTN bet 10, BB raise 30, BTN call" },
    turn: { card: "4h", acts: "BB bet 50" },
  },
});
const trapperNutTurn = vary(trapperBetsAgain, {
  id: "players.trapper-spade-turn",
  line: { turn: { card: "4s", acts: "BB bet 50" } },
});

const limpRaiser: Spot = {
  id: "players.limp-raiser-opens",
  stack: 300,
  hero: "BTN",
  cards: "Ac Qc",
  villains: {
    UTG: {
      type: "rec",
      notes: "Twice tonight: limped up front, got raised, re-raised, showed aces and then kings.",
    },
  },
  line: { pre: "UTG raise 12, HJ fold, CO fold" },
};

const coldFourBet: Spot = {
  id: "players.cold-four-bet",
  stack: 300,
  hero: "BTN",
  cards: "Qh Qd",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Earlier: a raise, a re-raise, and they just called both from the blind. Showed jacks.",
    },
    CO: { type: "rec" },
  },
  line: { pre: "CO raise 10, BTN raise 35, SB fold, BB raise 110, CO fold" },
};

const bigWithSets: Spot = {
  id: "players.small-into-four",
  stack: 250,
  hero: "BTN",
  cards: "8h 7h",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Four ways last hour they bet $35 into $41 on the flop, kept betting, and showed top set.",
    },
    BB: { type: "station" },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB call",
    flop: { cards: "Ad 9h 6s", acts: "BB check, CO bet 7" },
  },
};

const paidBluff: Spot = {
  id: "players.paid-to-see",
  stack: 300,
  hero: "BB",
  cards: "As Td",
  villains: {
    BTN: {
      type: "rec",
      notes:
        "You've called them down twice tonight. Flop, turn and river bets both times, and both times a flush draw that missed.",
    },
  },
  line: {
    pre: "BTN raise 10, SB fold, BB call",
    flop: { cards: "Kh Tc 5h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "3s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "8d", acts: "BB check, BTN bet 80" },
  },
};
const shownForFree = vary(paidBluff, {
  id: "players.shown-for-free",
  villains: {
    BTN: {
      notes:
        "Twice tonight they bet the flop, the turn and the river, everyone folded, and they turned over a missed flush draw for the whole table to enjoy.",
    },
  },
});
const paidBluffHeart = vary(paidBluff, {
  id: "players.paid-heart-river",
  line: { river: { card: "8h", acts: "BB check, BTN bet 80" } },
});

const checkedSet: Spot = {
  id: "players.checked-a-set",
  stack: 300,
  hero: "BB",
  cards: "Th 9h",
  villains: {
    BTN: {
      type: "rec",
      notes: "Raised from the button, checked back a wet flop, and it was a set of nines.",
    },
  },
  line: {
    pre: "BTN raise 10, SB fold, BB call",
    flop: { cards: "Qh 8h 3d", acts: "BB check, BTN bet 12" },
  },
};

export const ONE_SHOWDOWN: Lesson = {
  id: "players.one-showdown",
  title: "Then turn it round",
  asks: "They just showed me a hand. What do I know now?",
  summary: "One hand turned over tells you two things. Most people pick up the first.",
  teaches: ["showdown", "line", "slowplay"],
  steps: [
    {
      id: "expensive",
      title: "An expensive piece of information",
      table: { spot: shoved },
      blocks: [
        {
          kind: "text",
          text: "Eight-seven, and it never got there. But people usually raise their sets and two pairs on a flop with this many draws, and this person just called twice. So you figured one pair, shoved $220, and waited for the sigh.\n\nThey called before your chips had settled. [9h 9d]. A set of nines, the whole way.",
        },
        {
          kind: "question",
          question: {
            id: "what-now",
            think: "read",
            concepts: ["showdown", "slowplay", "read"],
            kind: "choice",
            prompt: "Never mind the money for a second. What did you just learn?",
            options: [
              {
                id: "always",
                label: "They slowplay everything",
                verdict: "wrong",
                why: "You saw one. Next time it's a set they might raise. You know it's *possible*, which an hour ago you'd ruled out.",
              },
              {
                id: "can",
                label: "They can just call with a set, even on a wet board",
                verdict: "best",
                why: "What they did, where, and with what. Exactly the size of what you saw.",
              },
              {
                id: "unlucky",
                label: "Nothing: they happened to have it this time",
                verdict: "wrong",
                why: "“They had it” is about this pot. *How they played it* is about every pot from here on.",
              },
              {
                id: "no-bluff",
                label: "Bluffing big pots is a mistake",
                verdict: "wrong",
                why: "Maybe this one was. Whether a rec folds a jack for $220 is a fair question, and it's a different question. They didn't have a jack.",
              },
            ],
            explain:
              "One {showdown} tells you **which hands** go into an action. It doesn't tell you how often. Keep it that size and it's completely reliable.",
          },
        },
      ],
    },
    {
      id: "step-one",
      title: "Step one: this, with that",
      table: { spot: quietTurn },
      blocks: [
        {
          kind: "text",
          text: "An orbit later, same person, similar flop. They call $12 and the turn is a deuce.\n\nAgainst most people you'd now say: sets and two pair would have raised that flop, so this is pairs and draws, and a huge bet gets rid of a lot of it. Against this one you can't start that sentence. The top never left.",
        },
        {
          kind: "spectrum",
          title: "What's behind the call",
          rows: [
            {
              label: "Most recs",
              parts: [
                { label: "Sets, two pair", share: 2, tone: "value", does: "Mostly raised already" },
                { label: "Queens", share: 14, tone: "medium" },
                { label: "Smaller pairs", share: 44, tone: "accent" },
                { label: "Draws and hopes", share: 40, tone: "draw" },
              ],
            },
            {
              label: "This one",
              parts: [
                {
                  label: "Sets, two pair",
                  share: 5,
                  tone: "value",
                  does: "Still here, and they look the same",
                },
                { label: "Queens", share: 14, tone: "medium" },
                { label: "Smaller pairs", share: 42, tone: "accent" },
                { label: "Draws and hopes", share: 39, tone: "draw" },
              ],
            },
          ],
          note: "Rough shares. It's a few hands' difference, and those few hands are the ones that call the shove.",
        },
        {
          kind: "text",
          text: "Look how little moved. Most of their calls are still ordinary, so go on betting your good hands. The change is for the really big bets: they only make sense when nobody can have the top.",
        },
        {
          kind: "question",
          question: {
            id: "big-turn-bluff",
            think: "choose",
            concepts: ["slowplay", "overbet", "bluff"],
            kind: "act",
            prompt:
              "You have [6c 5c]: six-high, and a three would give you a straight. $45 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You've got four cards to hope for, and the plan that needs them to be weak just lost its evidence.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "Queens, tens and draws all call this one. It buys you a bigger pot with six-high.",
              },
              {
                id: "huge",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "The start of the same $220 as last time. Queens don't love it, sure. The sets do, and now you know they can be in there.",
              },
            ],
            explain:
              "The case for the big bet was one sentence: “with a set they'd have raised”. It was never a great case against a rec, who hangs on to queens as well. Now they've shown you the sentence isn't true for them either.",
          },
        },
      ],
    },
    {
      id: "step-two",
      title: "Step two: so what's the opposite?",
      table: { spot: trapperRaises },
      blocks: [
        {
          kind: "text",
          text: "Here's the half people leave on the table.\n\nSame board as the painful one, twenty minutes on. You've got [Kd Jd], you bet $10, and this time they **raise**. The usual feeling is “uh-oh, a set”. But you know where this person puts a set. You watched them. At least once, it went in the call.\n\nSo there's less of it left for the raise.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-raise",
            think: "read",
            concepts: ["range", "combo", "slowplay"],
            kind: "sort",
            prompt:
              "After what they showed you, which of these got *less* likely when they raised?",
            buckets: [
              { id: "less", label: "Less likely now" },
              { id: "same", label: "Still in there" },
            ],
            items: [
              { id: "sets", label: "9-9 and 2-2", hands: "99, 22", in: "less" },
              {
                id: "two-pair",
                label: "J-9",
                hands: "J9",
                in: "less",
                why: "A small stretch from the nines, and a fair one: another big hand on the same board. If you put it in the other pile, keep an eye on it.",
              },
              { id: "top-pair", label: "A-J and Q-J", hands: "AJ, QJ", in: "same" },
              { id: "straight-draws", label: "Q-T and T-8", hands: "QT, T8", in: "same" },
              {
                id: "spades",
                label: "Spade draws like [As 6s] and [Ks 5s]",
                hands: "As6s, As5s, As4s, As3s, Ks5s, 7s6s",
                in: "same",
              },
            ],
            explain:
              "Twelve combos went pale. What's left is one pair and draws: about fifty combos of people asking you to please go away.\n\nPale, though. Sometimes they'll raise a set. You're saying “fewer than usual”, and that's plenty.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Two for one",
          text: "First: *they do this with that.* Then: *so what does it mean when they do the other thing?* If their sets call, their raises are short of sets.",
        },
      ],
    },
    {
      id: "use-it",
      title: "Now use it",
      table: { spot: trapperRaises },
      blocks: [
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "One pair, straight draws, flush draws. Not many monsters, because the monsters call.",
            },
            { think: "goal", text: "Keep the draws and the worse jacks putting money in." },
            {
              think: "predict",
              text: "If I raise back, the draws that are strong go with it and the queen-jacks leave. If I call, most of it bets again or checks the turn.",
            },
            { think: "choose", text: "Call $20, and don't panic on a quiet turn." },
          ],
        },
        {
          kind: "question",
          question: {
            id: "kj-act",
            think: "choose",
            concepts: ["line", "slowplay"],
            kind: "act",
            prompt: "$20 more to call, $61 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Against a person who raises only their monsters, yes. You've seen this person's monsters, and they were very quiet.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Top pair is a bit better than even against this raise and you need 25%. And you act last on the turn.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "You'd fold the worse jacks and play a big pot against ace-jack and the best draws. You were getting on fine.",
              },
            ],
            explain:
              "Against the hands you left in that raise, king-jack wins about 57% of the time. Put all twelve big ones back and it's about 49%. You'd call either way. The difference shows up on the turn, when they bet again and you don't have to guess what a set would do.",
          },
        },
      ],
    },
    {
      id: "fact-or-advert",
      title: "Why am I seeing this?",
      blocks: [
        {
          kind: "text",
          text: "Not every hand you see is worth the same. Ask how it came to be face up.\n\nIf somebody **paid** to see it, it's a fact. They didn't choose to show you. That's what they had.\n\nIf everyone folded and they turned it over anyway, that's an **advert**. It's a real hand, and they can clearly do it. But they picked it. You don't see the ones they slid face down into the muck, and you can only guess why you got to see this one.",
        },
        {
          kind: "question",
          question: {
            id: "fact-or-advert",
            think: "read",
            concepts: ["showdown", "read"],
            kind: "sort",
            prompt: "Fact or advert?",
            buckets: [
              { id: "fact", label: "Fact" },
              { id: "advert", label: "Advert" },
            ],
            items: [
              { id: "called-bluff", label: "Called on the river, shows jack-high", in: "fact" },
              {
                id: "flip",
                label: "Everyone folds, they flip over seven-deuce",
                in: "advert",
                why: "The next time they bet big, they'd like a customer.",
              },
              { id: "side-pot", label: "Loses a side pot, has to turn over top pair", in: "fact" },
              {
                id: "tells-you",
                label: "“I had the flush, I promise”",
                in: "advert",
                why: "Could be true. You didn't see it.",
              },
              {
                id: "kind-fold",
                label: "Shows you a big fold, face up, shaking their head",
                in: "advert",
                why: "They want credit for it. The fold itself did happen, so keep the hand and the bet size, and ignore the sermon.",
              },
            ],
            explain:
              "Both kinds prove they *can* do it. Neither tells you how often. The free one is worth less, because they chose which hand you'd see.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Change what you saw",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "kj",
            title: "K-J gets raised",
            start: {
              table: { spot: trapperRaises },
              question: {
                id: "start",
                think: "predict",
                concepts: ["slowplay", "range"],
                kind: "choice",
                prompt:
                  "You've called the $20 with king-jack. Say the turn's a blank. What's the most useful thing to expect?",
                options: [
                  {
                    id: "over",
                    label: "They check and fold: the raise was a one-off",
                    verdict: "wrong",
                    why: "Some of the draws do give up. Ace-jack and queen-jack haven't gone anywhere.",
                  },
                  {
                    id: "again",
                    label: "Another bet, from the same jacks and draws",
                    verdict: "best",
                    why: "They liked their hand a card ago and nothing's happened to it. If you've planned for it, it won't feel like a set.",
                  },
                  {
                    id: "set",
                    label: "If they bet again, it's a set after all",
                    verdict: "wrong",
                    why: "A second bet does make them stronger. But ace-jack and the draws bet again too, and there are a lot more of those.",
                  },
                ],
                explain:
                  "Decide it now, while it's $20. A second bet is an ordinary thing for this range to do, though not all of it will. We'll come back to that.",
              },
            },
            twists: [
              {
                id: "monsters",
                changes: "player",
                from: "start",
                say: "Same cards, same raise. But what you've seen from this person is two flop raises, both sets. With top pair and with a flush draw they just called.",
                table: { spot: raisesMonsters },
                question: {
                  id: "monsters",
                  think: "choose",
                  concepts: ["line", "read"],
                  kind: "act",
                  prompt: "$20 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You've seen both halves: monsters raise, jacks and draws call. King-jack beats nothing they've shown you raising.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Cheap now. There's a turn and a river to pay for as well, and you aren't ahead on either.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "They'll be delighted. They were hoping for this.",
                    },
                  ],
                  explain:
                    "Against sets and jack-nine, king-jack wins less than one time in ten. Two showdowns did that. The board and your cards had no part in it.",
                },
                shift:
                  "Which action carries the monsters swapped sides. Everything after that followed: fold where you called.",
              },
              {
                id: "bets-again",
                changes: "action",
                next: true,
                from: "start",
                say: "Back to the first person, the one who trapped. You call. The turn is the [4h] and they bet $50 into $81.",
                table: { spot: trapperBetsAgain },
                question: {
                  id: "bets-again",
                  think: "choose",
                  concepts: ["line", "slowplay"],
                  kind: "act",
                  prompt: "$50 to call, and the four didn't help anybody.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Something did change: they bet again, and queen-jack mostly wouldn't. If you think only ace-jack, flush draws and the real hands fire here, you win about a quarter and this is right.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Leave in every ace-jack, the flush draws, half the straight draws and a few queen-jacks, and you win about half. You need 28%.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.75,
                      verdict: "wrong",
                      why: "Ace-jack goes nowhere and the draws have a price they'll pay. A call keeps the worse hands betting.",
                    },
                  ],
                  explain:
                    "A second bet is stronger than one, so go through the raise again and ask who keeps firing. Ace-jack does. Queen-jack probably stops. The call rests on the straight draws, so if you've seen this person raise a draw and then check it, fold. A third big one on a quiet river and you're thinking about ace-jack for real.",
                },
                shift:
                  "Their range got better on one more bet, as everyone's does. There are still fewer sets than usual.",
              },
              {
                id: "spade",
                changes: "board",
                from: "last",
                say: "Same bet, but the turn is the [4s].",
                table: { spot: trapperNutTurn },
                question: {
                  id: "spade",
                  think: "choose",
                  concepts: ["scare-card", "flush-draw"],
                  kind: "act",
                  prompt: "Three spades out there. $50 to call. You have [Kd Jd].",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Draws were a big part of the raise. The biggest kind just arrived and it's betting.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "The price is just about there, because ten-eight and queen-ten may still carry on. But the river costs more, and you won't know what to do.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.75,
                      verdict: "wrong",
                      why: "Flushes don't fold and jacks don't call.",
                    },
                  ],
                  explain:
                    "What they showed you was about sets. It has nothing to say about flushes, and flush draws were in the raise from the start.",
                },
                shift:
                  "The read didn't break. It was about one part of their range and this card is about another.",
              },
            ],
            lesson:
              "Same raise, two people, two answers, and in each case one or two hands you'd seen did all the work. The turn cards then did theirs. Keep the two apart.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Stopping at “good to know”",
          text: "Most people see the nines and think “tricky player”. That's a feeling. “Sets call, so raises are lighter” is something you can use on the very next hand.\n\nOne hand can also tell you about the street *after* the one you're on: if you've seen somebody bet twice and quit, calling the turn gets cheaper. That's a lesson of its own in Hard Spots, “One showdown, two streets”.",
        },
      ],
    },
  ],
  takeaways: [
    "One hand shown gives you two reads: what this action means, and what the opposite one means.",
    "It tells you which hands. It doesn't tell you how often.",
    "Paid to see it: a fact. Shown for free: an advert.",
  ],
  drills: [
    {
      id: "limp-raiser",
      table: { spot: limpRaiser },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "opposite",
          think: "read",
          concepts: ["line", "range"],
          kind: "choice",
          prompt:
            "This time they raise first in, to $12. What's different about this raise compared with most people's?",
          options: [
            {
              id: "stronger",
              label: "It's stronger: they only put money in with monsters",
              verdict: "wrong",
              why: "They put their monsters in by limping. You've seen it twice.",
            },
            {
              id: "short",
              label: "It's light on aces and kings: those have been limping",
              verdict: "best",
              why: "The two hands you'd worry about have been going somewhere else.",
            },
            {
              id: "same",
              label: "Nothing: they'll raise whatever they feel like",
              verdict: "wrong",
              why: "They might. But you've got two hands of evidence and it points somewhere.",
            },
          ],
          explain:
            "Everyone at the table noticed the limp-re-raise means aces. Hardly anyone notices what that does to the *raise*.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["3-bet", "value-bet"],
          kind: "act",
          prompt: "You're on the button with [Ac Qc].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "This hand was playable before you knew anything.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Good hand, good seat. You're letting a softer raise off lightly.",
            },
            {
              id: "raise",
              act: "raise",
              to: 40,
              verdict: "best",
              why: "Ace-jack, king-queen and the middle pairs come along, and the two hands that would wreck you are rarer than usual.",
            },
          ],
          explain:
            "If they turn round and make it $110, let it go and update your note: apparently aces do sometimes raise.",
        },
      ],
    },
    {
      id: "cold-four-bet",
      table: { spot: coldFourBet },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "whats-left",
          think: "read",
          concepts: ["4-bet", "range"],
          kind: "choice",
          prompt:
            "Last time there was a raise and a re-raise, they just called with jacks. Now they make it $110 over your $35. What's left for them to have?",
          options: [
            {
              id: "jacks-again",
              label: "Jacks or tens again, played harder",
              verdict: "wrong",
              why: "They've shown you where jacks go in this exact spot.",
            },
            {
              id: "top",
              label: "Kings, aces, and now and then ace-king",
              verdict: "best",
              why: "If jacks call, then queens and ace-queen probably do too. The raise is whatever was too good for that.",
            },
            {
              id: "bluffs",
              label: "A bluff: they know you re-raise light on the button",
              verdict: "wrong",
              why: "This is a person who called two raises with jacks. They aren't running a play.",
            },
          ],
          explain:
            "The jacks looked like a weak play. They were a very good present: they told you what the raise means before it happened.",
        },
        {
          id: "queens",
          think: "choose",
          concepts: ["4-bet", "overpair"],
          kind: "act",
          prompt: "Queens. $75 more to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Against kings and aces you win about 18%. Add a quarter of the ace-kings and it's 28%. The call needs 32%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "To spike a queen one time in eight, for $75, with $190 more to win. And on every nine-high flop you'll be sick.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Ace-king might fold. The rest are already counting it.",
            },
          ],
          explain:
            "It's the third best hand in poker and it's a fold, because of a pair of jacks you saw an hour ago. What would change it is ace-king: if you'd seen them do this with ace-king every time, queens would be a call.",
        },
      ],
    },
    {
      id: "size-turned-round",
      table: { spot: bigWithSets },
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
          id: "size-turned-round",
          think: "read",
          concepts: ["bet-sizing-tell", "line"],
          kind: "choice",
          prompt:
            "Three ways, $31 in the middle, ace on board. They bet $7. What does it probably mean from this person?",
          options: [
            {
              id: "trap",
              label: "A trap: a set betting small to keep everyone in",
              verdict: "wrong",
              why: "Can't rule it out. But the set you saw bet nearly the pot into three people.",
            },
            {
              id: "medium",
              label: "Something they like less than a set: a weak ace, a pair, not much",
              verdict: "best",
              why: "When big hands go in the big bet, the small bet is short of them.",
            },
            {
              id: "no-idea",
              label: "Nothing: you've only seen the one hand",
              verdict: "wrong",
              why: "One hand can't tell you how often. It can tell you where that hand goes.",
            },
          ],
          explain:
            "People lean one way. Someone who bets big with big hands seldom has enough big hands left over to bet small with as well. So call or even raise this a bit more freely, and go quietly when the $30 comes out.",
        },
      ],
    },
    {
      id: "checked-a-set",
      table: { spot: checkedSet },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "bet-means",
          think: "read",
          concepts: ["line", "slowplay"],
          kind: "choice",
          prompt:
            "You've seen this person keep quiet with a set on a flop like this. This time they bet $12. Compared with other people's bets here, this one has…",
          options: [
            {
              id: "more",
              label: "More monsters: now they've decided to play it fast",
              verdict: "wrong",
              why: "You'd be inventing a second style to explain away the first.",
            },
            {
              id: "fewer",
              label: "Fewer monsters: some of those would have checked",
              verdict: "best",
              why: "Some of the sets left through the other door.",
            },
            {
              id: "no-diff",
              label: "About the same: it was only one hand",
              verdict: "wrong",
              why: "It isn't a huge shift. It does have a direction, and you know which.",
            },
          ],
          explain:
            "It's a lean. Three sets of eights and three of threes aren't many combos either way. What it buys you is a little less fear when you'd like to raise.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["combo-draw", "check-raise", "semi-bluff"],
          kind: "act",
          prompt: "You have [Th 9h] on [Qh 8h 3d]: nine hearts, three more jacks, and $12 to call.",
          hint: "Which hands of theirs would hate a raise?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're close to even money with queens.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Comfortable, and it'll do. You only win when you hit, though.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.9,
              verdict: "best",
              why: "Ace-high and small pairs go now, queens pay to watch you draw, and the hands that would punish you are rarer than usual.",
            },
          ],
          explain:
            "A draw this good can raise against most people. Knowing they sometimes check their sets makes it a little better again. If they come back over the top anyway, believe them.",
        },
      ],
    },
    {
      id: "how-much-does-it-say",
      tags: { level: 1 },
      questions: [
        {
          id: "how-much-does-it-say",
          think: "read",
          concepts: ["showdown", "read"],
          kind: "choice",
          prompt:
            "They check-raised a flop, you called, and at the end they showed [As 4s]: a flush draw that got there. What's the fair note?",
          options: [
            {
              id: "often",
              label: "“Check-raises draws a lot”",
              verdict: "wrong",
              why: "A lot? You saw one. They might do it once a month.",
            },
            {
              id: "can",
              label: "“Can check-raise a draw on the flop”",
              verdict: "best",
              why: "It puts the hand in the raise, which is all you know.",
            },
            {
              id: "aggressive",
              label: "“Aggressive”",
              verdict: "wrong",
              why: "At what, and where? You'll be calling their river bets with this note by midnight.",
            },
            {
              id: "lucky",
              label: "“Lucky”",
              verdict: "wrong",
              why: "Nine outs, two cards. It happens a third of the time.",
            },
          ],
          explain:
            "And then turn it round: if draws raise, their flop *calls* have fewer draws in them, so a turn that completes the flush is less scary after a call.",
        },
      ],
    },
    {
      id: "turn-it-round",
      tags: { level: 2 },
      questions: [
        {
          id: "turn-it-round",
          think: "read",
          concepts: ["line", "showdown"],
          kind: "sort",
          prompt:
            "Each of these is something you saw. Sort the second step: does it make the *other* action stronger or weaker?",
          buckets: [
            { id: "weaker", label: "The other action is weaker" },
            { id: "stronger", label: "The other action is stronger" },
          ],
          items: [
            {
              id: "check-tptk",
              label: "Checked back top pair on the river. So their river **bet** is…",
              in: "stronger",
              why: "Top pair isn't in it. Better hands and the odd bluff are.",
            },
            {
              id: "limp-aces",
              label: "Limped aces up front. So their **raise** from up front is…",
              in: "weaker",
            },
            {
              id: "raise-draw",
              label:
                "Raised a flush draw on the flop. So their flop **call** has more made hands and is…",
              in: "stronger",
            },
            {
              id: "flat-set",
              label: "Just called with a set on the flop. So their flop **raise** is…",
              in: "weaker",
            },
            {
              id: "calls-two-pair",
              label: "Just called a river with two pair. So a river **raise** is…",
              in: "stronger",
              why: "If two pair only calls, the raise starts somewhere above it.",
            },
          ],
          explain:
            "The trick each time: the hand you saw has to live *somewhere*. If it's in this action, there's less of it in the other one.",
        },
      ],
    },
    {
      id: "paid-or-free",
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "paid-or-free",
        title: "They showed a bluff",
        start: {
          table: { spot: paidBluff },
          question: {
            id: "paid",
            think: "choose",
            concepts: ["bluff-catcher", "showdown"],
            kind: "act",
            prompt:
              "Twice tonight you've called them down and been shown a missed flush draw. Now they've bet all three streets again. You have second pair. $80 to call, $201 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "The usual answer to three bets, and two hands aren't a mountain of evidence. But you've seen what this line can be, and the hearts missed again.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Queen-jack missed and the hearts missed. You need 28% and you have evidence they'll fire them.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "Bluffs fold, kings call. The worst of both.",
              },
            ],
            explain:
              "You paid to see those two and here's where you get some of it back. It isn't a lock: kings are still the biggest group. Count about 30 kings and sets that bet all three times, and you need a dozen missed hands to do the same. They've got enough hearts for it, if most of them keep firing. With one showdown instead of two, folding's just as good.",
          },
        },
        twists: [
          {
            id: "free",
            changes: "player",
            from: "start",
            say: "Change one detail. Nobody called them. Both times everyone folded, and they flipped the missed draw over with a grin.",
            table: { spot: shownForFree },
            question: {
              id: "free",
              think: "choose",
              concepts: ["showdown", "underbluff"],
              kind: "act",
              prompt: "Same board, same three bets.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "You know they can. You don't know what the hands they didn't show you were.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "It's the same bluff on the same three streets, so it does count. It's a hand-picked sample, and maybe it was picked for you.",
                },
                { id: "raise", act: "allin", verdict: "wrong", why: "Kings call. Good night." },
              ],
              explain:
                "The usual rec betting three times has a king or better most of the time. Two bluffs they chose to show move you off that a little. Two you paid for move you further, because nobody chose those.",
            },
            shift:
              "Same bluff, same person, same cards. What changed is who chose to turn it over, and so how much of the story you're missing.",
          },
          {
            id: "heart",
            changes: "board",
            from: "start",
            say: "Back to the bluff you paid for. But the river is the [8h], so the flush got there.",
            table: { spot: paidBluffHeart },
            question: {
              id: "heart",
              think: "choose",
              concepts: ["scare-card", "bluff-catcher"],
              kind: "act",
              prompt: "Same $80.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "The hand you caught them with last time is a flush this time.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "Queen-jack still missed, and somebody who fires twice with nothing may fire that. You're leaning on one hand now, not a whole pile of hearts.",
                },
                { id: "raise", act: "allin", verdict: "wrong", why: "Into a flush." },
              ],
              explain:
                "“They bluff missed draws” needs a missed draw. Count what missed before you use it.",
            },
            shift: "The read held up fine. The board took away the hands it was about.",
          },
        ],
        lesson:
          "A read about bluffing missed draws is worth most when you paid for it *and* the draws missed. Take either one away and folding's the better habit.",
      },
    },
    {
      id: "write-the-note",
      tags: { level: 2 },
      questions: [
        {
          id: "write-the-note",
          think: "read",
          concepts: ["read", "line"],
          kind: "say",
          prompt:
            "You raised the button, the big blind called. Flop [Kd 8h 3s]: they checked and called. Turn [6c]: they checked and called. River [2d]: check, check. They show [Kh Jc]. Write the note, then turn it round.",
          model:
            "Check-calls the flop and the turn with king-jack, top pair, and checks the river instead of betting it. So: at least once, a good top pair didn't bet. Turned round: when they do bet or raise into me, it leans better than king-jack. And when they check, a decent king is still possible, so I shouldn't bluff just because they checked three times.",
          points: [
            "What they did, on which streets, with what",
            "What it makes a bet or a raise from them mean",
            "What it makes a check from them mean",
          ],
          explain:
            "A quiet little hand nobody else will remember. It's one hand, so both reads are leans, and they cost you nothing.",
        },
      ],
    },
  ],
};

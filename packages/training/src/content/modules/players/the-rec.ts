import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * What a stranger calls the flop and turn with here comes from the big blind's calls in
 * bots/preflop-ranges.ts (`unknown`): kings, nines, sevens, jack-ten and the draws that missed.
 */
export const stranger: Spot = {
  id: "players.stranger-ak",
  stack: 300,
  hero: "CO",
  cards: "As Kh",
  villains: {
    BB: {
      type: "unknown",
      notes: "Sat down ten minutes ago. Bought in with a stack of twenties. No hands seen.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd 9c 4s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "7h", acts: "BB check, CO bet 40, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};
const strangerRaises = vary(stranger, {
  id: "players.stranger-raises-turn",
  line: { turn: { card: "7h", acts: "BB check, CO bet 40, BB raise 130" }, river: null },
});
const strangerFolded = vary(stranger, {
  id: "players.stranger-who-folds",
  villains: {
    BB: {
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "An hour in now. Twice they've called a flop and a turn, then folded top pair face up on the river: once to $90, once to $80.",
    },
  },
});
const strangerWithEights = vary(stranger, { id: "players.stranger-eights", cards: "8h 8d" });

/** The whole hand, a street at a time. */
const strangerQueen: Spot = {
  id: "players.stranger-aq",
  hero: "HJ",
  cards: "Ac Qc",
  villains: { BB: { type: "unknown", notes: "First orbit. Limped once, folded the rest." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Qs 8d 3c", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "6h", acts: "BB check, HJ bet 35, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};

const strangerBigBet: Spot = {
  id: "players.stranger-big-bet",
  stack: 300,
  hero: "BTN",
  cards: "Qs Qc",
  villains: {
    BB: { type: "unknown", notes: "You've seen them play two hands. Neither got to the river." },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Jd 8s 5h", acts: "BB check, BTN bet 18, BB call" },
    turn: { card: "6c", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "Td", acts: "BB bet 150" },
  },
};

const strangerSmallLead: Spot = {
  id: "players.stranger-small-lead",
  hero: "CO",
  cards: "Ah Jh",
  villains: { BB: { type: "unknown", notes: "New tonight. Somebody's brother-in-law." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Js 8d 4c", acts: "BB bet 6" },
  },
};

const strangerGaveUp: Spot = {
  id: "players.stranger-two-checks",
  hero: "BTN",
  cards: "Ks 9s",
  villains: { BB: { type: "unknown", notes: "Nothing yet." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 7h 2c", acts: "BB check, BTN check" },
    turn: { card: "5d", acts: "BB check, BTN check" },
    river: { card: "3s", acts: "BB check" },
  },
};

const strangerCalledTwice: Spot = {
  id: "players.stranger-called-twice",
  stack: 300,
  hero: "BTN",
  cards: "7s 6s",
  villains: { BB: { type: "unknown", notes: "Nothing yet." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As Qd 3s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Qc", acts: "BB check" },
  },
};

const strangerLimps: Spot = {
  id: "players.stranger-limps",
  hero: "CO",
  cards: "Ad Qh",
  villains: {
    UTG: { type: "unknown", notes: "Posted straight away instead of waiting for the blind." },
  },
  line: { pre: "UTG call, HJ fold" },
};

export const THE_REC: Lesson = {
  id: "players.the-rec",
  title: "The rec, and anybody new",
  asks: "I've never seen this person before. What do I assume?",
  summary: "Start with what most people do, act on it tonight, and swap it for facts as they come.",
  teaches: ["population-read", "exploit", "rec"],
  steps: [
    {
      id: "nobody-you-know",
      title: "Nobody you know",
      table: { spot: stranger, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "They sat down ten minutes ago, with twenties, and you have ace-king on [Kd 9c 4s]. All you know is that they like the sandwiches.\n\nPlenty of good players say you should “play it straight until you've got a read”. Let's see what that costs.",
        },
        {
          kind: "question",
          question: {
            id: "assume",
            think: "read",
            concepts: ["population-read", "rec"],
            kind: "choice",
            prompt: "You have to picture somebody in that chair. Who?",
            options: [
              {
                id: "solid",
                label: "A solid player, to be safe",
                verdict: "wrong",
                why: "Safe from what? You'd bet smaller, bluff more and call more, and all three are wrong against most people who walk in.",
              },
              {
                id: "average",
                label: "The usual person at this table: calls too much, raises too little",
                verdict: "best",
                why: "It's a guess about the whole room, and the room is mostly this.",
              },
              {
                id: "nobody",
                label: "Nobody: wait until they've shown you something",
                verdict: "wrong",
                why: "You have to bet or check right now, and either one assumes something. Better to know what.",
              },
              {
                id: "looks",
                label: "Whoever they look like",
                verdict: "wrong",
                why: "Haircuts don't play poker. A guess about the room beats a guess about a jacket.",
              },
            ],
            explain:
              "Call it a {population-read}: what most people in this game do in this spot. It's the weakest kind of read, and it's a lot better than none. You'll drop it the first time they show you something else.",
          },
        },
      ],
    },
    {
      id: "what-you-assume",
      title: "What goes with the chair",
      table: { spot: stranger, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "The {rec} is here for the evening. They like suited cards, they've got a story about aces, and folding isn't why they came. That gives you most of a plan already.",
        },
        {
          kind: "compare",
          head: ["You assume they", "So you"],
          rows: [
            ["call with any pair and most draws", "bet good hands on all three streets"],
            [
              "don't raise much; when they do, it's two pair or better",
              "fold one pair to a turn or river raise",
            ],
            [
              "bet big with big hands, small with small ones",
              "believe the big one, have a go at the small one",
            ],
            ["seldom bluff into strength", "fold one pair to their big bets"],
            ["bluff more once everyone has checked", "don't treat a late stab as gospel"],
            ["let go of missed draws and little pairs", "bluff there, and not much else"],
          ],
          note: "All of it leans. Somebody in the room breaks each of these.",
        },
        {
          kind: "text",
          text: "Notice there's no waiting in that list. A bigger value bet costs you very little if you've got them wrong, and you find out the same minute. Wait three hours for proof and they've gone home with their twenties.\n\nThat's for the cheap moves. Anything that costs a stack if the guess is wrong, like a huge bluff, can wait until you've seen something.",
        },
      ],
    },
    {
      id: "count-the-river",
      title: "The boring hand that pays for the evening",
      table: { spot: stranger },
      blocks: [
        {
          kind: "text",
          text: "You bet $15, they called. A seven came, you bet $40, they called. The river's a deuce and they check. $131 in the middle.\n\nThis is where a lot of people check back, because ace-king is “only one pair” and it's been going so well.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-river",
            think: "predict",
            concepts: ["population-read", "value-target", "elastic"],
            kind: "sort",
            prompt:
              "The usual rec has called twice. Now picture $45, and then $100. What does each group do?",
            buckets: [
              { id: "both", label: "Calls either" },
              { id: "small", label: "Calls $45 only" },
              { id: "none", label: "Folds to both" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "both" },
              {
                id: "small-kings",
                label: "K-8 suited down to K-5 suited",
                hands: "K8s, K6s, K5s",
                in: "both",
                why: "Top pair is top pair. The kicker is something other people worry about.",
              },
              {
                id: "nines",
                label: "Q-9, J-9, T-9, 9-8",
                hands: "Q9, J9, T9, 98",
                in: ["small", "both"],
                why: "Second pair, twice called. $45 is one more look. For $100 some of them find the fold and some don't, and you don't know the split yet.",
              },
              {
                id: "missed",
                label: "J-T and Q-J that never got there",
                hands: "JT, QJ",
                in: "none",
              },
              { id: "sets", label: "9-9, 7-7, 4-4, 2-2", hands: "99, 77, 44, 22", in: "beats" },
              { id: "two-pair", label: "K-9 and K-7", hands: "K9, K7s", in: "beats" },
            ],
            explain:
              "Thirty kings that mostly pay what you ask, forty-eight nines that are listening to the price, and about twenty hands that beat you. Most of those twenty would have raised by now, so it's fewer than it looks.\n\nThe thirty kings are why you bet. The forty-eight nines are why the size is a question.",
          },
        },
        {
          kind: "compare",
          head: ["You bet", "Who calls", "They pay in all"],
          rows: [
            ["$45", "30 kings, 48 nines", "$3,510"],
            ["$70", "30 kings, 24 nines", "$3,780"],
            ["$100", "30 kings, 12 nines", "$4,200"],
          ],
          note: "Who calls is our guess. Fewer than 6 nines at $100 and the $45 bet earns more. And whatever still beats you costs more at the bigger price, so knock a bit off the bottom row.",
        },
        {
          kind: "question",
          question: {
            id: "river-size",
            think: "choose",
            concepts: ["thin-value", "population-read"],
            kind: "size",
            prompt: "They check. How much?",
            from: 0.1,
            to: 1.7,
            bands: [
              {
                upTo: 0.28,
                verdict: "wrong",
                why: "Everything calls and nothing hurts. Thirty kings just got a refund.",
              },
              {
                upTo: 0.45,
                verdict: "fine",
                why: "The nines all come along. The kings would have paid more.",
              },
              {
                upTo: 1.1,
                verdict: "best",
                why: "Real money from the kings, and some of the nines can't help themselves.",
              },
              {
                upTo: 1.7,
                verdict: "fine",
                why: "The nines are gone and king-five is thinking about it. Great against a rec who pays anything. You don't know yet that this one does.",
              },
            ],
            explain:
              "From about $60 to a bit over $100 it comes out much the same against a stranger, because you get fewer calls and more money from each. So pick the middle of that. Once you've seen second pair pay off a river, go higher. If you've seen it fold, come down to $45. The mistake is the check, or the shy $30.",
          },
        },
      ],
    },
    {
      id: "gto-line",
      title: "What about playing it properly?",
      blocks: [
        {
          kind: "text",
          text: "The balanced way, {gto}, is built for an opponent who punishes every mistake. Play that way against a stranger and you'll do fine. You'd bluff some, call some, bet medium, and nobody could take advantage of you.\n\nNobody was going to. That's the trouble. You're paying for insurance on a street where nothing gets stolen.",
        },
        {
          kind: "text",
          text: "Moving away from it on purpose, because of a mistake you expect them to make, is an {exploit}. Betting $100 with ace-king and hardly ever bluffing them on the end: that's two exploits, and you've used them before you knew their name.",
        },
        {
          kind: "question",
          question: {
            id: "which-default",
            think: "choose",
            concepts: ["exploit", "gto", "reg"],
            kind: "choice",
            prompt: "When would you go back towards the balanced way with someone new?",
            options: [
              {
                id: "always",
                label: "Any time you don't have a read yet",
                verdict: "wrong",
                why: "Then you'd do it all night. New people keep sitting down.",
              },
              {
                id: "reg",
                label: "When they raise nearly every hand they play and top up after losing $20",
                verdict: "best",
                why: "Those are a reg's habits. This one might notice what you're doing.",
              },
              {
                id: "big-pot",
                label: "When the pot gets big",
                verdict: "wrong",
                why: "Big pots are where the usual habits are strongest. A big river raise is *more* honest.",
              },
              {
                id: "lost",
                label: "When you've just been wrong about somebody",
                verdict: "wrong",
                why: "Being wrong about one person doesn't change the room.",
              },
            ],
            explain:
              "The default is “most people here”. If this person stops looking like most people here, the default stops fitting.",
          },
        },
      ],
    },
    {
      id: "collect",
      title: "Three things to look for",
      blocks: [
        {
          kind: "text",
          text: "You've started. Now replace the guesses. You don't need forty facts, you need the three that move the most money.\n\n1. **Do they raise their good hands on a wet flop, or just call?** It tells you what their calls can hide.\n2. **Do they pay rivers?** If yes, bet bigger and leave the bluffs at home. If they fold them, you've got a different game.\n3. **Do they bet when it's checked to them?** If yes, you can check a good hand and let them.",
        },
        {
          kind: "text",
          text: "You learn all three from hands you're *not* in. That's the best time to watch: nobody's asking you for money.",
        },
        {
          kind: "question",
          question: {
            id: "which-fact",
            think: "read",
            concepts: ["population-read", "read"],
            kind: "choice",
            prompt:
              "The stranger calls a $70 river bet from somebody else and shows [Jh 9h] on [Kd 9c 5s 3d 2h]. They lose. What changes next time you have ace-king against them?",
            options: [
              {
                id: "bigger",
                label: "The river bet gets bigger",
                verdict: "best",
                why: "Second pair paid $70. That's the group you weren't sure of.",
              },
              {
                id: "bluff",
                label: "You bluff them more: they lost, so they'll tighten up",
                verdict: "wrong",
                why: "People seldom learn from one river. You'd be bluffing the one person you've seen call.",
              },
              {
                id: "nothing",
                label: "Nothing: one hand is too few",
                verdict: "wrong",
                why: "It's enough to know second pair is in their calls. That's the exact question you had.",
              },
              {
                id: "raise",
                label: "You start believing their raises less",
                verdict: "wrong",
                why: "You saw a call. Their raises are still a mystery, so the usual story stands.",
              },
            ],
            explain:
              "One guess became one fact. The rest of the picture stays as it was: raises still mean what raises usually mean.",
          },
        },
      ],
    },
    {
      id: "one-page",
      title: "The rec on one page",
      blocks: [
        {
          kind: "text",
          text: "**How you'd know.** Limps, then calls the raise. Raise sizes that jump around: $8 one hand, $17 the next. Bought in for a round number.",
        },
        {
          kind: "compare",
          head: ["Street", "What they usually do"],
          rows: [
            [
              "Before the flop",
              "Limps a lot, calls raises with anything nice. Big raises with hands they'd rather not play a flop with: jacks, ace-king",
            ],
            ["Flop", "Calls with any pair and most draws. Raises two pair or better"],
            ["Turn", "Still calling. Weak pairs start folding to a big bet"],
            ["River", "Pays with top pair, folds the small stuff, bluffs now and then"],
          ],
        },
        {
          kind: "compare",
          head: ["You", "What changes"],
          rows: [
            ["Value bets", "Three streets with good top pairs"],
            ["Size", "A step up from usual"],
            ["Bluffs", "Few. Rivers where the draw missed or they've shown weakness"],
            ["They bet", "Believe big, attack small"],
            ["They raise", "Fold one pair"],
          ],
        },
        {
          kind: "text",
          text: "**How sure?** It's most of the room, so it's a good first guess. What you want to know is *which* rec: do they pay off rivers, and can they fold top pair? One showdown answers more than the label does.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same stranger, new information",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ak",
            title: "Ace-king and the stranger",
            start: {
              table: { spot: stranger },
              question: {
                id: "start",
                think: "predict",
                concepts: ["population-read", "value-target"],
                kind: "choice",
                prompt:
                  "You're about to bet $100 at this river. If the stranger calls and you win, what do you most expect to see?",
                options: [
                  {
                    id: "king",
                    label: "A king with a worse kicker",
                    verdict: "best",
                    why: "Thirty combos of them, and top pair is what people pay with.",
                  },
                  {
                    id: "nine",
                    label: "A pair of nines",
                    verdict: "fine",
                    why: "There are more nines about, but most of them let $100 go.",
                  },
                  {
                    id: "missed",
                    label: "Jack-ten that missed",
                    verdict: "wrong",
                    why: "That's the hand folding fastest.",
                  },
                ],
                explain:
                  "King-queen, king-jack, king-ten. You're betting because a guess about the whole room says those call. Now let's lean on the guess.",
              },
            },
            twists: [
              {
                id: "raised",
                changes: "action",
                from: "start",
                say: "Go back a street. You bet $40 on the turn and the stranger makes it $130.",
                table: { spot: strangerRaises },
                question: {
                  id: "raised",
                  think: "choose",
                  concepts: ["population-read", "check-raise"],
                  kind: "act",
                  prompt: "$90 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Sevens, fours, king-nine, king-seven. People who've never met you don't raise turns to see what you'll do.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Needs 29% and a plan for the river, when the rest of it comes in. Against what usually raises here you have about half that.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Nothing worse calls.",
                    },
                  ],
                  explain:
                    "The assumption that had you betting (“they call a lot and hardly raise”) is the same one that has you folding. You can't keep the first half and argue with the second.",
                },
                shift:
                  "Same guess about the same stranger. It was good news when they called. It's bad news now, and it's just as reliable.",
              },
              {
                id: "folder",
                changes: "player",
                from: "start",
                say: "Back to the river, an hour later in the evening. Twice now you've watched this person call a flop and a turn, then fold top pair face up: to $90, and to $80.",
                table: { spot: strangerFolded },
                question: {
                  id: "folder",
                  think: "choose",
                  concepts: ["elastic", "exploit"],
                  kind: "act",
                  prompt: "Checked to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They'll still pay something. Find the something.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.35,
                      verdict: "best",
                      why: "Under what they folded to. Kings and nines can both live with it.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "They've shown you what top pair does with this. You'd hear from the hands that beat you.",
                    },
                  ],
                  explain:
                    "Top pair has said no to $80 and to $90. So come in well below that with ace-king. And remember it for the next time you have nothing.",
                },
                shift:
                  "Your guess was “pays rivers”. One fold would have dented it. Two out of two, on that street, with that hand, and you play what you saw instead.",
              },
              {
                id: "eights",
                changes: "cards",
                from: "start",
                say: "Forget the fold: they're a stranger again. Now you have [8h 8d].",
                table: { spot: strangerWithEights },
                question: {
                  id: "eights",
                  think: "choose",
                  concepts: ["showdown-value", "population-read"],
                  kind: "act",
                  prompt: "Checked to you. $131.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "You beat the missed draws for free. The nines and kings aren't going anywhere.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.35,
                      verdict: "wrong",
                      why: "Called by nines and kings, folded to by jack-ten. Every answer is the wrong one.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "It might move some nines. You'd be bluffing a pair that sometimes wins, at somebody you've never seen fold.",
                    },
                  ],
                  explain:
                    "“They call too much” is a reason to bet when worse hands do the calling. With eights the calls are all better.",
                },
                shift:
                  "The stranger is the same and so are their calls. Your cards went from the top of what's calling to underneath it.",
              },
            ],
            lesson:
              "One picture of the usual rec gave you a bet, a fold and a check. Two folds, seen on the right street, were enough to change the size.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Respect for the quiet stranger",
          text: "People give someone new too much credit, so they bet small, check rivers and get talked into calling raises “because they might be good”. If they turn out to be good, you'll have lost a few dollars. If they're like everyone else, you'll have given away a stack.",
        },
      ],
    },
  ],
  takeaways: [
    "New face? Assume the usual rec: calls too much, raises honestly, seldom bluffs into strength.",
    "Start now. A bigger value bet costs little if you're wrong, and you'll know straight away.",
    "Watch three things: do they raise big hands on wet boards, do they pay rivers, do they stab?",
    "A fact on this street beats the guess. Swap it in and keep going.",
  ],
  drills: [
    {
      id: "safe-to-assume",
      tags: { level: 1, players: ["unknown"] },
      questions: [
        {
          id: "safe-to-assume",
          think: "read",
          concepts: ["population-read"],
          kind: "sort",
          prompt:
            "Somebody new sits down. Which of these would you bet on before you've seen a hand?",
          buckets: [
            { id: "yes", label: "Good first guess" },
            { id: "no", label: "Wait for a sign" },
          ],
          items: [
            { id: "river-raise", label: "Their river raise is a big hand", in: "yes" },
            { id: "calls", label: "They'll call a flop bet with any pair", in: "yes" },
            {
              id: "bluff-raise",
              label: "They'll check-raise the turn with nothing",
              in: "no",
              why: "Some people do. You'd want to have met one.",
            },
            {
              id: "folds-top-pair",
              label: "They'll fold top pair to a big river bet",
              in: "no",
              why: "Now and then, mostly deep. Don't plan a bluff around it yet.",
            },
            { id: "three-bet", label: "Their re-raise before the flop is strong", in: "yes" },
            {
              id: "watching",
              label: "They're keeping track of how often you bluff",
              in: "no",
              why: "They're keeping track of the score.",
            },
          ],
          explain:
            "The good guesses all say the same thing: they call easily and raise honestly. The others need somebody unusual.",
        },
      ],
    },
    {
      id: "street-by-street",
      table: { spot: strangerQueen },
      tags: {
        level: 1,
        players: ["unknown"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["value-bet", "population-read"],
          kind: "act",
          at: { street: "flop", acts: 1 },
          prompt: "First orbit with this person. You have [Ac Qc] on [Qs 8d 3c] and they check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They'd have paid with an eight, and with king-queen three times over.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "It'll be called. So would twice that.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Queens, eights and pocket nines all look at $15 and shrug.",
            },
          ],
          explain:
            "Top pair, top kicker, and a person who probably calls with any pair. Start charging.",
        },
        {
          id: "turn-callers",
          think: "read",
          concepts: ["population-read", "range"],
          kind: "choice",
          at: { street: "turn", acts: 1 },
          prompt:
            "They called your $15. The turn's the [6h] and they check. What did that six do to the hands that called?",
          options: [
            {
              id: "straight",
              label: "It finished a draw, so slow down",
              verdict: "wrong",
              why: "Which draw? There was nothing on queen-eight-three to finish.",
            },
            {
              id: "nothing",
              label: "Next to nothing, for nearly all of them",
              verdict: "best",
              why: "Queens are still queens and eights are still eights. The odd eight-six got lucky.",
            },
            {
              id: "folds",
              label: "It scared them, so expect queens to fold",
              verdict: "wrong",
              why: "A six has never scared anybody.",
            },
          ],
          explain:
            "A quiet card. The people who called $15 are the same people, a bit more invested.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["barrel", "value-bet"],
          kind: "act",
          at: { street: "turn", acts: 1 },
          prompt: "$51 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You'd skip a payment, and the river bet gets smaller along with the pot.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Keeps everything. A queen would have paid more, and there are lots of queens.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "The queens aren't folding, and the pot has to grow now if the river bet's going to be worth making.",
            },
          ],
          explain: "On a quiet turn you don't need a new reason to bet. The old one still works.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["thin-value", "population-read"],
          kind: "act",
          prompt:
            "Called again. The river is the [2d] and they tap the table. $121, with $140 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "“I beat what I beat.” So get paid by it.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.4,
              verdict: "fine",
              why: "Eights join in. You leave something on the table against king-queen.",
            },
            {
              id: "good",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "King-queen, queen-jack, queen-ten. They came this far and they aren't leaving now.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Right for somebody you've seen pay off a river. A bit much for a first date.",
            },
          ],
          explain:
            "The weaker pairs have started to leave, so the price matters more than it did on the flop, and the queens are still there. Bet, bet, bet, against somebody new, with one good pair. Most of an evening's profit looks like this and nobody tells the story afterwards.",
        },
      ],
    },
    {
      id: "big-bet",
      table: { spot: strangerBigBet },
      tags: {
        level: 1,
        players: ["unknown"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-is-this",
          think: "read",
          concepts: ["population-read", "range"],
          kind: "choice",
          prompt:
            "They check-called twice, the ten came, and now they bet $150 into $151. Which hand fits best?",
          options: [
            {
              id: "jack",
              label: "King-jack, betting because it's ahead",
              verdict: "wrong",
              why: "King-jack checked twice and was happy. A ten doesn't make it want to bet the pot.",
            },
            {
              id: "straight",
              label: "Nine-something that just made a straight",
              verdict: "best",
              why: "Queen-nine called twice with a gutshot and just got there. Jack-ten made two pair on the same card.",
            },
            {
              id: "missed",
              label: "A draw that missed and gave up being nice",
              verdict: "wrong",
              why: "Possible: seven-six and nine-something had reasons to call. Missed draws mostly check to a stranger, though. They don't bet the pot.",
            },
          ],
          explain:
            "Two calls and then the whole pot, on a card that finishes things. For someone you know nothing about, that's a hand.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["population-read", "overpair"],
          kind: "act",
          prompt: "Pocket queens. $150 to call.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Good hand, well played, bad river." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need them to be bluffing about a third of the time. Most people here don't bluff the pot on a river anything like that often.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "There's $75 more to lose. They'll help you with that.",
            },
          ],
          explain:
            "If they show you a bluff, you've learned something about this one person and it cost you a pot. Folding to strangers' pot-sized rivers will be right far more often than it's embarrassing.",
        },
      ],
    },
    {
      id: "small-lead",
      table: { spot: strangerSmallLead },
      tags: {
        level: 2,
        players: ["unknown"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "small-lead",
          think: "choose",
          concepts: ["donk-bet", "bet-sizing-tell", "population-read"],
          kind: "act",
          prompt: "They bet $6 into $21 before you've had a chance to do anything.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Top pair, top kicker, to a $6 bet. No.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Nothing wrong with it. You're letting an eight see the turn for pocket change.",
            },
            {
              id: "raise",
              act: "raise",
              to: 30,
              verdict: "best",
              why: "Small usually means a weak pair or a draw. Those call a raise, and you'd like them to.",
            },
          ],
          explain:
            "“Big is big, small is small” is one of the better guesses you can make about a stranger. If they come back with $90 over the top, the guess has been corrected. Let it go.",
        },
      ],
    },
    {
      id: "bluff-a-stranger",
      table: { spot: strangerGaveUp },
      tags: {
        level: 2,
        players: ["unknown"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-do-they-have",
          think: "read",
          concepts: ["population-read", "range"],
          kind: "choice",
          prompt:
            "Flop checked round. Turn checked round. They check the river too. What's most of their range?",
          options: [
            {
              id: "queens",
              label: "Queens, being careful",
              verdict: "wrong",
              why: "A few. Most people with a queen would have bet at one of those three chances.",
            },
            {
              id: "nothing",
              label: "Ace-high, missed hearts, small pairs",
              verdict: "best",
              why: "Three chances to bet and no takers.",
            },
            {
              id: "traps",
              label: "Monsters, waiting for you",
              verdict: "wrong",
              why: "They've waited so long there's no hand left to trap in.",
            },
          ],
          explain:
            "Most people here play a good hand fast. Three checks is as close to a white flag as you get.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          kind: "act",
          prompt: "You have king-high. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "King-high wins a few of these. Ace-high wins more.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "$16 to win $21. All the ace-highs that beat you are the ones that go.",
            },
            {
              id: "big",
              act: "bet",
              size: 3,
              verdict: "wrong",
              why: "It'll work. It folds a few more hands than $16 does, and costs four times as much when it doesn't.",
            },
          ],
          explain:
            "It has to work a bit over two times in five and it works far more than that. “Don't bluff strangers” is about people who've called you. This one hasn't put in a chip since the deal.",
        },
      ],
    },
    {
      id: "bluff-a-caller",
      table: { spot: strangerCalledTwice },
      tags: {
        level: 2,
        players: ["unknown"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "population-read"],
          kind: "act",
          prompt:
            "You had [7s 6s] on [As Qd 3s] and the spades missed. They've called $12 and $35, and they check. $115 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Seven-high loses. It loses for free.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Aces and queens called $35. The $60 question gets the same answer, and the queens just got a lot better.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "It has to work half the time, and it only gets there if they fold some aces. You'd be risking $115 on a stranger's ability to put down top pair, and that's the thing you know least about.",
            },
          ],
          explain:
            "People play aces and queens, and they keep them. There was one draw on that flop and you were holding a piece of it. If the board had been king-eight-four and blank, a lot more of their calls would have been little pairs, and a pot-sized bet would be a real option.",
        },
      ],
    },
    {
      id: "limp",
      table: { spot: strangerLimps },
      tags: { level: 1, players: ["unknown"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "limp",
          think: "choose",
          concepts: ["isolation", "limp", "population-read"],
          kind: "act",
          prompt: "The stranger limps. Folded to you with [Ad Qh].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "This is the hand you were hoping for.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Then the blinds come too and you're playing ace-queen against four people for $8.",
            },
            {
              id: "small",
              act: "raise",
              to: 6,
              verdict: "fine",
              why: "Right idea, small print. Everybody behind you can call $6.",
            },
            {
              id: "good",
              act: "raise",
              to: 12,
              verdict: "best",
              why: "The limper calls with worse aces and worse queens. The others mostly don't.",
            },
          ],
          explain:
            "Most limps are hands that didn't seem worth a raise. Make it something real, get it down to the two of you, and act last.",
        },
      ],
    },
    {
      id: "watch-next",
      tags: { level: 2, players: ["unknown"] },
      questions: [
        {
          id: "watch-next",
          think: "read",
          concepts: ["read", "population-read"],
          kind: "choice",
          prompt:
            "You know this much about a new player: they call flops and turns freely. You've got one more hour with them. Which hand would you most like to see?",
          options: [
            {
              id: "preflop",
              label: "What they limp with under the gun",
              verdict: "fine",
              why: "Nice to have. You'd raise the limp either way.",
            },
            {
              id: "river",
              label: "What they do with second pair on a river",
              verdict: "best",
              why: "It decides between “bet big, never bluff” and “bluff the river”. Nothing else is worth as much.",
            },
            {
              id: "aces",
              label: "How they play aces",
              verdict: "wrong",
              why: "They'll have them twice a week. Second pair comes round every orbit.",
            },
            {
              id: "bluff",
              label: "Whether they'd check-raise a bluff",
              verdict: "wrong",
              why: "Rare, and you'd be folding to the raise until you'd seen it anyway.",
            },
          ],
          explain:
            "People who call early split into two kinds at the river: those who keep calling and those who stop. You play them in opposite ways.",
        },
      ],
    },
    {
      id: "this-room",
      tags: { level: 3 },
      questions: [
        {
          id: "this-room",
          think: "read",
          concepts: ["population-read", "table-image"],
          kind: "choice",
          prompt:
            "You take all this to a game with the same eight friends every other Friday, five years running. Someone's cousin sits in. What's the best starting guess about the cousin?",
          options: [
            {
              id: "casino",
              label: "The same as a stranger at the casino",
              verdict: "fine",
              why: "Good enough, and you'll adjust. There's something better to go on, though.",
            },
            {
              id: "room",
              label: "What people who come to *this* game usually do",
              verdict: "best",
              why: "The guess is about a room. You've been in this one for five years.",
            },
            {
              id: "cousin",
              label: "Whatever the friend who brought them does",
              verdict: "wrong",
              why: "Poker isn't hereditary. You can hope.",
            },
            {
              id: "balanced",
              label: "Nothing, so play balanced until midnight",
              verdict: "wrong",
              why: "It's a Friday and there's a cheese board. Bet your good hands.",
            },
          ],
          explain:
            "A default belongs to a room. In some home games everybody calls; in others they've all learned to fold rivers because the same person always has it. Yours has a habit too. The eight regulars don't need a default at all: you've got five years of facts. They've got five years of facts about you as well, and that gets a lesson of its own in Our Game.",
        },
      ],
    },
  ],
};

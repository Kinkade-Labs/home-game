import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { lateRaise, lateRaiseBig, lateRaiseFours, lateRaiseManiac, waited } from "./spots";

const acesRiver: Spot = {
  id: "facing-bets.aces-river-check-raise",
  hero: "BTN",
  cards: "As Ad",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qc 7d 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "9d", acts: "BB check, BTN bet 60, BB allin" },
  },
};
const kingsTurn: Spot = {
  id: "facing-bets.kings-turn-check-raise",
  stack: 300,
  hero: "CO",
  cards: "Ks Kc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jh 9s 4d", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "4c", acts: "BB check, CO bet 35, BB raise 110" },
  },
};
const jackTenTwoPair: Spot = {
  id: "facing-bets.jack-ten-river-raised",
  stack: 400,
  hero: "CO",
  cards: "Js Ts",
  villains: {
    BTN: {
      type: "nit",
      notes: "Has raised one river since you've known them. It was the nuts, and they apologised.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jd Tc 6s", acts: "CO bet 18, BTN call" },
    turn: { card: "4h", acts: "CO bet 40, BTN call" },
    river: { card: "Qh", acts: "CO bet 50, BTN raise 160" },
  },
};
const eightsSet: Spot = {
  id: "facing-bets.eights-set-flush-turn",
  stack: 400,
  hero: "BTN",
  cards: "8s 8d",
  villains: { BB: { type: "rec", notes: "Never seen them fold a flush, or slow down with one." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "8h 5h Kc", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 35, BB raise 90" },
  },
};
const smallBetRaised: Spot = {
  id: "facing-bets.ace-king-small-bet-raised",
  stack: 300,
  hero: "BTN",
  cards: "Ac Kd",
  villains: {
    BB: {
      type: "reg",
      notes: "Goes after small river bets. You've caught them doing it with a missed draw.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 9h 4h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4d", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2s", acts: "BB check, BTN bet 20, BB raise 75" },
  },
};
const afterTheCall: Spot = {
  id: "facing-bets.top-two-river-bet",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: {
    SB: {
      type: "rec",
      stack: 625,
      notes: "Calls along. Hasn't raised after the flop in three hours.",
    },
  },
  line: {
    pre: "UTG raise 15, CO call, BTN call, SB call, BB call",
    flop: {
      cards: "Ah Jd 4s",
      acts: "SB check, BB check, UTG bet 35, CO fold, BTN call, SB call, BB fold",
    },
    turn: { card: "Ks", acts: "SB check, UTG bet 60, BTN fold, SB raise 125, UTG call" },
    river: { card: "7c", acts: "SB bet 250" },
  },
};

export const lateRaiseLesson: Lesson = {
  id: "facing-bets.late-raise",
  title: "They waited, then raised",
  asks: "Why now?",
  summary: "By the river most reasons to raise have run out. Look at the chances they passed up.",
  teaches: ["check-raise", "underbluff"],
  steps: [
    {
      id: "the-quiet-one",
      title: "Quiet, quiet, $110",
      table: { spot: waited },
      blocks: [
        {
          kind: "text",
          text: "$1/$2. You raise ace-king and the button calls. You flop top pair on [Kd 8s 5c] and check, hoping they'll bet for you. They check back. You bet $15 on the turn and they call. The river's the [9s], you bet $35, and they make it $110.\n\nYou have top pair, top kicker, and it's $75 more. Before that, go back over what they did. Twice, they had a cheaper way to win this pot.",
        },
        {
          kind: "question",
          question: {
            id: "passed-up",
            think: "read",
            concepts: ["underbluff", "line"],
            kind: "choice",
            prompt:
              "Suppose they've got nothing and want to steal it. When was the easy time to do that?",
            options: [
              {
                id: "flop",
                label: "On the flop, when you checked to them",
                verdict: "best",
                why: "$12 into $23, at somebody who'd just checked. They didn't bother.",
              },
              {
                id: "turn",
                label: "On the turn, by raising your $15",
                verdict: "wrong",
                why: "Cheaper than now, but you'd just bet. There was an even better moment before that.",
              },
              {
                id: "river",
                label: "Now. Rivers are where bluffs go",
                verdict: "wrong",
                why: "$110 at somebody who's bet twice, when $12 at somebody who'd checked was available. Who saves it for this?",
              },
            ],
            explain:
              "People who bluff take the cheap ones. Someone who turned down a $12 steal isn't usually saving up for a $110 one. So the check on the flop quietly removed most of their bluffs, two streets before you needed to know.",
          },
        },
      ],
    },
    {
      id: "reasons-run-out",
      title: "The reasons run out",
      blocks: [
        {
          kind: "text",
          text: "On a flop there were four reasons to raise: get more money in, get you out, stop a bad card, find something out.\n\nCross them off as the hand goes on.",
        },
        {
          kind: "question",
          question: {
            id: "which-left",
            think: "read",
            concepts: ["check-raise"],
            kind: "pick",
            prompt: "It's the river. All the cards are out. Which reasons to raise still exist?",
            options: [
              { id: "money", label: "They want more money in", right: true },
              { id: "fold", label: "They want you to fold a better hand", right: true },
              {
                id: "card",
                label: "They're scared of the next card",
                right: false,
                why: "There isn't one.",
              },
              {
                id: "find-out",
                label: "They want to know where they stand",
                right: false,
                why: "They're about to find out for nothing. Calling shows them your hand.",
              },
            ],
            explain:
              "Two left. They want a call, or they want a fold. And at $1/$2 and $2/$5 the second one is rare on a river, because it means putting in a lot of money, with nothing, at somebody who's just bet. The turn's most of the way there already: one card to be afraid of, and a lot of money to be brave with.",
          },
        },
        {
          kind: "compare",
          head: ["They raise…", "Reasons left", "So it's"],
          rows: [
            ["the flop", "All four", "Loose. Could be a worried pair"],
            [
              "the turn, after calling",
              "Money, mostly. A little fear",
              "Two pair or better, usually",
            ],
            ["the river", "Money. Rarely, a bluff", "A very good hand"],
          ],
        },
      ],
    },
    {
      id: "count-the-raise",
      title: "What's $110, then?",
      table: { spot: waited },
      blocks: [
        {
          kind: "question",
          question: {
            id: "sort-raise",
            think: "read",
            concepts: ["combo", "range"],
            kind: "sort",
            prompt:
              "They checked the flop, called the turn, and the [9s] came. Sort what they'd raise your $35 with.",
            buckets: [
              { id: "raise", label: "Raises" },
              { id: "call", label: "Just calls" },
              { id: "fold", label: "Folds" },
            ],
            items: [
              {
                id: "straight",
                label: "7-6",
                hands: "76",
                in: "raise",
                why: "Open-ended on the flop, checked it, got there on the river. The whole story fits.",
              },
              { id: "two-pair", label: "9-8 suited, K-9 suited", hands: "98s, K9s", in: "raise" },
              { id: "sets", label: "9-9, 5-5, 2-2", hands: "99, 55, 22", in: "raise" },
              {
                id: "kings",
                label: "K-Q, K-J, K-T suited",
                hands: "KQ, KJ, KTs",
                in: "call",
                why: "Worse than yours, and delighted to pay $35.",
              },
              { id: "tens", label: "T-T, 7-7", hands: "TT, 77", in: ["call", "fold"] },
              {
                id: "missed",
                label: "J-T, Q-J suited",
                hands: "JTs, QJs",
                in: "fold",
                why: "They could raise. They didn't bet when it cost $12.",
              },
            ],
            explain:
              "Everything you beat calls or folds. Everything that raises beats you, 29 combos of it. You need 28%, so you'd want 11 bluffs in there, from somebody who passed up the easy one.",
          },
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["underbluff", "bluff-catcher"],
            kind: "act",
            prompt: "$75 more, and there's $198 out there.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "They waited three streets to say something. Listen.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "“I under-represented my hand” is true, and king-queen would have called you. It didn't raise.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Even if there's a bluff in there, it folds.",
              },
            ],
            explain:
              "Your $35 bet was good. King-queen pays it all day. Getting raised doesn't make it a bad bet, and it doesn't mean you have to pay for the raise as well.",
          },
        },
      ],
    },
    {
      id: "somebody-counted",
      title: "Somebody counted",
      table: { spot: waited },
      blocks: [
        {
          kind: "text",
          text: "This isn't only a hunch. Somebody ran software over about 29,000 hands from streamed games, mostly $1/$2 and $1/$3, where you can see everyone's cards. Here's what people had when they put money in on the river.",
        },
        {
          kind: "compare",
          head: ["", "Bet first", "Raised"],
          rows: [
            ["Two pair or better", "44%", "70%"],
            ["Nothing", "20%", "12%"],
            ["Something in between", "35%", "18%"],
          ],
          note: "6,342 river bets and 777 river raises. The last row is whatever the first two leave.",
        },
        {
          kind: "text",
          text: "Don't carry the exact numbers around. People chose what to stream, nobody checked the software's work, and every size and every board is in one bucket. When the board pairs, somebody with one pair of their own gets counted as “two pair”. What it's good for is the direction: a raise is a good deal stronger than a bet, and bluff-raises exist but there aren't many.",
        },
        {
          kind: "question",
          question: {
            id: "ceiling",
            think: "predict",
            concepts: ["population-read", "pot-odds"],
            kind: "number",
            prompt:
              "Take the “raised” column as it stands and be generous: say your one pair beats everything under two pair. How often would you be good?",
            hint: "Add the two rows you'd beat.",
            answer: 30,
            within: 1,
            unit: "%",
            explain:
              "12 + 18. You needed 28% here, so on the kindest reading of an average raise, ace-king about breaks even. Now make it this raise. Kings that raise a river usually aren't worse than yours. This person passed up the cheap steal. And the [9s] finished seven-six. Each of those takes a bite out of the 30, and you had two points to spare.",
          },
        },
      ],
    },
    {
      id: "turn-raise",
      title: "Two pair and a nice price",
      table: { spot: lateRaise },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, and the small blind has $625. Five of you saw [Ah Jd 4s]. You bet $35 with [As Jh], and two called. The [Ks] comes, you bet $60, and the small blind, who hasn't raised after a flop in three hours, checks and then makes it $125.\n\nAces and jacks. That was top two until the king. It's only $65 more, and there's $365 in there.",
        },
        {
          kind: "question",
          question: {
            id: "what-hit",
            think: "read",
            concepts: ["gutshot", "combo"],
            kind: "choice",
            prompt: "They called the flop and woke up on the king. Which hand is likeliest?",
            options: [
              {
                id: "ak",
                label: "Ace-king, now two pair",
                verdict: "wrong",
                why: "It would usually have re-raised before the flop, or raised the ace. A few get here.",
              },
              {
                id: "qt",
                label: "Queen-ten",
                verdict: "best",
                why: "A gutshot on the flop, the nuts now, and there are 16 ways to have it.",
              },
              {
                id: "fours",
                label: "Pocket fours",
                verdict: "wrong",
                why: "Three combos, and it might have raised that flop with four people in.",
              },
            ],
            explain:
              "Name the card, then ask who it helped. The king did one big thing to the hands that were hanging around on ace-jack-four. If that's all you do, though, you'll fold, and that's too quick.",
          },
        },
      ],
    },
    {
      id: "the-whole-list",
      title: "Likeliest isn't the whole list",
      table: { spot: lateRaise },
      blocks: [
        {
          kind: "text",
          text: "Against queen-ten you win 9% of the time, and the price is 15%. But you aren't against queen-ten. You're against everything this person raises, and queen-ten is the biggest pile in it. Add the others one at a time.",
        },
        {
          kind: "compare",
          head: ["If they raise…", "Combos", "You win"],
          rows: [
            ["Queen-ten and nothing else", "16", "9%"],
            ["…and pocket fours, ace-king", "25", "8%"],
            ["…and king-jack", "31", "25%"],
            ["…and ace-queen, ace-four suited", "41", "38%"],
          ],
          note: "Your ace and jack are out of the count, and so is the board.",
        },
        {
          kind: "question",
          question: {
            id: "which-row",
            think: "read",
            concepts: ["range", "pot-odds"],
            kind: "choice",
            prompt:
              "You need 15%. What do you have to believe about this person before calling is right by itself?",
            options: [
              {
                id: "bluff",
                label: "That they bluff turns now and then",
                verdict: "wrong",
                why: "There isn't a bluff in the table. You get there without one.",
              },
              {
                id: "kj",
                label: "That they'd make this raise with king-jack",
                verdict: "best",
                why: "It called the flop with a pair of jacks and just made two pair. Half of its six combos would be enough.",
              },
              {
                id: "aq",
                label: "That they'd do it with ace-queen",
                verdict: "wrong",
                why: "That would make it easy, but you don't need it. You were over the line a row earlier.",
              },
            ],
            explain:
              "Five of those six king-jacks are offsuit, and so are twelve of the sixteen queen-tens. Somebody who calls along with one calls along with the other. If this person only plays the suited ones, there's a single king-jack left, and it's a fold.\n\nQueen-ten is still most of it, so you're usually behind. At 15% usually behind is fine. Measuring your hand against the scariest one they can have is the commonest way to fold too much.",
          },
        },
      ],
    },
    {
      id: "the-good-price",
      title: "And if it really is queen-ten?",
      table: { spot: lateRaise },
      blocks: [
        {
          kind: "text",
          text: "Say you're wrong about king-jack. This is what the $65 buys on a bad day.",
        },
        {
          kind: "math",
          title: "Only queen-ten",
          lines: [
            { say: "The price", sum: "65 / (365 + 65)", is: 15, unit: "%" },
            {
              say: "Cards that save you: two aces, two jacks, out of 44",
              sum: "4 / 44",
              is: 9,
              unit: "%",
            },
            {
              say: "What you have to win in all, when you hit, to break even",
              sum: "65 * 40 / 4",
              is: 650,
              unit: "$",
            },
            {
              say: "$365 of it is there. So the river has to pay",
              sum: "650 - 365",
              is: 285,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "They've got $450 behind, and people with straights don't fold when the board pairs. $285 is a lot, but it isn't silly. So the bad day costs you a little, and the good day has six king-jacks in it.",
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["implied-odds", "pot-odds"],
            kind: "act",
            prompt: "$65 to call. The river's still to come, and so is whatever they bet on it.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Against somebody you're sure never raises king-jack, it's right, and it costs very little to be wrong.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ahead of some of it, four cards for a big pot against the rest, and a small raise.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.6,
                verdict: "wrong",
                why: "King-jack folds, queen-ten doesn't, and you've put in $325 to find that out.",
              },
            ],
            explain:
              "One condition. If the river's a blank and they bet big, you're finished, two pair or not. A jack makes you a full house that beats all of this. An ace makes one too, and only ace-king's is bigger. A raise and then a big river bet is where king-jack starts dropping out of the list, and it was only just enough with all six in. With ace-queen you'd fold right now. It loses to all of this list and wins 12% of the time, nearly always by catching a ten.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“It doesn't make sense, so it's a bluff”",
          text: "They called the flop with a gutshot, five ways, for $35. You wouldn't. They did, and then the king came. When a line looks odd, find the hand that a *less careful* person would play that way before you decide it's air.",
        },
      ],
    },
    {
      id: "exceptions",
      title: "When a late raise is light",
      table: { spot: smallBetRaised },
      blocks: [
        {
          kind: "text",
          text: "There are two real exceptions.\n\nOne is a person who does it. A solver bluff-raises rivers a fair amount, and it's probably the least copied thing solvers do, but the odd reg and most maniacs have a go.\n\nThe other is when *you* look weak. You bet $20 into $95 here: a price that says “please just call”. Some people read that as an invitation. You need both, really. A small bet doesn't turn a nit into a bluffer.",
        },
        {
          kind: "question",
          question: {
            id: "small-bet",
            think: "choose",
            concepts: ["block-bet", "read"],
            kind: "act",
            prompt:
              "[Ac Kd] on [Kc 9h 4h 4d 2s]. This reg makes it $75. They go after small river bets, and you've caught them at it before.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "It's a river raise, and most of the room has a four here. This isn't most of the room.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "The hearts missed, your small bet looked weak, and this is a person who does it.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "Jack-ten folds, trip fours calls.",
              },
            ],
            explain:
              "You need 22%. Fours, full houses and king-nine come to about 23 combos, so you want six or seven bluffs. The hands that could have called $12 and $25 and missed are about sixteen heart draws and the odd jack-ten. They'd have to raise one in three of those. For nearly anyone else you'd say no.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "The turn raise, four ways",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "top-two",
            title: "Two pair against the small blind",
            start: {
              table: { spot: lateRaise },
              question: {
                id: "start",
                think: "choose",
                concepts: ["implied-odds"],
                kind: "act",
                prompt: "They make it $125. $65 more.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "Close enough to be respectable.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Six king-jacks to beat, and a full house to draw to against the rest.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.6,
                    verdict: "wrong",
                    why: "Folds the worse hands, pays the better one.",
                  },
                ],
                explain:
                  "You need 15% and have about 25. A cheap call with a strict rule for the river.",
              },
            },
            twists: [
              {
                id: "three-hundred",
                changes: "size",
                from: "start",
                say: "They make it **$300**.",
                table: { spot: lateRaiseBig },
                question: {
                  id: "three-hundred",
                  think: "choose",
                  concepts: ["check-raise", "pot-odds"],
                  kind: "act",
                  prompt: "$240 more. They'd have $275 left.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "A person who never raises has made it five times your bet. It's the straight.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need 31%. Without king-jack in there you have about 9, and their last $275 doesn't make up the rest.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "The king-jack that might have folded isn't in this raise.",
                    },
                  ],
                  explain:
                    "The last call stood on two things, a tiny price and a few king-jacks. This size takes away both.",
                },
                shift:
                  "You're drawing to the same four cards. The price doubled, what's left to win halved, and the size took king-jack out.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "$125 again, from a **maniac**.",
                table: { spot: lateRaiseManiac },
                question: {
                  id: "maniac",
                  think: "read",
                  concepts: ["maniac"],
                  kind: "choice",
                  prompt: "What joins queen-ten on the list?",
                  options: [
                    {
                      id: "little",
                      label: "Not much. A turn raise is a turn raise",
                      verdict: "wrong",
                      why: "It's a turn raise from somebody who raises when they're bored.",
                    },
                    {
                      id: "lots",
                      label: "King-x, ace-x, spades, and some boredom",
                      verdict: "best",
                      why: "Any piece of that king, and any two spades now there's a second one out.",
                    },
                    {
                      id: "bluffs",
                      label: "Mostly pure bluffs",
                      verdict: "wrong",
                      why: "Some. But lots of what they raise is a pair or a draw they've fallen in love with.",
                    },
                  ],
                  explain:
                    "You go from drawing thin to being ahead about 70% of the time. Now calling is easy, and so is calling most rivers. If a queen or a ten comes and they bet big, count again. Two pair is a *strong hand* here, which is a strange thing to forget because of one raise.",
                },
                shift:
                  "Queen-ten's still there, all 16 of it. It just used to be most of the list, and now it's a small part.",
              },
              {
                id: "fours",
                changes: "cards",
                from: "start",
                say: "Back to the rec who never raises. You have [4h 4c], a set.",
                table: { spot: lateRaiseFours },
                question: {
                  id: "fours",
                  think: "predict",
                  concepts: ["out", "set"],
                  kind: "number",
                  prompt: "Say it's queen-ten. How many river cards beat it for you now?",
                  hint: "Any card that pairs the board, and the last four.",
                  answer: 10,
                  within: 0,
                  unit: "outs",
                  explain:
                    "Three aces, three jacks, three kings and a four: ten, or about 23%. The price is 15%. A set is only a bit better than two pair on the turn, but it has more than twice as many ways out.",
                },
                shift:
                  "Both hands lose to queen-ten right now. What changed is how often you get out of it, and that turned a close call into a trivial one.",
              },
            ],
            lesson:
              "All four raises say you're probably behind. Two were cheap enough to look anyway, one wasn't, and one came from somebody whose raises you don't have to believe.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Did they have a cheaper chance to do this earlier? If they passed it up, it's rarely a bluff now.",
    "On the river there's nothing to fear and nothing to find out. A raise wants a call or a fold, and mostly it wants a call.",
    "A strange line usually has a hand in it. Find who'd play it that way.",
    "Count everything they'd raise, not just the scariest one. Then the price, your outs, and what they pay when you hit.",
  ],
  drills: [
    {
      id: "aces-river",
      table: { spot: acesRiver },
      tags: {
        level: 1,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "earlier",
          think: "read",
          concepts: ["check-raise", "overpair"],
          kind: "choice",
          prompt:
            "Check-call, check-call, and now they check-raise all in. They had two chances to raise earlier. Which hand explains waiting until the [9d]?",
          options: [
            {
              id: "q9",
              label: "Queen-nine",
              verdict: "best",
              why: "One pair until just now, so it called. Two pair now, so it doesn't.",
            },
            {
              id: "kq",
              label: "King-queen",
              verdict: "wrong",
              why: "It called twice and it would call again. Nothing happened to it on the river.",
            },
            {
              id: "missed",
              label: "A missed straight draw",
              verdict: "wrong",
              why: "Like what? Eight-six got there. Not much else was drawing on queen-seven-deuce.",
            },
          ],
          explain:
            "Q-9, 9-9, 8-6, 7-5, and the odd set that was being patient. The river card is nearly always part of the answer to “why now?”.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["overpair", "underbluff"],
          kind: "act",
          prompt: "$88 more to win $313, with [As Ad].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "22% sounds cheap. Which hand that loses to aces just check-raised all in?",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Aces were the best hand for three streets. That's a nice thing to have been.",
            },
          ],
          explain:
            "You'd need one bluff for about every three and a half better hands, from a player and a board that offer nearly none.",
        },
      ],
    },
    {
      id: "kings-turn",
      table: { spot: kingsTurn },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["check-raise", "trips"],
          kind: "sort",
          prompt:
            "They called $15 on [Jh 9s 4d] and check-raise $35 to $110 when the [4c] pairs. Sort their flop calls.",
          buckets: [
            { id: "raise", label: "Raises now" },
            { id: "call", label: "Calls or folds" },
          ],
          items: [
            {
              id: "fours",
              label: "A-4, 5-4, K-4 suited",
              hands: "A4s, 54s, K4s",
              in: "raise",
              why: "Bottom pair on the flop. Not any more.",
            },
            { id: "boats", label: "J-J, 9-9, 4-4", hands: "JJ, 99, 44", in: "raise" },
            { id: "jacks", label: "A-J, K-J, Q-J", hands: "AJ, KJ, QJ", in: "call" },
            {
              id: "draws",
              label: "Q-T, T-8 suited",
              hands: "QT, T8s",
              in: "call",
              why: "They could raise. Most people with a draw would rather see the card.",
            },
          ],
          explain: "Lots of hands you beat are still here. They're just in the other pile.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["overpair", "check-raise"],
          kind: "act",
          prompt: "$75 more, with $165 behind it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Against trips and full houses you're drawing to two kings. And there's a river bet.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd be calling to beat a jack. A jack doesn't do this.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.6,
              verdict: "wrong",
              why: "It asks a question that's already been answered.",
            },
          ],
          explain:
            "What would change it: they'd done this with a draw before, or they were a maniac, or stacks were so short that a jack might shove. None of that's here.",
        },
      ],
    },
    {
      id: "jack-ten-raised",
      table: { spot: jackTenTwoPair },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "bluff-catcher"],
          kind: "act",
          prompt:
            "You flopped two pair and bet all three streets. The nit called, called, and makes it $160 on the [Qh].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Ace-king, king-nine, nine-eight all just got there. Queen-jack and queen-ten passed you too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You beat one pair and a bluff. Neither of those is a nit's river raise.",
            },
            { id: "raise", act: "allin", verdict: "wrong", why: "They'd apologise again." },
          ],
          explain:
            "$110 to win $349 is a 24% price. You could get three times that price and it would still be a fold, because you can't name a hand.",
        },
      ],
    },
    {
      id: "set-against-flush",
      table: { spot: eightsSet },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "outs",
          think: "read",
          concepts: ["out", "set"],
          kind: "number",
          prompt:
            "The third heart came and they check-raised. Say it's a flush. How many cards beat it?",
          hint: "The last eight, and anything that pairs the king, the five or the deuce.",
          answer: 10,
          within: 0,
          unit: "outs",
          explain: "One eight, three kings, three fives, three deuces. Ten.",
        },
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "$55 more into $176. What do you need?",
          answer: 24,
          within: 2,
          unit: "%",
          explain: "55 ÷ 231 is 24%. Ten cards out of 44 is 23%. On its own that's a hair short.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["implied-odds", "commitment"],
          kind: "act",
          prompt: "They have $285 behind, and you've never seen them slow down with a flush.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "It's a hair short on price, and they'll pay you another $285 when the board pairs. That's plenty.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Fill up one time in four or five, and get paid in full.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "A flush calls. You had ten cards for $55, and now you've got them for $340.",
            },
          ],
          explain:
            "Here the raise tells you you're behind and it's still a call, because your hand has somewhere to go. On a blank river, let it go, however pretty three eights look.",
        },
      ],
    },
    {
      id: "river-after-call",
      table: { spot: afterTheCall },
      tags: {
        level: 1,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "commitment"],
          kind: "act",
          prompt:
            "You called the $65 with aces and jacks. The river's the [7c] and they bet $250 into $430.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "This is the rule you agreed to when you called.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd be paying $250 to beat king-jack. Even if all six of them bet again, you win 24% and you need 27.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Queen-ten can't believe its luck.",
            },
          ],
          explain:
            "Some people do fire king-jack again here, and once in a while you'll be shown it. There still aren't enough of them next to queen-ten and fours. The turn call was good and so is this. They're the same plan. The expensive version is the one where you call $65 because it's cheap and then $250 because you called $65.",
        },
      ],
    },
    {
      id: "which-is-loose",
      tags: { level: 1 },
      questions: [
        {
          id: "loosest",
          think: "read",
          concepts: ["check-raise", "underbluff"],
          kind: "choice",
          prompt:
            "Four raises, all from the same ordinary rec. Which one is most likely to be one pair?",
          options: [
            {
              id: "flop",
              label: "Raises your flop bet from $12 to $28 on [Jd 7s 2c]",
              verdict: "best",
              why: "Early, small, dry. All four reasons still exist and curiosity is a big one.",
            },
            {
              id: "turn",
              label: "Calls the flop, then raises your turn bet",
              verdict: "wrong",
              why: "They could've done it for less a street ago.",
            },
            {
              id: "river",
              label: "Calls twice, then raises the river",
              verdict: "wrong",
              why: "That's the least bluffed thing in the building, and one pair isn't doing it for value either.",
            },
            {
              id: "check-back",
              label: "Checks back the flop, then raises the turn",
              verdict: "wrong",
              why: "It feels like a steal. But they'd have bet the flop when it was free to try.",
            },
          ],
          explain: "The later it is, and the more chances they let go by, the better the hand.",
        },
      ],
    },
    {
      id: "lines",
      tags: { level: 2 },
      questions: [
        {
          id: "passed-up",
          think: "read",
          concepts: ["line", "underbluff"],
          kind: "sort",
          prompt:
            "Each player just raised you. Had they already turned down a cheaper chance to do it?",
          buckets: [
            { id: "yes", label: "Yes, so believe it more" },
            { id: "no", label: "No, first chance they've had" },
          ],
          items: [
            {
              id: "checked-back",
              label: "You checked, they checked back, you bet the turn, they raised",
              in: "yes",
            },
            { id: "first-flop", label: "You bet the flop and they raised", in: "no" },
            {
              id: "call-call",
              label: "They called the flop and turn, then raised the river",
              in: "yes",
            },
            {
              id: "changed",
              label: "They called the flop, a third spade came, they raised your turn bet",
              in: "yes",
              why: "They passed on the flop. But you can also see what they were waiting for.",
            },
            {
              id: "checked-to-you",
              label: "Everyone checked the flop. You bet the turn, they check-raised",
              in: "yes",
              why: "They could have bet the turn themselves instead of hoping you would.",
            },
          ],
          explain:
            "Nearly every late raise is in the first pile. That's most of the reason late raises are strong.",
        },
      ],
    },
    {
      id: "small-bet-nit",
      tags: { level: 2 },
      questions: [
        {
          id: "does-it-change",
          think: "read",
          concepts: ["block-bet", "nit"],
          kind: "choice",
          prompt:
            "You bet $15 into $90 on the river with top pair, a little scared. A nit raises to $80. Your friend says, “You showed weakness, he's taking advantage.” What do you think?",
          options: [
            {
              id: "right",
              label: "He's right, small bets get attacked",
              verdict: "wrong",
              why: "By people who attack. Has this one ever?",
            },
            {
              id: "person",
              label: "It'd matter against someone who does that. This isn't one",
              verdict: "best",
              why: "A small bet gives a bluffer an idea. It doesn't give a nit one.",
            },
            {
              id: "never",
              label: "Bet sizes don't affect whether people bluff",
              verdict: "wrong",
              why: "They do. That's half of why the reg's raise a minute ago was a call.",
            },
          ],
          explain:
            "Your line decides whether there was a *reason* to bluff. The person decides whether they take it. You need yes twice.",
        },
      ],
    },
    {
      id: "waited-whole",
      table: { spot: waited, at: { street: "turn", acts: 0 } },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn-size",
          think: "choose",
          concepts: ["value-target"],
          kind: "act",
          prompt:
            "Start the ace-king hand from the turn. You checked the flop, they checked behind, and it's the [2h]. $23 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They had a chance to bet for you and didn't. Your turn.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Worse kings, eights and curious pairs all pay.",
            },
            {
              id: "big",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "Eights fold to $45, and you wanted the eights.",
            },
          ],
          explain:
            "Their check says no strong king and no set, most likely. Lots of pairs are still there to pay you.",
        },
        {
          id: "plan",
          think: "predict",
          concepts: ["value-bet", "underbluff"],
          kind: "choice",
          prompt:
            "They call $15. You're going to bet the river for value. What should you decide before you do it?",
          options: [
            {
              id: "size",
              label: "Whether they'll think it's a bluff",
              verdict: "wrong",
              why: "They're thinking about their own hand. You want calls anyway.",
            },
            {
              id: "raise",
              label: "What I'll do if they raise",
              verdict: "best",
              why: "It's a fold. Knowing that now is what makes the bet easy.",
            },
            {
              id: "check",
              label: "Whether to check instead, in case they raise",
              verdict: "wrong",
              why: "You'd give up every call from king-queen to avoid a fold that costs you nothing extra.",
            },
          ],
          explain:
            "“If I bet they might raise” isn't a reason not to bet. If their raises are honest, a raise is the cheapest bad news there is.",
        },
      ],
    },
    {
      id: "explain-the-line",
      tags: { level: 2 },
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["line", "gutshot"],
          kind: "say",
          prompt:
            "A loose rec calls your $15 on [Qs 9d 4c]. The turn's the [Kh] and they check-raise $40 to $120. Your friend says, “That line makes no sense, he'd have raised a set on the flop.” Explain what makes sense of it.",
          model:
            "“He didn't have it on the flop. Jack-ten was open-ended, he called, and the king made the nuts. King-nine and king-queen fit too: a pair that called and just became two pair. A set isn't the only good hand. Look at what the king did.”",
          points: [
            "You used the turn card to explain the timing",
            "You named jack-ten",
            "You named a pair that turned into two pair",
            "You allowed for them calling the flop looser than you would",
          ],
          explain:
            "Before “it makes no sense”, try “what would it make sense *for*?”. There's nearly always something.",
        },
      ],
    },
  ],
};

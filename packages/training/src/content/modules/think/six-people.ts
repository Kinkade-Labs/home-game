import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  aceKing,
  aceKingManiac,
  aceKingManiacSmall,
  aceKingNit,
  aceKingRec,
  aceKingRecSmall,
  aceKingReg,
  aceKingStation,
  aceKingWhale,
} from "./spots";

const riverRaise: Spot = {
  id: "think.aj-nit-river-raise",
  hero: "CO",
  cards: "Ah Jh",
  villains: {
    BTN: { type: "nit", notes: "Four hands played in two hours. No raises after the flop." },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jd 7s 2c", acts: "CO bet 15, BTN call" },
    turn: { card: "5h", acts: "CO bet 30, BTN call" },
    river: { card: "9d", acts: "CO bet 40, BTN allin" },
  },
};

const callDown: Spot = {
  id: "think.at-maniac-river",
  hero: "BB",
  cards: "As Td",
  villains: {
    BTN: {
      type: "maniac",
      notes: "Shown down three rivers tonight. Two of them were nothing at all.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 7c 3s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "9c", acts: "BB check, BTN bet 95" },
  },
};

const queenJackKing: Spot = {
  id: "think.qj-scare-nit",
  hero: "BTN",
  cards: "Qh Jh",
  villains: { BB: { type: "nit", notes: "Folded nines face up last hand when a queen came." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 8s 3h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Kd", acts: "BB check" },
  },
};
const queenJackStation = vary(queenJackKing, {
  id: "think.qj-scare-station",
  villains: {
    BB: { type: "station", notes: "Called a river with bottom pair and said “I knew it”." },
  },
});
const queenJackReg = vary(queenJackKing, {
  id: "think.qj-scare-reg",
  villains: { BB: { type: "reg", notes: "Folds second pair to a real turn bet. Has said so." } },
});

const ninesWhale: Spot = {
  id: "think.99-whale-stab",
  hero: "BTN",
  cards: "9s 9h",
  villains: { BB: { type: "whale", notes: "Third buy-in. Bets when it goes quiet." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7c 4s", acts: "BB check, BTN check" },
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "Jc", acts: "BB bet 15" },
  },
};

export const SIX_PEOPLE: Lesson = {
  id: "think.six-people",
  title: "Meet the table",
  asks: "Who's betting?",
  summary: "Six kinds of player, one river bet, and why the same $70 isn't the same $70.",
  teaches: ["nit", "reg", "rec", "station", "whale", "maniac"],
  needs: ["think.what-can-they-have"],
  steps: [
    {
      id: "seventy-dollars",
      title: "Seventy dollars",
      table: { spot: aceKing },
      blocks: [
        {
          kind: "text",
          text: "Ace-king. A king on the flop, two bets, two calls, nothing scary since. Then the river comes and the big blind, who's checked all day, slides out $70.\n\nYou've got top pair with the best kicker, and a stomach ache.",
        },
        {
          kind: "question",
          question: {
            id: "what-first",
            think: "read",
            concepts: ["range"],
            kind: "choice",
            prompt: "$70 to call, $175 in the middle. What's your answer?",
            options: [
              {
                id: "call",
                label: "Call. Top pair, top kicker",
                verdict: "fine",
                why: "It could be right. You'd be saying the same thing to six different people, though.",
              },
              {
                id: "fold",
                label: "Fold. They woke up",
                verdict: "fine",
                why: "Against someone you know nothing about, that's a sound guess. Most strangers who do this have it.",
              },
              {
                id: "who",
                label: "Hang on. Who is it?",
                verdict: "best",
                why: "That's worth more than your kicker.",
              },
            ],
            explain:
              "Your cards are ace-king whoever's in that seat. The pot's $175 whoever's in that seat. What the $70 **means** is the only thing that isn't, and it's the thing you're paying for.",
          },
        },
      ],
    },
    {
      id: "the-cast",
      title: "Six people you already know",
      blocks: [
        {
          kind: "text",
          text: "**The {nit}** is waiting for a hand and has brought a book. When the money goes in, they've got it.\n\n**The {reg}** plays a lot, raises instead of calling, and has noticed that you exist.\n\n**The {rec}** came to play, not to fold. Calls a lot, and bets big with big hands. Most of the room, and most of us.\n\n**The {station}** would like to see it, please.\n\n**The {whale}** plays nearly everything, for real money, and is having the best night of anybody here.\n\n**The {maniac}** bets because it's their turn.",
        },
        {
          kind: "question",
          question: {
            id: "who-is-this",
            think: "read",
            concepts: ["nit", "reg", "rec", "station", "whale", "maniac"],
            kind: "sort",
            prompt: "Who does that sound like?",
            buckets: [
              { id: "nit", label: "Nit" },
              { id: "reg", label: "Reg" },
              { id: "rec", label: "Rec" },
              { id: "station", label: "Station" },
              { id: "whale", label: "Whale" },
              { id: "maniac", label: "Maniac" },
            ],
            items: [
              {
                id: "fourth-pair",
                label: "Calls the river with fourth pair, smiling",
                in: "station",
              },
              { id: "hour", label: "Folds for an hour, then re-raises", in: "nit" },
              {
                id: "three-bets",
                label: "Bets three times, shows seven-high, bets the next hand too",
                in: "maniac",
              },
              { id: "jacks", label: "Limps all night, then makes it $20 with jacks", in: "rec" },
              {
                id: "button",
                label: "Raises to the same $10 each time, mostly from the late seats",
                in: "reg",
              },
              {
                id: "rebuy",
                label: "In two hands out of three, and rebuys without counting",
                in: "whale",
              },
            ],
            explain:
              "Each of these is a **lean**. Nits bluff now and then, maniacs get dealt aces as often as you do, and people have moods. Think of it as what you'd bet on, before you've seen better.",
          },
        },
      ],
    },
    {
      id: "same-seventy",
      title: "Four of them bet the $70",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "who-bets",
            title: "Same hand, same $70, new person",
            start: {
              table: { spot: aceKingNit },
              question: {
                id: "nit-seventy",
                think: "choose",
                concepts: ["nit", "range"],
                kind: "act",
                prompt: "First, the nit. Two river bets since Tuesday, and this is the third.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Eights, threes, fives. They called twice with a set and were too shy to raise it.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "You need K-Q to bet like this about one time in four. A nit checks K-Q and hopes.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.5,
                    verdict: "wrong",
                    why: "Nothing you beat calls. Nothing that beats you folds.",
                  },
                ],
                explain:
                  "There are nine ways to have a set here, and sixteen to have K-Q or K-J. For the call to be good they'd need to bet those worse kings about a quarter of the time. This is someone who bets when they have it.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Now it's the station. First bet they've made all night.",
                table: { spot: aceKingStation },
                question: {
                  id: "station-seventy",
                  think: "choose",
                  concepts: ["station"],
                  kind: "act",
                  prompt: "Three hours of calling, and now this. $70.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "They call with everything, so betting means something else entirely.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "They call light. That isn't the same as betting light.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.5,
                      verdict: "wrong",
                      why: "They will call. That's the problem.",
                    },
                  ],
                  explain:
                    "K-8, K-5, a set, ace-four that made a wheel straight. A station with K-Q does what it always does: checks, and calls you.\n\nThis catches a lot of people, because “loose” sounds like “weak”. Loose is about which hands they play. It says nothing about which ones they **bet**.",
                },
                shift:
                  "The nit has a short list and the station has a huge one, and you fold to both. What they share is the only thing that matters here: neither bets a worse king often enough.",
              },
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Now it's the reg. They like to call twice and then bet the river themselves. You've seen four of those this month: K-T, two pair, K-J, and K-T again.",
                table: { spot: aceKingReg },
                question: {
                  id: "reg-seventy",
                  think: "choose",
                  concepts: ["reg"],
                  kind: "act",
                  prompt: "$70 again, from the best player at the table.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "They're good, so it must be real? You've seen four of these, and ace-king beats three.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You need 29%. Worse kings alone get you well past that.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.5,
                      verdict: "wrong",
                      why: "K-T folds, and they were giving you $70 with it. Two pair doesn't fold.",
                    },
                  ],
                  explain:
                    "People get this one backwards. The reg's the strongest player of the six, so the bet looks the scariest.\n\nBut this one bets king-ten here on purpose, hoping a worse king or an eight pays, and you've watched it happen. Don't count on many bluffs: nobody was drawing to much on this board. They'll have two pair or a set some of the time as well, and the kings pay for it. If all you'd seen was one K-T bet after somebody checked, you'd be guessing. Betting into the person who's been betting is a different thing to do.",
                },
                shift:
                  "You folded to the loosest player at the table and you're calling the best one. How well they play didn't come into it. You were asking which hands they bet.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Now it's the maniac. Three river bets shown tonight: nothing, fours, and a straight.",
                table: { spot: aceKingManiac },
                question: {
                  id: "maniac-seventy",
                  think: "choose",
                  concepts: ["maniac"],
                  kind: "act",
                  prompt: "$70. Same as it was.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need to be good 29% of the time, and two of the last three were nothing much.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Eights, bad kings, and hands that never were. Plenty of it.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.5,
                      verdict: "wrong",
                      why: "The nothing folds, and you were beating the nothing. Take the $70 they've offered.",
                    },
                  ],
                  explain:
                    "They'll show you eight-five here sometimes, and it'll sting. They had a straight an hour ago too. You're not saying they've got nothing, you're saying it's nothing often enough.",
                },
                shift:
                  "“They'd only bet this if it beats me” turned into “they'd bet this with anything that felt like a hand”. You call the maniac and the reg for the same $70, but the reg picked which worse hands to bet. The maniac didn't pick.",
              },
            ],
            lesson:
              "Fold, fold, call, call. You didn't learn anything about your own hand in any of them. Each time you asked what this person does with K-Q, and with nothing, when they get to the river.",
          },
        },
      ],
    },
    {
      id: "inside-the-seventy",
      title: "What's in the $70",
      blocks: [
        {
          kind: "spectrum",
          title: "The hands that bet $70 on that river",
          rows: [
            {
              label: "Nit",
              parts: [
                { label: "Beats you", share: 80, tone: "value" },
                { label: "Worse king", share: 20, tone: "medium" },
              ],
            },
            {
              label: "Reg",
              parts: [
                { label: "Beats you", share: 35, tone: "value" },
                { label: "Worse king or an eight", share: 60, tone: "medium" },
                { label: "Nothing", share: 5, tone: "air" },
              ],
            },
            {
              label: "Rec",
              parts: [
                { label: "Beats you", share: 68, tone: "value" },
                { label: "Worse king", share: 27, tone: "medium" },
                { label: "Nothing", share: 5, tone: "air" },
              ],
            },
            {
              label: "Maniac",
              parts: [
                { label: "Beats you", share: 35, tone: "value" },
                { label: "Worse king or worse", share: 45, tone: "medium" },
                { label: "Nothing", share: 20, tone: "air" },
              ],
            },
          ],
          note: "Rough shares, to show the shape. You need about 29% of the bar to be hands you beat.",
        },
        {
          kind: "text",
          text: "Go back to your four questions and see what the person actually touched. Your goal's the same: win the pot if it's yours. The price is the same.\n\nWhat moved is what each part of their list **does**. Take K-J. A nit checks it and hopes. A rec might bet it. A reg bets it because you might call with worse, and a maniac bets it because the last street went fine. So the same bar has a different share of K-J in it each time, and that share is your answer.\n\nThe label's useful because it gives you a first guess at that before you've seen much. It won't tell you what your hand is worth or what the call costs. You still have to do those.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“He's a station, so I bet”",
          text: "Leave out the middle and the label starts playing the hand. Say the whole thing: “she's a station, **so her eights call**, so I bet.” If you can't fill in the middle, you don't have a read yet, just a nickname.",
        },
      ],
    },
    {
      id: "the-close-one",
      title: "The rec, where it's close",
      table: { spot: aceKingRec },
      blocks: [
        {
          kind: "text",
          text: "A rec bets good hands, and bets them bigger the more they like them. $70 says they like it. The question is whether they like it enough, or whether they're proud of K-Q.",
        },
        {
          kind: "question",
          question: {
            id: "rec-count",
            think: "read",
            concepts: ["rec", "combo"],
            kind: "sort",
            prompt: "Which side of ace-king is each of these on?",
            buckets: [
              { id: "beats", label: "Beats you" },
              { id: "loses", label: "You beat it" },
            ],
            items: [
              { id: "sets", label: "8-8, 5-5, 3-3", hands: "88, 55, 33", in: "beats" },
              {
                id: "two-pair",
                label: "K-8, and suited K-5, K-3, K-2, 8-5, 5-3",
                hands: "K8, K5s, K3s, K2s, 85s, 53s",
                in: "beats",
              },
              {
                id: "wheel",
                label: "A-4 suited",
                hands: "A4s",
                in: "beats",
                why: "Ace, two, three, four, five. Easy to miss, and they won't.",
              },
              { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "loses" },
            ],
            explain:
              "27 that beat you, 24 that don't. If they bet every one of these, you'd call without blinking. But plenty of recs check K-T here and hope you do too. You need nearly half of those kings to be betting $70.\n\nSo fold if you've never seen this person bet one pair into somebody on a river, and call if it's something they do. With no history at all, it's about even and nobody can laugh at you either way.",
          },
        },
        {
          kind: "compare",
          head: ["Who", "Their $70", "You"],
          rows: [
            ["Nit", "A set", "Fold"],
            ["Reg", "Two pair, or a worse king on purpose", "Call"],
            ["Rec", "A hand they like. Could be K-Q", "Close"],
            ["Station", "The first good hand they've had to bet", "Fold"],
            ["Whale", "Two pair, any king, or a feeling", "Call"],
            ["Maniac", "It was their turn", "Call"],
          ],
          note: "Before you've seen anything else. One hand you actually watched beats a whole row of this.",
        },
      ],
    },
    {
      id: "twenty-dollars",
      title: "Now they bet $20",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "smaller",
            title: "Does the size mean anything?",
            start: {
              table: { spot: aceKingRec },
              question: {
                id: "rec-deciding",
                think: "predict",
                concepts: ["rec"],
                kind: "choice",
                prompt:
                  "The rec's $70 once more. Three times now you've seen them call two bets and then lead a river this big: K-J, two pair, K-T. What does that do?",
                options: [
                  {
                    id: "nothing",
                    label: "Nothing. Those were other hands",
                    verdict: "wrong",
                    why: "Same line, same size, same person. It's the best evidence you've got.",
                  },
                  {
                    id: "fold-more",
                    label: "Makes it a fold: they bet good hands",
                    verdict: "wrong",
                    why: "K-J and K-T are good hands to them. They're also hands you beat.",
                  },
                  {
                    id: "call-now",
                    label: "Turns it into a call",
                    verdict: "best",
                    why: "The kings were the missing part. You need about 11 of the 24 to bet, and two of the three you've seen were kings.",
                  },
                ],
                explain:
                  "Three hands, remembered, just decided a $70 call. One wouldn't have: it says they can, and you need to know that they often do. This is why you watch when you've folded.",
              },
            },
            twists: [
              {
                id: "rec-twenty",
                changes: "size",
                from: "start",
                say: "Same rec, but the bet is $20.",
                table: { spot: aceKingRecSmall },
                question: {
                  id: "rec-twenty",
                  think: "choose",
                  concepts: ["rec", "bet-sizing-tell"],
                  kind: "act",
                  prompt: "$20 to call, $125 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need to win one time in seven, and this is what a nervous king looks like.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Ahead of the kings and eights, and it costs $20 to find out.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.35,
                      verdict: "fine",
                      why: "A weak king can often stand a bit more. So can the two pair you're hoping they don't have. If they shove, you're gone.",
                    },
                  ],
                  explain:
                    "“Bets them bigger the more they like them.” So they don't love this one. It's a weak king or an eight trying to buy a cheap finish.",
                },
                shift:
                  "With this person the number is part of the message. The hand that bets $20 and the hand that bets $70 aren't the same hand.",
              },
              {
                id: "maniac-twenty",
                changes: "player",
                from: "last",
                say: "Same $20, from the maniac.",
                table: { spot: aceKingManiacSmall },
                question: {
                  id: "maniac-twenty",
                  think: "read",
                  concepts: ["maniac", "bet-sizing-tell"],
                  kind: "choice",
                  prompt: "What does $20 tell you, compared with their $70?",
                  options: [
                    {
                      id: "weak",
                      label: "They're weaker this time",
                      verdict: "wrong",
                      why: "That was the rec. You've got no reason to think this one's sizes mean anything.",
                    },
                    {
                      id: "trap",
                      label: "It's a trap",
                      verdict: "wrong",
                      why: "Once in a while. You'd need to have seen them do it.",
                    },
                    {
                      id: "little",
                      label: "Not much. They pick numbers by feel",
                      verdict: "best",
                      why: "They bet $70 with nothing and $70 with a straight.",
                    },
                  ],
                  explain:
                    "You still call, and you'd have called $70. A size only talks if the person uses it to say something.",
                },
                shift:
                  "The play's the same as against the rec and the reason isn't. From the rec, the $20 was a message. From the maniac it's just a cheaper bet.",
              },
            ],
            lesson:
              "Ask who's betting **before** you ask what the size means. Some people's sizes talk. Some people's sizes are just numbers.",
          },
        },
      ],
    },
    {
      id: "a-loan",
      title: "The label's on loan",
      table: { spot: aceKingWhale },
      blocks: [
        {
          kind: "text",
          text: "Use the bucket until they show you something, and then use that. A nit who limps queen-six isn't a nit any more, whatever they look like. A maniac who's lost two stacks and gone quiet has changed too.\n\nThere's a seventh player, by the way: the one a {gto|solver} plays against. Never tired, never tilted, spots every mistake you make. They've never bought into our game.",
        },
        {
          kind: "question",
          question: {
            id: "whale-check",
            think: "read",
            concepts: ["whale"],
            kind: "choice",
            prompt:
              "The whale bets $70. They bet jack-high last time because it “felt right”. How should that sit with you?",
            options: [
              {
                id: "always",
                label: "Call. They've always got nothing",
                verdict: "wrong",
                why: "Right move, wrong size of belief. That's how you end up calling the next one with eights.",
              },
              {
                id: "call",
                label: "Call, and expect to be shown two pair now and then",
                verdict: "best",
                why: "Big bets still lean strong, even here. They don't lean far enough.",
              },
              {
                id: "fold",
                label: "Fold. They can't be bluffing twice running",
                verdict: "wrong",
                why: "The deck doesn't know what they did last hand, and they've probably forgotten.",
              },
            ],
            explain:
              "One hand is one hand. It moves you; it doesn't settle you. They play so many hands that there's plenty of two pair in there, and plenty of everything else.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Ask who's betting before you ask how good your hand is.",
    "The person changes one answer: what each of their hands does next.",
    "Someone who calls with anything can still be very fussy about what they bet.",
    "The label's a loan. Pay it back when they show you a hand.",
  ],
  drills: [
    {
      id: "spot-the-habit",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["nit", "reg", "station", "maniac"],
          kind: "sort",
          prompt: "Six things you noticed tonight. Who's the best first guess?",
          buckets: [
            { id: "nit", label: "Nit" },
            { id: "reg", label: "Reg" },
            { id: "station", label: "Station" },
            { id: "maniac", label: "Maniac" },
          ],
          items: [
            { id: "jacks", label: "Folded jacks face up on a queen-high flop", in: "nit" },
            {
              id: "blinds",
              label: "Raised your big blind four times from the button",
              in: ["reg", "maniac"],
              why: "Either would. See what they show down.",
            },
            {
              id: "fives",
              label: "Called $80 with fives on a board with three overcards",
              in: "station",
            },
            { id: "blind", label: "Raised without looking at their cards", in: "maniac" },
            { id: "top-up", label: "Lost $15, topped it straight back up to $200", in: "reg" },
            {
              id: "sixes",
              label: "Never raises, never folds, says “I have to see it”",
              in: "station",
            },
          ],
          explain:
            "One of these fits two people, and that's normal. The thing that separates them is a showdown, so hold the label loosely until you get one.",
        },
      ],
    },
    {
      id: "three-hands-watched",
      tags: { level: 2 },
      questions: [
        {
          id: "bucket",
          think: "read",
          concepts: ["rec", "station"],
          kind: "choice",
          prompt:
            "Three hands you watched from the same seat. Limped, called a raise, folded the flop. Limped, called, called again, folded to $50 on the turn. Raised to $18, bet every street, showed kings.\n\nBest guess so far?",
          options: [
            {
              id: "station",
              label: "Station",
              verdict: "wrong",
              why: "Close. But they folded twice after the flop, and stations are bad at that.",
            },
            {
              id: "rec",
              label: "Rec",
              verdict: "best",
              why: "Limps, calls, lets go when it's dear, bets big with big hands.",
            },
            {
              id: "nit",
              label: "Nit",
              verdict: "wrong",
              why: "Nits don't limp and call their way through an evening.",
            },
            {
              id: "maniac",
              label: "Maniac",
              verdict: "wrong",
              why: "One raise in three hands, with kings.",
            },
          ],
          explain:
            "The turn fold is the most useful thing here. You now know $50 can move them, and it's written nowhere on the label.",
        },
      ],
    },
    {
      id: "not-like-them",
      tags: { level: 1 },
      questions: [
        {
          id: "who-wouldnt",
          think: "predict",
          concepts: ["station"],
          kind: "choice",
          prompt:
            "Somebody check-raises the river as a bluff. Who's the least likely to be behind it?",
          options: [
            { id: "maniac", label: "The maniac", verdict: "wrong", why: "First suspect." },
            {
              id: "reg",
              label: "The reg",
              verdict: "wrong",
              why: "Not often, but they've thought about it.",
            },
            {
              id: "station",
              label: "The station",
              verdict: "best",
              why: "They call the rivers other people raise, king-high included. When a raise does come out of that seat, it's a hand calling wasn't good enough for.",
            },
            {
              id: "whale",
              label: "The whale",
              verdict: "wrong",
              why: "They'll do it once, for the story.",
            },
          ],
          explain:
            "Calling with anything isn't raising with anything. Think back over the river raises you've seen a station make: there are maybe two, and both were full houses or close to it. It's one of the clearest things anybody tells you all night. Believe it, thank them, fold.",
        },
      ],
    },
    {
      id: "one-of-two",
      tags: { level: 2 },
      questions: [
        {
          id: "call-which",
          think: "read",
          concepts: ["reg", "rec"],
          kind: "choice",
          prompt:
            "You've got one pair on a river where the hearts didn't come. It's $60 into $90 either way, so you need to be good 29% of the time. Which of these is closer to a call?",
          options: [
            {
              id: "rec",
              label: "The rec who bets big when they like it and checks when they miss",
              verdict: "wrong",
              why: "You've just been told which half this is.",
            },
            {
              id: "reg",
              label: "The reg who showed a missed draw on a river an hour ago",
              verdict: "best",
              why: "You know they can bet a miss. Now you need it to be about two times for every five hands that beat you.",
            },
            {
              id: "neither",
              label: "Neither. I'd want to see more before I called either one",
              verdict: "fine",
              why: "Fair. One missed draw says they bluff sometimes, and you need 29%. It still leaves the reg closer.",
            },
          ],
          explain:
            "The reg's the better player and you'd still rather be facing them here. “Good” and “bluffs” often come in the same person, and so do “bad” and “honest”. Whether you actually call the $60 depends on how often, and one hand can't tell you that.",
        },
      ],
    },
    {
      id: "what-next",
      tags: { level: 2 },
      questions: [
        {
          id: "want-to-see",
          think: "read",
          concepts: ["maniac", "read"],
          kind: "choice",
          prompt:
            "New player. They've raised five of the first eight hands and nobody's called. What do you most want to see next?",
          options: [
            {
              id: "more",
              label: "Whether they raise the next one",
              verdict: "wrong",
              why: "Six out of nine tells you what five out of eight did.",
            },
            {
              id: "buy-in",
              label: "How much they bought in for",
              verdict: "wrong",
              why: "It's a hint about something. Not about this.",
            },
            {
              id: "showdown",
              label: "What they turn over when somebody finally calls",
              verdict: "best",
              why: "Aces and seven-four look the same until then.",
            },
          ],
          explain:
            "Good cards come in bunches. Five raises could be a maniac or a normal person having a lovely start. One look at a hand is worth twenty minutes of counting.",
        },
      ],
    },
    {
      id: "wrong-label",
      tags: { level: 2 },
      questions: [
        {
          id: "which-hand",
          think: "read",
          concepts: ["nit", "read"],
          kind: "choice",
          prompt:
            "You've had someone down as a nit for an hour. Which of these should change your mind most?",
          options: [
            {
              id: "aces",
              label: "They re-raise, and show aces",
              verdict: "wrong",
              why: "That's a nit's favourite evening.",
            },
            {
              id: "six-five",
              label: "They call a raise and show 6-5 offsuit at the river",
              verdict: "best",
              why: "Nobody waiting for a hand calls it a hand.",
            },
            {
              id: "blinds",
              label: "They fold their big blind three times in a row",
              verdict: "wrong",
              why: "Everyone gets three bad hands in a row.",
            },
            {
              id: "talks",
              label: "They tell you they've been card dead",
              verdict: "wrong",
              why: "It may even be true. Showing you is better than telling you.",
            },
          ],
          explain:
            "You're looking for the hand your label says can't happen. A quiet hour can just be bad cards. Six-five offsuit is a choice.",
        },
      ],
    },
    {
      id: "nit-shoves-river",
      table: { spot: riverRaise },
      tags: {
        level: 1,
        players: ["nit"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt:
            "You bet all three streets with top pair. The nit, who hasn't raised after a flop all night, moves in for $105 more.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Sevens, fives, jack-nine. Pick any of them.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The price is lovely. They need to be bluffing or wrong one time in four, and you've no reason to think it's one in forty.",
            },
          ],
          explain:
            "“But I've got ace-jack” is a sentence about you. The nit has seen you bet three times and wants more money in. Show a friend your fold afterwards if it helps.",
        },
      ],
    },
    {
      id: "maniac-third-bet",
      table: { spot: callDown },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "nine",
          think: "read",
          concepts: ["maniac", "range"],
          kind: "choice",
          prompt:
            "The maniac's bet all three streets. The river's the [9c]. What did it do to their list?",
          options: [
            {
              id: "beat",
              label: "Put me behind. That completes straights",
              verdict: "wrong",
              why: "It completes two of them. Count what's still nothing.",
            },
            {
              id: "nothing",
              label: "Nothing at all",
              verdict: "wrong",
              why: "Not quite. Be honest about jack-eight, then call anyway.",
            },
            {
              id: "little",
              label: "Helped a few hands, left most of the junk as junk",
              verdict: "best",
              why: "Eight-six, jack-eight and ten-nine got there. K-Q, Q-J, 6-5 and A-6 didn't.",
            },
          ],
          explain:
            "Someone who bets every street brings every kind of hand to the river. That's the read doing its job: there's a lot of nothing here **because** they bet the flop and turn with it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["maniac"],
          kind: "act",
          prompt: "$95 to call, $226 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "It always feels real on the third one. Two of the last three weren't.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 30%. You decided this on the flop, when you didn't raise.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It folds the nothing and gets called by the something.",
            },
          ],
          explain:
            "Put a nit in that seat with the same three bets and it's a fold, for the same price, with the same hand. Both plays come from the same four questions.",
        },
      ],
    },
    {
      id: "nines-and-weather",
      table: { spot: ninesWhale },
      tags: {
        level: 1,
        players: ["whale"],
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
          concepts: ["whale"],
          kind: "act",
          prompt:
            "Two streets of checking, then the whale bets $15 into $21. “Bets when it goes quiet.”",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "There's a king and a jack, yes. There's also a person who can't stand silence.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Sevens, fours, and nothing much. You only need 29%.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "A jack calls. A king calls. You weren't trying to meet those.",
            },
          ],
          explain:
            "It went quiet and they bet. If this were a nit, you'd fold the same nines for the same $15 and be right again.",
        },
      ],
    },
    {
      id: "the-king-on-the-turn",
      tags: { level: 3, street: "turn", position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "qj-king",
        title: "A king falls, three people watch",
        start: {
          table: { spot: queenJackKing },
          question: {
            id: "nit",
            think: "choose",
            concepts: ["nit", "bluff"],
            kind: "act",
            prompt:
              "The nit called your $12 on [Tc 8s 3h] and checks the [Kd]. You've got queen-high and an open-ender. $45 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "A free card's fine. You're leaving a pot on the table that they'd like to give you.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "wrong",
                why: "$11 doesn't ask pocket nines anything.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "Nines, jacks and a ten all hate this card, and you've watched one of them fold. Eight outs if you're wrong.",
              },
            ],
            explain:
              "Named hand: nines, jacks, ace-ten. Does it fold? This person folded nines face up when a queen came. That's a bluff with a job.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "Same card. The big blind called a river with bottom pair and said “I knew it”.",
            table: { spot: queenJackStation },
            question: {
              id: "station",
              think: "choose",
              concepts: ["station", "free-card"],
              kind: "act",
              prompt: "They check. $45 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Look at the river for free. If you hit, they'll pay for all of this.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "wrong",
                  why: "Paying for a card you were being offered.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "wrong",
                  why: "You need folds and you've come to the wrong shop.",
                },
              ],
              explain:
                "The king scares people who think about what you have. This one's thinking about what they have.",
            },
            shift:
              "Your outs, the card and the pot are the same. Take away the folds and the bet's only job goes with them.",
          },
          {
            id: "reg",
            changes: "player",
            from: "start",
            say: "Now a reg, who's told the table they fold second pair to a real turn bet.",
            table: { spot: queenJackReg },
            question: {
              id: "reg",
              think: "choose",
              concepts: ["reg", "bluff"],
              kind: "act",
              prompt: "They check. $45 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Regs do check-raise turns, and you'd hate to be bet off eight outs.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "wrong",
                  why: "They said a **real** bet.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "Tens fold, eights fold, and when they don't you've got a hand to hit.",
                },
              ],
              explain:
                "Same bet as against the nit. Trust it a little less: people talk about their folds more than they make them, and what the nit did, you saw.",
            },
            shift:
              "Same play, weaker evidence. If the reg calls, change your mind faster than you would with the nit.",
          },
        ],
        lesson:
          "A new person doesn't always mean a new play. Sometimes it only changes how sure you are.",
      },
    },
  ],
};

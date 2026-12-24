import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { nines, ninesAceFive, ninesBigBet, ninesNit, ninesTurn } from "./spots";

const floating: Spot = {
  id: "facing-bets.queen-jack-float",
  stack: 300,
  hero: "BTN",
  cards: "Qh Jh",
  villains: { CO: { type: "reg" } },
  line: { pre: "CO raise 10, BTN call", flop: { cards: "9c 6h 2s", acts: "CO bet 12" } },
};

const topPairDrill: Spot = {
  id: "facing-bets.ace-jack-dry-flop",
  hero: "BB",
  cards: "Ac Jc",
  villains: { CO: { type: "rec", notes: "Bets most flops after raising." } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Js 7d 2h", acts: "BB check, CO bet 12" } },
};
const eightsNit: Spot = {
  id: "facing-bets.eights-nit-flop",
  hero: "BTN",
  cards: "8d 8h",
  villains: { UTG: { type: "nit", notes: "First hand they've raised since you sat down." } },
  line: { pre: "UTG raise 10, BTN call", flop: { cards: "Qs Tc 5h", acts: "UTG bet 18" } },
};
const comboDraw: Spot = {
  id: "facing-bets.seven-five-raise",
  hero: "BB",
  cards: "7h 5h",
  villains: {
    CO: {
      type: "reg",
      notes: "Has bet a third of the pot on every flop they've raised, eleven for eleven.",
    },
  },
  line: { pre: "CO raise 10, BB call", flop: { cards: "8h 6h 3c", acts: "BB check, CO bet 7" } },
};
const fives: Spot = {
  id: "facing-bets.set-wet-flop",
  stack: 300,
  hero: "BTN",
  cards: "5s 5d",
  villains: { HJ: { type: "rec" } },
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Jh 9h 5c", acts: "HJ bet 15" } },
};
const bottomPair: Spot = {
  id: "facing-bets.nine-over-queen",
  hero: "BTN",
  cards: "Kd 9d",
  villains: { CO: { type: "rec", notes: "Bets bigger when they like it." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "9s 6h 3d", acts: "CO bet 12, BTN call" },
    turn: { card: "Qc", acts: "CO bet 40" },
  },
};
const sixFive: Spot = {
  id: "facing-bets.six-five-ace-king",
  hero: "BB",
  cards: "6s 5s",
  villains: { BTN: { type: "unknown" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Ah Kd 8c", acts: "BB check, BTN bet 10" } },
};
const wetFlop: Spot = {
  id: "facing-bets.wet-flop-piles",
  hero: "BB",
  cards: "Kc Td",
  villains: {
    HJ: {
      type: "rec",
      notes: "Checks when they miss. Tonight that's been five times out of eight.",
    },
  },
  line: { pre: "HJ raise 10, BB call", flop: { cards: "Th 8h 5s", acts: "BB check, HJ bet 15" } },
};
const maniacFlop: Spot = {
  id: "facing-bets.fours-maniac",
  hero: "BB",
  cards: "7d 6d",
  villains: { BTN: { type: "maniac", notes: "Has bet every flop anyone has checked to them." } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Js 7h 3c", acts: "BB check, BTN bet 14" } },
};

const tens: Spot = {
  id: "facing-bets.tens-ace-flop",
  hero: "BTN",
  cards: "Tc Td",
  villains: {
    HJ: { type: "reg", notes: "Bets a third of the pot on ace-high flops. All of them." },
  },
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Ad 7s 3c", acts: "HJ bet 8" } },
};
const tensNit = vary(tens, {
  id: "facing-bets.tens-ace-flop-nit",
  villains: { HJ: { type: "nit", notes: "Checked four flops tonight and folded all four." } },
});
const tensBig = vary(tens, {
  id: "facing-bets.tens-ace-flop-big",
  line: { flop: { cards: "Ad 7s 3c", acts: "HJ bet 28" } },
});

export const theFlop: Lesson = {
  id: "facing-bets.the-flop",
  title: "They bet the flop",
  asks: "Continue with what?",
  summary: "Read the bet first. Then sort your hand: call, raise, or let it go.",
  teaches: ["float", "mdf"],
  steps: [
    {
      id: "ten-dollars",
      title: "Second pair and a $10 question",
      table: { spot: nines },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $300 each. The button makes it $10, you call from the big blind with [9d 8d], and the flop is [Kc 9s 4h]. You check. They bet $10 into $21.\n\nYou're about to look at your nine and wonder if it's good. Give it ten seconds. You've watched this person all night, so start with the bet.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets-ten",
            think: "read",
            concepts: ["c-bet", "range"],
            kind: "choice",
            prompt:
              "They bet most flops. Tonight they've turned over ace-high after an $8 bet and a set after a $25 one. So what does **$10** look like?",
            options: [
              {
                id: "king",
                label: "A king. People don't bet into king-high without one",
                verdict: "wrong",
                why: "That's true of someone who only bets when they connect. This one bets most flops, and most flops miss everybody.",
              },
              {
                id: "mixed",
                label: "Some kings, some small pairs, some ace-high",
                verdict: "best",
                why: "Someone who bets most flops has to be betting most of their hands. $10 hasn't ruled out much.",
              },
              {
                id: "nothing",
                label: "Ace-high or worse. With a king they'd have made it $25",
                verdict: "wrong",
                why: "The $25 was a set. A plain king is happy to bet $10 too, so don't throw the kings out.",
              },
            ],
            explain:
              "A {c-bet} from somebody who bets nearly every flop is old news. The same $10 from somebody who picks their spots would be a story. So before you judge your hand, ask two things about the bet: how often do they do this, and is this their big size or their small one?",
          },
        },
      ],
    },
    {
      id: "count-the-ten",
      title: "Write the list",
      table: { spot: nines },
      blocks: [
        {
          kind: "text",
          text: "Now make “some of this, some of that” into something you can use. They raised on the button: pairs, aces, big cards, a few suited things. Here's roughly what would then bet $10 on [Kc 9s 4h].",
        },
        {
          kind: "question",
          question: {
            id: "sort-ten",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "Where does each group stand against [9d 8d] right now?",
            buckets: [
              { id: "ahead", label: "Beats you" },
              { id: "behind", label: "You beat it" },
            ],
            items: [
              {
                id: "kings",
                label: "Kings: A-K down to K-T, K-9 suited",
                hands: "AK, KQ, KJ, KT, K9s",
                in: "ahead",
              },
              { id: "sets", label: "K-K, 9-9, 4-4", hands: "KK, 99, 44", in: "ahead" },
              { id: "pockets", label: "A-A, Q-Q, J-J, T-T", hands: "AA, QQ-TT", in: "ahead" },
              {
                id: "nines",
                label: "A-9, and Q-9, J-9, T-9 suited",
                hands: "A9, Q9s, J9s, T9s",
                in: "ahead",
                why: "Same pair, better {kicker}. Your eight isn't much of one.",
              },
              {
                id: "straight-draws",
                label: "Q-J, Q-T, J-T",
                hands: "QJ, QT, JT",
                in: "behind",
                why: "A {gutshot} and two cards higher than your nine. Behind, but kicking.",
              },
              { id: "ace-high", label: "A-Q, A-J, A-T", hands: "AQ, AJ, AT", in: "behind" },
              { id: "small-pairs", label: "8-8 down to 5-5", hands: "88-55", in: "behind" },
            ],
            explain:
              "94 beat you, 117 don't. Second pair with a bad kicker is ahead of a bit more than half of what bets $10 here. Run it all to the river and you win about 48% of the time.",
          },
        },
        {
          kind: "math",
          title: "What $10 asks for",
          lines: [
            { say: "The pot once you've called", sum: "21 + 10 + 10", is: 41, unit: "$" },
            { say: "So you need to win", sum: "10 / 41", is: 24, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "24% needed, 48% in hand. You won't get to collect all of that from the big blind, with two cards and two bets still to come. But a gap that size survives a lot of trouble. You're not folding.",
        },
      ],
    },
    {
      id: "three-piles",
      title: "Three piles",
      table: { spot: nines },
      blocks: [
        {
          kind: "text",
          text: "Forget nine-eight for a minute. Any hand you'd bring to this flop goes in one of three piles.\n\n**It likes the board.** Kings and sets. They call, and sometimes they raise.\n\n**It has a job.** Middle pairs take a normal bet once. Draws take a fair price.\n\n**It has nothing.** Now it needs a reason you could say out loud. “It's only $10” doesn't count.",
        },
        {
          kind: "question",
          question: {
            id: "your-piles",
            think: "choose",
            concepts: ["pot-odds", "backdoor"],
            kind: "sort",
            prompt: "Same person, same $10. Which of these stay in?",
            buckets: [
              { id: "stay", label: "Call or raise" },
              { id: "go", label: "Fold" },
            ],
            items: [
              { id: "set", label: "[4s 4d]", in: "stay" },
              { id: "top", label: "[Kh Th]", in: "stay" },
              {
                id: "sevens",
                label: "[7s 7c]",
                in: "stay",
                why: "Beats the ace-highs and the queen-jacks. One call, then see.",
              },
              {
                id: "gutter",
                label: "[Jh Th]",
                in: "stay",
                why: "Queens make the straight, a jack or ten can win, and there's already one heart out.",
              },
              {
                id: "eight-seven",
                label: "[8s 7s]",
                in: "go",
                why: "No pair, no draw, and one spade out there. About 18% if they let you see everything for free, which they won't.",
              },
              {
                id: "queen-six",
                label: "[Qd 6d]",
                in: "go",
                why: "Suited, sure. There isn't a diamond on the board.",
              },
            ],
            explain:
              "The line isn't “did I hit?”. Jack-ten missed and stays, because it has several real ways to win. Eight-seven missed and goes. Sevens didn't improve either, and they're fine for one bet of this size.",
          },
        },
      ],
    },
    {
      id: "nothing-with-a-reason",
      title: "When nothing gets to call",
      table: { spot: floating },
      blocks: [
        {
          kind: "text",
          text: "You called a $10 raise on the button with [Qh Jh] and missed. Calling anyway, meaning to win the pot later, is a {float}. It isn't loose or tight. It's paid for, or it isn't, by three things:\n\n- **Cards that let you carry on.** Here that's two overcards, and any heart or ten turns your hand into a draw. That's a {backdoor|backdoor draw}.\n- **A person who stops.** They bet the flop because they raised, then check the turn when somebody's still there.\n- **Your seat.** On the button you watch them quit first. From the big blind you have to guess.",
        },
        {
          kind: "question",
          question: {
            id: "which-float",
            think: "choose",
            concepts: ["float", "backdoor", "position"],
            kind: "choice",
            prompt:
              "This reg bets most flops and gives up on a good few turns. Suppose you'd had one of these instead. Which is the best call after [Qh Jh]?",
            options: [
              {
                id: "ace-four",
                label: "[Ac 4c]",
                verdict: "best",
                why: "An ace might be good, a club gives you the best flush draw, and it wins some showdowns by itself.",
              },
              {
                id: "king-four",
                label: "[Kd 4d]",
                verdict: "wrong",
                why: "One overcard and no diamond out there. When the turn's a blank you have nothing and no follow-up.",
              },
              {
                id: "five-three",
                label: "[5d 3d]",
                verdict: "fine",
                why: "A four makes you a straight, so it isn't nothing. But that's the only card you want, and a pair of fives wouldn't be good.",
              },
            ],
            explain:
              "Rank them by how many turn cards give you something to do. [Ac 4c] has any club and any ace. [Kd 4d] has three kings. [5d 3d] has four fours.",
          },
        },
      ],
    },
    {
      id: "why-raise",
      title: "What would a raise do?",
      table: { spot: nines },
      blocks: [
        {
          kind: "text",
          text: "Back to [9d 8d]. Somebody at the table always wants to raise here “to find out where I'm at”. Run it forward. You make it $35.",
        },
        {
          kind: "question",
          question: {
            id: "who-folds-to-raise",
            think: "predict",
            concepts: ["fold-equity", "showdown-value"],
            kind: "choice",
            prompt: "Which part of their $10 range folds to $35?",
            options: [
              {
                id: "worse",
                label: "Ace-high, queen-jack and the little pairs",
                verdict: "best",
                why: "Right, and those are the 117 hands you were beating.",
              },
              {
                id: "kings",
                label: "Weak kings, like K-T",
                verdict: "wrong",
                why: "Top pair on a flop with no draws, for $25 more? Most people here don't fold that.",
              },
              {
                id: "all",
                label: "Pretty much everything but a set",
                verdict: "wrong",
                why: "If that were true you'd raise any two cards. They aren't folding A-K to a big blind.",
              },
            ],
            explain:
              "A queen-jack or two will pay to see a card. Otherwise you'd find out, all right: the hands left are the ones that beat you. That's $35 for an answer you didn't want. A call keeps the 117 around, and most of them check the turn.",
          },
        },
        {
          kind: "text",
          text: "So who does raise? Two kinds of hand.\n\n**One that gets paid today.** [8s 8c] on [Kd 8d 7s]. Kings and diamonds will put money in now, and the next card might talk one of them out of it.\n\n**One that wins either way.** [Td 9d] on [Js 8d 3d], against somebody who bets every flop. Ace-king folds. If they call, fifteen cards make you a straight or a flush.\n\nNine-eight here folds nothing better and gets paid by nothing worse. When that's the answer, call or fold.",
        },
      ],
    },
    {
      id: "second-bet",
      title: "You called. They bet again.",
      table: { spot: ninesTurn },
      blocks: [
        {
          kind: "text",
          text: "Turn's the [2c]. Nothing happened. You check, and now it's $30 into $41.\n\nThe board didn't change, but the list did. Betting once was a habit. Betting twice, for three times as much, is a choice. The ace-highs and little pairs mostly stop here.",
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["pot-odds", "barrel"],
            kind: "act",
            prompt: "$30 to call, and the pot is $71 with their bet in it.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You called for the 117 hands you were beating. Most of them just left.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "“I beat them on the flop” was about the flop's list. This one is mostly kings, and there's a river bet behind it.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Kings that bet twice for value aren't folding to this, and nothing worse calls.",
              },
            ],
            explain:
              "Kings, sets, aces, and a few straight draws with ace-queen mixed in: you have about 20% against that, and you need 30%. Calling the flop and folding the turn isn't weak. You paid $10 for a spot where you were good about half the time, then the evidence changed.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Decide the next one now",
          text: "When you call with a middle pair, say what you'll do about a second bet *before* it comes. “Call $10, fold to a real turn bet” is a plan. Making it up on the turn is how $10 turns into $110.",
        },
      ],
    },
    {
      id: "defend-enough",
      title: "“But I have to defend”",
      blocks: [
        {
          kind: "text",
          text: "If you've read anything about poker you may have met this sum. It's called {mdf}, and it says how often you'd have to keep playing so that they can't profit by betting any two cards.",
        },
        {
          kind: "math",
          title: "Half the pot",
          lines: [
            { say: "Pot, divided by pot plus bet", sum: "21 / (21 + 10)", is: 68, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "So if you folded more than about one hand in three, a $10 bet with any two cards would make money on the spot. It's a yardstick for one bet. It knows nothing about position, or the turn, or what either of you raises with, so even a solver only uses it as a starting point. And what it protects you from is somebody who's bluffing a lot.\n\nThe nit in seat four isn't. Fold more than a third to them and nothing bad happens, because the bluffs you're guarding against aren't coming. The maniac isn't either, in the other direction, and folding a third to them is far too much.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Calling to be hard to push around",
          text: "“I can't let them run me over” is about you. Nobody at the table is keeping count. If you can't say which of *their* hands you're calling to beat, there isn't a reason yet.",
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
            id: "nine-eight",
            title: "Nine-eight on king-high",
            start: {
              table: { spot: nines },
              question: {
                id: "start",
                think: "choose",
                concepts: ["pot-odds", "showdown-value"],
                kind: "act",
                prompt: "The rec bets $10 into $21.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're ahead of about half of it and need to win a quarter.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Second pair takes one normal bet from someone who bets most flops.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.6,
                    verdict: "wrong",
                    why: "Folds what you beat, keeps what you don't.",
                  },
                ],
                explain: "The call you just worked out: 48% against 24%.",
              },
            },
            twists: [
              {
                id: "twenty-five",
                changes: "size",
                from: "start",
                say: "Same everything, but the bet is **$25**.",
                table: { spot: ninesBigBet },
                question: {
                  id: "twenty-five",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "pot-odds"],
                  kind: "act",
                  prompt: "$25 into $21, from the same rec.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The big one was a set last time. Kings and better make up most of this.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "The bet costs more and says more. Both of those are bad for you.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "You'd be trying to bluff the one size that says they love their hand.",
                    },
                  ],
                  explain:
                    "Take the kings, sets and aces plus a few queen-jacks: about 26% for you. The price went up to 35%. If they bet $25 with everything, you'd be back near 50% and calling. This one doesn't.",
                },
                shift:
                  "Your hand and the board didn't move. Two numbers did, in opposite directions: what you need went from 24% to 35%, and what you have went from 48% to 26%.",
              },
              {
                id: "ace-five",
                changes: "cards",
                from: "start",
                say: "Back to $10. You have [Ah 5h].",
                table: { spot: ninesAceFive },
                question: {
                  id: "ace-five",
                  think: "choose",
                  concepts: ["float", "out-of-position", "backdoor"],
                  kind: "act",
                  prompt: "Ace-high, one heart on the board. $10 to call from the big blind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "It misses the turn most of the time, and then you're first to act with ace-high.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "An ace, a heart, a two or three all help. If you've seen them bet once and quit, this becomes the better play.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "They bet kings here and don't fold them. It would need a different person.",
                    },
                  ],
                  explain:
                    "You have about 27% if every card came for free, and you need 24%. That's a pass on paper. But they get to bet again and you don't know when they're finished. On the button, against somebody who quits, the same cards are a good float.",
                },
                shift:
                  "The price is the same 24%. What changed is that ace-high isn't ahead of much *now*, so all of its value is on later streets, where you have the bad seat.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Nine-eight again. The button is a {nit} who's played three hands in an hour.",
                table: { spot: ninesNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "pot-odds"],
                  kind: "act",
                  prompt: "The nit bets the same $10.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Kings, sets, bigger pairs. Your nine beats almost none of what they open and then bet.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Cheap, and you have five cards that improve you. Just know it's the generous option, and you're done if they bet the turn.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.6,
                      verdict: "wrong",
                      why: "It might even work against a pair of tens. The rest of their hands have been waiting an hour for this.",
                    },
                  ],
                  explain:
                    "This one checked the flop they missed, so ace-queen mostly isn't in here. Against kings, sets and the bigger pairs you have about 16%, and the price is 24%. If they bet all their ace-queens too, it would be close.",
                },
                shift:
                  "The $10 is identical and so is your nine. All that moved is who put it there, and that took 48% down to 16%.",
              },
            ],
            lesson:
              "Three of those four were the same nine-eight against the same flop. $10 from a rec was a call, $25 from him was a fold, and so was $10 from the nit.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "How often do they bet here, and is this their big size? Answer that before you look at your pair.",
    "Middle pair calls a normal bet once. Know what you'll do about the second one before you call the first.",
    "A hand with nothing needs a reason you could say out loud. “It's only $10” isn't one.",
    "Raise to fold out better hands, or to get paid before the board turns ugly. Not to find out.",
  ],
  drills: [
    {
      id: "ace-jack",
      table: { spot: topPairDrill },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["giving-rope", "value-target"],
          kind: "act",
          prompt: "$12 into $21. You have top pair, ace kicker.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're ahead of nearly everything that bets.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "There's no draw to charge, and the hands you beat get to keep betting.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "fine",
              why: "K-J and Q-J pay you. Their sevens and ace-highs go away, though, and they were about to bet again for you.",
            },
          ],
          explain:
            "On a board this quiet there's no hurry. A raise is good against someone who calls with any jack and any pair; here you also want their nothing to stick around and try again.",
        },
      ],
    },
    {
      id: "six-five",
      table: { spot: sixFive },
      tags: {
        level: 1,
        players: ["unknown"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["float", "out-of-position"],
          kind: "act",
          prompt: "A stranger bets $10 into $21.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "No pair, no draw, wrong seat. This is what the fold button is for.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "What are you hoping comes? A six gives you a pair of sixes and a headache.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "Ace-king-high is the button's favourite flop. You'd be bluffing into the hands they raised with.",
            },
          ],
          explain:
            "About 10% against an ordinary button range. Lots of flops are like this, and the whole job is to be quick and cheerful about it.",
        },
      ],
    },
    {
      id: "news",
      table: { spot: maniacFlop },
      tags: {
        level: 1,
        players: ["maniac"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "worth",
          think: "read",
          concepts: ["c-bet", "maniac"],
          kind: "choice",
          prompt:
            "Every time it's been checked to this player tonight, they've bet. You check, and they bet $14. How much smaller did their range just get?",
          options: [
            {
              id: "lots",
              label: "A lot. $14 is two-thirds of the pot",
              verdict: "wrong",
              why: "Big for someone else. From this seat it's Tuesday.",
            },
            {
              id: "none",
              label: "Hardly at all. It's what they arrived with",
              verdict: "best",
              why: "They'd have done this with any two cards, so it can't tell you which two.",
            },
            {
              id: "some",
              label: "By about half, so jacks and better are likely",
              verdict: "wrong",
              why: "That would mean they check the other half. You haven't seen them check anything.",
            },
          ],
          explain:
            "An action somebody takes with everything removes nothing. Work from what they'd raise on the button, which for them is most of the deck.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["maniac", "giving-rope"],
          kind: "act",
          prompt: "You have [7d 6d] on [Js 7h 3c], and $14 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Second pair is well ahead of a range that includes half the deck.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You're ahead most of the time, and they'll go on betting the hands you beat.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "wrong",
              why: "It chases off the queen-highs. If they do come back over the top, you've turned an easy call into a hard spot.",
            },
          ],
          explain:
            "The one thing to settle now is the next bet. Against this person, a pair usually calls that too.",
        },
      ],
    },
    {
      id: "eights-nit",
      table: { spot: eightsNit },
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
          id: "flop",
          think: "choose",
          concepts: ["nit", "out"],
          kind: "act",
          prompt: "They raised under the gun and now bet $18 into $23.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They raised up front, then bet big on queen-ten. You're drawing to two eights.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd be hoping for exactly A-K, and it still has six outs plus the straight.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "A nit's first raise of the night isn't a pot you steal.",
            },
          ],
          explain:
            "Give them all the big pairs, queens, and half their ace-kings: you win about 16%, and the price is 31%. You called $10 to flop an eight. You didn't, so that's the end of it.",
        },
      ],
    },
    {
      id: "price-of-fifteen",
      tags: { level: 1 },
      questions: [
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "The pot's $25 and they bet $15. What share of the time does a call have to win?",
          hint: "Your call, divided by the pot with your call in it.",
          answer: 27,
          within: 2,
          unit: "%",
          explain:
            "$15 to play for 25 + 15 + 15 = $55. That's 27%. Most ordinary flop bets land between 20% and 33%, so a rough “about a quarter” is close enough at the table.",
        },
      ],
    },
    {
      id: "combo-draw",
      table: { spot: comboDraw },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "outs",
          think: "read",
          concepts: ["combo-draw", "out"],
          kind: "number",
          prompt:
            "You have [7h 5h] on [8h 6h 3c]. How many cards make you a straight or a flush on the turn?",
          hint: "Count the hearts. Then the fours and nines that aren't hearts.",
          answer: 15,
          within: 0,
          unit: "outs",
          explain:
            "Nine hearts, plus three fours and three nines that aren't hearts. Fifteen, with two chances to hit one.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["semi-bluff", "fold-equity", "c-bet"],
          kind: "act",
          prompt: "$7 into $21, from someone who's bet that on eleven flops out of eleven.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Against everything they raise you're a favorite. Really.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You're getting a lovely price. You just aren't using the fact that they mostly have nothing.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "best",
              why: "Their king-jacks fold on the spot, and when somebody calls you still have fifteen cards.",
            },
          ],
          explain:
            "Both reasons to raise turn up at once: a range that bets everything has plenty to fold, and your hand doesn't mind a call. You win about 62% against what this reg opens, before anybody folds.",
        },
      ],
    },
    {
      id: "set-of-fives",
      table: { spot: fives },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "goal",
          think: "goal",
          concepts: ["dynamic", "slowplay"],
          kind: "choice",
          prompt:
            "You have a set on [Jh 9h 5c] and they've bet $15 into $23. What do you want to happen?",
          options: [
            {
              id: "now",
              label: "Money in now, from jacks and draws that won't fold yet",
              verdict: "best",
              why: "They're both willing today. A heart or a ten can change that for either of them.",
            },
            {
              id: "trap",
              label: "Let them keep betting, and spring it on the river",
              verdict: "wrong",
              why: "Good plan on king-nine-four. Here a third of the deck stops them betting, or beats you.",
            },
            {
              id: "away",
              label: "Get the heart draws to fold",
              verdict: "wrong",
              why: "You're a big favorite over a flush draw. You'd like it to pay, and it will.",
            },
          ],
          explain:
            "The same set on a dry board can take its time. This board is about to move, so the best customers you'll have are the ones you have now.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-target", "dynamic"],
          kind: "act",
          prompt: "$15 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "J-J and 9-9 exist. That's six hands.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You'll still win a pot. You let the hearts in for the price they picked, and any heart or ten kills your action.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "best",
              why: "Any jack and any draw is still here at this price. That's who you're raising.",
            },
          ],
          explain:
            "Against the jacks, big pairs, nines and draws they'd bet, you win about 84% of the time. Build the pot while they still like their hand.",
        },
      ],
    },
    {
      id: "second-barrel",
      table: { spot: bottomPair },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["pot-odds"],
          at: { street: "flop", acts: 1 },
          kind: "act",
          prompt: "You have [Kd 9d] on [9s 6h 3d]. $12 into $23.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Top pair, king kicker, on nine-high. If this folds, what calls?",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You beat ace-high, the small pairs and the worse nines.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "fine",
              why: "Worse nines and sixes do pay some of the time. Tens and jacks pay too, and you'd rather they didn't.",
            },
          ],
          explain:
            "Top pair on a low flop, one bet, good price. Now the useful bit: which turn cards will make you regret it?",
        },
        {
          id: "queen",
          think: "choose",
          concepts: ["bet-sizing-tell", "scare-card"],
          kind: "act",
          prompt:
            "You called. The turn is the [Qc] and they bet $40 into $47. You've noticed they bet bigger when they like it.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's only one overcard, but it sits in half the hands they raise, and tens, jacks and kings already had you.",
            },
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Ace-high and pocket sevens have slowed down. What's left is a queen or a bigger pair.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "To make a queen prove it? They've just told you, with $40, that they'd be delighted to.",
            },
          ],
          explain:
            "Against queens, overpairs, sets and a stray draw you're at about 12%, and you need 31%. If this person bet $40 with sevens as well, it would be close. You've seen that they don't.",
        },
      ],
    },
    {
      id: "wet-piles",
      table: { spot: wetFlop },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "piles",
          think: "choose",
          concepts: ["wet", "pot-odds"],
          kind: "sort",
          prompt:
            "They check when they miss, and they've bet $15 into $21 on [Th 8h 5s]. Sort what you might be holding.",
          buckets: [
            { id: "raise", label: "Raise" },
            { id: "call", label: "Call" },
            { id: "fold", label: "Fold" },
          ],
          items: [
            {
              id: "eights",
              label: "[8c 8d]",
              in: "raise",
              why: "A set on a board where a heart, a nine or a seven changes everything.",
            },
            { id: "ten-eight", label: "[Tc 8c]", in: "raise" },
            {
              id: "king-ten",
              label: "[Kc Td]",
              in: "call",
              why: "Ahead of draws and worse tens, behind the big pairs. Raising folds the wrong half.",
            },
            {
              id: "queen-hearts",
              label: "[Qh 6h]",
              in: ["call", "raise"],
              why: "Nine hearts at a fair price. Raising is fine too if they can fold a ten.",
            },
            {
              id: "ace-five",
              label: "[Ac 5c]",
              in: "fold",
              why: "Third pair against somebody who has something when they bet.",
            },
            {
              id: "king-queen",
              label: "[Kd Qs]",
              in: "fold",
              why: "Two overcards that are drawing to one pair on a board full of draws.",
            },
          ],
          explain:
            "Because this person checks their misses, the bar for the middle pile goes up. Against the flop-bettor from earlier, ace-five calls once.",
        },
      ],
    },
    {
      id: "defending",
      tags: { level: 2 },
      questions: [
        {
          id: "who-for",
          think: "goal",
          concepts: ["mdf", "overfold"],
          kind: "choice",
          prompt:
            "A friend says: “You folded three flops in a row to the same nit. Half-pot bets, so you're meant to defend two times in three. He's printing money.” What do you tell him?",
          options: [
            {
              id: "right",
              label: "He's right. I should call the next one with anything decent",
              verdict: "wrong",
              why: "The next one will also be a hand. Calling doesn't turn a nit's bet into a bluff.",
            },
            {
              id: "bluffs",
              label: "That rule guards against bluffs, and this nit isn't making any",
              verdict: "best",
              why: "It's a number about someone betting any two cards. Has anyone ever seen him do that?",
            },
            {
              id: "raise",
              label: "Close. I should be raising him, not calling him",
              verdict: "wrong",
              why: "Raising is worse. He bets when he has it, so the raise gets called or re-raised.",
            },
          ],
          explain:
            "Two in three is the right answer to somebody who'd bet anything if you let them. Against a reg who watches how often you fold, remember it. Against a nit you're folding to good hands, three times running, which happens.",
        },
      ],
    },
    {
      id: "same-pair-three-people",
      questions: [],
      tags: {
        level: 3,
        players: ["reg"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      whatIf: {
        id: "tens",
        title: "Pocket tens, ace-high flop",
        start: {
          table: { spot: tens },
          question: {
            id: "reg",
            think: "choose",
            concepts: ["range-bet", "pot-odds"],
            kind: "act",
            prompt: "The reg bets $8 into $23, as they do on all of these.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "They'd bet this with kings, jack-ten and fours. The ace on the board isn't in their hand yet.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Cheap, in position, and ahead of nearly everything that hasn't got an ace.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "It folds the hands you beat and keeps the aces.",
              },
            ],
            explain:
              "They bet every hand they raised on this board. That's a long list, and plenty of it hasn't got an ace.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Same $8. The hijack is a nit who checks when they miss.",
            table: { spot: tensNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "out"],
              kind: "act",
              prompt: "$8 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "They don't bet without it, and an ace is what “it” is here. Two outs isn't a price for $8.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "It's only $8, and a ten comes about one time in 23. That's a lot of $8 bills.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.8,
                  verdict: "wrong",
                  why: "They won't fold the ace, and that's most of what's here.",
                },
              ],
              explain:
                "They told you how to read this by checking the other four times. When somebody's checks mean “I missed”, their bets mean “I didn't”.",
            },
            shift:
              "Nothing on the table moved. The reg's bet comes with every hand; the nit's comes with a pair of aces.",
          },
          {
            id: "bigger",
            changes: "size",
            from: "start",
            say: "Back to the reg. For once, they don't bet $8. They bet **$28**.",
            table: { spot: tensBig },
            question: {
              id: "bigger",
              think: "read",
              concepts: ["bet-sizing-tell", "range-bet"],
              kind: "choice",
              prompt: "What do you make of it?",
              options: [
                {
                  id: "same",
                  label: "The same hands as before, at a worse price",
                  verdict: "wrong",
                  why: "If it were the same hands they'd have used the same bet. They've left their habit on purpose.",
                },
                {
                  id: "different",
                  label: "A shorter list: mostly aces, plus a little air",
                  verdict: "best",
                  why: "A break from the routine is the most interesting thing a regular can do.",
                },
                {
                  id: "weak",
                  label: "They're trying to scare me off, so I'm good",
                  verdict: "wrong",
                  why: "Could be, with some of it. You can't tell from the size alone, and tens only beat that part.",
                },
              ],
              explain:
                "And then you fold tens, mostly. You need 35% and you no longer know that half their range is junk. If you find out they do this with air, write it down: that's worth more than this pot.",
            },
            shift:
              "The person's the same. What changed is that they stopped doing the thing they always do, so the read you had about $8 doesn't cover this.",
          },
        ],
        lesson:
          "Three bets, one pair of tens. What you're really pricing is how many of their hands make *this* bet.",
      },
    },
  ],
};

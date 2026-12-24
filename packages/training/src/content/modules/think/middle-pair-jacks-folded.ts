import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceEight, aceEightShallower, aceEightStation, aceEightTwenty } from "./spots";

/** The same hand from the other chair: you're the one with jacks. */
const yourJacks: Spot = {
  id: "think.jj-gets-raised",
  blinds: [2, 5],
  stack: 1300,
  hero: "HJ",
  cards: "Jh Jd",
  villains: { BB: { type: "nit", notes: "Has not raised a river since you've known them." } },
  line: {
    pre: "HJ raise 20, BB call",
    flop: { cards: "9c 8s 6h", acts: "BB check, HJ bet 20, BB call" },
    turn: { card: "Kc", acts: "BB check, HJ check" },
    river: { card: "2d", acts: "BB check, HJ bet 50, BB raise 420" },
  },
};

const betTwice = vary(aceEight, {
  id: "think.a8-they-bet-twice",
  line: { turn: { card: "Kd", acts: "BB check, HJ bet 60" }, river: null },
});

const kingNine = vary(aceEight, { id: "think.k9-same-line", cards: "Ks 9s" });

const whaleBets: Spot = {
  id: "think.98-whale-line",
  hero: "BB",
  cards: "9d 8d",
  stack: 400,
  villains: {
    CO: { type: "whale", notes: "Called $200 on a river with ace-high. Ace-high was good." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Tc 8s 4h", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "Kd", acts: "BB check, CO check" },
    river: { card: "2c", acts: "BB check, CO bet 25" },
  },
};

const queenJackAce: Spot = {
  id: "think.qj-ace-river",
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls with any pair once or twice. Bets an ace the moment they have one.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 6c 3h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 32, BB call" },
    river: { card: "Ac", acts: "BB check" },
  },
};

const onFlop = { street: "flop", acts: 2 } as const;
const onTurn = { street: "turn", acts: 2 } as const;

export const MIDDLE_PAIR: Lesson = {
  id: "think.middle-pair-jacks-folded",
  title: "One hand, all four questions",
  asks: "What does this look like at full speed?",
  summary: "Middle pair, a $50 bet, and a play most of the table never looks at.",
  teaches: ["bet-sizing-tell"],
  needs: ["think.one-street-ahead", "think.six-people"],
  steps: [
    {
      id: "flop",
      title: "Nothing special",
      table: { spot: aceEight, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, thirteen hundred each. A {rec} makes it $20 and you call in the big blind with [Ac 8c]. The flop's [9c 8s 6h]. You check, they bet $20.\n\nHere's what you know about them. They bet big hands on every street. They check rivers when they miss. And an hour ago they folded queens to a big raise, and showed everybody.",
        },
        {
          kind: "question",
          question: {
            id: "flop-move",
            think: "choose",
            concepts: ["range"],
            kind: "act",
            prompt: "$20 to call, $62 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Middle pair and an ace, for less than half the pot. They bet this with A-Q too.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ahead of the big cards, behind the big pairs. See what they do next.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.75,
                verdict: "wrong",
                why: "A-Q folds, and you were beating it. Jacks don't, and you weren't.",
              },
            ],
            explain:
              "What can they have? A raiser's hand: tens to aces, ace-king, king-queen, a few nines. One small bet hasn't taken much out of that. So you pay $20 and wait for a better clue.",
          },
        },
      ],
    },
    {
      id: "turn",
      title: "The clue is a check",
      table: { spot: aceEight, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "You call. The turn's the [Kc], which gives you the best club draw to go with your eight. You check, and this time **they check too**.\n\nIt's easy to be so busy hoping for a club that you miss it. That check is the most useful thing that happens in the hand.",
        },
        {
          kind: "question",
          question: {
            id: "crossed-off",
            think: "read",
            concepts: ["range"],
            kind: "pick",
            prompt:
              "“Bets big hands on every street.” Which of these did that check take out, mostly?",
            options: [
              {
                id: "ace-king",
                label: "A-K and K-Q",
                right: true,
                why: "They'd just hit. They'd have told you.",
              },
              {
                id: "sets",
                label: "9-9 and 6-6",
                right: true,
                why: "On a board with this many straights, they'd be in a hurry.",
              },
              { id: "aces", label: "A-A", right: true },
              {
                id: "jacks",
                label: "J-J and T-T",
                right: false,
                why: "They were betting until that king showed up. Now they'd like to go home.",
              },
              { id: "ace-queen", label: "A-Q", right: false, why: "It missed twice. It's done." },
            ],
            explain:
              "The top of the list's gone. Tens, jacks, queens, a nine, and hands that missed. When somebody's best hands would have bet and they didn't, there's a lid on what they can have. Remember the lid.",
          },
        },
      ],
    },
    {
      id: "river-read",
      title: "Question one: what can they have?",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "River [2d]. No club. You check, they bet $50 into $82. Go down the list one more time.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets-fifty",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "Where is each group now?",
            buckets: [
              { id: "betting", label: "Betting this $50" },
              { id: "checks", label: "Would check here" },
              { id: "gone", label: "Bet the turn" },
            ],
            items: [
              {
                id: "pairs",
                label: "J-J, T-T and Q-Q",
                hands: "JJ, TT, QQ",
                in: "betting",
                why: "You've checked twice. They've decided their pair's good.",
              },
              { id: "nine", label: "A-9 suited", hands: "A9s", in: "betting" },
              {
                id: "missed",
                label: "A-Q, A-J, Q-J suited",
                hands: "AQ, AJ, QJs",
                in: "checks",
                why: "They check rivers when they miss. You've been told.",
              },
              {
                id: "sevens",
                label: "7-7",
                hands: "77",
                in: "checks",
                why: "It would love a free showdown.",
              },
              { id: "kings", label: "A-K, K-Q, A-A", hands: "AK, KQ, AA", in: "gone" },
              { id: "sets", label: "9-9, 6-6", hands: "99, 66", in: "gone" },
            ],
            explain:
              "Twenty-one combos, and they're nearly one hand: a pair bigger than yours and smaller than the king. You won't often get a list this short.",
          },
        },
      ],
    },
    {
      id: "river-goal",
      title: "Question two: what do you want?",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "You've got a pair of eights and it's $50 to call. You'd need to win 27% of the time.",
        },
        {
          kind: "question",
          question: {
            id: "calling",
            think: "goal",
            concepts: ["showdown-value"],
            kind: "choice",
            prompt: "What's a call trying to do here?",
            options: [
              {
                id: "catch",
                label: "Catch a bluff",
                verdict: "wrong",
                why: "It would, if they had one. The hands that missed are the ones that check.",
              },
              {
                id: "best",
                label: "Win with the best hand",
                verdict: "wrong",
                why: "Which one? Tens, jacks, queens and nines all beat an eight.",
              },
              {
                id: "nothing",
                label: "Nothing we can name",
                verdict: "best",
                why: "Then it's the same problem as a bet with no job, seen from the other side.",
              },
            ],
            explain:
              "The eight that was worth $20 on the flop beats nothing that's betting now. Calling is the natural thing to do and it's the worst of your three choices.\n\nSo fold. That's a good fold, and most good players stop there. You've got ten seconds, though, and we've only answered two questions.",
          },
        },
      ],
    },
    {
      id: "river-predict",
      title: "Question three: what happens if?",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "text",
          text: "You know what they've got. So ask what **jacks** do with each thing you could do.",
        },
        {
          kind: "compare",
          head: ["You", "Jacks", "You end up"],
          rows: [
            ["Fold", "Win", "Down nothing more"],
            ["Call $50", "Win", "Down $50"],
            ["Raise to $150", "Sigh, call", "Down $150"],
            ["Raise to $250", "Hate it, and call too often", "Down $250, too often"],
            ["Raise to $420", "Fold", "Up the $132 in the middle"],
          ],
          note: "What this person does, going by what they've shown you. Tens, queens and nines feel the same way as jacks.",
        },
        {
          kind: "text",
          text: "And would they believe it? You called a flop from the big blind and kept checking. T-7 does that, waiting. So does a set, or a king that got shy. They've got one pair, and a number that would ruin the evening.",
        },
        {
          kind: "math",
          title: "How often does $420 have to work?",
          lines: [
            {
              say: "You risk $420 to win what's in the middle",
              sum: "82 + 50",
              is: 132,
              unit: "$",
            },
            { say: "It has to work", sum: "420 / (420 + 132)", is: 76, unit: "%" },
            {
              say: "If the 21 one-pair hands fold and 6 others call",
              sum: "21 / (21 + 6)",
              is: 78,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "So you've got room for about six stubborn hands. It isn't free money. It needs the list to be as short as you think, and this person to be able to put down a pair they like.",
        },
      ],
    },
    {
      id: "river-choose",
      title: "Question four",
      table: { spot: aceEight },
      blocks: [
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["bluff"],
            kind: "act",
            prompt: "$50 to call, $132 in the middle. So what's your play?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Good fold, and nothing to be embarrassed about. You read them right and lost the minimum.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "They show you jacks, and you say “I knew it”. You did.",
              },
              {
                id: "small-raise",
                act: "raise",
                to: 150,
                verdict: "wrong",
                why: "Right idea, wrong number. Jacks can find another hundred.",
              },
              {
                id: "big-raise",
                act: "raise",
                to: 420,
                verdict: "best",
                why: "The price jacks can't pay, from someone you've watched not pay it.",
              },
            ],
            explain:
              "Calling and raising both start from “they've got jacks”. One of them loses $50 to jacks and the other asks jacks a question.",
          },
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Checked the king, so no big hands. Bet the river, so not a miss. Tens, jacks, queens, a nine.",
            },
            {
              think: "goal",
              text: "My eight loses to all of that. I want it to fold, or I want out.",
            },
            { think: "predict", text: "$250, they pay. $420, they've shown me they can't." },
            { think: "choose", text: "$420. If they call, I nod and buy some more chips." },
          ],
        },
        {
          kind: "text",
          text: "Not everybody has to make this raise. Plenty of nights we wouldn't. But look at how you'd have missed it: you'd have found a decent fold and stopped looking.",
        },
      ],
    },
    {
      id: "what-if",
      title: "When it's a terrible idea",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "a8",
            title: "Ace-eight on the river",
            start: {
              table: { spot: aceEight },
              question: {
                id: "props",
                think: "predict",
                concepts: ["bluff"],
                kind: "choice",
                prompt:
                  "The $420 is standing on a few facts. Which one, if it's wrong, sinks it fastest?",
                options: [
                  {
                    id: "ace",
                    label: "You've got an ace with your eight",
                    verdict: "wrong",
                    why: "You could have a deuce with it. Nobody's going to see it if this works.",
                  },
                  {
                    id: "fold-pair",
                    label: "They can fold a pair they like",
                    verdict: "best",
                    why: "If that goes, you've found the hand perfectly and paid it $420.",
                  },
                  {
                    id: "two-dollars",
                    label: "It's exactly $420",
                    verdict: "wrong",
                    why: "$400 does the same. It has to be past what jacks will pay, that's all.",
                  },
                ],
                explain: "Now watch us take it away.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same cards, same bets. It's a {station}, who raised before the flop for the first time tonight.",
                table: { spot: aceEightStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "bluff"],
                  kind: "act",
                  prompt: "$50 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "They have the same jacks or better, and they've never put them down.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "When a station raises first and then bets, an eight isn't what they're beating.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 420,
                      verdict: "wrong",
                      why: "A lovely story, told to somebody who's looking at their own cards.",
                    },
                  ],
                  explain:
                    "The read's about the same, and so is what you'd like to happen. Only the third answer moved: jacks call. So the best play left is the boring one.",
                },
                shift:
                  "Fold, and mean it. You didn't lose your nerve. You lost the only reason to raise.",
              },
              {
                id: "twenty",
                changes: "size",
                from: "start",
                say: "Back to the rec. They bet $20 into the $82, not $50.",
                table: { spot: aceEightTwenty },
                question: {
                  id: "twenty",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "range"],
                  kind: "act",
                  prompt: "$20 to call, $102 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need to be right one time in six. This isn't a bet from someone who's sure.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Sevens, another eight, a hopeful ace. You beat some of this, at that price.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 420,
                      verdict: "wrong",
                      why: "$420 to win $102. And you'd be folding out hands you beat.",
                    },
                  ],
                  explain:
                    "$50 is what they bet when they think they're ahead. $20 is what they bet when they hope so. Tens can still be in there, and that's fine: you're paying $20 to see.",
                },
                shift:
                  "The smaller bet let weaker hands back onto the list, so your eight beats something again and calling has a job.",
              },
              {
                id: "shallower",
                changes: "depth",
                from: "start",
                say: "The $50 bet again, but you both sat down with $800.",
                table: { spot: aceEightShallower },
                question: {
                  id: "shallower",
                  think: "predict",
                  concepts: ["bluff"],
                  kind: "choice",
                  prompt: "Five hundred less behind. What does that do to the $420?",
                  options: [
                    {
                      id: "kills",
                      label: "Kills it. They're nearly committed now",
                      verdict: "wrong",
                      why: "They've put in $90 and have $710 left. That's a lot of evening to protect.",
                    },
                    {
                      id: "same",
                      label: "Very little. Jacks still hate $420",
                      verdict: "best",
                      why: "They're reading the number in front of them, and it's the same number.",
                    },
                    {
                      id: "shove",
                      label: "It means you have to shove instead",
                      verdict: "wrong",
                      why: "$760 to win $132 risks a lot more to fold the same hands.",
                    },
                  ],
                  explain:
                    "If the stacks were $250, that'd be different: $420 wouldn't exist, and the most you could threaten is a number jacks can call. Here it doesn't get in the way.",
                },
                shift:
                  "It looked like a big change and nothing moved. Same list, same goal, same answer from jacks. It's worth checking, and then it's worth leaving alone.",
              },
            ],
            lesson:
              "The person can kill it, and so can the size. The stacks only looked important. Four questions, asked again each time, tell you which is which.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Falling in love with it",
          text: "You'll want to do this again on Friday. Before you do: did their big hands really have a chance to bet and pass it up? Have you **seen** this person fold a pair? Two yeses, or just fold. Folding was never wrong.",
        },
      ],
    },
  ],
  takeaways: [
    "Read first. The $420 only exists because you knew it was jacks.",
    "If calling beats nothing, stop thinking about calling.",
    "Look at every option once, including the ones you won't take.",
    "Never seen them fold? Then you fold.",
  ],
  drills: [
    {
      id: "in-your-seat",
      table: { spot: yourJacks },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "belief",
          think: "read",
          concepts: ["nit", "range"],
          kind: "choice",
          prompt:
            "Now you're the one with jacks. You bet $50, and the nit in the big blind makes it $420. What would you have to believe to call?",
          options: [
            {
              id: "jacks-strong",
              label: "That jacks are near the top of what you can have here",
              verdict: "wrong",
              why: "They might be. The nit doesn't need to know that to have a straight.",
            },
            {
              id: "can-bluff",
              label: "That this nit turns a pair into a bluff here two times in five",
              verdict: "best",
              why: "$370 to win $552. That's what it costs to be curious.",
            },
            {
              id: "pushed",
              label: "That you can't let people push you off hands",
              verdict: "wrong",
              why: "You can, you know. Quite cheaply.",
            },
          ],
          explain:
            "Has not raised a river since you've known them. The clever bluff you've just learned about exists, and this isn't who does it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "$370 to call.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Straights and sets. Off you go." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd be paying to find out something you've been told for free.",
            },
          ],
          explain:
            "If it's one time in fifty that they've got ace-eight, good for them. You'd need it to be twenty in fifty.",
        },
      ],
    },
    {
      id: "no-check-this-time",
      table: { spot: betTwice },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt:
            "Same ace-eight, same rec, but it's the [Kd], and this time they bet it: $60 into $82. What's different about their list?",
          options: [
            {
              id: "top-still",
              label: "The big hands are still on it",
              verdict: "best",
              why: "The check was what took them off. There wasn't one.",
            },
            {
              id: "weaker",
              label: "It's weaker. They're scared of the king",
              verdict: "wrong",
              why: "Scared people check. That was the other version.",
            },
            {
              id: "same",
              label: "Nothing. It's the same person",
              verdict: "wrong",
              why: "Same person, new action, new list.",
            },
          ],
          explain: "A-K, K-Q, aces, sets. Everything you'd crossed off is back.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "$60 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Bets big hands on every street, and here's another street.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "An eight, no draw, first to act, and another bet on the way.",
            },
            {
              id: "raise",
              act: "raise",
              to: 300,
              verdict: "wrong",
              why: "That works on jacks that have checked. It doesn't work on A-K that's just got there.",
            },
          ],
          explain:
            "Three seconds, no drama. The fancy river was only possible because of a turn check, and most hands don't have one.\n\nIf it had been the king of clubs you'd call. Nine clubs to the best flush changes the sum. It doesn't change the read.",
        },
      ],
    },
    {
      id: "size-the-raise",
      table: { spot: aceEight },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["bluff"],
          kind: "size",
          prompt:
            "Your raise, their jacks. Slide it to where jacks say no and you're not risking more than you have to.",
          from: 0.4,
          to: 4,
          bands: [
            { upTo: 0.7, verdict: "wrong", why: "They call this with a shrug." },
            {
              upTo: 1.4,
              verdict: "wrong",
              why: "They hate it, and they call it. It's the most expensive place to stand.",
            },
            {
              upTo: 2.6,
              verdict: "best",
              why: "Around $400 to $500. The number's got a four on the front and it isn't friendly.",
            },
            {
              upTo: 4,
              verdict: "fine",
              why: "They fold, and they'd have folded for less. You're paying extra for the same answer.",
            },
          ],
          explain:
            "There are two prices in jacks' head: what they'll grumble and pay, and what they won't. A bluff has to clear the second one. Stopping in between is how you lose $250 with a good idea.",
        },
      ],
    },
    {
      id: "now-you-have-it",
      table: { spot: kingNine },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "want",
          think: "goal",
          concepts: ["value-bet", "range"],
          kind: "choice",
          prompt:
            "Same rec, same line, same $50 into $82. This time you've got [Ks 9s], two pair. What do you want tens and jacks to do?",
          options: [
            {
              id: "fold",
              label: "Fold, the same as last time",
              verdict: "wrong",
              why: "Last time you had an eight. Now you're the one they should be afraid of.",
            },
            {
              id: "call-raise",
              label: "Call a raise",
              verdict: "best",
              why: "Same hands across the table, and now you'd like them to stay.",
            },
            {
              id: "nothing",
              label: "Nothing. Just win the $50",
              verdict: "wrong",
              why: "It's nice, and there's more. They've got a pair they like.",
            },
          ],
          explain:
            "Their list hasn't changed by a single card you care about. Only your second answer has.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet"],
          kind: "act",
          prompt: "$50 to call, $132 in the middle.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd win. You'd also leave a hundred dollars sitting in front of somebody who'd have given it to you.",
            },
            {
              id: "raise-small",
              act: "raise",
              to: 160,
              verdict: "best",
              why: "The number jacks sigh at and pay. That was the wrong raise with an eight, for exactly that reason.",
            },
            {
              id: "raise-big",
              act: "raise",
              to: 420,
              verdict: "wrong",
              why: "You know what they do with this one. You were counting on it a minute ago.",
            },
          ],
          explain:
            "With the eight you wanted the number they can't pay. With two pair you want the biggest one they can. It's one read, used twice, and both sizes came from jacks.",
        },
      ],
    },
    {
      id: "which-fact",
      tags: { level: 2 },
      questions: [
        {
          id: "sinks-it",
          think: "predict",
          concepts: ["bluff", "slowplay"],
          kind: "choice",
          prompt:
            "Same ace-eight river. The person next to you leans over with one piece of news about your opponent. Which one makes you put the $420 away?",
          options: [
            {
              id: "winning",
              label: "“They're up six hundred tonight.”",
              verdict: "wrong",
              why: "People who are ahead tend to like staying ahead. If anything it helps.",
            },
            {
              id: "talk",
              label: "“They've been saying you never bluff.”",
              verdict: "wrong",
              why: "Wonderful. Please pass that on to them again.",
            },
            {
              id: "slowplay",
              label: "“They checked a set on the turn last week. Twice.”",
              verdict: "best",
              why: "The turn check took the monsters off the list. If they check monsters, it didn't.",
            },
          ],
          explain:
            "The whole plan sat on “their big hands would have bet”. Pull that one out and everything above it comes down.",
        },
      ],
    },
    {
      id: "how-often",
      tags: { level: 2 },
      questions: [
        {
          id: "half",
          think: "predict",
          concepts: ["bluff", "break-even"],
          kind: "number",
          prompt: "You bluff $90 into a $90 pot. How often does it have to work to break even?",
          hint: "What you risk, divided by what you risk plus what you win.",
          answer: 50,
          within: 2,
          unit: "%",
          explain:
            "$90 to win $90: half the time. The $420 needed 76% because it was risking about three times what was out there. Big bluffs need to be nearly sure. The next module does these sums properly.",
        },
      ],
    },
    {
      id: "whale-same-line",
      table: { spot: whaleBets },
      tags: {
        level: 2,
        players: ["whale"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "predict",
          think: "predict",
          concepts: ["whale", "bluff"],
          kind: "choice",
          prompt:
            "Middle pair again, and a turn that went check, check again. The whale bets $25 into $41. They once called $200 with ace-high. What happens if you make it $200?",
          options: [
            {
              id: "fold",
              label: "They fold a ten",
              verdict: "wrong",
              why: "They didn't fold ace-high.",
            },
            {
              id: "call",
              label: "They call, with a ten or worse",
              verdict: "best",
              why: "You've seen the receipt.",
            },
            {
              id: "raise",
              label: "They shove",
              verdict: "wrong",
              why: "Once in a while. Calling's more their style.",
            },
          ],
          explain:
            "Same line as the rec with jacks. The third answer is about the person, and this person doesn't leave.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["whale", "showdown-value"],
          kind: "act",
          prompt: "$25 to call, $66 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You'll be shown a ten sometimes. You'll be shown queen-high too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "They bet all sorts, and you need to be good 27% of the time.",
            },
            {
              id: "raise",
              act: "raise",
              to: 200,
              verdict: "wrong",
              why: "A bluff needs somebody who can fold.",
            },
          ],
          explain:
            "Against the rec, calling was the worst choice because the misses never bet. The whale bets the misses. So the call has a job again and the raise has lost one.",
        },
      ],
    },
    {
      id: "why-not-call",
      table: { spot: aceEight },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "goal",
          concepts: ["showdown-value", "range"],
          kind: "say",
          prompt:
            "A friend says: “I'd just call. It's only $50 and you've got a pair.” Explain, nicely, why that's the worst of the three.",
          model:
            "Go through what bets $50. Tens, jacks, queens, a nine. An eight beats none of them, and the hands it does beat check this river. So the $50 is gone nearly every time. Folding loses nothing more. Raising at least gives jacks a chance to go away.",
          points: [
            "You said what's betting, in groups",
            "You said where the hands you beat went",
            "You compared the call with the other two instead of only saying it's bad",
            "You were nice about it",
          ],
          explain:
            "“It's only $50” is about you. “An eight beats nothing that bets” is about them. If you can explain the difference to a friend, you've got it.",
        },
      ],
    },
    {
      id: "ace-comes",
      tags: { level: 2, players: ["rec"], position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "qj",
        title: "Queen-jack, flop to river",
        start: {
          table: { spot: queenJackAce, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "goal",
            concepts: ["value-bet"],
            kind: "choice",
            prompt: "Top pair on [Jd 6c 3h]. The rec checks. You bet $14 so that…",
            options: [
              {
                id: "sixes",
                label: "…sixes, tens and J-T call",
                verdict: "best",
                why: "“Calls with any pair once or twice.”",
              },
              {
                id: "over",
                label: "…ace-king and king-queen fold",
                verdict: "wrong",
                why: "Nice when it happens. It isn't where the money comes from.",
              },
              {
                id: "info",
                label: "…you find out where you are",
                verdict: "wrong",
                why: "You're on the button with top pair. You're here.",
              },
            ],
            explain: "Plenty of worse pairs, and you've been told they call.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "last",
            say: "They call. The turn is the [9h] and they check.",
            table: { spot: queenJackAce, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet"],
              kind: "act",
              prompt: "$49 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Safe. You'll miss a bet from the sixes and tens.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.65,
                  verdict: "best",
                  why: "“Once or twice.” This is twice.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$176 at a pair of sixes. They'll surprise you and fold.",
                },
              ],
              explain:
                "The nine gives J-9 two pair and T-8 an open-ender. The rest of the list is where you left it.",
            },
            shift: "One new card, one small worry, same customers.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "They call $32. The river is the [Ac], and they check.",
            table: { spot: queenJackAce },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "range"],
              kind: "act",
              prompt: "“Bets an ace the moment they have one.” $113 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "You're usually good, and very little that's worse can still call. Take the pot.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "J-T might pay $28. Everything else has used up its once or twice.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.75,
                  verdict: "wrong",
                  why: "Who's this for? Sixes were done, and the ace has finished off the tens.",
                },
              ],
              explain:
                "They checked, so it's probably not an ace, and you're probably ahead. Being ahead isn't enough. Somebody worse has to call, and this person calls twice.",
            },
            shift:
              "The read got better for you and the bet got worse. Winning the pot and winning another bet are two different questions.",
          },
        ],
        lesson:
          "Bet, bet, check. Nothing went wrong: the list of people who'd pay ran out one street before the hand did.",
      },
    },
  ],
};

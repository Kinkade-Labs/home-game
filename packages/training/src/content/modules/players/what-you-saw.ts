import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The station's check-raise is worked out from: J-J, 8-8, 4-4, J-8, J-4 suited and 8-4 suited
 * (23 combos; aces have about 23% against them). Limps and calls are players.ts's station.
 */
export const acesRaised: Spot = {
  id: "players.aces-raised",
  hero: "HJ",
  cards: "As Ac",
  villains: {
    BB: {
      type: "station",
      notes:
        "In three hours: limped or called about half the hands. Hasn't raised one, before or after the flop.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Js 8h 4s", acts: "BB check, HJ bet 10, BB raise 60" },
  },
};
export const acesRaisedManiac = vary(acesRaised, {
  id: "players.aces-raised-maniac",
  villains: {
    BB: {
      type: "maniac",
      notes: "Has raised five flops in two hours. The two you saw were 9-7 with no pair and a set.",
    },
  },
});
export const acesLedInto = vary(acesRaised, {
  id: "players.aces-led-into",
  line: {
    flop: { cards: "Js 8h 4s", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "3d", acts: "BB bet 40" },
  },
});
export const eightsRaised = vary(acesRaised, {
  id: "players.eights-raised",
  cards: "8d 8c",
});

/** Somebody who has never raised, raising first in. */
export const quietOpen: Spot = {
  id: "players.quiet-open",
  hero: "CO",
  cards: "Ah Jc",
  villains: {
    UTG: {
      type: "station",
      notes: "Been here an hour. Limps about half the hands. This is the first raise.",
    },
  },
  line: { pre: "UTG raise 12, HJ fold" },
};

const stationRiver: Spot = {
  id: "players.kq-river-raise",
  stack: 300,
  hero: "BTN",
  cards: "Kc Qd",
  villains: {
    BB: {
      type: "station",
      notes: "Called three streets with a pair of fives earlier. You've never seen them raise.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9d 4c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "7h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "9s", acts: "BB check, BTN bet 70, BB raise 200" },
  },
};

const nitSteal: Spot = {
  id: "players.steal-the-nit",
  hero: "BTN",
  cards: "Qh 9h",
  villains: {
    BB: {
      type: "nit",
      notes: "Gives up the big blind to almost any raise, usually before it's their turn.",
    },
    SB: { type: "nit", notes: "Hasn't played a hand since the pizza came." },
  },
  line: { pre: "UTG fold, HJ fold, CO fold" },
};

const nitStealCalled = vary(nitSteal, {
  id: "players.steal-called",
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 7c 2h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5s", acts: "BB check" },
  },
});

const foldsThreeBets: Spot = {
  id: "players.folds-three-bets",
  stack: 240,
  hero: "BTN",
  cards: "Ad 5d",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Raises a lot of hands, then lets most of them go when somebody re-raises. You haven't seen a river from them.",
    },
  },
  line: { pre: "CO raise 10" },
};
const foldsThreeBetsRiver = vary(foldsThreeBets, {
  id: "players.folds-three-bets-river",
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Qd 8d 3c", acts: "CO bet 12, BTN call" },
    turn: { card: "Ks", acts: "CO bet 30, BTN call" },
    river: { card: "9h", acts: "CO check" },
  },
});

export const WHAT_YOU_SAW: Lesson = {
  id: "players.what-you-saw",
  title: "Three kinds of knowing",
  asks: "How do I know that about them?",
  summary: "Sort what you think you know into saw it, worked it out and guessed.",
  teaches: ["read", "node"],
  steps: [
    {
      id: "aces",
      title: "They play everything",
      table: { spot: acesRaised },
      blocks: [
        {
          kind: "text",
          text: "Aces. You make it $10, the big blind calls, and you bet $10 at a flop of [Js 8h 4s]. They make it $60.\n\nYou know this person a bit. They've played about half their hands tonight, and some of those hands were terrible.",
        },
        {
          kind: "question",
          question: {
            id: "first-look",
            think: "read",
            concepts: ["read", "station"],
            kind: "choice",
            prompt: "What does “they play about half their hands” tell you about this raise?",
            options: [
              {
                id: "wide",
                label: "They could have anything, so aces are well ahead",
                verdict: "wrong",
                why: "They can call before the flop with anything. This is a different action, on a different street, and you haven't seen it before tonight.",
              },
              {
                id: "scared",
                label: "They have a draw and want you to fold",
                verdict: "wrong",
                why: "People who like calling call with draws. It's cheaper and they get to see the card.",
              },
              {
                id: "nothing",
                label: "Not much: calling a lot and raising a lot are different habits",
                verdict: "best",
                why: "You've measured how they get into pots. You haven't measured this.",
              },
              {
                id: "tilt",
                label: "They're bored and finally want some action",
                verdict: "wrong",
                why: "Could be. Then you'd want to have seen it once, and what you've seen is three hours of the opposite.",
              },
            ],
            explain:
              "Someone who plays every other hand does it by **calling**. So where do their raises come from? The few hands that were too good to just call with. Loose before the flop, and their raise is tighter than yours.",
          },
        },
      ],
    },
    {
      id: "what-raises",
      title: "What they raise",
      table: { spot: acesRaised },
      blocks: [
        {
          kind: "text",
          text: "Go through what a caller does with each hand here. King-jack? Calls, they've got a jack. Two spades? Calls. Ten-nine? Calls, very happily.\n\nTo find the raise, look for hands where calling would feel silly even to them.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-raise",
            think: "read",
            concepts: ["range", "combo", "station"],
            kind: "sort",
            prompt: "This person, this flop, your $10 bet. What do they do with each?",
            buckets: [
              { id: "raise", label: "Raises" },
              { id: "call", label: "Just calls" },
            ],
            items: [
              { id: "sets", label: "J-J, 8-8, 4-4", hands: "JJ, 88, 44", in: "raise" },
              {
                id: "two-pair",
                label: "J-8, and J-4 or 8-4 suited",
                hands: "J8, J4s, 84s",
                in: "raise",
              },
              {
                id: "jacks",
                label: "A-J, K-J, Q-J",
                hands: "AJ, KJ, QJ",
                in: "call",
                why: "Top pair, and a habit of calling. For this to be a raise they'd have to be somebody who raises top pair, and in three hours they've been handed plenty of chances.",
              },
              {
                id: "spades",
                label: "Spade draws like [Ks 7s] and [9s 6s]",
                hands: "Ks7s, Ks5s, Qs9s, Ts7s, 9s6s, 7s5s",
                in: "call",
              },
              { id: "straight-draws", label: "T-9", hands: "T9", in: "call" },
            ],
            explain:
              "23 combos raise, and every one of them has you beat. Aces win about 23% of the time from here. You'd be putting in $50 now, and with a pot that size the last $130 is coming too.\n\nCould ace-jack be in there once in a while? Sure. It has to be in there a lot before this is worth $180.",
          },
        },
        {
          kind: "question",
          question: {
            id: "fold-aces",
            think: "choose",
            concepts: ["station", "node"],
            kind: "act",
            prompt: "$50 to call, and $130 behind it.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "$20 lost with aces is a cheap hand. Plenty of people lose the other $180 as well.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Then what? They bet the last $130 on most turns and you're in the same place with less money. If you believe the raise, believe it now.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Great if they've raised king-jack. They haven't raised anything all night, and king-jack isn't where they'd start.",
              },
            ],
            explain:
              "Fold, and you're allowed to make a face. You'd need A-J, K-J and Q-J in there most of the time for aces to be in front (then you'd have about 57%). Nothing you've watched says they are.",
          },
        },
      ],
    },
    {
      id: "three-kinds",
      title: "Saw it, worked it out, guessed",
      blocks: [
        {
          kind: "text",
          text: "That fold rests on one fact: *no raise in three hours*. You were there. The rest you built on top.\n\nA {read} comes in three grades, and it helps to know which one you're holding.\n\n**Saw it.** They did this, on this street, with these cards.\n\n**Worked it out.** One step from something you saw. They called a river with third pair, so they aren't folding top pair there.\n\n**Guessed.** What people like them usually do. Useful, and you'll lean on it a lot. It goes in the bin the moment you see them do the other thing.",
        },
        {
          kind: "question",
          question: {
            id: "grade-them",
            think: "read",
            concepts: ["read"],
            kind: "sort",
            prompt: "Which kind of knowing is each of these?",
            buckets: [
              { id: "saw", label: "Saw it" },
              { id: "worked", label: "Worked it out" },
              { id: "guess", label: "Guessed" },
            ],
            items: [
              {
                id: "fives",
                label: "They called $80 on the river with a pair of fives",
                in: "saw",
              },
              {
                id: "no-bluff",
                label: "So bluffing them on rivers is a bad idea",
                in: "worked",
                why: "One step from the fives, on the same street. That's a good, short step.",
              },
              {
                id: "station",
                label: "They're a station",
                in: "guess",
                why: "One hand wearing a badge.",
              },
              {
                id: "hoodie",
                label: "Young, hoodie, knows the dealer: they'll bluff",
                in: "guess",
                why: "You've learned about a hoodie.",
              },
              {
                id: "folded-blind",
                label: "They folded their big blind six times running",
                in: "saw",
              },
              {
                id: "steal",
                label: "So raising their blind should work again",
                in: "worked",
              },
            ],
            explain:
              "The badge isn't useless. “Station” is a quick way to remember a bundle of habits. When it's your turn to act, unpack it: *what have I seen them do, here?* If the only thing that comes back is the word, you're guessing.",
          },
        },
      ],
    },
    {
      id: "note",
      title: "A note worth keeping",
      blocks: [
        {
          kind: "text",
          text: "“Loose.” Half the notes people keep in their heads look like that, and it's no help at all when they've just made it $60.\n\nA note you can use has three parts: **what they did, on which street, with what.** “Called $80 on the river with fifth pair.” Now you know what to do the next time you have a good king on the river, and the next time you have nothing.",
        },
        {
          kind: "compare",
          head: ["The note", "What it's good for"],
          rows: [
            ["“Loose”", "Nothing you can point at"],
            ["“Limps, then calls any raise”", "Raise their limps bigger, with good hands"],
            ["“Bet $90 on the river with a missed draw”", "Call their rivers a bit lighter"],
            ["“Just called a flop with a set”", "Their calls aren't safe. More on that next"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "best-note",
            think: "read",
            concepts: ["read", "node"],
            kind: "choice",
            prompt: "Same hand, four people telling you about it. Whose version would you want?",
            options: [
              {
                id: "crazy",
                label: "“That guy is crazy, he'll call with anything”",
                verdict: "wrong",
                why: "Anything, where? People who say this pay off his river raise twenty minutes later.",
              },
              {
                id: "lucky",
                label: "“He got there on the river again, unbelievable”",
                verdict: "wrong",
                why: "That's about the card. You want to know what he did before it came.",
              },
              {
                id: "turn",
                label: "“He called a big turn bet with a {gutshot}”",
                verdict: "best",
                why: "Street, action, cards. Next time you have a good hand on a turn, you know what to charge.",
              },
              {
                id: "type",
                label: "“He's a whale, get in there”",
                verdict: "fine",
                why: "It's a start: it says which chair to pay attention to. It doesn't say what to do on a turn.",
              },
            ],
            explain:
              "One exact decision, on one street, is called a {node}. People have leaks at nodes, seldom everywhere. A read about turns helps on turns.",
          },
        },
      ],
    },
    {
      id: "never",
      title: "What they've never done",
      table: { spot: quietOpen },
      blocks: [
        {
          kind: "text",
          text: "Now a note almost nobody keeps: the thing that *hasn't* happened.\n\nAn hour, about forty hands, a limp in half of them, and no raises. You never saw the cards, so you can't be certain. But most people get dealt an ace-jack, a king-queen or a pair of sevens at least once in forty hands: about two times in three. Whatever this person got, it didn't get raised.",
        },
        {
          kind: "question",
          question: {
            id: "their-first-raise",
            think: "read",
            concepts: ["range", "read"],
            kind: "choice",
            prompt: "First to act, they make it $12. What's most of this raise?",
            options: [
              {
                id: "normal",
                label: "Any normal raising hand: pairs, broadways, suited aces",
                verdict: "wrong",
                why: "That's a normal person's raise. This one has been limping those for forty hands.",
              },
              {
                id: "big",
                label: "Tens or better, ace-king, ace-queen suited",
                verdict: "best",
                why: "The hands that finally felt too good to limp.",
              },
              {
                id: "aces",
                label: "Aces or kings and that's it",
                verdict: "fine",
                why: "Some people really are like that. You don't know yet, so leave tens, jacks and ace-king in.",
              },
              {
                id: "change",
                label: "They've started mixing it up",
                verdict: "wrong",
                why: "People change. They don't usually do it on the one hand you're holding ace-jack.",
              },
            ],
            explain:
              "Half those hands were worth playing and none was worth a raise. Even for a stranger, a raise from first position is a decent hand; from this one, take the bottom off it. Against tens and up plus the big aces, your ace-jack wins about 28% of the time.",
          },
        },
        {
          kind: "question",
          question: {
            id: "ace-jack",
            think: "choose",
            concepts: ["domination", "station"],
            kind: "act",
            prompt: "And you, with [Ah Jc]?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The aces they have are better than yours, and an ace on the flop is how you'd find out.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You flop an ace and pay three streets to ace-king. That's the good result.",
              },
              {
                id: "raise",
                act: "raise",
                to: 40,
                verdict: "wrong",
                why: "Worse hands fold, tens and up don't. You'd be asking a question they've already answered.",
              },
            ],
            explain:
              "Against somebody who opens a normal range you'd play this hand. The cards are the same. What moved is one sentence: *I doubt this person raises ace-ten.*",
          },
        },
      ],
    },
    {
      id: "how-many-times",
      title: "Out of how many?",
      blocks: [
        {
          kind: "text",
          text: "A read gets better the more often you've seen it, and the easy thing to forget is what to divide by.\n\n“She's raised my blind twice” sounds like a war. Twice out of two is worth a look. Twice out of fourteen is somebody who got two hands.\n\nSo count the **chances** as well as the times. Then ask how often an ordinary person would do the same by luck.",
        },
        {
          kind: "math",
          title: "Somebody who plays half their big blinds",
          lines: [
            { say: "Folds two in a row", sum: "0.5 ^ 2", is: 25, unit: "%" },
            { say: "Folds four in a row", sum: "0.5 ^ 4", is: 6, unit: "%" },
            { say: "Folds six in a row", sum: "0.5 ^ 6", is: 1.6, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "lean-hardest",
            think: "read",
            concepts: ["read"],
            kind: "choice",
            prompt: "Four things you noticed tonight. Which would you put the most money on?",
            options: [
              {
                id: "two-raises",
                label: "They've check-raised twice",
                verdict: "wrong",
                why: "Out of how many flops? In three hours that could be two sets.",
              },
              {
                id: "six-folds",
                label: "They've folded their big blind six times out of six",
                verdict: "best",
                why: "An ordinary defender does that about once in sixty-four. You don't have to be certain to raise to $8.",
              },
              {
                id: "one-bluff",
                label: "They bluffed one river",
                verdict: "fine",
                why: "It proves they can, which is worth knowing. How often is still a blank.",
              },
              {
                id: "reputation",
                label: "Two people told you they're crazy",
                verdict: "wrong",
                why: "That's a read on two people who lost a pot.",
              },
            ],
            explain:
              "Once means *they can*. Three out of three means *they probably lean that way*. Six out of six is something you can bet a normal amount on. None of it means they'll do it next time, so keep watching while you're using it.",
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
            id: "aces",
            title: "Aces on J-8-4",
            start: {
              table: { spot: acesRaised },
              question: {
                id: "aces-start",
                think: "read",
                concepts: ["read", "node"],
                kind: "choice",
                prompt: "The aces again. You folded them. Which fact was holding that fold up?",
                options: [
                  {
                    id: "loose",
                    label: "They play half their hands",
                    verdict: "wrong",
                    why: "That's the fact that gets people to call.",
                  },
                  {
                    id: "never",
                    label: "Three hours, and this is their first raise",
                    verdict: "best",
                    why: "Take it away and aces are a different hand. Let's take it away.",
                  },
                  {
                    id: "size",
                    label: "$60 is a big raise",
                    verdict: "fine",
                    why: "It helps. Somebody who raises draws makes it $60 as well, though.",
                  },
                ],
                explain:
                  "One fact did most of the work, so that's the one to watch when something changes.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Somebody else is in the big blind: a {maniac}. Five raised flops in two hours, and one of the two you saw was 9-7 with no pair.",
                table: { spot: acesRaisedManiac },
                question: {
                  id: "aces-maniac",
                  think: "choose",
                  concepts: ["maniac", "node"],
                  kind: "act",
                  prompt: "Same $60. Now what?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Fold aces here and you'll fold all night. This raise has draws, jacks and air in it.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It lets the air bet again. It also lets every spade and straight draw see a card for less than it's worth, and there are a lot of those.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "$91 out there already and $180 to put in. Jacks and big draws won't go quietly at that price.",
                    },
                  ],
                  explain:
                    "A player like this raises T-9, Q-T, 7-6, any jack, plus the sets. Aces are about 75% against the lot. The money can go in.",
                },
                shift:
                  "The question was the same both times: what have I seen this person raise? One answer was “nothing”, the other was “nine-seven”. Your cards, the board and the $60 didn't change.",
              },
              {
                id: "lead",
                changes: "action",
                from: "start",
                say: "Back to the caller. This time they just call your flop bet. The turn is the [3d], and out of nowhere they bet $40 into $41.",
                table: { spot: acesLedInto },
                question: {
                  id: "aces-lead",
                  think: "choose",
                  concepts: ["station", "node"],
                  kind: "act",
                  prompt: "They've checked and called for three hours. Now they bet.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Reasonable. A bet from them is a good hand nearly every time. It's just that “good” to them includes ace-jack.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "A first bet is a smaller step than a first {check-raise}. They'd do this with a jack they like. If the river brings another big one, let it go.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "Jacks might fold and two pair won't. You turned a close spot into a bad one.",
                    },
                  ],
                  explain:
                    "Believe it, a bit less than the raise. Raising someone else's bet is the thing they never do. Betting their own hand when they like it is only something they seldom do. You need 33% to call and with their good jacks in there you have that.",
                },
                shift:
                  "It's still an action you haven't seen before, so it still means strength. But you'd be guessing if you treated all their unusual actions as the same one.",
              },
              {
                id: "eights",
                changes: "cards",
                from: "start",
                say: "Same caller, same $60 raise as at the start. You have [8d 8c].",
                table: { spot: eightsRaised },
                question: {
                  id: "eights",
                  think: "choose",
                  concepts: ["set", "station"],
                  kind: "act",
                  prompt: "$50 to call, $130 behind it.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Only three hands beat you: the three combos of jacks.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "They'll likely keep betting. You just risk a spade or a scary card slowing them down.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "They have two pair, a smaller set or, three times, jacks. None of that folds.",
                    },
                  ],
                  explain:
                    "The read is the same: a monster, or close to it. You just happen to have a better monster than most of theirs. You win about 69% against the hands that raise.",
                },
                shift:
                  "Nothing about them moved. “They only raise big hands” is a reason to fold aces and a reason to get it in with a set.",
              },
            ],
            lesson:
              "A read is about one action. When you change the person, ask again what you've seen. When you change your cards, the read stays where it was.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“They play anything, so they could have anything”",
          text: "The most expensive sentence at a home game. It's true of the *call before the flop*. Said about a raise, it points the wrong way.",
        },
      ],
    },
  ],
  takeaways: [
    "Ask which it is: did I see that, work it out, or guess it? A useful note says what they did, on which street, with what.",
    "How often they play and how often they raise are two different habits. Loose callers tend to have tight raises.",
    "Once says they can. To know how often, count the chances too.",
    "Notice what someone never does. The day they do it, believe them.",
  ],
  drills: [
    {
      id: "grades",
      tags: { level: 1 },
      questions: [
        {
          id: "grades",
          think: "read",
          concepts: ["read"],
          kind: "sort",
          prompt: "Tonight's thoughts. Which ones did you see?",
          buckets: [
            { id: "saw", label: "Saw it" },
            { id: "worked", label: "Worked it out" },
            { id: "guess", label: "Guessed" },
          ],
          items: [
            { id: "twenties", label: "Bought in with twenties, so plays for fun", in: "guess" },
            { id: "check-top", label: "Checked top pair on the river and showed it", in: "saw" },
            {
              id: "better",
              label: "So when they bet a river, it's better than top pair",
              in: "worked",
              why: "They showed you where top pair goes. It goes in the check.",
            },
            { id: "limp-aces", label: "Limped, got raised, re-raised, showed aces", in: "saw" },
            {
              id: "always-trap",
              label: "They always limp their big hands",
              in: "guess",
              why: "You saw it once. Once tells you they can, not how often they do.",
            },
          ],
          explain:
            "“Always” is the giveaway. One hand tells you *which* hands someone does something with. How often takes a lot longer.",
        },
      ],
    },
    {
      id: "keep-which",
      tags: { level: 1 },
      questions: [
        {
          id: "keep-which",
          think: "read",
          concepts: ["read", "node"],
          kind: "pick",
          prompt: "You can only remember so much. Which of these are worth the space?",
          options: [
            { id: "fold", label: "Folded top pair face up to a $120 river bet", right: true },
            {
              id: "loose",
              label: "Seems loose",
              right: false,
              why: "You'd have to see them do it anyway.",
            },
            {
              id: "bluff",
              label: "Bet all three streets, showed king-high when called",
              right: true,
            },
            {
              id: "bad-beat",
              label: "Lost with kings to a rivered flush",
              right: false,
              why: "That's the deck. How they played the kings might be worth keeping.",
            },
            { id: "limp", label: "Limps, and folds when somebody raises", right: true },
          ],
          explain:
            "The three to keep all say an action and a street. You could act on any of them tonight.",
        },
      ],
    },
    {
      id: "river-raise",
      table: { spot: stationRiver },
      tags: {
        level: 1,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-is-it",
          think: "read",
          concepts: ["station", "range"],
          kind: "choice",
          prompt: "You bet $70 at the river and they make it $200. What's the biggest group?",
          options: [
            {
              id: "nines",
              label: "A nine: A-9, T-9, 9-8",
              verdict: "best",
              why: "They called two streets with a pair of nines, because of course they did, and then a nine came.",
            },
            {
              id: "kings",
              label: "A king with a smaller kicker",
              verdict: "wrong",
              why: "They have plenty of those. Those call the $70.",
            },
            {
              id: "missed",
              label: "A missed draw like J-T trying to steal it",
              verdict: "wrong",
              why: "Somebody who has never raised isn't starting with jack-high.",
            },
          ],
          explain:
            "Calling with a pair of fives tells you about their calls. This is the action you've never seen, and there's an obvious hand for it.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["station"],
          kind: "act",
          prompt: "$130 more.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Two pair on a paired board, against a raise that hasn't happened all night.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“They're loose” is what you'd be telling yourself. Loose is why they had a nine on the river.",
            },
          ],
          explain:
            "The price is good (you need 24%). You don't have it. A call would need them to do this with K-J, and K-J has been a call since the day they learned the game.",
        },
      ],
    },
    {
      id: "does-it-apply",
      table: { spot: foldsThreeBets },
      tags: { level: 2, players: ["reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "re-raise",
          think: "choose",
          concepts: ["3-bet", "node"],
          kind: "act",
          prompt: "The cutoff made it $10. You're next, on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've watched them give up to this all night. Use it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "The hand plays well in position. You're leaving the easy money alone, though.",
            },
            {
              id: "raise",
              act: "raise",
              to: 32,
              verdict: "best",
              why: "Exactly the spot the read is about. When it doesn't work you still have an ace and a suit.",
            },
          ],
          explain:
            "The read is “raises, then folds to a re-raise”. That's this decision, word for word.",
        },
      ],
    },
    {
      id: "does-it-travel",
      table: { spot: foldsThreeBetsRiver },
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-helps",
          think: "read",
          concepts: ["node", "read"],
          kind: "choice",
          prompt:
            "Same reg. You called instead, missed your flush, and they check the river. How much does “folds to a re-raise” help you now?",
          options: [
            {
              id: "a-lot",
              label: "A lot: they fold to pressure",
              verdict: "wrong",
              why: "They fold hands before the flop when it costs another $22 to go on. This is a hand they've bet twice.",
            },
            {
              id: "none",
              label: "Hardly at all: that was a different decision",
              verdict: "best",
              why: "You have no read on their rivers. That isn't bad news, you just have to think about the usual reg instead.",
            },
            {
              id: "opposite",
              label: "They're due to call one",
              verdict: "wrong",
              why: "Nobody's keeping that count.",
            },
          ],
          explain:
            "A river bluff might still be right: a reg who bets twice and then checks has often given up. But that's an argument about rivers, and it has to stand up without anything you saw before the flop.",
        },
      ],
    },
    {
      id: "steal",
      table: { spot: nitSteal },
      tags: { level: 1, players: ["nit"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "steal",
          think: "choose",
          concepts: ["nit", "blinds"],
          kind: "act",
          prompt: "Folded to you on the button. Both blinds have been very quiet.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "$3 is sitting there and you've seen who's guarding it.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "It gives them a free look. They were going to fold.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "best",
              why: "You'll usually win it right here. When somebody does play back, let it go for $10.",
            },
          ],
          explain:
            "You're raising the people, and the cards are a spare. It's small money, it comes round every orbit, and it's about as well supported as a read gets.",
        },
      ],
    },
    {
      id: "steal-called",
      table: { spot: nitStealCalled },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-now",
          think: "read",
          concepts: ["nit", "node"],
          kind: "choice",
          prompt:
            "This time the big blind called, and called your $10 on the flop as well. What does “gives up their blind” say about the hand they have now?",
          options: [
            {
              id: "fold-again",
              label: "They're a folder, so one more bet should do it",
              verdict: "wrong",
              why: "A folder folds the bad ones. This is one they've kept, twice.",
            },
            {
              id: "real",
              label: "It's one of the good ones: they were picky about coming in",
              verdict: "best",
              why: "The more they fold first, the better what's left. A king, or a pair like nines or tens.",
            },
            {
              id: "nothing",
              label: "Nothing at all: it was about blinds",
              verdict: "fine",
              why: "Half right. It doesn't tell you what they do on turns. It does tell you what they brought.",
            },
          ],
          explain:
            "The same fact works twice: it says “raise” before the flop and “careful” after the call.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["nit", "bluff"],
          kind: "act",
          prompt: "They check the turn. You have queen-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You raised, you bet, they liked it both times. Queen-high can stop here.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "Eights and tens can live with $14. It's the price of one more look.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "fine",
              why: "Tens and eights would go. King-queen and king-jack stay, and there are about as many of those, so this only breaks even. An ace on the turn would have made it a good bet.",
            },
          ],
          explain:
            "The $35 bet needs to work 46% of the time, and it gets about that if every pair under the king folds. That's a lot of trouble for nothing much. The steal was the good part, and it cost $20.",
        },
      ],
    },
    {
      id: "fix-the-note",
      tags: { level: 2 },
      questions: [
        {
          id: "fix-the-note",
          think: "read",
          concepts: ["read", "node"],
          kind: "say",
          prompt:
            "You watched this: they called a $15 flop bet and a $45 turn bet with a flush draw, missed, and folded it face up to $30 on the river. Your note says “calls too much”. Fix it.",
          model:
            "Calls flop and turn with a flush draw, even $45 on the turn. Let a missed draw go for $30, which is what most people do. So charge the turn. I don't know yet what they do with a small pair on the river, and I'd want to see that before I bluff one.",
          points: [
            "It says what they called, and on which streets",
            "It says what they folded, and for how much",
            "There's something to do with it: bet the turn big",
            "It doesn't claim they fold rivers. You saw them fold nothing",
          ],
          explain:
            "The turn half is worth money tonight. The river half only tells you they don't call with jack-high. A river bluff needs the hands that *beat* you to fold, and you haven't seen one of those yet.",
        },
      ],
    },
    {
      id: "wrong-label",
      tags: { level: 2, players: ["nit"] },
      questions: [
        {
          id: "wrong-label",
          think: "read",
          concepts: ["nit", "read"],
          kind: "choice",
          prompt:
            "Twenty hands in, they've played two, so in your head they're a nit. Now they limp, call a $14 raise, and show queen-six offsuit at the end. What do you do with “nit”?",
          options: [
            {
              id: "keep",
              label: "Keep it: one odd hand doesn't undo twenty",
              verdict: "wrong",
              why: "You saw eighteen folds. They didn't come with a reason attached.",
            },
            {
              id: "drop",
              label: "Drop it: they had bad cards, and Q-6 is the first real evidence",
              verdict: "best",
              why: "A nit doesn't own a queen-six. Start again from here.",
            },
            {
              id: "sneaky",
              label: "Upgrade it: a nit who mixes it up",
              verdict: "wrong",
              why: "You're defending the label. It was only a guess and it's allowed to be wrong.",
            },
          ],
          explain:
            "Someone who plays a quarter of their hands still gets a spell of two or fewer in twenty about one time in eleven. With eight other people at the table, as often as not somebody's having one. A hand you watched all the way down is worth more than an hour of folds.",
        },
      ],
    },
  ],
};

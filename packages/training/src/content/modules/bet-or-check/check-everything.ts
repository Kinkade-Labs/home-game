import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { kingsOutFront, OUT, OUT_3BET, OUT_100 } from "./spots";

const toStation = vary(kingsOutFront, {
  id: "bet-or-check.kings-out-front-station",
  villains: {
    BTN: { type: "station", notes: "Checks behind with anything. Calls with anything too." },
  },
});
const aceHighFlop = vary(kingsOutFront, {
  id: "bet-or-check.kings-out-front-ace-high",
  line: { flop: { cards: "Ah 7c 2d", acts: "" } },
});
const shortStacks = vary(kingsOutFront, { id: "bet-or-check.kings-out-front-short", stack: 200 });
const stabbed = vary(kingsOutFront, {
  id: "bet-or-check.kings-out-front-stabbed",
  line: { flop: { cards: "Js 9s 2c", acts: "CO check, BTN bet 30" } },
});
const checkedBehind = vary(kingsOutFront, {
  id: "bet-or-check.kings-out-front-checked-behind",
  line: {
    flop: { cards: "Js 9s 2c", acts: "CO check, BTN check" },
    turn: { card: "3d", acts: "" },
  },
});

const ninesSet = vary(kingsOutFront, { id: "bet-or-check.nines-out-front", cards: "9c 9d" });
const comboDraw = vary(kingsOutFront, { id: "bet-or-check.qt-out-front", cards: "Qs Ts" });
const nothing = vary(kingsOutFront, { id: "bet-or-check.ak-out-front", cards: "Ad Kh" });

const acesPassive: Spot = {
  id: "bet-or-check.aces-passive-behind",
  hero: "HJ",
  cards: "Ah Ad",
  villains: {
    BTN: { type: "rec", notes: "Checked behind with top pair twice. Hasn't bet a flop all night." },
  },
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Tc 7s 4c", acts: "" } },
};

const missedBehind: Spot = {
  id: "bet-or-check.ak-checked-behind",
  hero: "CO",
  cards: "Ah Kh",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["stabs-when-checked-to"],
      notes: "Has bet every decent hand they've had tonight, at the first chance.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Td 8d 4c", acts: "CO check, BTN check" },
    turn: { card: "2s", acts: "" },
  },
};

const acesNit: Spot = {
  id: "bet-or-check.aces-nit-behind",
  hero: "UTG",
  cards: "As Ac",
  villains: { HJ: { type: "nit" } },
  line: { pre: "UTG raise 10, HJ call", flop: { cards: "9d 6s 2h", acts: "" } },
};

const queensThrough: Spot = {
  id: "bet-or-check.queens-three-streets",
  blinds: [2, 5],
  stack: 800,
  hero: "CO",
  cards: "Qc Qd",
  villains: {
    BTN: {
      type: "rec",
      tendencies: ["stabs-when-checked-to"],
      notes:
        "Bet $45 into $50 with ace-jack and showed it. Bet $12 into $45 with sevens and showed those too.",
    },
  },
  line: {
    pre: "CO raise 20, BTN call",
    flop: { cards: "Js 9s 2c", acts: "CO check, BTN bet 40, CO call" },
    turn: { card: "4h", acts: "CO check, BTN check" },
    river: { card: "4c", acts: "" },
  },
};

const reraisedFront: Spot = {
  id: "bet-or-check.ak-reraised-out-front",
  blinds: [2, 5],
  stack: 1000,
  hero: "SB",
  cards: "Ac Kd",
  villains: {
    BTN: { type: "rec", notes: "Calls a lot. Hardly ever bets unless they've got it." },
  },
  line: { pre: "BTN raise 20, SB raise 80, BTN call", flop: { cards: "Qh 8s 3d", acts: "" } },
};
const reraisedStabber = vary(reraisedFront, {
  id: "bet-or-check.ak-reraised-out-front-maniac",
  villains: { BTN: { type: "maniac", notes: "Two checks and their chips are already moving." } },
});

export const CHECK_EVERYTHING: Lesson = {
  id: "bet-or-check.check-everything",
  title: "Check your whole range",
  asks: "When should I check, even with aces?",
  summary: "When you're first, the board's moving, and they bet whenever you don't.",
  teaches: ["out-of-position"],
  needs: ["bet-or-check.bet-everything"],
  steps: [
    {
      id: "kings",
      title: "Kings, and you're first",
      table: { spot: kingsOutFront },
      blocks: [
        {
          kind: "text",
          text: "You raised [Kc Kd], the button called, and here comes [Js 9s 2c]. You have the best hand nearly always. You also have to act first, and they've been betting every time somebody checks to them.",
        },
        {
          kind: "question",
          question: {
            id: "kings-move",
            think: "choose",
            concepts: ["out-of-position", "check-raise"],
            kind: "act",
            prompt: "$47 in the middle, $780 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Four checks, four bets. They'll put the first chips in, and with hands that wouldn't have called you.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "fine",
                why: "Jacks, nines and spades call, so you make money. You also let the ace-sixes go, and tell the rest they're facing a real hand.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You're scared of the spades. They aren't scared of you, and everything you beat comfortably has left.",
              },
            ],
            explain:
              "Betting kings here is a perfectly good bet. Checking is better against **this** person, and you're not giving anything up: the money still goes in, they just start it.\n\nNow the bigger claim. In this seat, on this board, against them, you'd check a set as well. And a draw. And nothing.",
          },
        },
      ],
    },
    {
      id: "what-they-bet",
      title: "What comes in when you check",
      table: { spot: kingsOutFront },
      blocks: [
        {
          kind: "text",
          text: "This board makes people nervous. Two spades, a jack and a nine: whatever you've got, half the deck can ruin it. So when they have something and you check, they bet to “protect” it. And when they've got nothing, you just looked weak.",
        },
        {
          kind: "question",
          question: {
            id: "sort-stab",
            think: "predict",
            concepts: ["stab", "bet-sizing-tell"],
            kind: "sort",
            prompt: "You check. What does this rec do with each of these?",
            buckets: [
              { id: "big", label: "Bets big, $35 or so" },
              { id: "small", label: "Bets small, $15 or so" },
              { id: "check", label: "Checks behind" },
            ],
            items: [
              {
                id: "sets",
                label: "9-9, 2-2 and J-9",
                hands: "99, 22, J9",
                in: "big",
                why: "“Get those draws out of here.” They almost never check these.",
              },
              { id: "jacks", label: "A-J, K-J and Q-J", hands: "AJ, KJ, QJ", in: "big" },
              { id: "nines", label: "T-9 and 9-8", hands: "T9, 98", in: "small" },
              { id: "eights", label: "8-8 and 7-7", hands: "88, 77", in: "small" },
              {
                id: "qt",
                label: "Q-T, open-ended",
                hands: "QT",
                in: ["small", "big"],
                why: "A draw's usually small. A brave one isn't.",
              },
              {
                id: "ace-low",
                label: "A-6 and A-5 offsuit",
                hands: "A6o, A5o",
                in: ["check", "small"],
                why: "Some shrug, some take a poke. When you bet, they all fold.",
              },
            ],
            explain:
              "Compare it with betting. If you bet $30, the bottom group folds and you never hear from it. If you check, a good part of it puts money in, and the good hands tell you they're good by how much they bet.",
          },
        },
      ],
    },
    {
      id: "three-mistakes",
      title: "Three mistakes, all theirs",
      table: { spot: kingsOutFront },
      blocks: [
        {
          kind: "text",
          text: "Acting first is a bad seat because you have to decide knowing nothing. The check hands that problem over. Now they have to do something, and the ones who like to bet do it badly in the same three ways.\n\n**They bet too often.** Nines, sevens, ace-six, a feeling.\n\n**Their size talks.** Big means a hand they want to protect. Small means “please”. It isn't perfect, but it's a lot more than you knew a second ago.\n\n**When they check behind, they mean it.** They'd have bet a set. They'd have bet jack-nine. So if they don't, the best hands are gone, and the turn and river are yours to play.",
        },
        {
          kind: "question",
          question: {
            id: "behind",
            think: "read",
            concepts: ["capped"],
            kind: "choice",
            prompt: "Say they check behind. Which hand do you now worry about least?",
            options: [
              {
                id: "set",
                label: "A set of nines",
                verdict: "best",
                why: "On this flop it would have bet in a heartbeat. Its silence is the loudest thing you'll hear.",
              },
              {
                id: "eights",
                label: "Pocket eights",
                verdict: "wrong",
                why: "Pairs like this do check behind now and then, hoping for a cheap showdown.",
              },
              {
                id: "aq",
                label: "Ace-queen",
                verdict: "wrong",
                why: "That's a hand that checks. It's probably the most common one now.",
              },
            ],
            explain:
              "So all three answers help you: a big bet, a small bet, or no bet. When every reply tells you something, asking is cheap.",
          },
        },
      ],
    },
    {
      id: "same-money",
      title: "You didn't give up your kings",
      table: { spot: stabbed },
      blocks: [
        {
          kind: "text",
          text: "The worry is that checking wins a small pot with a big hand. Count it. They've bet $30, and there's a raise button.",
        },
        {
          kind: "math",
          title: "Two ways to play kings against a jack",
          lines: [
            { say: "You bet $30, they call", sum: "47 + 30 + 30", is: 107, unit: "$" },
            {
              say: "You check, they bet $30, you make it $120, they call",
              sum: "47 + 120 + 120",
              is: 287,
              unit: "$",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "raise-it",
            think: "choose",
            concepts: ["check-raise", "value-bet"],
            kind: "act",
            prompt: "$77 in the middle, $30 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You checked so they'd do this.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It keeps the pokes coming. On a calmer flop it would be best. Here, a spade or a ten can cost you your customers.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.85,
                verdict: "best",
                why: "Jacks and spades call. The hands with nothing go, and they've already paid $30 for the visit.",
              },
            ],
            explain:
              "The pot's nearly three times the size it would have been, and the $30 from ace-six is yours as well. Checking didn't make kings a small hand. It moved the betting to the person who does it worst.",
          },
        },
      ],
    },
    {
      id: "all-of-it",
      title: "Why check all of it?",
      table: { spot: kingsOutFront },
      blocks: [
        {
          kind: "text",
          text: "Kings, fine. Why the rest? Because the reason has nothing to do with your cards. They bet when you check, whatever you're holding.",
        },
        {
          kind: "compare",
          head: ["You have", "You bet", "You check, they bet"],
          rows: [
            ["[9c 9d]", "Jacks call", "Jacks bet, then call a raise"],
            ["[Qs Ts]", "A few folds", "More money in, and most of it folds to a raise"],
            ["[8h 8d]", "Who are you betting for?", "Call a small one, fold to a big one"],
            ["[7c 6c]", "$30 goodbye", "You lose nothing"],
          ],
        },
        {
          kind: "text",
          text: "And it's simple. You're first, it's them, it's that kind of board: check, then use your brain on what comes back. How to answer the small bet and the big bet gets a module of its own when we get to playing from the front.\n\nA solver checks a lot here too, for a different reason. It's keeping good hands in its checks so nobody can run it over. Yours don't need guarding against someone who isn't looking.",
        },
      ],
    },
    {
      id: "who-it-works-on",
      title: "Who does this work on?",
      table: { spot: kingsOutFront },
      blocks: [
        {
          kind: "text",
          text: "You need to know how often they bet, and people are bad at guessing. So we asked our bots, on this exact flop, with every hand they'd call your raise with.",
        },
        {
          kind: "compare",
          head: ["Behind you", "Bets if you check", "Stays if you bet $30"],
          rows: [
            ["{station|Station}", "1 in 8", "3 in 4"],
            ["{rec|Rec}, no read", "1 in 3", "3 in 4"],
            ["This rec", "6 in 10", "3 in 4"],
            ["{reg|Reg}", "6 in 10", "3 in 4"],
            ["{maniac|Maniac}", "7 in 10", "1 in 2"],
          ],
          note: "Bots, so read them as leans. The middle column is the one that moves.",
        },
        {
          kind: "question",
          question: {
            id: "new-rec",
            think: "choose",
            concepts: ["population-read", "out-of-position"],
            kind: "choice",
            prompt:
              "A rec you've never seen before sits down behind you. Same flop, same kings. What's your plan from the front?",
            options: [
              {
                id: "by-hand",
                label: "Bet my good hands, check the rest, and watch what they do",
                verdict: "best",
                why: "Two times in three the check gets checked. That isn't enough bets to hand them your whole range.",
              },
              {
                id: "check-all",
                label: "Check everything until they prove they don't bet",
                verdict: "fine",
                why: "You'll learn fast, which is worth something. It costs you a street with your good hands most of the time.",
              },
              {
                id: "bet-all",
                label: "Bet everything until they prove they fight back",
                verdict: "wrong",
                why: "Three in four stay for $30, and you're first on the turn with ten-high.",
              },
            ],
            explain:
              "Checking everything is something you **graduate to**, once you've seen this person bet at a few checks. Kings look after themselves in the meantime. It takes about an orbit of paying attention to other people's hands.",
          },
        },
      ],
    },
    {
      id: "one-question",
      title: "One question, two seats",
      blocks: [
        {
          kind: "text",
          text: "One friend tells you to bet your whole range. Another tells you to check it. They both win. They're answering the same question, **does this person mess up more when I bet, or when I check?**, about two different chairs.",
        },
        {
          kind: "compare",
          head: ["", "Bet it all", "Check it all"],
          rows: [
            ["You act", "Last", "First"],
            ["The flop", "Calm, or good for you", "Moving, makes them nervous"],
            ["If you bet", "They fold or just call", "They call or fold, sensibly"],
            ["If you check", "They check too", "They bet, with all sorts"],
            ["So the money's in", "Your bet", "Their bet"],
            ["It's over when", "They raise, trap, or bring a friend", "They stop betting"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "who-is-right",
            think: "predict",
            concepts: ["range-bet", "out-of-position"],
            kind: "choice",
            prompt:
              "You're first to act with your whole range, and the player behind you is quiet: checks when checked to, calls when you bet. Which friend do you listen to?",
            options: [
              {
                id: "neither-all",
                label: "Neither. Bet the hands they'll pay, check the rest",
                verdict: "best",
                why: "They don't bet for you, so checking it all earns nothing. They don't fold much, so betting it all burns money with your junk.",
              },
              {
                id: "check",
                label: "The checker. I'm first, so I check",
                verdict: "wrong",
                why: "Being first was never the reason. Someone betting was the reason, and nobody is.",
              },
              {
                id: "bettor",
                label: "The bettor. They're passive, so I bet it all",
                verdict: "wrong",
                why: "Passive callers are lovely when you have a hand. With seven-high you're paying them.",
              },
            ],
            explain:
              "Between the two policies is most of poker: some hands bet, some check, and you look at your cards. That's the next lesson.",
          },
        },
      ],
    },
    {
      id: "leaving",
      title: "How you'll know you've left",
      blocks: [
        {
          kind: "callout",
          tone: "trap",
          title: "Signs the check has stopped working",
          text: "- They've checked behind twice, and showed down a real hand both times.\n- You keep checking kings and seeing free turns and rivers.\n- The board is so quiet that nobody feels like protecting anything.\n- You're short enough that three ordinary bets get it all in.\n- You've started checking because it feels safe.",
        },
        {
          kind: "text",
          text: "That last one's sneaky. “I check everything from the front” sounds disciplined, and it's a comfortable place to hide when you don't want to put money in. The policy was only ever a bet that they'd bet. If they don't, take your kings and do it yourself.\n\nGood players argue about the exact line, by the way. Plenty would bet kings and sets here even against this person, since they get called so much, and check the rest. It's close with the big hands. It isn't close with the others.",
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
            id: "kings-front",
            title: "Kings, first to act",
            start: {
              table: { spot: kingsOutFront },
              question: {
                id: "start",
                think: "choose",
                concepts: ["out-of-position"],
                kind: "act",
                prompt: "[Js 9s 2c]. They've bet all four times they were checked to.",
                options: [
                  { id: "check", act: "check", verdict: "best", why: "Make it five." },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.65,
                    verdict: "fine",
                    why: "Good bet. The check does a bit better.",
                  },
                ],
                explain: "First, moving board, somebody who bets.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same kings, same flop. There's a {station} on the button.",
                table: { spot: toStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "value-bet"],
                  kind: "act",
                  prompt: "You're first.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They check behind, a spade comes, and you've sold them a card for nothing.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.65,
                      verdict: "best",
                      why: "Nines, jacks, sevens, spades and queen-ten all call. That's a crowd, so charge admission.",
                    },
                  ],
                  explain:
                    "This person bets about one flop in eight when you check, and calls three in four when you bet. Point your chips at the mistake.",
                },
                shift:
                  "The seat's just as bad and the board's just as jumpy. What disappeared is the person who bets, and they were the entire reason.",
              },
              {
                id: "ace-high",
                changes: "board",
                from: "start",
                say: "Your bettor is back. The flop is [Ah 7c 2d].",
                table: { spot: aceHighFlop },
                question: {
                  id: "ace-high",
                  think: "choose",
                  concepts: ["showdown-value", "static"],
                  kind: "act",
                  prompt: "Kings, one ace on the table, you're first.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Aces call you and sevens mostly don't. Get to the river cheaply, and let them bet a seven if they like.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.65,
                      verdict: "wrong",
                      why: "So that who calls? Everyone with an ace. You've found the gift again.",
                    },
                  ],
                  explain:
                    "Check, but this is about **your kings** and not about your range. On this board you'd bet ace-king yourself, since a quiet ace-high flop gets fewer pokes and nobody's rushing to protect anything.",
                },
                shift:
                  "Same check, new reason. On the jack-high board you checked everything because they'd bet. Here you'd bet your best aces, and kings check because they've turned into a hand that wants a cheap showdown.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "Back to [Js 9s 2c] and the bettor. You both sat down with $200.",
                table: { spot: shortStacks },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["spr"],
                  kind: "act",
                  prompt: "$47 in the middle, $180 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "They'll still bet, and you can still shove over it. You just don't need the help any more.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "$35 now, about $60 next, and what's left on the river. No tricks required.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$180 into $47. Nines and sevens leave, and you wanted them.",
                    },
                  ],
                  explain:
                    "The check-raise was a way of getting a deep stack in. With $180 behind, three normal bets do it, and none of them looks alarming. A check that gets checked behind costs you a third of your plan.",
                },
                shift:
                  "They still bet too much. The stacks moved, and with them how much the check can earn over simply betting.",
              },
            ],
            lesson:
              "“I check everything here” means: this seat, this kind of board, this person, this deep. Change one and ask again.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "First to act, moving board, somebody who bets when you don't: check all of it.",
    "Their bet, their size and their check behind all tell you something. Your bet tells them.",
    "You're not giving up big hands. You're letting them start the pot.",
    "When they stop betting, you start.",
  ],
  drills: [
    {
      id: "will-they-bet",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-bettors",
          think: "predict",
          concepts: ["stab"],
          kind: "sort",
          prompt: "You raised, you're first, you check. Does a bet usually come?",
          buckets: [
            { id: "yes", label: "Probably" },
            { id: "no", label: "Probably not" },
          ],
          items: [
            {
              id: "wet",
              label: "[Th 9h 5c], a rec who “doesn't let draws get there for free”",
              in: "yes",
            },
            {
              id: "ace",
              label: "[Ad 8s 3h], an ordinary rec",
              in: "no",
              why: "Nothing to protect and they think you've got the ace.",
            },
            { id: "maniac", label: "Any flop at all, a maniac", in: "yes" },
            {
              id: "station",
              label: "[Jc 9c 4d], a station",
              in: "no",
              why: "They'd love a free one.",
            },
            {
              id: "crowd",
              label: "[Kd 7s 2c], three quiet players behind you",
              in: "no",
              why: "Each of them is waiting for somebody else to do it.",
            },
            { id: "reg", label: "[Qs Ts 6d], a reg who's read about position", in: "yes" },
          ],
          explain:
            "Two things pull a bet out of people: a board that scares them and a habit of betting. You want at least one, and ideally both, before you check your whole range.",
        },
      ],
    },
    {
      id: "bet-check-pick",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-three",
          think: "choose",
          concepts: ["range-bet", "out-of-position"],
          kind: "sort",
          prompt: "You raised before the flop and one player called. What's your policy?",
          buckets: [
            { id: "bet", label: "Bet it all" },
            { id: "check", label: "Check it all" },
            { id: "pick", label: "Look at my hand" },
          ],
          items: [
            { id: "a", label: "Last to act, re-raised pot, rec, [Ks 8d 3c]", in: "bet" },
            { id: "b", label: "First to act, [Td 9d 6s], a maniac behind you", in: "check" },
            {
              id: "c",
              label: "First to act, [Td 9d 6s], a station behind you",
              in: "pick",
              why: "Bet what they'll call. They won't bet for you.",
            },
            { id: "d", label: "Last to act, nit in the blind, [Kh 6s 2d]", in: "bet" },
            {
              id: "e",
              label: "Last to act, one raise, rec in the blind, [As 7d 2c]",
              in: "pick",
              why: "Your hands want different bets here.",
            },
            {
              id: "f",
              label: "First to act, [Jh 8h 3s], a rec who bets when you check",
              in: "check",
            },
            {
              id: "g",
              label: "Last to act, [8h 7h 5c], a rec who called your re-raise",
              in: "pick",
              why: "Too much is about to change for one small bet to suit everything.",
            },
          ],
          explain:
            "Bet it all: you're last and they pay or fold. Check it all: you're first and they bet. The moment you can't say one of those cleanly, look at your cards. You'll be looking at your cards a lot.",
        },
      ],
    },
    {
      id: "which-mistake",
      table: { spot: checkedBehind },
      tags: { ...OUT, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "which",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "The rec who's bet every flop checked this one behind. The turn is the [3d]. What have they told you?",
          options: [
            {
              id: "no-big",
              label: "They don't have a hand they wanted to protect",
              verdict: "best",
              why: "Sets, jack-nine and good jacks bet that flop. This is ace-high, a small pair, the odd weak draw.",
            },
            {
              id: "trap",
              label: "They're waiting to spring something",
              verdict: "wrong",
              why: "On that flop, this person? They've bet a pair of fives tonight.",
            },
            {
              id: "nothing",
              label: "Not much, one check's just one check",
              verdict: "wrong",
              why: "From someone who checks a lot, sure. This is the first one all night.",
            },
          ],
          explain:
            "The less often somebody does a thing, the more it says when they do. Their first check of the evening is worth more than their fifth bet.",
        },
        {
          id: "turn-move",
          think: "choose",
          concepts: ["value-bet"],
          kind: "act",
          prompt: "You still have kings. $47.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "They might bet now that you've looked weak twice. It's a real option against a bettor, and we'll come back to it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Eights, a shy nine, ace-queen being stubborn. Their range is weak and yours looks weak, which is when pairs call.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "They've just told you they've nothing they love. Don't ask nothing-much for $70.",
            },
          ],
          explain:
            "Your flop check bought this: the best hands are out of the way and they think you've got ace-king.",
        },
      ],
    },
    {
      id: "aces-passive",
      table: { spot: acesPassive },
      tags: { ...OUT_100, level: 1, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["out-of-position", "value-bet"],
          kind: "act",
          prompt: "$23 out there. You're first with aces on a flop with clubs and straights about.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "This is the check-everything seat with the wrong person in the other one. They've passed on top pair twice.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Tens, sevens, eights, clubs. They won't bet any of it, and they'll call with all of it.",
            },
          ],
          explain:
            "Read the note, not the label. Most recs bet a wet flop when you check. This one's told you twice that they don't.",
        },
      ],
    },
    {
      id: "ak-checked-behind",
      table: { spot: missedBehind },
      tags: { ...OUT_100, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["capped", "bluff"],
          kind: "act",
          prompt: "You checked ace-king, they checked behind, and the [2s] changes nothing. $23.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Ace-king wins some showdowns against queen-high. You'd have to like checking and hoping.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "They'd have bet a ten or a good eight. Fives and threes don't enjoy $14, and you have six outs when a small pair stays.",
            },
            {
              id: "big",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "Most of what folds to $46 folds to $14. You've put $32 extra out there for a few more fives.",
            },
          ],
          explain:
            "This is what checking with nothing gets you. You didn't spend a chip on the flop, and now you know which half of their hands to bet at.",
        },
      ],
    },
    {
      id: "four-hands-front",
      tags: { level: 1, players: ["rec"] },
      questions: [],
      whatIf: {
        id: "all-of-them",
        title: "Same check, four hands",
        start: {
          table: { spot: ninesSet },
          question: {
            id: "set",
            think: "goal",
            concepts: ["check-raise"],
            kind: "choice",
            prompt: "You have a set of nines and you're about to check. What's the check for?",
            options: [
              {
                id: "raise",
                label: "They bet a jack, I raise, and the jack can't let go",
                verdict: "best",
                why: "Two bets from the same hand, on the first street.",
              },
              {
                id: "hide",
                label: "Nobody expects a set to check, so I'm hidden",
                verdict: "wrong",
                why: "You're hidden either way. What matters is what they do about it.",
              },
              {
                id: "safe",
                label: "The board's scary and I want to see a turn first",
                verdict: "wrong",
                why: "The scary board is the reason to want the money in **now**. The check gets it in, if they bet. This one does.",
              },
            ],
            explain: "You're checking because a bet's coming. If it weren't, you'd bet the set.",
          },
        },
        twists: [
          {
            id: "draw",
            changes: "cards",
            from: "start",
            say: "You have [Qs Ts]: a flush draw and a straight draw together.",
            table: { spot: comboDraw },
            question: {
              id: "draw",
              think: "goal",
              concepts: ["combo-draw", "fold-equity"],
              kind: "choice",
              prompt: "And now what's the check for?",
              options: [
                {
                  id: "raise-folds",
                  label: "They bet with little, I raise, and little folds",
                  verdict: "best",
                  why: "There's another $30 in the middle and more hands in there that can't stand a raise.",
                },
                {
                  id: "free",
                  label: "A free card, so I can hit before I pay",
                  verdict: "fine",
                  why: "You might get one. But they bet nearly every time, so plan for the bet.",
                },
                {
                  id: "fold",
                  label: "Getting out cheaply when they bet",
                  verdict: "wrong",
                  why: "Fifteen cards make you a straight or better. Nobody's getting out.",
                },
              ],
              explain:
                "A draw likes folds and loves bigger pots with folds in them. Checking to a bettor gets you both.",
            },
            shift:
              "The set wanted them to stay and the draw wants them to go. One check sets up both, because either way they put the first $30 in.",
          },
          {
            id: "air",
            changes: "cards",
            from: "last",
            say: "[Ad Kh]. No pair, no draw.",
            table: { spot: nothing },
            question: {
              id: "air",
              think: "choose",
              concepts: ["out-of-position"],
              kind: "act",
              prompt: "$47, you're first, and that flop isn't yours.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "And if they bet big, fold and lose nothing more.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.65,
                  verdict: "wrong",
                  why: "Two in three of their hands call that, and you're first again on the turn with ace-high.",
                },
              ],
              explain:
                "Betting ace-king here because you raised before the flop is the most common $30 anyone sets fire to at $2/$5.",
            },
            shift: "No plan this time except not spending money. The check does that as well.",
          },
        ],
        lesson:
          "A set, a draw and nothing check for three different reasons. They have one thing in common: the person who bets next isn't you.",
      },
    },
    {
      id: "aces-nit",
      table: { spot: acesNit },
      tags: { ...OUT_100, level: 1, street: "flop", players: ["nit"] },
      questions: [
        {
          id: "nit-behind",
          think: "choose",
          concepts: ["nit", "value-bet"],
          kind: "act",
          prompt: "Aces, a nit who called your raise from up front, [9d 6s 2h]. $23.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They check behind with tens and jacks and see if a scarier card comes. That's a street gone.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Tens, jacks and sevens can call $12. Nobody folds jacks to one bet on a nine-high flop, not even a nit.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "Eights leave, tens sulk, and the hands that love it are nines and sixes.",
            },
          ],
          explain:
            "A quiet board and a quiet person. Nobody else in this hand is going to bet, so it's you. Nothing clever about it.",
        },
      ],
    },
    {
      id: "queens-whole",
      tags: { level: 2, street: "flop", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "queens",
        title: "Queens from the front, to the river",
        start: {
          table: { spot: queensThrough, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "read",
            concepts: ["bet-sizing-tell"],
            kind: "choice",
            prompt:
              "You checked, as planned, and they bet $40 into $47. For this person, what's a $40 bet?",
            options: [
              {
                id: "likes",
                label: "Mostly jacks and better, with some big draws",
                verdict: "best",
                why: "Ace-jack got $45. Sevens got $12. This is an ace-jack kind of number.",
              },
              {
                id: "poke",
                label: "Mostly eights, sevens and thin air",
                verdict: "wrong",
                why: "Those come in at $15. That's the other bet.",
              },
              {
                id: "monster",
                label: "Only sets and two pair",
                verdict: "wrong",
                why: "There are about 15 combos of those and 30 of good jacks. Don't skip to the scary ones.",
              },
            ],
            explain:
              "Queens beat the jacks, race some of the draws, and lose to the sets. That's a hand to call with and not one to go to war with.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "start",
            say: "You call. The turn is the [4h], you check, and they check.",
            table: { spot: queensThrough, at: { street: "turn", acts: 2 } },
            question: {
              id: "turn",
              think: "read",
              concepts: ["capped"],
              kind: "choice",
              prompt: "They bet big on the flop and stopped on a harmless card. What went away?",
              options: [
                {
                  id: "sets",
                  label: "The sets and two pairs",
                  verdict: "best",
                  why: "They'd still be protecting. What stops here is a jack that got worried, or a draw that got tired.",
                },
                {
                  id: "jacks",
                  label: "The jacks",
                  verdict: "wrong",
                  why: "A jack with a medium kicker does exactly this: one big bet, one deep breath.",
                },
                {
                  id: "nothing",
                  label: "Nothing, they could still have it all",
                  verdict: "wrong",
                  why: "They could have a trap. You've watched them, though, and they bet what they like.",
                },
              ],
              explain:
                "Each street you let them act, they tell you something. The flop said “I have a piece”. The turn said “not that big a piece”.",
            },
            shift: "You did nothing but check and call, and their range lost its top.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "The river is the [4c], and it's on you. $127 in the middle.",
            table: { spot: queensThrough },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "thin-value"],
              kind: "act",
              prompt: "Still first. Check again, or not?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Missed spades may bluff. But a jack checks behind, and jacks are most of what's left.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "So that ace-jack, king-jack and queen-jack call. They stopped betting, so it's your turn.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$740 to get called by the three hands you just crossed off.",
                },
              ],
              explain:
                "“Check everything” was for the flop, where they bet. By the river they've given up on that, and a check would be handing back everything you learned.",
            },
            shift:
              "Same seat, same person. They stopped betting, and that's the one thing the checks were for.",
          },
        ],
        lesson: "Check while they're betting. Bet when they've stopped.",
      },
    },
    {
      id: "case-against",
      table: { spot: kingsOutFront },
      tags: { ...OUT, level: 2, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "argue",
          think: "predict",
          concepts: ["out-of-position", "range-bet"],
          kind: "say",
          prompt:
            "Argue the other side: give the best case for just **betting** kings here. Then say what you'd need to see tonight to agree.",
          model:
            "They call too much, so jacks, nines and spades all pay $30 right now, and half the deck is bad for me. If I check and they check behind, I've given a free card to every draw. I'd switch as soon as I saw them check behind with a real hand, or if the player behind me was one who waits. Until then they've bet four out of four.",
          points: [
            "You named hands that call a bet",
            "You mentioned what a free card costs on this board",
            "You said what they'd have to do for you to change",
            "You used something you saw, and not just the label",
          ],
          explain:
            "If you can argue it from the other side, you know what your side depends on. Here it's one thing: they bet.",
        },
      ],
    },
    {
      id: "reraised-front",
      tags: { ...OUT_3BET, level: 3, street: "flop", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "ak-front",
        title: "First to act in a re-raised pot",
        start: {
          table: { spot: reraisedFront },
          question: {
            id: "passive",
            think: "choose",
            concepts: ["range-bet", "out-of-position"],
            kind: "act",
            prompt:
              "You re-raised from the small blind and the quiet rec called. [Qh 8s 3d], $165, and you're first with ace-king.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "They'll usually check behind, and you see a card. You also let ace-jack and fives see one.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "best",
                why: "Quiet flop, a person who pays or folds, and nothing coming if you check. Being first doesn't rule this out.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "The hands that fold to $165 fold to $50 as well, and queens aren't folding to either.",
              },
            ],
            explain:
              "Surprise: bet-everything from the front. The seat makes it harder, since you'll be first again on the turn. But the question was never the seat. It's where this person goes wrong.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "Same cards, same flop. The caller's a maniac.",
            table: { spot: reraisedStabber },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["maniac", "out-of-position"],
              kind: "act",
              prompt: "You're first.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "They bet, and your queens and aces raise or call. Ace-king can call a small one too.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "wrong",
                  why: "It invites a raise you'll hate with ace-king. You wanted their chips to go first.",
                },
              ],
              explain:
                "Check everything. The hands you'd have bet are the hands you'll be delighted to see them bet into.",
            },
            shift:
              "Same seat, same flop, same cards, opposite policy. The only thing that moved was which button this person can't leave alone.",
          },
        ],
        lesson: "The seat is a hint and the board is a hint. The person is the answer.",
      },
    },
  ],
};

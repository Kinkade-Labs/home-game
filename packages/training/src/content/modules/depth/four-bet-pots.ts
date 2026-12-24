import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Ace-six of hearts, the four-bet bluff that flopped an ace. */
const aceSix: Spot = {
  id: "depth.a6-four-bet",
  stack: 400,
  hero: "BTN",
  cards: "Ah 6h",
  villains: {
    SB: {
      type: "reg",
      notes: "Re-raises a lot from the blinds. Has folded to a fourth bet twice.",
    },
  },
  line: {
    pre: "BTN raise 10, SB raise 40, BB fold, BTN raise 95, SB call",
    flop: { cards: "As 8c 4h", acts: "SB check, BTN bet 20, SB call" },
    turn: { card: "2d", acts: "SB check" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;
const aceSixRiver: Spot = {
  ...aceSix,
  id: "depth.a6-four-bet-river",
  line: {
    ...aceSix.line,
    turn: { card: "2d", acts: "SB check, BTN check" },
    river: { card: "9s", acts: "SB check" },
  },
};

const acesAceHigh: Spot = {
  ...aceSix,
  id: "depth.aa-four-bet-ace-high",
  cards: "Ac Ad",
  line: { pre: aceSix.line.pre, flop: { cards: "As 8d 4h", acts: "SB check" } },
};
const acesLow = vary(acesAceHigh, {
  id: "depth.aa-four-bet-low",
  line: { flop: { cards: "9c 7d 2h", acts: "SB check" } },
});
const aceKingLow = vary(acesLow, { id: "depth.ak-four-bet-low", cards: "Ac Kd" });
const kingsAceHigh = vary(acesAceHigh, {
  id: "depth.kk-four-bet-ace-high",
  cards: "Ks Kd",
  line: { flop: { cards: "As 8c 4h", acts: "SB check" } },
});

const queensFacing: Spot = {
  id: "depth.qq-facing-four-bet",
  hero: "BTN",
  cards: "Qs Qd",
  villains: {
    CO: { type: "rec", notes: "Has made a third raise once tonight. Aces, shown proudly." },
  },
  line: { pre: "CO raise 10, BTN raise 35, SB fold, BB fold, CO raise 100" },
};
const queensFacingManiac = vary(queensFacing, {
  id: "depth.qq-facing-four-bet-maniac",
  villains: { CO: { type: "maniac" } },
});
const aceFiveBluff: Spot = {
  id: "depth.a5-reraised-by-rec",
  stack: 400,
  hero: "BTN",
  cards: "As 5s",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, SB fold, BB raise 40" },
};

const aceSixShoved: Spot = {
  ...aceSix,
  id: "depth.a6-four-bet-shoved",
  villains: {
    SB: { type: "reg", notes: "Two big turn shoves tonight. Aces up, and a set." },
  },
  line: { ...aceSix.line, turn: { card: "2d", acts: "SB allin" } },
};

export const fourBetPots: Lesson = {
  id: "depth.four-bet-pots",
  title: "After four bets",
  asks: "There's $190 in the pot before the flop. What do people have, and what's left to do?",
  summary: "Very few hands, a pot or so behind, and two decisions instead of five.",
  teaches: ["4-bet"],
  steps: [
    {
      id: "who-is-here",
      title: "Four raises in",
      table: { spot: aceSix, at: { street: "flop", acts: 0 } },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, and it's one of the deeper nights: $400 each. You raise to $10 on the button. A reg in the small blind makes it $40. You've got [Ah 6h] and a theory about this person, so you make it $95. They call.\n\nThere's $192 out there and you haven't seen a card. (Counting the blind as the first bet, yours was the fourth. Hence {4-bet}.)",
        },
        {
          kind: "question",
          question: {
            id: "their-calls",
            think: "read",
            concepts: ["4-bet", "range"],
            kind: "range",
            prompt:
              "Paint what the reg can have after calling $95. Leave the arguable ones blank if you like.",
            must: "TT-QQ, AKs, AKo, AQs",
            not: "22-55, KJo, QJo, T9o, A9o, 72o",
            explain:
              "Tens to queens, ace-king, ace-queen suited, and a few pretty suited things. Kings and aces are mostly gone: they'd have put the rest in. It's about 40 combos, where an ordinary raised pot would have a few hundred.",
          },
        },
        {
          kind: "text",
          text: "And you? Aces, kings, ace-king, and once in a while ace-six suited with a theory. At most tables this pot has two enormous hands in it. A reg who'll fold tens to a fourth raise is the only reason to be here with yours. Against a rec, throw it away on the $40.",
        },
      ],
    },
    {
      id: "bets-left",
      title: "What's left to play",
      table: { spot: aceSix, at: onFlop },
      blocks: [
        {
          kind: "math",
          title: "How much poker is there?",
          lines: [
            { say: "Behind", sum: "400 - 95", is: 305, unit: "$" },
            { say: "In the pot", sum: "95 * 2 + 2", is: 192, unit: "$" },
            { say: "Pots left", sum: "305 / 192", is: 1.6, unit: ":1" },
          ],
        },
        {
          kind: "text",
          text: "One bet and a bit, and that's with $400. Sit with $300 and it's one bet. With $200 it goes $10, $35, $90, and there's $110 behind a $183 pot: whoever put in the fourth bet has already decided.\n\nSo nobody is going to manoeuvre anybody. You get about two decisions, and both come down to the same thing: **on this board, where am I in a group of very good hands?**",
        },
        {
          kind: "question",
          question: {
            id: "flop-size",
            think: "choose",
            concepts: ["range-bet", "4-bet"],
            kind: "act",
            prompt:
              "The flop's ace-eight-four, and it's checked to you. You've got an ace. How much?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Nothing's in a hurry. You miss one small payment from kings and queens.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.11,
                verdict: "best",
                why: "$20 into $192. Queens hate it and call.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "$95 folds tens, jacks and queens, and hears from ace-king.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "The only hands that call have your ace and a better kicker.",
              },
            ],
            explain:
              "In an ordinary pot a bet this small would be silly. Here it's right for all your hands. An ace isn't folding to anything, so you don't need size against it. A pair of queens folds to anything serious, so you mustn't be serious.",
          },
        },
      ],
    },
    {
      id: "turn",
      title: "Then let go of it",
      table: { spot: aceSix },
      blocks: [
        {
          kind: "text",
          text: "They called $20. The turn's a deuce and they check again. $232 in the middle, $285 behind.",
        },
        {
          kind: "question",
          question: {
            id: "who-has-what",
            think: "read",
            concepts: ["showdown-value", "domination"],
            kind: "sort",
            prompt: "You have ace-six. Where do the reg's hands sit?",
            buckets: [
              { id: "ahead", label: "Beats you" },
              { id: "behind", label: "Doesn't" },
            ],
            items: [
              {
                id: "ak",
                label: "A-K",
                hands: "AK",
                in: "ahead",
                why: "Two aces left, four kings: eight.",
              },
              { id: "aq", label: "A-Q suited", hands: "AQs", in: "ahead" },
              { id: "eights", label: "Eights", hands: "88", in: "ahead" },
              { id: "qq", label: "Q-Q, J-J, T-T", hands: "TT-QQ", in: "behind" },
              { id: "kk", label: "K-K, the odd time", hands: "KK:0.3", in: "behind" },
            ],
            explain:
              "13 ahead, about 20 behind. You're in front more often than not, and none of the 20 can call another real bet. All 13 can.",
          },
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["showdown-value", "pot-control"],
            kind: "act",
            prompt: "Your move.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "If they've got an ace they'll bet the river and tell you. If they've got queens, there's one more small bet coming.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.2,
                verdict: "fine",
                why: "$45 gets another call from some of the queens. The aces call too, and you've made the river harder.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "Folds 20 hands you beat and gets called by 13 you don't.",
              },
            ],
            explain:
              "With *aces* you'd check here as well. The hands that can pay a big bet will put it in themselves, and the hands that can't deserve another look. Most of your range checks this turn, for one of two reasons.",
          },
        },
      ],
    },
    {
      id: "low-boards",
      title: "When there's no ace",
      table: { spot: acesLow },
      blocks: [
        {
          kind: "text",
          text: "Now the flop is [9c 7d 2h] and you really do have [Ac Ad]. Same $192, same reg.\n\nThe hands that hated the last board love this one. Tens, jacks and queens are overpairs. They think they're good, and they're right about everybody except you.",
        },
        {
          kind: "question",
          question: {
            id: "low-move",
            think: "choose",
            concepts: ["value-target", "scare-card"],
            kind: "act",
            prompt: "They check. $192 in the middle, $305 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Good if this reg bets when you look weak. The risk is a king or a queen on the turn, and half your customers going home.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.11,
                verdict: "wrong",
                why: "$20 was for people who wanted to fold. These don't.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "$105, then $200 into $402. An overpair pays both.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "fine",
                why: "1.6 pots. Queens may well call, tens are harder. Two bets is kinder.",
              },
            ],
            explain:
              "Ace-high, the money comes from hands that hate the board, so be gentle. Low, it comes from hands that like it, so charge them before a card gives them an excuse.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Read the board from their pair's side",
          text: "Queens on an ace: worried, one small payment. Queens on a nine: proud, everything. In a four-bet pot, that's most of the sizing you'll need.",
        },
      ],
    },
    {
      id: "changes",
      title: "Change the board, then the cards",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "four-bet",
            title: "$192 in the middle",
            start: {
              table: { spot: acesAceHigh },
              question: {
                id: "start",
                think: "choose",
                concepts: ["slowplay", "value-target"],
                kind: "act",
                prompt: "You have [Ac Ad] on ace-eight-four. They check.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe as houses. $20 gets paid, though, and a check doesn't.",
                  },
                  {
                    id: "tiny",
                    act: "bet",
                    size: 0.11,
                    verdict: "best",
                    why: "The same $20 as with ace-six, for the same queens.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.55,
                    verdict: "fine",
                    why: "Better than it looks against a reg who called with ace-queen and ace-jack: they pay. Tens to queens are gone, though, and there are more of those.",
                  },
                ],
                explain:
                  "The best hand you'll have all month. You hold two aces and the board has a third, so an ace over there is rare, and the pairs need a price they can live with.",
              },
            },
            twists: [
              {
                id: "low",
                changes: "board",
                from: "start",
                say: "Nine-seven-deuce instead.",
                table: { spot: acesLow },
                question: {
                  id: "low",
                  think: "goal",
                  concepts: ["value-target"],
                  kind: "choice",
                  prompt: "Your hand just got worse. Why does it want a bigger bet?",
                  options: [
                    {
                      id: "protect",
                      label: "There are more ways to be outdrawn now",
                      verdict: "fine",
                      why: "A bit. Queens have two outs. That's not worth $85 by itself.",
                    },
                    {
                      id: "pay",
                      label: "Their pairs are overpairs, and they'll pay",
                      verdict: "best",
                      why: "18 combos of tens, jacks and queens that think they're winning.",
                    },
                    {
                      id: "bluffs",
                      label: "So ace-king folds",
                      verdict: "wrong",
                      why: "You have two of the aces. Let it stay and catch one if it can.",
                    },
                  ],
                  explain:
                    "Strength of your hand: down a bit. Number of hands that'll put in $305: up from a handful to 18 and more.",
                },
                shift:
                  "A set turned into one pair, and the bet went from $20 to $105. The bet was never about your hand's rank.",
              },
              {
                id: "ace-king",
                changes: "cards",
                from: "last",
                say: "Same nine-seven-deuce. You made the fourth bet with [Ac Kd].",
                table: { spot: aceKingLow },
                question: {
                  id: "ace-king",
                  think: "choose",
                  concepts: ["overcard", "pot-control"],
                  kind: "act",
                  prompt: "They check to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "About 40% if you see both cards. Take the free one.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.25,
                      verdict: "fine",
                      why: "It picks up ace-queen. The pairs call, and you're back here with less money.",
                    },
                    {
                      id: "all-in",
                      act: "allin",
                      verdict: "wrong",
                      why: "Tens, jacks and queens have been waiting for somebody to do that.",
                    },
                  ],
                  explain:
                    "In this company ace-king with no pair is in the bottom half. If you check and they shove, fold. One hand, one flop, and it cost $95. It happens to everyone who's playing properly.",
                },
                shift:
                  "The board that made aces rich made ace-king poor. Their hands are the same 40 combos in both.",
              },
            ],
            lesson:
              "Few hands, few bets. Find out whether the flop made *their pairs* proud or nervous, and most of it's done.",
          },
        },
      ],
    },
    {
      id: "when-they-do-it",
      title: "When it's them",
      table: { spot: queensFacing },
      blocks: [
        {
          kind: "text",
          text: "All of that was you making the fourth bet against a reg. At our table you'll be on the other end more often, and it won't be a reg.\n\n$1/$2, $200 each. A rec makes it $10, you make it $35 with queens. They think for a moment, and make it $100.",
        },
        {
          kind: "question",
          question: {
            id: "queens",
            think: "choose",
            concepts: ["4-bet", "population-read"],
            kind: "act",
            prompt:
              "$65 more to you, $138 in the middle. If you go with it, it's for the whole $200.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Kings and aces, mostly. You win about 24% against the whole list and need 41% to put it all in.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd have $100 behind a $203 pot, and any flop without a queen tells you nothing you'll believe.",
              },
              {
                id: "all-in",
                act: "allin",
                verdict: "wrong",
                why: "You'll sometimes find ace-king. You'll usually find the other thing.",
              },
            ],
            explain:
              "Folding queens before the flop with $200 looks absurd and it's just counting. Against a maniac, who'd do this with tens, ace-queen and ace-five, shove and be pleased.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "After four bets there are about 40 combos, and a pot or so behind. At $200 there's hardly anything left to decide.",
    "Ace-high: bet tiny with everything, then check and let aces talk.",
    "Low board: their pairs are proud. Charge them now.",
    "When a rec makes the fourth bet, it's kings or aces until someone shows you otherwise. Queens can fold.",
  ],
  drills: [
    {
      id: "last-drops",
      table: { spot: aceSixRiver },
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "4bet",
        multiway: false,
      },
      questions: [
        {
          id: "gone",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "You checked the turn. The river's a nine, and they check a third time. What have they told you?",
          options: [
            {
              id: "no-ace",
              label: "They probably don't have a good ace",
              verdict: "best",
              why: "Ace-king would have bet by now. It's $232 and nobody's touching it.",
            },
            {
              id: "trap",
              label: "They have a monster and they're waiting",
              verdict: "wrong",
              why: "Waiting for what? There's no more to come.",
            },
            {
              id: "nothing",
              label: "Nothing, everyone checks",
              verdict: "wrong",
              why: "You offered them the lead twice. That's an answer.",
            },
          ],
          explain: "Tens, jacks and queens, hoping to see your cards for nothing.",
        },
        {
          id: "size",
          think: "choose",
          concepts: ["thin-value", "elastic"],
          kind: "size",
          prompt: "$232 in the middle. What's the bet?",
          from: 0.05,
          to: 1.3,
          bands: [
            {
              upTo: 0.3,
              verdict: "best",
              why: "Around $40. They have to win one time in seven or so, and they've come all this way.",
            },
            { upTo: 0.5, verdict: "fine", why: "Some queens still pay. Tens don't." },
            {
              upTo: 1.3,
              verdict: "wrong",
              why: "Only an ace calls that, and yours has a six next to it.",
            },
          ],
          explain:
            "One last small payment from hands that don't believe they're good. Three little prices got more out of queens than one big one would.",
        },
      ],
    },
    {
      id: "sb-shoves",
      table: { spot: aceSixShoved },
      tags: {
        level: 2,
        players: ["reg"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "4bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "pot-odds"],
          kind: "act",
          prompt: "Same ace-six. You bet $20, they called, and now they shove $285 on the deuce.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Have you seen them do this with queens? You've seen aces up and a set. Against better aces and eights you win about 5%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Top pair in a big pot is what it feels like. It's the worst ace in the building.",
            },
          ],
          explain:
            "You need 36%. Take out the hands that wouldn't shove and there's nothing left that you beat. If this were a reg who shoves queens and jacks half the time, it'd be close to a call. You'd want to have seen it.",
        },
      ],
    },
    {
      id: "kings-ace-high",
      table: { spot: kingsAceHigh },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "4bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["range-bet", "showdown-value"],
          kind: "act",
          prompt: "You made the fourth bet with kings, and naturally there's an ace. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Kings are happy to see cards for nothing.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.11,
              verdict: "best",
              why: "Queens, jacks and tens call $20. You beat all of them.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Everything you beat leaves.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "To get ace-king to fold? In this pot?",
            },
          ],
          explain:
            "You're still ahead of about two thirds of what they've got. Small enough for queens, cheap enough when it's ace-king, and then check.",
        },
      ],
    },
    {
      id: "queens-two-people",
      tags: { level: 1, players: ["rec"], street: "pre" },
      questions: [],
      whatIf: {
        id: "queens",
        title: "Queens and a third raise",
        start: {
          table: { spot: queensFacing },
          question: {
            id: "rec",
            think: "read",
            concepts: ["4-bet", "rec"],
            kind: "choice",
            prompt:
              "The rec makes it $100 over your $35. What would you need them to have for a shove to be right?",
            options: [
              {
                id: "tens-too",
                label: "Jacks, tens and ace-queen in there too",
                verdict: "best",
                why: "Then queens are in front of half of it. Have you seen it?",
              },
              {
                id: "ak",
                label: "Just ace-king, some of the time",
                verdict: "wrong",
                why: "“Some” isn't enough. You'd need a lot of ace-king to outweigh twelve combos of kings and aces.",
              },
              {
                id: "nothing",
                label: "Nothing special, queens are the third-best hand",
                verdict: "wrong",
                why: "And you're up against the other two.",
              },
            ],
            explain:
              "The one time they've done this it was aces. Until you've seen something else, that's the read.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "It's the maniac making it $100.",
            table: { spot: queensFacingManiac },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["maniac", "commitment"],
              kind: "act",
              prompt: "Same queens, same $65 more.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You'd be folding the best hand to somebody with ace-five.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "Then they shove most flops and you call. It works. You'll just hate the ones with a king.",
                },
                {
                  id: "all-in",
                  act: "allin",
                  verdict: "best",
                  why: "Tens, jacks, ace-queen, all the ace-kings, and some nonsense. In it goes.",
                },
              ],
              explain:
                "At $200, half of it already in the middle, against a range several times as wide. This is what queens are for.",
            },
            shift:
              "Your cards and every dollar are the same. The list went from three hands to a dozen.",
          },
        ],
        lesson:
          "The fourth bet is the clearest action in poker, from most people. From a few, it's Tuesday.",
      },
    },
    {
      id: "four-bet-bluff",
      table: { spot: aceFiveBluff },
      tags: { level: 2, players: ["rec"], street: "pre" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["4-bet", "bluff"],
          kind: "act",
          prompt: "$400 each. You raised [As 5s] to $10 and a rec in the big blind makes it $40.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Jacks or better and big aces. You've lost $10.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You have the button and there's $360 behind. It's $30 for a flush that might get paid. Close, and not something to do nightly.",
            },
            {
              id: "raise",
              act: "raise",
              to: 95,
              verdict: "wrong",
              why: "The play from the start of this lesson, against the wrong person. A rec doesn't re-raise hands they'd fold.",
            },
          ],
          explain:
            "A fourth bet with a suited ace needs somebody who re-raises light **and** lets go. That's some regs. It isn't a rec who's finally picked up queens.",
        },
      ],
    },
    {
      id: "count-the-pots",
      tags: { level: 1, street: "flop" },
      questions: [
        {
          id: "ratio",
          think: "predict",
          concepts: ["spr", "4-bet"],
          kind: "number",
          prompt:
            "$300 each. It goes $12, $40, $100, call, and the blinds fold. What's the ratio of stack to pot on the flop?",
          answer: 1,
          within: 0.15,
          unit: ":1",
          explain:
            "$200 behind and about $203 in the middle. One bet. If you flop an overpair there's no second question.",
        },
      ],
    },
    {
      id: "boards-by-size",
      tags: { level: 2, street: "flop" },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["value-target", "scare-card"],
          kind: "sort",
          prompt:
            "Four bets before the flop. You have pocket kings and the reg called. How much on each flop?",
          buckets: [
            { id: "tiny", label: "Tiny, or check" },
            { id: "real", label: "A real bet" },
          ],
          items: [
            { id: "a72", label: "[As 7d 2c]", in: "tiny" },
            {
              id: "t52",
              label: "[Td 5s 2c]",
              in: "real",
              why: "Jacks and queens are proud. Tens has you, three combos of it.",
            },
            {
              id: "983",
              label: "[9h 8h 3s]",
              in: "real",
              why: "Same, and there's a flush draw to charge.",
            },
            {
              id: "ajt",
              label: "[Ah Jd Tc]",
              in: "tiny",
              why: "Ace-king, ace-queen, jacks and tens all got there. Leave quietly.",
            },
            { id: "765", label: "[7c 6d 5s]", in: "real" },
          ],
          explain:
            "Is there an ace? Then their pairs are scared and so are yours. No ace? Their pairs are the customers.",
        },
      ],
    },
    {
      id: "aces-turn-ace-high",
      tags: { level: 2, street: "turn" },
      questions: [
        {
          id: "why-check",
          think: "predict",
          concepts: ["slowplay", "giving-rope"],
          kind: "choice",
          prompt:
            "Four-bet pot, ace-high flop, tiny bet, call, and you've got ace-king this time. The turn's a blank and they check. 1.3 pots behind. Which hand pays you the most, and how?",
          options: [
            {
              id: "aq",
              label: "Ace-queen, if you check and let it bet",
              verdict: "best",
              why: "It thinks your check means queens. It might bet or call anything on the river.",
            },
            {
              id: "qq",
              label: "Queens, if you bet big now",
              verdict: "wrong",
              why: "They fold. They wanted to fold last time.",
            },
            {
              id: "kk",
              label: "Kings, if you shove",
              verdict: "wrong",
              why: "You're holding a king, there are barely any, and they don't call.",
            },
          ],
          explain:
            "Betting isn't terrible, since ace-queen calls now as well. But the check gets ace-queen's money *and* keeps queens around for one more little bet.",
        },
      ],
    },
  ],
};

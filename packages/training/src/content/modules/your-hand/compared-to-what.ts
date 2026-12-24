import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { jacksEarly } from "./spots";

/*
 * Ranges used for the numbers here.
 * The nit's re-raise: QQ+, AK (34 combos against jacks). He bets the turn again with QQ+ and AdKd.
 * The loose re-raiser, 1 hand in 8: 77+, A8s+, A5s, KTs+, QJs, JTs, T9s, 98s, AJo+, KQo.
 * The rec in the big blind: 22-JJ, A2s+, K5s+, Q7s+, J7s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A2o+,
 * K9o+, Q9o+, J9o+, T9o, 98o (38% of hands).
 */

const onFlopBet = { street: "flop", acts: 2 } as const;

const jacksManiac = vary(jacksEarly, {
  id: "your-hand.jacks-maniac",
  villains: {
    MP: {
      type: "maniac",
      notes: "Re-raises about one hand in eight. Has shown jack-ten suited and a pair of nines.",
    },
  },
});
const queensInstead = vary(jacksEarly, { id: "your-hand.queens-early", cards: "Qs Qc" });
const jackOnTurn = vary(jacksEarly, {
  id: "your-hand.jacks-set-turn",
  line: { turn: { card: "Jh", acts: "UTG check, MP bet 150" } },
});

const aceTrey: Spot = {
  id: "your-hand.ace-trey",
  hero: "BTN",
  cards: "As 3s",
  villains: { BB: { type: "rec", notes: "Hasn't folded a big blind to a raise all night." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 9c 6h", acts: "BB check, BTN bet 7, BB call" },
    turn: { card: "2d", acts: "BB check" },
  },
};

const coldFourBet: Spot = {
  id: "your-hand.queens-cold-four-bet",
  players: 9,
  stack: 300,
  hero: "CO",
  cards: "Qc Qh",
  villains: { BTN: { type: "nit", notes: "First re-raise of the day, and it's this one." } },
  line: {
    pre: "HJ raise 10, CO raise 35, BTN raise 90, CO call",
    flop: { cards: "Ad 8c 7s", acts: "CO check, BTN bet 70" },
  },
};

const tensRaised: Spot = {
  id: "your-hand.tens-raised",
  stack: 300,
  hero: "CO",
  cards: "Th Tc",
  villains: { BB: { type: "nit", notes: "No raise after the flop in three hours." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "8h 5c 2s", acts: "BB check, CO bet 14, BB raise 50" },
  },
};
const tensManiac = vary(tensRaised, {
  id: "your-hand.tens-raised-maniac",
  villains: {
    BB: { type: "maniac", notes: "Has raised three flops this hour and shown nine-high." },
  },
});

const sixesSet: Spot = {
  id: "your-hand.sixes-tight-pot",
  players: 9,
  stack: 300,
  hero: "BTN",
  cards: "6s 6c",
  villains: { UTG: { type: "nit" } },
  line: {
    pre: "UTG raise 12, BTN call",
    flop: { cards: "Ts 6h 3d", acts: "UTG bet 20" },
  },
};

const aceJackFourWay: Spot = {
  id: "your-hand.ace-jack-four-way",
  stack: 300,
  hero: "CO",
  cards: "Ad Jd",
  villains: { BTN: { type: "rec" }, SB: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "CO raise 12, BTN call, SB call, BB call",
    flop: { cards: "Jc 8c 5h", acts: "SB check, BB check" },
  },
};

const kingQueenNit: Spot = {
  id: "your-hand.king-queen-nit",
  players: 9,
  hero: "BTN",
  cards: "Kd Qd",
  villains: { UTG: { type: "nit", notes: "Folded for an hour, then raised this one." } },
  line: {
    pre: "UTG raise 12, BTN call",
    flop: { cards: "Kc 8h 3s", acts: "UTG bet 18, BTN call" },
    turn: { card: "5d", acts: "UTG bet 45" },
  },
};
const kingQueenNitChecks = vary(kingQueenNit, {
  id: "your-hand.king-queen-nit-checks",
  line: { turn: { card: "5d", acts: "UTG check" } },
});

const sevensNit: Spot = {
  id: "your-hand.sevens-nit",
  players: 9,
  stack: 300,
  hero: "HJ",
  cards: "7s 7c",
  villains: {
    CO: {
      type: "nit",
      notes:
        "Showed ace-king twice tonight. Both times he'd bet the flop, missed, and checked it down.",
    },
  },
  line: {
    pre: "HJ raise 10, CO raise 35, HJ call",
    flop: { cards: "Ts 6h 3d", acts: "HJ check, CO bet 30" },
  },
};
const jacksForSevens = vary(sevensNit, { id: "your-hand.jacks-for-sevens", cards: "Js Jc" });
const sevensManiac = vary(sevensNit, {
  id: "your-hand.sevens-maniac",
  villains: {
    CO: { type: "maniac", notes: "Third re-raise in two orbits. One of them was queen-nine." },
  },
});

export const comparedToWhat: Lesson = {
  id: "your-hand.compared-to-what",
  title: "Strong compared to what?",
  asks: "Is this hand any good?",
  summary: "A hand is as strong as the share of their hands it beats.",
  teaches: ["overpair"],
  steps: [
    {
      id: "two-jacks",
      title: "Jacks, and a man who never plays",
      table: { spot: jacksEarly },
      blocks: [
        {
          kind: "text",
          text: "You raised jacks early. Two seats over, a {nit} made it $70. You called, called his $50 on the flop, and now there's $150 more in front of you.\n\nThe board is [7d 6d 4h 2c]. Your jacks are an {overpair}: a pocket pair higher than anything out there. No ace, no king, no queen has come. On paper you couldn't have asked for a nicer four cards.",
        },
        {
          kind: "question",
          question: {
            id: "gut-share",
            think: "read",
            concepts: ["range", "overpair", "nit"],
            kind: "choice",
            prompt:
              "Before you do anything, a gut answer. Of the hands he's betting $150 with here, how many do jacks beat?",
            options: [
              {
                id: "most",
                label: "Most of them",
                verdict: "wrong",
                why: "That's how it looks from behind an overpair. You're grading jacks against the board, and the board isn't who's betting.",
              },
              {
                id: "half",
                label: "About half of them",
                verdict: "wrong",
                why: "That was true on the flop. Then he bet again, and one half of his hands doesn't do that.",
              },
              {
                id: "few",
                label: "Hardly any of them",
                verdict: "best",
                why: "One in nineteen, by the count on the next two screens.",
              },
            ],
            explain:
              "Jacks beat about one of his hands in nineteen here. Nothing scary came. The bad news came before the flop, when he re-raised, and again on the turn, when he bet twice. Let's count it.",
          },
        },
      ],
    },
    {
      id: "count-the-reraise",
      title: "Back up to the flop",
      table: { spot: jacksEarly, at: onFlopBet },
      blocks: [
        {
          kind: "text",
          text: "He's re-raised twice in four hours and showed aces and ace-king. So give him queens, kings, aces and ace-king. That's the whole list, and it's most nits' whole list.",
        },
        {
          kind: "question",
          question: {
            id: "sort-his-reraise",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "He bets $50 on the flop. Which of his hands are you beating right now?",
            buckets: [
              { id: "ahead", label: "Jacks beat it" },
              { id: "behind", label: "It beats jacks" },
            ],
            items: [
              { id: "aces", label: "Aces", hands: "AA", in: "behind" },
              { id: "kings", label: "Kings", hands: "KK", in: "behind" },
              { id: "queens", label: "Queens", hands: "QQ", in: "behind" },
              {
                id: "ace-king",
                label: "Ace-king",
                hands: "AK",
                in: "ahead",
                why: "Two big cards and nothing else yet. There are sixteen of them, because unpaired hands come in more ways than pairs.",
              },
            ],
            explain:
              "Sixteen ahead, eighteen behind. You beat a bit under half of what he has. For $50 into $147 you need to win 20% of the time, and jacks win about 38% against this lot, so the call was fine. Hold on to that word “half”.",
          },
        },
      ],
    },
    {
      id: "second-bet",
      title: "Then he bets again",
      table: { spot: jacksEarly },
      blocks: [
        {
          kind: "text",
          text: "Now go through the same thirty-four hands and ask each one what it does on this turn. Queens, kings and aces bet. Ace-king missed. A nit fires that once and then goes quiet, except maybe the one with the diamond draw, [Ad Kd].",
        },
        {
          kind: "math",
          title: "What's behind the $150",
          lines: [
            { say: "Aces, kings and queens, plus [Ad Kd]", sum: "18 + 1", is: 19 },
            { say: "Jacks beat one of them", sum: "1 / 19", is: 5, unit: "%" },
            { say: "The price to call", sum: "150 / (397 + 150)", is: 27, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Against those nineteen, jacks win about 8% of the time by the river. You'd need 27%, and he isn't done betting either.",
        },
      ],
    },
    {
      id: "how-wrong",
      title: "What if the read's wrong?",
      table: { spot: jacksEarly },
      blocks: [
        {
          kind: "text",
          text: "The whole fold rests on a guess: he stops betting when ace-king misses. So lean on the guess and see how far it bends before the fold breaks.",
        },
        {
          kind: "compare",
          head: ["Ace-kings he bets again", "Jacks win"],
          rows: [
            ["Only [Ad Kd]", "8%"],
            ["All the suited ones, 4", "18%"],
            ["Half of them, 8", "29%"],
            ["Any ace-king, all 16", "42%"],
          ],
          note: "Always with his eighteen queens, kings and aces. The price is 27%.",
        },
        {
          kind: "question",
          question: {
            id: "what-would-you-need",
            think: "read",
            concepts: ["range", "combo", "nit"],
            kind: "choice",
            prompt: "What would you need to have seen from him to call here?",
            options: [
              {
                id: "a-bluff",
                label: "Any bluff at all, once",
                verdict: "wrong",
                why: "One bluff adds one or two hands to nineteen. Look at the second row: even four extra leave you well short.",
              },
              {
                id: "diamonds",
                label: "That he bets his flush draws again",
                verdict: "wrong",
                why: "He has one flush draw. It's already in the count and you're at 8%.",
              },
              {
                id: "any-ace-king",
                label: "That he fires any missed ace-king again",
                verdict: "best",
                why: "That's the only pile big enough to matter. Sixteen hands, and you need about half of them.",
              },
            ],
            explain:
              "It has to be about ace-king in general. If he fires half of them you're around the price, and if he fires them all it's an easy call. A nit who's re-raised twice in four hours hasn't shown you that, so you let the jacks go. You'll meet these jacks again in a later module, with a shove on the river, and the same question decides that one.",
          },
        },
      ],
    },
    {
      id: "the-definition",
      title: "Same cards, same board",
      table: { spot: jacksEarly },
      blocks: [
        {
          kind: "compare",
          head: ["Who's got the other hand", "Jacks beat"],
          rows: [
            ["The nit, after two bets", "5%"],
            ["The nit, before he bet the turn", "47%"],
            ["Someone who re-raises 1 hand in 8", "84%"],
            ["A {rec} who just called in the big blind", "96%"],
          ],
          note: "Counted on this turn against the hands each one shows up with. A tie counts as half.",
        },
        {
          kind: "text",
          text: "Two black jacks on 7-6-4-2, four times. Nothing about your hand is different from one line to the next.\n\nSo “is it any good?” has no answer yet. It's a question with half the words missing. The full version is **good against what?**",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Strength is a share",
          text: "Your hand is as strong as the share of **their** hands it beats. Two things move that share more than your cards do: how the money went in, and who put it in.",
        },
      ],
    },
    {
      id: "worst-ace",
      title: "Now the worst ace in the deck",
      table: { spot: aceTrey },
      blocks: [
        {
          kind: "text",
          text: "Different night, $1/$2. You raised [As 3s] on the button, someone who never folds a big blind called, and called again when you bet $7 at this flop. You have no pair and no draw. A trey isn't even much of a kicker.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-callers",
            think: "read",
            concepts: ["range", "combo", "showdown-value"],
            kind: "sort",
            prompt: "Here's what calls $7. What does ace-high beat?",
            buckets: [
              { id: "ahead", label: "Ace-trey beats it" },
              { id: "behind", label: "It beats ace-trey" },
            ],
            items: [
              {
                id: "queens",
                label: "Any queen",
                hands: "AQ, KQ, QJ, QT, Q9s, Q8s, Q7s",
                in: "behind",
              },
              {
                id: "small-pairs",
                label: "A nine, a six, or a pocket pair",
                hands:
                  "A9, K9s, K9o, J9s, J9o, T9, 98s, 98o, 97s, 96s, A6s, A6o, K6s, 76s, 86s, 65s, 64s, JJ-44",
                in: "behind",
              },
              {
                id: "better-aces",
                label: "Ace-jack and ace-ten",
                hands: "AJ, AT",
                in: "behind",
                why: "No pair either, and still ahead of you.",
              },
              {
                id: "draws",
                label: "Straight draws: J-T, 8-7, T-8 suited, J-8 suited",
                hands: "JT, T8s, J8s, 87s, 87o",
                in: "ahead",
                why: "Drawing means behind for now.",
              },
              {
                id: "kings",
                label: "King-jack and king-ten",
                hands: "KJ, KT",
                in: "ahead",
                why: "They called because kings are pretty.",
              },
            ],
            explain:
              "You beat 72 of 277, about one in four. The jacks beat one in nineteen. So the worst ace in the deck is a better hand tonight than an overpair was last night, by that measure. It's still losing most of the time, so you don't want to put more money in. But it wins a quarter of the pots you can get to the end of for free.",
          },
        },
        {
          kind: "text",
          text: "Don't fall in love with it. A quarter is a reason to check and see the cards turned over. It isn't a reason to call anything big.",
        },
      ],
    },
    {
      id: "tight-pots",
      title: "Where everybody looks strong",
      table: { spot: coldFourBet },
      blocks: [
        {
          kind: "text",
          text: "Back to $1/$2. Somebody raises, you make it $35 with queens, and the tightest player in the building makes it $90 without having put in a chip yet. You called. The flop has an ace on it and he bets $70.",
        },
        {
          kind: "question",
          question: {
            id: "queens-beat",
            think: "read",
            concepts: ["range", "nit", "4-bet"],
            kind: "number",
            prompt:
              "Say he does that with aces, kings and ace-king. How many of those hands do your queens beat on [Ad 8c 7s]?",
            answer: 0,
            within: 0,
            unit: "combos",
            hint: "Take them one at a time: aces, kings, ace-king.",
            explain:
              "None. Aces are a set, ace-king has a pair of aces, and kings are kings. Queens are the third-best starting hand in poker and here they're a very expensive {bluff-catcher} without any bluffs to catch.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“But I've got queens”",
          text: "In a pot that got this tight, **everybody** has something. Your hand looks strong because only strong-looking hands got this far, and that includes theirs. Being dealt a pretty hand in a pretty-hands pot isn't an edge. It's the ticket price.",
        },
      ],
    },
    {
      id: "more-people",
      title: "And then there's a crowd",
      table: { spot: aceJackFourWay },
      blocks: [
        {
          kind: "text",
          text: "Top pair, best kicker, on a flop with a couple of draws about. Three recs came along to see it.\n\nAgainst any one of them you're a big favorite. But you don't have to beat one of them. You have to beat all three, and there are two cards to come for each of them to like.",
        },
        {
          kind: "compare",
          head: ["[Ad Jd] on [Jc 8c 5h]", "Wins the pot"],
          rows: [
            ["Against one rec", "78%"],
            ["Against all three", "50%"],
          ],
          note: "Against the hands a rec calls a raise with, all the way to the river.",
        },
        {
          kind: "text",
          text: "It's still a fine hand, and 50% of a four-way pot is plenty. But it's a coin flip to be good at the end, where against one of them it was better than three in four. Weaker pairs fall off much faster. Second pair that beats three-quarters of one player's hands beats all of three players' hands less than half the time.",
        },
        {
          kind: "math",
          title: "A hand that's ahead of each of them 75% of the time",
          lines: [
            { say: "Ahead of one", sum: "0.75", is: 75, unit: "%" },
            { say: "Ahead of two at once, roughly", sum: "0.75 * 0.75", is: 56, unit: "%" },
            { say: "Ahead of three at once, roughly", sum: "0.75 ^ 3", is: 42, unit: "%" },
          ],
        },
      ],
    },
    {
      id: "what-if",
      title: "Back to the jacks",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "jacks",
            title: "Jacks on 7-6-4-2",
            start: {
              table: { spot: jacksEarly },
              question: {
                id: "start",
                think: "choose",
                concepts: ["overpair", "nit"],
                kind: "act",
                prompt: "The nit has re-raised, bet $50 and now $150.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "You beat one hand in nineteen. A pretty fold is still a fold.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "You need 27% and have about 8%, with a river bet still to come.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "Queens might think about it. Kings and aces won't, and ace-king wasn't costing you anything.",
                  },
                ],
                explain:
                  "He re-raises with thirty-four hands and only the nineteen good ones keep betting. It'd be a call if he fired **any** ace-king about half the time.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Same jacks, same board, same bets. The other seat is a {maniac} who re-raises one hand in eight.",
                table: { spot: jacksManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["overpair", "maniac"],
                  kind: "act",
                  prompt: "He's bet $50 and now $150.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You're ahead of around four in five of his hands. This is the spot you've been waiting for.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Way ahead of what he bets, and the call lets him bet the river with the same junk.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "You're ahead, and draws have to pay now. But every busted king-ten folds, and those were going to bet again.",
                    },
                  ],
                  explain:
                    "He gets here with nines, tens, ace-high, jack-ten, diamond draws and plain mischief. Jacks win around 70% against all that.",
                },
                shift:
                  "Your hand, the board and the price stayed put. The list of hands on the other side grew from nineteen to more than a hundred, and nearly all of the new ones are worse than jacks.",
              },
              {
                id: "queens",
                changes: "cards",
                from: "start",
                say: "Back to the nit. You've got [Qs Qc] this time.",
                table: { spot: queensInstead },
                question: {
                  id: "queens",
                  think: "choose",
                  concepts: ["overpair", "nit"],
                  kind: "act",
                  prompt: "$50 on the flop, $150 now.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The queens in his range have turned from winners into a tie, and that's the only change. Aces and kings still beat you.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "It feels a whole step stronger. Count what it beats: [Ad Kd], and it splits with the other queens.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Nothing better folds and nothing much worse calls.",
                    },
                  ],
                  explain:
                    "You block some of his queens, so he has fourteen hands now: twelve beat you, one ties, one you beat. That's about 12% to win, and the price is still 27%.",
                },
                shift:
                  "Better cards, same answer. An upgrade only counts when it passes something in **his** hands. From jacks to queens, there was nothing to pass except the queens.",
              },
              {
                id: "set",
                changes: "board",
                from: "start",
                say: "Jacks again, and the turn is the [Jh] instead of the deuce.",
                table: { spot: jackOnTurn },
                question: {
                  id: "set",
                  think: "read",
                  concepts: ["range", "set"],
                  kind: "choice",
                  prompt:
                    "He bets $150 with the same queens, kings and aces. What's his tight range worth to you now?",
                  options: [
                    {
                      id: "worse",
                      label: "It's bad news: he's stronger than most people here",
                      verdict: "wrong",
                      why: "He is, and all of it is behind you. Strong hands that lose are the best thing a set can run into.",
                    },
                    {
                      id: "better",
                      label: "It's good news: he has hands that hate folding",
                      verdict: "best",
                      why: "Aces and kings on a jack-high board are putting a lot of money in.",
                    },
                    {
                      id: "neither",
                      label: "It doesn't matter: a set is a set against anyone",
                      verdict: "wrong",
                      why: "You'd win against anyone. You wouldn't get paid by anyone, and this man can't fold aces.",
                    },
                  ],
                  explain:
                    "One card and you went from beating one hand on his list to beating the whole list. The same tight list that made jacks a fold makes three jacks a payday. Raise, and let the aces work it out.",
                },
                shift:
                  "He's exactly as strong as he was. What changed is which side of his hands you're on. A tight range is bad for a middling hand and wonderful for a monster.",
              },
            ],
            lesson:
              "Changing the player moved you from a fold to a snap call. Changing jacks to queens moved nothing. The cards matter when they climb past something in **their** range, and not before.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Ask “good against what?” before “is it good?”",
    "Tight pot, tight player: one pair is a small hand, whatever pair it is.",
    "If a better hand doesn't beat anything new in their range, it isn't a better hand.",
    "Each extra player makes your pair smaller.",
  ],
  drills: [
    {
      id: "one-flop-two-pots",
      tags: { level: 1, players: undefined, street: "flop" },
      questions: [
        {
          id: "tight",
          think: "read",
          concepts: ["range", "overpair"],
          kind: "sort",
          prompt:
            "The flop is [Ts 6h 3d]. The other player re-raised before the flop, with queens or better or ace-king, and nothing else. How do these hands do against that?",
          buckets: [
            { id: "nearly-all", label: "Beats nearly all of it" },
            { id: "half", label: "Beats about half" },
            { id: "none", label: "Beats nearly none" },
          ],
          items: [
            { id: "aces", label: "[As Ac]", in: "nearly-all" },
            { id: "tens", label: "[Th Tc]", in: "nearly-all" },
            {
              id: "jacks",
              label: "[Js Jc]",
              in: "half",
              why: "Beats the ace-kings, loses to every pair he has.",
            },
            {
              id: "sevens",
              label: "[7s 7c]",
              in: "half",
              why: "Beats the ace-kings, loses to every pair he has. Same as jacks, exactly.",
            },
            {
              id: "ace-king",
              label: "[Ac Kh]",
              in: "none",
              why: "It ties the other ace-kings and beats nothing.",
            },
          ],
          explain:
            "Jacks and sevens are the same hand here: sixteen wins, eighteen losses, both of them. The four ranks between them only matter if he can have eights, nines or tens, and he can't.",
        },
        {
          id: "loose",
          think: "read",
          concepts: ["range", "overpair"],
          kind: "sort",
          prompt:
            "Same flop, same hands. This time it's a rec who called your $10 raise from the big blind with 38% of all hands.",
          buckets: [
            { id: "nearly-all", label: "Beats nearly all of it" },
            { id: "most", label: "Beats most of it" },
          ],
          items: [
            { id: "aces", label: "[As Ac]", in: "nearly-all" },
            { id: "tens", label: "[Th Tc]", in: "nearly-all" },
            {
              id: "jacks",
              label: "[Js Jc]",
              in: "nearly-all",
              why: "98% of them. He'd have re-raised queens and up.",
            },
            {
              id: "sevens",
              label: "[7s 7c]",
              in: "most",
              why: "Around 78%. Now the tens and nines he can hold do matter.",
            },
            {
              id: "ace-king",
              label: "[Ac Kh]",
              in: "most",
              why: "About three in five. He missed this flop as often as you did.",
            },
          ],
          explain:
            "Ace-king went from beating nothing to beating most of it without picking up a pair. Jacks and sevens came apart. All you changed was who called, and how.",
        },
      ],
    },
    {
      id: "how-it-got-here",
      tags: { level: 1 },
      questions: [
        {
          id: "tightest",
          think: "read",
          concepts: ["range", "3-bet"],
          kind: "choice",
          prompt:
            "You have [Ts Tc] and the flop is [9h 5c 2d] in all four of these. In which pot are your tens worth the least?",
          options: [
            {
              id: "limped",
              label: "Three limpers, you raise, one of them calls",
              verdict: "wrong",
              why: "A limper who calls has suited junk, small pairs and a king that felt lucky. Tens are huge.",
            },
            {
              id: "blind",
              label: "You raise the button, the big blind calls",
              verdict: "wrong",
              why: "Big blinds call with a bit of everything, and jacks or better usually re-raise.",
            },
            {
              id: "early",
              label: "You raise under the gun, the next seat re-raises, you call",
              verdict: "best",
              why: "Two early seats, both saying they've got something. His pairs are mostly bigger than yours.",
            },
            {
              id: "cutoff",
              label: "The cutoff raises, you call on the button",
              verdict: "wrong",
              why: "A cutoff raise has all sorts in it: ace-high, king-jack, small pairs. Tens are doing well.",
            },
          ],
          explain:
            "A re-raise from an early seat, into an early raise, is about as narrow as poker gets without somebody saying “four-bet”. On the flop you can't tell the four pots apart. The difference is all in how the chips went in.",
        },
      ],
    },
    {
      id: "tens-check-raised",
      table: { spot: tensRaised },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-is-it",
          think: "read",
          concepts: ["range", "nit", "check-raise"],
          kind: "sort",
          prompt:
            "You bet $14 with your tens. He makes it $50. Sort what a nit called your raise with by what he does here.",
          buckets: [
            { id: "raises", label: "Raises" },
            { id: "calls", label: "Calls or folds" },
          ],
          items: [
            { id: "sets", label: "8-8, 5-5, 2-2", hands: "88, 55, 22", in: "raises" },
            {
              id: "middling",
              label: "9-9, 7-7, 6-6",
              hands: "99, 77, 66",
              in: "calls",
              why: "Happy to call once. Not one of them wants a bigger pot.",
            },
            { id: "ace-eight", label: "Ace-eight suited", hands: "A8s", in: "calls" },
            { id: "overs", label: "K-Q, A-J, A-Q", hands: "KQ, AJ, AQ", in: "calls" },
          ],
          explain:
            "Nine sets, and then you're scratching around for the rest. Tens beat everything in the other bucket. He isn't in the other bucket.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["overpair", "nit"],
          kind: "act",
          prompt: "$36 more to you, $276 behind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Against nine sets you win about one time in eleven, and there are two more bets coming.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The price is 30%. You win less than a third that often, and the turn will cost more than this did.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "You'd be called by three hands: eights, fives and deuces.",
            },
          ],
          explain:
            "Overpair, dry flop, folding. Your tens beat nearly everything he called with before the flop and nearly nothing he raises with now. If you'd ever seen him raise nines here, it gets closer.",
        },
      ],
    },
    {
      id: "tens-other-seat",
      table: { spot: tensManiac },
      tags: {
        level: 1,
        players: ["maniac"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["overpair", "maniac"],
          kind: "act",
          prompt:
            "Same tens, same flop, and the raise is $50 again. It's a different man making it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're ahead of more than nine in ten of his raises.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ahead by miles, and calling lets him keep telling the story.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It wins the $85 and sends home every bluff that was about to bet the turn.",
            },
          ],
          explain:
            "He has eight-x, seven-six, gutshots and jack-seven. Your tens didn't get better, they got better company.",
        },
      ],
    },
    {
      id: "set-tight-pot",
      table: { spot: sixesSet },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "tight-is-good",
          think: "read",
          concepts: ["range", "set"],
          kind: "pick",
          prompt:
            "A nit raised first to act and bets $20 on this flop. Which of his likely hands is your set beating?",
          options: [
            { id: "aces", label: "Aces", right: true },
            { id: "jacks", label: "Jacks", right: true },
            { id: "at", label: "[Ah Td]", right: true },
            {
              id: "tens",
              label: "Tens",
              right: false,
              why: "The one you lose to. Three combos of it.",
            },
            {
              id: "ak",
              label: "[Ad Kd]",
              right: true,
              why: "Beaten, though it won't pay you much.",
            },
          ],
          explain:
            "Everything but tens. His range is tight and it's full of big pairs, and against a set that's the best range there is: strong enough to pay, not strong enough to win.",
        },
        {
          id: "result",
          think: "goal",
          concepts: ["value-target"],
          kind: "choice",
          prompt: "What would a good result look like?",
          options: [
            {
              id: "take-it",
              label: "He folds now and you win what's out there",
              verdict: "wrong",
              why: "You've got a hand that comes along one flop in eight. Forty-odd dollars isn't what it's for.",
            },
            {
              id: "stack",
              label: "Aces and kings put in their whole $288",
              verdict: "best",
              why: "That's the job of a set in a pot like this.",
            },
            {
              id: "cheap",
              label: "A cheap showdown, in case he has tens",
              verdict: "wrong",
              why: "Three combos of tens against two dozen big pairs. Let him have it when he has it.",
            },
          ],
          explain:
            "The jacks earlier wanted a loose range on the other side. The set wants this one. Same rule, pointing the other way.",
        },
      ],
    },
    {
      id: "king-queen-nit",
      table: { spot: kingQueenNit },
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
          id: "flop",
          think: "read",
          at: { street: "flop", acts: 1 },
          concepts: ["range", "combo"],
          kind: "sort",
          prompt:
            "He folded for an hour, raised first to act, and now bets $18. Here's what he raises up there. Where's your king-queen?",
          buckets: [
            { id: "ahead", label: "You beat it" },
            { id: "behind", label: "It beats you" },
          ],
          items: [
            { id: "aces-kings", label: "A-A and K-K", hands: "AA, KK", in: "behind" },
            {
              id: "ace-king",
              label: "A-K",
              hands: "AK",
              in: "behind",
              why: "Same pair, better kicker. Only two kings are left, so it's eight hands.",
            },
            { id: "pairs", label: "Q-Q, J-J, T-T, 9-9", hands: "QQ, JJ, TT, 99", in: "ahead" },
            { id: "aces-high", label: "A-Q and A-J suited", hands: "AQ, AJs", in: "ahead" },
          ],
          explain:
            "You beat 37 and lose to 15 (plus his three sets of eights). Seven in ten. Calling $18 was easy.",
        },
        {
          id: "turn-read",
          think: "read",
          concepts: ["range", "nit"],
          kind: "pick",
          prompt:
            "You called. The turn is the [5d] and he bets $45. Which of those hands does a nit fire again?",
          options: [
            { id: "aces", label: "Aces", right: true },
            { id: "ace-king", label: "Ace-king", right: true },
            {
              id: "queens",
              label: "Queens",
              right: false,
              why: "Beaten by any king and he knows it. He checks and hopes.",
            },
            { id: "nines", label: "Nines", right: false, why: "One stab was already brave." },
            {
              id: "ace-queen",
              label: "Ace-queen",
              right: false,
              why: "Missed, fired once, finished.",
            },
          ],
          explain:
            "The hands you were beating are the ones that stop. What's left is aces, ace-king and a set or two. Your king-queen went from beating seven in ten to beating none of it, and the five of diamonds had nothing to do with it.",
        },
        {
          id: "turn-move",
          think: "choose",
          concepts: ["nit", "pot-odds"],
          kind: "act",
          prompt: "$45 to you, $125 behind that.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 29%. Against aces, ace-king and sets you've got about 7%, and there's another bet coming.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It feels like $45 to see one more card. You beat none of the hands he bets again, and at best five cards help you.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Aces and ace-king call. Everything you'd like to call has already checked.",
            },
          ],
          explain:
            "Top pair with a queen, and it's a fold, because of who's betting and that he did it twice. Against almost anybody else at the table you call and think about supper.",
        },
      ],
    },
    {
      id: "same-king-queen",
      table: { spot: kingQueenNitChecks },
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
          id: "what-changed",
          think: "read",
          concepts: ["range", "nit"],
          kind: "choice",
          prompt:
            "Same king-queen, same nit, same turn card. This time he checks it. What do you beat now?",
          options: [
            {
              id: "same",
              label: "The same as if he'd bet: the cards are the same",
              verdict: "wrong",
              why: "The cards are. He isn't choosing at random between betting and checking.",
            },
            {
              id: "more",
              label: "Most of it: queens down to nines, and ace-high",
              verdict: "best",
              why: "Those are the hands that stop. You beat about four in five of what checks.",
            },
            {
              id: "less",
              label: "Less: nits check their monsters to trap",
              verdict: "wrong",
              why: "Now and then. But he has thirty-odd hands that just gave up and a handful that are being sneaky.",
            },
          ],
          explain:
            "He bets, and you beat next to nothing he has. He checks, and it's about four-fifths. One tap on the felt is worth more than your kicker.",
        },
      ],
    },
    {
      id: "sevens-what-if",
      tags: {
        level: 3,
        players: ["nit"],
        street: "flop",
        pot: "3bet",
        position: "out",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "sevens",
        title: "Sevens on ten-six-trey",
        start: {
          table: { spot: sevensNit },
          question: {
            id: "start",
            think: "choose",
            concepts: ["nit", "showdown-value"],
            kind: "act",
            prompt:
              "He re-raised, you called, and he bets $30 into $73. You act first all the way.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You beat sixteen of his thirty-four hands, and you've seen him give those up after one bet. $30 to win $103 is a good price for that.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 23%. He gives up ace-king after this bet, and you'll win about a third of the time just from that.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Ace-king folds, and it was losing. The rest calls, and it's winning.",
              },
            ],
            explain:
              "Sixteen hands behind you, eighteen ahead, and the sixteen stop betting. Say you lose every pot against the big pairs, and an ace or a king beats you about three times in ten against the rest. You still win about a third of the time, for a price of 23%. That's about $13 better than folding.\n\nIt's a call for one bet. When he bets the turn it's the eighteen, and you're done. If he were the kind who checks ace-king on the flop, or fires it again, you'd fold here.",
          },
        },
        twists: [
          {
            id: "jacks",
            changes: "cards",
            from: "start",
            say: "You've got [Js Jc] instead.",
            table: { spot: jacksForSevens },
            question: {
              id: "jacks",
              think: "read",
              concepts: ["overpair", "range"],
              kind: "choice",
              prompt:
                "He has queens or better or ace-king, same as before. How many more of his hands do jacks beat than sevens did?",
              options: [
                {
                  id: "none",
                  label: "None",
                  verdict: "best",
                  why: "Both beat sixteen ace-kings and lose to eighteen pairs.",
                },
                {
                  id: "few",
                  label: "A few",
                  verdict: "wrong",
                  why: "Which ones? You'd need him to have eights, nines or tens, and he doesn't re-raise those.",
                },
                {
                  id: "lots",
                  label: "A lot: it's an overpair now",
                  verdict: "wrong",
                  why: "Over the board, yes. Under everything in his hand.",
                },
              ],
              explain:
                "None at all. The board can tell you that you have an overpair. Only his range can tell you what it's worth.",
            },
            shift:
              "It looks like a completely different hand and the count didn't move by one. If sevens are a one-bet call, so are jacks.",
          },
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "Back to sevens, and it's a maniac in the cutoff.",
            table: { spot: sevensManiac },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["maniac", "showdown-value"],
              kind: "act",
              prompt: "He re-raised and bets $30.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "He has ace-high, king-high and queen-nine again. You're ahead of most of it.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You're ahead of about six in ten of his hands. Expect to call again on the turn, though.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.8,
                  verdict: "wrong",
                  why: "You fold out the junk you were beating and play a big pot with the tens and better.",
                },
              ],
              explain:
                "He has a pile of high cards and he'll bet them again. That's the catch: calling now and folding the turn is the worst thing you can do here, because folding the turn is exactly what his next bet is for. The nit's second bet told you to leave. This one's tells you it's his turn. It's a call if you mean it.",
            },
            shift:
              "Sevens still aren't strong enough to raise: that stayed. What moved is how much of his range is just high cards, and that you now need the nerve for three streets.",
          },
        ],
        lesson:
          "Four ranks of pocket pair changed nothing. One seat's personality changed the answer. Look at the other side of the table first.",
      },
    },
    {
      id: "say-it",
      table: { spot: aceTrey },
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
          id: "explain-it",
          think: "read",
          concepts: ["range", "showdown-value"],
          kind: "say",
          prompt:
            "A friend says “ace-trey here is garbage, jacks last night were a monster”. Put them right in two sentences.",
          model:
            "This one called from the big blind with anything and called $7 with straight draws and king-high, so my ace beats about a quarter of what's there. Last night's nit had re-raised and bet twice, so jacks beat about one hand in nineteen.",
          points: [
            "You said what each of them could have, not just what you had",
            "You used how the pot got there: a call from the blind against a re-raise",
            "You gave some idea of the share, even a rough one",
          ],
          explain:
            "Nobody at the table will thank you for this conversation. But if you can say it, you can do it in your head while the chips are moving.",
        },
        {
          id: "do-it",
          think: "choose",
          concepts: ["showdown-value", "free-card"],
          kind: "act",
          prompt: "So: checked to you, $35 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "It wins a quarter of the time for free, and it can't stand being called.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "It comes out about level. It folds a few better aces, and then the nines and queens call and you're in a bigger pot with nothing.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "It folds some sixes. It'd have to fold a lot more than that, and this person hasn't folded a blind all night.",
            },
          ],
          explain:
            "“Better than you'd think” still isn't “good”. Take the free card and the free look at their hand.",
        },
      ],
    },
  ],
};

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/*
 * The rec's hands that call $14 on T-7-3: AT, KT, QT, JT, T9, T8s, 77, 33, T7s, A7, K7s, 87, 97s,
 * 76s, 99, 88, 66-44, A3s, 98, J9, 86s. Queens, kings, aces and jacks re-raised before the flop.
 * Recs raise sets and two pair early (players.ts), so the third bet is mostly tens looking at tens.
 */

const onFlop = { street: "flop", acts: 1 } as const;
const onTurn = { street: "turn", acts: 1 } as const;

const kingTen: Spot = {
  id: "your-hand.king-ten",
  stack: 300,
  hero: "BTN",
  cards: "Kh Th",
  villains: {
    BB: { type: "rec", notes: "Calls with any pair. Raised once tonight: he'd flopped two pair." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 7d 3s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 33, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};
const aceTenHere = vary(kingTen, { id: "your-hand.king-ten-now-ace", cards: "Ah Th" });
const kingTenNit = vary(kingTen, {
  id: "your-hand.king-ten-nit",
  villains: { BB: { type: "nit", notes: "Bet-bet and he folds, unless he has it." } },
});
const kingTenWet = vary(kingTen, {
  id: "your-hand.king-ten-wet",
  line: { flop: { cards: "Tc 8c 7d", acts: "BB check, BTN bet 14, BB call" } },
});
const kingTenSixDeuce = vary(kingTen, {
  id: "your-hand.king-ten-t62",
  line: {
    flop: { cards: "Ts 6d 2c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3h", acts: "BB check, BTN bet 33, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
});

const jackTen = vary(kingTen, {
  id: "your-hand.jack-ten",
  cards: "Jh Th",
  line: {
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "2c", acts: "BB check" },
  },
});

const aceQueenThree: Spot = {
  id: "your-hand.ace-queen-three",
  stack: 300,
  hero: "BTN",
  cards: "Ac Qh",
  villains: {
    BB: { type: "rec", notes: "Paid off a river with second pair last week. Shrugged." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 8s 3c", acts: "BB check, BTN bet 16, BB call" },
    turn: { card: "6d", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

const jacksKing: Spot = {
  id: "your-hand.jacks-king-turn",
  stack: 300,
  hero: "BTN",
  cards: "Js Jc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 5c 2h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Ks", acts: "BB check" },
  },
};

const aceEightDry: Spot = {
  id: "your-hand.ace-eight-dry",
  stack: 300,
  hero: "BTN",
  cards: "Ad 8d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 7d 2c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "4h", acts: "BB check" },
  },
};
const queenNineWet: Spot = {
  id: "your-hand.queen-nine-wet",
  stack: 300,
  hero: "BTN",
  cards: "Qs 9s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qc Jc 6d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3h", acts: "BB check" },
  },
};

const eightsLow: Spot = {
  id: "your-hand.eights-seven-high",
  stack: 300,
  hero: "BTN",
  cards: "8s 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "7h 5c 2s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3d", acts: "BB check" },
  },
};
const eightsKingTurn = vary(eightsLow, {
  id: "your-hand.eights-seven-high-king",
  line: { turn: { card: "Kd", acts: "BB check" } },
});

const sevensStation: Spot = {
  id: "your-hand.ace-seven-station",
  stack: 300,
  hero: "BTN",
  cards: "As 7s",
  villains: {
    BB: {
      type: "station",
      tendencies: ["calls-any-size"],
      notes: "Has shown third pair on three rivers.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 7d 3h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2c", acts: "BB check" },
  },
};

export const streetsOfValue: Lesson = {
  id: "your-hand.streets-of-value",
  title: "How many times do they pay?",
  asks: "Is this one bet, two or three?",
  summary: "Count their calls on the flop, before you pick a size.",
  teaches: ["value-target"],
  needs: ["your-hand.six-jobs"],
  steps: [
    {
      id: "gut-count",
      title: "King-ten on ten-seven-trey",
      table: { spot: kingTen, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Button, $1/$2, $300. [Kh Th], and the flop is [Tc 7d 3s]. The big blind is a rec who calls with any pair. He checks.\n\nYou're going to bet, fine. But how many times? You get three streets. That's three chances to ask him for money, and you want to know now how many he'll say yes to.",
        },
        {
          kind: "question",
          question: {
            id: "gut",
            think: "predict",
            concepts: ["hand-category", "value-bet"],
            kind: "choice",
            prompt: "First guess. How many bets does king-ten get called by worse hands here?",
            options: [
              {
                id: "one",
                label: "One",
                verdict: "wrong",
                why: "His sevens, eights and nines are good for two on their own. Checking the rest of the way leaves a bet on the table.",
              },
              {
                id: "two",
                label: "Two, and the third depends",
                verdict: "best",
                why: "Two is easy. The third bet is a question about how many worse tens he has left.",
              },
              {
                id: "three",
                label: "Three, no question",
                verdict: "fine",
                why: "It's often three against this man. “No question” is what's wrong with it: change the kicker, the river or the person and it's gone.",
              },
            ],
            explain:
              "Two for sure, and a third that's thin. You can't see that by looking at king-ten. You get it by going through his hands and asking each one how much it'll take.",
          },
        },
      ],
    },
    {
      id: "ask-each-group",
      title: "Ask each group how much it'll take",
      table: { spot: kingTen, at: { street: "flop", acts: 2 } },
      blocks: [
        {
          kind: "question",
          question: {
            id: "sort-payers",
            think: "predict",
            concepts: ["value-target", "range", "combo"],
            kind: "sort",
            prompt:
              "Here's what calls your $14. Say quiet cards come. How many bets, this one included, does each group pay before it's had enough?",
            buckets: [
              { id: "once", label: "Pays once" },
              { id: "twice", label: "Pays twice" },
              { id: "third", label: "Still there for a third" },
              { id: "beats", label: "Beats you" },
            ],
            items: [
              {
                id: "tens",
                label: "Worse tens: Q-T, J-T, T-9, T-8 suited",
                hands: "QT, JT, T9, T8s",
                in: "third",
                why: "Top pair. Recs pay with it more than they should.",
              },
              {
                id: "sevens",
                label: "Sevens: A-7, 8-7 and friends",
                hands: "A7, K7s, 87, 97s, 76s",
                in: "twice",
              },
              { id: "nines", label: "9-9 and 8-8", hands: "99, 88", in: "twice" },
              {
                id: "small",
                label: "6-6, 5-5, 4-4, ace-trey suited",
                hands: "66, 55, 44, A3s",
                in: "once",
              },
              {
                id: "open-ender",
                label: "9-8, open-ended",
                hands: "98",
                in: "twice",
                why: "Pays on the flop and the turn. On the river it either got there or it's done.",
              },
              {
                id: "gutshots",
                label: "J-9 and 8-6 suited",
                hands: "J9, 86s",
                in: ["once", "twice"],
                why: "Four outs. Some of these stick around for one more.",
              },
              { id: "ace-ten", label: "A-T", hands: "AT", in: "beats" },
              {
                id: "monsters",
                label: "7-7, 3-3, T-7 suited",
                hands: "77, 33, T7s",
                in: "beats",
                why: "And they'd usually raise you before the river, which is decent of them.",
              },
            ],
            explain:
              "On the flop there are 127 worse hands calling and 15 better ones. It's a party. Notice who's paying, though: about half of them are sevens and small pairs that won't be there at the end.",
          },
        },
      ],
    },
    {
      id: "crowd-thins",
      title: "Each bet changes the crowd",
      table: { spot: kingTen },
      blocks: [
        {
          kind: "compare",
          head: ["Who's calling", "Worse", "Better"],
          rows: [
            ["Your first bet", "127", "15"],
            ["Your second", "about 90", "15, and the sets raise"],
            ["Your third", "26, if every ten stays", "8 ace-tens, plus the odd trap"],
          ],
          note: "Combos, from the hands you just sorted, on a quiet turn and river.",
        },
        {
          kind: "text",
          text: "The third bet isn't aimed at the people who called the first. Those left. It's aimed at whoever's still standing, and that's a smaller and better-dressed group.\n\nHere it's tens against tens. If all his worse tens pay, you're ahead 26 to 8. If half of them get tired, it's 13 to 8, plus a trap or two. Still a bet, but thin.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Count calls, not strength",
          text: "“How many streets is this hand worth?” means “how many times does a **worse** hand put money in?” The hands you're counting are your {value-target|value targets}. No worse hand left, no more bets, however pretty yours is.",
        },
      ],
    },
    {
      id: "one-kicker",
      title: "What a kicker is worth",
      table: { spot: jackTen, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Same flop, and now you've got [Jh Th]. Also top pair. Go straight to the end: two bets have gone in, the board's quiet, and it's his tens against yours.",
        },
        {
          kind: "compare",
          head: ["You have", "Worse tens", "Better tens"],
          rows: [
            ["A-T", "34", "0"],
            ["K-T", "26", "8"],
            ["Q-T", "18", "16"],
            ["J-T", "10", "24"],
          ],
          note: "His tens: A-T, K-T, Q-T, J-T, T-9 and T-8 suited.",
        },
        {
          kind: "question",
          question: {
            id: "jack-ten-count",
            think: "goal",
            concepts: ["value-target", "kicker", "thin-value"],
            kind: "choice",
            prompt: "So how many bets is jack-ten worth against this man?",
            options: [
              {
                id: "three",
                label: "Three: he's a caller and it's top pair",
                verdict: "wrong",
                why: "He's a caller, and by the third bet the hands calling beat you more than two to one.",
              },
              {
                id: "two",
                label: "Two",
                verdict: "best",
                why: "Sevens, eights, nines and draws pay twice. Then only tens are left and yours is one of the small ones.",
              },
              {
                id: "one",
                label: "One: the kicker's no good",
                verdict: "wrong",
                why: "The kicker only plays against other tens. A-7 and 9-9 don't care what's next to your ten.",
              },
            ],
            explain:
              "All four of these get called “top pair”. One's worth three bets with room to spare, one's worth two. The kicker hardly matters on the flop and it's the whole story by the river.",
          },
        },
      ],
    },
    {
      id: "why-count-early",
      title: "Why bother on the flop?",
      table: { spot: kingTen, at: onFlop },
      blocks: [
        {
          kind: "math",
          title: "Three bets, about two-thirds of the pot each",
          lines: [
            { say: "First bet, $14. Pot after he calls", sum: "21 + 14 + 14", is: 49, unit: "$" },
            { say: "Second bet, $33. Pot after he calls", sum: "49 + 33 + 33", is: 115, unit: "$" },
            {
              say: "Third bet, $75. He's put in, all told",
              sum: "14 + 33 + 75",
              is: 122,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "The third bet is $75. The first two together are $47. So the last street is where most of the money is, and it's the one you have to plan for, since by the river it's too late to make the pot bigger on the flop.\n\nIt also stops a familiar accident: betting two streets without thinking, arriving at the river with jack-ten, and asking “do I bet this?” You knew on the flop. It was a two-bet hand and you've used them.",
        },
      ],
    },
    {
      id: "three-people",
      title: "Same king-ten, three people",
      table: { spot: kingTen, at: onFlop },
      blocks: [
        {
          kind: "compare",
          head: ["", "First bet", "Second", "Third"],
          rows: [
            ["{nit}", "Tens, nines, eights", "A-T, sets, a stubborn Q-T", "Hands that beat you"],
            ["Rec", "Any pair, any draw", "Sevens, nines, draws", "Tens, mostly"],
            ["{station}", "Any pair, any draw", "The same people", "The same people again"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "who-adds-most",
            think: "predict",
            concepts: ["station", "nit", "value-target"],
            kind: "sort",
            prompt: "Put a number on king-ten against each of them, on a quiet board.",
            buckets: [
              { id: "one", label: "One bet" },
              { id: "two-plus", label: "Two, maybe a third" },
              { id: "three", label: "Three, and bigger" },
            ],
            items: [
              { id: "nit", label: "The nit", in: "one" },
              { id: "rec", label: "The rec", in: "two-plus" },
              {
                id: "station",
                label: "The station",
                in: "three",
                why: "Ace-seven calls the river. So does eight-seven. So does ace-trey, some nights.",
              },
            ],
            explain:
              "Between the nit and the station there are two whole streets, and the last one's the biggest. No kicker was ever worth that much.",
          },
        },
      ],
    },
    {
      id: "which-two",
      title: "Two bets. Which two?",
      table: { spot: jackTen, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "Say you've decided jack-ten gets two. You bet the flop, he called, and the turn is the [2h]. You've got one bet left and two streets to spend it on.\n\nAsk what the river card could do to **the hands that are paying you**. If it could scare them off or carry them past you, take the money now. If nothing much can happen, wait.",
        },
        {
          kind: "question",
          question: {
            id: "sort-boards",
            think: "predict",
            concepts: ["static", "dynamic", "value-target"],
            kind: "sort",
            prompt:
              "Each time you have a two-bet hand and the flop bet's been called. Bet the turn, or check it and bet the river?",
            buckets: [
              { id: "turn", label: "Flop and turn" },
              { id: "river", label: "Flop and river" },
            ],
            items: [
              { id: "ten-seven-trey", label: "[Jh Th] on [Tc 7d 3s], then [2h]", in: "river" },
              {
                id: "ten-eight-seven",
                label: "[Kh Th] on [Tc 8c 7d], then [2h]",
                in: "turn",
                why: "Any club, jack, nine or six makes somebody's hand and shuts up everybody else.",
              },
              { id: "ace-seven", label: "[Ad 8d] on [As 7c 2h], then [4s]", in: "river" },
              {
                id: "nine-high",
                label: "[Th 9h] on [9c 6c 4d], then [2h]",
                in: "turn",
                why: "A jack, queen, king or ace is bad news, and there's a flush draw. His sixes are only going to like this less.",
              },
              {
                id: "king-high",
                label: "[Kd 9d] on [Kc 7s 2h], then [3s]",
                in: "river",
                why: "No card scares a pair of sevens much more than the king already did.",
              },
            ],
            explain:
              "Sleepy boards: bet, check, bet. The check costs nearly nothing and it does something for you, because his pair of sevens has just watched you lose interest. Busy boards: bet, bet, and then be happy to check.",
          },
        },
      ],
    },
    {
      id: "the-check-pays",
      title: "The river, after a check",
      table: { spot: jackTen },
      blocks: [
        {
          kind: "text",
          text: "You checked the turn behind him. The river pairs the deuce, and he checks again. If he'd had a big ten or better he'd probably have bet by now: nobody likes missing two streets with a good hand.",
        },
        {
          kind: "question",
          question: {
            id: "second-street",
            think: "choose",
            concepts: ["value-target", "thin-value"],
            kind: "act",
            prompt: "$49 in the middle. This is your second bet, if you want it.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You said two bets and you've made one. Those sevens think they're good now.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Sevens, nines, eights and small tens can all find this call, after the way you played the turn.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "The sevens fold and the king-tens don't. You've aimed past the people you were counting on.",
              },
            ],
            explain:
              "You're ahead of around nine in ten of what he's got left, though a good half of that has nothing and won't call. The part that calls half the pot is sevens, middle pairs and small tens. That's street two, collected on the river.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The same check, with the wrong hand",
          text: "Checking the turn is a plan with jack-ten. With **ace-ten** on this board it's a street thrown away: his king-ten, queen-ten and nines were going to pay all three. The check isn't clever or timid by itself. It depends on whether you've got three bets coming.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Count again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-ten",
            title: "How many bets?",
            start: {
              table: { spot: kingTen, at: onFlop },
              question: {
                id: "start",
                think: "predict",
                concepts: ["value-target"],
                kind: "choice",
                prompt: "[Kh Th] on [Tc 7d 3s], against the rec. How many?",
                options: [
                  {
                    id: "one",
                    label: "One, then check it down",
                    verdict: "wrong",
                    why: "Sevens and nines have a second one in them.",
                  },
                  {
                    id: "two",
                    label: "Two, and a thin third on a quiet river",
                    verdict: "best",
                    why: "26 worse tens against 8 better, if they all call.",
                  },
                  {
                    id: "five",
                    label: "Three, and keep getting bigger",
                    verdict: "fine",
                    why: "Three, probably. By the end you're playing against tens only, so there's a limit.",
                  },
                ],
                explain: "Two, and a look at the river before the third.",
              },
            },
            twists: [
              {
                id: "ace",
                changes: "cards",
                from: "start",
                say: "Swap the king for an ace: [Ah Th].",
                table: { spot: aceTenHere, at: onFlop },
                question: {
                  id: "ace",
                  think: "predict",
                  concepts: ["value-target", "kicker"],
                  kind: "choice",
                  prompt: "How many now?",
                  options: [
                    {
                      id: "two",
                      label: "Still two and a maybe",
                      verdict: "wrong",
                      why: "What was the maybe about? Ace-tens. You're holding one, and the rest tie.",
                    },
                    {
                      id: "three",
                      label: "Three, and check none of them",
                      verdict: "best",
                      why: "All 34 of his other tens are worse. The third bet has no better ten to run into.",
                    },
                    {
                      id: "one",
                      label: "Fewer: he won't put me on a hand this good",
                      verdict: "wrong",
                      why: "What he puts you on doesn't stop queen-ten calling. It never has.",
                    },
                  ],
                  explain:
                    "Same pair, one kicker better, one full street more. And it's the big one.",
                },
                shift:
                  "His calls are the same calls. What moved is which side of them you're on at the end: king-ten loses to eight of his tens, ace-ten to none.",
              },
              {
                id: "wet",
                changes: "board",
                from: "start",
                say: "King-ten again, against the rec, and the flop comes [Tc 8c 7d].",
                table: { spot: kingTenWet, at: onFlop },
                question: {
                  id: "wet",
                  think: "choose",
                  concepts: ["dynamic", "value-target"],
                  kind: "choice",
                  prompt: "Two-bet hand. Which two, and why?",
                  options: [
                    {
                      id: "flop-turn",
                      label: "Flop and turn, while the draws still have hope",
                      verdict: "best",
                      why: "They'll pay today for cards that haven't come. Twenty of the 47 cards you can't see bring a club or put a one-card straight out there.",
                    },
                    {
                      id: "flop-river",
                      label: "Flop and river, so he feels better about his pair",
                      verdict: "wrong",
                      why: "By the river most of these have either beaten you or given up. There's hardly anybody in between.",
                    },
                    {
                      id: "turn-river",
                      label: "Turn and river, once I know which cards came",
                      verdict: "wrong",
                      why: "You'd be giving a {free-card} to most of the hands that would pay for one.",
                    },
                  ],
                  explain:
                    "He's got more hands that call here, not fewer. They've just got a shelf life. If a blank turn comes, bet again. If a club comes, you were lucky to get one in.",
                },
                shift:
                  "Still two bets, give or take. The number didn't move much. The **when** did.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Back to [Tc 7d 3s]. The big blind is a nit.",
                table: { spot: kingTenNit, at: onFlop },
                question: {
                  id: "nit",
                  think: "predict",
                  concepts: ["nit", "value-target"],
                  kind: "choice",
                  prompt: "How many times does he pay with worse?",
                  options: [
                    {
                      id: "once",
                      label: "Once",
                      verdict: "best",
                      why: "Nines, eights and a jack-ten call one. Ask again and they're gone, and ace-ten isn't.",
                    },
                    {
                      id: "twice",
                      label: "Twice: top pair, second kicker",
                      verdict: "wrong",
                      why: "Name the second call. Queen-ten, if he's feeling wild. Against ace-ten, jacks and three sets.",
                    },
                    {
                      id: "none",
                      label: "None, so check it down",
                      verdict: "wrong",
                      why: "He called a raise with nines and eights. They'll look at one flop bet.",
                    },
                  ],
                  explain: "One bet, then a cheap showdown. If he bets the river big, it's easy.",
                },
                shift:
                  "Same cards and same flop as the start. One less customer who can't leave, and king-ten dropped from thick to barely thin.",
              },
              {
                id: "other-dry",
                changes: "board",
                from: "start",
                say: "The rec again, and the flop is [Ts 6d 2c] instead of [Tc 7d 3s].",
                table: { spot: kingTenSixDeuce, at: onFlop },
                question: {
                  id: "other-dry",
                  think: "predict",
                  concepts: ["static", "value-target"],
                  kind: "choice",
                  prompt: "Two of the three cards are different. What about the count?",
                  options: [
                    {
                      id: "fewer",
                      label: "Fewer: sixes and deuces are rarer than sevens",
                      verdict: "wrong",
                      why: "A touch fewer calls on the flop. Those were never the ones who paid the river.",
                    },
                    {
                      id: "more",
                      label: "More: it's even drier, so he'll believe me less",
                      verdict: "wrong",
                      why: "He never had a view on whether to believe you. He had a pair.",
                    },
                    {
                      id: "same",
                      label: "The same: two, and a thin third",
                      verdict: "best",
                      why: "Middle pairs pay twice, tens pay at the end, and the same eight ace-tens beat you.",
                    },
                  ],
                  explain:
                    "Swap sevens for sixes and treys for deuces and go through the groups. Every one of them does what it did before.",
                },
                shift:
                  "Nothing moved. New cards only matter if they change who calls, and these ones just renamed the middle pair.",
              },
            ],
            lesson:
              "The kicker added a street, the board moved **when**, the nit took a street away, and a different sleepy flop did nothing at all.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Go through what calls and ask each one: how many bets have you got in you?",
    "The third bet is called by different people from the first.",
    "Two bets on a busy board: flop and turn. On a sleepy one: flop and river.",
    "Checking the turn is a plan with a two-bet hand and a leak with a three-bet hand.",
  ],
  drills: [
    {
      id: "count-six",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["value-target", "hand-category"],
          kind: "sort",
          prompt:
            "You raised the button and a rec called in the big blind. $300 deep. How many bets does he pay with worse?",
          buckets: [
            { id: "none", label: "None" },
            { id: "two", label: "One or two" },
            { id: "three", label: "Three" },
          ],
          items: [
            { id: "ace-king", label: "[Ad Kc] on [Ks 8h 3d]", in: "three" },
            { id: "ace-jack", label: "[As Js] on [Jd 6c 2s]", in: "three" },
            {
              id: "king-nine",
              label: "[Kh 9h] on [Ks 8h 3d]",
              in: "two",
              why: "Loses to four better kings by the third bet.",
            },
            {
              id: "weak-ace",
              label: "[Ah 5h] on [As Td 6c]",
              in: "two",
              why: "Tens and sixes pay it. So would ace-nine, and ace-nine wins.",
            },
            { id: "nines", label: "[9s 9h] on [Jd 6c 2s]", in: "two" },
            {
              id: "fives",
              label: "[5h 5s] on [Qd 8s 4c]",
              in: "none",
              why: "A four, if you're lucky. Everything else that calls is better.",
            },
          ],
          explain:
            "Best kicker, three. Poor kicker or a pair just under the top card, one or two. Third pair and below, zero, which is fine. Zero-bet hands have a job too.",
        },
      ],
    },
    {
      id: "ace-queen-whole",
      table: { spot: aceQueenThree },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop-count",
          think: "predict",
          concepts: ["value-target"],
          kind: "choice",
          prompt:
            "Go back to the flop: ace-queen on [Qd 8s 3c], he checks. Which plan matches the hand?",
          options: [
            {
              id: "three",
              label: "Bet all three streets unless something ugly comes",
              verdict: "best",
              why: "Any queen he has is worse, and there are a lot of queens in a rec's pocket.",
            },
            {
              id: "check-turn",
              label: "Bet the flop, check the turn, bet the river",
              verdict: "wrong",
              why: "That's the plan for queen-nine. You'd be giving away the middle bet for nothing.",
            },
            {
              id: "trap",
              label: "Check now and let him hang himself",
              verdict: "wrong",
              why: "He doesn't bet, he calls. There's no rope in that.",
            },
          ],
          explain: "Top pair, top kicker, sleepy board, a man who calls. Three.",
        },
        {
          id: "turn",
          think: "read",
          concepts: ["value-target", "range"],
          kind: "pick",
          prompt:
            "He called $16. The turn was the [6d] and you bet $40. Which worse hands called again?",
          options: [
            { id: "queen-ten", label: "[Qs Ts]", right: true },
            { id: "king-eight", label: "[Kh 8h]", right: true },
            { id: "nines", label: "[9c 9d]", right: true },
            {
              id: "ten-nine",
              label: "[Th 9h]",
              right: true,
              why: "Needs a jack, or a seven now. A rec isn't folding that for $40, most nights.",
            },
            {
              id: "ace-trey",
              label: "[Ad 3d]",
              right: true,
              why: "Bottom pair and a flush draw. He's never been happier.",
            },
            {
              id: "king-jack",
              label: "[Kc Jh]",
              right: false,
              why: "Even this man's got a limit, and it's no pair and no draw.",
            },
          ],
          explain:
            "Queens, eights, middling pairs and draws. The draws are about to run out of road.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["value-target", "hand-category"],
          kind: "act",
          prompt: "The river is the [2s] and he checks. $133 in the middle, $234 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You planned three and nothing ugly came. He once paid off with second pair and shrugged.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Every eight calls. So does every queen, and they'd have paid twice that.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Worse queens pay it, and a fair few eights do too.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$234 is a lot to ask an eight for. You want the biggest number his pairs say yes to.",
            },
          ],
          explain:
            "You're beating nearly everything he has: he'd have raised two pair or a set by now. The missed ten-nines fold to anything, so this bet is for the queens and the eights.",
        },
      ],
    },
    {
      id: "overcard-cost",
      table: { spot: jacksKing },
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
          id: "before",
          think: "predict",
          concepts: ["overpair", "value-target"],
          kind: "choice",
          prompt: "On the flop, [9d 5c 2h], how many bets were your jacks worth against a rec?",
          options: [
            {
              id: "one",
              label: "One",
              verdict: "wrong",
              why: "Any nine pays two, and so do eights and tens.",
            },
            {
              id: "three",
              label: "Three, or close to it",
              verdict: "best",
              why: "All his nines are worse, and so is every pair he'd have just called with.",
            },
            {
              id: "zero",
              label: "Fold them out before a queen comes",
              verdict: "wrong",
              why: "You want nines to stay. You're beating them.",
            },
          ],
          explain: "Overpair on a dry little board. Three on a good runout.",
        },
        {
          id: "after",
          think: "predict",
          concepts: ["overcard", "value-target"],
          kind: "choice",
          prompt: "Now the turn is the [Ks]. What did it cost you?",
          options: [
            {
              id: "nothing",
              label: "Nothing: he didn't have a king before, so you're still ahead",
              verdict: "wrong",
              why: "You are ahead, about nine times in ten. Being ahead was never the question. Being paid was.",
            },
            {
              id: "a-street",
              label: "A street or more: his nines don't want to pay twice now",
              verdict: "best",
              why: "You're still winning. They just stopped feeling like it's worth finding out.",
            },
            {
              id: "hand",
              label: "The hand: assume he has the king",
              verdict: "wrong",
              why: "He has a king less than one time in ten. That's not what hurt.",
            },
          ],
          explain:
            "The quiet kind of bad card. It beat almost nothing of his, and it made every nine and eight look at the ceiling. Three bets turned into one, probably on the river after a check.",
        },
      ],
    },
    {
      id: "three-people-aj",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["nit", "rec", "station", "value-target"],
          kind: "sort",
          prompt:
            "You've got [Ad Jc] on [Jh 8s 4d], in position, one caller. Quiet cards come. Match the plan to the caller.",
          buckets: [
            { id: "slow", label: "Two bets, then care" },
            { id: "three", label: "Three ordinary bets" },
            { id: "big", label: "Three, each one bigger than feels polite" },
          ],
          items: [
            { id: "nit", label: "Folds jack-ten to a second bet", in: "slow" },
            {
              id: "rec",
              label: "Calls with any pair, winces on the river, calls anyway",
              in: "three",
            },
            { id: "station", label: "Called $20 and $90 with the same third pair", in: "big" },
          ],
          explain:
            "Top pair, top kicker is about the best one-pair hand there is, and it's still worth whatever the person opposite is willing to pay for theirs.",
        },
      ],
    },
    {
      id: "dry-ace",
      table: { spot: aceEightDry },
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
          id: "move",
          think: "choose",
          concepts: ["thin-value", "static"],
          kind: "act",
          prompt:
            "Your $14 on [As 7d 2c] got called, the turn is the [4h], and he checks. $49 out there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Two-bet hand, sleepy board. Bet the river, when his seven has convinced itself.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "It gets called by sevens and small aces too. You'll be less sure on the river, that's all.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Now you're hearing from better aces and from nobody else.",
            },
          ],
          explain:
            "Ace-eight beats sevens, nines and the little aces, and loses to a lot of bigger aces. Two bets' worth. Nothing on the river is going to scare a seven that the ace didn't scare already, so spend the second one there.",
        },
      ],
    },
    {
      id: "wet-queen",
      table: { spot: queenNineWet },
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
          id: "move",
          think: "choose",
          concepts: ["thin-value", "dynamic"],
          kind: "act",
          prompt: "[Qs 9s] on [Qc Jc 6d]. He called $14 and checks the [3h]. $49 out there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Clubs, king-ten, ten-nine and ace-ten all get a free look, and on the river they either beat you or fold.",
            },
            {
              id: "real",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Two-bet hand, and the people who'd pay the second one are here today.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.2,
              verdict: "wrong",
              why: "$10 to see a river that could be worth your stack. They'll take that deal, and they should.",
            },
          ],
          explain:
            "Top pair with a poor kicker, the same as ace-eight on the ace-high board. That one waited for the river. This one can't: jacks and draws pay now, and on a lot of rivers they won't.",
        },
      ],
    },
    {
      id: "eights-low",
      table: { spot: eightsLow },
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
          id: "payers",
          think: "read",
          concepts: ["value-target", "overpair"],
          kind: "pick",
          prompt:
            "Pocket eights again, this time as the biggest pair about. He called $14 and the turn is the [3d]. Who pays a second bet?",
          options: [
            { id: "ace-seven", label: "[Ad 7c]", right: true },
            { id: "sixes", label: "[6h 6c]", right: true },
            {
              id: "ace-five",
              label: "[Ac 5d]",
              right: true,
              why: "A pair, and any four makes a straight.",
            },
            {
              id: "ace-four",
              label: "[As 4s]",
              right: false,
              why: "He'd pay, with a smile. He just made a straight.",
            },
            {
              id: "queen-jack",
              label: "[Qd Jh]",
              right: false,
              why: "Two overcards and no interest.",
            },
          ],
          explain:
            "Sevens, fives, sixes. Ace-four and six-four got there, and that's fewer hands than it feels like: about one in fourteen of what he has.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["overpair", "value-target"],
          kind: "act",
          prompt: "He checks. $49 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "It keeps it small. Twenty-four cards in the deck are bigger than an eight, though, and each one makes your next bet harder.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Take the second bet while eights are still the best pair anybody can see.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "Fives and sixes fold, and those were the point.",
            },
          ],
          explain:
            "Same rule as before, applied to a little overpair. Half the deck can take your customers away, so this is flop and turn.",
        },
      ],
    },
    {
      id: "eights-low-king",
      table: { spot: eightsKingTurn },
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
          id: "move",
          think: "choose",
          concepts: ["overcard", "showdown-value"],
          kind: "act",
          prompt: "Same eights, same flop, same caller. The turn is the [Kd] and he checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Still ahead of nearly all of it, and hardly any of it wants to pay today.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "wrong",
              why: "Sevens and fives were good for another one until that card. Now the ones that call include all the kings.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "A small one can still get paid by a seven. Checking gets the same seven on the river, in a better mood.",
            },
          ],
          explain:
            "He's got a king about one time in fifteen, so you're not beaten. You just went from a two-bet hand to a hand that'd like a cheap showdown and maybe a little river bet. The eights didn't do anything.",
        },
      ],
    },
    {
      id: "station-third",
      table: { spot: sevensStation },
      tags: {
        level: 3,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-calls",
          think: "read",
          concepts: ["station", "value-target"],
          kind: "sort",
          prompt:
            "Second pair, two bets called, and the river pairs the deuce. He's shown third pair on three rivers. What's in his hand?",
          buckets: [
            { id: "worse-calls", label: "Worse, and he'd call" },
            { id: "worse-folds", label: "Worse, and even he folds" },
            { id: "better", label: "Better" },
          ],
          items: [
            {
              id: "tens",
              label: "Any ten",
              hands: "AT, KT, QT, JT, T9, T8, T6s, T5s",
              in: "better",
            },
            {
              id: "sevens",
              label: "Smaller sevens",
              hands: "K7, Q7, J7s, 97, 87, 76, 75s",
              in: "worse-calls",
            },
            {
              id: "treys",
              label: "Treys, and 6-6 down to 4-4",
              hands: "A3, K3s, 66, 55, 44",
              in: "worse-calls",
            },
            {
              id: "middle",
              label: "9-9 and 8-8",
              hands: "99, 88",
              in: "better",
              why: "Small as they look, they're bigger than a seven.",
            },
            {
              id: "missed",
              label: "9-8, J-9, 8-6 and 6-5, all missed",
              hands: "98, J9, 86, 65",
              in: "worse-folds",
            },
          ],
          explain:
            "The callers split close to down the middle: a pile of small pairs you beat, a pile of tens and middle pairs you don't.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["station", "thin-value"],
          kind: "act",
          prompt: "$99 in the middle. He checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "The worse hands that call and the better hands that call come out nearly level. No profit in it, so take the showdown.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Close, and a shade on the losing side: 74 combos that pay, 87 that beat you, and that's if he calls with every trey.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "He might call with anything, and “anything” has 87 combos in it that beat you.",
            },
          ],
          explain:
            "Even a station has a last street. He gives second pair an extra bet that nobody else would, and you've had it. After that, his tens are calling too.",
        },
      ],
    },
    {
      id: "plan-it",
      table: { spot: kingTenWet, at: onFlop },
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
          id: "say-plan",
          think: "choose",
          concepts: ["value-target", "dynamic"],
          kind: "say",
          prompt:
            "[Kh Th] on [Tc 8c 7d]. Say the plan for all three streets in one line, with an “unless” in it.",
          model:
            "I bet now and bet a blank turn, for his eights, sevens and draws, then check the river, unless a club, a jack, a nine or a six comes on the turn, and then I stop there.",
          points: [
            "A number: how many bets",
            "Which streets, and why those",
            "Who's paying",
            "The cards that would change it",
          ],
          explain:
            "If the turn's a deuce you'll bet without thinking, and if it's the nine of clubs you'll check without thinking. That's what the plan was for: you did the thinking when it was quiet.",
        },
      ],
    },
  ],
};

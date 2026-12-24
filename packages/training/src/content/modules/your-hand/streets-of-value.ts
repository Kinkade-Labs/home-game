import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/*
 * The rec's hands that call $14 on T-7-3: AT, KT, QT, JT, T9, T8s, 77, 33, T7s, A7, K7s, 87, 97s,
 * 76s, 99, 88, 66-44, A3s, 98, J9, 86s. Queens, kings, aces and jacks re-raised before the flop.
 * Recs raise sets and two pair early (players.ts), so the third bet is mostly tens looking at tens.
 * A looser rec pays some rivers with sevens, too, which would give jack-ten a third bet. The note
 * on him is what makes it two.
 */

const onFlop = { street: "flop", acts: 1 } as const;

const kingTen: Spot = {
  id: "your-hand.king-ten",
  stack: 300,
  hero: "BTN",
  cards: "Kh Th",
  villains: {
    BB: {
      type: "rec",
      notes: "Paid a river with top pair, bad kicker. Folded a seven on another, and showed it.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 7d 3s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 35, BB call" },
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
    turn: { card: "3h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
});

const jackTen = vary(kingTen, {
  id: "your-hand.jack-ten",
  cards: "Jh Th",
  line: { turn: { card: "2h", acts: "BB check" }, river: null },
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
  villains: {
    BB: {
      type: "rec",
      notes: "Folded a pair to a second bet earlier. Called a river with one after a checked turn.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 7d 2c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "4h", acts: "BB check, BTN check" },
    river: { card: "Jc", acts: "BB check" },
  },
};
const kingNineDry: Spot = {
  id: "your-hand.king-nine-dry",
  stack: 300,
  hero: "BTN",
  cards: "Kd 9d",
  villains: { BB: { type: "rec", notes: "Calls flops and turns with any pair. Always has." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 7s 2h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3s", acts: "BB check" },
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
const eightsAceTurn = vary(eightsLow, {
  id: "your-hand.eights-seven-high-ace",
  line: { turn: { card: "Ad", acts: "BB check" } },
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
          text: "Button, $1/$2, $300. [Kh Th], and the flop is [Tc 7d 3s]. The big blind is a rec. You've seen him pay off a river with top pair and a bad kicker, and fold a seven on another. He checks.\n\nYou're going to bet, fine. But how many times? You get three streets. That's three chances to ask him for money, and you want to know now how many he'll say yes to.",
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
                label: "Two",
                verdict: "fine",
                why: "Two is easy, and stopping there is the common mistake. He has a lot of worse tens and he's shown you what he does with them.",
              },
              {
                id: "three",
                label: "Three, if nothing ugly comes",
                verdict: "best",
                why: "The first two are for his pairs and draws. The third is for his worse tens, and there are enough of them.",
              },
            ],
            explain:
              "Three, and you can't see that by looking at king-ten. You get it by going through his hands and asking each one how much it'll take. Change your kicker and you'll get a different answer from the same list.",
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
            ["Your third", "26 tens", "8 ace-tens, plus the odd trap"],
          ],
          note: "Combos, from the hands you just sorted, on a quiet turn and river.",
        },
        {
          kind: "text",
          text: "The third bet isn't aimed at the people who called the first. Those left. It's aimed at whoever's still standing, and that's a smaller and better-dressed group.\n\nHere it's tens against tens. On the end you only need more than half of the callers to be worse. If all his tens pay, that's 26 to 8. Say half of the worse ones get tired: still 13 to 8. So you bet. Just don't mistake it for the first bet, when you were ahead of nearly everyone.",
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
                why: "He's a caller, but not with sevens on the river. By then it's tens, and they beat you more than two to one.",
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
        {
          kind: "text",
          text: "What would give jack-ten a third bet? Somebody else calling it. He has about forty-five sevens, eights and nines that paid twice. Fourteen of those paying again gets you level, and fifteen puts you in front. You watched this man fold a seven on a river, so no. Against somebody who shows you sevens on the river, yes.",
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
            { say: "Second bet, $35. Pot after he calls", sum: "49 + 35 + 35", is: 119, unit: "$" },
            {
              say: "Third bet, $80. He's put in, all told",
              sum: "14 + 35 + 80",
              is: 129,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "The third bet is $80. The first two together are $49. So the last street is where most of the money is, and it's the one you have to plan for, since by the river it's too late to make the pot bigger on the flop.\n\nIt also stops a familiar accident: betting two streets without thinking, arriving at the river with jack-ten, and asking “do I bet this?” You knew on the flop. It was a two-bet hand and you've used them.",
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
            ["This rec", "Any pair, any draw", "Tens, nines, sevens, draws", "Tens"],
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
              { id: "two-plus", label: "Three, the last one modest" },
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
              "Between the nit and the other two there are two whole streets, and the last one's the biggest. No kicker was ever worth that much.",
          },
        },
      ],
    },
    {
      id: "which-two",
      title: "Two bets. Which two?",
      table: { spot: jackTen },
      blocks: [
        {
          kind: "text",
          text: "Jack-ten gets two bets. You've made one, he called, and the turn is the [2h]. One bet left, two streets to spend it on.",
        },
        {
          kind: "question",
          question: {
            id: "now-or-later",
            think: "choose",
            concepts: ["dynamic", "value-target"],
            kind: "act",
            prompt: "He checks. $49 in the middle.",
            hint: "Go through the hands that are paying you. What could the river do to each of them?",
            options: [
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "best",
                why: "Nine-eight, jack-nine, sevens and nines all pay now. Plenty of them won't be able to on the river.",
              },
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You can still collect it on the river from a seven that's stopped worrying. You've just let the draws off.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.6,
                verdict: "wrong",
                why: "Now you're asking sevens for $80. The bigger tens will be delighted to answer for them.",
              },
            ],
            explain:
              "Two kinds of customer leave between now and the river. His straight draws either get there or stop paying. And twelve cards (any ace, king or queen) are bigger than your ten, which can beat you and never cheers up a seven. So take the money while it's here.",
          },
        },
      ],
    },
    {
      id: "cost-of-waiting",
      title: "What waiting costs",
      table: { spot: jackTen },
      blocks: [
        {
          kind: "text",
          text: "Take that choice to four boards. A two-bet hand, the flop bet's been called, one bet left. You can bet the turn and check the river, or check the turn and bet the river. For each one, look at which river cards beat you or shut up the hand that was going to pay.",
        },
        {
          kind: "compare",
          head: ["You have, on", "River cards you don't want", "Waiting costs"],
          rows: [
            ["[Kh Th] on [Tc 8c 7d 2h]", "26 of 46: clubs, J, 9, 6, A, Q", "A lot"],
            ["[Jh Th] on [Tc 7d 3s 2h]", "12: A, K, Q", "Some"],
            ["[Kd 9d] on [Kc 7s 2h 3s]", "4 aces, and now and then a spade", "A little"],
            ["[Ad 8d] on [As 7d 2c 4h]", "Hardly any", "Next to nothing"],
          ],
          note: "Counted on the turn, from the 46 cards you can't see. Any straight or flush that's already there, like 5-3 on the last board, has you beat whichever street you bet.",
        },
        {
          kind: "text",
          text: "Read it downwards. On the first board more than half the deck changes something. On the last one there's hardly a draw he'd have called with, and nothing can come that's bigger than an ace. The sleepier the board, the less you lose by waiting.\n\nBut you do lose. If he'd call you on either street, waiting can only cost you customers. A sleepy board doesn't make the later bet better. It makes it **nearly as good**, and then the person can tip it.",
        },
      ],
    },
    {
      id: "when-to-wait",
      title: "What tips it",
      blocks: [
        {
          kind: "text",
          text: "Some people see a second bet and decide they've had enough. The same people see you check, and talk themselves into it: he's given up, my seven must be good. If you've watched somebody do that, the river is the better place for your second bet.\n\nSo waiting wants two things. The board has to be asleep, so your customer's still there. And he has to be easier to sell to after a check.",
        },
        {
          kind: "question",
          question: {
            id: "sort-boards",
            think: "predict",
            concepts: ["static", "dynamic", "value-target"],
            kind: "sort",
            prompt:
              "Each time you have a two-bet hand, the flop bet's been called, and he checks the turn. Bet it now, or check and bet the river?",
            buckets: [
              { id: "turn", label: "Bet the turn" },
              { id: "river", label: "Wait for the river" },
            ],
            items: [
              {
                id: "ten-eight-seven",
                label: "[Kh Th] on [Tc 8c 7d], then [2h]. Calls turns",
                in: "turn",
                why: "Any club, jack, nine or six makes somebody's hand and shuts up everybody else.",
              },
              {
                id: "wet-folder",
                label: "[Kh Th] on [Tc 8c 7d], then [2h]. Folds to second bets",
                in: "turn",
                why: "He does fold more here. But he's folding draws and pairs that had a real chance against you, and half the rivers spoil the later bet.",
              },
              {
                id: "king-caller",
                label: "[Kd 9d] on [Kc 7s 2h], then [3s]. Calls turns with any pair",
                in: "turn",
                why: "The board would let you wait. He's buying today, so there's no reason to.",
              },
              {
                id: "king-folder",
                label: "[Kd 9d] on [Kc 7s 2h], then [3s]. Folds to second bets, pays after a check",
                in: "river",
                why: "Not much is coming to scare him, and a check is what loosens his grip.",
              },
              {
                id: "nine-high",
                label: "[Th 9h] on [9c 6c 4d], then [2h]. Calls turns",
                in: "turn",
                why: "Any jack, queen, king or ace is bigger than your nine, which is sixteen cards, and there's a flush draw. His sixes are only going to like this less.",
              },
            ],
            explain:
              "The turn is the normal answer. To wait, you need a reason you could say out loud: not much can hurt me, **and** I've seen this person pay after a check, or bet when I do.",
          },
        },
      ],
    },
    {
      id: "the-check-pays",
      title: "The river, after a check",
      table: { spot: aceEightDry },
      blocks: [
        {
          kind: "text",
          text: "Here's one worth waiting on. [Ad 8d] on [As 7d 2c]. This man folded a pair to a second bet earlier and called a river with one after the turn went check, check. You bet the flop, checked the [4h] behind him, and the river's the [Jc]. He checks again. With a good ace he'd probably have bet by now, since nobody likes missing two streets with a real hand.",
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
                why: "Sevens, nines, a jack that just paired and the little aces can all find this call, after the way you played the turn.",
              },
              {
                id: "double",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "The sevens fold and ace-ten doesn't. You've aimed past the people you were counting on.",
              },
            ],
            explain:
              "You're ahead of most of what he's got left, and of most of what calls half the pot. The check earned that. Betting it anyway is the part people forget: they check the turn to keep it small and then check the river out of habit.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The same check, with the wrong hand",
          text: "Checking the turn is a plan with ace-eight. With **ace-king** on this board it's a street thrown away: the smaller aces he called with were going to pay again. Before you check, ask how many bets you had coming. Two, and you can choose which. Three, and you've just skipped one.",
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
                    id: "three",
                    label: "Three, if the river's quiet",
                    verdict: "best",
                    why: "26 worse tens against 8 better, if they all call.",
                  },
                  {
                    id: "none-ugly",
                    label: "Three, whatever comes",
                    verdict: "wrong",
                    why: "An ace on the end gives his ace-sevens two pair and makes the small tens think twice. Look before you bet.",
                  },
                ],
                explain: "Three, and a look at the river before the last one.",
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
                      id: "same",
                      label: "Three, the same as before",
                      verdict: "fine",
                      why: "Right count. But what kept king-ten's last bet modest was the ace-tens, and now you're the one holding an ace.",
                    },
                    {
                      id: "three",
                      label: "Three, and the last one can be bigger",
                      verdict: "best",
                      why: "34 of his tens are worse and the rest tie. The third bet has no better ten to run into.",
                    },
                    {
                      id: "one",
                      label: "Fewer: he won't put me on a hand this good",
                      verdict: "wrong",
                      why: "What he puts you on doesn't stop queen-ten calling. It never has.",
                    },
                  ],
                  explain:
                    "With king-ten, every extra dollar on the river costs you something when he has ace-ten. With ace-ten it doesn't, so charge the queen-tens whatever they'll stand.",
                },
                shift:
                  "Still three bets, from the same people. What moved is how much the last one can be: king-ten loses to eight of his tens, ace-ten to none.",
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
                  prompt: "Say you get two bets here. Which two, and why?",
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
                  "One bet fewer, because so few of his calls survive to a third. And there's a hurry now: both of them go in before the river.",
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
                  explain:
                    "One, then a cheap showdown. You might still bet later because he folds so much, ace-ten included. That's a bluff, and it stands or falls on who leaves. Don't count it as value.",
                },
                shift:
                  "Same cards and same flop as the start. The sevens, the draws and most of the small tens have gone, and two of the three bets went with them.",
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
                      label: "The same: three, the last one modest",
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
              "The kicker made the last bet bigger, the wet board took one away and put a clock on the others, the nit took two, and swapping two of the cards did nothing at all.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Go through what calls and ask each one: how many bets have you got in you?",
    "The third bet is called by different people from the first.",
    "Two bets? Flop and turn, unless not much can hurt you and he pays better after a check.",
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
          at: { street: "flop", acts: 1 },
          concepts: ["value-target"],
          kind: "choice",
          prompt: "Ace-queen on [Qd 8s 3c] and he checks. Which plan matches the hand?",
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
              why: "That's for a weaker queen, against a more nervous man. You'd be giving away the middle bet for nothing.",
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
          at: { street: "turn", acts: 3 },
          concepts: ["value-target", "range"],
          kind: "pick",
          prompt:
            "He called $16. The turn's the [6d], you bet $40, and he called that too. Which worse hands are still in there?",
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
          at: { street: "flop", acts: 1 },
          concepts: ["overpair", "value-target"],
          kind: "choice",
          prompt: "Jacks on [9d 5c 2h], against a rec who's checked. How many bets are they worth?",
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
              why: "All his nines are worse, and so is nearly every pair he'd have just called with.",
            },
            {
              id: "zero",
              label: "None: fold him out before a queen comes",
              verdict: "wrong",
              why: "You want nines to stay. You're beating them.",
            },
          ],
          explain: "Overpair on a dry little board. Three on a good runout.",
        },
        {
          id: "who-has-kings",
          think: "read",
          concepts: ["overcard", "range"],
          kind: "choice",
          prompt:
            "You bet, he called, and the turn is the [Ks]. How often has that card put him in front?",
          options: [
            {
              id: "rarely",
              label: "Less than one time in ten",
              verdict: "best",
              why: "King-nine, king-five suited, a stray king with ideas. Kings without a pair mostly folded the flop.",
            },
            {
              id: "third",
              label: "About one time in three",
              verdict: "wrong",
              why: "With what? He called a bet on nine-five-deuce. King-queen and king-ten were looking at two undercards and nothing else.",
            },
            {
              id: "half",
              label: "Half the time: recs always have a king",
              verdict: "wrong",
              why: "They have one in the stories. Go through what called $14 and count.",
            },
          ],
          explain:
            "He had to have a reason to call $14 on nine-five-deuce, and a bare king isn't much of one. You're still ahead about nine times in ten.",
        },
        {
          id: "after",
          think: "choose",
          concepts: ["overcard", "value-target"],
          kind: "act",
          prompt: "He checks. $49 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Safe, and it leaves the nines wondering. But he was going to pay this street with them.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Nines, fives and pocket pairs didn't fold hands they liked because of one king.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "At this price a nine does start believing in the king.",
            },
          ],
          explain:
            "The scary-looking card that didn't change much. The hands that called $14 can nearly all call again, and you beat nearly all of them. You may lose the third bet, since his nines are a little less proud. The second one's still there.",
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
      id: "sleepy-king",
      table: { spot: kingNineDry },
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
            "Your $14 on [Kc 7s 2h] got called, the turn is the [3s], and he checks. $49 out there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "The board lets you wait. What are you waiting for, though? He calls turns.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Sevens and pocket pairs call it, the way they always have.",
            },
            {
              id: "twice",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "Now you're hearing from better kings and from nobody else.",
            },
          ],
          explain:
            "King-nine beats sevens and pocket pairs and loses to the bigger kings. Two bets' worth. The flop's as sleepy as they come, so checking is no disaster, but he's told you which street he pays on. If he'd been folding to second bets all night, you'd check this one and collect on the river.",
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
            "Top pair with a poor kicker, on about the busiest board there is. Whoever's sitting there, don't wait: jacks and draws pay now, and on a lot of rivers they won't.",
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
            "Pocket eights again, this time as the biggest pair about. He called $14 and the turn is the [3d]. Which of these pay a second bet and lose?",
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
              why: "It keeps it small. But he's paying today, and an ace or a four on the river would spoil it.",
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
            "The biggest pair on the board, and it's only an eight. Sevens, fives and sixes are calling now, so this is flop and turn.",
        },
      ],
    },
    {
      id: "which-overcard",
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "overcards",
        title: "Eights, and two cards that look alike",
        start: {
          table: { spot: eightsKingTurn },
          question: {
            id: "king",
            think: "choose",
            concepts: ["overcard", "value-target"],
            kind: "act",
            prompt:
              "Same eights, same [7h 5c 2s] flop, same caller. The turn's the [Kd] and he checks. $49 out there.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "No harm done. You're ahead nearly nine times in ten, though, and sevens still pay.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "best",
                why: "Sevens, fives and little pairs call, and he hardly ever has the king.",
              },
              {
                id: "huge",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "Big enough that only kings are interested.",
              },
            ],
            explain:
              "King-high didn't call the flop much, so the king rarely helped him. Bet again, for the same people as last time.",
          },
        },
        twists: [
          {
            id: "ace",
            changes: "board",
            from: "start",
            say: "Make it the [Ad] instead of the king.",
            table: { spot: eightsAceTurn },
            question: {
              id: "ace",
              think: "choose",
              concepts: ["overcard", "range"],
              kind: "act",
              prompt: "He checks. What do you do with your eights now?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "You're only ahead a bit more than half the time, and it's his aces that would call.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "fine",
                  why: "About level with checking. Sevens call $15, and so does every ace.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.6,
                  verdict: "wrong",
                  why: "Bet this into a man who calls flops with ace-high and more than half of the callers beat you.",
                },
              ],
              explain:
                "What did he call the flop with? Pairs, a few draws, and a whole lot of ace-high: about a third of his hands. Those were your customers. The ace just promoted them.",
            },
            shift:
              "Both cards are over your pair, and that's as far as the likeness goes. The king missed the hands that called you. The ace **is** the hands that called you.",
          },
        ],
        lesson:
          "“An overcard came” isn't a reason yet. Ask whether it's a card he'd have called the flop with. Against people who won't fold ace-high, the one to respect is the ace.",
      },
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

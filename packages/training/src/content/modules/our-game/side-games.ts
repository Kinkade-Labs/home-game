import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The rules and usual amounts are the app's own (packages/dealer/src/side-games/games.ts): the
 * bounty is $5 from everyone dealt in for a third win in a row and each one after; 7-2 is $2 from
 * everyone; the nit game is players + 2 buttons at $2; the small-blind bounty grows 50 cents a hand.
 */

/** You've won the last two and showed them. King-seven, folded to your button. */
export const twoChips: Spot = {
  id: "our-game.k7-two-chips",
  hero: "BTN",
  cards: "Kc 7d",
  villains: {
    SB: { type: "nit", notes: "Reads the bounty strip out loud after each hand." },
    BB: { type: "rec", notes: "Has said “somebody should stop them” twice." },
  },
  line: { pre: "UTG fold, HJ fold, CO fold" },
};

/** They're the one on two chips, and they've raised your big blind. */
export const theirStreak: Spot = {
  id: "our-game.aj-their-two-chips",
  hero: "BB",
  cards: "Ad Js",
  villains: {
    BTN: {
      type: "rec",
      notes:
        "Won the last two hands and showed both. On two chips earlier, raised two hands blind and called a re-raise with one of them.",
    },
  },
  line: { pre: "UTG fold, HJ fold, CO fold, BTN raise 12, SB fold" },
};
const noStreak = vary(theirStreak, {
  id: "our-game.aj-no-streak",
  villains: { BTN: { notes: "Lost the last hand. An ordinary Friday raise." } },
});
const nineEightStreak = vary(theirStreak, { id: "our-game.98-their-two-chips", cards: "9c 8c" });
const queenFourStreak = vary(theirStreak, { id: "our-game.q4-their-two-chips", cards: "Qh 4c" });

/** Seven-deuce might be in a tight player's range tonight. */
export const sevenDeuceNit: Spot = {
  id: "our-game.kj-seven-deuce-river",
  stack: 300,
  hero: "BB",
  cards: "Kd Jd",
  villains: {
    HJ: {
      type: "nit",
      notes: "Turned over seven-deuce twice tonight. Bet all three streets with it both times.",
    },
  },
  line: {
    pre: "UTG fold, HJ raise 10, CO fold, BTN fold, SB fold, BB call",
    flop: { cards: "Kh 9c 4s", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "6d", acts: "BB check, HJ bet 35, BB call" },
    river: { card: "Tc", acts: "BB check, HJ bet 70" },
  },
};
const sevenDeuceOff = vary(sevenDeuceNit, {
  id: "our-game.kj-no-seven-deuce",
  villains: {
    HJ: { notes: "The 7-2 game's off tonight. Hasn't shown a bluff since it was last on." },
  },
});

const mySevenDeuce: Spot = {
  id: "our-game.72-button",
  hero: "BTN",
  cards: "7h 2c",
  villains: { SB: { type: "nit" }, BB: { type: "rec" } },
  line: { pre: "UTG fold, HJ fold, CO fold" },
};

/** One nit button left, and the big blind hasn't got one. */
export const lastButton: Spot = {
  id: "our-game.kq-last-button",
  hero: "BTN",
  cards: "Ks Qd",
  villains: {
    BB: { type: "rec", notes: "No nit buttons, one left in play. Has stopped folding." },
  },
  line: {
    pre: "UTG fold, HJ fold, CO fold, BTN raise 8, SB fold, BB call",
    flop: { cards: "Kc 8h 3h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
const lastButtonMissed = vary(lastButton, { id: "our-game.qj-last-button", cards: "Qh Jh" });

const smallBlindBounty: Spot = {
  id: "our-game.j6-small-blind-bounty",
  hero: "SB",
  cards: "Jd 6c",
  villains: {
    BB: { type: "rec", notes: "Folds the junk, calls with anything they can describe." },
  },
  line: { pre: "UTG fold, HJ fold, CO fold, BTN fold" },
};

/** A big river with a small side bet attached. */
const bigRiver: Spot = {
  id: "our-game.jj-two-chips-big-river",
  stack: 400,
  hero: "BTN",
  cards: "Jc Js",
  villains: { BB: { type: "station", notes: "Has bet one river tonight. It was a flush." } },
  line: {
    pre: "UTG fold, HJ fold, CO fold, BTN raise 10, SB fold, BB call",
    flop: { cards: "9d 6d 2s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "Qh", acts: "BB check, BTN check" },
    river: { card: "4d", acts: "BB bet 120" },
  },
};
const sneakyRaise: Spot = {
  id: "our-game.kq-their-two-chips",
  hero: "CO",
  cards: "Kh Qd",
  villains: {
    HJ: { type: "whale", notes: "On two chips. Hasn't folded since the first one." },
    BTN: { type: "rec" },
    BB: { type: "rec" },
  },
  line: { pre: "UTG fold, HJ raise 10" },
};

export const sideGames: Lesson = {
  id: "our-game.side-games",
  title: "The pot isn't the whole pot",
  asks: "The bounty's on. Should I be playing this differently?",
  summary:
    "The bounty, 7-2, the nit game and the small-blind bounty, priced like any other money in the middle.",
  teaches: ["bounty"],
  steps: [
    {
      id: "two-chips",
      title: "Two in a row",
      table: { spot: twoChips },
      blocks: [
        {
          kind: "text",
          text: "You've won the last two hands and showed the cards. One more and everybody dealt in owes you $5, which is $25 at this table. They all know it. The conversation has changed.\n\nIt folds to you on the button with [Kc 7d].",
        },
        {
          kind: "question",
          question: {
            id: "k7-bounty",
            think: "goal",
            concepts: ["bounty", "ev", "fold-equity"],
            kind: "choice",
            prompt: "What are you playing for in this hand?",
            options: [
              {
                id: "blinds",
                label: "The $3 of blinds, same as any hand",
                verdict: "wrong",
                why: "There's $25 sitting around the table with your name nearly on it.",
              },
              {
                id: "twenty-eight",
                label: "$28: the blinds and the bounty",
                verdict: "best",
                why: "If you win this hand and show it, you collect both.",
              },
              {
                id: "fun",
                label: "Pride. It's side-game money, it doesn't count",
                verdict: "wrong",
                why: "It leaves their stacks and lands in yours. That's what counting is.",
              },
            ],
            explain:
              "Side-game money works like {dead-money}. It's there to be won, and nobody has to call you for it. So price it like the rest of the pot. You don't need new poker for any of this, you need the right number at the bottom of the sum.",
          },
        },
      ],
    },
    {
      id: "do-the-sum",
      title: "The same raise, twice",
      table: { spot: twoChips },
      blocks: [
        {
          kind: "text",
          text: "You make it $8. If it folds round, how often does that have to happen?",
        },
        {
          kind: "math",
          title: "An $8 raise with nothing but folds to win with",
          lines: [
            { say: "On an ordinary hand, for $3", sum: "8 / (8 + 3)", is: 73, unit: "%" },
            { say: "On two chips, for $28", sum: "8 / (8 + 28)", is: 22, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "The nit and the rec both fold about half the time. That's well short of 73% and miles over 22%. A hand you'd argue about has turned into one you'd raise with a bookmark.\n\nAnd folding isn't free any more. A hand you're dealt and don't win puts you back to zero, so king-seven in the muck costs you the two chips as surely as losing at showdown.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Price it in",
          text: "Pot + side money = what you're playing for. Then ask the usual question. $25 is enormous next to $3 and nearly nothing next to $300.",
        },
      ],
    },
    {
      id: "small-print",
      title: "The small print",
      blocks: [
        {
          kind: "text",
          text: "Ours is usually three in a row for $5 a head, and then *again for every win after that* until you lose one. The host can change the numbers. And nobody pays more than they've got left, so when somebody's just gone broke, $25 is $20.\n\nIt's the rules about showing that catch people.",
        },
        {
          kind: "question",
          question: {
            id: "chips-sort",
            think: "read",
            concepts: ["bounty", "showdown"],
            kind: "sort",
            prompt: "You've already got one chip. What does each of these do to it?",
            buckets: [
              { id: "up", label: "Now I've got two" },
              { id: "same", label: "Still one" },
              { id: "zero", label: "Back to nothing" },
            ],
            items: [
              { id: "show", label: "Everyone folds to your raise and you show", in: "up" },
              {
                id: "muck",
                label: "Everyone folds and you muck, looking mysterious",
                in: "same",
                why: "After the first win only a win you show counts. Nobody will remind you.",
              },
              {
                id: "fold",
                label: "You fold seven-trey before the flop",
                in: "zero",
                why: "Dealt in, didn't win.",
              },
              {
                id: "sit",
                label: "You sit the hand out",
                in: "same",
                why: "Not dealt in, so nothing happens.",
              },
              {
                id: "chop",
                label: "You split the pot at showdown",
                in: "up",
                why: "Winning any of it is a win, and your cards are face up.",
              },
              {
                id: "second",
                label: "You lose with a full house",
                in: "zero",
                why: "The bounty has no sympathy.",
              },
            ],
            explain:
              "Your *first* win counts even if you don't show. From then on, show. And bomb pots or odd games the host slips in only count for this if they've ticked the box, so it's worth asking.",
          },
        },
      ],
    },
    {
      id: "their-streak",
      title: "Somebody should stop them",
      table: { spot: theirStreak },
      blocks: [
        {
          kind: "text",
          text: "Now it's them. Two chips, both shown, and they've made it $12 on the button after about half a second of thought. The last time they were on two chips they raised without looking, twice, and one of those times they called a re-raise. You've got [Ad Js] in the big blind.\n\nYou just did this sum from the other side. What did it tell you to raise?",
        },
        {
          kind: "question",
          question: {
            id: "aj-streak",
            think: "choose",
            concepts: ["bounty", "3-bet", "range", "exploit"],
            kind: "act",
            prompt: "$15 in the middle, $10 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "That's $5 straight out of your stack to them, with the best hand.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Ace-jack does fine. You'll be first to act against somebody who's playing any two cards for $25.",
              },
              {
                id: "raise",
                act: "raise",
                to: 40,
                verdict: "best",
                why: "You're ahead of most of it. If they fold, good. If they can't bring themselves to, with $25 riding on it, better.",
              },
            ],
            explain:
              "On a normal hand ace-jack has 55% against what a rec raises there. If they're raising any two cards, it's 63%.\n\nDon't count on folds, though. “They'll raise anything” and “they'll fold anything” are two different reads, and you've only got the first. For $28 more they're playing for the pot *and* the bounty, so plenty of that junk comes along. Ace-jack is happy either way, and that's what makes it a raise.",
          },
        },
        {
          kind: "math",
          title: "And letting them have it costs you",
          lines: [
            { say: "Usual price: $10 to win $15", sum: "10 / (10 + 15)", is: 40, unit: "%" },
            {
              say: "With the $5 you'd save if you win",
              sum: "10 / (10 + 15 + 5)",
              is: 33,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "Everybody at the table wants the streak stopped, and everybody would like somebody else to do it. If you're the last one left who can, that's $5 of your own on the line. Call a bit wider, and raise the hands that don't mind being called.",
        },
      ],
    },
    {
      id: "seven-deuce",
      title: "Sixteen new hands",
      table: { spot: sevenDeuceNit },
      blocks: [
        {
          kind: "text",
          text: "7-2 pays $2 a head if you win with it and show it: $10 six-handed. In a $60 pot that hardly moves a bluff. It takes a $60 river bet from needing 50% folds to 46%.\n\nWhat it moves is ranges. There are 16 {combo|combos} of seven-deuce, the same as ace-king, and on a normal night a tight player has none of them.",
        },
        {
          kind: "question",
          question: {
            id: "seven-deuce-count",
            think: "read",
            concepts: ["combo", "range", "bluff-to-value"],
            kind: "sort",
            prompt:
              "The nit raised, you called with [Kd Jd], and they've bet the flop, the turn, and now $70 into $115. Two of their last three-street stories ended in seven-deuce. Where do these go?",
            buckets: [
              { id: "beats", label: "Beats your king" },
              { id: "loses", label: "You beat it" },
            ],
            items: [
              { id: "aces", label: "A-A and K-K", hands: "AA, KK", in: "beats" },
              {
                id: "sets",
                label: "Sets of tens, nines and fours",
                hands: "TT, 99, 44",
                in: "beats",
              },
              { id: "ak", label: "A-K", hands: "AK", in: "beats" },
              { id: "kq", label: "K-Q", hands: "KQ", in: "beats" },
              { id: "72", label: "7-2, with feeling", hands: "72", in: "loses" },
            ],
            explain:
              "32 hands beat you. Without the last row you beat nothing at all, and it's the easiest fold of the night. With all sixteen in, you win one time in three.",
          },
        },
        {
          kind: "math",
          title: "How sure do you have to be?",
          lines: [
            { say: "The price: $70 to win $185", sum: "70 / (70 + 185)", is: 27.5, unit: "%" },
            { say: "They always go all the way with it", sum: "16 / (32 + 16)", is: 33, unit: "%" },
            { say: "They do it half the time", sum: "8 / (32 + 8)", is: 20, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "So you need about twelve of the sixteen: they have to raise it before the flop *and* fire all three streets with it three times in four. Folding is reasonable. Two hands you saw say they *can*, and you didn't see the ones they threw away.\n\nHow many could there be? Anybody's dealt seven-deuce about once in 83 hands. In an evening of 150 or so that's one or two, and this nit has shown you two. That doesn't leave much room for ones they quietly folded. It's why I'd call, by a hand or so, and why with one showing I wouldn't.",
        },
      ],
    },
    {
      id: "last-button",
      title: "One button left",
      blocks: [
        {
          kind: "text",
          text: "The nit game looks like $2 a button, and for an hour that's what it is. Then there's one left.\n\nSix of you, so eight buttons to start with. Seven are gone and two people have none. When the last one goes, everyone tied for the *fewest* pays each of the others $2 for every button they're behind.",
        },
        {
          kind: "math",
          title: "If you're one of the two with none",
          lines: [
            {
              say: "Somebody else takes it: eight buttons are ahead of you",
              sum: "8 * 2",
              is: 16,
              unit: "$",
            },
            {
              say: "You take it: the other one pays you for your button",
              sum: "1 * 2",
              is: 2,
              unit: "$",
            },
            { say: "So this hand is worth, to you", sum: "16 + 2", is: 18, unit: "$" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "who-cares",
            think: "read",
            concepts: ["read", "ev"],
            kind: "choice",
            prompt:
              "Last button. One friend has three, one has two, two have one… and two have none. Who does the $18 push into the next pot?",
            options: [
              {
                id: "leader",
                label: "The one with three, who's going for the record",
                verdict: "wrong",
                why: "They get paid whatever happens. They'd like a zero not to win, but not enough to play ten-four.",
              },
              {
                id: "zeros",
                label: "Both of the ones with none, in nearly every hand",
                verdict: "best",
                why: "It's $18 to each of them, in a game where the blinds are $3.",
              },
              {
                id: "all",
                label: "Everyone, about equally",
                verdict: "wrong",
                why: "The bill goes to the bottom of the table. So does the panic.",
              },
            ],
            explain:
              "For them, a raise to $8 is playing for $21, not $3, and it has to work 28% of the time. So they'll raise anything, and call anything. You have to win it alone and show, too: a split pot doesn't take a button.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "What you do about it",
          text: "Value-bet them, and don't bluff them. They can't fold, they've told you why, and it's written next to their name on the table.",
        },
      ],
    },
    {
      id: "sb-bounty",
      title: "The one that sits on the button",
      table: { spot: smallBlindBounty },
      blocks: [
        {
          kind: "text",
          text: "The small-blind bounty grows 50 cents a hand, and whoever wins a pot from the small blind takes it. You don't have to show, and half a pot will do. It usually gets to about $3 before somebody has it away.\n\nTonight nobody has, and there's $7 in it. It folds round to you in the small blind with [Jd 6c].",
        },
        {
          kind: "question",
          question: {
            id: "j6-bounty",
            think: "choose",
            concepts: ["blinds", "break-even", "fold-equity"],
            kind: "act",
            prompt: "A rec in the big blind, who folds a bit more than half the time.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "There's $10 in play and one person between you and it.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "Then you have to flop something. They'll fold half the time if you just ask.",
              },
              {
                id: "raise",
                act: "raise",
                to: 7,
                verdict: "best",
                why: "$6 more to win $10. That needs 38%, and you get about 53%.",
              },
            ],
            explain:
              "Without the bounty, the same raise needs 67% and jack-six is a dollar in the pot and good night. If you're the big blind, turn it round: that small blind is raising a lot lighter than usual, so stop folding so much.",
          },
        },
      ],
    },
    {
      id: "what-it-doesnt",
      title: "What it doesn't change",
      table: { spot: bigRiver },
      blocks: [
        {
          kind: "text",
          text: "Two chips again, and this time you've got jacks. It's been a normal hand up to now. Then the station, who has bet one river tonight and it was a flush, puts $120 into $51 when the third diamond lands.",
        },
        {
          kind: "question",
          question: {
            id: "jj-river",
            think: "choose",
            concepts: ["bounty", "bluff-catcher", "station", "pot-odds"],
            kind: "act",
            prompt: "Win this and there's $25 on top.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The $25 takes the price from 41% to 38%. You have nothing like either.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$120 of chasing for $25 of bounty. They'd be delighted.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "Stations don't bet $120 to fold it.",
              },
            ],
            explain:
              "Before the flop, $25 is eight times the pot and it changes everything. On a big river it's change. Put it in the sum, see that it hardly moves, and play the hand.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Paying $100 to save $5",
          text: "It goes wrong the same way each time. Somebody hero-calls a big bet to stop a streak, or won't let go of a pot because it's the last button. The side game gets you *into* small pots. It has no business getting you into big ones.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The same $12",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "streaker",
            title: "They raised the button to $12",
            start: {
              table: { spot: theirStreak },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bounty", "3-bet", "exploit"],
                kind: "act",
                prompt: "Two chips, both shown. You've got ace-jack in the big blind.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "And then you'd pay them $5 for it.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "You're ahead. You could be charging more.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 40,
                    verdict: "best",
                    why: "They've got any two. Ask them which.",
                  },
                ],
                explain:
                  "Their price to raise was tiny, so their range is huge, and you're a long way ahead of it whether they fold or not.",
              },
            },
            twists: [
              {
                id: "no-streak",
                changes: "player",
                from: "start",
                say: "Same person, same $12. They lost the last hand, so no chips and nothing riding on it.",
                table: { spot: noStreak },
                question: {
                  id: "no-streak",
                  think: "choose",
                  concepts: ["bounty", "range", "rec"],
                  kind: "act",
                  prompt: "An ordinary button raise from an ordinary rec.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "55% against their raises, and you need 40%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Ahead of the raise, about level with what would call a re-raise.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "fine",
                      why: "Plenty of good players do. When a rec calls $40, though, you have about 47%.",
                    },
                  ],
                  explain:
                    "Back to a normal Friday. The raise still earns something. It just isn't free money now.",
                },
                shift:
                  "Not a card or a dollar on the table changed. The only thing that went is their reason to raise ten-five.",
              },
              {
                id: "nine-eight",
                changes: "cards",
                from: "start",
                say: "Two chips again. You've got [9c 8c].",
                table: { spot: nineEightStreak },
                question: {
                  id: "nine-eight",
                  think: "choose",
                  concepts: ["bounty", "pot-odds", "range"],
                  kind: "act",
                  prompt: "$10 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "On a normal night, yes: 38% against 40%, first to act. Tonight you have 51% and need 33%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "A real hand against any two cards.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "fine",
                      why: "All right if they let some of it go. This one called a re-raise last time, and nine-high would rather see the flop for $10.",
                    },
                  ],
                  explain:
                    "The bounty moved both numbers in your favor. They're weaker, and there's $5 of yours to save.",
                },
                shift:
                  "The hand that was a fold came in for the same reason ace-jack went up. Everything you hold gets better when the other person's cards get worse.",
              },
              {
                id: "queen-four",
                changes: "cards",
                from: "last",
                say: "And now it's [Qh 4c], everyone else has folded, and they're all looking at you.",
                table: { spot: queenFourStreak },
                question: {
                  id: "queen-four",
                  think: "choose",
                  concepts: ["bounty", "realize-equity"],
                  kind: "act",
                  prompt: "“Somebody's got to.”",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "It costs you $5 and they'll be unbearable. Playing it costs more.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "49% if they truly have any two, and you need 33. You won't see all of that 49, first to act with queen-high and three decisions coming. Close.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 40,
                      verdict: "wrong",
                      why: "It needs them to fold about two times in three. They've got $25 of reasons not to, and last time they didn't.",
                    },
                  ],
                  explain:
                    "This one's close, and it depends on how silly they're being. What it isn't is your duty. The other four had their chance and found something interesting on their phones.",
                },
                shift:
                  "Their range is as weak as before. Yours finally is too. Stopping a streak is worth $5 to you, not $25, because the other twenty comes out of other people.",
              },
            ],
            lesson:
              "Ask what the raise is worth to *them* first, side money included. That tells you what they've got. Then play your cards against it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Side money is part of the pot. Add it, then do the usual sum.",
    "It's huge before the flop and tiny on a big river.",
    "Work out who needs the money. They're playing anything: raise and value-bet them, don't bluff them.",
    "From your second win on, show your cards. Nobody's going to remind you.",
  ],
  drills: [
    {
      id: "how-much-is-there",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "seven-handed",
          think: "goal",
          concepts: ["bounty", "ev"],
          kind: "number",
          prompt:
            "Seven of you dealt in, bounty at $5 a head, and you're on two chips. It's folded to you on the button at $1/$2. What do you win, in all, if both blinds fold and you show?",
          hint: "Everyone dealt in pays, folded or not.",
          answer: 33,
          within: 0,
          unit: "$",
          explain:
            "Six other people at $5 is $30, and $3 of blinds. Folding doesn't get anyone out of it.",
        },
        {
          id: "how-often",
          think: "predict",
          concepts: ["bounty", "break-even"],
          kind: "number",
          prompt:
            "You raise to $9. How often do you need them both to fold, if you'd lose every time they didn't?",
          answer: 21,
          within: 2,
          unit: "%",
          explain:
            "9 ÷ (9 + 33) is about 21%. Even two people who hate folding manage that between them now and then, and you'll win some when they call.",
        },
      ],
    },
    {
      id: "own-seven-deuce",
      table: { spot: mySevenDeuce },
      tags: { level: 2, players: ["nit", "rec"], street: "pre", position: "in" },
      questions: [
        {
          id: "seven-deuce-need",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "The 7-2 game is on, $2 a head, six-handed. You raise it to $8 on the button. How often must the blinds both fold for that to break even by itself?",
          hint: "$3 of blinds, and $10 for showing it.",
          answer: 38,
          within: 2,
          unit: "%",
          explain: "8 ÷ (8 + 13). On an ordinary night it's 73%.",
        },
        {
          id: "seven-deuce-move",
          think: "choose",
          concepts: ["fold-equity", "bluff"],
          kind: "act",
          prompt: "A nit and a rec in the blinds, who let it go together about half the time.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "It's the worst hand in poker and tonight it's slightly profitable.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "You need them to fold. Limping doesn't ask.",
            },
            {
              id: "raise",
              act: "raise",
              to: 8,
              verdict: "best",
              why: "38% needed, about 47% on offer. If they call, you've got one bet in you and then you stop.",
            },
          ],
          explain:
            "It's a small edge and a good story. From an early seat, with four people still to act, it's just seven-deuce.",
        },
      ],
    },
    {
      id: "seven-deuce-off",
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        position: "out",
        pot: "single",
        depth: "deep",
      },
      questions: [],
      whatIf: {
        id: "on-and-off",
        title: "King-jack, three bets, a nit",
        start: {
          table: { spot: sevenDeuceNit },
          question: {
            id: "on",
            think: "choose",
            concepts: ["bluff-catcher", "combo"],
            kind: "act",
            prompt:
              "7-2 is on, and they've fired three streets with it twice tonight. $70 into $115.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "You need twelve of the sixteen to have got here. If you think a few were folded before the flop or gave up on the turn, this is right.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Up to sixteen hands you beat, against thirty-two you don't, at a 27.5% price. Two shown in one evening is about as many as anybody gets dealt.",
              },
            ],
            explain:
              "You lose this at least two times in three, and the price is only just better than that. Close, and it rests entirely on how many of the sixteen they play.",
          },
        },
        twists: [
          {
            id: "off",
            changes: "player",
            from: "start",
            say: "Next Friday. Same nit, same hand. The host never turned 7-2 on.",
            table: { spot: sevenDeuceOff },
            question: {
              id: "off",
              think: "choose",
              concepts: ["bluff-catcher", "nit"],
              kind: "act",
              prompt: "$70 into $115.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Take away the sixteen and there's nothing left you beat.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You remember them bluffing. Do you remember why?",
                },
              ],
              explain: "The bluffs you saw belonged to a rule. No rule, no bluffs.",
            },
            shift:
              "Top pair, the board and the money are identical. The read was about the game being on, so it left when the game did.",
          },
        ],
        lesson: "When you remember what somebody did, remember what was on the side too.",
      },
    },
    {
      id: "last-button-river",
      table: { spot: lastButton },
      tags: { level: 2, players: ["rec"], street: "river", position: "in", pot: "single" },
      questions: [
        {
          id: "who-calls",
          think: "predict",
          concepts: ["value-target", "range"],
          kind: "choice",
          prompt:
            "One nit button left and the big blind has none. They've called twice on king-eight-three-five-deuce. You're about to bet $65 with king-queen. Who's calling, compared with a normal night?",
          options: [
            {
              id: "same",
              label: "The same kings as always",
              verdict: "wrong",
              why: "Those, and a queue behind them.",
            },
            {
              id: "wider",
              label: "Kings, eights, and small pairs that would usually give up",
              verdict: "best",
              why: "If you win this and show it, the button's gone and they owe $16. They know that.",
            },
            {
              id: "tighter",
              label: "Fewer: they're nervous about the money",
              verdict: "wrong",
              why: "Nervous people fold when folding makes it stop. Here folding is what costs.",
            },
          ],
          explain:
            "It isn't that $18 changes the arithmetic of a $65 call much. They needed 30% and now they need 28. What moves is how it feels to fold, and you've seen it: they've stopped doing it.",
        },
        {
          id: "size",
          think: "choose",
          concepts: ["value-bet", "inelastic"],
          kind: "act",
          prompt: "$87 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They've promised to call. Let them.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "wrong",
              why: "A discount for somebody who wasn't asking for one.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "The pairs that call $25 tonight call $65 as well.",
            },
          ],
          explain:
            "A person who can't fold is the best customer you'll have all evening. Second pair calls, you win, and they get to be annoyed at the button.",
        },
      ],
    },
    {
      id: "last-button-miss",
      table: { spot: lastButtonMissed },
      tags: { level: 1, players: ["rec"], street: "river", position: "in", pot: "single" },
      questions: [
        {
          id: "qj-miss",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          kind: "act",
          prompt:
            "Same friend with no buttons, same board. You had the flush draw and it never came.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "A bluff needs somebody who can fold. Look at the strip.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Against this person last week, maybe. Tonight there's $18 holding their cards down.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "“They can't call for everything.” They've been looking for a reason to.",
            },
          ],
          explain:
            "Give up, lose the $87, and remember who had none when it's your turn with king-queen.",
        },
      ],
    },
    {
      id: "in-front-of-you",
      table: { spot: sneakyRaise },
      tags: { level: 2, players: ["whale", "rec"], street: "pre" },
      questions: [
        {
          id: "kq",
          think: "choose",
          concepts: ["bounty", "isolation", "3-bet", "whale"],
          kind: "act",
          prompt:
            "A whale on two chips raises to $10, one seat in front of you. King-queen, and three people behind you who'd love somebody to do something.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Against an early raise from somebody sensible, you'd think about it. Neither word applies.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Then the three behind come along too, and somebody's jack-four wins it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 32,
              verdict: "best",
              why: "It's you, position, and one person with any two cards.",
            },
          ],
          explain:
            "You'd isolate this person with king-queen on a normal night. Tonight they've got twice the reasons to be in there with nothing.",
        },
      ],
    },
    {
      id: "show-or-not",
      tags: { level: 2 },
      questions: [
        {
          id: "show",
          think: "goal",
          concepts: ["bounty", "table-image", "ev"],
          kind: "choice",
          prompt:
            "You've got one chip. You raise jack-five on the button, everyone folds. Show it?",
          options: [
            {
              id: "show",
              label: "Show. It's the only way to get the second chip",
              verdict: "best",
              why: "Now the next hand is worth $25 to you. What they learn is that you raise buttons, which they'd noticed.",
            },
            {
              id: "muck",
              label: "Muck. Never show a bluff for free",
              verdict: "fine",
              why: "It isn't for free, though. It's a decent principle most of the time, and with no bounty on it's the right one.",
            },
            {
              id: "one-card",
              label: "Show the jack and keep them guessing",
              verdict: "wrong",
              why: "Half a hand doesn't count, and nobody was guessing.",
            },
          ],
          explain:
            "You'll win the next hand perhaps one time in four, better if you push, so the chip's worth something like $6. A jack-five on the button isn't a $6 secret.",
        },
      ],
    },
    {
      id: "who-needs-it",
      tags: { level: 1 },
      questions: [
        {
          id: "needs",
          think: "read",
          concepts: ["bounty", "read"],
          kind: "sort",
          prompt: "Bounty and nit game both running. Whose raise should you believe a bit less?",
          buckets: [
            { id: "less", label: "Believe it less" },
            { id: "same", label: "Same as ever" },
          ],
          items: [
            { id: "two", label: "On two chips, shown both", in: "less" },
            { id: "zero", label: "No nit buttons, one left", in: "less" },
            {
              id: "none",
              label: "Lost the last hand, two buttons, seven still in play",
              in: "same",
            },
            {
              id: "four",
              label: "Four in a row and collecting",
              in: "less",
              why: "Each win pays again. They're not stopping.",
            },
            {
              id: "early",
              label: "No nit buttons, six left",
              in: "same",
              why: "Plenty of time. One button now is worth a few dollars at most, depending who ends up last. It isn't $18.",
            },
            {
              id: "unshown",
              label: "Won two, mucked the second without thinking",
              in: "same",
              why: "They're on one chip. They may not know it.",
            },
          ],
          explain:
            "The amounts are printed at the top of the table. Ten seconds with them tells you who's lying before the flop.",
        },
      ],
    },
    {
      id: "small-price",
      tags: { level: 2, street: "river" },
      questions: [
        {
          id: "sixty",
          think: "predict",
          concepts: ["break-even", "bluff"],
          kind: "number",
          prompt:
            "You've got seven-deuce on the river, $80 in the pot, 7-2 paying you $10 if you win. You're thinking of betting $60. How often do they have to fold?",
          answer: 40,
          within: 2,
          unit: "%",
          explain:
            "60 ÷ (60 + 90) is 40%. Without the $10 it's 43%. If the bluff was bad at 43%, it's bad at 40%. Nobody ever went broke folding seven-deuce, though it does happen the other way.",
        },
      ],
    },
  ],
};

/**
 * Four to a straight or a flush, where everybody needs one card and not two. What they hold after
 * calling twice, what they bet and what they'd call come from the package's rec
 * (`rangesByStreet`, `policy`), rounded.
 */
import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ask, best, drill, FLOP, key, move, no, TURN, tags, text, trap, wrong, yes } from "./kit";

const queens: Spot = {
  id: "boards.qq-one-card",
  stack: 300,
  hero: "CO",
  cards: "Qh Qs",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9c 8d 4s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "7h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "6d", acts: "BB bet 55" },
  },
};
const queensDeuce = vary(queens, {
  id: "boards.qq-one-card-deuce",
  line: { river: { card: "2d", acts: "BB bet 55" } },
});
const queensDeuceGivesUp = vary(queensDeuce, {
  id: "boards.qq-one-card-gives-up",
  villains: {
    BB: { notes: "Showed two busted straight draws tonight. Checked the river with both." },
  },
});
const queensChecked = vary(queens, {
  id: "boards.qq-one-card-checked",
  line: { river: { card: "6d", acts: "BB check" } },
});
const aceFive = vary(queens, { id: "boards.a5-one-card", cards: "Ad 5d" });
const aceTen = vary(queens, { id: "boards.at-one-card", cards: "Ah Th" });
const aceTenChecked = vary(queensChecked, { id: "boards.at-one-card-checked", cards: "Ah Th" });

/** Four hearts, and the river's quiet after a free turn. */
const fourHearts: Spot = {
  id: "boards.four-hearts",
  stack: 300,
  hero: "CO",
  cards: "Qh Qs",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "8h 6h 3c", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "Kh", acts: "BB check, CO check" },
    river: { card: "2h", acts: "BB bet 25" },
  },
};
const kingsNoSpade: Spot = {
  id: "boards.kk-four-spades",
  hero: "HJ",
  cards: "Kd Kh",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ts 6s 3s", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "8s", acts: "BB check" },
  },
};
const nutSpade: Spot = {
  id: "boards.ak-four-spades",
  hero: "BTN",
  cards: "As Kd",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9s 4d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "7s", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};
/** A bare ten that bets, and gets shoved on. */
const shovedOn: Spot = {
  id: "boards.at-shoved-on",
  hero: "BTN",
  cards: "Ah Td",
  villains: {
    BB: { type: "rec", notes: "Checks and calls. This is the first raise you've seen." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9c 7d 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "8h", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "6c", acts: "BB check, BTN bet 45, BB raise 153" },
  },
};
/** An overpair that turns into something else while you're worrying about it. */
const jacks: Spot = {
  id: "boards.jj-becomes-a-straight",
  stack: 300,
  hero: "CO",
  cards: "Js Jh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Td 8s 3c", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "7h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "9d", acts: "BB check" },
  },
};

const deep = { depth: "deep" } as const;

export const oneCard: Lesson = {
  id: "boards.one-card",
  title: "There's four of them out there",
  asks: "One card makes the straight. Are my queens dead?",
  summary:
    "Four to a straight or a flush is a different game, because everybody only needs one card.",
  teaches: ["nuts"],
  steps: [
    {
      id: "count-the-cards",
      title: "The six",
      table: { spot: queens, at: { street: "river", acts: 0 } },
      blocks: [
        text(
          "Queens, and everything went to plan. You bet the flop, you bet the turn, and a rec called both. Then the dealer puts a [6d] next to the nine, the eight and the seven.\n\nNothing about it looks like a disaster. It's a six.",
        ),
        ask({
          id: "how-many-cards",
          think: "read",
          concepts: ["nuts", "board-texture"],
          kind: "number",
          prompt: "How many cards in the deck now make a straight for somebody, all by themselves?",
          hint: "What fits on the top end? What fits on the bottom?",
          answer: 8,
          within: 0,
          unit: "",
          explain:
            "Four tens and four fives. Any one of them, with anything at all next to it. Ten-deuce has a straight. So does the king-five that called because it was suited.",
        }),
      ],
    },
    {
      id: "two-cards-or-one",
      title: "Needing two, needing one",
      blocks: [
        text(
          "With three to a straight or flush on board, somebody needs exactly the right *two* cards. You met that in the last lesson: three of a suit out there, and two random cards make the flush 1 time in 26.\n\nWith four out there they need *one*. Everybody at the table has two goes at it.",
        ),
        {
          kind: "compare",
          head: ["On the board", "Cards that do it", "Two random cards have one"],
          rows: [
            ["[9c 8d 7h 6d]: open at both ends", "8", "1 in 3"],
            ["[Jd Ts 8c 7h]: one gap to fill", "4", "1 in 6"],
            ["Four hearts, none in your hand", "9", "a bit over 1 in 3"],
          ],
          note: "Counted from the 45 cards you can't see on the river.",
        },
        text(
          "The gap matters. If only one rank fills it, it's half as likely that somebody has it. So the first thing to do with four in a row is look at whether they really are in a row.",
        ),
        ask({
          id: "two-players",
          think: "read",
          concepts: ["multiway"],
          kind: "number",
          prompt:
            "Say each person has a 1 in 3 chance of holding the card. If two of them called you to the river, how often does at least one have it?",
          hint: "How often do they both miss?",
          answer: 56,
          within: 6,
          unit: "%",
          explain:
            "Two thirds times two thirds is about 44%, so somebody has it the other 56%. Against one person you can argue with yourself about it. Against two, it's out there more often than not.",
        }),
      ],
    },
    {
      id: "not-random",
      title: "They didn't call with random cards",
      table: { spot: queens, at: { street: "river", acts: 0 } },
      blocks: [
        text(
          "That third was for a stranger's two cards. This person called $14 on nine-eight-four and $30 on the seven. Ask what they'd do that with.",
        ),
        ask({
          id: "who-got-there",
          think: "read",
          concepts: ["range", "combo"],
          kind: "sort",
          prompt: "Here's most of what a rec has after two calls. What did the six do for each?",
          buckets: [
            { id: "straight", label: "Made a straight" },
            { id: "paid", label: "Still just a pair or two" },
            { id: "missed", label: "Missed" },
          ],
          items: [
            { id: "t9", label: "T-9 and T-8", hands: "T9, T8", in: "straight" },
            { id: "qt", label: "Q-T and A-T", hands: "QT, AT", in: "straight" },
            { id: "fives", label: "5-5 and A-5", hands: "55, A5", in: "straight" },
            { id: "nines", label: "A-9, K-9, Q-9, J-9", hands: "A9, K9, Q9, J9", in: "paid" },
            { id: "eights", label: "A-8, K-8, J-8", hands: "A8, K8, J8", in: "paid" },
            { id: "two-pair", label: "9-8 and 8-7", hands: "98, 87", in: "paid" },
            {
              id: "queen-jack",
              label: "Q-J",
              hands: "QJ",
              in: "missed",
              why: "It needed the ten itself. The six does nothing for it.",
            },
          ],
          explain:
            "Tens especially. Half the reasons to call on nine-eight-four, and then again when the seven came, had a ten in them. Count these and a ten or a five is there about 4 times in 10. (Jack-ten and six-five made their straight on the seven. Most people raise those there and then, so only a few are left.)\n\nIt's the busted-draw idea backwards. On a quiet river, the people who were chasing have nothing. On this one, nearly all of them have arrived.",
        }),
      ],
    },
    {
      id: "they-bet",
      title: "Now they bet",
      table: { spot: queens },
      blocks: [
        text(
          "That 4 in 10 was before they'd done anything. Then someone who checked and called for two streets put out $55, half the pot.",
        ),
        ask({
          id: "queens-facing",
          think: "choose",
          concepts: ["pot-odds", "underbluff"],
          kind: "act",
          prompt: "$55 to win $164.",
          options: [
            move(
              "fold",
              "fold",
              "best",
              "You need 25% and you've got about 11. One pair beats a bluff here and nothing else.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "“It might be a nine.” Would a rec with a nine bet it, with a six like that on the river? They'd check and hope.",
            ),
            move("shove", "allin", "wrong", "You can't fold out a straight. They can see it too."),
          ],
          explain:
            "Go through what bets. The straights do. The nines, eights and two pairs are as unhappy about the six as you are, so they check. The missed hands could bluff, but only queen-jack is left that missed. That's eight combos against fifty-odd straights.\n\nYou'd call against someone who bets every ugly card because it's ugly. You'd want to have seen that, not to be guessing it.",
        }),
        trap(
          "The set feels different",
          "Put nine-nine in your hand and it's the same fold. You have about 20% now, up from 11. Three of a kind beats all the hands that are checking.",
        ),
      ],
    },
    {
      id: "they-check",
      title: "And if they check?",
      table: { spot: queensChecked },
      blocks: [
        text(
          "Different river, same six. This time they tap the table.\n\nThat's good news, and it isn't an invitation. You're ahead about half the time here. Say you bet $55 because queens are still a nice hand.",
        ),
        ask({
          id: "who-calls-queens",
          think: "predict",
          concepts: ["value-target", "thin-value"],
          kind: "choice",
          prompt: "Out of everyone who calls your $55, how often are you winning?",
          options: [
            wrong(
              "most",
              "Most of the time: nines and eights call me down",
              "They called on nine-eight-seven. With four in a row out there, nearly all of them let go.",
            ),
            wrong(
              "half",
              "About half",
              "That's how often you're ahead *before* the bet. Betting changes who's left.",
            ),
            best(
              "tenth",
              "About 1 time in 10",
              "Straights call. A few two pairs can't help themselves, and they beat you too. Now and then a nine does it.",
            ),
          ],
          explain:
            "The straights nearly all call and everything you beat nearly all folds. There's no size that fixes that, so turn them over and win your half.",
        }),
        key(
          "One pair on four in a row",
          "It wants a free showdown. It doesn't bet for value, and mostly it doesn't call.",
        ),
      ],
    },
    {
      id: "which-end",
      title: "Which end have you got?",
      table: { spot: aceFive },
      blocks: [
        text(
          "Now the other half of it: sometimes the one with the card is you. You have [Ad 5d], and the six gave you a straight. They bet the same $55.",
        ),
        ask({
          id: "low-end",
          think: "choose",
          concepts: ["nuts", "pot-odds"],
          kind: "act",
          prompt: "You've got nine-high. $55 to win $164.",
          options: [
            move(
              "fold",
              "fold",
              "best",
              "Every ten beats you, and tens are most of what's betting. You're a hair short of the 25% you need.",
            ),
            move(
              "call",
              "call",
              "fine",
              "It's right on the line. Against someone who bets every five here as happily as a ten, it's a call.",
            ),
            move(
              "raise",
              "raise",
              "wrong",
              "Name the worse hand that calls. Another five. That's a split.",
              0.6,
            ),
          ],
          explain:
            "It's a straight, and it's the wrong end of one. Two fives split the pot, a ten takes it. On four in a row the top card is worth far more than the bottom one, because there are more tens in people's hands *and* they win.",
        }),
        {
          kind: "compare",
          head: ["You have", "Your straight", "Against this $55 bet"],
          rows: [
            ["Queens", "None", "Win 11%"],
            ["A five", "Nine-high", "24%. Splits with fives"],
            ["One ten", "Ten-high", "66%. Splits with tens"],
            ["Jack-ten", "Jack-high, the {nuts}", "98%"],
          ],
          note: "Say every ten bets, half the fives, a few slow jack-tens and all the queen-jacks. Splits count as half. You need 25% to call.",
        },
        text(
          "Look at the ten. It's the second-best hand possible, and it wins only two in three, because so many of the others are the same hand. You call. You don't get rich.",
        ),
      ],
    },
    {
      id: "when-its-yours",
      title: "Who pays a ten?",
      table: { spot: aceTenChecked },
      blocks: [
        text(
          "[Ah Th], four in a row, and they've checked to you. You're nearly always winning or splitting. So who calls?",
        ),
        ask({
          id: "bet-the-ten",
          think: "choose",
          concepts: ["value-bet", "value-target"],
          kind: "act",
          prompt: "$109 in the middle.",
          options: [
            move(
              "check",
              "check",
              "wrong",
              "Everyone with a five, a set or two pair gets a free look at a hand they'd have paid to see.",
            ),
            move(
              "half",
              "bet",
              "best",
              "Fives pay it. So do some sets and two pairs. Other tens call and you split, which costs you nothing.",
              0.5,
            ),
            move(
              "pot",
              "bet",
              "fine",
              "The fives still might. The sets and two pairs mostly won't, and jack-ten will be delighted.",
              1,
            ),
          ],
          explain:
            "About a third of their hands call $55, and you come out ahead overall, though it's a smaller win than it feels like. The pot was nearly yours already.\n\nThis is also why a one-card straight doesn't raise. If they'd bet and you made it $200, the fives might call, every ten splits and jack-ten takes the lot.",
        }),
      ],
    },
    {
      id: "four-hearts",
      title: "Four hearts is the same game",
      table: { spot: fourHearts },
      blocks: [
        text(
          "Now it's hearts: [8h 6h Kh 2h], and a black three. You checked the turn, and they've bet $25 into $49.\n\nA lone heart is a flush. What matters is *which* heart, so count the ones above yours that you can't see. With the queen there's one, the ace. With the nine there are four.",
        ),
        {
          kind: "compare",
          head: ["You have", "Hearts that beat you", "You win"],
          rows: [
            ["[Ah 4c]", "None", "100%"],
            ["[Qh Qs]", "1", "57%"],
            ["[Jh Js]", "2", "41%"],
            ["[9h 9s]", "4", "24%"],
            ["[Qc Qs], no heart", "All of them", "21%"],
          ],
          note: "Against the hands a rec bets $25 with here. You need 25% to call.",
        },
        text(
          "Two things in that table. The nine of hearts is worth hardly more than no heart at all. And a set of kings with no heart would be down there with the black queens, at 22%.\n\nIt's half a pot, so queen and jack call. The nine's a shrug.",
        ),
        ask({
          id: "why-not-raise-queen",
          think: "predict",
          concepts: ["nuts", "value-target"],
          kind: "choice",
          prompt: "You have the [Qh]. Only the ace beats you. Why not raise?",
          options: [
            best(
              "ace-calls",
              "The lower hearts start folding, and the ace never does",
              "You're ahead of what's betting and behind what would call a big raise.",
            ),
            wrong(
              "weak",
              "Because a queen-high flush isn't strong",
              "It's the second-best hand out there. The problem is who's willing to pay it.",
            ),
            wrong(
              "scare",
              "I'd scare them off",
              "Some of them, yes. The ones you'd scare are the ones you were beating.",
            ),
          ],
          explain:
            "The same reason the lone ten just calls. When everyone can see the straight or the flush, a raise says “I've got the top of it”, and only the top of it answers. Raise with the ace.",
        }),
      ],
    },
    {
      id: "what-if",
      title: "One river, changed",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "one-card-run",
            title: "Queens, $55 to call",
            start: {
              table: { spot: queens },
              question: {
                id: "start",
                think: "read",
                concepts: ["range", "underbluff"],
                kind: "choice",
                prompt:
                  "Nine-eight-four, seven, six. A rec who's called twice bets $55. What is it?",
                options: [
                  best(
                    "ten",
                    "A ten, usually",
                    "It's a straight far more often than not, and mostly that end of it.",
                  ),
                  wrong(
                    "nine",
                    "A nine or two pair",
                    "Those didn't like the six any more than you did.",
                  ),
                  wrong(
                    "missed",
                    "A missed draw",
                    "Queen-jack, and that's the only one. The other straight draws all got there.",
                  ),
                ],
                explain: "Fold. You've done this one.",
              },
            },
            twists: [
              {
                id: "deuce",
                changes: "board",
                from: "start",
                say: "The river's the [2d], not the six. Same person, same $55.",
                table: { spot: queensDeuce },
                question: {
                  id: "deuce",
                  think: "choose",
                  concepts: ["bluff-catcher", "pot-odds"],
                  kind: "act",
                  prompt: "$55 to win $164.",
                  options: [
                    move(
                      "fold",
                      "fold",
                      "fine",
                      "Right if this is somebody who gives up when the draw doesn't come. You don't know that yet.",
                    ),
                    move(
                      "call",
                      "call",
                      "best",
                      "You need 25%. Queen-ten, ace-ten and queen-jack all missed. If one in four of those bets, you're there, and if one in two does it's easy.",
                    ),
                    move("raise", "allin", "wrong", "Bluffs fold, and jack-ten and sets don't."),
                  ],
                  explain:
                    "The very same hands are in there. Queen-ten bet both rivers. On one it had a straight and on the other it had a dream.\n\nIt's still a guess, because having a miss isn't the same as betting it. You need about one bluff for every three real hands. There are 32 missed hands in there and about 22 good ones that would bet, so with a stranger I'd pay to find out.",
                },
                shift:
                  "You went from 11% to a call on one card, and it wasn't your card. It decided whether their tens were value or air.",
              },
              {
                id: "gives-up",
                changes: "player",
                from: "last",
                say: "Same deuce, same $55. But you've played with this one all night, and they've turned over two busted straight draws. Both times they checked the river.",
                table: { spot: queensDeuceGivesUp },
                question: {
                  id: "gives-up",
                  think: "choose",
                  concepts: ["bluff-catcher", "read"],
                  kind: "act",
                  prompt: "$55 to win $164.",
                  options: [
                    move(
                      "fold",
                      "fold",
                      "best",
                      "The misses check. So what's betting is sets, two pair and the odd slow jack-ten.",
                    ),
                    move(
                      "call",
                      "call",
                      "wrong",
                      "The board says there are plenty of missed draws. This person has shown you what they do with them.",
                    ),
                    move("raise", "allin", "wrong", "It folds the bluffs, if there are any."),
                  ],
                  explain:
                    "Two showdowns isn't a lot, and it's enough here, because it was close before you had them. The board tells you what missed. Only the person can tell you what gets bet.",
                },
                shift:
                  "They have all the hands they had a minute ago. What moved is how many of the missed ones bet, and that was your only reason to call.",
              },
              {
                id: "one-ten",
                changes: "cards",
                from: "start",
                say: "Back to the six. You've got [Ah Th].",
                table: { spot: aceTen },
                question: {
                  id: "one-ten",
                  think: "choose",
                  concepts: ["nuts", "value-target"],
                  kind: "act",
                  prompt: "They bet the same $55.",
                  options: [
                    move("fold", "fold", "wrong", "You've got the second-best hand there is."),
                    move(
                      "call",
                      "call",
                      "best",
                      "You beat the fives and the bluffs, you split with tens, you lose to jack-ten.",
                    ),
                    move(
                      "raise",
                      "raise",
                      "fine",
                      "No disaster. But mostly tens call it, and you've put in $200 to get your own money back.",
                      0.66,
                    ),
                  ],
                  explain:
                    "What does a worse *straight* pay? That's the only question a raise answers, and there aren't many fives.",
                },
                shift:
                  "The bet means what it meant before. You've gone from beating nobody who bets to having the same hand as most of them.",
              },
              {
                id: "checked",
                changes: "action",
                from: "start",
                say: "Queens again, the six again, and this time they check.",
                table: { spot: queensChecked },
                question: {
                  id: "checked",
                  think: "choose",
                  concepts: ["showdown-value", "value-target"],
                  kind: "act",
                  prompt: "$109 in the middle.",
                  options: [
                    move("check", "check", "best", "You're ahead about half the time, for free."),
                    move(
                      "small",
                      "bet",
                      "fine",
                      "$25 comes out about the same as checking: a few nines look you up, and so do the two pairs and every straight. No reason to bother.",
                      0.25,
                    ),
                    move("half", "bet", "wrong", "Straights call. Nines don't.", 0.5),
                  ],
                  explain: "Win the pot that's there.",
                },
                shift:
                  "Their check took out most of the straights and it didn't bring you a customer.",
              },
            ],
            lesson:
              "When one card does it, stop asking how good your pair is. Ask who's holding the card, and whether it's the high one or the low one.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Four in a row: one card does it. A stranger has it 1 time in 3, and someone who's called twice has it more.",
    "One pair stops betting, and folds to a real bet. So does a set.",
    "If it's you with the card, check which end. The low straight and the small flush are mostly losing to a bet.",
    "Raise with the best one. With second best, call and expect to split.",
  ],
  drills: [
    drill(
      "one-gap",
      undefined,
      { level: 1, street: "river" },
      {
        id: "cards-that-fill",
        think: "read",
        concepts: ["nuts", "board-texture"],
        kind: "number",
        prompt:
          "You have aces. The board is [Jd Ts 8c 7h 2s]. How many cards make a straight for somebody on their own?",
        answer: 4,
        within: 0,
        unit: "",
        explain:
          "Only the nines. Jack, ten, eight, seven looks as bad as four in a row and it's half as likely to have hit anyone. Two people with a bit of a hand can look at this board and both be fine.",
      },
    ),
    drill(
      "one-two-or-three",
      undefined,
      { level: 1, street: "river" },
      {
        id: "sort-rivers",
        think: "read",
        concepts: ["nuts", "board-texture"],
        kind: "sort",
        prompt: "How many ranks finish a straight with just one card?",
        buckets: [
          { id: "two", label: "Two ranks" },
          { id: "one", label: "One rank" },
          { id: "none", label: "None: they need two cards" },
        ],
        items: [
          { id: "t987", label: "[Tc 9d 8h 7s 2c]", in: "two", why: "Jacks and sixes." },
          { id: "8765", label: "[8d 7c 6s 5h Ad]", in: "two", why: "Nines and fours." },
          {
            id: "akqj",
            label: "[Ah Kd Qc Js 5d]",
            in: "one",
            why: "A ten. There's nothing above the ace.",
          },
          { id: "9765", label: "[9s 7d 6c 5h Kd]", in: "one", why: "An eight." },
          {
            id: "a234",
            label: "[Ac 2d 3h 4s 9c]",
            in: "one",
            why: "A five. People miss this one every week.",
          },
          {
            id: "k987",
            label: "[Kd 9h 8c 7s 2d]",
            in: "none",
            why: "Three in a row. Jack-ten, ten-six and six-five.",
          },
        ],
        explain:
          "Read the board before you read your hand. It takes two seconds and it tells you whether to worry a lot, a bit, or no more than usual.",
      },
    ),
    drill(
      "four-flush-count",
      undefined,
      { level: 1, street: "river" },
      {
        id: "no-heart",
        think: "read",
        concepts: ["flush-draw", "board-texture"],
        kind: "number",
        prompt:
          "Four hearts on the board and none in your hand. How often do two random cards have at least one heart?",
        hint: "Nine hearts are left in 45 cards. That's 1 in 5, and they get two tries.",
        answer: 36,
        within: 6,
        unit: "%",
        explain:
          "36%. Two tries at 1 in 5 is a bit under 40, because sometimes they get both. People who called along the way like suited cards and pairs with a heart, so it's usually more.",
      },
    ),
    drill("kings-and-a-nit", { spot: kingsNoSpade }, tags(1, "turn", "in", "nit"), {
      id: "four-spades",
      think: "choose",
      concepts: ["monotone", "showdown-value"],
      kind: "act",
      prompt:
        "Kings, no spade, and there are four of them on the board. The nit checks. $45 in the middle.",
      options: [
        move(
          "check",
          "check",
          "best",
          "If they've got a spade you're beaten, and if they haven't they're not paying you.",
        ),
        move(
          "small",
          "bet",
          "fine",
          "A nit might lay down a small spade. That makes it a bluff, so don't be surprised when the big spades call.",
          0.33,
        ),
        move("big", "bet", "wrong", "Everything that calls beats you.", 0.8),
      ],
      explain:
        "Kings were for getting paid, and nobody worse is paying any more. Check, and see if the river's free as well.",
    }),
    drill(
      "which-heart",
      { spot: fourHearts, at: { street: "river", acts: 1 } },
      tags(2, "river", "in", "rec", deep),
      {
        id: "call-with",
        think: "predict",
        concepts: ["nuts", "pot-odds"],
        kind: "pick",
        prompt:
          "Four hearts, $25 to win $74, so you need 25%. Forget the queens you've got. Which of these would you happily call with?",
        options: [
          yes("jh", "[Jh Js]", "Two hearts beat it. 41%."),
          no("kk", "[Kc Kd]", "A set, and no heart. About 22%."),
          yes("a4", "[Ah 4c]", "Call, and then change your mind and raise."),
          no(
            "7h",
            "[7h 7s]",
            "It's a flush. Five hearts beat it: ace, queen, jack, ten, nine. 22%.",
          ),
          no("ak", "[Ac Ks]", "Top pair with the wrong ace. 21%."),
        ],
        explain:
          "The jack of hearts with nothing beats a set of kings here. It's one of the few boards where a single card is worth more than a pair.",
      },
    ),
    drill("bare-ace-of-spades", { spot: nutSpade }, tags(2, "river", "in", "station"), {
      id: "how-much",
      think: "choose",
      concepts: ["nuts", "value-bet", "station"],
      kind: "act",
      prompt:
        "[As Kd], four spades, and a station who's called twice checks. $109 in the middle, $146 behind.",
      options: [
        move(
          "check",
          "check",
          "wrong",
          "You have the best possible hand and the best possible opponent.",
        ),
        move("half", "bet", "fine", "They call. You leave $90 behind.", 0.5),
        move(
          "shove",
          "allin",
          "best",
          "About 1 in 3 of their hands has a spade in it, and a station with a flush is calling whatever you say.",
        ),
      ],
      explain:
        "Pick the size for the hands that pay. Without a spade they mostly fold to anything. With one they mostly call anything. So nobody's listening to the price, and you name the biggest one you've got.",
    }),
    drill(
      "splitting-or-losing",
      { spot: shovedOn },
      tags(3, "river", "in", "rec"),
      {
        id: "best-case",
        think: "read",
        concepts: ["nuts"],
        kind: "choice",
        prompt:
          "Your ace-ten made a ten-high straight. You bet $45, and a player who hasn't raised all night shoves for $108 more. What's your good news?",
        options: [
          wrong(
            "win",
            "A five, and I win",
            "A five sees four in a row and knows it's the low end. It calls.",
          ),
          best(
            "split",
            "Another ten, and we split",
            "The best you can realistically hope for is your own money back.",
          ),
          wrong(
            "bluff",
            "A bluff, now that it looks scary",
            "First raise of the night, on this board, into someone who's bet three times?",
          ),
        ],
        explain:
          "Jack-ten beats you, and it's a natural hand to call nine-seven-deuce with a feeling and the eight with a reason.",
      },
      {
        id: "how-often-split",
        think: "predict",
        concepts: ["pot-odds"],
        kind: "number",
        prompt:
          "It's $108 to win $293. If you never win outright, how often does it have to be a split for the call to break even?",
        hint: "You need 27% of the pot. A split gives you half of it.",
        answer: 54,
        within: 4,
        unit: "%",
        explain:
          "108 ÷ 401 is 27%, and each split is only worth half a pot, so you need two of them for every one you'd need of a win. 54%.",
      },
      {
        id: "fold-the-ten",
        think: "choose",
        concepts: ["pot-odds", "nuts"],
        kind: "act",
        prompt: "Your move.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "More than half of these have to be bare tens. Would this person shove a hand that can only split?",
          ),
          move(
            "call",
            "call",
            "fine",
            "Right against somebody who sees “straight” and stops looking. Plenty of people do.",
          ),
        ],
        explain:
          "It really is about whether they've noticed jack-ten. If they'd shove any ten, call. The ones who just call all night usually wake up for the real thing.",
      },
    ),
    drill(
      "jacks-turn-into-something",
      { spot: jacks },
      tags(2, "river", "in", "rec", deep),
      {
        id: "flop-bet",
        at: FLOP,
        think: "choose",
        concepts: ["dynamic", "value-bet"],
        kind: "act",
        prompt: "Jacks on ten-eight-three. They check, $21 in the middle.",
        options: [
          move("check", "check", "wrong", "Tens, eights and straight draws would all have paid."),
          move(
            "bet",
            "bet",
            "best",
            "Ahead now, plenty of callers, and plenty of cards you won't like.",
            0.67,
          ),
          move(
            "huge",
            "bet",
            "wrong",
            "The eights and the draws leave. They're who you're betting for.",
            2.5,
          ),
        ],
        explain: "An overpair on a board that moves. You know what to do with those.",
      },
      {
        id: "turn-bet",
        at: TURN,
        think: "read",
        concepts: ["runout"],
        kind: "choice",
        prompt:
          "They call $14 and the turn's the [7h]. Which river would put four in a row out there?",
        options: [
          best(
            "nine",
            "A nine",
            "Ten, nine, eight, seven. Then every six has a straight. And every jack.",
          ),
          wrong(
            "six",
            "A six",
            "Ten, eight, seven, six: four of them, with a gap. A nine fills it. Bad enough, and one rank.",
          ),
          wrong(
            "jack",
            "A jack",
            "Jack, ten, eight, seven, with the same gap. And you'd have a set.",
          ),
        ],
        explain:
          "You bet $30, because tens and draws still pay. And you've named the card, so look twice when it comes.",
      },
      {
        id: "river-jacks",
        think: "choose",
        concepts: ["value-bet", "nuts"],
        kind: "act",
        prompt: "They call, and it's the [9d]. They check. $109 in the middle.",
        options: [
          move("check", "check", "fine", "Safe, but have another look at your own hand first."),
          move(
            "half",
            "bet",
            "best",
            "One of your jacks makes a jack-high straight. Sixes, sets and two pairs can pay, and only queen-jack beats you.",
            0.5,
          ),
          move(
            "pot-plus",
            "bet",
            "wrong",
            "Now it's sixes thinking hard, and other jacks and queen-jack calling.",
            1.5,
          ),
        ],
        explain:
          "It's easy to see the nine land, think “oh no, my overpair”, and check. The scary card was yours. Read the board first, then your hand, every river.",
      },
    ),
    drill(
      "two-callers",
      undefined,
      { level: 2, street: "river" },
      {
        id: "crowd",
        think: "read",
        concepts: ["multiway", "nuts"],
        kind: "choice",
        prompt:
          "[9c 8d 4s 7h 6d] again with your queens, but two people called you all the way. The first checks and the second bets a third of the pot. How does that compare with the heads-up version?",
        options: [
          wrong(
            "same",
            "About the same: it's one bettor either way",
            "One bettor, who has to get past two of you.",
          ),
          best(
            "stronger",
            "Worse: they bet into two people who might have it",
            "Everyone can count to four in a row. Betting small into a crowd here means they've got it.",
          ),
          wrong(
            "weaker",
            "Better: it's only a third of the pot",
            "A small bet on this board doesn't mean a small hand. A ten can bet small and get called by a five.",
          ),
        ],
        explain:
          "It's cheap, so you'll be tempted. You'd need about 1 in 5. Heads-up, against a bigger bet, you had about 1 in 9, and this is stronger than that.",
      },
    ),
    drill(
      "say-the-river",
      { spot: queens, at: { street: "turn", acts: 3 } },
      tags(2, "turn", "in", "rec", deep),
      {
        id: "plan",
        think: "predict",
        concepts: ["runout", "nuts"],
        kind: "say",
        prompt:
          "Queens on nine-eight-four-seven, called twice. The river's coming. Say which cards put four in a row out there, and what you'll do when one lands.",
        model:
          "A six or a ten. On a six, any ten or five has it, and on a ten, any jack or six. They called with a lot of those. If one comes and they bet, I fold my queens. If they check, I check. On anything quiet I can bet again, or call if they stab, because then most of those hands missed, and somebody has to be bluffing sometimes.",
        points: [
          "You named both cards",
          "You said which cards in their hand would make it",
          "You had a plan for a bet and a plan for a check",
          "You said what a quiet river means for the same hands",
        ],
        explain:
          "A jack puts four out there with a gap, and then every ten has it. So does a five, and then it's every six. If you got those too, you're ahead of most of the table.",
      },
    ),
    drill(
      "low-end-for-free",
      { spot: vary(queensChecked, { id: "boards.a5-one-card-checked", cards: "Ad 5d" }) },
      tags(3, "river", "in", "rec", deep),
      {
        id: "bet-the-five",
        think: "choose",
        concepts: ["thin-value", "nuts"],
        kind: "act",
        prompt: "The low end again, [Ad 5d]. They check. $109 in the middle.",
        options: [
          move(
            "check",
            "check",
            "best",
            "You win about 7 times in 10 by turning it over. What calls a bet is mostly a ten.",
          ),
          move("small", "bet", "fine", "A set or two pair might look. So does every ten.", 0.33),
          move("big", "bet", "wrong", "You've built a big pot for the top end.", 0.75),
        ],
        explain:
          "You've got a straight and you're checking it, which feels daft. But count who calls half the pot: you beat about one in four of them. With the ten it was three in four. Same board, same bet, other end.",
      },
    ),
  ],
};

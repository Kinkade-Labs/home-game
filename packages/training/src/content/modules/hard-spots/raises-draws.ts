import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  act,
  ask,
  atTheTable,
  best,
  choice,
  compare,
  drill,
  item,
  key,
  move,
  no,
  number,
  pick,
  sort,
  step,
  steps,
  sums,
  tags,
  text,
  trap,
  twist,
  whatIf,
  whatIfDrill,
  wrong,
  yes,
} from "./kit";

const RAISER =
  "Raises flops with flush draws, sets and two pair. You've seen three flush draws and none of them just called. When a flush card lands they've twice bet top pair with one big card of the suit.";
const WAITER =
  "Just calls with flush draws, then bets when they come in. Raises flops with top pair or better.";

/** Queens, no heart, and the third heart lands. Has the caller got it? */
const waiter: Spot = {
  id: "hard-spots.queens-waiter-leads",
  stack: 300,
  hero: "BTN",
  cards: "Qs Qd",
  villains: { BB: { type: "rec", notes: WAITER } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 7h 2c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "4h", acts: "BB bet 35" },
  },
};
const raiser = vary(waiter, {
  id: "hard-spots.queens-raiser-leads",
  villains: { BB: { type: "reg", notes: RAISER } },
});
const raisedFlop = {
  flop: { cards: "Th 7h 2c", acts: "BB check, BTN bet 15, BB raise 50, BTN call" },
  turn: { card: "4h", acts: "BB bet 70" },
};
const waiterRaised = vary(waiter, {
  id: "hard-spots.queens-waiter-raised-flop",
  line: raisedFlop,
});
const raiserRaised = vary(raiser, {
  id: "hard-spots.queens-raiser-raised-flop",
  line: raisedFlop,
});
const raiserBlack = vary(raiserRaised, {
  id: "hard-spots.queens-raiser-raised-blank",
  line: { turn: { card: "4s", acts: "BB bet 70" } },
});

/** Nothing in your hand, and somebody who can't have the flush. */
const HALF_FOLD =
  "When a third suited card lands and the bet's big, they've let go of one pair about half the time.";
const bluff: Spot = {
  id: "hard-spots.ace-king-heart-lands",
  stack: 300,
  hero: "BTN",
  cards: "Ac Kd",
  villains: {
    BB: {
      type: "reg",
      notes: `Raises flush draws and sets on the flop, every time so far. ${HALF_FOLD}`,
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8s 5d", acts: "BB check, BTN bet 13, BB call" },
    turn: { card: "3s", acts: "BB check" },
  },
};
const bluffWaiter = vary(bluff, {
  id: "hard-spots.ace-king-heart-lands-waiter",
  villains: {
    BB: {
      type: "rec",
      notes: `Calls flops with flush draws, checks the turn when they get there, and waits. ${HALF_FOLD}`,
    },
  },
});
const set: Spot = {
  id: "hard-spots.fives-check-raised-flush",
  stack: 250,
  hero: "CO",
  cards: "5s 5h",
  villains: {
    BB: { type: "rec", notes: `${WAITER} Put $200 in with king-queen on a flush board last week.` },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd 9d 5c", acts: "BB check, CO bet 12, BB raise 40, CO call" },
    turn: { card: "2d", acts: "BB bet 50" },
  },
};
const straightDraw: Spot = {
  id: "hard-spots.aces-straight-lands",
  stack: 250,
  hero: "HJ",
  cards: "Ad As",
  villains: {
    BB: {
      type: "rec",
      notes: "Raised two open-ended draws on flops tonight. Calls with one pair.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "9c 8d 3h", acts: "BB check, HJ bet 13, BB call" },
    turn: { card: "Jc", acts: "BB check, HJ bet 30, BB call" },
    river: { card: "Tc", acts: "BB check" },
  },
};
const whole: Spot = {
  id: "hard-spots.king-queen-two-draw-stories",
  stack: 300,
  hero: "BTN",
  cards: "Kc Qc",
  villains: {
    BB: {
      type: "maniac",
      notes:
        "Raises all their flush draws on flops, and plenty of plain kings. Barrels turns. Slows right down with one pair when a flush card lands.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 6s 3h", acts: "BB check, BTN bet 13, BB raise 45, BTN call" },
    turn: { card: "8d", acts: "BB bet 60, BTN call" },
    river: { card: "9s", acts: "BB bet 120" },
  },
};

const DRAWS =
  "AhKh, AhQh, AhJh, Ah9h, Ah8h, Ah6h, Ah5h, Ah3h, KhQh, KhJh, Kh9h, QhJh, Qh9h, Jh9h, Jh8h, 9h8h, 8h6h, 6h5h";

export const raisesDraws: Lesson = {
  id: "hard-spots.raises-draws",
  title: "When do they raise a draw?",
  asks: "The flush card came. Is it theirs or not?",
  summary: "Some people raise draws early and some wait. The same card means opposite things.",
  teaches: ["tendency", "flush-draw"],
  steps: [
    step(
      "third-heart",
      "The third heart",
      { spot: waiter },
      text(
        "You've got [Qs Qd] on [Th 7h 2c]. You bet $15 and they call. The [4h] comes and, before you can do anything, they bet $35.\n\nEverybody at the table thinks the same thing. You can do better than “flush card, must be a flush”. There's one thing worth knowing about this person, and it happened a street ago.",
      ),
      ask(
        choice(
          "which-fact",
          { think: "read", on: ["tendency", "flush-draw"] },
          "Which fact about them would help you most right now?",
          [
            best(
              "flop-draws",
              "What they do with a flush draw on the flop",
              "If they'd have raised it, the call you just saw rules it out.",
            ),
            wrong(
              "turn-bets",
              "How often they bet when a flush card comes",
              "Some. It mixes people who've got it with people who are acting.",
            ),
            wrong(
              "loose",
              "How many hands they play",
              "It adds suited junk, and it adds other junk as well.",
            ),
          ],
          "The call happened before the heart landed. What was in that call depends on what they'd have done with a draw. So ask about the flop, not the turn.",
        ),
      ),
    ),
    step(
      "two-people",
      "Name the 18",
      { spot: waiter, at: { street: "turn", acts: 0 } },
      text(
        "Here are the suited hearts a big blind plausibly calls $10 with, once your cards and the board are out: ace-king, ace-queen, ace-jack, ace-nine, ace-eight, ace-six, ace-five, ace-three. King-queen, king-jack, king-nine. Then queen-jack, queen-nine, jack-nine, jack-eight, nine-eight, eight-six, six-five. That's **18 combos**.\n\nCall one kind of person the raiser and the other the waiter. The 18 hands are the same. What differs is where they are when the [4h] lands.",
      ),
      compare(
        ["On the flop they…", "The raiser", "The waiter"],
        [
          ["called", "Pairs. No draws", "18 draws, and weaker pairs"],
          ["raised", "18 draws, sets, two pair", "Good tens, sets, two pair"],
        ],
        "Nobody's this tidy. We'll put some back in a minute.",
      ),
      key(
        "Same card, opposite news",
        "People who raise draws have the flush when they **raised**. People who wait have it when they **called**. Work out which one you're playing, then ask what they did.",
      ),
      ask(
        sort(
          "four-stories",
          { think: "read", on: ["tendency"] },
          "The flush card lands on the turn. In which of these lines are the 18 flushes?",
          { often: "They're in here", hardly: "Hardly any are" },
          [
            item("raiser-call", "The raiser, who just called the flop", "hardly"),
            item("raiser-raise", "The raiser, who raised the flop", "often"),
            item("waiter-call", "The waiter, who just called the flop", "often"),
            item(
              "waiter-raise",
              "The waiter, who raised the flop",
              "hardly",
              undefined,
              "They raised with a made hand. The heart probably annoyed them.",
            ),
          ],
          "Two of the four want you to slow down. On the other two, the scary card is mostly noise.",
        ),
      ),
    ),
    step(
      "waiter-bets",
      "The waiter bets $35",
      { spot: waiter },
      text(
        "The waiter called the flop, so good tens, sets and two pair are mostly gone: they'd have raised. What's left that bets?",
      ),
      ask(
        sort(
          "waiter-lead",
          { think: "read", on: ["combo", "tendency"] },
          "Sort what bets $35 here by what it does to your queens.",
          { beats: "Beats you", loses: "You beat it" },
          [
            item("flushes", "The 18 draws, all of them flushes now", "beats", DRAWS),
            item(
              "slow",
              "Sets and ten-seven that only called",
              "beats",
              "TT:0.25, 77:0.25, 22:0.25, T7s:0.25",
              "They usually raise these. Leave one in four.",
            ),
            item(
              "sevens",
              "A seven with the ace or king of hearts, trying it on",
              "loses",
              "Ah7s, Ah7d, Ah7c, Kh7s, Kh7d, Kh7c",
            ),
          ],
          "21 beat you, six don't, and those six still catch a heart now and then. You win 16% of the time and you need 29%.",
        ),
      ),
      ask(
        act(
          "waiter-fold",
          { think: "choose", on: ["bluff-catcher", "flush-draw"] },
          "$35 to call, $86 in the middle.",
          [
            move("fold", "fold", "best", "Two thirds of this is a flush you're drawing dead to."),
            move(
              "call",
              "call",
              "wrong",
              "It's cheap, and it's how queens lose $120 instead of $25.",
            ),
            move(
              "raise",
              "raise",
              "wrong",
              "Everything you beat folds, and everything else says thank you.",
              0.7,
            ),
          ],
          "No heart in your hand, either. Two queens would save you against a set. Nothing saves you against a flush.",
        ),
      ),
    ),
    step(
      "raiser-bets",
      "The raiser bets $35",
      { spot: raiser },
      text(
        "Same cards, same board, same $35. This one raises draws, sets and two pair on the flop, and on this flop they called. You've also seen what they do when a scary card lands: they bet top pair if they're holding one big card of the suit. That's ace, king or queen of hearts with a ten. Nine combos.",
      ),
      sums(
        "Nine tens with a big heart, three slow monsters",
        ["What you need", "35 / (51 + 35 + 35)", 29, "%"],
        ["What you win", "(9 * 0.705 + 3 * 0.076) / 12", 55, "%"],
      ),
      ask(
        act(
          "raiser-call",
          { think: "choose", on: ["bluff-catcher", "flush-draw"] },
          "$35 to call, $86 in the middle.",
          [
            move(
              "fold",
              "fold",
              "wrong",
              "You'd be folding the best hand to a card that isn't theirs.",
            ),
            move("call", "call", "best", "You beat nine of the twelve hands that do this."),
            move(
              "raise",
              "raise",
              "wrong",
              "The tens with a heart might fold. The sets won't.",
              0.7,
            ),
          ],
          "The scariest card in the deck landed and your queens went from a clear fold to a clear call, because of something they didn't do with $15 out there.",
        ),
      ),
    ),
    step(
      "how-sure",
      "Now be wrong about them a bit",
      { spot: raiser },
      text(
        "Three draws raised isn't every draw raised. So put some of the 18 back into the call and watch what happens to your queens.",
      ),
      compare(
        ["Draws that just called", "You win"],
        [
          ["0 of 18", "55%"],
          ["4 of 18", "41%"],
          ["8 of 18", "33%"],
          ["All 18", "22%"],
        ],
        "Against nine big-heart tens and three slow monsters, plus those.",
      ),
      ask(
        number(
          "draws-that-slip",
          { think: "read", on: ["tendency", "combo"] },
          "The price is 29%. At ten draws you win 30%. At eleven you win just under 29%. And if you'd also have to call a river bet, you'd like to start nearer 40%. How many of the 18 can you stand in there if you want 40%?",
          [4, 1, "combos"],
          "Four gives you 41%, five gives you 39%. So the read can be a little wrong and the call's still fine. If it's half wrong, you're calling $35 and folding the river.",
        ),
      ),
      atTheTable(
        "How you find out",
        "When a flush gets shown down, don't look at the river. Ask what they did on the flop, when it was only a draw. Do that three or four times and you'll have most of our table sorted.",
      ),
    ),
    step(
      "after-a-raise",
      "Now they raised the flop",
      { spot: waiterRaised },
      text(
        "Rewind. This time they made it $50 on the flop and you called. The [4h] again, and they bet $70 into $121.\n\nWith the raiser this is the bad one. All 18 flushes came this way with the sets and ten-seven, and queens win 3%. But this is the waiter. They raise with top pair or better, and their draws were in the calls. So it's ace-ten and king-ten, 24 combos, against 12 sets and ten-sevens.",
      ),
      ask(
        act(
          "waiter-raised-call",
          { think: "choose", on: ["overpair", "bluff-catcher"] },
          "$70 to call, $191 in the middle. It's the waiter.",
          [
            move(
              "fold",
              "fold",
              "wrong",
              "You'd be folding to a card that helped them about as much as it helped you.",
            ),
            move("call", "call", "best", "You win 58% against that list, and you need 27%."),
            move("raise", "allin", "wrong", "Ace-ten folds and the sets are delighted."),
          ],
          "Even if they only raise ace-ten, you're at 45%. Most people fold here every time and feel sensible about it.",
        ),
      ),
      trap(
        "Counting one person's draws in another person's line",
        "“He raised the flop, the flush came, I'm folding” is a good rule for somebody who raises draws. Used on a waiter, it folds an overpair to top pair.",
      ),
    ),
    step(
      "stranger",
      "And a stranger?",
      undefined,
      text(
        "Start with the waiter. Most people at $1/$2 call with a flush draw and hope, because calling is comfortable and raising with nothing isn't. So a flush card after a flop call is bad news from somebody new.\n\nThe raisers tend to be the ones who also bet a lot in general, and it's them you want to notice early.\n\nHow many raised draws before you switch? One might have been a mood. You just worked out that the $35 call stands about four of 18 being wrong. One showdown doesn't get you there, so I'd still fold after one. After three I'd call $35. Before calling off a stack I'd want more than that.",
      ),
      ask(
        pick(
          "raiser-evidence",
          { think: "read", on: ["tendency", "showdown"] },
          "Which of these says “raises draws on the flop”?",
          [
            yes("shown-raise", "Check-raised a flop, got there, showed the ace-high flush"),
            yes(
              "missed-raise",
              "Raised a flop, the draw missed, gave up on the river and showed it",
            ),
            no(
              "won-flush",
              "Won a big pot with a flush on Friday",
              "Good for them. What did they do with it on the flop?",
            ),
            no(
              "bets-turn",
              "Bets the turn whenever a flush card comes",
              "That could be a waiter who hit, or somebody who likes scary cards.",
            ),
          ],
          "You're collecting one thing: a draw, on the flop, and what they did with it.",
        ),
      ),
    ),
    steps(
      whatIf(
        "heart-run",
        "Queens, and the four of hearts",
        {
          table: { spot: waiter },
          question: act(
            "start",
            { think: "choose", on: ["tendency"] },
            "The waiter called the flop and bets $35.",
            [
              move("fold", "fold", "best", "Their draws were in that call."),
              move("call", "call", "wrong", "16%, for a price of 29%."),
            ],
            "They waited, and here it is.",
          ),
        },
        [
          twist(
            "raiser",
            "player",
            "Same bet, same board, but it's the raiser.",
            { spot: raiser },
            act(
              "run-raiser",
              { think: "choose", on: ["tendency"] },
              "They called the flop, and now $35.",
              [
                move("fold", "fold", "wrong", "Folding to tens with one heart."),
                move("call", "call", "best", "A flush draw would have raised you."),
              ],
              "Up to ten of the 18 could have slipped through and it's still the right price.",
            ),
            "The card, your hand and the bet didn't move. The 18 draws did: they'd have been in the other line.",
          ),
          twist(
            "raiser-raised",
            "action",
            "Still the raiser. But on the flop they check-raised to $50, and now they bet $70.",
            { spot: raiserRaised },
            act(
              "run-raiser-raised",
              { think: "choose", on: ["tendency"] },
              "$70 to call, $191 in the middle.",
              [
                move("fold", "fold", "best", "This is the line their draws take."),
                move("call", "call", "wrong", "Queens win 3% against flushes, sets and ten-seven."),
              ],
              "The person you were happy to call a minute ago is now a quick fold.",
            ),
            "The person's the same, and the read about them is the same. One action moved, and the read turned round with it.",
            { from: "last" },
          ),
          twist(
            "black-four",
            "board",
            "Same raiser, same raise, same $70. The turn's the [4s] instead.",
            { spot: raiserBlack },
            act(
              "run-black",
              { think: "choose", on: ["tendency", "bluff-catcher"] },
              "$70 to call, $191 in the middle.",
              [
                move("fold", "fold", "wrong", "18 of the hands doing this are still drawing."),
                move(
                  "call",
                  "call",
                  "best",
                  "Eighteen draws that aren't there yet, against twelve hands that beat you.",
                ),
                move(
                  "raise",
                  "allin",
                  "fine",
                  "It charges the draws the most, and it gets the sets in too.",
                ),
              ],
              "You win about 46% of the time from here, and you only need 27%. When it's draws that raise, blanks are your friend.",
            ),
            "Same line and the same 30 hands. The suit of one four took 18 of them from beating you to losing to you.",
            { from: "last" },
          ),
        ],
        "Ask what this person does with a draw on the flop. Then see what they did. The turn card comes last.",
      ),
    ),
  ],
  takeaways: [
    "Raisers have the flush when they raised. Waiters have it when they called.",
    "With a stranger, assume a waiter: draws call.",
    "Write down the draws by name. Then ask how many could be in the wrong pile before your play changes.",
    "When a flush is shown, ask what they did with it on the flop.",
  ],
  drills: [
    whatIfDrill(
      "no-pair-no-flush",
      { level: 3, players: ["reg"], street: "turn", position: "in", pot: "single" },
      whatIf(
        "scare-card-bluff",
        "Ace-king, no spade, third spade",
        {
          table: { spot: bluff },
          question: act(
            "bluff-turn",
            { think: "choose", on: ["bluff", "capped"] },
            "[Js 8s 5d 3s], $47, they check. They raise draws and sets on flops, and they called. So it's 41 jacks and eights. Half of those fold to a big bet.",
            [
              move("check", "check", "fine", "You win about one in nine for free. Worth $5."),
              move("small", "bet", "wrong", "They call a third of the pot with any pair.", 0.33),
              move("big", "bet", "best", "About $10. 20 folds in 41 beats the 46% you need.", 0.85),
            ],
            "Half of 41 fold, and when you're called an ace or a king still wins one time in nine. It's $5 better than the free card, so don't build a monument to it.",
          ),
        },
        [
          twist(
            "same-but-waiter",
            "player",
            "Same ace-king, same [3s]. This one folds one pair to a big bet just as often. But they call flops with flush draws, then check when they get there.",
            { spot: bluffWaiter },
            act(
              "bluff-waiter",
              { think: "choose", on: ["bluff", "tendency"] },
              "$47, they check.",
              [
                move("check", "check", "best", "Worth $4. The bet's worth $2."),
                move("small", "bet", "wrong", "Pairs call it and flushes raise it.", 0.33),
                move(
                  "big",
                  "bet",
                  "wrong",
                  "20 folds in 49 is 42%. You need 46%, and the extra eight hands are flushes.",
                  0.85,
                ),
              ],
              "Eight flushes: ace-queen, ace-ten, ace-nine, ace-seven, king-queen, king-ten, queen-ten, ten-nine. That's all it takes.",
            ),
            "They fold a pair exactly as often as the last one did. Eight more hands that never fold took you from betting to checking.",
          ),
        ],
        "The card doesn't have to be yours. It has to be one they can't have, and then there have to be enough folds left.",
      ),
    ),
    drill(
      "fives-heart",
      { spot: set },
      tags(3, "turn", "in", "rec"),
      choice(
        "fives-redraw",
        { think: "predict", on: ["set", "outs"] },
        "Bottom set. They raised your flop bet, the [2d] makes a flush possible, and they bet $50. Suppose you're behind. When do you have ten cards that save you?",
        [
          best(
            "flush",
            "Only when they've made a flush",
            "Any king, nine or deuce, or the last five.",
          ),
          wrong(
            "both",
            "Whether it's a flush or a bigger set",
            "Against nines, one card saves you: the last five. A full house for you is a bigger one for them.",
          ),
          wrong("neither", "Never: a set is drawing thin here", "Against a flush it's ten cards."),
        ],
        "Ten outs against a flush, one against nines. So being wrong isn't always cheap. It depends which wrong.",
      ),
      act(
        "fives-move",
        { think: "choose", on: ["set", "tendency"] },
        "They raise flops with top pair or better and call with draws. They've also stacked off with king-queen on a flush board. $151 in the middle.",
        [
          move("fold", "fold", "wrong", "Their draws would have called the flop."),
          move(
            "call",
            "call",
            "fine",
            "Keeps every king in, and lets a fourth diamond save them money.",
          ),
          move(
            "jam",
            "allin",
            "best",
            "36 good kings and three king-nines, against three sets of nines. And they've shown you a king that calls.",
          ),
        ],
        "The diamond scares them as much as it scares you, because it isn't theirs. Without that hand last week I'd call: if most kings fold to the shove, you've thrown away their next bet.",
      ),
    ),
    drill(
      "four-to-a-straight",
      { spot: straightDraw },
      tags(2, "river", "in", "rec"),
      choice(
        "straight-card",
        { think: "read", on: ["tendency", "open-ender"] },
        "They raise open-ended draws on the flop. This time they called the flop and the turn, and the river puts [9c 8d Jc Tc] on the board. What's that worth?",
        [
          best(
            "less",
            "A little. Any queen or seven got there by accident",
            "It takes away the draws they'd have raised. Four in a row is one card's work, so they didn't need to be drawing.",
          ),
          wrong(
            "safe",
            "It means they don't have a straight",
            "They don't have the draw they'd have raised. Queen-nine and ace-seven never raised anything.",
          ),
          wrong(
            "nothing",
            "Nothing. A straight's a straight",
            "It trims it. It just doesn't clear it.",
          ),
        ],
        "The read covers hands that were draws on the flop. It says nothing about a pair that picked up a straight by accident.",
      ),
      act(
        "aces-river",
        { think: "choose", on: ["showdown-value"] },
        "$107 in the middle and they check to your aces.",
        [
          move(
            "check",
            "check",
            "best",
            "Queens and sevens got there by accident, and nothing worse is happy to call.",
          ),
          move("bet", "bet", "wrong", "Who's paying? A nine with no queen and no seven?", 0.5),
        ],
        "Don't let a good read about one group of hands pay for all the others.",
      ),
    ),
    drill(
      "count-hearts",
      { spot: waiter, at: { street: "turn", acts: 0 } },
      tags(2, "turn", "in", "rec"),
      number(
        "flush-share",
        { think: "read", on: ["combo", "flush-draw"] },
        "Say the waiter called this flop with 94 combos of pairs and straight draws, and the 18 flush draws. The [4h] lands. How often do they have a flush, before they do anything?",
        [16, 3, "%"],
        "18 of 112. Even the waiter usually doesn't have it when the card arrives. It's the $35 that changes things: nearly all the 18 bet and hardly any of the 94 do.",
      ),
    ),
    drill(
      "new-face",
      undefined,
      { level: 2 },
      choice(
        "stranger-default",
        { think: "read", on: ["baseline", "flush-draw"] },
        "Somebody new called your flop bet. The flush gets there on the turn and they lead for two thirds of the pot into your overpair. You need 29%. What are you saying if you fold?",
        [
          best(
            "enough",
            "“I beat fewer than three in ten of these”",
            "That's all a fold needs. Sets, two pair and flushes together do the job.",
          ),
          wrong(
            "usually",
            "“They've got a flush more often than not”",
            "You might think so. You don't have to. Plenty of folds are right against 40% flushes.",
          ),
          wrong(
            "raise-would",
            "“A flush draw would have raised, so it's a pair”",
            "That's a reason to call, and you haven't seen it from this person.",
          ),
        ],
        "“Often enough to fold” and “usually a flush” are different claims. The first one's cheaper to be right about. And do find out what they did with it on the flop.",
      ),
    ),
    drill(
      "whole-line",
      { spot: whole },
      tags(3, "river", "in", "maniac"),
      act(
        "kq-flop",
        { think: "choose", on: ["tendency", "bluff-catcher"], at: { street: "flop", acts: 3 } },
        "Top pair. The maniac check-raises $13 to $45. They raise all their flush draws, and plenty of kings.",
        [
          move(
            "fold",
            "fold",
            "wrong",
            "There are 19 spade draws in that raise and a lot of worse kings.",
          ),
          move(
            "call",
            "call",
            "best",
            "Draws, worse kings, some sets. Call and see if it's a spade.",
          ),
          move(
            "raise",
            "raise",
            "fine",
            "It charges the draws. It also gets rid of the worse kings.",
            0.8,
          ),
        ],
        "Decide now what you'll do on a spade and on a blank. That's the whole hand.",
      ),
      act(
        "kq-turn",
        { think: "choose", on: ["tendency"], at: { street: "turn", acts: 1 } },
        "The [8d]. They bet $60 into $111.",
        [
          move("fold", "fold", "wrong", "Nothing got there. The draws are still draws."),
          move("call", "call", "best", "You win about three in four against the spade draws now."),
          move(
            "raise",
            "raise",
            "fine",
            "Fine against someone this wild, if you're ready for the whole stack.",
            0.7,
          ),
        ],
        "A blank after a raise from someone who raises draws is a good card for you.",
      ),
      act(
        "kq-river",
        { think: "choose", on: ["tendency", "bluff-catcher"] },
        "The [9s]. They bet $120 into $231.",
        [
          move(
            "fold",
            "fold",
            "best",
            "15 flushes, king-nine, sets. The plain kings slow down here.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "“They're a maniac” was a reason to call the turn. The draws they were raising just got there.",
          ),
        ],
        "You need 25%. If they kept firing every plain king on a third spade you'd have it. This one doesn't, and it's in the note.",
      ),
    ),
    drill(
      "which-line",
      undefined,
      { level: 2 },
      choice(
        "bet-again-against",
        { think: "predict", on: ["tendency", "value-bet"] },
        "You've got an overpair. They called the flop, the flush card comes, and they check. Both of these people fold about half their pairs to a second bet. Against which do you bet?",
        [
          best(
            "raiser",
            "The one who raises draws on the flop",
            "The other half of the pairs pay you, and the flushes aren't there to raise.",
          ),
          wrong(
            "waiter",
            "The one who calls with draws",
            "Some of that check is a flush waiting for you to bet. Bet small if you must, and fold to a raise.",
          ),
          wrong(
            "both",
            "Either. They checked, so they haven't got it",
            "Waiters check it all the time, hoping.",
          ),
        ],
        "“They checked” isn't the clue. What they'd have done a street ago is.",
      ),
    ),
  ],
};

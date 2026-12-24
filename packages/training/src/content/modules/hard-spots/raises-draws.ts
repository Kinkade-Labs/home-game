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
  wrong,
  yes,
} from "./kit";

const RAISER =
  "Raises flush draws on the flop. You've seen it three times, and you've never seen one just call.";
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
const bluff: Spot = {
  id: "hard-spots.ace-king-heart-lands",
  stack: 300,
  hero: "BTN",
  cards: "Ac Kd",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Raises flush draws on the flop, every time so far. Folded an overpair last night when the flush came in and the bets got big.",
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
      notes: "Calls flops with flush draws. Checks the turn when they get there, and waits.",
    },
  },
});
const set: Spot = {
  id: "hard-spots.fives-check-raised-flush",
  stack: 250,
  hero: "CO",
  cards: "5s 5h",
  villains: { BB: { type: "rec", notes: WAITER } },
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
  villains: { BB: { type: "maniac", notes: RAISER } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 6s 3h", acts: "BB check, BTN bet 13, BB raise 45, BTN call" },
    turn: { card: "8d", acts: "BB bet 60, BTN call" },
    river: { card: "9s", acts: "BB bet 120" },
  },
};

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
      "Two people, four stories",
      { spot: waiter, at: { street: "turn", acts: 0 } },
      text(
        "Call them the raiser and the waiter. The raiser puts a flush draw in fast: check, raise, let's go. The waiter calls, hopes, and wakes up when it gets there. You know some of each.\n\nThere are 18 suited heart hands a big blind might turn up with here. Where do they sit when the [4h] lands?",
      ),
      compare(
        ["On the flop they…", "The raiser", "The waiter"],
        [
          ["called", "0 flushes. Pairs", "18 flushes, and pairs"],
          ["raised", "18 flushes, and sets", "0 flushes. Good tens, sets"],
        ],
        "Nobody's this tidy. Read 0 as “not many” and 18 as “plenty”.",
      ),
      key(
        "Same card, opposite news",
        "People who raise draws have the flush when they **raised**. People who wait have it when they **called**. Work out which one you're playing, then ask what they did.",
      ),
      ask(
        sort(
          "four-stories",
          { think: "read", on: ["tendency"] },
          "The flush card lands on the turn. Do they have it often, or hardly at all?",
          { often: "Often", hardly: "Hardly at all" },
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
          "Two of these four want you to slow down. The same scary card on the other two is mostly noise.",
        ),
      ),
    ),
    step(
      "waiter-bets",
      "The waiter bets $35",
      { spot: waiter },
      text(
        "Now go back to the hand. You called this one a waiter, and they called the flop. Then the heart, then $35.",
      ),
      sums(
        "What's betting",
        ["Flushes: ace-high, king-high, the rest", "8 + 3 + 7", 18],
        ["Sets, and ten-seven", "9 + 3", 12],
        ["Tens with a big heart", "3 + 3 + 3", 9],
        ["The price you're getting", "35 / (51 + 35 + 35)", 29, "%"],
      ),
      ask(
        act(
          "waiter-fold",
          { think: "choose", on: ["bluff-catcher", "flush-draw"] },
          "$35 to call, $86 in the middle.",
          [
            move(
              "fold",
              "fold",
              "best",
              "You win about 18% against that lot, and there's another street to pay for.",
            ),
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
          "Thirty hands beat you and nine don't. No heart in your hand, so you can't get lucky either.",
        ),
      ),
    ),
    step(
      "raiser-bets",
      "The raiser bets $35",
      { spot: raiser },
      text(
        "Same cards, same board, same $35. But this is the person who raises their draws on the flop, and on this flop they called.\n\nSo whatever made them bet, it's very rarely a flush. You're looking at a set that's worried, ten-seven, or a ten holding one big heart and trying to win it now.",
      ),
      ask(
        act(
          "raiser-call",
          { think: "choose", on: ["bluff-catcher", "flush-draw"] },
          "$35 to call, $86 in the middle.",
          [
            move("fold", "fold", "fine", "You're not in great shape. It's a small call."),
            move(
              "call",
              "call",
              "best",
              "Take out the flushes and you've got a third of it, at a price of 29%.",
            ),
            move(
              "raise",
              "raise",
              "wrong",
              "The tens with a heart might fold. The sets won't.",
              0.7,
            ),
          ],
          "It's close, and that's the point. The scariest card in the deck landed and your queens went from a clear fold to a call, because of something they didn't do with $15 out there.",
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
        "Rewind. This time they made it $50 on the flop and you called. The [4h] again, and they bet $70 into $121.\n\nWith the raiser, this is the bad one. All 18 flushes came this way, along with the sets, and queens win about 3%. But this is the waiter. They raise with top pair or better, and their draws were in the calls.",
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
            move("call", "call", "best", "Ace-ten and sets, about half and half. You need 27%."),
            move("raise", "allin", "wrong", "Ace-ten folds and the sets are delighted."),
          ],
          "Count ace-ten, the sets and ten-seven and you win about 45% of the time. Most people fold here every time and feel sensible about it.",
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
        "Start with the waiter. Most people at $1/$2 call with a flush draw and hope, because calling is comfortable and raising with nothing isn't. So a flush card after a flop call is bad news from somebody new.\n\nThe raisers tend to be the ones who also bet a lot in general, and it's them you want to notice early.\n\nWhere good players argue is how fast to believe it. One raised draw might have been a mood. Some want to see two or three. Some switch after the first, because all they're giving up is a small call. For a $35 decision I'd switch after one. Before calling off a stack I'd want to see another.",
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
              move("call", "call", "wrong", "30 hands beat you, 9 don't."),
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
                move("fold", "fold", "fine", "A small mistake at most."),
                move("call", "call", "best", "A flush draw would have raised you."),
              ],
              "A third of what's left loses to queens. The price is 29%.",
            ),
            "The card, your hand and the bet didn't move. The 18 flushes did: they'd have been in the other line.",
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
                  "It charges the draws the most, and it gets the sets in too. Call or shove, just don't fold.",
                  undefined,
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
    "When a flush is shown, ask what they did with it on the flop.",
    "If their draws raised and the turn's a blank, you're ahead of a lot of it.",
  ],
  drills: [
    drill(
      "no-pair-no-flush",
      { spot: bluff },
      tags(3, "turn", "in", "reg"),
      sort(
        "bluff-range",
        { think: "read", on: ["tendency", "capped"] },
        "They called the flop on [Js 8s 5d] and the [3s] lands. What's in their hand, knowing how they play draws?",
        { lots: "Plenty of it", few: "Not much of it" },
        [
          item("jacks", "Jacks: king-jack, queen-jack, jack-ten", "lots", "KJ, QJ, JT"),
          item("eights", "Eights: ace-eight, nine-eight, eight-seven", "lots", "A8s, 98s, 87s"),
          item(
            "spades",
            "Two spades",
            "few",
            "AsQs, AsTs, As9s, As7s, KsQs, KsTs, QsTs, Ts9s",
            "They'd have raised.",
          ),
          item(
            "sets",
            "Sets",
            "few",
            "88, 55",
            "On a flop like that they'd have raised those too.",
          ),
        ],
        "Pairs, nearly all of it, on a board that says flush.",
      ),
      act(
        "bluff-turn",
        { think: "choose", on: ["bluff", "capped"] },
        "$47 in the middle, they check, and you've got ace-king with no spade.",
        [
          move("check", "check", "fine", "Two overcards and a free look. Nothing wrong with it."),
          move("small", "bet", "wrong", "They call a third of the pot with any pair.", 0.33),
          move(
            "big",
            "bet",
            "best",
            "They can't have it and you can. They've folded an overpair to this story.",
            0.85,
          ),
        ],
        "The card doesn't have to be yours. It has to be one they can't have, with a person who's shown they'll fold to it. Expect to follow through on the river.",
      ),
    ),
    drill(
      "same-but-waiter",
      { spot: bluffWaiter },
      tags(2, "turn", "in", "rec"),
      act(
        "bluff-waiter",
        { think: "choose", on: ["bluff", "tendency"] },
        "Same ace-king, same [3s]. This one calls flops with flush draws and checks when they get there. $47, they check.",
        [
          move(
            "check",
            "check",
            "best",
            "Their check could be a flush lying in wait. Take the free card.",
          ),
          move("small", "bet", "wrong", "Pairs call it and flushes raise it.", 0.33),
          move("big", "bet", "wrong", "You'd be telling a flush that you've got a flush.", 0.85),
        ],
        "The same bluff loses its reason. It was never the card. It was the flop raise that didn't come.",
      ),
    ),
    drill(
      "fives-heart",
      { spot: set },
      tags(2, "turn", "in", "rec"),
      act(
        "fives-move",
        { think: "choose", on: ["set", "tendency"] },
        "Bottom set. They raised your flop bet, you called, the [2d] makes a flush possible, and they bet $50 into $101. They raise flops with top pair or better, and call with draws.",
        [
          move("fold", "fold", "wrong", "Their draws would have called."),
          move("call", "call", "fine", "Fine, and it lets a scary river save them money."),
          move(
            "raise",
            "raise",
            "best",
            "Kings and king-nine are raising you. Get it in before a fourth diamond.",
            0.6,
          ),
        ],
        "The diamond scares them as much as it scares you, because it isn't theirs. And if you're wrong, ten cards give you a full house.",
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
        "Say the waiter called this flop with 94 combos of pairs and straight draws, and 18 flush draws. The [4h] lands. How often do they have a flush, before they do anything?",
        [16, 3, "%"],
        "18 of 112. Even the waiter usually doesn't have it when the card arrives. It's the $35 that changes things: nearly all the 18 bet and hardly any of the 94 do.",
      ),
    ),
    drill(
      "new-face",
      undefined,
      { level: 1 },
      choice(
        "stranger-default",
        { think: "read", on: ["baseline", "flush-draw"] },
        "Somebody new called your flop bet. The flush gets there on the turn and they bet two thirds of the pot. No history. Where do you start?",
        [
          best(
            "believe",
            "They've probably got it",
            "New people are mostly waiters. Most of the room is.",
          ),
          wrong(
            "raise-would",
            "A flush draw would have raised, so it's a pair",
            "For some people. You haven't seen that they're one of them.",
          ),
          wrong(
            "coin",
            "It's a coin flip until I see a showdown",
            "You've got the whole room to go on. That's better than a coin.",
          ),
        ],
        "Fold your one pair, and find out later what they did on the flop with the flushes they show.",
      ),
    ),
    drill(
      "whole-line",
      { spot: whole },
      tags(3, "river", "in", "maniac"),
      act(
        "kq-flop",
        { think: "choose", on: ["tendency", "bluff-catcher"], at: { street: "flop", acts: 3 } },
        "Top pair. The maniac check-raises $13 to $45. They raise all their flush draws.",
        [
          move("fold", "fold", "wrong", "There are a lot of spades in that raise."),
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
          move("call", "call", "best", "Every spade draw missed this card."),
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
          move("fold", "fold", "best", "This is the card their line was waiting for."),
          move(
            "call",
            "call",
            "wrong",
            "“They're a maniac” was a reason to call the turn. The draws they were raising just got there.",
          ),
        ],
        "You called the raise because it was full of spades. When a spade comes, that's the same sentence, and now it says fold.",
      ),
    ),
    drill(
      "which-line",
      undefined,
      { level: 2 },
      choice(
        "bet-again-against",
        { think: "predict", on: ["tendency", "value-bet"] },
        "You've got an overpair. They called the flop, the flush card comes, and they check. Against which person do you bet again without worrying?",
        [
          best(
            "raiser",
            "The one who raises draws on the flop",
            "The flush isn't there, and they'll pay with worse because they know you're nervous.",
          ),
          wrong(
            "waiter",
            "The one who calls with draws",
            "Some of that check is a flush waiting for you to bet.",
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

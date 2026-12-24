import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  act,
  ask,
  best,
  choice,
  compare,
  drill,
  item,
  move,
  number,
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
} from "./kit";

/** Ace-king on a quiet ace, against somebody who's happy to have any ace. */
const aceKing: Spot = {
  id: "hard-spots.ace-king-first-big",
  stack: 300,
  hero: "BTN",
  cards: "Ah Kd",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Called $30 on a flop with ace-four tonight, then $75, then a shove. Raises sets straight away.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 8d 3s", acts: "BB check" },
  },
};
const short = vary(aceKing, { id: "hard-spots.ace-king-first-big-short", stack: 120 });
const fiveFour = vary(aceKing, { id: "hard-spots.five-four-first-big", cards: "5c 4c" });
const nit = vary(aceKing, {
  id: "hard-spots.ace-king-first-big-nit",
  villains: { BB: { type: "nit", notes: "Folded ace-ten on the turn tonight and showed it." } },
});
const wet = vary(aceKing, {
  id: "hard-spots.ace-king-first-big-wet",
  line: { flop: { cards: "Ac Td 9d", acts: "BB check" } },
});
const aceKingAll = vary(aceKing, {
  id: "hard-spots.ace-king-three-big-bets",
  line: {
    flop: { cards: "Ac 8d 3s", acts: "BB check, BTN bet 30, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 80, BB call" },
    river: { card: "5c", acts: "BB check" },
  },
});
const aceKingRaised = vary(aceKing, {
  id: "hard-spots.ace-king-first-big-raised",
  line: { flop: { cards: "Ac 8d 3s", acts: "BB check, BTN bet 30, BB raise 95" } },
});
const eights: Spot = {
  id: "hard-spots.deuces-deep-dry",
  stack: 500,
  hero: "BTN",
  cards: "2h 2d",
  villains: {
    BB: {
      type: "station",
      notes: "Has never folded a king on a flop. Not much of a turn folder, either.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 7s 2c", acts: "BB check" },
  },
};
const queens: Spot = {
  id: "hard-spots.queen-jack-draw-first-big",
  stack: 300,
  hero: "BTN",
  cards: "Qc Jc",
  villains: { BB: { type: "rec", notes: "Check-raises strong aces and two pair on the flop." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 8c 3d", acts: "BB check" },
  },
};

export const firstOverbet: Lesson = {
  id: "hard-spots.first-overbet",
  title: "The big one first",
  asks: "Can I bet more than the pot on the flop, when they could still have anything?",
  summary:
    "Yes, when the hands you want pay any price, and three ordinary bets won't get the money in.",
  teaches: ["overbet", "geometric"],
  steps: [
    step(
      "thirty-into-twenty-one",
      "Thirty into twenty-one",
      { spot: aceKing },
      text(
        "[Ah Kd] on [Ac 8d 3s], and a rec who's shown you what an ace is worth to them. $21 in the middle, $290 behind.\n\nYou know the usual flop bet here: ten, twelve, maybe fourteen dollars. You also know the rule about betting more than the pot, which is that you do it when the top of their range is missing. It isn't missing. They could have a set. So this ought to be a bad idea.",
      ),
      ask(
        act(
          "first-size",
          { think: "choose", on: ["overbet", "value-bet"] },
          "They check. How do you start?",
          [
            move(
              "check",
              "check",
              "wrong",
              "Three streets of ace money, and you'd skip the first.",
            ),
            move(
              "normal",
              "bet",
              "fine",
              "It gets called a bit more often. It also leaves most of their stack where it is.",
              0.66,
            ),
            move(
              "big",
              "bet",
              "best",
              "To them it's thirty dollars and they've got an ace. They've paid it before.",
              1.4,
            ),
          ],
          "$30 is one and a half times the pot, which sounds outrageous. Nobody at the table hears it that way. They hear thirty dollars.",
        ),
      ),
    ),
    step(
      "same-aces",
      "Who minds?",
      { spot: aceKing },
      text(
        "Go through what they called $10 with. **Aces**: calling, and hardly glancing at the number. **King-jack, ten-nine**: gone, for $10 or for $30. **Eights and small pairs**: these are the ones that care, and some of them leave.\n\nSo tripling the bet loses you a few eights. Here's what our practice rec does with it.",
      ),
      compare(
        ["First bet", "They call", "Average collected"],
        [
          ["$14", "42%", "$5.90"],
          ["$30", "35%", "$10.50"],
        ],
      ),
      sums(
        "And what's in the hands that care least",
        ["Aces you beat", "34 + 8 + 30", 72],
        ["Ace-eight, ace-three, sets", "12 + 6", 18],
      ),
      text(
        "Four aces you beat for every hand that beats you. The sets being there costs you something. It costs the small bet something too, because you weren't folding ace-king to one raise of $14 either.",
      ),
    ),
    step(
      "three-bets-fit",
      "The part people never work out",
      { spot: aceKing },
      text(
        "You want all $300 in with an ace like this one. There's $21 out there and three bets to do it in. If each bet is the same share of the pot, what share does it have to be?",
      ),
      compare(
        ["You both have", "Flop, turn, river", "Share of the pot"],
        [
          ["$120", "$13, $30, $67", "Under two thirds"],
          ["$200", "$18, $47, $125", "About 85%"],
          ["$300", "$22, $66, $202", "The whole pot"],
          ["$500", "$28, $100, $362", "1.3 times"],
        ],
        "A $10 raise and one caller.",
      ),
      text(
        "Look at the $300 row. With **normal** bets, say $14, $30 and $60, you finish the hand with $186 still in front of you. To play for stacks at the depth we usually sit with, pot-sized is the ordinary size.\n\nAnd the first bet's the cheapest place to be big. An extra $16 on the flop makes the pot $32 bigger, and the next two bets are priced off that.",
      ),
      ask(
        choice(
          "where-to-be-big",
          { think: "predict", on: ["geometric"] },
          "You bet $14, get called, and decide on the turn that you want it all in after all. There's $49 in the middle and $276 behind. What's wrong?",
          [
            best(
              "too-late",
              "Two bets now have to do the work of three",
              "You'd need about one and a quarter times the pot, twice. Each one is a bigger surprise than $30 was.",
            ),
            wrong(
              "weak",
              "You looked weak, so they won't believe you",
              "They'll believe you as much as they ever do. The trouble is arithmetic.",
            ),
            wrong(
              "nothing",
              "Nothing, just bet big from here",
              "You can. You'll be asking for $60 and then $215, to somebody who thought this was a $14 hand.",
            ),
          ],
          "You don't get the flop back. $30, $80 and $180 adds up to $290, and no single one of those is shocking when it arrives.",
        ),
      ),
    ),
    step(
      "raise-test",
      "The raise test",
      { spot: aceKingRaised },
      text(
        "A big first bet has one new cost: sometimes they raise, and the pot's already serious. So before you bet, finish this: **if they make it $95, I…**\n\nThey raise sets straight away. They've just made it $95.",
      ),
      ask(
        act(
          "raised",
          { think: "choose", on: ["overbet", "bluff-catcher"] },
          "$65 to call, $146 in the middle. You know what they raise.",
          [
            move(
              "fold",
              "fold",
              "best",
              "They call with aces and raise with sets. This is a raise.",
            ),
            move(
              "call",
              "call",
              "fine",
              "You need 31%, and if they ever do it with ace-eight you've got outs. It gets worse on the turn.",
            ),
            move("jam", "allin", "wrong", "Every ace you beat has already told you it calls."),
          ],
          "You lost $30 and found out for certain. A hand that can say “then I fold” or “then I'm delighted” is happy to start big. The ones in between aren't.",
        ),
      ),
      ask(
        sort(
          "who-starts",
          { think: "goal", on: ["overbet"] },
          "You bet $30 and they raise. Which hands have an easy answer, and which would hate it?",
          { easy: "Easy answer", hates: "Hates it" },
          [
            item("set", "A set", "easy", undefined, "Delighted."),
            item("nothing", "Five-four, nothing much", "easy", undefined, "Gone, and it cost $30."),
            item(
              "weak-ace",
              "Ace-six",
              "hates",
              undefined,
              "Too good to throw away, too bad to go on with. Bet it smaller.",
            ),
            item(
              "big-draw",
              "Queen-jack with a flush draw",
              "hates",
              undefined,
              "You'd have to fold nine or more good cards, or pay a lot to keep them.",
            ),
          ],
          "“I can fold it easily” makes a hand allowed to start big. It isn't a reason to. The reason has to be who pays, or who leaves.",
        ),
      ),
    ),
    step(
      "bluffs",
      "What about with nothing?",
      { spot: fiveFour },
      text(
        "Some strong players say that if you bet your good aces this way, you should bet some rubbish this way too. Look at the bill for [5c 4c] against our practice rec.",
      ),
      compare(
        ["First bet", "Has to work", "They fold"],
        [
          ["$10", "32%", "48%"],
          ["$30", "59%", "57%"],
        ],
      ),
      text(
        "Three times the money buys nine more folds in a hundred. The king-highs were leaving anyway. So if it's one stab and give up, stab small.\n\nThe case for the big bluff is about later: bet $30, $80 and $180, and aces have to fold by the end. That can work against somebody who lets an ace go. It's a disaster against this one, who paid all three with ace-four.\n\nSo that's what the argument comes down to. It isn't about the flop. Write down what people do with a middling ace on the **river**, facing real money. Ten of those and you'll know which side is right about your table. Until then, big is for hands that want a call.",
      ),
      trap(
        "Copying your own big bet",
        "It worked with ace-king because aces don't fold. That's the same reason it doesn't work with five-four. If you find yourself saying “it'll look strong”, check whether these are people who fold to strong.",
      ),
    ),
    steps(
      whatIf(
        "ace-run",
        "Ace-king, first bet",
        {
          table: { spot: aceKing },
          question: act(
            "start",
            { think: "choose", on: ["overbet"] },
            "$21 in the middle, $290 behind, and they pay with any ace.",
            [
              move("normal", "bet", "fine", "Money, but not all of it.", 0.66),
              move("big", "bet", "best", "Same callers, twice the pot.", 1.4),
              move("check", "check", "wrong", "Nobody here bets for you."),
            ],
            "Aces don't look at the number.",
          ),
        },
        [
          twist(
            "short",
            "depth",
            "You both sat down with $120. There's $110 behind.",
            { spot: short },
            act(
              "run-short",
              { think: "choose", on: ["geometric", "overbet"] },
              "$21, they check.",
              [
                move("check", "check", "wrong", "Still three streets of value."),
                move(
                  "normal",
                  "bet",
                  "best",
                  "$14, about $30, and the rest. It all goes in by itself.",
                  0.66,
                ),
                move(
                  "big",
                  "bet",
                  "fine",
                  "The aces pay this as well. You lose a few eights for no reason.",
                  1.4,
                ),
              ],
              "Three ordinary bets reach $110. Nothing's stranded, so you can keep the eights in too.",
            ),
            "They still don't mind the price. What went away is the need: at this depth the money gets there on its own.",
          ),
          twist(
            "nit",
            "player",
            "$300 again. It's a nit, who folded ace-ten on a turn tonight and showed it.",
            { spot: nit },
            act(
              "run-nit",
              { think: "choose", on: ["value-target"] },
              "$21, they check.",
              [
                move(
                  "check",
                  "check",
                  "fine",
                  "Two bets are about what you'll get, and they can be the turn and the river.",
                ),
                move(
                  "normal",
                  "bet",
                  "best",
                  "They'll pay one or two bets with an ace. Make them bets they'll pay.",
                  0.6,
                ),
                move(
                  "big",
                  "bet",
                  "wrong",
                  "You're building a pot with someone who only comes along when you're beaten.",
                  1.4,
                ),
              ],
              "The plan needed a person who pays three times. This one pays once and gets worried.",
            ),
            "The board and your hand are perfect for it. The customer isn't. Stacks go in with people who call, not with boards that look right.",
          ),
          twist(
            "wet",
            "board",
            "Back to the first person. The flop's [Ac Td 9d] now.",
            { spot: wet },
            act(
              "run-wet",
              { think: "choose", on: ["wet", "overbet"] },
              "$21, they check.",
              [
                move("check", "check", "wrong", "Every draw in the deck would like a free card."),
                move("normal", "bet", "fine", "Good. The draws and the aces both pay.", 0.75),
                move(
                  "big",
                  "bet",
                  "best",
                  "Draws pay this today and won't pay on the river. So do the aces.",
                  1.2,
                ),
              ],
              "Same big bet, for a different reason. Here it's partly the draws, and they only pay while there's a card to come. They raise their big hands, so a call still tells you something.",
            ),
            "On the quiet board you bet big because the river needed it. On this one you bet big because the river might be ruined. Your plan for later is much shakier, so be ready to slow down.",
          ),
          twist(
            "nothing",
            "cards",
            "[Ac 8d 3s] again, same person. You've got [5c 4c].",
            { spot: fiveFour },
            act(
              "run-nothing",
              { think: "choose", on: ["bluff", "break-even"] },
              "$21, they check.",
              [
                move("check", "check", "fine", "A free look at a deuce. No harm in it."),
                move(
                  "small",
                  "bet",
                  "best",
                  "$10 needs to work a third of the time and works about half.",
                  0.48,
                ),
                move(
                  "big",
                  "bet",
                  "wrong",
                  "$30 needs 59% and gets 57%. And there's no second bluff at somebody who pays with ace-four.",
                  1.4,
                ),
              ],
              "The hands that leave, leave for $10.",
            ),
            "Nothing about them changed. With ace-king you were talking to their aces, with five-four you're talking to everything else, and those two groups hear different numbers.",
          ),
        ],
        "Big first when the payers don't mind, the stacks need it, and you know what you'll do about a raise.",
      ),
    ),
  ],
  takeaways: [
    "Work out what share gets all the money in. At $300 it's the whole pot, three times.",
    "Thirty dollars is thirty dollars. Aces don't hear “one and a half times the pot”.",
    "Before you start big: if they raise, I… A set and a nothing-hand can answer. Ace-six can't.",
    "One stab with nothing? Make it small.",
  ],
  drills: [
    drill(
      "leftover",
      undefined,
      { level: 1 },
      number(
        "stranded",
        { think: "predict", on: ["geometric"] },
        "$300 each. You raised to $10, one caller, and you bet $14, $30 and $60 with the best hand. All called. How much is still in front of you?",
        [186, 6, "$"],
        "300 − 10 − 14 − 30 − 60. Three bets called, a lovely hand, and most of your stack never left home.",
      ),
    ),
    drill(
      "deuces-deep",
      { spot: eights },
      tags(2, "flop", "in", "station", { depth: "deep" }),
      act(
        "deuces-first",
        { think: "choose", on: ["overbet", "geometric"] },
        "$500 each. A set of deuces on [Kc 7s 2c], $21 in the middle, and somebody who doesn't fold kings.",
        [
          move("small", "bet", "wrong", "$500 behind and you've asked for seven dollars.", 0.33),
          move(
            "normal",
            "bet",
            "fine",
            "Fine. You'll need two enormous bets later to finish the job.",
            0.75,
          ),
          move(
            "big",
            "bet",
            "best",
            "At this depth three equal bets are 1.3 times the pot. Start there.",
            1.4,
          ),
        ],
        "The deeper you are, the bigger the first bet has to be. It's the one they find easiest to say yes to.",
      ),
    ),
    drill(
      "finish-it",
      { spot: aceKingAll },
      tags(2, "river", "in", "rec"),
      act(
        "ace-king-turn",
        { think: "choose", on: ["value-bet", "geometric"], at: { street: "turn", acts: 1 } },
        "They called $30. The [9h]. $81 in the middle, $260 behind.",
        [
          move("check", "check", "wrong", "You built this pot in order to bet it."),
          move("half", "bet", "fine", "Aces pay. It leaves $220 to go into $161.", 0.5),
          move(
            "pot",
            "bet",
            "best",
            "It leaves $180 behind a pot of about $240, which is an easy river.",
            1,
          ),
        ],
        "The size you want now is the one that makes the river bet look ordinary.",
      ),
      act(
        "ace-king-river",
        { think: "choose", on: ["value-bet"] },
        "They called again. The [5c]. $241 in the middle, $180 behind.",
        [
          move("check", "check", "wrong", "They paid a shove with ace-four tonight."),
          move("half", "bet", "fine", "It'll be called. So will the rest.", 0.4),
          move(
            "jam",
            "allin",
            "best",
            "Three quarters of the pot. By now it's not even a big bet.",
          ),
        ],
        "$180 into $241. If you'd started with $14 it would have been about $245 into $110, and even this person would look twice.",
      ),
    ),
    drill(
      "queen-jack-hates-it",
      { spot: queens },
      tags(3, "flop", "in", "rec"),
      act(
        "queen-jack-size",
        { think: "choose", on: ["overbet", "nut-draw"] },
        "Queen-jack of clubs, a flush draw, on [Ac 8c 3d]. They check-raise good aces and two pair. $21.",
        [
          move("check", "check", "fine", "A free card for a hand that would hate to be raised."),
          move(
            "small",
            "bet",
            "best",
            "Folds the king-highs, keeps the price down, and a raise doesn't ruin you.",
            0.4,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "When they make it $95 you're folding nine good cards or paying $65 to see one.",
            1.4,
          ),
        ],
        "It looks like the best bluffing hand in the world. It's the one with the most to lose when they raise.",
      ),
    ),
    drill(
      "price-vs-callers",
      undefined,
      { level: 2 },
      number(
        "how-many-more",
        { think: "predict", on: ["ev", "elastic"] },
        "You'd be called 60% of the time for $12. At $30, how often do you need to be called to collect the same, if it's always worse hands calling?",
        [24, 2, "%"],
        "0.6 × 12 = 7.2, and 7.2 ÷ 30 is 24%. A big bet can lose more than half its callers and still come out level. That's why it's worth asking who really minds.",
      ),
    ),
    drill(
      "ace-six",
      { spot: vary(aceKing, { id: "hard-spots.ace-six-first-size", cards: "Ah 6h" }) },
      tags(2, "flop", "in", "rec"),
      act(
        "ace-six-size",
        { think: "choose", on: ["thin-value", "overbet"] },
        "Same flop, same person, but you've got ace-six. They call with any ace and any eight.",
        [
          move("check", "check", "fine", "Two bets is about right, and they can be later ones."),
          move(
            "normal",
            "bet",
            "best",
            "Worse aces and eights pay. It isn't a hand to play for $300 with.",
            0.6,
          ),
          move("big", "bet", "wrong", "Ace-nine and up want this pot more than you do.", 1.4),
        ],
        "They'd pay. The trouble is which aces. You beat ace-five, ace-four and ace-deuce and you lose to the rest, so make a pot that size.",
      ),
    ),
    drill(
      "big-for-what",
      undefined,
      { level: 2 },
      sort(
        "reason-or-excuse",
        { think: "goal", on: ["overbet"] },
        "Why did you bet $30 into $21? Reason, or excuse?",
        { reason: "Reason", excuse: "Excuse" },
        [
          item("aces-pay", "Any ace pays it, and I beat most aces", "reason"),
          item("stack", "I want $300 in and I've got three bets", "reason"),
          item(
            "scary",
            "It looks scary, and I've got nothing",
            "excuse",
            undefined,
            "Who's scared? The ones who fold to $10.",
          ),
          item(
            "range",
            "I'd do it with my best hands, so I should do it with some bad ones",
            ["reason", "excuse"],
            undefined,
            "Against a reg who's comparing, it's a reason. On most Fridays nobody's comparing.",
          ),
          item(
            "protect",
            "To protect my hand on ace-eight-three",
            "excuse",
            undefined,
            "From what? Hardly anything can catch you there.",
          ),
        ],
        "A size needs a person at the other end of it.",
      ),
    ),
    drill(
      "the-raise",
      { spot: aceKingRaised },
      tags(2, "flop", "in", "rec"),
      choice(
        "after-raise-grade",
        { think: "goal", on: ["ev", "overbet"] },
        "You fold, and later they tell you it was a set of threes. Was $30 too much?",
        [
          best(
            "no",
            "No. 72 aces I beat were paying it, and six sets weren't",
            "One set isn't an argument about size.",
          ),
          wrong(
            "yes",
            "Yes, $14 would have lost less",
            "By $16, this once. It would have won less every other time.",
          ),
          wrong(
            "check",
            "I should've checked and kept it small",
            "Then the aces keep their money, and the set still gets some of yours.",
          ),
        ],
        "Bigger bets lose more when you're beaten. They have to. What you're buying is all the times you aren't.",
      ),
    ),
  ],
};

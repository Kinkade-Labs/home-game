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
  key,
  move,
  number,
  sort,
  step,
  steps,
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
        "Pays three streets with any ace, all in if it comes to that. Small pairs call $20 on a flop and fold to $30. Raises sets and nothing else.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 8d 3s", acts: "BB check" },
  },
};
const short = vary(aceKing, { id: "hard-spots.ace-king-first-big-short", stack: 120 });
const deep = vary(aceKing, { id: "hard-spots.ace-king-first-big-deep", stack: 500 });
const fiveFour = vary(aceKing, { id: "hard-spots.five-four-first-big", cards: "5c 4c" });
const nit = vary(aceKing, {
  id: "hard-spots.ace-king-first-big-nit",
  villains: { BB: { type: "nit", notes: "Folded ace-ten on the turn tonight and showed it." } },
});
const aceKingAll = vary(aceKing, {
  id: "hard-spots.ace-king-three-pot-bets",
  line: {
    flop: { cards: "Ac 8d 3s", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 60, BB call" },
    river: { card: "5c", acts: "BB check" },
  },
});
const aceKingRaised = vary(aceKing, {
  id: "hard-spots.ace-king-first-big-raised",
  line: { flop: { cards: "Ac 8d 3s", acts: "BB check, BTN bet 20, BB raise 75" } },
});
const deuces: Spot = {
  id: "hard-spots.deuces-deep-dry",
  stack: 500,
  hero: "BTN",
  cards: "2h 2d",
  villains: {
    BB: {
      type: "station",
      notes: "Has never folded a king on a flop. Folds small pairs to $20 as fast as to $30.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 7s 2c", acts: "BB check" },
  },
};
/** A draw that can't stand a raise, out of position. */
const nineEight: Spot = {
  id: "hard-spots.nine-eight-diamonds-first-bet",
  stack: 250,
  hero: "HJ",
  cards: "9d 8d",
  villains: {
    BTN: {
      type: "rec",
      notes: "Raises a good king on two-tone flops, to about three times the bet.",
    },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Kd 4d 2c", acts: "" },
  },
};

export const firstOverbet: Lesson = {
  id: "hard-spots.first-overbet",
  title: "The first bet of three",
  asks: "How big does the flop bet have to be if I want it all in by the river?",
  summary:
    "Big enough that the last bet isn't a shock. No bigger, if somebody would have paid the smaller one.",
  teaches: ["overbet", "geometric"],
  steps: [
    step(
      "which-first-bet",
      "Three ways to start",
      { spot: aceKing },
      text(
        "[Ah Kd] on [Ac 8d 3s], and a rec who's shown you what an ace is worth to them. $21 in the middle, $290 behind.\n\nYou know the usual flop bet here: ten, twelve, maybe fourteen dollars. You also know from **Size it for the next street** that you want room for the rest of it. So: $14, $20 or $30?",
      ),
      ask(
        act(
          "first-size",
          { think: "choose", on: ["overbet", "geometric"] },
          "They check. Look at what they do with an ace, and then at what they do with pocket sixes.",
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
              "wrong",
              "Everybody calls it. It also leaves you two streets to do three streets' work.",
              0.66,
            ),
            move(
              "pot",
              "bet",
              "best",
              "Three pot-size bets gets $290 in, and the eights and small pairs still come along.",
              1,
            ),
            move(
              "big",
              "bet",
              "fine",
              "Gets it all in too. It folds the eights and sixes to do it.",
              1.4,
            ),
            move("jam", "allin", "wrong", "$290 into $21. Even ace-four has a think."),
          ],
          "The rule about betting more than the pot is that you do it when their best hands are missing. Theirs aren't missing here. So you need another reason, and “it all has to go in” is the usual one. At this depth, pot-size already does that.",
        ),
      ),
    ),
    step(
      "what-share",
      "What the stack asks for",
      { spot: aceKing },
      text(
        "$21 out there and three bets to get the rest in. If each bet is the same share of the pot, what share does it have to be?",
      ),
      compare(
        ["You both started with", "Flop, turn, river", "Share of the pot"],
        [
          ["$120", "$13, $30, $67", "Under two thirds"],
          ["$200", "$18, $47, $125", "About 85%"],
          ["$300", "$22, $66, $202", "The whole pot"],
          ["$500", "$28, $100, $362", "1.3 times"],
        ],
        "A $10 raise and one caller. At the table you'd round them.",
      ),
      text(
        "Find your stack and you've got your first bet. With **normal** bets at $300, say $14, $30 and $60, you finish the hand with $186 still in front of you.",
      ),
      ask(
        choice(
          "too-late",
          { think: "predict", on: ["geometric"] },
          "You bet $14, get called, and decide on the turn that you want it all in after all. There's $49 in the middle and $276 behind. What's wrong?",
          [
            best(
              "arithmetic",
              "Two bets now have to do the work of three",
              "You'd need about one and a quarter times the pot, twice.",
            ),
            wrong(
              "weak",
              "You looked weak, so they won't believe you",
              "They'll believe you as much as they ever do. The trouble is arithmetic.",
            ),
            wrong(
              "nothing",
              "Nothing, just bet big from here",
              "You can. It's $60 and then $216, to somebody who thought this was a $14 hand.",
            ),
          ],
          "You don't get the flop back. An extra $6 there makes every later bet easier to say yes to.",
        ),
      ),
    ),
    step(
      "price-plans",
      "Price the whole plan",
      { spot: aceKing },
      text(
        "The first bet does two jobs. It builds the pot, and it decides who's still here. Bigger is better at the first one and worse at the second, so count them together.\n\nHere's what they called $10 with: 72 aces you beat, 18 hands that beat you (ace-eight, ace-three, sets), 57 eights and small pairs, and about 80 hands with nothing. Every ace calls every bet, sets raise at once and you fold, and three small pairs in four call $14 or $20, while none call $30.",
      ),
      compare(
        ["Your bets", "Worth, from here"],
        [
          ["$14, $30, $60", "$41"],
          ["$14, $50, $150", "$63"],
          ["$20, $60, $210", "$79"],
          ["$30, $80, $180", "$76"],
        ],
        "Counts the times an ace catches up.",
      ),
      text(
        "The big jump is from the first line to the third: $38 a hand, for sizing up. The choice between $20 and $30 is worth three dollars. All $30 buys you is a slightly smaller river bet, and it pays for it with the sixes.",
      ),
      ask(
        number(
          "aces-to-swing",
          { think: "predict", on: ["geometric", "elastic"] },
          "Over the whole range, the eights and small pairs make the $20 plan $650 better. Now suppose some aces would pay a $180 river and fold to $210. Each of those costs you about $130. How many of the 72 aces would it take to make $30 the better start?",
          [5, 1, "combos"],
          "$650 ÷ $130 is five. Five aces in 72 is nothing. So if you think the last $30 matters to anybody, start with $30. If the sixes always fold anyway, start with $30. Against this person the sixes pay $20 and the aces pay a shove, so I start with $20.",
        ),
      ),
      key(
        "Two questions for the first bet",
        "Does the rest of the money fit after it? Then: who leaves at this price that would have paid the smaller one?",
      ),
    ),
    step(
      "raise-test",
      "If they raise",
      { spot: aceKingRaised },
      text(
        "A big first bet has one new cost: sometimes they raise, and the pot's already serious. So before you bet, finish this: **if they make it $75, I…**\n\nThey've just made it $75. This is somebody who calls with ace-queen, calls with two pair, and raises a set.",
      ),
      ask(
        act(
          "raised",
          { think: "choose", on: ["overbet", "bluff-catcher"] },
          "$55 to call, $116 in the middle.",
          [
            move(
              "fold",
              "fold",
              "best",
              "You win about 2% against sets. There's nothing to draw to.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "You need 32%. Even if ace-eight and ace-three raised as well you'd have 15%.",
            ),
            move("jam", "allin", "wrong", "Every ace you beat has already told you it calls."),
          ],
          "You lost $20 and got a clear answer. That's cheaper than it feels.",
        ),
      ),
      ask(
        number(
          "good-aces-raising",
          { think: "read", on: ["bluff-catcher", "combo"] },
          "Say it's six sets, plus some ace-queen, ace-jack or ace-ten that got excited. You win 86% against those. How many of those 24 combos have to raise before you've got your 32%?",
          [4, 1, "combos"],
          "Three gets you to 30%, four to 36%. That's just to see this street, and there are two more bets coming, so I'd want eight. One in three good aces raising. If you've seen this person do that, don't fold.",
        ),
      ),
    ),
    step(
      "bluffs",
      "Now with nothing",
      { spot: fiveFour },
      text(
        "Same flop, same person, [5c 4c]. Who do you want to leave? Aces won't. The 90 empty hands go for any price. In the middle are 51 eights and small pairs, and you know their number: they call $20 and fold to $30.\n\nWith ace-king you wanted them in. With five-four you want them out.",
      ),
      compare(
        ["First bet", "Has to work", "They fold", "Worth"],
        [
          ["Check", "", "", "$6 to $9"],
          ["$10", "32%", "34%", "$6 to $12"],
          ["$30", "59%", "53%", "$5 to $14"],
        ],
        "The low number is if you give up after it. The high one is if a deuce or two clubs also gets you paid, $60 after the small bet and $100 after the big one.",
      ),
      text(
        "On folds alone $30 fails: it needs 59% and gets 53%. But five-four isn't nothing. A deuce makes a straight, and clubs can come twice. Count those and all three choices land within a few dollars of each other.\n\nSo don't take a stand here. I bet small because it risks the least when I'm wrong about the sixes. Good players who like $30 are counting on aces folding by the river, and this person's don't.",
      ),
      trap(
        "Copying your own big bet",
        "It worked with ace-king because of who called. If you're doing it with five-four, it has to be because of who folds. Those are different people in the same range, and they hear different numbers.",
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
            { think: "choose", on: ["overbet", "geometric"] },
            "$21 in the middle, $290 behind. They pay with any ace, and sixes pay $20 and fold to $30.",
            [
              move(
                "normal",
                "bet",
                "wrong",
                "$16 a hand behind, even if you bet pot from the turn.",
                0.66,
              ),
              move("pot", "bet", "best", "Fits the stack, keeps the sixes.", 1),
              move("big", "bet", "fine", "Fits the stack, loses the sixes.", 1.4),
            ],
            "The smallest first bet that still gets everything in.",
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
              { think: "choose", on: ["geometric"] },
              "$21, they check.",
              [
                move(
                  "normal",
                  "bet",
                  "best",
                  "$14, about $30, and the rest. It all goes in by itself.",
                  0.66,
                ),
                move("pot", "bet", "fine", "Gets there early. A few sixes leave for no reason.", 1),
                move("big", "bet", "wrong", "Nothing needed it, and the pairs are gone.", 1.4),
              ],
              "Three ordinary bets reach $110. Nothing's stranded.",
            ),
            "They pay exactly as before. What went away is the need, so the bet shrank with the stack.",
          ),
          twist(
            "deep",
            "depth",
            "$500 each instead.",
            { spot: deep },
            act(
              "run-deep",
              { think: "choose", on: ["geometric", "overbet"] },
              "$21, they check. $490 behind.",
              [
                move(
                  "normal",
                  "bet",
                  "wrong",
                  "You'd be asking for twice the pot at the end, or stopping short.",
                  0.66,
                ),
                move(
                  "pot",
                  "bet",
                  "fine",
                  "$20, $60 and then $410 into $181. That river's a big ask, even here.",
                  1,
                ),
                move(
                  "big",
                  "bet",
                  "best",
                  "$30, $105, $355 into $291. Now the river's a bet that looks like a bet.",
                  1.4,
                ),
              ],
              "Here's the real case for betting more than the pot on a flop. It costs you the sixes and it buys $200.",
            ),
            "Same person and same cards. At $300 the bigger bet bought you nothing. At $500 the last bet needs it.",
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
              "The table of stacks and shares assumed somebody who pays three times. This one pays once and gets worried.",
            ),
            "The stack still says $20. The customer says otherwise, and the customer decides. Money goes in with people who call.",
          ),
          twist(
            "nothing",
            "cards",
            "Back to the first person. You've got [5c 4c].",
            { spot: fiveFour },
            act(
              "run-nothing",
              { think: "choose", on: ["bluff", "break-even"] },
              "$21, they check.",
              [
                move("check", "check", "fine", "A free look at a deuce. About as good as betting."),
                move(
                  "small",
                  "bet",
                  "best",
                  "$10 has to work a third of the time, and does.",
                  0.48,
                ),
                move(
                  "big",
                  "bet",
                  "fine",
                  "Folds the sixes. Only do it with a plan for a deuce.",
                  1.4,
                ),
              ],
              "It's close three ways, so take the one that costs least when you've misread them.",
            ),
            "Nothing about them changed. The sixes went from customers to targets because your cards did.",
          ),
        ],
        "Stack first, then who leaves. The size you want at $300 isn't the one you want at $120 or $500.",
      ),
    ),
  ],
  takeaways: [
    "Three pot-size bets is $300. Two thirds is about $120. More than the pot is for deeper than that.",
    "Of the bets that get it all in, take the one that loses the fewest callers.",
    "Before you start big: if they raise, I… Know it before the chips go out.",
    "The same middling pairs are customers when you've got it and targets when you haven't.",
  ],
  drills: [
    drill(
      "by-depth",
      undefined,
      { level: 2 },
      sort(
        "stack-to-size",
        { think: "predict", on: ["geometric", "spr"] },
        "$10 raise, one caller, $21 in the middle. You want the lot in by the river with three bets of the same share. Which first bet fits each stack?",
        { less: "About two thirds or less", pot: "About the pot", more: "More than the pot" },
        [
          item("eighty", "$80 each", "less", undefined, "$70 behind. Half-pot bets get there."),
          item("one-twenty", "$120 each", "less"),
          item("three", "$300 each", "pot", undefined, "$22, $66, $202."),
          item("two-seventy", "$270 each", "pot"),
          item("five", "$500 each", "more", undefined, "$28, $100, $362."),
          item("six", "$600 each", "more"),
        ],
        "A pot-size bet that's called triples the pot. $21 becomes $63, then $189, then $567. Half of that last one is yours, so three pots is about $280 each.",
      ),
    ),
    drill(
      "deuces-deep",
      { spot: deuces },
      tags(2, "flop", "in", "station", { depth: "deep" }),
      act(
        "deuces-first",
        { think: "choose", on: ["overbet", "geometric"] },
        "$500 each. A set of deuces on [Kc 7s 2c], $21 in the middle.",
        [
          move("small", "bet", "wrong", "$490 behind and you've asked for seven dollars.", 0.33),
          move("pot", "bet", "fine", "Fine. It leaves $410 for the river, into a pot of $181.", 1),
          move(
            "big",
            "bet",
            "best",
            "Kings pay either way, and small pairs fold either way. So nobody's lost by going bigger.",
            1.4,
          ),
        ],
        "This one passes both questions. The stack asks for 1.3 times the pot, and nobody leaves at $30 who'd have paid $20.",
      ),
    ),
    drill(
      "finish-it",
      { spot: aceKingAll },
      tags(2, "river", "in", "rec"),
      act(
        "ace-king-turn",
        { think: "choose", on: ["value-bet", "geometric"], at: { street: "turn", acts: 1 } },
        "They called $20. The [9h]. $61 in the middle, $270 behind.",
        [
          move("check", "check", "wrong", "You built this pot in order to bet it."),
          move("half", "bet", "wrong", "Aces pay. It leaves $240 to go into $121.", 0.5),
          move(
            "pot",
            "bet",
            "best",
            "It leaves $210 behind a pot of $181, which is a shove an ace pays.",
            1,
          ),
        ],
        "The size you want now is the one that makes the river bet look ordinary.",
      ),
      act(
        "ace-king-river",
        { think: "choose", on: ["value-bet"] },
        "They called again. The [5c]. $181 in the middle, $210 behind.",
        [
          move("check", "check", "wrong", "They've come this far with ace-four before."),
          move("half", "bet", "fine", "It'll be called. So will the rest.", 0.5),
          move("jam", "allin", "best", "A bit over one pot. Same as the last two."),
        ],
        "Sets raised the flop, so what beats you is ace-eight, ace-three, ace-five and nine-eight. They've got about twice as many aces that don't.",
      ),
    ),
    drill(
      "draw-hates-it",
      { spot: nineEight },
      tags(3, "flop", "out", "rec"),
      number(
        "raise-price-draw",
        { think: "predict", on: ["pot-odds", "nut-draw"] },
        "Nine-eight of diamonds, first to act, $27 in the middle. Say you open for $40 and they make it $120. What would you need to win to call $80 more?",
        [30, 2, "%"],
        "80 ÷ (27 + 40 + 120 + 80) is 30%. A flush comes on the next card about one time in five.",
      ),
      act(
        "nine-eight-size",
        { think: "choose", on: ["overbet", "semi-bluff"] },
        "This rec raises a good king on two-tone flops, to about three times the bet.",
        [
          move("check", "check", "fine", "A cheap card for a hand that would hate to be raised."),
          move(
            "small",
            "bet",
            "best",
            "$11. They fold their ace-highs, and a raise to $35 costs you $24 more with $200 behind to win.",
            0.4,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "When they raise, you either throw away nine good cards or pay $80 to see one.",
            1.4,
          ),
        ],
        "It looks like a fine bluffing hand, and it is one. It has a lot to lose when they raise, so make the raise small enough to call.",
      ),
    ),
    drill(
      "price-vs-callers",
      undefined,
      { level: 2 },
      number(
        "how-many-more",
        { think: "predict", on: ["ev", "elastic"] },
        "You'd be called 60% of the time for $12. At $30, how often do you need to be called to collect the same, if only worse hands call and nobody raises?",
        [24, 2, "%"],
        "0.6 × 12 = 7.2, and 7.2 ÷ 30 is 24%. A big bet can lose more than half its callers and still come out level. But count the callers you beat: chips from hands that beat you go the other way.",
      ),
    ),
    drill(
      "ace-six",
      { spot: vary(aceKing, { id: "hard-spots.ace-six-first-size", cards: "Ah 6h" }) },
      tags(2, "flop", "in", "rec"),
      act(
        "ace-six-size",
        { think: "choose", on: ["thin-value", "overbet"] },
        "Same flop, same person, but you've got ace-six.",
        [
          move("check", "check", "fine", "Two bets is about right, and they can be later ones."),
          move(
            "normal",
            "bet",
            "best",
            "Eights, small pairs and little aces pay. It isn't a hand to play for $300 with.",
            0.6,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "It folds the eights and sixes, which were most of your customers.",
            1.4,
          ),
        ],
        "Folding this to a raise is easy: they raise sets. The hard part is choosing the bet. You beat ace-five, ace-four and ace-deuce and lose to the other aces, so the money has to come from pairs of eights.",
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
          item("stack", "We've got $500 each and I want it in", "reason"),
          item("pairs-gone", "Their small pairs fold to any bet, and aces pay any bet", "reason"),
          item(
            "scary",
            "It looks scary, and I've got nothing",
            "excuse",
            undefined,
            "Who's scared? Name the hand that calls $10 and folds to $30.",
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
        "You fold, and later they tell you it was a set of threes. Was $20 too much?",
        [
          best(
            "no",
            "No. 72 aces I beat were paying it, and six sets weren't",
            "One set isn't an argument about size.",
          ),
          wrong(
            "yes",
            "Yes, $14 would have lost less",
            "By $6, this once. Over the whole range it makes $16 a hand less.",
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

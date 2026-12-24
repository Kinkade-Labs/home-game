import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  act,
  ask,
  best,
  choice,
  compare,
  drill,
  fine,
  item,
  key,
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
  whatIfDrill,
  wrong,
} from "./kit";

/** Seven-six makes a straight on the turn, everybody checks, and you're first on the river. */
const straight: Spot = {
  id: "hard-spots.seven-six-first-on-river",
  stack: 300,
  hero: "BB",
  cards: "7s 6s",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Pays about $30 on a river with any pair, and not much more. Never bets one pair: checks it and hopes.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kc 8s 5d", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, CO check" },
    river: { card: "2c", acts: "" },
  },
};
const straightStranger = vary(straight, {
  id: "hard-spots.seven-six-stranger",
  villains: { CO: { type: "unknown" } },
});
const straightFolder = vary(straight, {
  id: "hard-spots.seven-six-bets-then-folds",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Bets king-queen or king-jack on the river whenever you check. Raise, and it's in the muck. Checks a miss.",
    },
  },
});
const straightPayer = vary(straight, {
  id: "hard-spots.seven-six-bets-then-pays",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Bets a good king on the river when you check, and checks a miss. Hates folding that king to an ordinary raise. Playing for a stack is different.",
    },
  },
});
const straightPayerBets = vary(straightPayer, {
  id: "hard-spots.seven-six-bets-then-pays-raise",
  line: { river: { card: "2c", acts: "BB check, CO bet 30" } },
});
const kingJack = vary(straight, { id: "hard-spots.king-jack-first-on-river", cards: "Kh Jh" });

const trips: Spot = {
  id: "hard-spots.nine-eight-trips-first",
  hero: "BB",
  cards: "9d 8d",
  villains: {
    CO: {
      type: "rec",
      notes:
        "When the river pairs their king or ace they bet it, about $30. You've never seen what they do about a raise.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9s 5c 2h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, CO check" },
    river: { card: "Kd", acts: "" },
  },
};
const queenTen: Spot = {
  id: "hard-spots.queen-ten-against-stabs",
  stack: 250,
  hero: "BB",
  cards: "Qd Tc",
  villains: {
    CO: {
      type: "maniac",
      notes:
        "When it's checked to them twice they can't leave it alone: about $40, more often than not, with whatever missed.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 8h 4c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "3d", acts: "BB check, CO check" },
    river: { card: "6s", acts: "" },
  },
};
const queenTenBet = vary(queenTen, {
  id: "hard-spots.queen-ten-stabbed",
  line: { river: { card: "6s", acts: "BB check, CO bet 40" } },
});
const fives: Spot = {
  id: "hard-spots.fives-whole-hand",
  stack: 250,
  hero: "BB",
  cards: "5h 5c",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets a good pair twice, then checks the river and hopes. Called $130 with king-jack on a flush board tonight.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kd 9s 5s", acts: "BB check, HJ bet 15, BB raise 50, HJ call" },
    turn: { card: "2h", acts: "BB bet 60, HJ call" },
    river: { card: "Ts", acts: "" },
  },
};
const fivesFolder = vary(fives, {
  id: "hard-spots.fives-against-a-folder",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Lets a good king go when the flush comes in. Doesn't bluff rivers: they bet the hand that got there.",
    },
  },
});
const fivesJammed = vary(fivesFolder, {
  id: "hard-spots.fives-folder-jams",
  line: { river: { card: "Ts", acts: "BB check, HJ allin" } },
});

export const threeLists: Lesson = {
  id: "hard-spots.three-lists",
  title: "Will a king pay me twice?",
  asks: "I've got the nuts and I'm first. They'd bet a king if I check. Is that enough to check?",
  summary:
    "A check-raise needs two things from them: a bet, and then a call. Count how many calls it takes.",
  teaches: ["inducing"],
  steps: [
    step(
      "straight",
      "You've got it. Now what?",
      { spot: straight },
      text(
        "You called $10 in the big blind with [7s 6s] and $12 on the flop. The [9h] made you a straight, you checked, and the cutoff checked behind. The river's a deuce and nothing beats you.\n\nYou know the first half of this from {inducing}: a bet collects from hands that call, a check collects from hands that bet. This lesson is about the hands that do both, and whether they do the second bit.",
      ),
      ask(
        act(
          "first-go",
          { think: "choose", on: ["inducing", "value-bet"] },
          "$45 in the middle, $278 behind. Read what you know about them first.",
          [
            move(
              "check",
              "check",
              "wrong",
              "Only two pair bets for you here, and they've got four combos of it.",
            ),
            move("bet", "bet", "best", "About $30 is the number they pay with any pair.", 0.66),
            move(
              "big",
              "bet",
              "wrong",
              "Tens and jacks leave at this price, and so do the kings. You'd be asking four combos of two pair.",
              2,
            ),
            move(
              "jam",
              "allin",
              "wrong",
              "$278 into $45. Two pair calls. Everybody else goes home.",
            ),
          ],
          "With this person the money has to come from your bet, and they've told you the size of it.",
        ),
      ),
    ),
    step(
      "lists",
      "Not one list. Four",
      { spot: straight },
      text(
        "Forget this particular person for a minute. Here's what a cutoff could still have on [Kc 8s 5d 9h 2c] after betting the flop and checking the turn. Sets and ace-king would have bet that turn, so they're out, and three other seven-sixes just split with you.\n\nSome hands will pay a bet. Some will make one. The group in the middle makes a bet and then has to decide about yours.",
      ),
      ask(
        sort(
          "sort-lists",
          { think: "predict", on: ["inducing", "value-target"] },
          "Put each group where an ordinary player would put it.",
          {
            pays: "Pays a lead, won't bet",
            maybe: "Bets, then has to think",
            both: "Bets, calls a raise",
            bets: "Only ever bluffs",
          },
          [
            item(
              "pairs",
              "Tens, jacks and queens",
              "pays",
              "TT-QQ",
              "They'd like to see your cards and they don't want to pay much for it.",
            ),
            item("nines", "Ace-nine, ace-eight", "pays", "A9s, A8s"),
            item("weak-kings", "King-ten", "pays", "KT", "Happy to call. Happier to turn it over."),
            item(
              "good-kings",
              "King-queen and king-jack",
              "maybe",
              "KQ, KJ",
              "They bet it to be called by worse. Your raise tells them it wasn't.",
            ),
            item(
              "two-pair",
              "Nine-eight, king-nine",
              "both",
              "98s, K9s",
              "Two pair. It isn't folding to one raise.",
            ),
            item(
              "misses",
              "Ace-jack, ace-ten, queen-jack and friends",
              "bets",
              "AJ, AT, QJs, QTs, JTs",
              "They fold to a lead. The only money they ever put in is a bluff.",
            ),
          ],
          "36 combos pay a bet and don't make one, 24 good kings bet and then think, 4 are two pair, 44 missed. The 24 kings are what this lesson's about, because “bets a king” and “bets a king and calls a raise” are different people.",
        ),
      ),
    ),
    step(
      "price-them",
      "Put dollars on it",
      { spot: straight },
      text(
        "A bet collects one small payment from a lot of people. A check and a raise collects a big one from a few. So how few is too few?\n\nSay a lead is $30. If you check and they bet $30, you raise to $100. You win the $45 whatever happens, so count only what's extra, and add it up over all 108 hands.",
      ),
      compare(
        ["Their hand", "You lead $30", "You check, then raise"],
        [
          ["Pays, won't bet (36)", "$30", "$0"],
          ["Good kings (24)", "$30", "$30, and $70 more if they call"],
          ["Two pair (4)", "$30", "$100"],
          ["Missed (44)", "$0", "$30, if they bluff"],
        ],
      ),
      sums(
        "Every king bets, and nobody bluffs",
        ["Lead $30", "(36 + 24 + 4) * 30", 1920, "$"],
        ["Check, and all 24 kings fold to the raise", "24 * 30 + 4 * 100", 1120, "$"],
        ["Check, and all 24 kings call the raise", "24 * 100 + 4 * 100", 2800, "$"],
      ),
      text(
        "Same person at the point where they bet. $800 worse than leading in one line and $880 better in the other. What they do about your raise is the whole question.",
      ),
      ask(
        number(
          "how-many-kings",
          { think: "predict", on: ["inducing", "combo"] },
          "Every king bets, no misses bluff. A check that gets no calls from the kings makes $1,120. Leading makes $1,920. Each king that calls the raise adds $70. How many of the 24 have to call before checking is better?",
          [12, 1, "combos"],
          "$800 ÷ $70 is 11.4, so 12 of the 24. Half. Seeing somebody bet king-queen on a river gives you half of what you need. The other half is what they do when it gets raised.",
        ),
      ),
    ),
    step(
      "misses-help",
      "Bluffs lower the bar",
      { spot: straightStranger },
      text(
        "If they also bet their misses, each one is worth $30 you'd never have got by leading. Then you can stand more kings folding.",
      ),
      compare(
        ["Misses that bluff, of 44", "Kings that must call, of 24"],
        [
          ["None", "12"],
          ["11", "7"],
          ["22", "2, to draw level"],
          ["27 or more", "None"],
        ],
        "Every king bets $30. You raise to $100.",
      ),
      ask(
        choice(
          "what-you-need",
          { think: "read", on: ["inducing", "read"] },
          "You're thinking of checking this straight to a stranger. You're allowed to have watched one hand of theirs. Which do you want?",
          [
            best(
              "bet-call",
              "They bet king-jack on a river, got raised, and called",
              "One hand that shows you both halves.",
            ),
            fine(
              "bet-top-pair",
              "They bet king-jack on a river and nobody raised",
              "Half of it. You still don't know what the raise gets.",
            ),
            fine(
              "bluff",
              "They bluffed a river with ace-high",
              "Useful: they'd need to do it with most of their misses, though, if the kings fold.",
            ),
            wrong(
              "called",
              "They called a $60 river bet with third pair",
              "That's somebody to lead into.",
            ),
          ],
          "You'll hardly ever know both halves. Work out which one is missing and how many combos you're guessing about.",
        ),
      ),
      key(
        "Two questions, not one",
        "Will they bet it? Will they call when I raise it? A check with a monster needs a yes to both, or a lot of bluffs.",
      ),
    ),
    step(
      "raise-size",
      "They bet. How much now?",
      { spot: straightPayerBets },
      text(
        "This one does both. They bet a good king when you check, and they don't like letting it go. For their whole stack, they find a way. Say two kings in three pay a raise to $100 and none of them pays a shove.",
      ),
      ask(
        act(
          "raise-how-much",
          { think: "choose", on: ["check-raise", "value-target"] },
          "$30 to call, $75 in the middle, $278 behind.",
          [
            move("call", "call", "wrong", "You waited for the bet and then forgot to raise it."),
            move(
              "small",
              "raise",
              "wrong",
              "Every king calls, for $30 more each. Two thirds of them at $70 is better.",
              0.29,
            ),
            move("raise", "raise", "best", "A price that king usually says yes to.", 0.67),
            move(
              "jam",
              "allin",
              "fine",
              "Two pair calls it. If even two of the 24 kings do as well, this is the best button on the screen.",
            ),
          ],
          "Raising to $100 gets $70 from 16 kings and 4 two pairs: $1,400. All in gets $248 from the two pairs: $992. Two kings in 24 closes that gap, so it's closer than it feels. If you think this one gets stubborn when it's for everything, shove. I'd make it $100, because it doesn't need me to be right about that.",
        ),
      ),
      trap(
        "“They bet, so the check worked”",
        "The check worked if they call. If they bet $30 and fold, you've made $30 from that king, and you'd have had it by leading. Meanwhile the tens and jacks paid you nothing.",
      ),
    ),
    steps(
      whatIf(
        "straight-run",
        "Seven-six, first to act",
        {
          table: { spot: straight },
          question: act(
            "start",
            { think: "choose", on: ["inducing"] },
            "The one who pays with any pair and only bets two pair. $45 in the middle.",
            [
              move("check", "check", "wrong", "Four combos bet. That's all."),
              move("bet", "bet", "best", "64 combos pay $30.", 0.66),
            ],
            "$1,920 across the range by leading, $400 by checking.",
          ),
        },
        [
          twist(
            "bets-and-folds",
            "player",
            "Now it's a reg who bets a good king whenever you check, and drops it as soon as you raise. Checks the misses.",
            { spot: straightFolder },
            act(
              "folder-move",
              { think: "choose", on: ["inducing", "check-raise"] },
              "$45, you're first.",
              [
                move(
                  "check",
                  "check",
                  "wrong",
                  "You'll get your $30 from the kings. The pairs were going to pay it too, and now they don't.",
                ),
                move(
                  "bet",
                  "bet",
                  "best",
                  "The kings pay you once either way. Collect from everyone.",
                  0.66,
                ),
              ],
              "$1,120 against $1,920. You know they'll bet and leading's still right.",
            ),
            "Their betting habit changed completely and your play didn't. The second half was missing.",
          ),
          twist(
            "bets-and-pays",
            "player",
            "Another reg, with the same habit of betting good kings. This one can't stand folding them. Say two in three call your raise.",
            { spot: straightPayer },
            act(
              "payer-move",
              { think: "choose", on: ["inducing", "check-raise"] },
              "$45, you're first.",
              [
                move(
                  "check",
                  "check",
                  "best",
                  "16 of 24 kings paying twice clears the 12 you need.",
                ),
                move(
                  "bet",
                  "bet",
                  "fine",
                  "Loses a little to checking. If it's really one king in three that calls, it's right.",
                  0.66,
                ),
              ],
              "$720 for the bets, $1,120 when 16 of them call, $400 from two pair. $2,240 against $1,920, or about $3 a hand. It isn't a fortune. It's the right side of a line you can count.",
            ),
            "The hands are the same and so is the first bet. Four extra calls moved you from leading to waiting.",
          ),
          twist(
            "king-jack",
            "cards",
            "Back to the quiet one who pays with any pair. You've got [Kh Jh] instead of the straight.",
            { spot: kingJack },
            act(
              "king-jack-move",
              { think: "choose", on: ["value-bet", "thin-value"] },
              "$45. Top pair, first to act.",
              [
                move(
                  "check",
                  "check",
                  "wrong",
                  "They won't bet worse. You'd win the $45 and stop there.",
                ),
                move("bet", "bet", "best", "29 worse hands pay $30, 12 better ones do.", 0.66),
                move(
                  "big",
                  "bet",
                  "wrong",
                  "Pocket tens aren't paying $90. King-queen will look at it.",
                  2,
                ),
              ],
              "Tens, jacks, queens, king-ten, ace-nine and ace-eight are 29 combos. King-queen and two pair are 12, and six other king-jacks split it. If they raise, throw it away: their rivers are two pair or better.",
            ),
            "Same $30, and now a raise ends the hand instead of making your night.",
          ),
        ],
        "“They bet when I check” is where the count starts. It ends with how many of those bets call.",
      ),
    ),
  ],
  takeaways: [
    "A check-raise needs a bet and then a call. Have you seen both?",
    "Lead $30 or check and raise to $100: on this board, half the good kings had to pay twice.",
    "Every miss they bluff lowers that number.",
    "When they've bet, raise to a price that hand would pay.",
  ],
  drills: [
    drill(
      "trips-king",
      { spot: trips },
      tags(3, "river", "out", "rec"),
      sort(
        "trips-lists",
        { think: "predict", on: ["inducing"] },
        "You turned trips and it checked through. What does each group do now the [Kd] is out there?",
        {
          pays: "Pays a lead, won't bet",
          bets: "Bets $30, may call a raise",
          beat: "Has you beaten",
        },
        [
          item(
            "kings",
            "Ace-king down to king-ten",
            "bets",
            "AK, KQ, KJ, KT",
            "Brand-new top pair.",
          ),
          item(
            "pockets",
            "Tens, jacks, queens",
            "pays",
            "TT-QQ",
            "The king took the fun out of it.",
          ),
          item(
            "boats",
            "Fives and deuces",
            "beat",
            "55, 22",
            "A full house. Most of these bet the turn, so say three of the six are left.",
          ),
        ],
        "48 kings, 18 pocket pairs, and a few full houses you'd rather not raise.",
      ),
      number(
        "trips-kings-needed",
        { think: "predict", on: ["inducing", "combo"] },
        "Lead $30: 66 hands pay and three full houses raise you, for $1,890. Check: 48 kings bet $30, and you lose your $100 raise to the three full houses. That's $1,140 before any king calls. At $70 a call, how many of the 48 do you need?",
        [11, 1, "combos"],
        "$750 ÷ $70 is 10.7. Eleven of 48, fewer than one in four. You needed half of them with the straight.",
      ),
      act(
        "trips-move",
        { think: "choose", on: ["check-raise", "inducing"] },
        "$45 in the middle, you're first. You don't know what they do when somebody raises them here.",
        [
          move(
            "check",
            "check",
            "best",
            "You need one king in four to call. Plenty of people can't fold a top pair they've had for ten seconds.",
          ),
          move(
            "bet",
            "bet",
            "fine",
            "Good money, and right against somebody who folds nearly every king to a raise.",
            0.66,
          ),
        ],
        "The river card put 48 combos on the betting list. When that list is long and the paying list is short, a few calls are enough, so you can check without a file on them. If they raise you back, it's a full house.",
      ),
    ),
    drill(
      "break-even-stabs",
      undefined,
      { level: 2 },
      number(
        "stab-count",
        { think: "predict", on: ["inducing", "combo"] },
        "You have the nuts, first to act. Lead $30 and 40 combos call. Check, and none of those bet, but they've got 50 combos of missed draws that might bet $40 and then fold to your raise. How many of the 50 have to bet before checking is as good?",
        [30, 2, "combos"],
        "40 calls of $30 is $1,200, and that's 30 bluffs of $40. So 30 of the 50: six missed draws in ten. Most people at our table don't bluff that often. Without hands that bet and then call, lead.",
      ),
    ),
    drill(
      "two-raises",
      undefined,
      { level: 3 },
      number(
        "shove-calls",
        { think: "predict", on: ["check-raise", "value-target"] },
        "You checked the nuts and they bet $40. A raise to $120 gets called half the time. All in is $240. How often does the shove have to be called to earn the same extra money?",
        [20, 2, "%"],
        "Half of the $80 extra is $40. The shove asks for $200 extra, and $40 ÷ $200 is 20%. People who fold the shove “every time” usually mean four times in five.",
      ),
    ),
    drill(
      "top-pair-maniac",
      { spot: queenTen },
      tags(3, "river", "out", "maniac"),
      choice(
        "queen-ten-count",
        { think: "predict", on: ["inducing", "bluff-catcher"] },
        "If you lead $25, 34 worse hands call: eights, nines, tens, jacks and queen-nine. About 8 better queens would have checked that turn, and they call too. If you check, 45 missed hands can bet $40. Roughly how many of the 45 have to bet for the check to win?",
        [
          best(
            "twenty-five",
            "About 25",
            "$650 from leading, $320 lost to the better queens, at $40 each.",
          ),
          wrong("ten", "About 10", "That's $400, and the better queens take $320 of it back."),
          wrong("all", "All of them", "You'd need that if a lead made $1,800. It makes $650."),
        ],
        "Leading: 34 × $25 less 8 × $25 is $650. Checking has to cover that and the $320 you pay the better queens, so $970 ÷ $40 is a shade over 24.",
      ),
      act(
        "queen-ten-move",
        { think: "choose", on: ["inducing", "bluff-catcher"] },
        "More often than not, this one has a go at it. $51 in the middle, you're first.",
        [
          move(
            "check",
            "check",
            "best",
            "If they go for it six times in ten that's 27, and you needed 25.",
          ),
          move(
            "bet",
            "bet",
            "fine",
            "Eights and worse queens pay. It's a few dollars behind.",
            0.5,
          ),
        ],
        "It's close, and it's close because of the better queens. A maniac just gets you over the line. With somebody who has a go half the time you'd lead.",
      ),
    ),
    drill(
      "queen-ten-raise",
      { spot: queenTenBet },
      tags(2, "river", "out", "maniac"),
      act(
        "queen-ten-after",
        { think: "choose", on: ["check-raise", "bluff-catcher"] },
        "You checked and they bet $40.",
        [
          move("fold", "fold", "wrong", "This is what you checked for."),
          move(
            "call",
            "call",
            "best",
            "You beat every miss, and they've paid all they're going to.",
          ),
          move(
            "raise",
            "raise",
            "wrong",
            "The straight could raise because kings call it. Who calls this one? Better queens.",
            0.7,
          ),
        ],
        "Same check as the straight, different second half. You wanted the bet. You don't want a second one.",
      ),
    ),
    drill(
      "they-folded",
      undefined,
      { level: 1 },
      choice(
        "raise-got-folds",
        { think: "goal", on: ["check-raise", "inducing"] },
        "You checked a full house on the river, they bet $40, you raised to $130 and they folded king-queen, top pair, face up. They'd have called $30 from you. How did the check do?",
        [
          best(
            "level",
            "About level: $40 against $30, from that hand",
            "The check cost you elsewhere, from the pairs that only call.",
          ),
          wrong(
            "great",
            "It won: they put money in and folded a good hand",
            "You had a full house. You wanted that good hand to stay.",
          ),
          wrong(
            "bad",
            "It failed: you should have led",
            "Not from this one. It gave you $10 more.",
          ),
        ],
        "Write down the fold. One more like it and this person goes in the “bets, then folds” file, and next time you lead.",
      ),
    ),
    drill(
      "fives-out-loud",
      { spot: fives },
      tags(3, "river", "out", "rec"),
      act(
        "fives-turn",
        { think: "choose", on: ["value-bet"], at: { street: "turn", acts: 0 } },
        "You check-raised bottom set to $50 and they called. The [2h] changes nothing. $121 in the middle, $190 behind.",
        [
          move(
            "check",
            "check",
            "wrong",
            "They've met a raise. Next time they'd like to see a free card.",
          ),
          move("bet", "bet", "best", "Your raise ended their betting. They'll still call.", 0.5),
        ],
        "A flop ago that king was a hand that bets and calls. Your raise turned it into a hand that only calls.",
      ),
      number(
        "fives-river-count",
        { think: "predict", on: ["value-target", "combo"] },
        "The [Ts] brings the flush. $241 in the middle, $130 behind. Twelve flushes and three sets of nines beat you and they all call. They've got 47 hands with a king in them, and you beat all of them. How many have to pay your $130 for the shove to beat checking and giving up?",
        [16, 1, "combos"],
        "Fifteen better hands cost you $130 each, so the sixteenth worse one puts you ahead. One king in three.",
      ),
      act(
        "fives-river",
        { think: "choose", on: ["inducing", "value-bet"] },
        "They paid $130 with king-jack on a flush board tonight.",
        [
          move(
            "check",
            "check",
            "wrong",
            "They check good pairs behind. You save $130 against 15 hands and lose it from more than 16.",
          ),
          move(
            "small",
            "bet",
            "fine",
            "More kings pay $60, for less than half the money each.",
            0.25,
          ),
          move("jam", "allin", "best", "You need one king in three, and you've seen the call."),
        ],
        "Checking and folding is a real plan too. It just earns nothing, and this beats it.",
      ),
    ),
    whatIfDrill(
      "fives-river-run",
      { level: 3, players: ["rec"], street: "river", position: "out", pot: "single" },
      whatIf(
        "fives-run",
        "Bottom set, third spade",
        {
          table: { spot: fives },
          question: act(
            "fives-start",
            { think: "choose", on: ["value-target"] },
            "$241 in the middle, $130 behind. You need 16 of their 47 worse hands to pay.",
            [
              move("check", "check", "wrong", "They won't bet a king for you."),
              move("jam", "allin", "best", "This one has shown you the call."),
            ],
            "One in three, from somebody who paid with king-jack.",
          ),
        },
        [
          twist(
            "folds-kings",
            "player",
            "Same cards. This one hates a flush card: good kings go in the muck when it comes. And they don't bluff rivers.",
            { spot: fivesFolder },
            act(
              "folder-river",
              { think: "choose", on: ["value-target", "showdown-value"] },
              "$241 in the middle, you're first.",
              [
                move("check", "check", "best", "You won't find 16 kings here."),
                move("jam", "allin", "wrong", "The 15 that beat you call and the kings don't."),
              ],
              "You still win the $241 whenever it checks through.",
            ),
            "Your set beats exactly the same hands. What changed is how many of them pay.",
          ),
          twist(
            "they-jam",
            "action",
            "You check and they shove the last $130.",
            { spot: fivesJammed },
            act(
              "folder-jams",
              { think: "choose", on: ["bluff-catcher", "pot-odds"] },
              "$130 to call, $371 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "It needs one bluff in every four, and you've never seen one.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "26% sounds like nothing. The kings check here, so there's nothing in this bet you beat.",
                ),
              ],
              "$130 ÷ $501 is 26%. Against 15 real hands you'd want at least six that you beat. Folding a set hurts less than paying to be shown a flush.",
            ),
            "The check wasn't a promise to call. You learned something and you're allowed to use it.",
            { from: "last" },
          ),
        ],
        "Shove when the worse hands pay. Check when they don't, and let a real bet be a real bet.",
      ),
    ),
  ],
};

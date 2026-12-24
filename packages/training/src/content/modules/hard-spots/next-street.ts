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
  say,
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

const TWO_AND_OUT =
  "Twenty minutes ago: bet the flop, bet the turn, checked the river, turned over queen-high.";

/** Second pair facing the second bet, from somebody you saw quit on the river. */
const nineEight: Spot = {
  id: "hard-spots.nine-eight-second-bet",
  stack: 300,
  hero: "BB",
  cards: "9h 8h",
  villains: { CO: { type: "rec", notes: TWO_AND_OUT } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Tc 9s 4d", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 30" },
  },
};
const nineEightRiver = vary(nineEight, {
  id: "hard-spots.nine-eight-third-bet",
  line: {
    turn: { card: "2h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "3c", acts: "BB check, CO bet 70" },
  },
});
const fours = vary(nineEight, { id: "hard-spots.fours-second-bet", cards: "4h 4c" });
const kingTurn = vary(nineEight, {
  id: "hard-spots.nine-eight-king-turn",
  line: { turn: { card: "Kh", acts: "BB check, CO bet 30" } },
});
const threeBarrels = vary(nineEight, {
  id: "hard-spots.nine-eight-three-barreller",
  villains: {
    CO: {
      type: "maniac",
      notes:
        "Twenty minutes ago: bet the flop, bet the turn, bet the river, got called, turned over queen-high.",
    },
  },
});

const ONE_AND_OUT =
  "Showed ace-king on nine-high tonight: bet the flop small, then checked the turn and the river.";
const oneAndDone: Spot = {
  id: "hard-spots.eight-seven-one-and-done",
  stack: 300,
  hero: "BB",
  cards: "8c 7c",
  villains: { HJ: { type: "rec", notes: ONE_AND_OUT } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Qs 8d 3h", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "5d", acts: "BB check, HJ check" },
    river: { card: "2c", acts: "" },
  },
};
const oneAndDoneBets = vary(oneAndDone, {
  id: "hard-spots.eight-seven-one-and-done-bets",
  line: { turn: { card: "5d", acts: "BB check, HJ bet 30" }, river: null },
});
const trapNobody: Spot = {
  id: "hard-spots.two-pair-quitter",
  stack: 250,
  hero: "BB",
  cards: "Jh Tc",
  villains: { BTN: { type: "rec", notes: TWO_AND_OUT } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 7d 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Td", acts: "BB check, BTN bet 30" },
  },
};
const stationCaller: Spot = {
  id: "hard-spots.kings-turn-folder",
  stack: 250,
  hero: "BTN",
  cards: "Kc Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Called the flop and folded the turn twice tonight. Showed second pair both times.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9d 4s", acts: "BB check" },
  },
};
const airFlop = vary(stationCaller, {
  id: "hard-spots.queen-ten-turn-folder",
  cards: "Qh Th",
  line: {
    flop: { cards: "Kh 9d 4s", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
});
const whole: Spot = {
  id: "hard-spots.nine-eight-king-queen-board",
  stack: 300,
  hero: "BB",
  cards: "9c 8c",
  villains: { HJ: { type: "rec", notes: TWO_AND_OUT } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ks Qd 9h", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "3s", acts: "BB check, HJ bet 30, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

export const nextStreet: Lesson = {
  id: "hard-spots.next-street",
  title: "One showdown, two streets",
  asks: "I saw how they played one hand. What does that change besides the river?",
  summary: "What somebody does on one street changes what the street before it is worth.",
  teaches: ["realize-equity", "showdown"],
  steps: [
    step(
      "the-second-bet",
      "Second pair, second bet",
      { spot: nineEight },
      text(
        "You call $12 with [9h 8h] on [Tc 9s 4d]. The [2h] is nothing and the cutoff bets $30. From most people that second bet is a hand, and you'd fold.\n\nBut twenty minutes ago you watched this person bet a flop, bet a turn, check the river and turn over queen-high.",
      ),
      ask(
        act(
          "call-turn",
          { think: "choose", on: ["showdown", "bluff-catcher"] },
          "$30 to call, $75 in the middle.",
          [
            move(
              "fold",
              "fold",
              "fine",
              "Right against nearly everybody else, and one hand is thin evidence.",
            ),
            move(
              "call",
              "call",
              "best",
              "They fire twice with nothing, and then they stop. Both halves of that help you.",
            ),
            move("raise", "raise", "wrong", "The queen-jacks fold, and they were paying you.", 0.8),
          ],
          "A call here isn't only about the turn. You're also asking what the river's going to cost.",
        ),
      ),
    ),
    step(
      "first-half",
      "The half everyone notices",
      { spot: nineEight },
      text(
        "They bluff turns. So put the missed hands back in: king-queen, king-jack, queen-jack, 48 combos on top of the 66 good ones.",
      ),
      sums(
        "What second pair is worth here",
        ["What you need", "30 / (75 + 30)", 29, "%"],
        ["Good hands: bigger pairs, good tens, sets", "24 + 36 + 6", 66],
        ["Missed big cards that fire again", "16 + 16 + 16", 48],
        ["The share that's missed", "48 / (66 + 48)", 42, "%"],
      ),
      text(
        "Without those 48, your nine wins about 10% of the time and it's an easy fold. With them it's 38%, and you need 29%. If only one of the three groups fires twice, you're back under. So the call leans on one hand you saw, for $30. That's about the right amount to lean on it.",
      ),
    ),
    step(
      "second-half",
      "The half that pays",
      { spot: nineEightRiver },
      text(
        "Here's what gets missed. They also **quit**. The river check with queen-high was information too, and it's better information than the bluff.\n\nBeing good 38% of the time isn't worth much if the river costs another $70 and they fire it with everything. You'd be folding winners or paying to find out. Against somebody who gives up, you just look: a check nearly always means you've won, and a bet means you haven't.\n\nThe river's the [3c] and they bet $70.",
      ),
      ask(
        act(
          "fold-river",
          { think: "choose", on: ["showdown", "bluff-catcher"] },
          "$70 to call, $175 in the middle.",
          [
            move(
              "fold",
              "fold",
              "best",
              "Their nothing stopped here last time. This is the other pile.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "You called the turn because they bluff turns. You haven't seen a river.",
            ),
          ],
          "Call the turn, fold the river, and don't feel silly. It was one read, and it said both things.",
        ),
      ),
      key(
        "Read the quit as well as the bluff",
        "Somebody who fires twice and stops: call more turns, fold more rivers. The river tells you the truth for nothing, so the turn call gets the full value of your hand.",
      ),
    ),
    step(
      "same-showdown-set",
      "Same showdown, big hand",
      { spot: fours },
      text(
        "Now give yourself [4h 4c]. A set. Your notes say this person bets with nothing, and the usual advice is to let a bettor bet.\n\nPlay it forward. The missed hands put in $30 and then they're finished. Call, and the river goes check, check. So what are you waiting for?",
      ),
      ask(
        act(
          "fours-raise",
          { think: "choose", on: ["check-raise", "inducing"] },
          "$30 to call, $75 in the middle, with a set.",
          [
            move("fold", "fold", "wrong", "It's a set."),
            move(
              "call",
              "call",
              "fine",
              "You keep the misses in for a river bet that isn't coming. The good hands may bet again, which is why it's not a disaster.",
            ),
            move(
              "raise",
              "raise",
              "best",
              "The misses have paid all they're going to. Tens and overpairs pay a raise now.",
              0.75,
            ),
          ],
          "With 48 hands that are done and 66 that aren't folding yet, the raise costs you nothing from the first lot and gets a bigger pot from the second.",
        ),
      ),
      compare(
        ["You saw", "Medium hand", "Big hand"],
        [
          ["Two bets, then quits", "Call the turn, fold the river", "Raise the turn"],
          [
            "Three bets with nothing",
            "Call the turn **and** the river",
            "Just call. Let them finish",
          ],
          [
            "One bet, then quits",
            "Call the flop, fold the turn",
            "Raise the flop, or lead the turn",
          ],
        ],
        "One hand each. Nudge the cheap decisions first.",
      ),
    ),
    step(
      "one-and-done",
      "Shift it a street",
      { spot: oneAndDone, at: { street: "turn", acts: 0 } },
      text(
        "Another player, another showdown: a small flop bet with ace-king, then check, check. That one's finished after a single bet.\n\nYou called this flop with [8c 7c], second pair. What changes now? Do it in both directions before you tap.",
      ),
      ask(
        say(
          "say-both",
          { think: "predict", on: ["showdown", "line"] },
          "They bet one street with nothing and then quit. What does that do to your flop calls, and what does it do when they bet the turn?",
          [
            "Flop: call a bit wider, because plenty of that bet is nothing.",
            "Turn: a second bet is a real hand, so let the medium stuff go.",
            "If they check the turn, they've usually given up. Bet for value or take it.",
            "With a big hand, don't wait for a second bet that isn't coming.",
          ],
          "I can call that flop with any pair and some overcards. If they bet the turn, it's a hand, and my second pair's done. If they check, I start betting. And if I flop something big, I raise it now.",
          "It's the same shape as before, one street earlier. Wherever they stop bluffing, call the bet before that and believe the one after.",
        ),
      ),
      trap(
        "“They're a bluffer”",
        "It's the wrong size of note. Bluffs which street, and stops when? Somebody who quits on the river is the easiest person in the world to call on the turn, and one of the worst to call at the end.",
      ),
    ),
    steps(
      whatIf(
        "nine-eight-run",
        "Nine-eight, and what you saw",
        {
          table: { spot: nineEight },
          question: act(
            "start",
            { think: "choose", on: ["showdown"] },
            "Two bets and out, last time. $30 to call.",
            [
              move("fold", "fold", "fine", "Sensible if you don't trust one hand."),
              move("call", "call", "best", "38% against a 29% price, and the river's honest."),
            ],
            "The turn bet has air in it and the river bet won't.",
          ),
        },
        [
          twist(
            "river-bet",
            "action",
            "You called. The river's the [3c], you check, and they bet $70.",
            { spot: nineEightRiver },
            act(
              "run-river",
              { think: "choose", on: ["showdown"] },
              "$70 to call, $175 in the middle.",
              [
                move("fold", "fold", "best", "This is the bet they didn't make with queen-high."),
                move("call", "call", "wrong", "Same price as the turn, without the 48 hands."),
              ],
              "29% again. The price is identical and the pile you were calling for has gone.",
            ),
            "You've still got second pair and the board didn't change. The read said turns, and this is a river.",
            { next: true },
          ),
          twist(
            "king-lands",
            "board",
            "Back to the turn. It's the [Kh] instead of the deuce, and they bet the same $30.",
            { spot: kingTurn },
            act(
              "run-king",
              { think: "choose", on: ["showdown", "overcard"] },
              "[Tc 9s 4d Kh]. $30 to call, $75 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "King-queen and king-jack were the bluffs you were calling for. They've got top pair now.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "Only queen-jack is left from that pile, and it's drawing to a straight.",
                ),
              ],
              "You win about 8% now. The hands are the same ones you were hoping for. The king made them real.",
            ),
            "The person will still fire a second time with nothing. There just isn't much nothing left. A good read needs hands to be about.",
          ),
          twist(
            "never-stops",
            "player",
            "The deuce again, but it's somebody else. You watched this one bet all three streets, get called, and turn over queen-high.",
            { spot: threeBarrels },
            act(
              "run-three",
              { think: "choose", on: ["showdown", "bluff-catcher"] },
              "$30 to call.",
              [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "You'd be folding to a street they bluff, in order to avoid another street they bluff.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "Call, and settle now that you're calling a normal river bet too.",
                ),
              ],
              "The same call with a different bill. Against the quitter it costs $30. Against this one it's $30 and then about $70, so make up your mind about both.",
            ),
            "The turn play is the same. What changed is what comes after it: with one you're going to fold the river, with the other you're going to call it.",
          ),
          twist(
            "set",
            "cards",
            "Back to the quitter. You've got [4h 4c].",
            { spot: fours },
            act(
              "run-set",
              { think: "choose", on: ["check-raise"] },
              "$30 to call, with a set.",
              [
                move("fold", "fold", "wrong", "No."),
                move("call", "call", "fine", "It waits for bluffs that have finished bluffing."),
                move(
                  "raise",
                  "raise",
                  "best",
                  "Nobody's going to do it for you on the river.",
                  0.75,
                ),
              ],
              "Trapping works on people who carry on.",
            ),
            "It's the same half of the read that made the nine-eight call cheap. A person who stops saves you money when you're medium and costs you money when you're big.",
          ),
        ],
        "Look for where they stop. Before that, call. After that, believe. And don't trap past it.",
      ),
    ),
  ],
  takeaways: [
    "Watch where the bluff stops, not only that there was one.",
    "Quits on the river: call more turns, fold more rivers, raise your big hands on the turn.",
    "A read about turns doesn't pay for a river call.",
    "Before you use a read, check the hands it's about are still bluffs on this board.",
  ],
  drills: [
    drill(
      "where-it-stops",
      undefined,
      { level: 1 },
      sort(
        "stop-street",
        { think: "read", on: ["showdown", "line"] },
        "You saw each of these once. Which bet would you now believe?",
        { turn: "Their turn bet", river: "Their river bet", none: "Not even the river" },
        [
          item("flop-only", "Bet the flop with ace-king, checked twice", "turn"),
          item("two", "Bet flop and turn with a missed draw, checked the river", "river"),
          item("three", "Bet all three with jack-high", "none"),
          item(
            "delayed",
            "Checked the flop, bet the turn with nothing, checked the river",
            "river",
          ),
        ],
        "The first bet they didn't make with nothing is the first one worth believing.",
      ),
    ),
    drill(
      "one-and-done-turn-bet",
      { spot: oneAndDoneBets },
      tags(1, "turn", "out", "rec"),
      act(
        "eight-seven-turn",
        { think: "choose", on: ["showdown"] },
        "You called $10 with second pair. The last time you saw them with nothing, they bet once and quit. Now it's $30 into $41.",
        [
          move("fold", "fold", "best", "Their nothing had finished by now."),
          move(
            "call",
            "call",
            "wrong",
            "You called the flop because of all the air. It doesn't make this bet.",
          ),
          move("raise", "raise", "wrong", "Into the part that has a queen?", 0.7),
        ],
        "Wide on the flop, tight on the turn. That isn't changing your mind. It's one note, read to the end.",
      ),
    ),
    drill(
      "one-and-done-checked",
      { spot: oneAndDone },
      tags(2, "river", "out", "rec"),
      act(
        "eight-seven-river",
        { think: "choose", on: ["thin-value", "showdown"] },
        "They bet the flop and checked the turn. The river's the [2c]. $41 in the middle, you're first with second pair.",
        [
          move("check", "check", "fine", "You'll usually win the showdown. You'd just win $41."),
          move(
            "small",
            "bet",
            "best",
            "They've told you it isn't much. Ace-high and small pairs might look you up for this.",
            0.4,
          ),
          move("big", "bet", "wrong", "A queen that got shy calls. Ace-high doesn't.", 1.2),
        ],
        "When the bluffing's over, the pot stops growing unless you do it.",
      ),
    ),
    drill(
      "two-pair-now",
      { spot: trapNobody },
      tags(2, "turn", "out", "rec"),
      act(
        "jack-ten-raise",
        { think: "choose", on: ["check-raise", "inducing"] },
        "You turned two pair and they bet $30 into $45. You've seen them fire twice with nothing and check the river.",
        [
          move("fold", "fold", "wrong", "Top two pair."),
          move(
            "call",
            "call",
            "fine",
            "If they've got a jack they may bet again. If they've got nothing, you've had all of it.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "Their air stops after this. Jacks, overpairs and new diamond draws pay now.",
            0.75,
          ),
        ],
        "On a river, this person hands you a free showdown. You don't want one.",
      ),
    ),
    drill(
      "opposite-side",
      { spot: stationCaller },
      tags(2, "flop", "in", "rec"),
      choice(
        "caller-quits",
        { think: "predict", on: ["showdown", "line"] },
        "Turn it round. You've twice seen this person call a flop and fold the turn, showing second pair. You have king-jack on [Kh 9d 4s]. What does that do to your plan?",
        [
          best(
            "bigger-flop",
            "Bet more on the flop, because that's the street they pay",
            "Their second pair gives you one payment. Make it a decent one.",
          ),
          wrong(
            "three",
            "Nothing. Top pair is three bets",
            "Against people who call three. The nine that would pay is folding on the turn.",
          ),
          wrong(
            "check-flop",
            "Check the flop, so they get to the turn",
            "You'd skip the one street they pay on.",
          ),
        ],
        "It works for callers too. Find the street where they stop paying, and be paid before it.",
      ),
    ),
    drill(
      "queen-ten-barrel",
      { spot: airFlop },
      tags(2, "turn", "in", "rec"),
      act(
        "queen-ten-turn",
        { think: "choose", on: ["barrel", "showdown"] },
        "Same person, and you've got queen-ten. You bet $10, they called, and the [2c] comes. $41, they check.",
        [
          move(
            "check",
            "check",
            "wrong",
            "You bought a ticket for this street. They've folded second pair on it twice.",
          ),
          move(
            "small",
            "bet",
            "fine",
            "Might be enough. You've seen folds, not to what price.",
            0.4,
          ),
          move("bet", "bet", "best", "This is the bet they let go of a pair to.", 0.7),
        ],
        "The showdown that makes your king-jack earn less makes your queen-ten earn more. It's the same fact.",
      ),
    ),
    whatIfDrill(
      "third-pair-run",
      { level: 3, players: ["rec"], street: "turn", position: "out", pot: "single" },
      whatIf(
        "third-pair",
        "Third pair on king-queen",
        {
          table: { spot: whole, at: { street: "turn", acts: 2 } },
          question: act(
            "third-pair-start",
            { think: "choose", on: ["showdown"] },
            "[9c 8c] on [Ks Qd 9h 3s]. Two bets and out, last time. $30 to call, $75 in the middle.",
            [
              move(
                "fold",
                "fold",
                "best",
                "Look for the misses. Ace-jack, ace-ten, and that's about it. Every other big card hit something.",
              ),
              move(
                "call",
                "call",
                "fine",
                "It's near the line. They do have to have a bluff, though.",
              ),
              move("raise", "raise", "wrong", "Kings aren't folding for this.", 0.7),
            ],
            "On ten-high, 42% of this bet was big cards that missed. Here it's about a quarter, and your nine wins around 26% of the time against a price of 29%. Same person, same bet, less to catch.",
          ),
        },
        [
          twist(
            "ten-high-board",
            "board",
            "The flop was [6s 5d 9h] instead of [Ks Qd 9h].",
            {
              spot: vary(whole, {
                id: "hard-spots.nine-eight-low-board",
                line: { flop: { cards: "6s 5d 9h", acts: "BB check, HJ bet 12, BB call" } },
              }),
              at: { street: "turn", acts: 2 },
            },
            act(
              "third-pair-low",
              { think: "choose", on: ["showdown"] },
              "Top pair now. $30 to call.",
              [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "Ace-king, king-queen, queen-jack: all of them missed.",
                ),
                move("call", "call", "best", "Plenty of misses, and they stop after this one."),
                move(
                  "raise",
                  "raise",
                  "wrong",
                  "It chases off the misses, and overpairs aren't bothered.",
                  0.7,
                ),
              ],
              "Take the picture cards off the board and the read has hands to be about.",
            ),
            "Their habit is worth what the board gives it. The king and queen turned their misses into pairs. Without them you've got something to catch.",
          ),
        ],
        "First the habit, then the hands. Both have to be there.",
      ),
    ),
    drill(
      "river-check",
      { spot: whole },
      tags(2, "river", "out", "rec"),
      choice(
        "river-check-meaning",
        { think: "read", on: ["showdown", "line"] },
        "Say you called the turn anyway. The [2h] comes, you check, and suppose they check behind. What have you learned?",
        [
          best(
            "consistent",
            "It fits: no bet on the river means no big hand",
            "One more piece for the note, and probably the pot.",
          ),
          wrong(
            "trap",
            "They're probably trapping with a set",
            "On the last street, a check wins them nothing more.",
          ),
          wrong(
            "nothing",
            "Nothing until I see their cards",
            "You've seen an action in the exact spot you had a question about.",
          ),
        ],
        "And do look at the cards. If it's ace-jack, you've now seen the same thing twice, and you can lean on it for more than $30.",
      ),
    ),
  ],
};

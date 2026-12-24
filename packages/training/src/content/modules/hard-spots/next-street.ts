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
  no,
  pick,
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
  yes,
} from "./kit";

const TWO_AND_OUT =
  "Three times tonight: bet the flop, bet the turn, checked the river, turned over king-high or queen-high.";
const THREE_BARRELS =
  "Three times tonight: bet the flop, bet the turn, bet the river, got called, turned over king-high or queen-high.";

/** Second pair facing the second bet, from somebody you've seen quit on the river. */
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
const fours = vary(nineEight, {
  id: "hard-spots.fours-second-bet",
  cards: "4h 4c",
  villains: {
    CO: { notes: `${TWO_AND_OUT} Called a turn check-raise with king-ten last week.` },
  },
});
const kingTurn = vary(nineEight, {
  id: "hard-spots.nine-eight-king-turn",
  line: { turn: { card: "Kh", acts: "BB check, CO bet 30" } },
});
const threeBarrels = vary(nineEight, {
  id: "hard-spots.nine-eight-three-barreller",
  villains: { CO: { type: "maniac", notes: THREE_BARRELS } },
});
const threeBarrelsQueen = vary(threeBarrels, {
  id: "hard-spots.nine-eight-three-barreller-queen",
  line: {
    turn: { card: "2h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "Qc", acts: "BB check, CO bet 70" },
  },
});
const threeBarrelsSix = vary(threeBarrels, {
  id: "hard-spots.nine-eight-three-barreller-six",
  line: {
    turn: { card: "2h", acts: "BB check, CO bet 30, BB call" },
    river: { card: "6c", acts: "BB check, CO bet 70" },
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
const turnFolder: Spot = {
  id: "hard-spots.kings-turn-folder",
  stack: 250,
  hero: "BTN",
  cards: "Kc Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Called the flop and folded the turn three times tonight. Showed second pair twice.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9d 4s", acts: "BB check" },
  },
};
const airFlop = vary(turnFolder, {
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
    turn: { card: "3s", acts: "BB check, HJ bet 30" },
  },
};

export const nextStreet: Lesson = {
  id: "hard-spots.next-street",
  title: "One showdown, two streets",
  asks: "I know they bluff the turn. What does the river do to that call?",
  summary: "A turn call is a plan for the river too. Price the whole road, card by card.",
  teaches: ["realize-equity", "showdown"],
  steps: [
    step(
      "the-second-bet",
      "Second pair, second bet",
      { spot: nineEight },
      text(
        "You call $12 with [9h 8h] on [Tc 9s 4d]. The [2h] is nothing and the cutoff bets $30. From most people that second bet is a hand, and you'd fold.\n\nThree times tonight you've watched this person bet a flop, bet a turn, check the river and turn over a missed king or queen.",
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
              "wrong",
              "Right against nearly everybody else. You've got a note.",
            ),
            move(
              "call",
              "call",
              "best",
              "They fire twice with nothing, and then they stop. Both halves of that help you.",
            ),
            move("raise", "raise", "wrong", "The queen-jacks fold, and they were paying you.", 0.8),
          ],
          "**Then turn it round** showed you how one showdown changes a street. This one changes two, and the second one is where the money is.",
        ),
      ),
    ),
    step(
      "first-half",
      "The half everyone notices",
      { spot: nineEight },
      text(
        "They bluff turns. So put the missed hands back in: king-queen, king-jack, queen-jack, 48 combos on top of the 66 good ones. Those are the big pairs, ace-ten, king-ten, queen-ten and the sets.",
      ),
      sums(
        "What second pair is worth here",
        ["What you need", "30 / (75 + 30)", 29, "%"],
        ["The share that's missed", "48 / (66 + 48)", 42, "%"],
        [
          "What you win, if you saw the river for nothing",
          "(66 * 0.103 + 48 * 0.75) / 114",
          37.5,
          "%",
        ],
      ),
      text(
        "38% against 29% looks like a call. But that 38% is **if you get to turn your cards over**. There's another street, and somebody might charge you for it.",
      ),
    ),
    step(
      "second-half",
      "The half that pays",
      { spot: nineEight },
      text(
        "We ran every river card for two people who bet the same turn. One gives up on the river when they've missed. The other fires $70 with everything they had on the turn.",
      ),
      compare(
        ["On the river you…", "They quit", "They never stop"],
        [
          ["Fold to a bet, unless an 8 or 9 comes", "$13", "−$14"],
          ["Pay any bet", "—", "−$8"],
          ["Pay, except on a jack, queen or king", "—", "$9"],
        ],
        "What the $30 turn call is worth from here. Good hands bet $70 on every river.",
      ),
      text(
        "Same 38%, same $30. Against the quitter it's your best result and you never have to guess: a check nearly always means you've won. Against the one who keeps coming, the turn call **loses money** if you just “settle in and call them down”. It takes $30 and $70 to win $145, and that needs 41%.",
      ),
      ask(
        pick(
          "bad-rivers",
          { think: "predict", on: ["runout", "showdown"] },
          "The bluffs you're calling for are king-queen, king-jack and queen-jack. Against the one who fires every river, on which cards do you change your mind?",
          [
            yes("king", "[Ks]", "King-queen and king-jack have a pair, queen-jack has a straight."),
            yes("queen", "[Qc]", "Two of the three have a pair and the other has a straight."),
            yes("jack", "[Jd]", "Same again. You don't beat a single hand in their range."),
            no(
              "ace",
              "[Ac]",
              "It scares you. It didn't help one of their misses. You still win 44%.",
            ),
            no("six", "[6s]", "Nothing got there."),
          ],
          "On a jack, a queen or a king your second pair wins **0%** of the time. That's 12 cards. Fold those, pay the rest, and a losing call-down turns into a winning one.",
        ),
      ),
      key(
        "Decide the river on the turn",
        "Which rivers will I pay, and which will I fold? If you can't say, you don't know what the turn call is worth.",
      ),
    ),
    step(
      "the-quitter-bets",
      "And then the quitter bets",
      { spot: nineEightRiver },
      text(
        "Back to the first person. You called. The river's the [3c], you check, and they bet $70.",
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
              "Their nothing stopped here three times out of three. This is the other pile.",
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
      text(
        "How wrong can the read be? If only some of those 48 misses really fire the turn, the call shrinks. At 24 it makes $4. At 18 it breaks even. So one kind of missed hand, 16 combos, isn't enough. You want at least two of king-queen, king-jack and queen-jack in there, and three showdowns say you've got them.",
      ),
    ),
    step(
      "same-showdown-set",
      "Same showdown, big hand",
      { spot: fours },
      text(
        "Now give yourself [4h 4c]. A set. The usual advice is to let a bettor bet.\n\nPlay it forward. The missed hands put in $30 and then they're finished. So who's paying you next? 63 good hands: 24 overpairs, 36 good tens, three sets of tens.",
      ),
      compare(
        ["Your plan", "Worth, from here"],
        [
          ["Call, then get $70 on the river", "$100"],
          ["Raise to $110, only overpairs and sets call", "$102"],
          ["Raise to $110, a third of the tens call too", "$121"],
          ["Raise to $110, every ten calls", "$160"],
        ],
        "After a called raise you bet $100 on the river and the caller pays it.",
      ),
      ask(
        act(
          "fours-raise",
          { think: "choose", on: ["check-raise", "inducing"] },
          "$30 to call, $75 in the middle. They called a turn check-raise with king-ten last week.",
          [
            move("fold", "fold", "wrong", "It's a set."),
            move(
              "call",
              "call",
              "fine",
              "Worth $100. If they folded every ten to a raise, this would be level.",
            ),
            move(
              "raise",
              "raise",
              "best",
              "The overpairs alone pay for it. Every ten that calls is extra.",
              0.75,
            ),
            move("jam", "allin", "wrong", "Tens go. You've got room for two more bets, so use it."),
          ],
          "The misses cost you nothing: they'd finished anyway. That's the difference the quit makes. Against someone who fires the river with everything, calling is worth $123, because you'd be collecting another $70 from all 48.",
        ),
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
            "Two bets and out, three times tonight. $30 to call.",
            [
              move("fold", "fold", "wrong", "Worth nothing. The call's worth about $13."),
              move("call", "call", "best", "38% against a 29% price, and the river's honest."),
            ],
            "The turn bet has air in it and the river bet won't.",
          ),
        },
        [
          twist(
            "king-lands",
            "board",
            "The turn's the [Kh] instead of the deuce, and they bet the same $30.",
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
                  "King-queen and king-jack have top pair. Queen-jack has a straight.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "There isn't one bluff left in the pile you were calling for.",
                ),
              ],
              "You win about 8% now. The hands are the same ones you were hoping for. The king made all 48 of them real.",
            ),
            "The person will still fire a second time with nothing. There just isn't any nothing left. A good read needs hands to be about.",
          ),
          twist(
            "never-stops",
            "player",
            "The deuce again, but it's somebody else. Three times tonight you watched this one bet all three streets, get called, and turn over a missed king or queen.",
            { spot: threeBarrels },
            act(
              "run-three",
              { think: "choose", on: ["showdown", "bluff-catcher"] },
              "$30 to call.",
              [
                move(
                  "fold",
                  "fold",
                  "fine",
                  "You give up about $9, and you skip a river you'd hate.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "With a plan: pay about $70 on most rivers, fold on a jack, queen or king.",
                ),
              ],
              "The call is only good if the plan comes with it. “I'll call them down” is the version that loses $8.",
            ),
            "The turn button is the same. What's behind it is the opposite: with one you're folding the river, with the other you're paying it on 32 cards out of 44.",
          ),
          twist(
            "never-stops-queen",
            "action",
            "You called. The river's the [Qc], you check, and they bet $70.",
            { spot: threeBarrelsQueen },
            act(
              "run-three-queen",
              { think: "choose", on: ["runout", "bluff-catcher"] },
              "$70 to call, $175 in the middle. You've seen them bluff this street three times.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Bluffing isn't the question. What's the bluff? They all hit.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "“They never stop” is right. King-queen just isn't a bluff any more.",
                ),
              ],
              "King-queen and queen-jack have a pair of queens. King-jack has a straight. You beat nothing they bet the turn with, so your 29% price is buying 0%.",
            ),
            "The person's the same and your read is still true. It was a read about missed hands, and this card finished them.",
            { from: "last", next: true },
          ),
          twist(
            "set",
            "cards",
            "Back to the quitter's turn bet. You've got [4h 4c].",
            {
              spot: vary(nineEight, { id: "hard-spots.fours-second-bet-run", cards: "4h 4c" }),
            },
            act(
              "run-set",
              { think: "choose", on: ["check-raise"] },
              "$30 to call, with a set. Say you've no idea whether they call raises with a ten.",
              [
                move("fold", "fold", "wrong", "No."),
                move("call", "call", "fine", "About level if tens always fold to a raise."),
                move(
                  "raise",
                  "raise",
                  "best",
                  "Level at worst, and better with each ten that calls.",
                  0.75,
                ),
              ],
              "Trapping works on people who carry on.",
            ),
            "It's the same half of the read that made the nine-eight call cheap. A person who stops saves you money when you're medium and costs you money when you're big.",
          ),
        ],
        "Look for where they stop. Then go through the rivers and see where **you** stop.",
      ),
    ),
  ],
  takeaways: [
    "A turn call has a river attached. Know which cards you'll pay on before you put the $30 in.",
    "Quits on the river: call more turns, fold more rivers, raise your big hands on the turn.",
    "Never quits: call down, and fold the rivers that turn their misses into hands.",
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
      "six-river",
      { spot: threeBarrelsSix },
      tags(2, "river", "out", "maniac"),
      act(
        "nine-eight-six",
        { think: "choose", on: ["bluff-catcher", "runout"] },
        "The one who never stops. Your plan was to pay except on a jack, queen or king. The river's the [6c] and it's $70 into $105.",
        [
          move("fold", "fold", "wrong", "This is one of the 32 cards you said you'd pay on."),
          move("call", "call", "best", "You win about 42% on this card and need 29%."),
          move("raise", "allin", "wrong", "The misses fold, and the tens you lose to might not."),
        ],
        "It'll still lose more often than it wins. That's what a good call for 29% looks like.",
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
        "You turned two pair and they bet $30 into $45. You've seen them fire twice with nothing and check the river, three times.",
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
        "42 jacks and overpairs with a card to come, and the draws only pay before the river. On a river, this person hands you a free showdown. You don't want one.",
      ),
    ),
    drill(
      "opposite-side",
      { spot: turnFolder },
      tags(2, "flop", "in", "rec"),
      choice(
        "caller-quits",
        { think: "predict", on: ["showdown", "line"] },
        "Turn it round. You've three times seen this person call a flop and fold the turn, showing second pair twice. You have king-jack on [Kh 9d 4s]. What does that do to your plan?",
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
          table: { spot: whole },
          question: act(
            "third-pair-start",
            { think: "choose", on: ["showdown"] },
            "[9c 8c] on [Ks Qd 9h 3s]. Two bets and out, three times tonight. $30 to call, $75 in the middle.",
            [
              move(
                "fold",
                "fold",
                "best",
                "Look for the misses. Ace-jack and ace-ten, 32 combos. Every other big card hit something.",
              ),
              move("call", "call", "wrong", "They do have to have a bluff, though. 23%, for 29%."),
              move("raise", "raise", "wrong", "Kings aren't folding for this.", 0.7),
            ],
            "On ten-high, 42% of this bet was big cards that missed. Here it's 32 out of 145, about a fifth. Same person, same bet, less to catch.",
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
              "You win about two thirds of the time now. Take the picture cards off the board and the read has hands to be about.",
            ),
            "Their habit is worth what the board gives it. The king and queen turned their misses into pairs. Without them you've got something to catch.",
          ),
        ],
        "First the habit, then the hands. Both have to be there.",
      ),
    ),
  ],
};

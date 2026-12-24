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

const NOT_ACE_JACK =
  "Bets rivers small with one good pair, and now and then with a miss. Pays an ordinary raise. For a whole stack they fold one pair, unless it's ace-jack.";

/** Second pair against a third small bet. */
const nineEight: Spot = {
  id: "hard-spots.nine-eight-three-doors",
  stack: 300,
  hero: "BTN",
  cards: "9d 8d",
  villains: { CO: { type: "rec", notes: NOT_ACE_JACK } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Js 8s 3d", acts: "CO bet 12, BTN call" },
    turn: { card: "4c", acts: "CO bet 30, BTN call" },
    river: { card: "2h", acts: "CO bet 35" },
  },
};
const kingJack = vary(nineEight, { id: "hard-spots.king-jack-three-doors", cards: "Kd Jd" });
const bigBet = vary(nineEight, {
  id: "hard-spots.nine-eight-big-river",
  line: { river: { card: "2h", acts: "CO bet 110" } },
});
const shorter = vary(nineEight, { id: "hard-spots.nine-eight-three-doors-short", stack: 200 });
const payer = vary(nineEight, {
  id: "hard-spots.nine-eight-three-doors-payer",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets small on rivers with one good pair, and now and then with a missed draw. Called two shoves tonight with top pair.",
    },
  },
});

/** Your thin bet, and then their raise. */
const raised: Spot = {
  id: "hard-spots.nine-eight-thin-raised",
  stack: 300,
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    BB: { type: "rec", notes: "Calls rivers with little pairs. You haven't seen them raise one." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9c 6s 2d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Kd", acts: "BB check, BTN check" },
    river: { card: "4h", acts: "BB check, BTN bet 25, BB raise 85" },
  },
};
const thinRaiser = vary(raised, {
  id: "hard-spots.nine-eight-thin-raiser",
  villains: {
    BB: {
      type: "reg",
      notes: "Raises small river bets with plain top pair. Usually lets it go if somebody shoves.",
    },
  },
});
const raisedFours = vary(raised, { id: "hard-spots.fours-thin-raised", cards: "4c 4s" });

const aceQueen: Spot = {
  id: "hard-spots.ace-queen-high-river",
  stack: 300,
  hero: "BTN",
  cards: "Ah Qh",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Fires three times with missed straight draws. Opens queen-jack and jack-ten when they're suited, folds them when they aren't. Bets kings for value on rivers and doesn't fold them.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 9s 5h", acts: "CO bet 12, BTN call" },
    turn: { card: "2h", acts: "CO bet 30, BTN call" },
    river: { card: "7c", acts: "CO bet 40" },
  },
};
const aceQueenLoose = vary(aceQueen, {
  id: "hard-spots.ace-queen-high-loose-opener",
  villains: {
    CO: {
      notes:
        "Fires three times with missed straight draws. Has opened queen-jack and jack-ten offsuit from this seat tonight. Bets kings for value on rivers and doesn't fold them.",
    },
  },
});
const queenTen: Spot = {
  id: "hard-spots.queen-ten-lead-raised",
  stack: 300,
  hero: "BB",
  cards: "Qd Td",
  villains: {
    BTN: {
      type: "nit",
      notes: "Raised one river in three hours. Showed a set and apologised.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 7c 4h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Ac", acts: "BB check, BTN check" },
    river: { card: "9d", acts: "BB bet 25, BTN raise 90" },
  },
};
const aces: Spot = {
  id: "hard-spots.ace-five-whole-hand",
  stack: 300,
  hero: "BB",
  cards: "Ac 5c",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets a jack for a little on rivers, and sometimes two pair. Checks misses. Raise, and it's a coin flip whether the jack goes.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jd 6c 5h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Qs", acts: "BB check, CO check" },
    river: { card: "Th", acts: "BB check, CO bet 15" },
  },
};

export const raiseBar: Lesson = {
  id: "hard-spots.raise-bar",
  title: "Three doors, three prices",
  asks: "It's close between calling and folding. Could raising be better than both?",
  summary:
    "A raise has to beat the best other thing you could do. Count the folds it takes, hand by hand.",
  teaches: ["fold-equity", "showdown-value"],
  steps: [
    step(
      "third-small-bet",
      "The third small bet",
      { spot: nineEight },
      text(
        "You've called a rec down with [9d 8d] on [Js 8s 3d 4c 2h]. $12, $30, and now $35 into $107. You've got second pair and a feeling.\n\nYou know from **Raise, call or let go** that a thin bet can be raised. This is the part after that: how many of them have to fold, and does your own hand change the number?",
      ),
      ask(
        sort(
          "what-bets",
          { think: "read", on: ["thin-value", "combo"] },
          "What makes this $35 bet, and do you beat it?",
          { lose: "Beats you", win: "You beat it" },
          [
            item(
              "jacks",
              "Ace-jack, king-jack, queen-jack",
              "lose",
              "AJ, KJ, QJ",
              "Top pair, wanting a little money.",
            ),
            item("pockets", "Queens and tens", "lose", "QQ, TT"),
            item(
              "sets",
              "Sets that got shy",
              "lose",
              "88, 33",
              "They'd usually bet more. Leave a few in.",
            ),
            item(
              "missed",
              "Missed spades and straight draws",
              "win",
              "AsQs, AsTs, As9s, As7s, As6s, KsQs, KsTs, QTs, T9s",
            ),
          ],
          "14 hands you beat and 52 you don't. You'd win 21% of the time, and the price is 35 in 177, about 20%. So a call makes roughly two and a half dollars.",
        ),
      ),
    ),
    step(
      "price-the-raise",
      "Count the third door",
      { spot: nineEight },
      text(
        "There are three doors here and you only get to use one. So a raise isn't competing with folding. It's competing with whichever of the other two is better.\n\nSay you shove $248. There's $142 to win. Folding is worth zero and calling's worth $2.50, so the shove has to beat $2.50.",
      ),
      sums(
        "Shove $248 into $142",
        ["It has to work", "(248 + 2.5) / (248 + 142)", 64, "%"],
        ["Folds you need, out of 66 combos", "0.642 * 66", 42.4],
      ),
      ask(
        number(
          "pairs-that-go",
          { think: "predict", on: ["fold-equity", "combo"] },
          "Call it 43 whole hands. The 14 misses fold for nothing. The rest have to come from the 48 good pairs: ace-jack, king-jack, queen-jack, queens and tens. How many?",
          [29, 1, "combos"],
          "43 less 14 is 29 of 48, or three in five. At 28 you're ahead of folding and a couple of dollars behind calling. Every one after that is worth about $6.",
        ),
      ),
      ask(
        act(
          "door",
          { think: "choose", on: ["fold-equity", "bluff"] },
          "Go back to what you know about them. Ace-jack calls a shove. The other good pairs mostly don't.",
          [
            move(
              "fold",
              "fold",
              "fine",
              "Costs you $2.50. If you aren't sure about them, do this or call.",
            ),
            move("call", "call", "fine", "Worth about $2.50. No harm in it."),
            move(
              "small",
              "raise",
              "wrong",
              "They pay an ordinary raise with exactly this hand.",
              0.6,
            ),
            move("jam", "allin", "best", "Take out ace-jack and 36 pairs go. You need 29."),
          ],
          "If all 36 go, the shove makes about $47. If only half the good pairs do, it loses $23. So it rests on how well you know this person, and that's why the other two doors are fine. Against a stranger the shove's the worst thing here. Most people at our table pay with top pair.",
        ),
      ),
    ),
    step(
      "same-read",
      "Now hold a better hand",
      { spot: kingJack },
      text(
        "Same bet, same person, and you've got [Kd Jd]. You beat queen-jack, tens and the misses. A call is worth $68.\n\nNow price the shove, against the same person who calls it with ace-jack.",
      ),
      sums(
        "Shove with king-jack, 55 combos",
        ["To beat a $68 call it has to work", "(248 + 68) / (248 + 142)", 81, "%"],
        ["Folds you need", "0.81 * 55", 44.6],
        ["Folds you get: misses, queen-jack, king-jack, queens, tens", "15 + 8 + 6 + 6 + 6", 41],
        ["What it makes: ace-jack and sets call", "(41 * 142 - (8 + 6) * 248) / 55", 43, "$"],
      ),
      ask(
        act(
          "king-jack-door",
          { think: "choose", on: ["showdown-value", "fold-equity"] },
          "$35 to call, $142 in the middle, $248 behind.",
          [
            move("fold", "fold", "wrong", "You beat more than half of this bet."),
            move("call", "call", "best", "$68, and all it costs is $35."),
            move("jam", "allin", "wrong", "It makes $43. That's less than the call."),
          ],
          "A shove that shows a profit can still be a mistake. It gives up a $68 call to make $43.",
        ),
      ),
      text(
        "Now the part that catches good players out. If ace-jack folded as well, the shove would make $99 and it'd be right, even with king-jack. When a worse hand folds you still win the same $142 you'd have won by calling. The bill comes from the hands that **call**.\n\nSo “I'd only fold out worse” isn't the reason to call here. Eight ace-jacks that don't fold are.",
      ),
    ),
    step(
      "bar-table",
      "One bet, four hands",
      { spot: nineEight },
      compare(
        ["You hold", "A call is worth", "A shove is worth"],
        [
          ["[7h 6h]", "−$35", "$40"],
          ["[9d 8d]", "$2.50", "$47"],
          ["[Kd Jd]", "$68", "$43"],
          ["[Ad Jh]", "$94", "$92"],
        ],
        "Same $35 bet, same person. Sets and ace-jack call the shove.",
      ),
      text(
        "**Too good to bluff** gave you the rule: a better hand gives up more when it raises. Read down the middle column and it's all there. The right-hand column sits in the forties until you hold an ace and a jack, and then only because the ace-jacks that would call are mostly in your hand.\n\nSo better cards don't really make the shove worse. They make the call better, until it catches up.",
      ),
      key(
        "Folds needed, folds there",
        "Work out how many combos have to go. Take off the misses. Then ask if there are that many good pairs that would, given the cards in your hand.",
      ),
    ),
    step(
      "erased",
      "When it's your thin bet",
      { spot: raised },
      text(
        "Other side of the table. You bet $25 with [9h 8h] on [9c 6s 2d Kd 4h], for sixes, deuces and pocket fives. They make it $85.\n\nPocket fives doesn't raise. A six doesn't. The hands your nine was beating would have called or folded, so none of them are here. You **had** a decent hand a second ago.",
      ),
      ask(
        act(
          "raised-move",
          { think: "choose", on: ["showdown-value", "bluff-catcher"] },
          "$60 to call, $155 in the middle.",
          [
            move(
              "fold",
              "fold",
              "best",
              "Your pair beats a pure bluff now and nothing else. You haven't seen one from them.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "“I was ahead a second ago” is about hands that aren't here any more.",
            ),
            move(
              "jam",
              "allin",
              "wrong",
              "It needs 62%, and with this person the raise is two pair or a set.",
            ),
          ],
          "The call door has closed: a pair of nines is worth about what seven-high is. That leaves fold, or a very big raise at somebody who raises light and then lets go. You'd need to have seen both, and then the count still has to work.",
        ),
      ),
      trap(
        "“But I've got a pair”",
        "Showdown value belongs to a hand **and** a situation. When a bet or a raise removes the hands you beat, it goes, even though your cards look just the same.",
      ),
    ),
    steps(
      whatIf(
        "doors-run",
        "Second pair and a small bet",
        {
          table: { spot: nineEight },
          question: act(
            "start",
            { think: "choose", on: ["fold-equity"] },
            "$35 to call, $142 in the middle, $248 behind. They fold every good pair to a shove except ace-jack.",
            [
              move("fold", "fold", "fine", "Gives up $2.50."),
              move("call", "call", "fine", "Wins $2.50."),
              move("jam", "allin", "best", "36 pairs go. You need 29."),
            ],
            "About $47, if you've got them right.",
          ),
        },
        [
          twist(
            "never-folds",
            "player",
            "This one bets the same way, but has called two shoves tonight with top pair.",
            { spot: payer },
            act(
              "payer-move",
              { think: "choose", on: ["fold-equity", "pot-odds"] },
              "$35 to call.",
              [
                move("fold", "fold", "fine", "$2.50, either way."),
                move("call", "call", "best", "21% against a 20% price. It's a tiny call."),
                move("jam", "allin", "wrong", "They've shown you the answer twice."),
              ],
              "Take the raise away and you're back to an ordinary, nearly break-even catch.",
            ),
            "What they bet didn't move. What they fold did, and that was the only thing holding up the raise.",
          ),
          twist(
            "short",
            "depth",
            "Back to the first person, but you both sat down with $200. There's $148 behind.",
            { spot: shorter },
            act(
              "short-move",
              { think: "choose", on: ["fold-equity", "effective-stack"] },
              "$35 to call, $142 in the middle.",
              [
                move("fold", "fold", "fine", "Close to a call, as before."),
                move("call", "call", "best", "$2.50. The only door left that's worth anything."),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "Only 21 of the 48 pairs have to go. But it's only $113 more, and they pay that with this hand.",
                ),
              ],
              "The sum got friendlier and the person got braver. A smaller shove needs fewer folds and gets fewer still.",
            ),
            "The bar dropped from 29 pairs to 21, which looks like good news. But they fold for a big stack, and this isn't one.",
          ),
          twist(
            "big-bet",
            "size",
            "$300 each again. They bet $110 instead of $35.",
            { spot: bigBet },
            act(
              "big-bet-move",
              { think: "choose", on: ["polar", "fold-equity"] },
              "$110 to call, $217 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Their one-pair bets are small. This is something else.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "You need 34%, and the misses you've seen were betting small too.",
                ),
                move("jam", "allin", "wrong", "The hand you wanted to fold isn't in this bet."),
              ],
              "Your raise was a conversation with ace-jack. Ace-jack bets $35.",
            ),
            "Same cards and the same person. The size took the middling hands away, so there's nobody to bluff and hardly anybody to beat.",
          ),
        ],
        "Fold is worth zero. Work out what the call's worth. Then count the folds the raise needs, and see if they're there.",
      ),
    ),
  ],
  takeaways: [
    "Price all three. A raise has to beat the best of the other two.",
    "Count the folds you need, take off the misses, and look for the rest among real hands.",
    "A shove can make money and still be worse than a call.",
    "When your thin bet gets raised, the hands you were beating have gone.",
  ],
  drills: [
    drill(
      "same-pair-two-kickers",
      { spot: nineEight },
      tags(3, "river", "in", "rec"),
      choice(
        "which-eight",
        { think: "predict", on: ["blocker", "fold-equity"] },
        "Same board, same $35, same person who calls a shove with ace-jack and folds the other good pairs. Which pair of eights is the best one to shove?",
        [
          best(
            "ace-diamond",
            "[Ad 8d]",
            "Three of the 12 ace-jacks are gone, and every missed spade is still there to fold.",
          ),
          fine(
            "ace-spade",
            "[As 8d]",
            "It blocks ace-jack too. It also takes out four missed draws that were going to fold.",
          ),
          wrong(
            "nine",
            "[9d 8d]",
            "Nothing wrong with it. It just doesn't take away a single caller.",
          ),
        ],
        "About $63, $56 and $47. The ace is good because of who they **don't** fold: you want to be holding the cards of the hands that call. Against somebody who folds ace-jack and calls with queens, it'd be the wrong card to have.",
      ),
    ),
    drill(
      "call-or-jam",
      { spot: kingJack },
      tags(3, "river", "in", "rec"),
      number(
        "ace-jacks-calling",
        { think: "predict", on: ["showdown-value", "fold-equity"] },
        "King-jack again. If all eight ace-jacks folded to the shove, it would make $99 and the call $68. Each ace-jack that calls instead of folding costs the shove about $7. How many have to call before calling is better?",
        [5, 1, "combos"],
        "$31 ÷ $7 is 4.4, so the fifth one does it. Someone who folds ace-jack half the time makes this shove a hair better than the call. Someone who always calls with it doesn't.",
      ),
      act(
        "why-not-jam",
        { think: "choose", on: ["showdown-value", "fold-equity"] },
        "A friend leans in. “Shove, they'll fold ace-jack.” You've watched them call with it.",
        [
          move("fold", "fold", "wrong", "You're beating most of this."),
          move("call", "call", "best", "Against this person, that's $68 against $43."),
          move("jam", "allin", "wrong", "It's a fine idea about a different person."),
        ],
        "Your friend's logic is right and their facts are wrong. Argue about the facts.",
      ),
    ),
    drill(
      "ace-high-count",
      { spot: aceQueen },
      tags(2, "river", "in", "reg"),
      number(
        "misses-needed",
        { think: "read", on: ["bluff-catcher", "combo"] },
        "You missed your hearts and you've got ace-high. $40 to call into $147, so you need 21.4%. They bet 42 kings and six sets for value. How many missed draws do they need to have?",
        [14, 1, "combos"],
        "13 out of 61 is 21.3%, a hair short. 14 out of 62 does it. Hang on to the 14.",
      ),
    ),
    whatIfDrill(
      "ace-high-run",
      { level: 3, players: ["reg"], street: "river", position: "in", pot: "single" },
      whatIf(
        "ace-high",
        "Ace-high, tempting price",
        {
          table: { spot: aceQueen },
          question: act(
            "ace-queen-move",
            { think: "choose", on: ["bluff-catcher", "pot-odds"] },
            "$40 to call into $147. You want 14 missed straight draws. This one only opens queen-jack, jack-ten and queen-ten when they're suited.",
            [
              move("fold", "fold", "best", "Ten combos. The queen of hearts is in your hand."),
              move("call", "call", "wrong", "One in five sounds easy. They've got one in six."),
              move("jam", "allin", "wrong", "The misses fold, and you'd beaten them. Kings call."),
            ],
            "10 out of 58 is 17%. The call loses about $8. They do bluff, and it's still a fold.",
          ),
        },
        [
          twist(
            "loose-opener",
            "player",
            "Same bet, and another reg who fires three times with misses. You've seen this one open queen-jack and jack-ten offsuit from that seat.",
            { spot: aceQueenLoose },
            act(
              "ace-queen-loose",
              { think: "choose", on: ["bluff-catcher", "pot-odds"] },
              "$40 to call.",
              [
                move("fold", "fold", "wrong", "There are 40 misses now. You needed 14."),
                move("call", "call", "best", "Even if they only fire half of them, that's 20."),
                move("jam", "allin", "wrong", "You'd chase off every hand you beat."),
              ],
              "Offsuit hands come 12 at a time. That's what makes a bluffing range big.",
            ),
            "The river, the price and their bluffing habit are the same. What they open before the flop changed the answer on the end.",
          ),
        ],
        "Say the number first. Then go back to the preflop raise and see if it can be there.",
      ),
    ),
    drill(
      "nit-raises",
      { spot: queenTen },
      tags(1, "river", "out", "nit"),
      act(
        "queen-ten-fold",
        { think: "choose", on: ["showdown-value"] },
        "You bet $25 with second pair and the nit makes it $90. $65 to call, $160 in the middle.",
        [
          move("fold", "fold", "best", "They had one raise in three hours, and it was a set."),
          move(
            "call",
            "call",
            "wrong",
            "Sevens and pocket tens were paying your $25. They aren't raising it.",
          ),
          move(
            "jam",
            "allin",
            "wrong",
            "You'd be asking a nit to fold the only hand they raise with.",
          ),
        ],
        "Second pair was good enough to bet and it isn't good enough to call. Both of those are true, twenty seconds apart.",
      ),
    ),
    whatIfDrill(
      "thin-raiser-run",
      { level: 3, players: ["rec"], street: "river", position: "in", pot: "single" },
      whatIf(
        "thin-raiser",
        "Your thin bet gets raised",
        {
          table: { spot: raised },
          question: act(
            "raiser-start",
            { think: "choose", on: ["showdown-value"] },
            "They raise your $25 to $85. You've never seen them raise a river.",
            [
              move(
                "fold",
                "fold",
                "best",
                "It's two pair or better until they show you something else.",
              ),
              move("call", "call", "wrong", "Your nine beats what already folded."),
              move("jam", "allin", "wrong", "Nobody's folding two pair here."),
            ],
            "Simple fold.",
          ),
        },
        [
          twist(
            "thin-raiser-reg",
            "player",
            "Same cards. This one raises small river bets with plain top pair, and usually lets it go if you come over the top.",
            { spot: thinRaiser },
            act(
              "thin-raiser-move",
              { think: "choose", on: ["fold-equity", "bluff"] },
              "$60 to call, $155 in the middle, $253 behind. Say they raise 36 plain kings and 18 hands that never fold.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Say two in three of the 36 go. That's 24, and you'd need 34.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "Plain kings beat you. That's the read, and it makes the call hopeless.",
                ),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "It needs 62% of 54. That's nearly every king they've got.",
                ),
              ],
              "This is the raise people dream about: they raise thin and they fold it. Then you count. With 24 folds the shove loses about $72 a go. It isn't nearly good. The 18 real hands use up all the room.",
            ),
            "The raise got much weaker, and your nine still doesn't beat it. And knowing they fold kings didn't help, because a third of the range isn't kings.",
          ),
          twist(
            "fours",
            "cards",
            "Back to the first person, who hasn't raised a river. You've got [4c 4s], and the river gave you a set.",
            { spot: raisedFours },
            act(
              "fours-move",
              { think: "choose", on: ["showdown-value", "bluff-catcher"] },
              "$60 to call.",
              [
                move("fold", "fold", "wrong", "You beat all the two pairs, and you only need 28%."),
                move(
                  "call",
                  "call",
                  "best",
                  "King-six, king-deuce, nine-six and six-four, all suited, and pocket deuces: 11 combos. Sixes, nines and five-three suited, which just made a straight, are ten.",
                ),
                move(
                  "jam",
                  "allin",
                  "fine",
                  "If all 21 pay you're a small favorite. If the little two pairs get away, you aren't.",
                ),
              ],
              "11 in 21 is 52%. Some people only call with the small two pairs. Take out half of them, and half the deuces, and you still win about 35%.",
            ),
            "The raise is just as strong. This time you've got a hand that beats part of it, and that's all “showdown value” ever meant.",
          ),
        ],
        "After a raise, start again: what do I beat now, and can enough of what beats me fold?",
      ),
    ),
    drill(
      "ace-five-doors",
      { spot: aces },
      tags(3, "river", "out", "rec"),
      act(
        "ace-five-flop",
        { think: "choose", on: ["bluff-catcher"], at: { street: "flop", acts: 2 } },
        "Bottom pair with an ace. They bet $12 into $21.",
        [
          move(
            "fold",
            "fold",
            "fine",
            "It isn't much. Folding's fine against somebody who bets again a lot.",
          ),
          move(
            "call",
            "call",
            "best",
            "You need 27%. Your fives beat every ace-king and king-queen they bet here.",
          ),
          move(
            "raise",
            "raise",
            "wrong",
            "Jacks call it, and you've started a big pot with fives.",
            0.7,
          ),
        ],
        "It's the pair that makes this a call, not the five cards that improve it: those come one time in ten.",
      ),
      number(
        "ace-five-folds",
        { think: "predict", on: ["fold-equity", "combo"] },
        "It checks through the [Qs]. The [Th], and they bet $15 into $45. You beat nothing that bets. A raise to $105 needs 64% folds. Say it's 24 plain jacks and ten hands that won't fold. How many of the jacks have to go?",
        [22, 1, "combos"],
        "64% of 34 is 21.6. Nearly all of them.",
      ),
      act(
        "ace-five-river",
        { think: "choose", on: ["fold-equity", "thin-value"] },
        "Raise this person here and a jack folds about half the time.",
        [
          move("fold", "fold", "best", "Half of 24 is 12. You need 22."),
          move(
            "call",
            "call",
            "wrong",
            "They check their misses, so there's nothing in this bet you beat.",
          ),
          move(
            "raise",
            "raise",
            "wrong",
            "It's a believable story and half the audience has heard it before.",
            1.2,
          ),
          move("tiny", "raise", "wrong", "A jack calls that and shrugs.", 0.35),
        ],
        "Small pot, small bet, and it's still a fold. A small bet always looks as if it could be pushed around. Half the jacks agree with you, and you needed nearly all of them.",
      ),
    ),
    drill(
      "two-ways-read",
      undefined,
      { level: 2 },
      sort(
        "thin-bettor-effect",
        { think: "read", on: ["thin-value"] },
        "You learn that somebody bets thinner than you thought on rivers. What does that do to each of your hands when they bet?",
        { better: "Better call", worse: "Worse call" },
        [
          item("top", "Top pair, good kicker", "better", undefined, "It beats the extra hands."),
          item("overpair", "An overpair", "better"),
          item("third", "Third pair", "worse", undefined, "The extra hands all beat it."),
          item("ace-high", "Ace-high", "worse"),
        ],
        "Thin value sits in the middle. Hands above the middle got better and hands below it got worse. It's the hands below it that should start counting folds.",
      ),
    ),
  ],
};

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
  sums,
  tags,
  text,
  trap,
  twist,
  whatIf,
  whatIfDrill,
  wrong,
} from "./kit";

/** Second pair against a third small bet. */
const nineEight: Spot = {
  id: "hard-spots.nine-eight-three-doors",
  stack: 300,
  hero: "BTN",
  cards: "9d 8d",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets small on rivers with one good pair, and once with a missed draw. Folded ace-jack face up to a $240 shove last week, and queens the week before. Paid off $110 with the same sort of hand.",
    },
  },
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
        "Bets small on rivers with one good pair, and once with a missed draw. Called two shoves tonight with top pair.",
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
const BET = { street: "river", acts: 1 } as const;
const thinRaiser = vary(raised, {
  id: "hard-spots.nine-eight-thin-raiser",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Raises small river bets with plain top pair. Done it three times tonight, and twice folded it to a shove.",
    },
  },
});
const raisedKing = vary(raised, { id: "hard-spots.king-nine-thin-raised", cards: "Kh 9h" });

const aceQueen: Spot = {
  id: "hard-spots.ace-queen-high-river",
  stack: 300,
  hero: "BTN",
  cards: "Ah Qh",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Fires three times with missed straight draws. Bets kings for value on rivers and doesn't fold them.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 9s 5h", acts: "CO bet 12, BTN call" },
    turn: { card: "2h", acts: "CO bet 30, BTN call" },
    river: { card: "7c", acts: "CO bet 40" },
  },
};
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
        "Bets a jack for a little on rivers. Folds one to a proper raise. Seen both, more than once.",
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
    "A raise has to beat the best other thing you could do. The better your hand, the harder that gets.",
  teaches: ["fold-equity", "showdown-value"],
  steps: [
    step(
      "third-small-bet",
      "The third small bet",
      { spot: nineEight },
      text(
        "You've called a rec down with [9d 8d] on [Js 8s 3d 4c 2h]. $12, $30, and now $35 into $107. You've got second pair and a feeling.\n\nEverybody thinks “call or fold”. You've raised a small river bet as a bluff before, back when calling was worth nothing at all. This time calling is worth a little something, so the raise has a tougher opponent.",
      ),
      ask(
        sort(
          "what-bets",
          { think: "read", on: ["thin-value", "combo"] },
          "Read the note. What makes this $35 bet, and do you beat it?",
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
          "14 hands you beat and 52 you don't. You'd win 21% of the time, and the price is 35 in 177, about 20%. So a call makes roughly two dollars. That's a coin you can pick up or not bother with.",
        ),
      ),
    ),
    step(
      "price-the-raise",
      "Now price the third door",
      { spot: nineEight },
      text(
        "Say you shove $248. Any bluff has to get through often enough to pay for itself. That's the usual sum. When calling is worth something, add that to the bill, because you're giving it up.",
      ),
      sums(
        "Shove $248 into $142",
        ["To beat folding", "248 / (248 + 142)", 64, "%"],
        ["To beat a call worth $2.50", "(248 + 2.5) / (248 + 142)", 64, "%"],
        ["Folds you need, out of 66 combos", "0.642 * 66", 42],
        ["Missed draws fold for nothing, so from the 48 good pairs you need", "42 - 14", 28],
      ),
      ask(
        choice(
          "who-must-fold",
          { think: "predict", on: ["fold-equity"] },
          "Ace-jack, king-jack, queen-jack, queens, tens: 48 combos, and 28 of them have to go. What decides this hand?",
          [
            best(
              "ace-jack-goes",
              "Whether this person folds a jack for $213 more",
              "36 of the 48 are jacks. If the jacks go you're well over, and if they don't you're nowhere near.",
            ),
            wrong(
              "my-hand",
              "Whether second pair is strong enough to raise",
              "Once you shove and get called, second pair and seven-high are the same hand.",
            ),
            wrong(
              "price",
              "Whether $35 is a good enough price",
              "That's the call. It hardly matters: the call is worth two dollars either way.",
            ),
          ],
          "It all rests on one hand, and you've seen this person fold it face up for $240. If they let go of two in every three good pairs, the shove makes about $24. If it's only half, it loses about $23.",
        ),
      ),
      ask(
        act(
          "door",
          { think: "choose", on: ["fold-equity", "bluff"] },
          "$35 to call, $142 in the middle, $248 behind.",
          [
            move(
              "fold",
              "fold",
              "fine",
              "Costs you a couple of dollars at most. If you hadn't seen those folds, this or the call is right.",
            ),
            move("call", "call", "fine", "Worth about two dollars. No harm in it."),
            move("small", "raise", "wrong", "They've paid $110 with exactly this hand.", 0.6),
            move(
              "jam",
              "allin",
              "best",
              "Two folds of a good pair to a bet this size, from this person. That's the evidence you need, and you'd need all of it.",
            ),
          ],
          "It's the best door because of last week and the week before. Take those two hands out of the note and it's the worst one.",
        ),
      ),
    ),
    step(
      "same-read",
      "One read, pulling two ways",
      { spot: nineEight },
      text(
        "Here's a strange thing. “They bet thin with one good pair” is bad news for your **call**, because those pairs beat you. It's good news for your **raise**, because those are hands that can fold.\n\nSo when someone says “he's value betting light, I have to call more,” look at which hand you're holding. With something that beats light value, yes. With second pair, he's value betting **you**.",
      ),
      compare(
        ["You hold", "A call is worth", "A shove must work"],
        [
          ["[7h 6h], nothing", "less than $0", "64%"],
          ["[9d 8d], second pair", "about $2", "64%"],
          ["[Kd Jd], a good jack", "about $68", "81%"],
          ["[Ad Jh], a better one", "about $94", "88%"],
        ],
        "Same $35 bet and the same hands behind it. Only your cards change.",
      ),
      key(
        "The better your hand, the higher the bar",
        "Bet plus what a call was worth, over bet plus pot. A good hand gives up a lot when it raises. That's why the best hands to bluff-raise with are the ones just too weak to call.",
      ),
      text(
        "Strong players split here. Some fold second pair every time and say no one at $1/$2 lays down a jack. They're right about most people. The argument isn't about poker, it's about this person, and two folds you've watched beat any opinion. One more thing would settle it: a jack that calls.",
      ),
    ),
    step(
      "you-bet",
      "Now you're the one betting thin",
      { spot: raised, at: BET },
      text(
        "Other side of the table. You've got [9h 8h] on [9c 6s 2d Kd 4h], the turn checked through, and they check again. $45 in the middle. Sixes, fives and threes call a small bet from you, so you bet $25. Good.",
      ),
      ask(
        choice(
          "what-calls",
          { think: "predict", on: ["thin-value"] },
          "What was your nine beating when you made that bet?",
          [
            best(
              "small-pairs",
              "The little pairs that would call $25",
              "Sixes, deuces, pocket fives. Remember them, because they're about to matter.",
            ),
            wrong("kings", "Kings that got scared and checked", "You were behind those all along."),
            wrong(
              "everything",
              "Most of what they could have had on the river",
              "You were. But a bet only plays against what calls it.",
            ),
          ],
          "A fine, thin, sensible bet. It's for the little pairs.",
        ),
      ),
    ),
    step(
      "erased",
      "Your hand just disappeared",
      { spot: raised },
      text(
        "They make it $85. You need $60 for a pot of $215, so 28%. And you **had** a decent hand a second ago.\n\nLook at who's raising. Pocket fives doesn't. A six doesn't. Every hand your nine was beating would have called or folded, so none of them are here. The raise left your cards alone and took away everything they were good against.",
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
          "So the call door has closed: a pair of nines is worth about what seven-high is. That leaves fold, or a very big raise at somebody who raises light and then lets go. You'd need to have seen both, and then the count still has to work.",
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
            "$35 to call, $142 in the middle, $248 behind. They've folded a jack and queens to shoves this size.",
            [
              move("fold", "fold", "fine", "Gives up two dollars."),
              move("call", "call", "fine", "Wins two dollars."),
              move("jam", "allin", "best", "They fold the hand that matters."),
            ],
            "Needs 64%. The jacks decide.",
          ),
        },
        [
          twist(
            "king-jack",
            "cards",
            "You've got [Kd Jd] this time.",
            { spot: kingJack },
            act(
              "king-jack-move",
              { think: "choose", on: ["showdown-value", "fold-equity"] },
              "Same $35.",
              [
                move("fold", "fold", "wrong", "You beat more than half of this bet."),
                move("call", "call", "best", "Worth about $68, and all it costs is $35."),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "Now it folds queen-jack, tens and the misses, which you beat, and keeps in what doesn't fold.",
                ),
              ],
              "The shove would have to work 81% of the time to be as good as calling. A better hand, and the raise got worse.",
            ),
            "They've got the same hands and the same habit of folding. You went from having nothing to lose to having $68 to lose.",
          ),
          twist(
            "never-folds",
            "player",
            "Nine-eight again, and this one bets the same way, but has called two shoves tonight with top pair.",
            { spot: payer },
            act(
              "payer-move",
              { think: "choose", on: ["fold-equity", "pot-odds"] },
              "$35 to call.",
              [
                move("fold", "fold", "fine", "Two dollars, either way."),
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
                move("call", "call", "best", "The only door left that's worth anything."),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "It only has to work 52% of the time. But it's $113 more, and they've paid $110 with this hand.",
                ),
              ],
              "The sum got friendlier and the bluff got worse. A smaller shove needs fewer folds and gets fewer still.",
            ),
            "The bar dropped from 64% to 52%, which looks like good news. The folds were tied to a number of dollars you haven't got tonight.",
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
                  "You need 34% and you've only ever seen one missed draw, at a much smaller price.",
                ),
                move("jam", "allin", "wrong", "The hand you wanted to fold isn't in this bet."),
              ],
              "Your raise was a conversation with ace-jack. Ace-jack bets $35.",
            ),
            "Same cards and the same person. The size took the middling hands away, so there's nobody to bluff and hardly anybody to beat.",
          ),
        ],
        "Fold is worth zero. Work out what the call's worth. The raise has to beat the bigger of the two.",
      ),
    ),
  ],
  takeaways: [
    "Price all three. A raise has to beat the best of the other two.",
    "The better your hand, the more a bluff-raise gives up.",
    "“They bet thin” can kill your call and make your raise.",
    "When your thin bet gets raised, the hands you were beating have gone. Fold first, and get clever only with a count.",
  ],
  drills: [
    drill(
      "bar-number",
      undefined,
      { level: 2 },
      number(
        "bar-with-call",
        { think: "predict", on: ["fold-equity", "break-even"] },
        "There's $100 in the middle, their bet included. You could shove $200. A call is worth $30 to you on average. How often does the shove have to work to beat calling? (You lose when it's called.)",
        [77, 3, "%"],
        "(200 + 30) ÷ (200 + 100) = 77%. Against folding it would only need 67%. Ten extra points, because you started with something.",
      ),
    ),
    drill(
      "which-to-raise",
      undefined,
      { level: 2 },
      choice(
        "best-raising-hand",
        { think: "goal", on: ["showdown-value", "bluff"] },
        "The same person bets thin on the river, and you've seen them fold it. Which of these would you rather raise with?",
        [
          best("third", "Third pair", "It can't call, so the raise costs you nothing you had."),
          wrong("top", "Top pair, good kicker", "You beat the thin bets. Call and collect."),
          wrong(
            "nuts",
            "A set, to fold them out",
            "You'd like them to stay, for a price they can manage.",
          ),
        ],
        "Pick the best hand that isn't good enough to call. Anything stronger has a showdown to sell first.",
      ),
    ),
    drill(
      "ace-high-call",
      { spot: aceQueen },
      tags(2, "river", "in", "reg"),
      act(
        "ace-queen-move",
        { think: "choose", on: ["bluff-catcher", "fold-equity"] },
        "Ace-high, and the heart draw missed. They bet $40 into $107. They fire three times with missed straight draws and don't fold kings.",
        [
          move(
            "fold",
            "fold",
            "wrong",
            "Queen-jack, jack-ten and queen-ten all missed. You need one in five.",
          ),
          move("call", "call", "best", "You beat every one of those with an ace."),
          move(
            "jam",
            "allin",
            "wrong",
            "The missed draws fold, and you'd beaten them. Kings call.",
          ),
        ],
        "Up to 40 combos of missed straight draws against about 50 kings and sets, for a price of 21%. A raise would only chase out the hands paying for your call.",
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
            "Same cards. This one raises small river bets with plain top pair. You've seen it three times tonight, and twice they folded it to a shove.",
            { spot: thinRaiser },
            act(
              "thin-raiser-move",
              { think: "choose", on: ["fold-equity", "bluff"] },
              "$60 to call, $155 in the middle, $253 behind.",
              [
                move("fold", "fold", "best", "The idea's right and the count isn't there."),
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
                  "It needs 62%. There are 36 combos of kings and about 17 real hands, so 33 of the 36 kings have to fold.",
                ),
              ],
              "This is the raise people dream about: they raise thin and they fold it. Then you count. Two folds out of three is a lot, and it gets you 24 combos when you need 33. With fewer real hands in there, or a bigger share of kings, it turns into a good play.",
            ),
            "The raise got much weaker, and your nine still doesn't beat it. The shove went from hopeless to nearly good. Nearly is still a fold.",
          ),
          twist(
            "king-nine",
            "cards",
            "Back to the first person, who hasn't raised a river. You've got [Kh 9h]: two pair.",
            { spot: raisedKing },
            act(
              "king-nine-move",
              { think: "choose", on: ["showdown-value", "bluff-catcher"] },
              "$60 to call.",
              [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "You're ahead of smaller two pairs, and the price is good.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "King-six, king-four and six-four lose to you. Sets don't.",
                ),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "The hands you beat are the ones that might get away.",
                ),
              ],
              "Two pair still beats some of what raises, so it still has something to show down.",
            ),
            "The raise is just as strong. This time you've got a hand that beats part of it, and that's all “showdown value” ever meant.",
          ),
        ],
        "After a raise, start again: what do I beat now, and can what beats me fold?",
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
            "Five cards improve you, and you'll hear from them on the turn.",
          ),
          move(
            "raise",
            "raise",
            "wrong",
            "Jacks call it, and you've started a big pot with fives.",
            0.7,
          ),
        ],
        "One cheap look.",
      ),
      act(
        "ace-five-river",
        { think: "choose", on: ["fold-equity", "thin-value"] },
        "The turn checked through, and now it's $15 into $45. They bet a jack for a little, and fold one to a proper raise.",
        [
          move("fold", "fold", "fine", "It costs almost nothing."),
          move(
            "call",
            "call",
            "wrong",
            "What bets here is a jack or a ten, and both beat you. They check their misses.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "Calling's worth nothing, so the raise only has to beat folding. Jacks go, and you can have a straight.",
            1.2,
          ),
          move("tiny", "raise", "wrong", "A jack calls that and shrugs.", 0.35),
        ],
        "The queen and the ten make ace-king, king-nine and nine-eight straights, so a big raise is believable. It risks about $105 to win $60, so it has to work 64% of the time. You've seen them make that fold more than once.",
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
        "Thin value sits in the middle. Hands above the middle got better and hands below it got worse. It's the hands below it that should start thinking about raising.",
      ),
    ),
    drill(
      "call-or-jam",
      { spot: kingJack },
      tags(2, "river", "in", "rec"),
      choice(
        "why-not-jam",
        { think: "choose", on: ["showdown-value", "fold-equity"] },
        "You hold king-jack, they bet $35, and you know they fold one pair to big shoves. Someone behind you says “then shove, they'll fold ace-jack.” What's the answer?",
        [
          best(
            "costs",
            "Ace-jack is twelve hands, and I'd fold out all the ones I beat",
            "Folding better hands is lovely. Count what it costs.",
          ),
          wrong(
            "never-fold",
            "Nobody ever folds ace-jack, so there's no point",
            "This person has. The shove's still wrong.",
          ),
          wrong(
            "strong",
            "My hand's too strong to be folding out",
            "Half right. It isn't the strength on its own, it's the $68 the call is worth.",
          ),
        ],
        "There are a few better hands you'd move and a lot of worse ones you'd lose. Second pair had no such problem.",
      ),
    ),
  ],
};

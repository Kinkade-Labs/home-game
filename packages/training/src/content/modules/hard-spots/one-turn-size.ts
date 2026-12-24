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
  wrong,
} from "./kit";

const NOTES =
  "Calls a small turn bet with any pair. Twice tonight they folded a middle pair to a big one and showed it. Pays a river with a queen, but gave one up last week when the bet got over $200.";

/** Six-high with eight outs, and a pot-size turn bet that got called. */
const sixFive: Spot = {
  id: "hard-spots.six-five-big-turn",
  hero: "BTN",
  cards: "6d 5d",
  villains: { BB: { type: "rec", notes: NOTES } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 7s 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};
const TURN = { street: "turn", acts: 1 } as const;
const sixFiveDeep = vary(sixFive, { id: "hard-spots.six-five-big-turn-deep", stack: 500 });
const sixFiveSmall = vary(sixFive, {
  id: "hard-spots.six-five-small-turn",
  line: { turn: { card: "2h", acts: "BB check, BTN bet 20, BB call" } },
});
const aceQueen = vary(sixFive, { id: "hard-spots.ace-queen-big-turn", cards: "Ah Qs" });
const queenNine = vary(sixFive, { id: "hard-spots.queen-nine-turn", cards: "Qs 9s" });

const jackTen: Spot = {
  id: "hard-spots.jack-ten-once-and-stop",
  hero: "BTN",
  cards: "Jd Td",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Lets go of pocket pairs when the turn bet is big. Doesn't let go of top pair at these stacks.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 8s 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "3s", acts: "BB check" },
  },
};
const kingTen: Spot = {
  id: "hard-spots.king-ten-turn-price",
  hero: "CO",
  cards: "Kc Td",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls $20 with a pair of eights and folds it for $50. You've seen both.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 5c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "3s", acts: "BB check" },
  },
};
const sevens: Spot = {
  id: "hard-spots.sevens-both-streets",
  stack: 300,
  hero: "HJ",
  cards: "7h 7d",
  villains: {
    BB: {
      type: "rec",
      notes: "Can't fold an ace on any street. Folds everything else once the turn bet gets big.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ac 7s 2d", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "9h", acts: "BB check, HJ bet 50, BB call" },
    river: { card: "4c", acts: "BB check" },
  },
};

export const oneTurnSize: Lesson = {
  id: "hard-spots.one-turn-size",
  title: "One turn bet, two complaints",
  asks: "Why do they call all my river bluffs, and never pay me when I've got something?",
  summary: "One turn price can cause both. It decides who's left to bluff and who's left to pay.",
  teaches: ["elastic"],
  steps: [
    step(
      "complaints",
      "Two people, one problem",
      undefined,
      text(
        "You've heard both of these at our table, sometimes from the same chair.\n\n“They **always** call my river bluffs. I bet the turn big, I look strong, and they just don't care.”\n\n“They **never** pay me. I've got top pair, I bet the turn, and the only time I get called I'm behind.”\n\nIt sounds like a player who calls too much and a player who folds too much. It can be the same opponent, on the same night, answering the same bet.",
      ),
      ask(
        choice(
          "same-cause",
          { think: "predict", on: ["elastic"] },
          "Both of them bet about the pot on the turn. What did that bet do?",
          [
            best(
              "middle",
              "It sent the medium pairs home",
              "And those were the hands you'd bluff later, and the hands your top pair was beating.",
            ),
            wrong(
              "strong",
              "It made them look strong, so nobody believes the river",
              "The people still there aren't thinking about how you look. They're looking at a queen.",
            ),
            wrong(
              "tired",
              "It made people call the river out of curiosity",
              "Curiosity had a medium pair, and it left on the turn.",
            ),
          ],
          "The turn price picked who came to the river. One of you wanted those hands there to fold. The other wanted them there to pay.",
        ),
      ),
    ),
    step(
      "who-stays",
      "Pick who comes with you",
      { spot: sixFive, at: TURN },
      text(
        "You have [6d 5d] on [Qd 7s 4c]. A rec called $12, the [2h] is nothing, and you've got eight cards for a straight. $45 in the middle, $178 behind. Read the note on them: this one listens to turn prices.",
      ),
      ask(
        sort(
          "forty-five",
          { think: "predict", on: ["elastic", "combo"] },
          "You bet $45. Who's still there afterwards?",
          { gone: "Goes home", stays: "Comes along" },
          [
            item(
              "queens",
              "Queens: king-queen down to queen-eight suited",
              "stays",
              "KQ, QJ, QT, Q9s, Q8s",
            ),
            item(
              "pockets",
              "Eights, nines, tens, jacks",
              "gone",
              "88-JJ",
              "They'd have called $20.",
            ),
            item(
              "sevens",
              "Ace-seven, eight-seven, seven-six and friends",
              "gone",
              "A7, 87s, 76s, 97s, T7s, K7s",
              "Same. This is exactly what they've folded tonight.",
            ),
            item("monsters", "Sets, and queen-seven", "stays", "77, 44, 22, Q7s"),
          ],
          "50 of the 103 combos leave. The 53 that stay are queens and better, and on this person's own record a queen pays a normal river. So that's who a river bluff is talking to now.",
        ),
      ),
    ),
    step(
      "three-lines",
      "Three ways to play six-high",
      { spot: sixFive, at: TURN },
      text(
        "So what should six-five do? We added up each line, with the times you make your straight and get paid. Queens never fold here. Medium pairs fold to a big turn bet, or to a $50 river bet if they're still around.",
      ),
      compare(
        ["Your line", "Worth, on average"],
        [
          ["Check, and hope", "$8"],
          ["$45, then stop if you miss", "$23"],
          ["$20, then $50 if you miss", "$13"],
          ["$45, then all in if you miss", "−$34"],
        ],
      ),
      text(
        "The big turn bet isn't the mistake. It's the best thing on that list. It got its folds on the turn and it's **finished**. The mistake is the second bet, made at a crowd that the first one already picked for its stubbornness.",
      ),
      key(
        "A big bet does its folding now",
        "If half their hands leave on the turn, you've bluffed. Don't bill the river for the same people. Either take them now and stop, or keep them and ask at the end.",
      ),
    ),
    step(
      "thin-top-pair",
      "Now you've got a queen",
      { spot: queenNine, at: TURN },
      text(
        "Same table, same turn, and you're holding [Qs 9s]. Top pair, a bit thin. Go through who pays, the way the other complainer didn't.",
      ),
      compare(
        ["You bet", "Worse hands that call", "Better hands that call"],
        [
          ["$20", "50", "35"],
          ["$45", "2", "35"],
        ],
        "Counted with your cards out. The two are queen-eight suited.",
      ),
      ask(
        act(
          "queen-nine-turn",
          { think: "choose", on: ["value-target", "elastic"] },
          "$45 in the middle, and they've checked.",
          [
            move(
              "check",
              "check",
              "fine",
              "It keeps the medium pairs in, and you can bet the river instead. It's two streets of a hand that's worth about two.",
            ),
            move(
              "small",
              "bet",
              "best",
              "The hands you beat are the ones who care about the price. Give them one they've said yes to.",
              0.45,
            ),
            move("big", "bet", "wrong", "Two hands you beat call this, and 35 you don't.", 1),
          ],
          "“Nobody ever pays me” is often this bet. They were going to pay $20. You asked for $45, they left, and the ones who said yes had you beaten.",
        ),
      ),
    ),
    step(
      "ace-queen",
      "And the hand that wants the big one",
      { spot: aceQueen, at: TURN },
      text(
        "Swap the nine for an ace. Now the hands that stay for $45 are mostly king-queen, queen-jack and queen-ten, and you beat all of those.",
      ),
      sums(
        "Ace-queen, per hand they could have",
        ["$45, then all in for $133", "(28 - 11) * 178 / 87", 35, "$"],
        ["$20, then $60", "(28 * 80 + 48 * 20 - 11 * 80) / 87", 27, "$"],
      ),
      text(
        "So $45 is right for ace-queen, wrong for queen-nine, and right for six-five as long as it's the last chip six-five puts in. One size, three hands, three plans.\n\nIf you're playing with somebody who keeps notes, you can't just bet big with aces and small with nines for ever. Against most of our table you can. They aren't comparing.",
      ),
      trap(
        "Looking strong on the way to the river",
        "Betting the turn big “to set up the river” sounds like a story they'll believe. It works on people who fold good hands at the end. On anybody who pays rivers with top pair, all you've set up is a call.",
      ),
    ),
    steps(
      whatIf(
        "river-run",
        "The river after $45",
        {
          table: { spot: sixFive },
          question: act(
            "start",
            { think: "choose", on: ["bluff", "elastic"] },
            "You bet $45 with six-five and they called. The [2s] missed you. $135 in the middle, $133 behind.",
            [
              move("check", "check", "best", "Everyone who could fold already did."),
              move(
                "jam",
                "allin",
                "wrong",
                "It needs to work half the time. Queens and better are all that's left, and for $133 they've been calling.",
              ),
            ],
            "Six-high can't win by checking, and it still checks. There's nobody left who folds.",
          ),
        },
        [
          twist(
            "small-turn",
            "size",
            "Same hand, but you bet $20 on the turn instead of $45.",
            { spot: sixFiveSmall },
            act(
              "after-small",
              { think: "choose", on: ["bluff", "elastic"] },
              "$85 in the middle, $158 behind. They check.",
              [
                move(
                  "check",
                  "check",
                  "fine",
                  "You've lost a small amount. Betting is only a little better.",
                ),
                move(
                  "fifty",
                  "bet",
                  "best",
                  "Needs 37%. The medium pairs are still here, and they're 49% of what's left.",
                  0.6,
                ),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "The same pairs would fold to $50. The queens would like $158, please.",
                ),
              ],
              "50 combos of pairs you can move, 53 you can't. At $50 that's a profit. And you only need a price that beats a pair of sevens.",
            ),
            "The river bluff was wrong after $45 and right after $20. Nothing about the river changed. The turn price decided who was sitting there.",
          ),
          twist(
            "deep",
            "depth",
            "Back to the $45 turn bet. You both started with $500, not $200.",
            { spot: sixFiveDeep },
            act(
              "deep-river",
              { think: "choose", on: ["overbet", "bluff"] },
              "$135 in the middle, $433 behind. They check.",
              [
                move(
                  "check",
                  "check",
                  "fine",
                  "It rests on one hand they folded last week. If you don't trust that, stop here.",
                ),
                move("pot", "bet", "wrong", "$135 is still a price a queen pays.", 1),
                move(
                  "double",
                  "bet",
                  "best",
                  "$270 is past the number they let a queen go for. It has to work two times in three, and queens are four fifths of what's left.",
                  2,
                ),
              ],
              "With more behind, the target moves up a class. Short, you could only ever fold medium pairs, and they'd gone. Deep, you can ask a queen a question it doesn't like.",
            ),
            "The hands they have are the same 53. What changed is that you've got enough chips to reach the number where they fold. That turns the big turn bet from the end of the bluff into the start of one.",
          ),
          twist(
            "ace-queen-river",
            "cards",
            "Back to $200 each. You bet $45 with [Ah Qs] instead.",
            { spot: aceQueen },
            act(
              "ace-queen-jam",
              { think: "choose", on: ["value-bet"] },
              "$135 in the middle, $133 behind. They check.",
              [
                move(
                  "check",
                  "check",
                  "wrong",
                  "You did all the work on the turn and forgot to send the bill.",
                ),
                move(
                  "half",
                  "bet",
                  "fine",
                  "Fine, but the queens that pay $65 have been paying $133.",
                  0.5,
                ),
                move(
                  "jam",
                  "allin",
                  "best",
                  "The same stubborn queens that ruined the bluff. Now they're customers.",
                ),
              ],
              "28 worse queens against 11 better hands. Everything that made the river bluff hopeless makes this easy.",
            ),
            "Their hands didn't move and neither did their habits. You swapped wanting folds for wanting calls.",
          ),
        ],
        "The turn price chooses your river opponent. Know which one you wanted before you push the chips.",
      ),
    ),
  ],
  takeaways: [
    "Before a big turn bet, name who leaves. Then ask if you needed them on the river.",
    "A bluff that got its folds on the turn is finished. Stop.",
    "Thin hands get paid by the people who care about the price. Bet them a price.",
    "More money behind lets you aim one class higher at the end.",
  ],
  drills: [
    drill(
      "river-crowd",
      undefined,
      { level: 1 },
      choice(
        "which-turn",
        { think: "predict", on: ["elastic"] },
        "You want to bluff a pair of eights off the river. This person calls a small turn bet with it and folds it to a big one. What do you bet on the turn?",
        [
          best(
            "either",
            "Small, then bluff. Or big, then stop",
            "Both fold the eights once. Pick the street.",
          ),
          wrong(
            "big-big",
            "Big, then bigger",
            "The eights leave on the turn, and the second bet goes to whoever's left.",
          ),
          wrong(
            "small-small",
            "Small, then small again",
            "They called the first small one with it.",
          ),
        ],
        "You can fold the same hand only once. A plan that tries to do it twice pays for the second try with somebody else's top pair.",
      ),
    ),
    drill(
      "after-the-turn",
      { spot: sixFive, at: TURN },
      tags(1, "turn", "in", "rec"),
      number(
        "river-pot",
        { think: "predict", on: ["spr"] },
        "You bet $45 and they call. How much will be in the middle on the river?",
        [135, 3, "$"],
        "45 + 45 + 45. And you'll have $133 behind, so the biggest thing you can say on the river is one pot. For this person that isn't enough to fold a queen, which is worth knowing now and not then.",
      ),
    ),
    drill(
      "king-ten-price",
      { spot: kingTen },
      tags(2, "turn", "in", "rec"),
      sort(
        "king-ten-callers",
        { think: "predict", on: ["elastic", "value-target"] },
        "You've got king-ten. Who changes their mind between $20 and $50?",
        { changes: "Calls $20, folds $50", calls: "Calls both" },
        [
          item("eights", "Ace-eight, nine-eight, eight-seven", "changes", "A8s, 98s, 87s"),
          item("pockets", "Nines, tens, jacks", "changes", "99-JJ"),
          item("better-kings", "King-queen, king-jack", "calls", "KQ, KJ"),
          item(
            "hearts",
            "Heart draws",
            "calls",
            "AhQh, AhJh, AhTh, QhJh, JhTh, Th9h",
            "One card to come, and they came for it.",
          ),
        ],
        "The ones that listen are all hands you beat. The ones that don't are split between draws and kings that have you beaten.",
      ),
      act(
        "king-ten-bet",
        { think: "choose", on: ["value-bet", "elastic"] },
        "$45 in the middle, and they've checked.",
        [
          move(
            "check",
            "check",
            "wrong",
            "The hearts get a free card and the eights keep their money.",
          ),
          move("small", "bet", "best", "Eights, pocket pairs and hearts all pay.", 0.5),
          move(
            "big",
            "bet",
            "wrong",
            "You keep the hearts and lose the pairs. What's left is draws and better kings.",
            1.1,
          ),
        ],
        "Charging the hearts more would be nice. It costs you 20-odd combos of worse pairs to do it.",
      ),
    ),
    drill(
      "jack-ten-stop",
      { spot: jackTen },
      tags(2, "river", "in", "reg"),
      act(
        "jack-ten-turn",
        { think: "choose", on: ["semi-bluff", "elastic"], at: TURN },
        "You were open-ended and the [2d] adds a flush draw. $45 in the middle. They fold pocket pairs to a big bet.",
        [
          move(
            "check",
            "check",
            "fine",
            "A free card with fifteen outs is no disaster. You're also passing up all the folds.",
          ),
          move(
            "small",
            "bet",
            "fine",
            "Builds the pot and keeps fours and fives in, which beat you.",
            0.33,
          ),
          move(
            "big",
            "bet",
            "best",
            "Fours through sevens leave now. When you're called you've still got fifteen outs.",
            1,
          ),
        ],
        "Jack-high doesn't beat a single one of those pairs, so every fold is a better hand leaving. And this is the street they leave on.",
      ),
      act(
        "jack-ten-river",
        { think: "choose", on: ["bluff"] },
        "They called. The [3s] misses everything. $135 in the middle, $133 behind.",
        [
          move(
            "check",
            "check",
            "best",
            "Nines, eights with a draw, and better. The pocket pairs you were after have gone.",
          ),
          move(
            "jam",
            "allin",
            "wrong",
            "It'd be aimed at top pair, and they don't fold top pair for this much.",
          ),
        ],
        "It feels like wasting a good story. The story was for pocket sixes, and pocket sixes heard it on the turn.",
      ),
    ),
    drill(
      "which-complaint",
      undefined,
      { level: 2 },
      choice(
        "fix-it",
        { think: "read", on: ["leak", "elastic"] },
        "A friend says: “I check a medium pair back on the turn and bet the river, and I get paid. I bet it big on the turn, and I only get called by better.” What's the fix?",
        [
          best(
            "smaller",
            "Bet it smaller on the turn, or keep checking it",
            "Their price got rid of the hands that pay them.",
          ),
          wrong(
            "bigger",
            "Bet it bigger, to protect it",
            "The worse hands are already folding. Now they fold faster.",
          ),
          wrong(
            "bluff-more",
            "Bluff more, since they fold so much on the turn",
            "True as well, funnily enough. But it doesn't get this hand paid.",
          ),
        ],
        "Two notes from one leak. The people who won't pay your medium pair for $45 are the same people who'll fold to your nothing for $45.",
      ),
    ),
    drill(
      "sevens-two-bets",
      { spot: sevens },
      tags(2, "river", "in", "rec"),
      act(
        "sevens-turn",
        { think: "choose", on: ["value-target"], at: TURN },
        "A set of sevens. $51 in the middle. They can't fold an ace and they fold the rest to a big bet.",
        [
          move(
            "small",
            "bet",
            "wrong",
            "It keeps nines and eights in for $15, and charges the ace, who'd have paid anything, the same.",
            0.33,
          ),
          move("big", "bet", "best", "Aces are the customers. You don't need the rest.", 1),
          move(
            "check",
            "check",
            "wrong",
            "Two bets left, one hand that always pays. Don't skip one.",
          ),
        ],
        "When the stubborn hands are the ones you beat, a price that clears out everybody else costs you very little.",
      ),
      act(
        "sevens-river",
        { think: "choose", on: ["value-bet"] },
        "They called $50. The [4c] is nothing. $151 in the middle, $225 behind.",
        [
          move("half", "bet", "fine", "You'll get called. You'd have been called for more.", 0.5),
          move("big", "bet", "best", "They've told you twice that it's an ace.", 1),
          move("check", "check", "wrong", "They haven't bet all night. You have to."),
        ],
        "Big and big is the right plan here for the same reason it was the wrong one with six-high. The hands that are left don't fold.",
      ),
    ),
    drill(
      "deep-target",
      undefined,
      { level: 3 },
      sort(
        "who-can-fold",
        { think: "predict", on: ["deep", "bluff"] },
        "The same person: middle pairs fold to a big bet, top pair folds only when it costs more than $200, sets don't fold. You bet the turn big and got called, and the pot's $135. Who can your last bet still move?",
        { nobody: "Nobody", top: "Top pair" },
        [
          item("one-thirty", "You have $133 behind", "nobody"),
          item(
            "one-eighty",
            "You have $180 behind",
            "nobody",
            undefined,
            "Close, and you'd be guessing. They've drawn the line at $200.",
          ),
          item("two-sixty", "You have $260 behind", "top"),
          item("four-thirty", "You have $430 behind", "top"),
        ],
        "The middle pairs left on the turn whatever the stacks were. So the question before the turn bet is whether your last chips can reach the next class up. At $200 stacks they nearly never can.",
      ),
    ),
    drill(
      "six-five-take-it",
      { spot: sixFiveSmall },
      tags(2, "river", "in", "rec"),
      number(
        "fifty-into-eighty-five",
        { think: "predict", on: ["break-even"] },
        "You bet $20 on the turn, they called, and you missed. $85 in the middle. You're about to bet $50. How often does it have to work?",
        [37, 2, "%"],
        "50 ÷ 135. And the pairs that fold to it are 50 combos out of 103, about 49%.",
      ),
      choice(
        "why-now-works",
        { think: "read", on: ["elastic"] },
        "The all in after the $45 turn bet was hopeless. This is a good bluff. What's the difference?",
        [
          best(
            "company",
            "The medium pairs are still in the hand",
            "You kept them with a price they liked, and now they face one they don't.",
          ),
          wrong(
            "cheaper",
            "Mostly that it's cheaper",
            "Cheaper helps. After $45, though, even a small bluff has nobody to fold.",
          ),
          wrong(
            "weak",
            "You looked weak, so they don't have a queen",
            "They've got just as many queens as before. They've also got everything else.",
          ),
        ],
        "Who's there beats how much.",
      ),
    ),
  ],
};

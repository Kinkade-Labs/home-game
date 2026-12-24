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
  whatIfDrill,
  wrong,
} from "./kit";

const NOTES =
  "Calls a small turn bet with any pair. Twice tonight they folded a middle pair to a big one and showed it. Pays a river with a queen up to about $130, and folds middle pairs to $50.";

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
const sixFiveDeepFolder = vary(sixFiveDeep, {
  id: "hard-spots.six-five-deep-queen-folder",
  villains: {
    BB: {
      notes:
        "Has faced five river bets of $250 or more with top pair or an overpair. Folded all five and showed them. Pays $130 without a murmur.",
    },
  },
});
const sixFiveSmall = vary(sixFive, {
  id: "hard-spots.six-five-small-turn",
  line: { turn: { card: "2h", acts: "BB check, BTN bet 20, BB call" } },
});
const aceQueen = vary(sixFive, { id: "hard-spots.ace-queen-big-turn", cards: "Ah Qs" });
const queenNine = vary(sixFive, { id: "hard-spots.queen-nine-turn", cards: "Qs 9s" });

const kingTen: Spot = {
  id: "hard-spots.king-ten-turn-price",
  hero: "CO",
  cards: "Kc Td",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls $25 with a pair of eights and folds it for $50. You've seen both.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 5c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "3s", acts: "BB check" },
  },
};
/** The other chair: you're the medium pair being asked to leave. */
const nines: Spot = {
  id: "hard-spots.nines-facing-the-big-turn",
  stack: 250,
  hero: "BB",
  cards: "9s 9h",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Has bet the whole pot on four turns tonight. Two top pairs, an overpair, and ace-king once.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jd 6c 3s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, CO bet 45" },
  },
};
const ninesSmall = vary(nines, {
  id: "hard-spots.nines-facing-a-small-turn",
  villains: {
    CO: {
      notes:
        "Has bet about $20 on four turns tonight. King-queen, ace-king, nine-eight and top pair. Checked three of those four rivers.",
    },
  },
  line: { turn: { card: "2h", acts: "BB check, CO bet 20" } },
});

export const oneTurnSize: Lesson = {
  id: "hard-spots.one-turn-size",
  title: "One turn bet, two complaints",
  asks: "Why do they call all my river bluffs, and never pay me when I've got something?",
  summary: "One turn price can cause both. Price it for three hands and see which ones want it.",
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
          "“Call, call, fold” showed you this for one bluff. Here we're going to give the same turn to three different hands and add up the whole plan for each.",
        ),
      ),
    ),
    step(
      "who-stays",
      "Pick who comes with you",
      { spot: sixFive, at: TURN },
      text(
        "You have [6d 5d] on [Qd 7s 4c]. A rec called $12, the [2h] is nothing, and you've got eight cards for a straight. $45 in the middle, $178 behind. Read the note on them. It has a turn price in it and two river prices.",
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
      "Six-high, every way",
      { spot: sixFive, at: TURN },
      text(
        "So what should six-five do? We ran every river against all 103 hands. When the straight comes you bet $133 in every line and queens or better pay it. When you miss, you do what the line says.",
      ),
      compare(
        ["Your plan", "Worth, from here"],
        [
          ["Check. Bet only if you hit", "$20"],
          ["$45, stop if you miss", "$24"],
          ["$20, then $50 if you miss", "$20"],
          ["$20, then stop", "$7"],
          ["$45, then all in if you miss", "−$32"],
          ["All in now", "−$32"],
        ],
      ),
      text(
        "Three of these are close and one mistake is enormous. The big turn bet is fine: it gets its folds on the turn and it's **finished**. The free card is nearly as good. The disaster is the second barrel, made at a crowd the first one already picked for its stubbornness.",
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
        "Same table, same turn, and you're holding [Qs 9s]. Top pair, a bit thin. With your cards out of the deck, 50 worse hands call $20 and only two call $45. The better ones, 35 of them, call either.",
      ),
      compare(
        ["Your plan", "Worth, from here"],
        [
          ["$20, then $40", "$33"],
          ["Check, then $25", "$28"],
          ["Check it down", "$25"],
          ["$45, then check", "$12"],
        ],
        "Middle pairs call $20, $25 and $40. They fold $45 and up on the turn.",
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
              "Keeps the medium pairs in, and you can bet the river. About $5 behind the small bet.",
            ),
            move(
              "small",
              "bet",
              "best",
              "The hands you beat are the ones who care about the price. Give them one they've said yes to.",
              0.45,
            ),
            move("big", "bet", "wrong", "Two hands you beat call this, and 35 you don't.", 1),
            move("jam", "allin", "wrong", "The same 37 callers, for four times the money."),
          ],
          "“Nobody ever pays me” is often this bet. They were going to pay $20. You asked for $45, they left, and the ones who said yes had you beaten. It's worse than never betting at all.",
        ),
      ),
    ),
    step(
      "ace-queen",
      "And ace-queen, which surprises people",
      { spot: aceQueen, at: TURN },
      text(
        "Swap the nine for an ace. Now you beat most of what stays: 28 worse queens against 11 sets and two pairs. Surely this is the hand that wants the big one.\n\nIt doesn't much care. Queens pay you the river either way. Betting $45 gets $25 more out of them now. Betting $20 gets $20 out of every pair that would have left. What tips it is how many of those pairs there are.",
      ),
      compare(
        ["Pairs in their hand", "$45, then all in", "$20, then $133"],
        [
          ["48, like this one", "$66", "$65"],
          ["24", "$74", "$72"],
          ["12", "$81", "$76"],
        ],
        "The same 28 queens and 11 better hands in each row.",
      ),
      ask(
        choice(
          "who-cares",
          { think: "read", on: ["elastic", "value-target"] },
          "So for which of the three hands does the turn price matter most?",
          [
            best(
              "nine",
              "Queen-nine",
              "$33 against $12. Everything that pays it is price-sensitive.",
            ),
            wrong("ace", "Ace-queen", "A dollar apart against this person."),
            wrong(
              "six",
              "Six-five",
              "$24 against $20, as long as you stop. What you do on the river matters far more.",
            ),
          ],
          "Strong top pairs have customers at every price. The thin one only has customers at $20. That's the hand to be careful with, and it's the one people bet big “to protect”.",
        ),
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
              move("small", "bet", "wrong", "A queen pays this without thinking.", 0.37),
              move(
                "jam",
                "allin",
                "wrong",
                "It needs to work half the time. Queens and better are all that's left, and $133 is a price a queen pays.",
              ),
            ],
            "The deuce took a couple of their sets, so it's 42 queens and nine better hands. None of them fold for what you've got.",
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
              "$85 in the middle, $158 behind. They check. Middle pairs fold to $50.",
              [
                move("check", "check", "wrong", "You kept 50 pairs in for exactly this."),
                move(
                  "fifty",
                  "bet",
                  "best",
                  "Needs 37%. The pairs are 50 of the 101 hands left.",
                  0.6,
                ),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "The same pairs would fold to $50. The queens would like $158, please.",
                ),
              ],
              "It wins $85 half the time and loses $50 the other half: about $17 a go. You only need a price that beats a pair of sevens.",
            ),
            "The river bluff was wrong after $45 and right after $20. Nothing about the river changed. The turn price decided who was sitting there.",
          ),
          twist(
            "deep",
            "depth",
            "Back to the $45 turn bet. You both started with $500, not $200. All you know about big rivers is that they pay up to about $130.",
            { spot: sixFiveDeep },
            act(
              "deep-river",
              { think: "choose", on: ["overbet", "bluff"] },
              "$135 in the middle, $433 behind. They check.",
              [
                move("check", "check", "best", "You've never seen this person asked for more."),
                move("pot", "bet", "wrong", "$135 is still a price a queen pays.", 1),
                move(
                  "double",
                  "bet",
                  "wrong",
                  "$270 needs 34 folds in 51 to break even. You'd be guessing about 42 queens.",
                  2,
                ),
              ],
              "More chips give you a bigger question to ask. They don't tell you the answer. “They'd have to fold for $270” isn't something you've seen.",
            ),
            "The stacks tripled and the play stayed put, because nothing you know about them reaches that far.",
          ),
          twist(
            "queen-folder",
            "player",
            "Still $500 deep, but you know this one better. Five river bets of $250 or more against their top pairs and overpairs: five folds, all shown.",
            { spot: sixFiveDeepFolder },
            act(
              "deep-folder",
              { think: "choose", on: ["overbet", "bluff"] },
              "$135 in the middle, $433 behind. They check.",
              [
                move(
                  "check",
                  "check",
                  "fine",
                  "Loses nothing. You're leaving a good bluff behind.",
                ),
                move("pot", "bet", "wrong", "They pay $130. That's in the note too.", 1),
                move(
                  "double",
                  "bet",
                  "best",
                  "It needs 35 of the 42 queens to show a profit. Five in five is as good as notes get.",
                  2,
                ),
                move(
                  "jam",
                  "allin",
                  "wrong",
                  "It folds the same queens as $270 does, and loses $163 more to the nine that call.",
                ),
              ],
              "If every queen goes you make about $64 a hand. At 35 queens it's $8, and at 34 it's nothing. You need five in six, so one stubborn queen in the note would have me checking.",
            ),
            "Same cards, same stacks, same 51 hands. A record of folds at that price is what turned the big turn bet from the end of a bluff into the start of one.",
            { from: "last" },
          ),
        ],
        "The turn price chooses your river opponent. Only bluff them if you've seen that opponent fold at a price you can reach.",
      ),
    ),
  ],
  takeaways: [
    "Before a big turn bet, name who leaves. Then ask if you needed them on the river.",
    "A bluff that got its folds on the turn is finished. Stop.",
    "Thin hands get paid by the people who care about the price. Bet them a price.",
    "More chips let you ask a bigger question. You still need to have heard the answer before.",
  ],
  drills: [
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
        "You've got king-ten. Who changes their mind between $25 and $50?",
        { changes: "Calls $25, folds $50", calls: "Calls both" },
        [
          item("eights", "Eights", "changes", "A8s, 98s, 87s, T8s, J8s"),
          item("pockets", "Sixes to jacks", "changes", "99-JJ, 77, 66"),
          item("better-kings", "King-queen, king-jack", "calls", "KQ, KJ"),
          item(
            "hearts",
            "Heart draws",
            "calls",
            "AhQh, AhJh, AhTh, QhJh, QhTh, JhTh, Th9h",
            "One card to come, and they came for it.",
          ),
          item("two-pair", "Sets, king-eight", "calls", "88, 55, 33, K8s"),
        ],
        "41 hands listen to the price and you beat all of them. Of the 34 that don't listen, you're only ahead of the hearts.",
      ),
      act(
        "king-ten-bet",
        { think: "choose", on: ["value-bet", "elastic"] },
        "$45 in the middle, and they've checked.",
        [
          move(
            "check",
            "check",
            "fine",
            "Bet the river and you'll do all right. It's about $5 less.",
          ),
          move(
            "small",
            "bet",
            "best",
            "Eights, pocket pairs and hearts all pay, and pay again.",
            0.5,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "You keep the hearts and lose the pairs. What's left is draws and better kings.",
            1.1,
          ),
        ],
        "$25 now and $30 on the river is worth about $36 from here. Checking and betting $30 on the river makes $31. A $50 bet makes $15.",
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
      "queens-that-go",
      undefined,
      { level: 3 },
      number(
        "queens-needed",
        { think: "predict", on: ["break-even", "overbet"] },
        "River, $135 in the middle. They've got 42 queens and nine hands that won't fold. You bet $200 this time. How many of the queens have to go for you to break even?",
        [30, 1, "combos"],
        "200 ÷ 335 is 60%, and 60% of 51 is 30½. So 30 loses a few dollars and 31 wins. At $270 it was 34. A smaller bluff needs fewer folds, if the queens fold for it at all.",
      ),
    ),
    drill(
      "flip-the-plan",
      undefined,
      { level: 3 },
      choice(
        "fewer-pairs",
        { think: "predict", on: ["elastic", "value-target"] },
        "Ace-queen on [Qd 7s 4c 2h] again. This time it's someone who folds everything but a queen, a set or tens and jacks on the flop. Which turn bet moves up?",
        [
          best(
            "big",
            "The big one",
            "The small bet was for the pairs, and most of the pairs never got here.",
          ),
          wrong("small", "The small one", "It's for keeping people in. Who's left to keep?"),
          wrong(
            "same",
            "Neither, my hand hasn't changed",
            "Theirs has. That's what you're betting at.",
          ),
        ],
        "With 48 pairs the two plans were a dollar apart. With 12 the big one's about $4 better. Tighter flop callers mean you've already done the filtering.",
      ),
    ),
    drill(
      "the-other-chair",
      { spot: nines },
      tags(2, "turn", "out", "reg"),
      choice(
        "how-much-air",
        { think: "read", on: ["bluff-catcher", "combo"] },
        "Now you're the medium pair. They bet the whole pot. Against 75 jacks, overpairs and sets you win about 4% of the time. You need 33%. Which missed hands have to be betting for you to call?",
        [
          best(
            "all-three",
            "Ace-king, ace-queen and king-queen, all of them",
            "48 combos gets you to 36%.",
          ),
          wrong("two", "Ace-king and ace-queen", "32 combos is 29%. Not quite."),
          wrong("one", "Ace-king", "16 combos is 19%."),
        ],
        "The price is a third, and you only beat hands with nothing. It takes all the big cards, every time.",
      ),
      act(
        "nines-big-turn",
        { think: "choose", on: ["bluff-catcher", "elastic"] },
        "Four of these pot-size turn bets tonight, and one of them was ace-king. $45 to call, $90 in the middle.",
        [
          move(
            "fold",
            "fold",
            "best",
            "One miss in four. You need more than one in three, and there's a river.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "You'd need them to be firing all their big cards, and to stop on the river.",
          ),
          move("raise", "allin", "wrong", "Jacks aren't leaving, and ace-king was losing to you."),
        ],
        "Folding here is right, and it's exactly what makes their big turn bet a good bluff. Notice how it feels from this side.",
      ),
    ),
    whatIfDrill(
      "nines-run",
      { level: 2, players: ["reg"], street: "turn", position: "out", pot: "single" },
      whatIf(
        "nines-prices",
        "Pocket nines, two prices",
        {
          table: { spot: nines },
          question: act(
            "nines-start",
            { think: "choose", on: ["bluff-catcher"] },
            "[Jd 6c 3s 2h]. $45 into $45, from someone who shows up with it three times in four.",
            [
              move("fold", "fold", "best", "Not enough misses for a third."),
              move("call", "call", "wrong", "Too dear for a hand that only beats nothing."),
            ],
            "33% needed, about 25% there.",
          ),
        },
        [
          twist(
            "small-bettor",
            "player",
            "Another reg, who bets about $20 on turns. Four seen: king-queen, ace-king, nine-eight and one top pair. Mostly checks the river.",
            {
              spot: vary(nines, {
                id: "hard-spots.nines-other-reg-big",
                villains: ninesSmall.villains,
              }),
            },
            act(
              "small-bettor-big",
              { think: "read", on: ["bluff-catcher", "read"] },
              "But this time they've bet $45.",
              [
                move("fold", "fold", "best", "You know about their $20 bets. This isn't one."),
                move("call", "call", "wrong", "“They bet turns light” was about a different size."),
              ],
              "Four notes, all of them about $20. A change of size is information too, and it usually isn't good news.",
            ),
            "The person got looser and the answer stayed the same. The read doesn't cover this bet.",
          ),
          twist(
            "small-price",
            "size",
            "Same reg, and now it's the usual $20.",
            { spot: ninesSmall },
            act(
              "nines-small-turn",
              { think: "choose", on: ["bluff-catcher", "pot-odds"] },
              "$20 to call, $65 in the middle.",
              [
                move("fold", "fold", "wrong", "This is their bet with king-queen."),
                move(
                  "call",
                  "call",
                  "best",
                  "24% needed, three misses in four seen, and a quiet river.",
                ),
                move("raise", "raise", "wrong", "It folds the misses you were beating.", 0.8),
              ],
              "Cheaper, and full of hands you beat. Medium pairs like yours are why the small bet gets paid when they do have it.",
            ),
            "Same nines. The size told you which hands were betting, and the notes told you what the size means.",
            { from: "last" },
          ),
        ],
        "The bettor picks who stays. When you're the pair, check which of their bets your read is about.",
      ),
    ),
  ],
};

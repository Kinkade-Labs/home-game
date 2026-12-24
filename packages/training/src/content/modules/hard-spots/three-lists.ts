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
        "Pays rivers with one pair. Checks behind with one pair, and checks behind when they've missed. The three rivers they bet were trips or better.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kc 8s 5d", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, CO check" },
    river: { card: "2c", acts: "" },
  },
};
const straightStabber = vary(straight, {
  id: "hard-spots.seven-six-stabber",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Checked to on two rivers tonight. Bet both: ace-queen that missed, then king-queen, and called a raise with the king-queen.",
    },
  },
});
const straightKing = vary(straight, {
  id: "hard-spots.seven-six-king-river",
  line: { river: { card: "Kd", acts: "" } },
});
const kingJack = vary(straight, { id: "hard-spots.king-jack-first-on-river", cards: "Kh Jh" });

/** Top pair into two callers, and one of them wakes up. */
const aceTen: Spot = {
  id: "hard-spots.ace-ten-two-callers",
  stack: 250,
  hero: "BTN",
  cards: "Ad Tc",
  villains: {
    UTG: {
      type: "station",
      notes:
        "Has raised twice after the flop tonight: a set, and a straight. Called with everything else.",
    },
    BB: { type: "rec", notes: "Calls two streets with a pair or a draw." },
  },
  line: {
    pre: "UTG call, BTN raise 12, BB call, UTG call",
    flop: { cards: "Th 8s 4s", acts: "BB check, UTG check, BTN bet 20, BB call, UTG call" },
    turn: { card: "2d", acts: "BB check, UTG check, BTN bet 50, BB fold, UTG raise 150" },
  },
};
const aceTenBet = { spot: aceTen, at: { street: "turn", acts: 2 } } as const;

const trips: Spot = {
  id: "hard-spots.nine-eight-trips-first",
  hero: "BB",
  cards: "9d 8d",
  villains: {
    CO: {
      type: "rec",
      notes: "When the river pairs their king or ace they bet it, and they don't fold it after.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9s 5c 2h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, CO check" },
    river: { card: "Kd", acts: "" },
  },
};
const flushStation: Spot = {
  id: "hard-spots.jack-nine-flush-first",
  hero: "BB",
  cards: "Jh 9h",
  villains: {
    BTN: { type: "station", notes: "Calls every street. Hasn't bet a river tonight." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 7h 3c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "3s", acts: "BB check, BTN check" },
    river: { card: "4h", acts: "" },
  },
};
const lastWithIt: Spot = {
  id: "hard-spots.sixes-last-on-river",
  hero: "BTN",
  cards: "6h 6d",
  villains: { BB: { type: "maniac", notes: "Bets most rivers. Raises when somebody looks weak." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 6s 2c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Qc", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "4h", acts: "BB check" },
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
      notes: "Checked a turn behind twice tonight, then bet both rivers with nothing.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 8h 4c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "3d", acts: "BB check, CO check" },
    river: { card: "6s", acts: "" },
  },
};
const fives: Spot = {
  id: "hard-spots.fives-whole-hand",
  stack: 250,
  hero: "BB",
  cards: "5h 5c",
  villains: {
    HJ: {
      type: "rec",
      notes:
        "Bets a good pair twice, then checks the river and hopes. Calls when it's bet at them.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kd 9s 5s", acts: "BB check, HJ bet 15, BB raise 50, HJ call" },
    turn: { card: "2h", acts: "BB bet 60, HJ call" },
    river: { card: "Ts", acts: "" },
  },
};

export const threeLists: Lesson = {
  id: "hard-spots.three-lists",
  title: "Who makes the next bet?",
  asks: "I've got it, and I'm first on the river. Do I bet, or do I let them?",
  summary:
    "Hands that pay, hands that bet, and hands that do both. Count all three before you act.",
  teaches: ["inducing"],
  steps: [
    step(
      "straight",
      "You've got it. Now what?",
      { spot: straight },
      text(
        "You called $10 in the big blind with [7s 6s] and $12 on the flop. The [9h] made you a straight, you checked, and the cutoff checked behind. The river's a deuce. Nothing beats you.\n\n$45 in the middle, and you're first. Leading feels greedy. Checking feels clever. Neither of those is a reason.",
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
              "It needs them to bet, and you've never seen them bet a river without trips. They'll turn over king-queen, say nice hand, and you'll have won $45.",
            ),
            move(
              "bet",
              "bet",
              "best",
              "This person pays and doesn't bet. So the bet has to be yours.",
              0.66,
            ),
            move(
              "huge",
              "bet",
              "wrong",
              "Somebody might look you up for $90, but one pair is what's paying here, and it was paying $30.",
              2,
            ),
          ],
          "The question isn't whether you're strong enough to check-raise. It's who puts in the next bet. With this person, it's you or nobody.",
        ),
      ),
    ),
    step(
      "lists",
      "Three lists, not one",
      { spot: straight },
      text(
        "Most of us ask one thing about the hands we beat: **would it call if I bet?** There's a second question with a different answer: **would it bet if I check?**\n\nThen the good one: **would it do both?** That last group bets, gets raised, and calls the raise too.",
      ),
      ask(
        sort(
          "sort-lists",
          { think: "predict", on: ["inducing", "value-target"] },
          "Forget this particular person for a moment. What does an average player do with each of these on [Kc 8s 5d 9h 2c]?",
          { pays: "Pays if you bet", bets: "Bets if you check", both: "Bets, then calls a raise" },
          [
            item(
              "pairs",
              "Tens, jacks and queens",
              "pays",
              "TT-QQ",
              "They want to see your cards and they don't want to pay much for it.",
            ),
            item("small", "Ace-nine, ace-eight, nine-eight", "pays", "A9s, A8s, 98s"),
            item(
              "weak-kings",
              "King-ten, king-nine",
              ["pays", "both"],
              "KT, K9s",
              "Some bet it for a little. Most would like the hand to be over.",
            ),
            item(
              "misses",
              "Ace-jack, ace-ten, queen-jack and friends",
              "bets",
              "AJ, AT, QJs, QTs, JTs",
              "They fold to a bet. The only money they ever put in is a bluff.",
            ),
            item(
              "good-kings",
              "King-queen and king-jack",
              "both",
              "KQ, KJ",
              "Checked the turn, happy to bet the river, and not going anywhere for one raise.",
            ),
          ],
          "About 40 combos only pay, 44 only bet, and 24 do both. Your bet collects from the first and third lists. Your check collects from the second and third. The third list decides close ones, because it can pay you twice.",
        ),
      ),
    ),
    step(
      "price-them",
      "Put dollars on it",
      { spot: straight },
      text(
        "Say you'd lead $30. If you check and they bet $30, you'd raise to $100. You win the $45 whatever happens, so count only what's extra.",
      ),
      compare(
        ["Their hand", "You lead $30", "You check, then raise"],
        [
          ["Only pays (40)", "$30", "$0"],
          ["Only bets (44)", "$0", "$30, if they bet it"],
          ["Does both (24)", "$30", "$100, if they bet it"],
        ],
      ),
      sums(
        "Per hand they could have",
        ["Lead, and everything that pays does", "(40 + 24) * 30 / 108", 18, "$"],
        ["Check to somebody who bets the lot", "(44 * 30 + 24 * 100) / 108", 34, "$"],
        ["Check to somebody who only bets the good kings", "24 * 100 / 108", 22, "$"],
        ["The person in this seat bets neither", "0 * 100 / 108", 0, "$"],
      ),
      text(
        "Look at the third line. No bluffs in it at all, and checking still wins. People talk about checking to catch bluffs. Often you're really checking to raise a decent hand that was going to bet itself.",
      ),
      ask(
        choice(
          "what-you-need",
          { think: "predict", on: ["inducing", "read"] },
          "You're thinking of checking this straight to a stranger. What would you most like to have seen them do?",
          [
            best(
              "bet-top-pair",
              "Check a turn, then bet top pair on the river",
              "That's the list that pays $100. If you know that, you can stop worrying about whether they bluff.",
            ),
            fine(
              "bluff",
              "Show a river bluff an hour ago",
              "Good to know. It gets you $30 from hands that then fold.",
            ),
            wrong(
              "loose",
              "Play two hands in three",
              "That says a lot of hands arrive. It doesn't say any of them bet.",
            ),
          ],
          "“Loose” is about how many hands they start with. Betting when checked to is a separate habit, and plenty of loose people haven't got it.",
        ),
      ),
    ),
    step(
      "bet-and-fold",
      "One read, two plays",
      aceTenBet,
      text(
        "The lists also tell you when a bet is safe to make with a hand that isn't the best one. You raised a limp with [Ad Tc], two people called, and two people called $20 on [Th 8s 4s]. The turn's the [2d] and they check.\n\nWorse tens pay. Eights pay. Every flush draw and {gutshot} pays. And your notes say the station raises with a set or a straight and calls with the rest.",
      ),
      ask(
        act(
          "bet-turn",
          { think: "choose", on: ["value-bet", "inducing"] },
          "$97 in the middle, two people in, both have checked.",
          [
            move(
              "check",
              "check",
              "wrong",
              "Nobody here bets for you. A check gives two people a free spade.",
            ),
            move(
              "bet",
              "bet",
              "best",
              "The paying list is long, and you'll know straight away if you're beaten.",
              0.5,
            ),
            move(
              "jam",
              "allin",
              "wrong",
              "Now the eights and the gutshots leave, and the hands you're scared of don't.",
            ),
          ],
          "Two facts about them, and you need both. They call with worse, so there's money in it. They don't raise without the goods, so the bet can't get you into trouble.",
        ),
      ),
    ),
    step(
      "then-it-happens",
      "And then they raise",
      { spot: aceTen },
      text(
        "You bet $50, the big blind folds, and the station makes it $150. You liked your hand ten seconds ago.",
      ),
      ask(
        act(
          "fold-turn",
          { think: "choose", on: ["value-bet", "bluff-catcher"] },
          "$100 to call. There's $297 out there.",
          [
            move("fold", "fold", "best", "You bet because they only raise with it. They raised."),
            move(
              "call",
              "call",
              "wrong",
              "You need to win one time in four. Against sets and ten-eight you win about one in thirty-seven.",
            ),
            move(
              "jam",
              "allin",
              "wrong",
              "The one group that raises is the one group that never folds.",
            ),
          ],
          "It isn't a tough fold. You made the bet on the strength of this sentence: they raise with a set or a straight. If you call now, you're saying the sentence was true when it suited you.",
        ),
      ),
      trap(
        "Two different stories",
        "“They never bluff, so I can bet thin” and then “but it could be a draw, so I call.” Pick one. If you really think they raise draws, that's fine, but then the bet was riskier than you thought.",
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
            "First to act on the river, $45 in the middle.",
            [
              move(
                "check",
                "check",
                "wrong",
                "Three lists, and with this person two of them are empty.",
              ),
              move("bet", "bet", "best", "Collect from everything that pays.", 0.66),
            ],
            "The paying list is the only one with anything on it.",
          ),
        },
        [
          twist(
            "stabber",
            "player",
            "Same cards, same board. This one has been checked to on two rivers and bet both, once with ace-queen that missed and once with king-queen. They called a raise with the king-queen.",
            { spot: straightStabber },
            act(
              "stabber-move",
              { think: "choose", on: ["inducing", "check-raise"] },
              "$45, you're first.",
              [
                move(
                  "check",
                  "check",
                  "best",
                  "You've seen both of the lists you want. Check, then raise.",
                ),
                move(
                  "bet",
                  "bet",
                  "fine",
                  "You'll get paid by the pairs. You've let the misses off, and the good kings pay once when they'd have paid twice.",
                  0.66,
                ),
              ],
              "Both habits are on the record, from the same person. That's as good as it gets.",
            ),
            "What they could have is nearly the same. Who bets it changed, and that moved you from leading to waiting.",
          ),
          twist(
            "king-river",
            "board",
            "Back to the quiet one who only bets trips or better. But the river's the [Kd].",
            { spot: straightKing },
            act(
              "king-move",
              { think: "choose", on: ["inducing", "check-raise"] },
              "[Kc 8s 5d 9h Kd]. $45, you're first.",
              [
                move(
                  "check",
                  "check",
                  "best",
                  "Every king they had just became a hand they bet, and one they won't fold.",
                ),
                move(
                  "bet",
                  "bet",
                  "fine",
                  "Fine, and the pocket pairs may still pay. It gives up the raise on 24 combos of trips.",
                  0.66,
                ),
              ],
              "King-queen, king-jack and king-ten were hands this person checked. Now they're trips, and trips are the one thing they do bet. 24 combos at $100 beats 50 combos at $30. A few full houses have turned up too, so if your raise gets raised, stop there.",
            ),
            "The person didn't change at all. The card moved their kings from the first list to the third, so the same habit now says check.",
          ),
          twist(
            "king-jack",
            "cards",
            "Back to the deuce and the quiet one. You've got [Kh Jh] instead of the straight.",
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
                  "You'd win the pots you're winning and nothing more. They don't bet worse.",
                ),
                move(
                  "bet",
                  "bet",
                  "best",
                  "Same lead. Tens, jacks, queens and worse kings pay. If they raise, throw it away.",
                  0.5,
                ),
                move(
                  "big",
                  "bet",
                  "wrong",
                  "Pocket tens aren't paying $70. Now it's mostly king-queen looking at you.",
                  1.5,
                ),
              ],
              "Around 30 worse combos pay and ten better ones do. You didn't need the nuts to lead. You needed a list that pays and doesn't bet.",
            ),
            "The bet stayed. What changed is the answer to a raise: with the straight you're delighted, with king-jack you're done.",
          ),
        ],
        "Your hand never told you whether to check. Their habits did, and once, the river card did.",
      ),
    ),
  ],
  takeaways: [
    "Three lists: pays if I bet, bets if I check, does both.",
    "The best reason to check a big hand is a decent hand that bets and then calls a raise.",
    "People who call but never raise light let you bet thin, and tell you when to fold.",
    "A new card can move a hand from one list to another.",
  ],
  drills: [
    drill(
      "trips-king",
      { spot: trips },
      tags(2, "river", "out", "rec"),
      sort(
        "trips-lists",
        { think: "predict", on: ["inducing"] },
        "You turned trips and it checked through. Where does each group go on the [Kd]?",
        { pays: "Pays, won't bet", bets: "Bets, won't pay", both: "Does both" },
        [
          item(
            "kings",
            "Ace-king, king-queen, king-jack",
            "both",
            "AK, KQ, KJ",
            "It's a brand-new top pair, and they've been waiting all hand for one.",
          ),
          item(
            "pockets",
            "Tens, jacks, queens",
            "pays",
            "TT-QQ",
            "The king took the fun out of it. They'll call something small.",
          ),
          item(
            "misses",
            "Ace-queen, queen-jack, jack-ten",
            "bets",
            "AQ, QJs, JTs",
            "If anybody bluffs, it's these.",
          ),
        ],
        "36 combos made a king on this river and only 18 are stuck in the middle. When a card builds the third list for you, let it work.",
      ),
      act(
        "trips-move",
        { think: "choose", on: ["check-raise", "inducing"] },
        "$45 in the middle, you're first.",
        [
          move(
            "check",
            "check",
            "best",
            "They bet their new kings and don't fold them. Check, then raise.",
          ),
          move("bet", "bet", "fine", "Kings pay this too. You give up the second payment.", 0.66),
        ],
        "The note is about exactly this card. Use it.",
      ),
    ),
    drill(
      "flush-station",
      { spot: flushStation },
      tags(1, "river", "out", "station"),
      act(
        "flush-move",
        { think: "choose", on: ["value-bet", "inducing"] },
        "The [4h] gets you there. $41 in the middle.",
        [
          move(
            "check",
            "check",
            "wrong",
            "They haven't bet a river all night. Yours won't be the first.",
          ),
          move(
            "small",
            "bet",
            "wrong",
            "They call with a pair of sevens. Ask for more than this.",
            0.33,
          ),
          move("bet", "bet", "best", "One full list and two empty ones. Bet, and bet properly.", 1),
        ],
        "A calling station has a huge first list and nothing on the other two. You'll never need to be clever with them.",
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
        "40 calls of $30 is $1,200, and that's 30 bluffs of $40. So 30 of the 50: six missed draws in ten. Most people at our table don't bluff that often. Without some third-list hands in there, lead.",
      ),
    ),
    drill(
      "which-evidence",
      undefined,
      { level: 2 },
      pick(
        "checks-worth",
        { think: "read", on: ["read", "inducing"] },
        "You want to check a monster and raise. Which of these makes you more confident?",
        [
          yes("top-pair", "They bet top pair on a river after checking the turn"),
          yes("called-raise", "They bet, got check-raised, and called with two pair"),
          no(
            "limps",
            "They limp nearly every hand",
            "That's about getting into pots. It says nothing about betting.",
          ),
          no(
            "calls",
            "They called three streets with a pair of eights",
            "Great customer, for your own bets. That's the first list.",
          ),
          yes("ace-high", "Everybody checked to them and they bet ace-high"),
        ],
        "Three of them are about betting. The other two are about calling and turning up, and people mix those up all night.",
      ),
    ),
    drill(
      "last-to-act",
      { spot: lastWithIt },
      tags(1, "river", "in", "maniac"),
      act(
        "last-move",
        { think: "choose", on: ["value-bet", "inducing"] },
        "A maniac checks to you on the river. $105 in the middle and you've got a set.",
        [
          move(
            "check",
            "check",
            "wrong",
            "You're last. Check and the hand's over: there's nobody left to bluff at you.",
          ),
          move("bet", "bet", "best", "They can still call, and this one can still raise.", 0.75),
        ],
        "“Let the maniac bet” only works while they've got a turn left. In the last seat on the river, a check is just a check.",
      ),
    ),
    drill(
      "top-pair-maniac",
      { spot: queenTen },
      tags(2, "river", "out", "maniac"),
      act(
        "queen-ten-move",
        { think: "choose", on: ["inducing", "bluff-catcher"] },
        "They checked the turn behind. $51 in the middle, you're first with top pair.",
        [
          move(
            "check",
            "check",
            "best",
            "Missed hearts and jack-ten fold to your bet and make their own. Check, then call.",
          ),
          move(
            "bet",
            "bet",
            "fine",
            "Eights and worse queens pay. You lose the hands this person is best at bluffing with.",
            0.5,
          ),
        ],
        "A top pair with a modest kicker can't check-raise, but it can check and call. Count what bets. They've bet both rivers after this exact line, so the second list is the full one.",
      ),
      choice(
        "queen-ten-plan",
        { think: "predict", on: ["check-raise", "bluff-catcher"] },
        "You check and they bet $40. Why not raise?",
        [
          best(
            "folds-worse",
            "Worse hands fold and better ones don't",
            "The bluffs have already put in all the money they've got to give.",
          ),
          wrong(
            "scared",
            "They might have a set, and a raise would be reckless",
            "They might. It isn't the reason. The raise is bad even when you're ahead.",
          ),
          wrong(
            "price",
            "The price on a call is too good to pass up",
            "It's a good price. That's a reason to call over folding. It isn't a reason against raising.",
          ),
        ],
        "Your straight could raise because of king-queen, which calls. Ask who's on the third list for queen-ten. Queen-nine, perhaps, and that's about it.",
      ),
    ),
    drill(
      "they-folded",
      undefined,
      { level: 1 },
      choice(
        "raise-got-folds",
        { think: "goal", on: ["check-raise", "inducing"] },
        "You checked a full house on the river, they bet $40, you raised to $130 and they folded ace-high. “Should've just bet,” says the person next to you. Should you?",
        [
          best(
            "forty",
            "No. Ace-high wasn't going to call",
            "It was on the second list, and it gave you $40. That's the only way to collect from that one.",
          ),
          wrong(
            "yes",
            "Yes. You wanted a call and you got a fold",
            "From a different hand, maybe. This one folds to any bet you make.",
          ),
          wrong(
            "call",
            "No, but I should have only called their $40",
            "Same $40 from ace-high. The raise is for the times it's a decent pair.",
          ),
        ],
        "A check-raise that gets a fold still won a bet. Judge it against what your own bet would have won from that hand, which is nothing.",
      ),
    ),
    drill(
      "fives-out-loud",
      { spot: fives },
      tags(3, "river", "out", "rec"),
      act(
        "fives-flop",
        { think: "choose", on: ["check-raise"], at: { street: "flop", acts: 2 } },
        "Bottom set on a wet flop. They bet $15 into $21.",
        [
          move(
            "call",
            "call",
            "fine",
            "It keeps everything in. It also gives spades and queen-jack a cheap card.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "They've already bet, so the hands you want are awake. Kings and draws pay now.",
            0.68,
          ),
          move("fold", "fold", "wrong", "You flopped a set."),
        ],
        "They started the pot. Good kings and spade draws are on the list that bets and calls a raise.",
      ),
      act(
        "fives-turn",
        { think: "choose", on: ["value-bet"], at: { street: "turn", acts: 0 } },
        "They called $50. The [2h] changes nothing. $121 in the middle, $190 behind.",
        [
          move(
            "check",
            "check",
            "wrong",
            "They've met a raise. Next time they'd like to see a free card.",
          ),
          move(
            "bet",
            "bet",
            "best",
            "After a raise most people stop betting and carry on calling. It's your turn to do it.",
            0.5,
          ),
        ],
        "The same king was on the third list a street ago. Your raise moved it to the first one: it pays, and it won't bet any more.",
      ),
      act(
        "fives-river",
        { think: "choose", on: ["inducing", "value-bet"] },
        "The [Ts] puts a third spade out there. $241 in the middle, $130 behind.",
        [
          move(
            "check",
            "check",
            "wrong",
            "Kings check behind and you've saved them $130. If they've got the flush, you were calling anyway.",
          ),
          move(
            "jam",
            "allin",
            "best",
            "They check good pairs on rivers and call when it's bet at them. That's your instruction.",
          ),
        ],
        "You might lose to a flush. You'd lose to it by checking, too, because at this price you'd never fold a set. So the only thing the check changes is what kings pay you.",
      ),
    ),
  ],
};

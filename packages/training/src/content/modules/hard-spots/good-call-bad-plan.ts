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

/** A small flush, the board pairs, you bet to get paid and they put you all in. */
const flush: Spot = {
  id: "hard-spots.nine-high-flush-jammed",
  stack: 300,
  hero: "BTN",
  cards: "9s 8s",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Folded king-jack face up to $35 on a flush board. An hour ago they shoved a river holding only the ace of the flush suit, and got called.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 7s 4d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "7d", acts: "BB check, BTN bet 40, BB allin" },
  },
};
const BEFORE = { street: "river", acts: 1 } as const;
const flushRec = vary(flush, {
  id: "hard-spots.nine-high-flush-rec",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Paid $45 with king-ten on a flush board tonight. Has raised one river, and it was a full house.",
    },
  },
});
const nutFlush = vary(flush, { id: "hard-spots.ace-high-flush-paired", cards: "As 8s" });

const jacksUp: Spot = {
  id: "hard-spots.ace-jack-paired-river",
  hero: "BTN",
  cards: "Ac Jd",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Turns missed draws into river raises when somebody bets small. You've called two of them.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8c 4d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Qh", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "8s", acts: "BB check" },
  },
};
const kingQueen: Spot = {
  id: "hard-spots.king-queen-paired-nine",
  stack: 250,
  hero: "BTN",
  cards: "Kh Qd",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Called a river with ace-high to “keep you honest”. Raises rivers with a full house, by the look of it, and nothing else.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9d 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, BTN check" },
    river: { card: "2s", acts: "BB check" },
  },
};
const kingQueenRaised = vary(kingQueen, {
  id: "hard-spots.king-queen-paired-nine-raised",
  line: { river: { card: "2s", acts: "BB check, BTN bet 25, BB raise 90" } },
});
const tens: Spot = {
  id: "hard-spots.tens-full-inducing",
  stack: 250,
  hero: "BTN",
  cards: "Th Td",
  villains: {
    CO: {
      type: "maniac",
      notes: "Raises small bets with anything. Folds when you bet like you mean it.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Tc 6h 3h", acts: "CO bet 12, BTN call" },
    turn: { card: "Qs", acts: "CO bet 25, BTN call" },
    river: { card: "6s", acts: "CO check" },
  },
};
const aceNine: Spot = {
  id: "hard-spots.ace-nine-whole-plan",
  stack: 250,
  hero: "CO",
  cards: "As 9s",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Check-raises rivers with the goods and with missed draws, about equally. Folds one pair to river bets.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9d 6h 5h", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "Kc", acts: "BB check, CO check" },
    river: { card: "9c", acts: "BB check" },
  },
};

export const goodCallBadPlan: Lesson = {
  id: "hard-spots.good-call-bad-plan",
  title: "The call was fine. The bet wasn't",
  asks: "I bet small to get raised, they raised, I called. Wasn't that the plan?",
  summary: "A call only has to beat its price. The bet that got you there has to beat checking.",
  teaches: ["inducing", "ev"],
  steps: [
    step(
      "jammed",
      "Just what you wanted, sort of",
      { spot: flush },
      text(
        "You raise [9s 8s] on the button and a reg calls. You bet the flop, make your flush on the [2s] and bet again. The [7d] pairs the board. They check.\n\nYou bet $40, partly to get paid and partly hoping they'd do something silly. They move all in. $208 more.",
      ),
      ask(
        act(
          "call-it",
          { think: "choose", on: ["bluff-catcher", "inducing"] },
          "$208 to call. There's $393 in the middle, and you know what they shoved with an hour ago.",
          [
            move(
              "fold",
              "fold",
              "wrong",
              "You'd be laying down a hand that beats every one of their bluffs, to a person you've watched bluff exactly here.",
            ),
            move(
              "call",
              "call",
              "best",
              "You need 35% and they've got enough bluffs to give you more than that.",
            ),
          ],
          "Call. We'll count it in a second, but it isn't close to a fold. So that all worked out, and the $40 was a good idea. Wasn't it?",
        ),
      ),
    ),
    step(
      "count-call",
      "The call, counted",
      { spot: flush },
      sums(
        "$208 to win what's out there",
        ["What you need", "208 / (105 + 40 + 248 + 208)", 35, "%"],
        ["Full houses and quads that shove", "1 + 2 + 2 + 3 + 3", 11],
        ["Bare ace of spades: ace-queen, ace-jack, ace-ten", "3 + 3 + 3", 9],
        ["How often you win", "9 / (9 + 11)", 45, "%"],
        ["What the call makes, on average", "9 / 20 * 393 - 11 / 20 * 208", 62, "$"],
      ),
      text(
        "Pocket sevens, king-seven, seven-four, fours and deuces make eleven. Nine bluffs against that is 45%, and the price wanted 35%. The call makes $62 every time you face it. Nobody can argue with the call.",
      ),
    ),
    step(
      "rewind",
      "Now back up ten seconds",
      { spot: flush, at: BEFORE },
      text(
        "Here's the river before you touched your chips. $105 in the middle and they've checked. Forget the shove and ask what each of their hands was worth to you **if you'd simply checked behind**.\n\nThe nine bluffs? You beat them all. You'd have won $105 from them for nothing.",
      ),
      ask(
        sort(
          "against-checking",
          { think: "predict", on: ["ev", "inducing"] },
          "Compared with checking behind, what does betting $40 and calling a shove get you from each group?",
          { more: "You win more", less: "You lose more", same: "No difference" },
          [
            item(
              "bluffs",
              "Bluffs with the bare ace",
              "more",
              "AsQh, AsQd, AsQc, AsJh, AsJd, AsJc, AsTh, AsTd, AsTc",
              "Plus $248 each. That's the dream.",
            ),
            item(
              "boats",
              "Full houses and quads",
              "less",
              "77, K7s, 74s, 44, 22",
              "Minus $248 each. You'd have lost nothing more by checking.",
            ),
            item(
              "bigger",
              "Bigger flushes that just call",
              "less",
              "AsQs, AsJs, AsTs, As6s, As5s, As3s, QsJs, QsTs, JsTs",
              "Minus $40.",
            ),
            item(
              "payers",
              "Trips and smaller flushes",
              "more",
              "A7s, 87s, 76s, 75s, 97s, T7s, 6s5s, 6s4s, 5s4s, 6s3s, 5s3s",
              "Plus $40.",
            ),
            item(
              "kings",
              "King-queen, king-jack, king-ten",
              "same",
              "KQ, KJ, KT",
              "They fold to this person's idea of a scary board. You'd already won.",
            ),
          ],
          "Nine at +$248, eleven at −$248. That part's upside down already, by two hands. Then seventeen payers at $40 against nine bigger flushes at $40 puts a bit back.",
        ),
      ),
      sums(
        "Bet $40 and call, compared with checking",
        ["Bluffs against full houses", "9 * 248 - 11 * 248", -496, "$"],
        ["Payers against bigger flushes", "17 * 40 - 9 * 40", 320, "$"],
        ["All of it, over 46 combos", "(-496 + 320) / 46", -4, "$"],
      ),
    ),
    step(
      "two-bars",
      "Two different bars",
      { spot: flush, at: BEFORE },
      text(
        "How can a $62 call sit inside a plan that loses $4? The two plays are measured from different places.\n\nBy the time they've shoved, the $105 and your $40 are in the middle and you're fighting for them. That's why 35% is enough. But before you bet, the bluffs **already belonged to you**. All you were buying was their last $248, and you were putting up your own $248 to get it. For that, every full house cancels one bluff.",
      ),
      key(
        "35 to call, 50 to start",
        "Facing the shove, compare with folding. Before the bet, compare with checking. If they'd only ever bluff or have it, a bet made to get bluff-raised needs more bluffs than real hands, however sweet the price looks later.",
      ),
      ask(
        number(
          "payers-needed",
          { think: "predict", on: ["ev", "value-bet"] },
          "Keep the eleven full houses, nine bluffs and nine bigger flushes. Each hand that just calls $40 with worse is worth $40. Roughly how many of those do you need for the bet to draw level with checking?",
          [21, 2, "combos"],
          "Two extra full houses cost 2 × $248, and nine bigger flushes cost 9 × $40. That's $856, or about 21 calls of $40. This reg has 17, because they fold their kings. So it's the ordinary, boring callers who decide whether the clever bet was any good.",
        ),
      ),
    ),
    step(
      "bet-fold",
      "The third plan",
      { spot: flush, at: BEFORE },
      compare(
        ["Plan, against this reg", "Compared with checking"],
        [
          ["Check behind", "$0"],
          ["Bet $40, call the shove", "−$4"],
          ["Bet $40, fold to the shove", "−$31"],
        ],
        "Averages over the 46 combos that don't fold. The point is the order.",
      ),
      text(
        "Betting and then folding is the worst of the three here. It hands the $105 to nine hands you had beaten.\n\nBut run it with somebody who has never raised a river without a full house. There are no bluffs to lose to, so folding costs nothing, and the bet only has to find worse hands that call. That's most of our table.",
      ),
      trap(
        "“I bet to induce”",
        "It's a real play, and it's a lovely thing to say. Then ask what you had without it. If you already beat the hands you're trying to wake up, and they'd have checked, you own that pot. Now you're betting your stack to win theirs.",
      ),
      text(
        "Good players argue about bets like this one. The ones who like it think there are fourteen bluffs in there, not nine. They could be right. What settles it is a count of what this person turns over after a shove like that, and one hand an hour ago isn't a count.",
      ),
    ),
    steps(
      whatIf(
        "flush-run",
        "Before you bet the river",
        {
          table: { spot: flush, at: BEFORE },
          question: act(
            "start",
            { think: "choose", on: ["inducing", "ev"] },
            "Nine-eight of spades, board paired, they check. $105.",
            [
              move(
                "check",
                "check",
                "best",
                "The bluffs are yours already and the kings don't pay.",
              ),
              move(
                "bet",
                "bet",
                "fine",
                "About $4 worse on our count. With a few more payers or a few more bluffs it would be right.",
                0.38,
              ),
              move("big", "bet", "wrong", "Trips start folding. Full houses don't.", 1),
            ],
            "Close, and decided by who calls $40.",
          ),
        },
        [
          twist(
            "pays-kings",
            "player",
            "Now it's a rec. Paid $45 with king-ten on a flush board tonight, and the one river they raised was a full house.",
            { spot: flushRec, at: BEFORE },
            act(
              "rec-bet",
              { think: "choose", on: ["value-bet"] },
              "Same cards. $105.",
              [
                move("check", "check", "wrong", "36 combos of kings want to pay you."),
                move(
                  "bet",
                  "bet",
                  "best",
                  "Kings, trips and small flushes call: 53 worse hands against 20 better.",
                  0.38,
                ),
              ],
              "The bet's worth about $18 a time now, and there's nothing cute about it. It's plain value.",
            ),
            "Your flush beats the same hands. But 36 combos went from folding to paying, and the bluffs went away. Fewer bluffs made this bet better.",
          ),
          twist(
            "rec-shoves",
            "action",
            "You bet $40 and the rec moves all in.",
            { spot: flushRec },
            act(
              "rec-fold",
              { think: "choose", on: ["bluff-catcher"] },
              "$208 to call, into $393.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "The bet was never waiting for this. It's a full house.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "The price is the same one you had against the reg. The nine bluffs aren't there to go with it.",
                ),
              ],
              "You still need 35%. With this person you'd be lucky to get five.",
            ),
            "Same $208, same board, opposite answer. And the plan's still a good one: folding here is part of it.",
            { from: "last" },
          ),
          twist(
            "nut-flush",
            "cards",
            "Back to the reg. You're holding [As 8s], the best flush there is.",
            { spot: nutFlush, at: BEFORE },
            act(
              "nut-bet",
              { think: "choose", on: ["value-bet", "blocker"] },
              "$105 in the middle, they check.",
              [
                move(
                  "check",
                  "check",
                  "wrong",
                  "All the smaller flushes pay now, and none of the flushes beat you.",
                ),
                move(
                  "bet",
                  "bet",
                  "best",
                  "Trips and eleven smaller flushes call. Only the full houses are better.",
                  0.66,
                ),
              ],
              "Bet for the calls. Don't bet for the raise: you're holding the ace of spades, so the hands they bluffed with an hour ago aren't in the deck. If they shove now, it's a full house or a flush that's got carried away.",
            ),
            "A stronger hand, a fatter bet, and less reason to expect a bluff. The bluffs were all in your hand.",
          ),
        ],
        "Price the shove against folding. Price the bet against checking. People do the first sum and think they've done both.",
      ),
    ),
  ],
  takeaways: [
    "A call has to beat its price. A bet has to beat checking.",
    "Hands you beat that would have checked are already yours. Waking them up costs you your own stack when you're wrong.",
    "Bet to be called by worse. Treat a bluff-raise as a bonus, and count the callers first.",
    "Against someone who never bluff-raises, bet and fold. That's a whole plan.",
  ],
  drills: [
    drill(
      "price-first",
      undefined,
      { level: 1 },
      number(
        "raise-price",
        { think: "predict", on: ["pot-odds"] },
        "$80 in the middle. You bet $30 and they make it $150. What share of the time do you have to win to call?",
        [32, 2, "%"],
        "$120 more, for a pot of 80 + 30 + 150 + 120 = $380. 120 ÷ 380 is 32%.",
      ),
      choice(
        "same-hand-plan",
        { think: "choose", on: ["ev", "inducing"] },
        "You reckon their raise is five bluffs for every eight real hands. You beat the bluffs, and all of them would have checked behind you. Nobody else calls. Which part was right?",
        [
          best(
            "call-only",
            "The call, but not the bet",
            "38% beats 32%. Against checking, though, five wins and eight losses of the same $150.",
          ),
          wrong(
            "both",
            "Both, because the call shows a profit",
            "The call shows a profit from where it starts. The bet starts earlier.",
          ),
          wrong(
            "neither",
            "Neither, because they're value more often than not",
            "You don't need to be a favourite to call. You need to beat the price.",
          ),
        ],
        "Five of thirteen is 38%. Enough to call, not enough to have wanted the raise.",
      ),
    ),
    drill(
      "ace-jack-check",
      { spot: jacksUp },
      tags(2, "river", "in", "reg"),
      act(
        "aj-river",
        { think: "choose", on: ["showdown-value", "inducing"] },
        "Second pair now, best kicker. $91 in the middle, and they check.",
        [
          move(
            "check",
            "check",
            "best",
            "You beat their missed draws for free. The worse jacks are the only reason to bet, and there aren't many.",
          ),
          move(
            "small",
            "bet",
            "wrong",
            "You'll get raised by missed draws, and by eights and queens. You'd be guessing for $155 with a pot you'd already won half the time.",
            0.33,
          ),
          move("big", "bet", "wrong", "King-jack folds and a queen calls.", 1),
        ],
        "You've called two of those raises, so you know they come. It still isn't a reason to ask for one. Jack-ten and ten-nine lose to you if everybody checks.",
      ),
    ),
    drill(
      "king-queen-bet",
      { spot: kingQueen },
      tags(1, "river", "in", "rec"),
      act(
        "kq-river",
        { think: "choose", on: ["value-bet", "thin-value"] },
        "The turn checked through. $45 in the middle, and they check the [2s].",
        [
          move("check", "check", "wrong", "They called a river with ace-high tonight. Let them."),
          move("bet", "bet", "best", "Worse kings, pocket pairs and curiosity all call.", 0.55),
        ],
        "Plenty of worse hands pay, and this person doesn't raise as a bluff. Bet, and know what you'll do if they do.",
      ),
    ),
    drill(
      "king-queen-raised",
      { spot: kingQueenRaised },
      tags(1, "river", "in", "rec"),
      act(
        "kq-raised",
        { think: "choose", on: ["bluff-catcher"] },
        "You bet $25 and they make it $90. $65 to call, $160 in the middle.",
        [
          move("fold", "fold", "best", "The raise is a nine or better. The bet was still right."),
          move(
            "call",
            "call",
            "wrong",
            "29% is a fair price against somebody who bluffs. You've got no evidence that's who this is.",
          ),
        ],
        "You didn't bet to find out where you were. You bet because worse hands call. This is the other thing that sometimes happens, and it costs $25.",
      ),
      choice(
        "kq-grade",
        { think: "goal", on: ["ev"] },
        "You fold and they show you nine-eight. How was your river?",
        [
          best(
            "good",
            "Good twice: the bet and the fold",
            "The bet had payers and the fold had a reason.",
          ),
          wrong(
            "bet-bad",
            "The fold was good but the bet was a mistake",
            "Out of a hundred of these, most of the calls are worse than king-queen. This was one of the others.",
          ),
          wrong(
            "see",
            "I should have paid to see it",
            "They showed you for nothing. Usually they won't, and you still fold.",
          ),
        ],
        "Mark the two decisions separately. That works in both directions: in the first hand of this lesson the call was good and the bet wasn't.",
      ),
    ),
    drill(
      "tens-induce",
      { spot: tens },
      tags(2, "river", "in", "maniac"),
      act(
        "tens-size",
        { think: "choose", on: ["inducing", "value-bet"] },
        "Tens full of sixes. $97 in the middle and the maniac, who's been betting, checks.",
        [
          move("check", "check", "wrong", "You're last and you've got a full house."),
          move(
            "small",
            "bet",
            "best",
            "They raise small bets with anything, and hardly anything beats you. This is when you ask for it.",
            0.3,
          ),
          move(
            "big",
            "bet",
            "fine",
            "Queens pay. The rest of it, which is most of it, folds.",
            0.9,
          ),
        ],
        "Here inducing is simply right. Count the hands on the wrong side: pocket queens and quad sixes, four combos. When almost nothing better can raise you, every bluff is profit and nothing cancels it.",
      ),
    ),
    drill(
      "who-owns-it",
      undefined,
      { level: 2 },
      sort(
        "already-yours",
        { think: "predict", on: ["ev", "showdown-value"] },
        "You're last on the river with a medium flush and they've checked. You're thinking about a small bet. Which of these makes it better, and which makes it worse, than checking?",
        { better: "Better", worse: "Worse", nothing: "Changes nothing" },
        [
          item("pays-pairs", "They call small bets with one pair", "better"),
          item(
            "raise-boats",
            "They raise full houses all in, and you'd call",
            "worse",
            undefined,
            "Each of those costs you a stack you'd have kept.",
          ),
          item(
            "fold-air",
            "They fold their missed hands to any bet",
            "nothing",
            undefined,
            "You beat those by checking too.",
          ),
          item("call-bigger", "They just call with bigger flushes", "worse"),
          item("bluff-raise", "They raise missed hands all in, and you'd call", "better"),
        ],
        "The missed hands that fold are the ones people count twice. “They might fold” sounds like something, and with the best hand it's worth nothing at all.",
      ),
    ),
    whatIfDrill(
      "trip-nines-run",
      { level: 3, players: ["reg"], street: "river", position: "in", pot: "single" },
      whatIf(
        "trip-nines",
        "Trip nines, last to act",
        {
          table: { spot: aceNine },
          question: act(
            "nines-start",
            { think: "choose", on: ["inducing", "ev"] },
            "You made trips on the river with the best kicker. $51 in the middle, and a tricky reg checks. They fold one pair here.",
            [
              move(
                "check",
                "check",
                "fine",
                "It beats all the missed draws. But worse nines and stubborn pairs won't be putting in money by themselves.",
              ),
              move(
                "bet",
                "bet",
                "best",
                "Very little beats you: some straights and a few full houses. Everything else that raises is a gift.",
                0.6,
              ),
            ],
            "Unlike the small flush, not many hands are ahead of you. Eight-seven made a straight on the flop and usually raised it.",
          ),
        },
        [
          twist(
            "nines-river-heart",
            "board",
            "Same cards, but the river's the [Th] instead of the nine. You've got one pair, and the hearts got there.",
            {
              spot: vary(aceNine, {
                id: "hard-spots.ace-nine-heart-river",
                line: { river: { card: "Th", acts: "BB check" } },
              }),
            },
            act(
              "nines-heart",
              { think: "choose", on: ["showdown-value", "ev"] },
              "[9d 6h 5h Kc Th], and they check.",
              [
                move(
                  "check",
                  "check",
                  "best",
                  "You beat what missed, for free. Bet and you're raised by flushes and by bluffs, and you can't tell which.",
                ),
                move(
                  "bet",
                  "bet",
                  "wrong",
                  "One pair folds, as advertised. So who's paying you?",
                  0.4,
                ),
              ],
              "Half their raises are bluffs, so if you did bet and call you'd be about right on the price. You'd also have turned a pot you often win for nothing into a coin flip for $225.",
            ),
            "The person and their raises are the same. You went from beating almost everything to beating only bluffs, and bluffs were already yours.",
          ),
        ],
        "How many real hands beat me when they raise? With few, wake them up. With plenty, let them sleep.",
      ),
    ),
    drill(
      "flush-again",
      { spot: flushRec, at: BEFORE },
      tags(2, "river", "in", "rec"),
      act(
        "flush-turn",
        { think: "choose", on: ["value-bet"], at: { street: "turn", acts: 1 } },
        "Rewind to the turn. You've just made the flush. $45 in the middle and this person pays with kings.",
        [
          move(
            "check",
            "check",
            "wrong",
            "Kings, sevens and a lone big spade all pay now. The next spade or the next pair shuts them up.",
          ),
          move("bet", "bet", "best", "Charge while a king still feels like a good hand.", 0.66),
        ],
        "Small flushes want their money early.",
      ),
      act(
        "flush-river-rec",
        { think: "choose", on: ["value-bet", "thin-value"] },
        "The [7d]. $105 in the middle, and they check.",
        [
          move("check", "check", "wrong", "You'd be playing this rec as if they were the reg."),
          move("bet", "bet", "best", "A price king-ten has already said yes to.", 0.38),
          move(
            "big",
            "bet",
            "wrong",
            "They paid $45 last time. $105 is a different question, and full houses love it.",
            1,
          ),
        ],
        "The bet is for kings. So it's a kings-sized bet, and a raise is a fold.",
      ),
    ),
  ],
};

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
const flushKnown = vary(flush, {
  id: "hard-spots.nine-high-flush-known-bluffer",
  villains: {
    BB: {
      notes:
        "Folds one pair on flush boards. Has shoved four rivers on you holding only the ace of the flush suit. Twice more they had it and let it go.",
    },
  },
});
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
const nutFlush = vary(flushKnown, {
  id: "hard-spots.ace-high-flush-paired",
  cards: "As 8s",
  line: { river: { card: "7d", acts: "BB check" } },
});
const nutFlushJammed = vary(nutFlush, {
  id: "hard-spots.ace-high-flush-paired-jammed",
  line: { river: { card: "7d", acts: "BB check, BTN bet 70, BB allin" } },
});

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
        "Pays rivers with any pair. When they've had king-jack or king-ten and somebody bet a river, they called three times and raised once.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9d 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "9h", acts: "BB check, BTN check" },
    river: { card: "2s", acts: "BB check, BTN bet 25, BB raise 90" },
  },
};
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
        "Shoves rivers over a bet with the goods and with missed draws, about equally. Folds one pair to river bets.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9d 6h 5h", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "Kc", acts: "BB check, CO check" },
    river: { card: "9c", acts: "BB check" },
  },
};
const nitRaise: Spot = {
  id: "hard-spots.queen-high-flush-raised",
  stack: 250,
  hero: "BTN",
  cards: "Qd Td",
  villains: {
    SB: {
      type: "nit",
      notes: "You've seen them raise two rivers in a year of Fridays. Both were full houses.",
    },
  },
  line: {
    pre: "BTN raise 10, SB call",
    flop: { cards: "Jd 6d 3s", acts: "SB check, BTN bet 12, SB call" },
    turn: { card: "2d", acts: "SB check, BTN bet 30, SB call" },
    river: { card: "6h", acts: "SB check, BTN bet 45, SB raise 135" },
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
      sums("The price", ["$208 to win what's out there", "208 / (105 + 40 + 248 + 208)", 35, "%"]),
      ask(
        number(
          "bluffs-needed",
          { think: "read", on: ["bluff-catcher", "combo"] },
          "Eight hands you lose to shove here: sevens, king-seven, seven-four and fours. You need to win 34.6% of the time. How many bluffs do they have to have?",
          [5, 0, "combos"],
          "Four bluffs out of 12 is 33%, just short. Five out of 13 is 38%. So it's five. Say the number before you think about whether they'd do it.",
        ),
      ),
    ),
    step(
      "one-hand",
      "Can you find five?",
      { spot: flush },
      text(
        "The bluff you saw was the bare ace of the suit. Here that's the [As] with a queen, jack or ten. Nine combos, **if** they called the big blind with all of them, called the flop with ace-high and one spade, called $30 on the turn, and then shoved.\n\nSo you need more than half of everything that could do this to actually do it.",
      ),
      ask(
        act(
          "call-it",
          { think: "choose", on: ["bluff-catcher", "read"] },
          "$208 to call, $393 in the middle. You've seen the bare ace shoved once.",
          [
            move(
              "fold",
              "fold",
              "best",
              "One hand proves they can. It doesn't get you to five out of nine.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "It could turn out right. You'd be paying $208 for a habit you've seen one time.",
            ),
          ],
          "Two bluffs in there and the call loses about $88. Three, and it loses about $44. If your first thought was “I've seen them do this”, it's a good thought. It needs four more like it.",
        ),
      ),
    ),
    step(
      "better-read",
      "Now give yourself the read",
      { spot: flushKnown },
      text(
        "Same hand against somebody you know far better. You've watched them reach a river six times with only the ace of the suit. They shoved four and gave up twice. That's two in three, so of nine bare aces, six shove.",
      ),
      sums(
        "The call, with six bluffs",
        ["How often you win", "6 / (6 + 8)", 43, "%"],
        ["What the call makes, on average", "(6 * 393 - 8 * 208) / 14", 50, "$"],
      ),
      text(
        "Now it's a call, and it makes $50 every time you face it. So that all worked out, and the $40 bet was a good idea. Wasn't it?",
      ),
    ),
    step(
      "rewind",
      "Back up ten seconds",
      { spot: flushKnown, at: BEFORE },
      text(
        "Here's the river before you touched your chips. $105 in the middle and they've checked. Ask what each of their hands was worth to you **if you'd simply checked behind**.\n\nThe six bluffs? You beat them all. You'd have won $105 from them for nothing.",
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
              "Bare aces (six of the nine shove)",
              "more",
              "AsQh, AsQd, AsQc, AsJh, AsJd, AsJc, AsTh, AsTd, AsTc",
              "Plus $248 for each one that shoves. That's the dream.",
            ),
            item(
              "boats",
              "Full houses and quads",
              "less",
              "77, K7s, 74s, 44",
              "Minus $248 each. Checking would have cost you nothing more.",
            ),
            item(
              "bigger",
              "Bigger flushes that just call",
              "less",
              "AsJs, AsTs, As6s, As5s, As4s, As3s, QsJs, QsTs, JsTs",
              "Minus $40.",
            ),
            item(
              "payers",
              "Trips and smaller flushes",
              "more",
              "A7s, 87s, 76s, 75s, 97s, T7s, 6s5s, 6s4s, 5s4s, 5s3s",
              "Plus $40.",
            ),
            item(
              "kings",
              "King-queen, king-jack, king-ten",
              "same",
              "KQ, KJ, KT",
              "This person folds them on flush boards. You'd already won.",
            ),
          ],
          "Six at +$248, eight at −$248. That part's upside down already. Then 16 payers at $40 against nine bigger flushes at $40 puts a bit back.",
        ),
      ),
      sums(
        "Bet $40 and call, compared with checking",
        ["Bluffs against full houses", "6 * 248 - 8 * 248", -496, "$"],
        ["Payers against bigger flushes", "16 * 40 - 9 * 40", 280, "$"],
        ["All of it, over the 39 that put money in", "(-496 + 280) / 39", -5.5, "$"],
      ),
    ),
    step(
      "two-bars",
      "Two different bars",
      { spot: flushKnown, at: BEFORE },
      text(
        "How can a $50 call sit inside a plan that loses $5? They're measured from different places.\n\nBy the time they've shoved, the $105 and your $40 are in the middle and you're fighting for them. That's why 35% is enough. Before you bet, the bluffs **already belonged to you**. All you were buying was their last $248, with $248 of your own. For that, every full house cancels one bluff.",
      ),
      ask(
        number(
          "bluffs-to-start",
          { think: "predict", on: ["ev", "inducing"] },
          "Keep the eight full houses, and the $280 you net from ordinary calls. How many bluffs do you need before betting beats checking?",
          [7, 0, "combos"],
          "At six you're $496 down on the shoves and $280 up on the calls. At seven it's $248 down and $280 up, so you're in front by a hair. Five to call, seven to have wanted it.",
        ),
      ),
      key(
        "Five to call, seven to start",
        "Facing the shove, compare with folding. Before the bet, compare with checking. The second bar is higher, and the ordinary callers decide how much.",
      ),
    ),
    step(
      "every-plan",
      "Every plan, same six bluffs",
      { spot: flushKnown, at: BEFORE },
      compare(
        ["Plan, against this reg", "Compared with checking"],
        [
          ["Check behind", "$0"],
          ["Bet $40, call the shove", "−$5.50"],
          ["Bet $40, fold to the shove", "−$23"],
          ["All in yourself", "−$83"],
        ],
        "Averages over the 39 combos. All in assumes full houses and bigger flushes call, and four smaller flushes do.",
      ),
      text(
        "Bet and fold hands the $105 to six hands you had beaten. Shoving gets called by 17 hands that beat you and four that don't.\n\nNow run it with somebody who has raised one river in their life and had a full house. There are no bluffs to lose to, so folding costs nothing, and the bet only has to find worse hands that call. That's most of our table.",
      ),
      trap(
        "“I bet to induce”",
        "It's a real play, and it's a lovely thing to say. Then ask what you had without it. If you already beat the hands you're trying to wake up, and they'd have checked, you own that pot. Now you're betting your stack to win theirs.",
      ),
    ),
    steps(
      whatIf(
        "flush-run",
        "Before you bet the river",
        {
          table: { spot: flushKnown, at: BEFORE },
          question: act(
            "start",
            { think: "choose", on: ["inducing", "ev"] },
            "Nine-eight of spades, board paired, they check. $105. This reg shoves two bare aces in three and folds kings.",
            [
              move("check", "check", "best", "Six bluffs, and you wanted seven."),
              move(
                "bet",
                "bet",
                "fine",
                "About $5 worse on our count. One more bluff in there and it's right.",
                0.38,
              ),
              move("big", "bet", "wrong", "Trips start folding. Full houses don't.", 1),
            ],
            "Close, and the count is what makes it close. “They bluff a lot” would have had you betting.",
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
                  "Kings, trips and small flushes call: 52 against 17.",
                  0.38,
                ),
              ],
              "35 more worse hands than better ones, $40 each, over 69 hands: about $20 a time. There's nothing cute about it.",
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
                  "Same price as before. You still need five bluffs, and you've never seen one.",
                ),
              ],
              "Folding here is part of the plan, and the plan's still a good one.",
            ),
            "The price stayed at 35%. The bluffs that made it a call belonged to somebody else.",
            { from: "last" },
          ),
          twist(
            "nut-flush",
            "cards",
            "Back to the reg you know well. You're holding [As 8s], the best flush there is.",
            { spot: nutFlush },
            act(
              "nut-bet",
              { think: "choose", on: ["value-bet", "blocker"] },
              "$105 in the middle, they check.",
              [
                move(
                  "check",
                  "check",
                  "wrong",
                  "Trips and ten smaller flushes pay. Eight hands beat you.",
                ),
                move(
                  "bet",
                  "bet",
                  "best",
                  "22 worse hands pay, eight better ones don't fold.",
                  0.66,
                ),
              ],
              "Bet for the calls. All nine of their bluffs had the ace of spades in them, and you're holding it.",
            ),
            "A stronger hand, a fatter bet, and no bluffs left to catch. They were all in your hand.",
          ),
          twist(
            "nut-jammed",
            "action",
            "You bet $70 and they move all in.",
            { spot: nutFlushJammed },
            act(
              "nut-fold",
              { think: "choose", on: ["blocker", "bluff-catcher"] },
              "$178 to call, $423 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Eight full houses, and the bluff you know about can't be there.",
                ),
                move(
                  "call",
                  "call",
                  "fine",
                  "It needs four smaller flushes to shove for value. If you've seen them do that, call.",
                ),
              ],
              "You need 30%, which is four worse hands against the eight. You've got the best flush and a much worse call than you had with nine-eight.",
            ),
            "Better cards, tighter fold. What you hold decides what they can hold.",
            { from: "last" },
          ),
        ],
        "Price the shove against folding. Price the bet against checking. People do the first sum and think they've done both.",
      ),
    ),
  ],
  takeaways: [
    "Before you call, say how many bluffs you need. Then see if you can name them.",
    "A call has to beat its price. A bet has to beat checking, and that takes more bluffs.",
    "Hands you beat that would have checked are already yours.",
    "Against someone who doesn't bluff-raise, bet and fold. That's a whole plan.",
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
      tags(3, "river", "in", "reg"),
      sort(
        "aj-list",
        { think: "read", on: ["combo", "showdown-value"] },
        "They called the flop and the turn. Which of these do you beat on [Jh 8c 4d Qh 8s]?",
        { beat: "You beat it", lose: "It beats you" },
        [
          item("queens", "King-queen, queen-ten, queen-jack", "lose", "KQ, QT, QJ"),
          item("eights", "Eights", "lose", "A8s, 98s, 87s, T8s"),
          item(
            "ten-nine",
            "Ten-nine suited",
            "lose",
            "T9s",
            "It was a draw on the flop. The queen finished it.",
          ),
          item(
            "jacks",
            "King-jack, jack-ten",
            "beat",
            "KJ, JT",
            "Jack-ten had the draw and missed.",
          ),
          item("pairs", "Tens and nines", "beat", "TT, 99"),
          item(
            "hearts",
            "Hearts that missed",
            "beat",
            "Ah9h, Ah7h, Ah5h, Kh9h, 9h7h, 7h6h, KhTh",
            "Nine-seven had a gutshot and then picked up hearts.",
          ),
        ],
        "42 beat you, 35 don't. Jack-ten and ten-nine sound like the same draw, and one of them got there on the turn.",
      ),
      act(
        "aj-river",
        { think: "choose", on: ["showdown-value", "inducing"] },
        "$91 in the middle, and they check.",
        [
          move(
            "check",
            "check",
            "best",
            "You beat the missed hearts for free, and you win nearly half of these.",
          ),
          move(
            "small",
            "bet",
            "wrong",
            "28 worse hands might pay, 42 better ones will. Then they raise with what's left.",
            0.33,
          ),
          move("big", "bet", "wrong", "King-jack folds and a queen calls.", 1),
        ],
        "You know the bluff-raise comes. The hands it comes from were already losing to you.",
      ),
    ),
    drill(
      "king-queen-raised",
      { spot: kingQueen },
      tags(3, "river", "in", "rec"),
      act(
        "kq-river",
        { think: "choose", on: ["value-bet", "thin-value"], at: BEFORE },
        "The turn checked through. $45 in the middle, and they check the [2s].",
        [
          move("check", "check", "wrong", "They pay with any pair. Let them."),
          move("bet", "bet", "best", "Worse kings, tens, eights and fours all call.", 0.55),
        ],
        "There are far more worse pairs than nines. That much is “One more thin one”. The new part's coming.",
      ),
      number(
        "kq-need",
        { think: "read", on: ["bluff-catcher", "combo"] },
        "They make it $90. $65 to call into $160 is a 29% price. Fifteen hands with a full house or a nine raise. There are 16 combos of king-jack and king-ten. How many of those have to raise too?",
        [7, 0, "combos"],
        "Six in 21 is 28.6%, a hair short of 28.9%. Seven in 22 is 32%. So seven of the 16.",
      ),
      act(
        "kq-raised",
        { think: "choose", on: ["bluff-catcher"] },
        "They've had a king in this spot four times: three calls and one raise.",
        [
          move("fold", "fold", "best", "One in four of 16 is four combos. You needed seven."),
          move(
            "call",
            "call",
            "wrong",
            "“They've raised worse before” is true. They haven't done it often enough.",
          ),
          move("jam", "allin", "wrong", "Nines call."),
        ],
        "A worse hand that sometimes raises is a real thing to know. It moves you from 0% to 21%, and the price is 29%.",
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
        "Queens full and quad sixes are four combos. With so few to cancel them out, a fifth bluff-raise already puts you ahead. The nine-high flush had eight hands on the wrong side.",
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
        "When the bluffs and the goods cancel",
        {
          table: { spot: aceNine },
          question: act(
            "nines-start",
            { think: "choose", on: ["inducing", "ev"] },
            "Trip nines, best kicker. $51, they check. When this reg shoves it's half bluffs. Worse nines and six-five are eight combos that just call.",
            [
              move("check", "check", "fine", "You win the $51 and leave eight calls behind."),
              move("bet", "bet", "best", "The shoves cancel out. The eight calls don't.", 0.6),
            ],
            "Take the shoves: as many win you $225 as lose you $225, measured from a check. That's zero. So the whole decision is who simply calls $30. Worse nines and six-five do, and the better hands shove.",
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
              "[9d 6h 5h Kc Th], and they check. Half their shoves are still bluffs. Sixes, eights, sevens and worse nines fold.",
              [
                move(
                  "check",
                  "check",
                  "best",
                  "Shoves cancel again, and this time nobody worse calls.",
                ),
                move(
                  "bet",
                  "bet",
                  "wrong",
                  "Two pair, sets and small flushes call it. All of them beat you.",
                  0.4,
                ),
              ],
              "Do any better hands fold? A bare king would, but it had to call a flop of nine-six-five with king-high to be here. Hardly any did. So a bet gets called by better, folds worse, and breaks even on the drama.",
            ),
            "The shoves were worth zero both times. You went from eight ordinary customers to none.",
          ),
        ],
        "When their raises are half and half, cross them out. Decide on the people who only call.",
      ),
    ),
    drill(
      "nit-wakes-up",
      { spot: nitRaise },
      tags(1, "river", "in", "nit"),
      act(
        "nit-raise-fold",
        { think: "choose", on: ["bluff-catcher", "pot-odds"] },
        "Queen-high flush. You bet $45 into $106 and the nit makes it $135. $90 to call, $286 in the middle.",
        [
          move(
            "fold",
            "fold",
            "best",
            "Two river raises in a year, both full houses. The board's just paired.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "24% is a lovely price. You'd need them to raise a smaller flush one time in four, and you've never seen it.",
          ),
          move("jam", "allin", "wrong", "They aren't folding a full house because you're brave."),
        ],
        "The bet was for smaller flushes, jacks and overpairs. It got one of the hands it wasn't for.",
      ),
    ),
  ],
};

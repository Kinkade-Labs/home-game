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

/** A small flush in the middle: a bet in front, a customer behind. */
const small: Spot = {
  id: "hard-spots.eight-high-flush-middle",
  stack: 250,
  hero: "CO",
  cards: "8h 7h",
  villains: {
    HJ: {
      type: "reg",
      notes:
        "Bets rivers with a flush or with nothing, and checks one pair. Folds the nothing if you raise.",
    },
    BTN: {
      type: "station",
      notes:
        "Pays one bet with any pair. Twice tonight she's folded top pair when it was raised before it got to her.",
    },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Qh 9h 4c", acts: "HJ bet 15, CO call, BTN call" },
    turn: { card: "2s", acts: "HJ check, CO check, BTN check" },
    river: { card: "3h", acts: "HJ bet 40" },
  },
};
const nut = vary(small, { id: "hard-spots.ace-high-flush-middle", cards: "Ah Th" });
const payer = vary(small, {
  id: "hard-spots.eight-high-flush-payer",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bets a good queen on any river, and has called a raise with one twice tonight.",
    },
  },
});
const alone = vary(small, {
  id: "hard-spots.eight-high-flush-alone",
  line: {
    flop: { cards: "Qh 9h 4c", acts: "HJ bet 15, CO call, BTN fold" },
    turn: { card: "2s", acts: "HJ check, CO check" },
  },
});

/** Top pair, a token bet in front, and live cards behind. */
const aceTen: Spot = {
  id: "hard-spots.ace-ten-door-open",
  stack: 300,
  hero: "HJ",
  cards: "Ah Th",
  villains: {
    BB: { type: "whale", notes: "Bets $8 at a lot of flops, with any pair or none." },
    CO: {
      type: "rec",
      notes:
        "Comes along for one small bet with two big cards. The one time they called a bet and a raise tonight, they had a set.",
    },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN fold, SB fold, BB call",
    flop: { cards: "Tc 7d 4s", acts: "BB bet 8, HJ raise 35, CO call, BB fold" },
    turn: { card: "2h", acts: "" },
  },
};
const LEAD = { street: "flop", acts: 1 } as const;

const nutPayer: Spot = {
  id: "hard-spots.ace-flush-both-pay",
  stack: 250,
  hero: "CO",
  cards: "As 6s",
  villains: {
    HJ: { type: "rec", notes: "Bets two pair on any river and won't fold it." },
    BTN: { type: "nit", notes: "Hasn't put money in on a river all night." },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Ks Js 5d", acts: "HJ bet 20, CO call, BTN call" },
    turn: { card: "5h", acts: "HJ check, CO check, BTN check" },
    river: { card: "8s", acts: "HJ bet 50" },
  },
};
const youreCold: Spot = {
  id: "hard-spots.king-queen-cold",
  stack: 250,
  hero: "BTN",
  cards: "Kd Qc",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "rec", notes: "Knows you're behind them. Hasn't raised a flop tonight." },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Kh 9s 6s", acts: "HJ bet 20, CO raise 65" },
  },
};
const jacks: Spot = {
  id: "hard-spots.jacks-short-and-deep",
  stack: 300,
  hero: "BTN",
  cards: "Jd Jc",
  villains: {
    HJ: { type: "reg", notes: "Careful with one pair once somebody else shows strength." },
    CO: { type: "whale", stack: 75, notes: "Down to their last chips and in a hurry." },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "9s 6d 2s", acts: "HJ bet 20, CO call" },
  },
};
const fours: Spot = {
  id: "hard-spots.fours-crowd-whole-hand",
  stack: 250,
  hero: "CO",
  cards: "4d 4h",
  villains: {
    HJ: { type: "reg", notes: "Bets rivers with a big hand or a miss. Checks the rest." },
    BTN: {
      type: "station",
      notes: "Pays one bet with a pair. Goes quiet when there's a raise in front of her.",
    },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Js 8d 4c", acts: "HJ bet 20, CO call, BTN call" },
    turn: { card: "8c", acts: "HJ check, CO bet 45, BTN call, HJ call" },
    river: { card: "Ad", acts: "HJ bet 70" },
  },
};

export const coldSeat: Lesson = {
  id: "hard-spots.cold-seat",
  title: "The one who has to pay twice",
  asks: "There's a bet in front of me and somebody still behind. What does my raise say to them?",
  summary:
    "A call asks the next person for one bet. A raise asks for two at once, and they often leave.",
  teaches: ["cold-call", "multiway"],
  steps: [
    step(
      "small-flush",
      "A flush, a bet, and a person behind",
      { spot: small },
      text(
        "Three of you saw [Qh 9h 4c]. The [3h] on the river gives you a small flush with [8h 7h]. The reg in front bets $40 into $78. Behind you is a station who likes any pair.\n\nMost of us look at the bettor and start thinking about how much to raise.",
      ),
      ask(
        act(
          "middle-move",
          { think: "choose", on: ["multiway", "cold-call"] },
          "$40 to call, $118 in the middle. The station acts after you.",
          [
            move("fold", "fold", "wrong", "You beat every bluff in there, and you need 25%."),
            move(
              "call",
              "call",
              "best",
              "You keep the bluffs paid for and leave the door open behind you.",
            ),
            move(
              "raise",
              "raise",
              "wrong",
              "The reg's nothing folds, the station's pair folds, and the bigger flushes don't.",
              0.5,
            ),
          ],
          "Your hand is good. It's the customers that decide this. The only hands left that you can win more from are in the seat behind you, and she pays one bet, not two.",
        ),
      ),
    ),
    step(
      "what-they-hear",
      "Same chips, two messages",
      { spot: small },
      text("Go round the table with each option and ask what that person is being asked to do."),
      compare(
        ["", "You call $40", "You raise to $120"],
        [
          ["Reg, with nothing", "Has already lost", "Folds. You'd won it"],
          ["Reg, bigger flush", "Wins $40 from you", "Wins $120 or more"],
          ["Reg, smaller flush", "Pays $40", "Pays $120. Three combos"],
          ["Station, any pair", "$40: “go on then”", "$120: “ooh, no”"],
        ],
      ),
      sums(
        "What's in it",
        ["Bigger flushes that beat you", "6 + 4", 10],
        ["Smaller flushes that would pay a raise", "1 + 1 + 1", 3],
        ["The station's queens and nines", "48 + 51", 99],
        ["If half of those call $40, your call wins an extra", "0.5 * 40", 20, "$"],
      ),
      text(
        "Raising swaps 99 combos that might pay $40 for three that might pay $80 more, and gives the ten bigger ones a raise.",
      ),
      key(
        "One bet or two?",
        "A {cold-call|cold call} means putting in two bets at once with nothing in yet. Before you raise with someone behind, ask what they'd do with one bet, then with two. That gap is what your raise costs, or what it's for.",
      ),
    ),
    step(
      "close-the-door",
      "Now you want them gone",
      { spot: aceTen, at: LEAD },
      text(
        "Turn it over. You raised [Ah Th], two people came, and the flop's [Tc 7d 4s]. The whale bets $8 into $31, as they do. A rec sits behind you, and you know what they do for $8: they come along with two big cards.",
      ),
      ask(
        sort(
          "door-sort",
          { think: "predict", on: ["cold-call", "equity-denial"] },
          "What does the rec do with each of these if you call the $8, and if you make it $35?",
          { leaves: "Calls $8, folds to $35", stays: "Stays for both", gone: "Folds anyway" },
          [
            item(
              "big-cards",
              "King-queen, king-jack, queen-jack",
              "leaves",
              "KQ, KJ, QJ",
              "Six cards that beat you, and more than one chance in four by the river.",
            ),
            item(
              "ace-face",
              "Ace-king, ace-queen, ace-jack",
              "leaves",
              "AK, AQ, AJ",
              "Three cards each. They still call $8 with all of them.",
            ),
            item("tens", "Worse tens", "stays", "KT, QT, JT, T9s", "Good. Those you want."),
            item("nothing", "Five-three, nine-deuce", "gone", undefined),
          ],
          "84 combos of overcards stay for $8 and go for $35. Each one is a hand you're beating that will beat you now and then, and you'd have let it in for the price of a coffee.",
        ),
      ),
      text(
        "Against the whale alone you'd win about three quarters of the time. With the rec's overcards along for the ride it's 58%. That's what the raise is buying. It also gets the whale's sevens to pay more, so it's doing two jobs.",
      ),
      ask(
        act(
          "door-act",
          { think: "choose", on: ["equity-denial", "value-bet"] },
          "$8 to call, $39 in the middle, one person behind.",
          [
            move(
              "call",
              "call",
              "fine",
              "You'll often still be ahead. You'll just be ahead of two people, with six bad cards more.",
            ),
            move(
              "raise",
              "raise",
              "best",
              "Two bets to the rec, and a real price for the whale.",
              0.57,
            ),
            move("fold", "fold", "wrong", "Top pair, top kicker, eight dollars."),
          ],
          "In the first hand the raise chased off a customer. In this one it chases off a nuisance. It's the same person doing the same thing.",
        ),
      ),
    ),
    step(
      "they-came-anyway",
      "And if they come in anyway?",
      { spot: aceTen },
      text(
        "You make it $35. The rec thinks for a second and calls. The whale folds. The turn's the [2h], $109 in the middle, and it's your turn.\n\nAll those overcards were supposed to leave. So this isn't the person you were worried about a minute ago.",
      ),
      ask(
        act(
          "slow-down",
          { think: "choose", on: ["cold-call", "pot-control"] },
          "$109 in the middle, $255 behind. You're first.",
          [
            move(
              "check",
              "check",
              "best",
              "They've paid two bets cold with the raiser still to deal with. The one time you saw that, it was a set.",
            ),
            move(
              "bet",
              "bet",
              "fine",
              "Worse tens are in there too. Bet small and fold to a raise if you like a bet here.",
              0.4,
            ),
            move("big", "bet", "wrong", "You're pricing this as if they'd called $8.", 0.9),
          ],
          "Your raise worked as a filter. What gets through a filter is stronger, and that's true even when you built it to get people out.",
        ),
      ),
      trap(
        "Watching the wrong person",
        "The whale made the bet, so you watch the whale. The person who said the most was the quiet one behind you, who put in $35 with nothing in the pot after the flop.",
      ),
    ),
    steps(
      whatIf(
        "middle-run",
        "A bet in front, a pair-lover behind",
        {
          table: { spot: small },
          question: act(
            "start",
            { think: "choose", on: ["multiway"] },
            "Eight-high flush. $40 to you.",
            [
              move("call", "call", "best", "Leave room for her."),
              move("raise", "raise", "wrong", "It folds everybody you beat.", 0.5),
              move("fold", "fold", "wrong", "Too strong at this price."),
            ],
            "One bet keeps the station in.",
          ),
        },
        [
          twist(
            "nut-flush",
            "cards",
            "Same seats, but you've got [Ah Th]: the best hand there is.",
            { spot: nut },
            act(
              "nut-move",
              { think: "choose", on: ["value-bet", "multiway"] },
              "$40 to you, the station behind.",
              [
                move(
                  "call",
                  "call",
                  "fine",
                  "It keeps her pairs in, and against a reg with nothing it earns more.",
                ),
                move(
                  "raise",
                  "raise",
                  "best",
                  "Every other flush pays now, and all of them are worse than yours.",
                  0.5,
                ),
              ],
              "With eight-seven the flushes that would call a raise mostly beat you. Holding the ace, there are a dozen that lose to you. Now there are customers for two bets as well as for one, so it's close, and the raise is a bit better. If you're sure the reg has nothing, call.",
            ),
            "The station's answer didn't change at all. What changed is whether anybody pays your raise.",
          ),
          twist(
            "station-gone",
            "action",
            "Eight-seven again. But the station folded on the flop, so it's just you and the reg.",
            { spot: alone },
            act(
              "alone-move",
              { think: "choose", on: ["polar", "bluff-catcher"] },
              "$40 to call, $103 in the middle, nobody behind.",
              [
                move(
                  "call",
                  "call",
                  "best",
                  "He has a flush or he has nothing. Yours beats the nothing.",
                ),
                move(
                  "raise",
                  "raise",
                  "wrong",
                  "Three smaller flushes pay. Ten bigger ones do too.",
                  0.5,
                ),
              ],
              "Same call. This time it's only because of the reg: against big-or-nothing, raising a medium hand folds the hands you beat.",
            ),
            "The call had two reasons, her and him. She's gone, and he's still big or nothing, so it stands up on one.",
          ),
          twist(
            "pays-raises",
            "player",
            "She's back. The person in front is different: a rec who bets a good queen on any river, and has called a raise with one twice tonight.",
            { spot: payer },
            act(
              "payer-move",
              { think: "choose", on: ["value-target", "multiway"] },
              "$40 to you. The station's still behind.",
              [
                move(
                  "call",
                  "call",
                  "fine",
                  "$20 or so from the station on average. There's more than that in front of you.",
                ),
                move(
                  "raise",
                  "raise",
                  "best",
                  "Now the raise has a customer: two dozen big queens that pay $80 more.",
                  0.5,
                ),
              ],
              "You lose the station's $40 half the time. You gain $80 whenever it's a queen, and with this person it's a queen a lot. Compare the two amounts and take the bigger one.",
            ),
            "She'd still pay one bet and not two. That cost was always there. It's just that somebody else is paying more.",
          ),
        ],
        "Before you raise: what does it collect in front, what does it lose behind? Two sums, and both of them are about people.",
      ),
    ),
  ],
  takeaways: [
    "A raise asks the person behind for two bets at once. Work out what they'd do with one.",
    "Customer behind you: call. Live cards behind you: raise.",
    "Anyone who pays two bets cold anyway is stronger than the person who started it.",
  ],
  drills: [
    drill(
      "who-is-cold",
      undefined,
      { level: 1 },
      sort(
        "cold-or-warm",
        { think: "read", on: ["cold-call"] },
        "The flop gets bet and then raised. Who's being asked for two bets at once?",
        { cold: "Two bets, nothing in", warm: "Already has one in" },
        [
          item("behind", "The person right after the raiser", "cold"),
          item("bettor", "The person who bet first", "warm"),
          item("caller", "The person who called before the raise", "warm"),
          item(
            "checked",
            "The person who checked to the bettor",
            "cold",
            undefined,
            "Checking didn't cost them anything. They're as cold as anyone.",
          ),
        ],
        "The same number of dollars feels very different when you've already got $20 in. So does the hand you need.",
      ),
    ),
    drill(
      "two-amounts",
      undefined,
      { level: 2 },
      number(
        "overcall-worth",
        { think: "predict", on: ["ev", "multiway"] },
        "River. Someone bets $40 and you've got a hand that isn't losing. Raise to $100 and the bettor pays the extra $60 one time in three, while the person behind folds. Just call, and the person behind calls $40 six times in ten. How much does the call win you from behind, on average?",
        [24, 1, "$"],
        "0.6 × $40 = $24. The raise makes a third of $60, which is $20. So calling is a little better, and “I had to raise, I had the best hand” costs $4.",
      ),
    ),
    drill(
      "ace-flush-raise",
      { spot: nutPayer },
      tags(2, "river", "middle", "rec", { multiway: true }),
      act(
        "ace-flush",
        { think: "choose", on: ["value-bet", "multiway"] },
        "The best flush, on a paired board. A rec bets $50 into $93 with a nit behind you.",
        [
          move(
            "call",
            "call",
            "wrong",
            "You're leaving the door open for somebody who isn't coming in.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "The money's in front of you. The nit was never going to overcall.",
            0.45,
          ),
          move("fold", "fold", "wrong", "Only full houses beat you."),
        ],
        "Keeping the next person in is worth exactly what they'd have paid. For this nit that's about nothing.",
      ),
    ),
    drill(
      "your-turn-cold",
      { spot: youreCold },
      tags(1, "flop", "in", "rec", { multiway: true }),
      act(
        "king-queen-cold",
        { think: "choose", on: ["cold-call"] },
        "Top pair. A bet, then a raise to $65 from someone who hasn't raised a flop all night. You've got nothing in yet.",
        [
          move(
            "fold",
            "fold",
            "best",
            "Two people like their hands and one of them has told you so twice over: they raised with you still behind.",
          ),
          move("call", "call", "wrong", "$65 now, and the first bettor can still raise again."),
          move("raise", "raise", "wrong", "Who with a worse king is putting in $180?", 0.6),
        ],
        "This is what your own raises look like from the other chair. King-queen would have called $20 happily.",
      ),
    ),
    drill(
      "jacks-two-stacks",
      { spot: jacks },
      tags(3, "flop", "in", "reg", { multiway: true }),
      act(
        "jacks-raise",
        { think: "choose", on: ["effective-stack", "isolation"] },
        "The reg bets $20, the whale calls and has $45 left. $73 in the middle. You're last, with jacks.",
        [
          move(
            "call",
            "call",
            "fine",
            "Keeps the reg's ace-highs in, with two spades out there and three of you looking.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "The whale's going with any pair or draw. The reg has to face that and you.",
            0.85,
          ),
          move("fold", "fold", "wrong", "You've got an overpair and the best seat."),
        ],
        "One raise, two conversations. To the whale it's the rest of their $45, and they've been looking for an excuse. To the reg it's $100 with someone already certain to see a showdown, so there's no bluffing you off it later. Ace-king and tens find that uncomfortable.",
      ),
      choice(
        "jacks-side",
        { think: "predict", on: ["side-pot"] },
        "The reg folds and the whale calls all in. How much of your $100 raise is really at risk?",
        [
          best(
            "sixty-five",
            "$65",
            "They had $65 after the preflop call. The rest comes back to you.",
          ),
          wrong("hundred", "All $100", "Only what they can match plays."),
          wrong(
            "forty-five",
            "$45",
            "They'd already put $20 in on this street, and you have to match that too.",
          ),
        ],
        "The big number was for the deep player. Against the short one, you risked $65 to play for $73 and their last $45.",
      ),
    ),
    drill(
      "why-they-left",
      undefined,
      { level: 2 },
      choice(
        "protect-or-chase",
        { think: "goal", on: ["cold-call", "equity-denial"] },
        "You're in the middle on the flop with bottom set on [Kd 8h 3c]. A small bet in front, two loose players behind who call one bet with any king or pocket pair. Why might a good player just call?",
        [
          best(
            "customers",
            "The two behind are drawing almost dead and will pay to do it",
            "There's nobody to protect against, and two people to keep.",
          ),
          wrong(
            "trap",
            "To look weak so the bettor bluffs again",
            "It might happen. The bigger reason is sitting to your left.",
          ),
          wrong(
            "fear",
            "In case somebody has a bigger set",
            "Then calling saves a bit, two or three times a year.",
          ),
        ],
        "Plenty of strong players raise here anyway, because kings call a raise and stacks go in faster. What would settle it is whether those two really fold kings to two bets. If they don't, raise. On a wet board, raise and don't agonise.",
      ),
    ),
    drill(
      "ace-ten-both",
      { spot: aceTen },
      tags(2, "turn", "out", "rec"),
      act(
        "ace-ten-flop",
        { think: "choose", on: ["equity-denial"], at: LEAD },
        "The whale bets $8. The rec behind you comes along for one small bet with two big cards.",
        [
          move("call", "call", "fine", "Cheap, and it invites king-queen."),
          move(
            "raise",
            "raise",
            "best",
            "Name them: king-queen, king-jack, queen-jack, and the big aces. They go.",
            0.57,
          ),
        ],
        "“Protection” is allowed when you can name the hands, and here you can name 84 combos of them.",
      ),
      choice(
        "ace-ten-read",
        { think: "read", on: ["cold-call"] },
        "The rec called the $35 cold. Which hand just got a lot less likely?",
        [
          best("overcards", "King-jack", "It was coming in for $8. This wasn't $8."),
          wrong(
            "sevens",
            "Pocket sevens",
            "A set is happy to pay two bets, and it might not want to scare you.",
          ),
          wrong(
            "jacks",
            "Pocket jacks",
            "Overpairs that didn't re-raise you before the flop call this all day.",
          ),
        ],
        "You raised to get those hands out. When somebody stays, believe that it worked.",
      ),
    ),
    drill(
      "fours-full",
      { spot: fours },
      tags(3, "river", "middle", "station", { multiway: true }),
      act(
        "fours-turn",
        { think: "choose", on: ["value-bet"], at: { street: "turn", acts: 1 } },
        "Your set of fours is a full house now. The reg checks. $93 in the middle and the station's behind you.",
        [
          move("check", "check", "wrong", "She calls. She doesn't bet for you."),
          move("bet", "bet", "best", "She's facing one bet. That's the kind she pays.", 0.48),
          move("big", "bet", "fine", "Eights and good jacks pay it. Her small pairs won't.", 1),
        ],
        "The reg checked, so the first bet has to be yours, and she's the first to hear it.",
      ),
      act(
        "fours-river",
        { think: "choose", on: ["cold-call", "multiway"] },
        "The [Ad], and the reg suddenly bets $70 into $228. The station's still to act.",
        [
          move("fold", "fold", "wrong", "You're beating trips, two pair and all the misses."),
          move(
            "call",
            "call",
            "best",
            "He's big or he's nothing. If he's nothing, a raise wins you no more, and she might still pay $70 with an ace or an eight.",
          ),
          move(
            "raise",
            "allin",
            "fine",
            "If you think he'd pay off with an eight, go. Then she's gone.",
          ),
        ],
        "A close one, honestly. An eight in his hand pays a raise, and there are a few of those. But his bluffs pay nothing and her pairs pay one bet. The more often you've seen him bluff, the better the call gets.",
      ),
    ),
  ],
};

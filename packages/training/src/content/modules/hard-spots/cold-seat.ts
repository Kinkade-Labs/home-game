import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  act,
  ask,
  best,
  choice,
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

/** The best flush in the middle: a bet in front, a customer behind. */
const nut: Spot = {
  id: "hard-spots.ace-high-flush-middle",
  stack: 250,
  hero: "CO",
  cards: "Ah Th",
  villains: {
    HJ: {
      type: "reg",
      notes:
        "Bets a river like this with a flush or with nothing, and checks one pair. A small flush pays an ordinary raise. It doesn't pay a shove.",
    },
    BTN: {
      type: "station",
      notes:
        "Pays one normal bet with any pair. If it's been raised before it gets to her, even top pair goes.",
    },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
    flop: { cards: "Qh 9h 4c", acts: "HJ bet 15, CO call, BTN call" },
    turn: { card: "2s", acts: "HJ check, CO check, BTN check" },
    river: { card: "3h", acts: "HJ bet 40" },
  },
};
const nutAlone = vary(nut, {
  id: "hard-spots.ace-high-flush-alone",
  line: {
    flop: { cards: "Qh 9h 4c", acts: "HJ bet 15, CO call, BTN fold" },
    turn: { card: "2s", acts: "HJ check, CO check" },
  },
});
const nutPaidInFront = vary(nut, {
  id: "hard-spots.ace-high-flush-front-pays",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bets a good queen on any river, and hates folding it to a raise.",
    },
  },
});
const small = vary(nut, { id: "hard-spots.eight-high-flush-middle", cards: "8h 7h" });
const smallNit = vary(small, {
  id: "hard-spots.eight-high-flush-nit-in-front",
  villains: {
    HJ: { type: "nit", notes: "Doesn't bluff rivers, and checks sets when a flush comes." },
  },
});

/** Top pair, a token bet in front, and live cards behind. */
const aceTen: Spot = {
  id: "hard-spots.ace-ten-door-open",
  stack: 300,
  hero: "HJ",
  cards: "Ah Th",
  villains: {
    BB: { type: "whale", notes: "Bets $8 at a lot of flops, with any pair, any draw, or none." },
    CO: {
      type: "rec",
      notes:
        "Comes along for one small bet with two big cards. When it's two bets, even top pair goes.",
    },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN fold, SB fold, BB call",
    flop: { cards: "Tc 7d 4s", acts: "BB bet 8, HJ raise 35, CO call, BB fold" },
    turn: { card: "2h", acts: "HJ check, CO bet 60" },
  },
};
const LEAD = { street: "flop", acts: 1 } as const;

const nutPayer: Spot = {
  id: "hard-spots.ace-flush-both-pay",
  stack: 250,
  hero: "CO",
  cards: "As 6s",
  villains: {
    HJ: { type: "rec", notes: "Bets two pair on any river and won't fold it to one raise." },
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
    HJ: {
      type: "reg",
      notes: "Bets rivers with three eights or better, or with a miss. Checks the rest.",
    },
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
  asks: "I've got the best hand, there's a bet in front of me and somebody still behind. Do I raise?",
  summary:
    "Your raise collects in front and loses the person behind. Two sums, and the bigger one wins.",
  teaches: ["cold-call", "multiway"],
  steps: [
    step(
      "nuts-in-the-middle",
      "The nuts, a bet, and a person behind",
      { spot: nut },
      text(
        "Three of you saw [Qh 9h 4c]. The [3h] on the river gives you the best hand there is with [Ah Th]. The reg in front bets $40 into $78. Behind you is a station who likes any pair.\n\nRaising the nuts isn't a decision most people think they have to make.",
      ),
      ask(
        act(
          "middle-move",
          { think: "choose", on: ["multiway", "cold-call"] },
          "$40 to call, $118 in the middle. The station acts after you.",
          [
            move("fold", "fold", "wrong", "It's the nuts."),
            move(
              "call",
              "call",
              "best",
              "She pays $40 with any pair, and there are far more pairs behind you than flushes in front.",
            ),
            move(
              "raise",
              "raise",
              "fine",
              "The small flushes pay. That's one hand in four of what he's betting, and she's gone.",
              0.51,
            ),
            move("jam", "allin", "wrong", "A small flush folds to this, and she's gone."),
          ],
          "You can't lose this hand, so there's only one question: whose money? We'll count both seats.",
        ),
      ),
    ),
    step(
      "count-both",
      "Two seats, two sums",
      { spot: nut },
      ask(
        sort(
          "front-range",
          { think: "read", on: ["polar", "combo"] },
          "Start in front. He opened, bet the flop, checked the turn, and now it's a flush or nothing. If you make it $120, what does he do?",
          { pays: "Pays $80 more", folds: "Folds" },
          [
            item(
              "flushes",
              "Smaller flushes he'd open",
              "pays",
              "KhJh, 8h7h, 7h6h, 6h5h, 5h4h",
              "All five lose to you.",
            ),
            item("ace-king", "Ace-king", "folds", "AK"),
            item("jack-ten", "Jack-ten suited", "folds", "JTs"),
          ],
          "Five of 20 pay. One in four, so a raise to $120 collects $80 a quarter of the time.",
        ),
      ),
      text(
        "Now behind you. She called the flop with queens, nines, pocket pairs and fours: about 92 combos of pairs. Against that there are 22 or so missed straight draws, and half a dozen flushes that'll pay you whichever way you play it. So she has a pair about three times in four.",
      ),
      sums(
        "What each button collects, beyond his $40",
        ["Raise to $120: his flushes pay", "5 / 20 * 80", 20, "$"],
        ["All in: only the king-high flush pays", "1 / 20 * 185", 9, "$"],
        ["Call: her pairs pay", "0.75 * 40", 30, "$"],
      ),
      text(
        "Calling with the nuts makes $10 more than raising them. It isn't a trap and it isn't clever. The bigger pile of customers is on your left, and she pays one bet, not two.",
      ),
      key(
        "One bet or two?",
        "A {cold-call|cold call} means putting in two bets at once with nothing in yet. Your raise earns (extra dollars) × (how often the front pays). Your call earns (one bet) × (how often the back pays). Work out both.",
      ),
    ),
    step(
      "break-even",
      "Where it turns",
      { spot: nut },
      ask(
        number(
          "her-share",
          { think: "predict", on: ["ev", "multiway"] },
          "He still pays your raise one time in four. How often does she have to overcall $40 before calling beats raising?",
          [50, 3, "%"],
          "The raise makes $20. Half of $40 is $20. So if she comes along more than half the time, leave the door open. In general: her rate has to beat his rate times two, because he'd be paying $80 and she'd be paying $40.",
        ),
      ),
      text(
        "So you need two guesses, and one of them is usually easy. With a station behind you it's hers. With a nit behind you it's nearly zero, and you raise without doing any of this.\n\nHis one in four is about **him**: he checks one pair here, so anything that isn't a flush is a miss. Plenty of regs bet sets and a good queen on this river too, and some of those pay. Once you think he's paying four times in ten, raise, station or no station.\n\n**Where the money's sitting** showed you this on a flop, with a set, where nobody could count anything exactly. On the river you can.",
      ),
      trap(
        "“I've got the nuts, I have to raise”",
        "You have to get the most money in that you can. Sometimes that's $80 from him one time in four. Sometimes it's $40 from her three times in four.",
      ),
    ),
    step(
      "close-the-door",
      "Now you want them gone",
      { spot: aceTen, at: LEAD },
      text(
        "Turn it over. You raised [Ah Th], two people came, and the flop's [Tc 7d 4s]. The whale bets $8 into $31, as they do. A rec sits behind you, and for $8 they come along with two big cards. For two bets they don't.",
      ),
      sums(
        "Equity shares, if nobody bet again",
        ["Call, and overcards come too: you win 64% of $55", "0.64 * 55 - 8", 27, "$"],
        ["Raise to $35, whale folds a bit over half", "0.55 * 39", 21, "$"],
        ["The rest of the time you're 81% for $101", "0.45 * (0.81 * 101 - 35)", 21, "$"],
        ["Raise, all of it", "21.45 + 21.06", 42.5, "$"],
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
              "wrong",
              "You let 84 combos of overcards in for $8. Six live cards each, mostly.",
            ),
            move(
              "raise",
              "raise",
              "best",
              "Two bets to the rec, and a real price for the whale's sevens and draws.",
              0.57,
            ),
            move("fold", "fold", "wrong", "Top pair, top kicker, eight dollars."),
            move("jam", "allin", "wrong", "Now it's only sets that want to talk to you."),
          ],
          "With the nuts, the person behind was a customer. Here they're drawing against you for next to nothing. The same two-bet squeeze that cost you money a minute ago is what you're paying for now.",
        ),
      ),
    ),
    step(
      "they-came-anyway",
      "And if they come in anyway?",
      { spot: aceTen },
      text(
        "You make it $35. The rec thinks for a second and calls. The whale folds. You check the [2h], and the rec bets $60 into $109.\n\nThis is somebody who folds top pair when it's two bets. It was two bets, and here they are.",
      ),
      ask(
        number(
          "tens-needed",
          { think: "read", on: ["cold-call", "combo"] },
          "Say it's the seven sets and the 12 combos of jacks and queens. You win about 7% against those and 93% against worse tens. You need 26%. How many of the 26 worse tens would have to be in there?",
          [6, 1, "combos"],
          "Five gets you to 25%. Six gets you to 28%. Six out of 26 isn't many, so against somebody you didn't know, you'd call. This one lets a ten go when it's two bets, and that's the whole difference.",
        ),
      ),
      ask(
        act(
          "slow-down",
          { think: "choose", on: ["cold-call", "bluff-catcher"] },
          "$60 to call, $169 in the middle.",
          [
            move(
              "fold",
              "fold",
              "best",
              "The hands you beat left when it was two bets. You raised so that they would.",
            ),
            move("call", "call", "wrong", "Top pair, top kicker, against the part that beat it."),
            move(
              "raise",
              "allin",
              "wrong",
              "Jacks might fold. Sets won't, and you've got $255 behind.",
            ),
          ],
          "Your raise worked as a filter. What gets through is stronger, and that's true even when you built the filter to get people out.",
        ),
      ),
    ),
    steps(
      whatIf(
        "middle-run",
        "A bet in front, a pair-lover behind",
        {
          table: { spot: nut },
          question: act(
            "start",
            { think: "choose", on: ["multiway"] },
            "The nut flush. $40 to you. He pays a raise one time in four, she pays one bet three times in four.",
            [
              move("call", "call", "best", "$30 from her beats $20 from him."),
              move("raise", "raise", "fine", "It isn't a disaster. It's $10 less.", 0.51),
            ],
            "Leave room for her.",
          ),
        },
        [
          twist(
            "station-gone",
            "action",
            "Same cards, same reg, same $40. The station folded on the flop, so nobody's behind you.",
            { spot: nutAlone },
            act(
              "alone-move",
              { think: "choose", on: ["value-bet"] },
              "$40 to call, $103 in the middle.",
              [
                move(
                  "call",
                  "call",
                  "wrong",
                  "You turn it over and win what's there. Nobody's left to pay.",
                ),
                move(
                  "raise",
                  "raise",
                  "best",
                  "One in four pays $80. It used to cost you her. Now it's free.",
                  0.56,
                ),
              ],
              "His hands didn't change by a single card.",
            ),
            "Everything about the bettor is the same. One empty seat turned the call into a raise.",
          ),
          twist(
            "front-pays",
            "player",
            "She's back. The person in front is a rec who bets a good queen on any river and hates letting it go. Say they pay your raise two times in three.",
            { spot: nutPaidInFront },
            act(
              "payer-move",
              { think: "choose", on: ["value-target", "multiway"] },
              "$40 to you. The station's still behind.",
              [
                move(
                  "call",
                  "call",
                  "wrong",
                  "$30 from her. There's more than $50 in front of you.",
                ),
                move("raise", "raise", "best", "Two in three at $80 is $53.", 0.51),
              ],
              "She pays exactly what she paid before. He pays more.",
            ),
            "Your loss behind you stayed at $30. It's only that somebody in front started paying more than that.",
          ),
          twist(
            "small-flush",
            "cards",
            "Back to the reg who's got a flush or nothing. You hold [8h 7h]: a small one.",
            { spot: small },
            act(
              "small-move",
              { think: "choose", on: ["multiway", "bluff-catcher"] },
              "$40 to call, $118 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "You need 25%, and two thirds of his bets are nothing.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "You beat 20 of his 27 hands, and she can still pay you.",
                ),
                move(
                  "raise",
                  "raise",
                  "wrong",
                  "Two smaller flushes pay. Seven bigger ones do too, and that's $15 a go down the drain.",
                  0.51,
                ),
              ],
              "Without the ace of hearts in your hand, he can have it: seven bigger flushes, two smaller, 18 misses.",
            ),
            "With the ace you called because of her. With the eight you'd call even if her seat was empty, because a raise only gets action from the wrong flushes.",
          ),
          twist(
            "nit-in-front",
            "player",
            "Same eight-seven. The person in front is a nit now. They don't bluff rivers, and they'd check a set when the flush comes.",
            { spot: smallNit },
            act(
              "nit-move",
              { think: "choose", on: ["bluff-catcher", "pot-odds"] },
              "$40 to call, $118 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Seven flushes beat you, two don't, and nobody's bluffing.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "Two in nine is 22%. The price is 25%, and she might have one too.",
                ),
                move("raise", "raise", "wrong", "Name a flush that folds.", 0.51),
              ],
              "It's close on the count and it's still a fold. You made a flush and the whole range got there with you.",
            ),
            "Take the 18 misses out of his range and there's nothing left holding up the call. She can't rescue it.",
            { from: "last" },
          ),
        ],
        "What does the raise collect in front? What does it lose behind? Then: do I even beat what bets?",
      ),
    ),
  ],
  takeaways: [
    "A raise asks the person behind for two bets at once. Price what they'd have paid for one.",
    "Even the nuts can be a call, if the customers are behind you.",
    "Live cards behind you: raise. That's what the squeeze is for.",
    "Anyone who pays two bets cold anyway has got through your filter. Believe it.",
  ],
  drills: [
    drill(
      "two-amounts",
      undefined,
      { level: 2 },
      number(
        "overcall-worth",
        { think: "predict", on: ["ev", "multiway"] },
        "River. Someone bets $50 and you've got the nuts. A raise to $150 gets paid by the bettor three times in ten, and the person behind always folds to it. How often does the person behind have to overcall $50 for just calling to be as good?",
        [60, 3, "%"],
        "0.3 × $100 = $30. And $30 ÷ $50 is 60%. A looser person behind and you'd call. A tighter one and you'd raise.",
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
            "King-jack is nine combos, and it won't fold to one raise. The nit was never going to overcall.",
            0.45,
          ),
          move(
            "fold",
            "fold",
            "wrong",
            "Only full houses beat you, and most of those bet the turn.",
          ),
        ],
        "Keeping the next person in is worth exactly what they'd have paid. For this nit that's about nothing. If the rec raises you back, slow down: that's eights or fives full.",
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
          move("raise", "raise", "wrong", "Who with a worse king is putting in $175?", 0.6),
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
            "wrong",
            "Two spades, three players, and overcards getting in for $20.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "The whale's going with any pair or draw. The reg has to pay $80 more with ace-king high.",
            0.85,
          ),
          move("fold", "fold", "wrong", "You've got an overpair and the best seat."),
        ],
        "One raise, two conversations. To the whale it's the rest of their $45, and they've been looking for an excuse. To the reg it's $100 with someone else likely coming along, and ace-king and tens find that uncomfortable.",
      ),
      number(
        "jacks-side",
        { think: "predict", on: ["side-pot"] },
        "Say they both come: the reg calls $100 and the whale's all in for $65. How much is in the pot that only you and the reg can win?",
        [70, 2, "$"],
        "$35 each beyond the whale's $65. That's $70, and you've both got $190 behind to fight over it.",
      ),
      choice(
        "jacks-turn",
        { think: "predict", on: ["side-pot"] },
        "The turn's the [Kd] and the reg bets $60. The whale's all in and can't fold. Can the reg be bluffing?",
        [
          best(
            "yes",
            "Yes: for the $70, and to get you out",
            "He can't move the whale. Moving you wins the side pot, and leaves him one opponent for the main one.",
          ),
          wrong(
            "no",
            "No, there's a showdown whatever happens",
            "There is for the main pot. The $70 can be won right now.",
          ),
          wrong(
            "pointless",
            "He could, but there's nothing in it for him",
            "$70, plus not having to beat your jacks for the rest.",
          ),
        ],
        "People do bluff side pots less, so the bet still leans strong. It just isn't proof. “Somebody's all in” only stops the bluffs when there's no side pot.",
      ),
    ),
    drill(
      "why-they-left",
      undefined,
      { level: 2 },
      choice(
        "protect-or-chase",
        { think: "goal", on: ["cold-call", "equity-denial"] },
        "You're in the middle on the flop with bottom set on [Kd 8h 3c]. A bet in front, two loose players behind. What would you most like to know about those two before you decide to just call?",
        [
          best(
            "two-bets",
            "Whether a king from them calls a raise",
            "If it does, raising costs you nothing. If it doesn't, your raise throws away two customers.",
          ),
          fine(
            "one-bet",
            "Whether a king from them calls one bet",
            "Nearly everybody's does. It's the second bet that varies.",
          ),
          wrong(
            "set",
            "Whether one of them might have a bigger set",
            "Two or three times a year, and you'd lose the stack anyway.",
          ),
        ],
        "Plenty of strong players raise here, because kings call a raise and stacks go in faster. The person who folds a king to two bets is the exception you need to have seen. On a wet board, raise and don't agonise.",
      ),
    ),
    whatIfDrill(
      "two-behinds",
      {
        level: 3,
        players: ["reg"],
        street: "river",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      whatIf(
        "who-is-behind",
        "Same bettor, two people behind",
        {
          table: { spot: nut },
          question: act(
            "station-behind",
            { think: "choose", on: ["multiway", "cold-call"] },
            "The nuts. The reg bets $40 and pays a raise one time in four. The station behind overcalls three times in four.",
            [
              move("call", "call", "best", "$30 against $20."),
              move("raise", "raise", "fine", "$20 against $30.", 0.51),
            ],
            "Her rate has to beat twice his rate. 75 beats 50.",
          ),
        },
        [
          twist(
            "nit-behind",
            "player",
            "The seat behind you has a nit in it. Overcalls a river with top pair or better, and that's perhaps one hand in three.",
            {
              spot: vary(nut, {
                id: "hard-spots.ace-high-flush-nit-behind",
                villains: {
                  BTN: { type: "nit", notes: "Overcalls rivers with top pair, never less." },
                },
              }),
            },
            act(
              "nit-behind-move",
              { think: "choose", on: ["multiway"] },
              "$40 to you, same reg.",
              [
                move("call", "call", "wrong", "A third of $40 is $13."),
                move("raise", "raise", "best", "$20 in front beats $13 behind.", 0.51),
              ],
              "33 doesn't beat 50. Raise.",
            ),
            "Nothing in front of you moved. The chair on your left did.",
          ),
        ],
        "The bettor gets all the attention. Look left before you raise.",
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
      sort(
        "fours-front",
        { think: "read", on: ["polar", "combo"] },
        "The [Ad], and the reg suddenly bets $70. Three eights or better, or a miss. Which of these beat your fours full?",
        { beat: "Beats you", worse: "Loses to you" },
        [
          item("jacks-aces", "Aces and jacks", "beat", "AA, JJ"),
          item(
            "full-eights",
            "Ace-eight, jack-eight, pocket eights",
            "beat",
            "A8s, J8s, 88",
            "The ace or the jack fills them up.",
          ),
          item(
            "eights",
            "Other eights",
            "worse",
            "98s, 87s, T8s, K8s",
            "Three eights. They'd pay a raise.",
          ),
          item("misses", "Ten-nine, queen-ten and friends", "worse", "T9s, 97s, QTs, T7s"),
        ],
        "Ten beat you, eight worse eights would pay you, and 16 missed.",
      ),
      act(
        "fours-river",
        { think: "choose", on: ["cold-call", "multiway"] },
        "$70 to call into $298. The station's still to act.",
        [
          move("fold", "fold", "wrong", "You beat 24 of his 34 hands."),
          move(
            "call",
            "call",
            "best",
            "The misses are already paid for, and she might still put in $70.",
          ),
          move("raise", "allin", "wrong", "Eight worse eights pay it. So do ten better hands."),
        ],
        "A full house, and a raise loses money before you even count her. When it's big or nothing in front, check which side of “big” you're on.",
      ),
    ),
  ],
};
